use expedition_archive_api::database;

#[tokio::test]
#[ignore = "Needs the local backend/.env and initialized MySQL database"]
async fn live_catalog_loads_and_runtime_user_cannot_write(){
    let path=if std::path::Path::new("backend/.env").exists(){"backend/.env"}else{".env"};
    dotenvy::from_path(path).expect("Local environment file required");
    let pool=database::connect(false).await.expect("MySQL connection must succeed");
    let data=database::load_catalog(&pool).await.expect("Database catalogue must be valid");
    assert_eq!(data["characters"].as_array().unwrap().len(),6);
    assert_eq!(data["pictos"].as_array().unwrap().len(),210);
    assert_eq!(data["towerTrials"].as_array().unwrap().len(),33);
    // The predicate can never update an actual catalogue row, even if privileges regress.
    let error=sqlx::query("UPDATE archive_catalog_metadata SET payload=payload WHERE id=0")
        .execute(&pool).await.expect_err("Runtime user must not have UPDATE permission");
    let db=error.as_database_error().expect("MySQL permission error expected");
    assert_eq!(db.downcast_ref::<sqlx::mysql::MySqlDatabaseError>().number(),1142);
    pool.close().await;
}
