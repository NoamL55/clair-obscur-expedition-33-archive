#![forbid(unsafe_code)]
pub mod database;
use axum::{
    body::{Body, Bytes}, extract::{Path, Query, State},
    http::{header, HeaderValue, Method, Request, StatusCode},
    middleware::{self, Next}, response::{IntoResponse, Response}, routing::get, Json, Router,
};
use serde::Deserialize;
use serde_json::{Value, json};
use std::{collections::HashMap, sync::{Arc, Mutex, RwLock}, time::{Duration, Instant}};
use tokio::sync::Semaphore;
use tower_http::{cors::CorsLayer, limit::RequestBodyLimitLayer, timeout::TimeoutLayer};

pub const COLLECTIONS: [&str; 8] = ["characters","builds","pictos","bosses","enemies","towerTrials","tips","bossIndex"];
pub const CATALOG: &str = include_str!("../../public/data/catalog.json");
type Index = HashMap<String, HashMap<String, Value>>;

struct Bucket { tokens:f64, updated:Instant, burst:f64 }
impl Bucket {
    fn take(&mut self)->bool {
        let now=Instant::now();
        self.tokens=(self.tokens+now.duration_since(self.updated).as_secs_f64()*40.0).min(self.burst);
        self.updated=now;
        if self.tokens>=1.0 {self.tokens-=1.0;true} else {false}
    }
}
struct CatalogSnapshot { data:Value, bytes:Bytes, index:Index }
pub struct AppState { snapshot:RwLock<Arc<CatalogSnapshot>>, database:Option<sqlx::MySqlPool>, budget:Mutex<Bucket>, concurrent:Arc<Semaphore> }
pub fn valid_slug(s:&str)->bool {
    !s.is_empty() && s.len()<=80 && s.bytes().all(|c|c.is_ascii_lowercase()||c.is_ascii_digit()||c==b'-')
}
pub fn frontend_origin(value:&str, production:bool)->Result<HeaderValue,String> {
    let u=url::Url::parse(value).map_err(|_|"FRONTEND_ORIGIN must be an absolute URL")?;
    let local=matches!(u.host_str(),Some("localhost"|"127.0.0.1"|"[::1]"));
    if u.host_str().is_none() || !u.username().is_empty() || u.password().is_some()
        || u.query().is_some() || u.fragment().is_some() || u.path()!="/"
        || !(u.scheme()=="https" || (!production && local && u.scheme()=="http")) {
        return Err("FRONTEND_ORIGIN must be a bare HTTPS origin (local HTTP only in development)".into());
    }
    HeaderValue::from_str(&u.origin().ascii_serialization()).map_err(|_|"Invalid origin".into())
}
fn make_snapshot(data:Value)->Result<CatalogSnapshot,String> {
    if !data["meta"].is_object() {return Err("Missing catalogue metadata".into());}
    for key in ["coverage","researchedAt"] {if !data["meta"][key].is_string(){return Err("Invalid metadata".into());}}
    if data["characters"].as_array().is_none_or(|rows|rows.is_empty()) {return Err("Characters must not be empty".into());}
    let mut index=HashMap::new();
    for name in COLLECTIONS {
        let empty=Vec::new();
        let rows=if name=="bossIndex" {data[name].as_array().unwrap_or(&empty)}
            else {data[name].as_array().ok_or_else(||format!("Missing collection: {name}"))?};
        let mut map=HashMap::new();
        for item in rows {
            validate_entry(name,item)?;
            let id=item["id"].as_str().ok_or("Missing id")?;
            if !valid_slug(id) {return Err(format!("Invalid catalogue identifier: {id}"))}
            if map.insert(id.to_owned(),item.clone()).is_some() {return Err(format!("Duplicate id in {name}: {id}"))}
        }
        index.insert(name.to_owned(),map);
    }
    Ok(CatalogSnapshot{bytes:Bytes::from(serde_json::to_vec(&data).map_err(|e|e.to_string())?),data,index})
}
fn validate_entry(collection:&str,item:&Value)->Result<(),String>{
    let strings:&[&str]=match collection{
        "characters"=>&["name","role","mechanic"],
        "builds"=>&["name","characterId","style","stage","weapon","caveat"],
        "pictos"=>&["name","nameEn","category","effect"],
        "bosses"=>&["name","category"],
        "enemies"|"bossIndex"=>&["name"],
        "tips"=>&["title","category"],
        _=>&[],
    };
    if strings.iter().any(|key|!item[*key].is_string()){return Err(format!("Missing text field in {collection}"));}
    let arrays:&[&str]=match collection{
        "builds"=>&["attributes","skills","pictos","luminas","rotation","team"],
        "bosses"=>&["strategy","team","buildIds"],
        "towerTrials"=>&["enemies"],"tips"=>&["steps"],_=>&[],
    };
    if arrays.iter().any(|key|item[*key].as_array().is_none_or(|a|a.iter().any(|v|!v.is_string()))){return Err(format!("Invalid list in {collection}"));}
    for key in ["weaknesses","resistances","immunities","absorbs","attacks","rewards"] {
        if !item[key].is_null() && item[key].as_array().is_none_or(|a|a.iter().any(|v|!v.is_string())) {return Err("Invalid optional list".into());}
    }
    for key in ["sourceUrl","mapUrl"] {
        if let Some(value)=item.get(key).filter(|v|!v.is_null()) {
            let url=value.as_str().and_then(|s|url::Url::parse(s).ok()).ok_or("Invalid catalogue URL")?;
            if url.scheme()!="https" || url.host_str().is_none() || !url.username().is_empty() || url.password().is_some() {return Err("Catalogue URLs must use HTTPS".into());}
        }
    }
    if collection=="builds" && !matches!(item["style"].as_str(),Some("fun"|"puissant")){return Err("Invalid build style".into());}
    if collection=="pictos" && !item["cost"].is_null() && item["cost"].as_u64().is_none(){return Err("Invalid Picto cost".into());}
    if collection=="towerTrials" && (item["stage"].as_u64().is_none()||item["trial"].as_u64().is_none()){return Err("Invalid trial numbers".into());}
    Ok(())
}
pub fn validate_catalog(data:&Value)->Result<(),String>{make_snapshot(data.clone()).map(|_|())}
pub fn state_from_catalog(data:Value,burst:u32,database:Option<sqlx::MySqlPool>)->Result<Arc<AppState>,String>{
    Ok(Arc::new(AppState{snapshot:RwLock::new(Arc::new(make_snapshot(data)?)),database,
        budget:Mutex::new(Bucket{tokens:burst.into(),updated:Instant::now(),burst:burst.into()}),
        concurrent:Arc::new(Semaphore::new(32))}))
}
pub fn state_with_budget(burst:u32)->Result<Arc<AppState>,String>{
    let data=serde_json::from_str(CATALOG.trim_start_matches('\u{feff}')).map_err(|e|e.to_string())?;
    state_from_catalog(data,burst,None)
}
pub fn replace_catalog(state:&AppState,data:Value)->Result<(),String>{
    let next=Arc::new(make_snapshot(data)?);
    *state.snapshot.write().map_err(|_|"Catalogue unavailable")?=next;
    Ok(())
}
fn snapshot(state:&AppState)->Result<Arc<CatalogSnapshot>,Response>{
    state.snapshot.read().map(|s|s.clone()).map_err(|_|error(StatusCode::SERVICE_UNAVAILABLE,"catalog_unavailable"))
}

