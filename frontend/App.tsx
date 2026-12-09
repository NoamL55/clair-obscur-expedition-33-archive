// Parallaxe au défilement : la variable est posée sur ces seuls calques, pas sur <html>,
// sinon chaque image du défilement recalcule le style de toute la page.
const PARALLAX='.gommage-botany,.archive-atmosphere,.world-backdrop,.world-depth-one,.world-depth-two,.hero-depth-far,.hero-depth-near,.hero-astral-ring,.hero-drift-mark';
const Credits=lazy(()=>import('./pages/Credits'));
const Chapters=lazy(()=>import('./pages/Chapters'));
const Collectibles=lazy(()=>import('./pages/Collectibles'));
import MusicPlayer from './components/MusicPlayer';
import JourneyNext from './components/JourneyNext';
import WorldDive from './components/WorldDive';
import SceneBand from './components/SceneBand';
import VideoLinks from './components/VideoLinks';
const sectionVideos:Record<string,'bosses'|'collectibles'|'atlas'|'bestiary'>={boss:'bosses',collections:'collectibles',atlas:'atlas',bestiaire:'bestiary'};
import {useI18n,localizeCatalog} from './i18n';
import {buildIndex,SectionNav,GlobalSearch} from './components/SiteIndex';
import {lazy,Suspense,useEffect,useState,useMemo,useRef,useLayoutEffect,type CSSProperties} from 'react';
import {useCatalog} from './useCatalog';
import seoPages from './seo-pages.json';
import HomeShortcuts from './components/HomeShortcuts';
import {navigate} from './navigate';
import type {Section} from './types';
import CharacterGateway from './components/CharacterGateway';
import SurrealScene from './components/SurrealScene';
import InteractionEffects from './components/InteractionEffects';
import Playground,{CanvasExplorer} from './components/Playground';
const Characters=lazy(()=>import('./pages/Characters'));
const Pictos=lazy(()=>import('./pages/Pictos'));
const PictoModal=lazy(()=>import('./pages/Pictos').then(m=>({default:m.PictoModal})));
const Atlas=lazy(()=>import('./pages/Atlas'));
const Bosses=lazy(()=>import('./pages/Bosses'));
const Bestiary=lazy(()=>import('./pages/Bestiary'));
const Tips=lazy(()=>import('./pages/Tips'));
const Gestrals=lazy(()=>import('./pages/Gestrals'));
const Socials=lazy(()=>import('./pages/Socials'));
const Flowers=lazy(()=>import('./pages/Flowers'));
const Anecdotes=lazy(()=>import('./pages/Anecdotes'));
const Secrets=lazy(()=>import('./pages/Secrets'));
const Thanks=lazy(()=>import('./pages/Thanks'));
import Legal,{isLegalPage,legalPages} from './pages/Legal';

