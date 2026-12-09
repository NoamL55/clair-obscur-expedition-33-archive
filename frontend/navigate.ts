/** Navigation interne sans rechargement : change l'adresse puis prévient l'application. */
export function navigate(href:string){
  const u=new URL(href,location.href),lang=new URLSearchParams(location.search).get('lang');
  if(lang==='en')u.searchParams.set('lang','en');
  history.pushState({},'',u.pathname+u.search+u.hash);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
