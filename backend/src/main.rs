#![forbid(unsafe_code)]
use expedition_archive_api::{app,database,frontend_origin,state_with_budget,state_from_catalog,replace_catalog};
use std::{env,net::SocketAddr,path::PathBuf,time::Duration};

#[tokio::main]
async fn main()->Result<(),Box<dyn std::error::Error>> {
    let mut args=env::args().skip(1);
    let mut initialize=false;
    let mut check=false;
    let mut env_file=if std::path::Path::new("backend/.env").exists(){PathBuf::from("backend/.env")}else{PathBuf::from(".env")};
    while let Some(arg)=args.next(){match arg.as_str(){
        "--init-db"=>initialize=true,
        "--check-db"=>check=true,
        "--env-file"=>env_file=PathBuf::from(args.next().ok_or("--env-file requires a path")?),
        _=>return Err("Unknown argument".into())
    }}
    if env_file.exists(){dotenvy::from_path(&env_file).map_err(|_|"Invalid local environment file")?;}
    let production=env::var("APP_ENV").as_deref()==Ok("production");
    let source=env::var("DATA_SOURCE").unwrap_or_else(|_|"embedded".into());
    if !matches!(source.as_str(),"mysql"|"embedded"){return Err("DATA_SOURCE must be mysql or embedded".into());}
    if initialize || check {
        let pool=database::connect(production).await.map_err(std::io::Error::other)?;
        if initialize{database::initialize(&pool).await.map_err(std::io::Error::other)?;}
        let data=database::load_catalog(&pool).await.map_err(std::io::Error::other)?;
        println!("MySQL catalogue verified: {} Pictos, {} characters",data["pictos"].as_array().map_or(0,Vec::len),data["characters"].as_array().map_or(0,Vec::len));
        pool.close().await;return Ok(());
    }
    let origin_value=env::var("FRONTEND_ORIGIN").unwrap_or_else(|_|"http://127.0.0.1:5173".into());
    let origin=frontend_origin(&origin_value,production).map_err(std::io::Error::other)?;
    let bind:SocketAddr=env::var("BIND_ADDR").unwrap_or_else(|_|"127.0.0.1:18083".into()).parse()?;
    let database_pool=if source=="mysql"{Some(database::connect(production).await.map_err(std::io::Error::other)?)}else{None};
    let state=if let Some(pool)=&database_pool {
        let data=database::load_catalog(pool).await.map_err(std::io::Error::other)?;
        state_from_catalog(data,120,Some(pool.clone())).map_err(std::io::Error::other)?
    }else{state_with_budget(120).map_err(std::io::Error::other)?};
    let refresh=if let Some(pool)=database_pool {
        let state=state.clone();
        Some(tokio::spawn(async move{loop{
            tokio::time::sleep(Duration::from_secs(30)).await;
            match database::load_catalog(&pool).await {
                Ok(data)=>{if replace_catalog(&state,data).is_err(){eprintln!("Catalogue refresh rejected; previous snapshot retained");}},
                Err(_)=>eprintln!("MySQL refresh unavailable; previous snapshot retained"),
            }
        }}))
    }else{None};
    let listener=tokio::net::TcpListener::bind(bind).await?;
    println!("Expedition API listening on {bind}; storage={source}");
    axum::serve(listener,app(state,origin)).with_graceful_shutdown(async{let _=tokio::signal::ctrl_c().await;}).await?;
    if let Some(task)=refresh{task.abort();}
    Ok(())
}
