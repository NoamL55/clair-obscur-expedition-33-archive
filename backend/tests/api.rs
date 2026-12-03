use axum::{body::Body,http::{Request,StatusCode,HeaderValue}};
use expedition_archive_api::{app,state_with_budget,frontend_origin,valid_slug};
use tower::ServiceExt;
use http_body_util::BodyExt;
fn router()->axum::Router {app(state_with_budget(120).unwrap(),HeaderValue::from_static("https://guide.example"))}
#[tokio::test]
async fn catalog_is_usable_and_hardened(){
    let r=router().oneshot(Request::builder().uri("/api/catalog").body(Body::empty()).unwrap()).await.unwrap();
    assert_eq!(r.status(),StatusCode::OK);
    assert_eq!(r.headers()["x-content-type-options"],"nosniff");
    assert_eq!(r.headers()["x-frame-options"],"DENY");
    let bytes=r.into_body().collect().await.unwrap().to_bytes();
    let d:serde_json::Value=serde_json::from_slice(&bytes).unwrap();
    assert_eq!(d["characters"].as_array().unwrap().len(),6);
    assert!(d["pictos"].as_array().unwrap().len()>=31);
}
#[tokio::test]
async fn rejects_mutation_unknown_fields_and_bad_pagination(){
    for (method,uri,expected) in [("POST","/api/catalog",405),("GET","/api/pictos?limit=1001",400),("GET","/api/pictos?offset=10001",400),("GET","/api/pictos?admin=true",400),("GET","/api/not-a-collection",404),("GET","/api/pictos/%2E%2E",400),("GET","/api/pictos?limit=0",400)]{
        let r=router().oneshot(Request::builder().method(method).uri(uri).body(Body::empty()).unwrap()).await.unwrap();
        assert_eq!(r.status().as_u16(),expected,"{uri}");
        assert!(r.headers().contains_key("content-security-policy"));
    }
}
#[tokio::test]
async fn cors_never_authorizes_other_origins(){
    let r=router().oneshot(Request::builder().uri("/api/catalog").header("origin","https://evil.example").body(Body::empty()).unwrap()).await.unwrap();
    assert_ne!(r.headers().get("access-control-allow-origin").and_then(|v|v.to_str().ok()),Some("https://evil.example"));
    let r=router().oneshot(Request::builder().uri("/api/catalog").header("origin","https://guide.example").body(Body::empty()).unwrap()).await.unwrap();
    assert_eq!(r.headers()["access-control-allow-origin"],"https://guide.example");
}
#[tokio::test]
async fn search_is_bounded_and_rate_limit_has_retry_header(){
    let r=router().oneshot(Request::builder().uri("/api/pictos?q=painted&limit=1").body(Body::empty()).unwrap()).await.unwrap();
    let bytes=r.into_body().collect().await.unwrap().to_bytes();
    let d:serde_json::Value=serde_json::from_slice(&bytes).unwrap();
    assert_eq!(d["items"].as_array().unwrap().len(),1);
    let r=app(state_with_budget(0).unwrap(),HeaderValue::from_static("https://guide.example")).oneshot(Request::builder().uri("/health").body(Body::empty()).unwrap()).await.unwrap();
    assert_eq!(r.status(),StatusCode::TOO_MANY_REQUESTS);
    assert_eq!(r.headers()["retry-after"],"1");
}
#[test]
fn validates_origins_and_identifiers(){
    assert!(frontend_origin("https://guide.example",true).is_ok());
    for u in ["http://guide.example","https://guide.example/path","https://user:pass@guide.example","https://guide.example/?x=1","null","*"] {assert!(frontend_origin(u,true).is_err(),"{u}")}
    assert!(frontend_origin("http://127.0.0.1:5173",false).is_ok());
    for id in ["..","a/b","A","%2e","", "a b"] {assert!(!valid_slug(id))}
    assert!(valid_slug("painted-power"));
}

#[tokio::test]
async fn catalog_refresh_is_atomic_and_rejects_corrupt_data(){
    use expedition_archive_api::{CATALOG,replace_catalog};
    let state=state_with_budget(120).unwrap();
    let mut data:serde_json::Value=serde_json::from_str(CATALOG.trim_start_matches('\u{feff}')).unwrap();
    data["pictos"][0]["sourceUrl"]=serde_json::json!("javascript:alert(1)");
    assert!(replace_catalog(&state,data.clone()).is_err());
    data["pictos"][0]["sourceUrl"]=serde_json::json!("https://guide.example/picto");
    data["characters"]=serde_json::json!([]);
    assert!(replace_catalog(&state,data).is_err());
    let mut next:serde_json::Value=serde_json::from_str(CATALOG.trim_start_matches('\u{feff}')).unwrap();
    next["meta"]["coverage"]=serde_json::json!("updated snapshot");
    replace_catalog(&state,next).unwrap();
    let r=app(state,HeaderValue::from_static("https://guide.example")).oneshot(Request::builder().uri("/api/catalog").body(Body::empty()).unwrap()).await.unwrap();
    let bytes=r.into_body().collect().await.unwrap().to_bytes();
    let data:serde_json::Value=serde_json::from_slice(&bytes).unwrap();
    assert_eq!(data["meta"]["coverage"],"updated snapshot");
    assert_eq!(data["characters"].as_array().unwrap().len(),6);
}

