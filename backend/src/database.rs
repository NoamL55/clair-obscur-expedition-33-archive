use std::{env, time::Duration};
use serde_json::{Value, json};
use sqlx::{ConnectOptions, MySqlPool, Row, mysql::{MySqlConnectOptions, MySqlPoolOptions, MySqlSslMode}};
use crate::{CATALOG, COLLECTIONS, validate_catalog};

pub fn connect_options(production:bool)->Result<MySqlConnectOptions,String> {
    let host=env::var("MYSQL_HOST").unwrap_or_else(|_|"127.0.0.1".into());
    let port=env::var("MYSQL_PORT").unwrap_or_else(|_|"8889".into()).parse::<u16>().map_err(|_|"MYSQL_PORT invalide")?;
    let name=env::var("MYSQL_DATABASE").unwrap_or_else(|_|"clairobscurproject".into());
    let user=env::var("MYSQL_USER").map_err(|_|"MYSQL_USER manquant dans backend/.env")?;
    let password=env::var("MYSQL_PASSWORD").map_err(|_|"MYSQL_PASSWORD manquant dans backend/.env")?;
    if name.is_empty() || name.len()>64 || !name.bytes().all(|c|c.is_ascii_alphanumeric()||c==b'_') || user.is_empty() {
        return Err("Configuration MySQL invalide".into());
    }
    let local=matches!(host.as_str(),"localhost"|"127.0.0.1"|"::1");
    let tls=if production || !local {MySqlSslMode::VerifyIdentity} else {MySqlSslMode::Preferred};
    let mut options=MySqlConnectOptions::new().host(&host).port(port).username(&user).password(&password)
        .database(&name).charset("utf8mb4").collation("utf8mb4_unicode_ci").ssl_mode(tls).disable_statement_logging();
    if let Ok(ca)=env::var("MYSQL_SSL_CA") {if !ca.is_empty(){options=options.ssl_ca(ca);}}
    Ok(options)
}

pub async fn connect(production:bool)->Result<MySqlPool,String> {
    MySqlPoolOptions::new().max_connections(5).min_connections(1).acquire_timeout(Duration::from_secs(5))
        .idle_timeout(Duration::from_secs(120)).connect_with(connect_options(production)?).await
        .map_err(|_|"Connexion MySQL impossible : vérifier MAMP, le port, l’utilisateur, le mot de passe et la base".into())
}

pub async fn initialize(pool:&MySqlPool)->Result<(),String> {
    // DDL only runs through the explicit local initialization command, never via HTTP.
    for statement in include_str!("../migrations/001_catalog.sql").split(';').filter(|s|!s.trim().is_empty()) {
        sqlx::query(statement).execute(pool).await.map_err(|_|"Impossible de créer les tables du catalogue")?;
    }
    let data:Value=serde_json::from_str(CATALOG.trim_start_matches('\u{feff}')).map_err(|_|"Catalogue source invalide")?;
    validate_catalog(&data)?;
    let mut transaction=pool.begin().await.map_err(|_|"Transaction indisponible")?;
    let existing:i64=sqlx::query_scalar("SELECT COUNT(*) FROM archive_catalog_metadata").fetch_one(&mut *transaction).await.map_err(|_|"Lecture des métadonnées impossible")?;
    let entries:i64=sqlx::query_scalar("SELECT COUNT(*) FROM archive_catalog_entries").fetch_one(&mut *transaction).await.map_err(|_|"Lecture des entrées impossible")?;
    if existing!=0 || entries!=0 {return Err("Import refusé : le catalogue contient déjà des données. Aucune entrée remplacée.".into());}
    let mut metadata=data.clone();
    for collection in COLLECTIONS {metadata.as_object_mut().ok_or("Catalogue invalide")?.remove(collection);}
    sqlx::query("INSERT INTO archive_catalog_metadata (id,payload) VALUES (1,?)")
        .bind(metadata.to_string()).execute(&mut *transaction).await.map_err(|_|"Import des métadonnées impossible")?;
    for collection in COLLECTIONS {
        if let Some(rows)=data[collection].as_array(){
            for (position,item) in rows.iter().enumerate(){
                sqlx::query("INSERT INTO archive_catalog_entries (collection,id,sort_order,payload) VALUES (?,?,?,?)")
                    .bind(collection).bind(item["id"].as_str().ok_or("Identifiant manquant")?).bind(position as u32).bind(item.to_string())
                    .execute(&mut *transaction).await.map_err(|_|"Import d’une entrée impossible ; transaction annulée")?;
            }
        }
    }
    transaction.commit().await.map_err(|_|"Validation de l’import impossible")?;
    Ok(())
}

pub async fn load_catalog(pool:&MySqlPool)->Result<Value,String> {
    // One consistent database snapshot, including during a phpMyAdmin transaction.
    let mut transaction=pool.begin().await.map_err(|_|"Lecture MySQL indisponible")?;
    let raw:String=sqlx::query_scalar("SELECT payload FROM archive_catalog_metadata WHERE id=1")
        .fetch_one(&mut *transaction).await.map_err(|_|"Catalogue absent : exécuter --init-db avec le compte d’import")?;
    if raw.len()>1_000_000{return Err("Métadonnées trop volumineuses".into());}
    let mut data:Value=serde_json::from_str(&raw).map_err(|_|"Métadonnées JSON invalides")?;
    if !data.is_object(){return Err("Métadonnées invalides".into());}
    for collection in COLLECTIONS {data[collection]=json!([]);}
    let rows=sqlx::query("SELECT CAST(collection AS CHAR CHARACTER SET utf8mb4) AS collection, CAST(id AS CHAR CHARACTER SET utf8mb4) AS id, payload FROM archive_catalog_entries ORDER BY collection,sort_order,id LIMIT 10001")
        .fetch_all(&mut *transaction).await.map_err(|_|"Lecture du catalogue impossible")?;
    if rows.len()>10_000{return Err("Catalogue trop volumineux".into());}
    for row in rows {
        let collection:String=row.try_get("collection").map_err(|_|"Collection invalide")?;
        let id:String=row.try_get("id").map_err(|_|"Identifiant invalide")?;
        let payload:String=row.try_get("payload").map_err(|_|"Entrée invalide")?;
        if !COLLECTIONS.contains(&collection.as_str()) || payload.len()>100_000 {return Err("Entrée non prise en charge".into());}
        let value:Value=serde_json::from_str(&payload).map_err(|_|"Entrée JSON invalide")?;
        if value["id"].as_str()!=Some(id.as_str()){return Err("Identifiant SQL et JSON incohérents".into());}
        data[&collection].as_array_mut().ok_or("Collection invalide")?.push(value);
    }
    validate_catalog(&data)?;
    transaction.commit().await.map_err(|_|"Lecture interrompue")?;
    Ok(data)
}