fn error(status:StatusCode,code:&str)->Response {(status,Json(json!({"error":code}))).into_response()}
fn secure(mut r:Response)->Response {
    let h=r.headers_mut();
    h.insert(header::X_CONTENT_TYPE_OPTIONS,HeaderValue::from_static("nosniff"));
    h.insert(header::CONTENT_SECURITY_POLICY,HeaderValue::from_static("default-src 'none'; frame-ancestors 'none'; sandbox"));
    h.insert(header::REFERRER_POLICY,HeaderValue::from_static("no-referrer"));
    h.insert(header::X_FRAME_OPTIONS,HeaderValue::from_static("DENY"));
    h.insert("permissions-policy",HeaderValue::from_static("camera=(), microphone=(), geolocation=()"));
    if !h.contains_key(header::CACHE_CONTROL) {h.insert(header::CACHE_CONTROL,HeaderValue::from_static("no-store"));}
    r
}
async fn guard(State(state):State<Arc<AppState>>,req:Request<Body>,next:Next)->Response {
    if req.uri().to_string().len()>2048 {return secure(error(StatusCode::URI_TOO_LONG,"uri_too_long"))}
    if !matches!(*req.method(),Method::GET|Method::HEAD|Method::OPTIONS) {return secure(error(StatusCode::METHOD_NOT_ALLOWED,"read_only"))}
    if req.headers().contains_key(header::TRANSFER_ENCODING)
        || req.headers().get(header::CONTENT_LENGTH).is_some_and(|v|v!="0") {
        return secure(error(StatusCode::BAD_REQUEST,"request_body_not_allowed"))
    }
    let _permit=match state.concurrent.clone().try_acquire_owned() {
        Ok(p)=>p,Err(_)=>return secure(error(StatusCode::SERVICE_UNAVAILABLE,"busy"))
    };
    let allowed=state.budget.lock().map(|mut b|b.take()).unwrap_or(false);
    if !allowed {
        let mut r=error(StatusCode::TOO_MANY_REQUESTS,"rate_limit");
        r.headers_mut().insert(header::RETRY_AFTER,HeaderValue::from_static("1"));
        return secure(r)
    }
    secure(next.run(req).await)
}
async fn health()->Json<Value>{Json(json!({"status":"ok"}))}
async fn ready(State(state):State<Arc<AppState>>)->Response {
    if let Some(pool)=&state.database {
        if sqlx::query("SELECT 1").execute(pool).await.is_err(){return error(StatusCode::SERVICE_UNAVAILABLE,"database_unavailable");}
    }
    Json(json!({"status":"ok","storage":if state.database.is_some(){"mysql"}else{"embedded"}})).into_response()
}
async fn catalog(State(state):State<Arc<AppState>>)->Response {
    let snapshot=match snapshot(&state){Ok(s)=>s,Err(r)=>return r};
    let mut r=Response::new(Body::from(snapshot.bytes.clone()));
    r.headers_mut().insert(header::CONTENT_TYPE,HeaderValue::from_static("application/json; charset=utf-8"));
    r.headers_mut().insert(header::CACHE_CONTROL,HeaderValue::from_static("public, max-age=30"));
    r
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Search { q:Option<String>, limit:Option<usize>, offset:Option<usize> }
async fn list(State(state):State<Arc<AppState>>,Path(collection):Path<String>,query:Result<Query<Search>,axum::extract::rejection::QueryRejection>)->Response {
    if !COLLECTIONS.contains(&collection.as_str()) {return error(StatusCode::NOT_FOUND,"collection_not_found")}
    let q=match query {Ok(Query(q))=>q,Err(_)=>return error(StatusCode::BAD_REQUEST,"invalid_query")};
    let term=q.q.unwrap_or_default();
    if term.chars().count()>100 || term.chars().any(char::is_control) {return error(StatusCode::BAD_REQUEST,"invalid_search")}
    let limit=q.limit.unwrap_or(30);
    let offset=q.offset.unwrap_or(0);
    if !(1..=100).contains(&limit)||offset>10_000 {return error(StatusCode::BAD_REQUEST,"invalid_pagination")}
    let search=term.to_lowercase();
    let snapshot=match snapshot(&state){Ok(s)=>s,Err(r)=>return r};
    let results:Vec<&Value>=snapshot.data[collection].as_array().into_iter().flatten().filter(|v|{
        search.is_empty()||["name","nameEn","title","region","effect","category"].iter().any(|key|v[key].as_str().is_some_and(|s|s.to_lowercase().contains(&search)))
    }).collect();
    Json(json!({"total":results.len(),"offset":offset,"limit":limit,"items":results.into_iter().skip(offset).take(limit).collect::<Vec<_>>()})).into_response()
}
async fn item(State(state):State<Arc<AppState>>,Path((collection,id)):Path<(String,String)>)->Response {
    if !valid_slug(&id) {return error(StatusCode::BAD_REQUEST,"invalid_id")}
    let snapshot=match snapshot(&state){Ok(s)=>s,Err(r)=>return r};
    match snapshot.index.get(&collection).and_then(|items|items.get(&id)) {
        Some(value)=>Json(value.clone()).into_response(),
        None=>error(StatusCode::NOT_FOUND,"not_found")
    }
}
pub fn app(state:Arc<AppState>,origin:HeaderValue)->Router {
    let cors=CorsLayer::new().allow_origin(origin).allow_methods([Method::GET,Method::HEAD]).max_age(Duration::from_secs(3600));
    Router::new().route("/health",get(health)).route("/ready",get(ready)).route("/api/catalog",get(catalog))
        .route("/api/{collection}",get(list)).route("/api/{collection}/{id}",get(item))
        .fallback(||async{error(StatusCode::NOT_FOUND,"not_found")})
        .with_state(state.clone())
        .layer(RequestBodyLimitLayer::new(1024))
        .layer(TimeoutLayer::with_status_code(StatusCode::REQUEST_TIMEOUT,Duration::from_secs(5)))
        .layer(cors).layer(middleware::from_fn_with_state(state,guard))
}