const sections:[Section,string][]=[['accueil','Accueil'],['personnages','Personnages'],['builds','Builds'],['pictos','Pictos'],['atlas','Atlas'],['collections','Collections'],['chapitres','Chapitres'],['boss','Boss'],['bestiaire','Bestiaire'],['astuces','Astuces'],['secrets','Secrets'],['anecdotes','Anecdotes'],['gestrals','Gestrals'],['fleurs','Fleurs'],['reseaux','Réseaux'],['merci','Merci Sandfall']];
// Adresses en clair (/boss, /pictos?picto=…) pour que chaque rubrique soit une vraie page aux yeux de Google.
// Les anciens liens en dièse (#boss) restent valides : ils sont convertis en adresse propre.
const known=(s:string)=>sections.some(([x])=>x===s)||isLegalPage(s)||s==='credits';
function hashToPath(){const [raw,params]=location.hash.slice(1).split('?');if(!known(raw))return;const u=new URL(location.href),lang=u.searchParams.get('lang');u.hash='';u.pathname=raw==='accueil'?'/':'/'+raw;u.search=params?'?'+params:'';if(lang)u.searchParams.set('lang',lang);history.replaceState(history.state,'',u);}
hashToPath();
function route(){const [seg0,sub0]=location.pathname.slice(1).split('/');const seg=decodeURIComponent(seg0);const params=new URLSearchParams(location.search);params.delete('lang');const sub=sub0?decodeURIComponent(sub0):'';const key=({boss:'boss',pictos:'picto',collections:'objet',builds:'perso'} as Record<string,string>)[seg];if(sub&&key&&!params.has(key))params.set(key,sub);return {section:(known(seg)?seg:'accueil') as Section,params};}
export default function App(){const {tr,locale,setLocale}=useI18n();
  const {data:rawData,error,mode}=useCatalog();
  const data=useMemo(()=>rawData?localizeCatalog(rawData,locale):null,[rawData,locale]);
  const siteIndex=useMemo(()=>buildIndex(data,locale==='fr'),[data,locale]);
  const [current,setCurrent]=useState(route),[query,setQuery]=useState(()=>route().params.get('q')??''),[picto,setPicto]=useState<string|null>(()=>route().section==='pictos'?route().params.get('picto'):null);
  const [motion,setMotion]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches);
  const immersive=(section:string)=>section==='accueil';
  const wide=()=>matchMedia('(min-width:1100px)').matches;
  const [navOpen,setNavOpen]=useState(()=>wide()&&!immersive(route().section)&&sessionStorage.getItem('archive-nav-closed')!=='1');
  // Le sommaire garde le choix du visiteur : fermé à la main, il ne se rouvre pas tout seul en changeant d'onglet.
  const navClosedByUser=useRef(sessionStorage.getItem('archive-nav-closed')==='1');
  const closeNav=()=>{navClosedByUser.current=true;sessionStorage.setItem('archive-nav-closed','1');setNavOpen(false);};
  const toggleNav=()=>setNavOpen(v=>{const next=!v;navClosedByUser.current=!next;sessionStorage.setItem('archive-nav-closed',next?'0':'1');return next;});
  useEffect(()=>{setNavOpen(wide()&&!immersive(current.section)&&!navClosedByUser.current);},[current.section]);
  useEffect(()=>{const h=document.querySelector<HTMLElement>('.site-header');if(!h)return;const set=()=>document.documentElement.style.setProperty('--chrome-h',h.offsetHeight+'px');set();const ro=new ResizeObserver(set);ro.observe(h);return()=>ro.disconnect();},[]);
  // Vues immersives : l'en-tête flotte, transparent, au-dessus de l'image, sans coupure.
  useLayoutEffect(()=>{document.documentElement.dataset.view=immersive(current.section)?'immersive':'page';document.documentElement.dataset.section=current.section;},[current.section]);
  const [explore,setExplore]=useState(false),[moon,setMoon]=useState(false),[zoom,setZoom]=useState(35),[burst,setBurst]=useState(0),[menuOpen,setMenuOpen]=useState(false);
  useEffect(()=>{
    const listener=()=>{const [raw]=location.hash.slice(1).split('?');if(location.hash&&!known(raw))return;hashToPath();const next=route();setCurrent(next);setQuery(next.params.get('q')??'');setPicto(next.section==='pictos'?next.params.get('picto'):null);setExplore(false);setMenuOpen(false);requestAnimationFrame(()=>next.section==='personnages'||next.section==='accueil'?window.scrollTo({top:0,behavior:'instant'}):document.querySelector('#guide')?.scrollIntoView({behavior:'instant'}));};
    // Les liens internes en adresse propre (/boss) changent de rubrique sans recharger la page.
    const click=(e:MouseEvent)=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=(e.target as Element).closest?.('a[href]') as HTMLAnchorElement|null;if(!a||a.target||a.hasAttribute('download'))return;const href=a.getAttribute('href')??'';if(!href.startsWith('/')||href.startsWith('//'))return;const seg=href.slice(1).split(/[/?#]/)[0];if(seg&&!known(seg))return;e.preventDefault();navigate(href);};
    document.addEventListener('click',click);
    window.addEventListener('hashchange',listener);window.addEventListener('popstate',listener);
    const media=matchMedia('(prefers-reduced-motion: reduce)');const reduce=()=>{if(media.matches)setMotion(false);};media.addEventListener('change',reduce);
    return()=>{document.removeEventListener('click',click);window.removeEventListener('hashchange',listener);window.removeEventListener('popstate',listener);media.removeEventListener('change',reduce);};
  },[]);
  // Titre, description et adresse canonique de la rubrique affichée (les mêmes que dans le HTML généré).
  useEffect(()=>{if(location.pathname.split('/').filter(Boolean).length>1&&locale==='fr')return;const page=(seoPages.pages as Record<string,{path:string;title:string;description:string}>)[current.section];if(!page)return;const fr=locale==='fr';document.title=fr?page.title:'The Archive — Clair Obscur: Expedition 33 guide';document.querySelector('meta[name="description"]')?.setAttribute('content',fr?page.description:'Clair Obscur: Expedition 33 guide: characters, builds, all 210 Pictos with locations, bosses, bestiary, maps and collectibles.');document.querySelector('link[rel="canonical"]')?.setAttribute('href',seoPages.site+page.path);},[current.section,locale]);
  useEffect(()=>{document.documentElement.dataset.motion=motion?'full':'reduced';},[motion]);
  useEffect(()=>{if(!motion)return;let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const v=String(Math.min(window.scrollY,1600));document.querySelectorAll<HTMLElement>(PARALLAX).forEach(el=>el.style.setProperty('--archive-scroll',v));});};update();window.addEventListener('scroll',update,{passive:true});return()=>{window.removeEventListener('scroll',update);cancelAnimationFrame(frame);document.querySelectorAll<HTMLElement>(PARALLAX).forEach(el=>el.style.removeProperty('--archive-scroll'));};},[motion]);
  useEffect(()=>{document.documentElement.dataset.palette=moon?'moon':'gold';},[moon]);
  useEffect(()=>{if(!menuOpen)return;const closeWithKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenuOpen(false);};const closeOutside=(event:PointerEvent)=>{const target=event.target;if(target instanceof Element&&!target.closest('.archive-menu,.archive-menu-toggle'))setMenuOpen(false);};window.addEventListener('keydown',closeWithKey);document.addEventListener('pointerdown',closeOutside);return()=>{window.removeEventListener('keydown',closeWithKey);document.removeEventListener('pointerdown',closeOutside);};},[menuOpen]);
  const selected=data?.pictos.find(p=>p.id===picto),sectionLabel=[...sections,...legalPages].find(([s])=>s===current.section)?.[1]??'Guide';
  return <div className={'app-shell'+(explore?' exploring':'')+(navOpen?' nav-open':' nav-closed')}>
    <SurrealScene motion={motion} moon={moon} zoom={zoom} burst={burst}/><InteractionEffects motion={motion}/>
    <div className="archive-atmosphere" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} style={{'--particle-x':`${(i*41+9)%97}%`,'--particle-y':`${(i*23+14)%88}%`,'--particle-depth':`${.08+(i%4)*.06}`} as CSSProperties}/>)}</div>
    <a className="skip-link" href={current.section==='personnages'||current.section==='accueil'?'#personnages-galerie':'#guide'} onClick={e=>{e.preventDefault();const target=document.getElementById(current.section==='personnages'||current.section==='accueil'?'personnages-galerie':'guide');target?.focus();target?.scrollIntoView();}}>{tr("Aller au guide")}</a>
    <header className="site-header">
      <span className="header-edition">{tr("LE CARNET DES")}<br/><strong>{tr("EXPÉDITIONNAIRES")}</strong></span>
      <div className="brand-cluster"><a className="brand" href="/" aria-label={locale==='fr'?'L’Archive — Accueil':'The Archive — Home'}><span>{tr("L’ARCHIVE")}<small>{tr("CLAIR OBSCUR · EXPEDITION 33")}</small></span></a><div className="brand-utilities"><div className="language-switch" role="group" aria-label={locale==='fr'?'Langue du site':'Website language'}>{(['fr','en'] as const).map(lang=><button key={lang} lang={lang} aria-pressed={locale===lang} onClick={()=>setLocale(lang)}>{lang.toUpperCase()}</button>)}</div><MusicPlayer/></div></div>
      <div className="header-actions"><GlobalSearch index={siteIndex} labels={Object.fromEntries(sections.map(([id,l])=>[id,tr(l)]))} fr={locale==='fr'}/><button className="archive-menu-toggle" type="button" aria-expanded={navOpen} aria-controls="guide-nav" aria-label={navOpen?(locale==='fr'?'Fermer les rubriques':'Close sections'):(locale==='fr'?'Ouvrir les rubriques':'Open sections')} onClick={()=>{toggleNav();setMenuOpen(false);}}><span/><span/><span/></button></div>
      <div id="archive-menu" className={'archive-menu'+(menuOpen?' is-open':'')} aria-hidden={!menuOpen}><div className="archive-menu-heading"><span>{locale==='fr'?'RÉGLAGES DE L’ARCHIVE':'ARCHIVE SETTINGS'}</span><button type="button" onClick={()=>setMenuOpen(false)} aria-label={locale==='fr'?'Fermer le menu':'Close menu'}>×</button></div><button type="button" onClick={()=>setMotion(value=>!value)} aria-pressed={motion}>{locale==='fr'?'Immersion animée':'Animated immersion'} <b>{motion?'ON':'OFF'}</b></button><button type="button" onClick={()=>setMoon(value=>!value)} aria-pressed={moon}>{locale==='fr'?'Lumière lunaire':'Moonlight'} <b>{moon?'ON':'OFF'}</b></button><button type="button" onClick={()=>{setExplore(true);setMenuOpen(false);}}>{locale==='fr'?'Ouvrir la Toile':'Open the Canvas'} <b>↗</b></button><div className="archive-menu-links"><a href="#credits">{locale==='fr'?'Crédits':'Credits'}</a>{legalPages.map(([id,label])=><a key={id} href={'#'+id}>{tr(label)}</a>)}</div></div>
      <button type="button" className="guide-nav-tab" aria-label={locale==='fr'?'Fermer le sommaire':'Close the menu'} tabIndex={navOpen?0:-1} onClick={closeNav}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button><nav id="guide-nav" className="guide-nav" aria-label={tr("Rubriques du guide")}><div className="guide-nav-top"><button type="button" className="guide-nav-close" aria-label={locale==='fr'?'Fermer le sommaire':'Close the menu'} onClick={closeNav}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg></button></div><SectionNav sections={sections} current={current.section} index={siteIndex} fr={locale==='fr'} tr={tr} onPick={()=>{if(!wide())setNavOpen(false);}}/><button type="button" className="guide-nav-settings" aria-expanded={menuOpen} aria-controls="archive-menu" onClick={()=>setMenuOpen(v=>!v)}>{locale==='fr'?'Réglages et informations':'Settings and information'}</button></nav>
    </header>
    <main>{(current.section==='accueil'||current.section==='personnages')&&<CharacterGateway key={current.section} motion={motion} data={data} initial={current.params.get('perso')??''} showPrelude={current.section==='accueil'}/>}
      {current.section==='accueil'&&<WorldDive motion={motion}/>}
      {current.section==='accueil'&&<HomeShortcuts data={data}/>}
      {current.section!=='personnages'&&current.section!=='accueil'&&<>
      <div className="guide-toolbar" id="guide" tabIndex={-1}><div className="guide-location"><span className="gold-text">{tr("◇")}</span> {tr(" GUIDE DE L’EXPÉDITION ")}<span className="toolbar-divider">{tr("/")}</span> <span>{tr(sectionLabel)}</span></div>{tr(current.section!=='reseaux'&&current.section!=='chapitres'&&!isLegalPage(current.section)&&<label className="search-box"><span aria-hidden="true">{tr("⌕")}</span><input type="search" maxLength={100} value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr('Rechercher dans')+' '+tr(sectionLabel).toLowerCase()} aria-label={tr("Rechercher dans la rubrique")}/>{tr(query&&<button onClick={()=>setQuery('')} aria-label={tr("Effacer la recherche")}>{tr("×")}</button>)}</label>)}</div>
      <div className="content page-reveal" key={current.section+current.params.toString()+locale}><Suspense fallback={<p role="status" className="loading">{tr("Ouverture des archives…")}</p>}>
        {tr(isLegalPage(current.section)?<Legal page={current.section}/>:current.section==='credits'?<Credits/>:current.section==='fleurs'?<Flowers query={query} motion={motion}/>:current.section==='anecdotes'?<Anecdotes query={query} motion={motion}/>:current.section==='secrets'?<Secrets query={query}/>:current.section==='merci'?<Thanks motion={motion}/>:error?<div role="alert" className="empty"><h2>{tr("Les archives sont momentanément indisponibles.")}</h2><p>{tr(error)}</p><button className="primary-button" onClick={()=>location.reload()}>{tr("Réessayer")}</button></div>:!data?<p role="status" className="loading">{tr("Ouverture des archives…")}</p>:<>
          {tr(current.section==='builds'&&<Playground data={data} onExplore={()=>setExplore(true)}/>)}
          {tr(current.section==='builds'&&<Characters key={current.section+current.params.toString()+locale} data={data} initial={current.params.get('perso')??''} initialStyle={current.params.get('style')??'tous'} allBuilds query={query} motion={motion} onPicto={setPicto}/>)}
          {tr(current.section==='pictos'&&<Pictos data={data} query={query} onPicto={setPicto}/>)}
          {tr(current.section==='atlas'&&<Atlas data={data} query={query} initial={current.params.get('region')??''} initialMap={current.params.get('map')??undefined} initialPicto={current.params.get('picto')??undefined} onPicto={setPicto}/>)}
          {current.section==='chapitres'&&<Chapters/>}
          {current.section==='collections'&&<Collectibles query={query} initial={current.params.get('objet')??''} initialCharacter={current.params.get('perso')??''}/>}
          {tr(current.section==='boss'&&<Bosses key={current.params.get('boss')??''} data={data} query={query} initial={current.params.get('boss')??''}/>)}
          {tr(current.section==='bestiaire'&&<Bestiary data={data} query={query}/>)}
          {tr(current.section==='astuces'&&<Tips data={data} query={query}/>)}
          {current.section==='gestrals'&&<Gestrals query={query}/>}
          {tr(current.section==='reseaux'&&<Socials/>)}
          {tr(current.section!=='builds'&&<Playground data={data} onExplore={()=>setExplore(true)}/>)}
          <div className="archive-note"><span className="archive-symbol">{tr("33")}</span><div><strong>{tr("Un carnet à consulter. Un monde à explorer.")}</strong><p>{tr(data.meta.coverage)} {tr(" Les builds sont des propositions éditoriales. Cette édition contient des spoilers de fin de jeu.")}</p><small>{tr("Recherche du ")}{tr(new Date(data.meta.researchedAt+'T12:00:00').toLocaleDateString(locale==='fr'?'fr-FR':'en-GB'))} {tr(" · ")}{tr(mode)}</small></div><a href="/data/catalog.json" download="expedition33-catalogue.json" className="source-link">{tr("Données & sources ↗")}</a></div>
        </>)}
      </Suspense></div></>}
      {sectionVideos[current.section]&&<div className="content"><VideoLinks topic={sectionVideos[current.section]}/></div>}
      <SceneBand section={current.section} motion={motion}/>
    <JourneyNext section={current.section} motion={motion}/>
    </main>
    <footer><div>{tr("POUR CEUX QUI VIENDRONT APRÈS.")}<small>Noam · {tr("Guide non officiel, sans affiliation à Sandfall Interactive.")}</small></div><a className="footer-community" href="#reseaux">{tr("Retrouvons-nous au camp ↗")}</a><div>{tr("Clair Obscur: Expedition 33 © Sandfall Interactive / Kepler Interactive.")}<br/><a href="#credits">{tr("Crédits des images et de la carte ↗")}</a></div><nav className="footer-legal" aria-label={tr("Confidentialité et informations légales")}>{tr(legalPages.map(([id,label])=><a key={id} href={'#'+id}>{tr(label)}</a>))}</nav></footer>
    {tr(selected&&<Suspense fallback={null}><PictoModal picto={selected} onClose={()=>setPicto(null)}/></Suspense>)}
    {tr(explore&&<CanvasExplorer moon={moon} setMoon={setMoon} zoom={zoom} setZoom={setZoom} motion={motion} onBurst={()=>setBurst(n=>n+1)} onClose={()=>setExplore(false)}/>)}
  </div>;
}
