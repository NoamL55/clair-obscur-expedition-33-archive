import {useMemo,useState} from 'react';
import type {Catalog} from '../types';
import {navigate} from '../navigate';
import collectDoc from '../../public/data/collectibles.json';
import secretsDoc from '../../public/data/secrets.json';
import anecdotesDoc from '../../public/data/anecdotes.json';

const norm=(v:string)=>v.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
/** Tous les mots de la recherche doivent apparaître dans le libellé (sans accents ni majuscules). */
const hit=(q:string,label:string)=>{const l=norm(label);return norm(q).split(/\s+/).filter(Boolean).every(w=>l.includes(w));};
export type IndexItem={label:string;href:string;section:string;alt?:string};

/** Tous les éléments qu'on peut ouvrir directement, rangés par rubrique. */
export function buildIndex(data:Catalog|null,fr:boolean):Record<string,IndexItem[]>{
  const out:Record<string,IndexItem[]>={};
  const add=(section:string,label:string,href:string,alt?:string)=>{(out[section]??=[]).push({label,href,section,alt});};
  if(data){
    data.characters.forEach(c=>add('personnages',c.name,'/personnages?perso='+c.id));
    data.builds.forEach(b=>add('builds',b.name+' · '+(data.characters.find(c=>c.id===b.characterId)?.name??''),'/builds?perso='+b.characterId));
    data.pictos.forEach(p=>add('pictos',fr?p.name:p.nameEn||p.name,'/pictos?picto='+p.id,fr?p.nameEn:p.name));
    data.bosses.forEach(b=>add('boss',fr?b.name:b.nameEn||b.name,'/boss?boss='+b.id,fr?b.nameEn:b.name));
    // Les 150 rencontres de l'index des boss, en plus des 12 dossiers détaillés.
    (data.bossIndex??[]).filter(b=>!data.bosses.some(x=>x.id===b.id)).forEach(b=>add('boss',b.name,'/boss?boss='+b.id,b.region??undefined));
    data.enemies.forEach(e=>add('bestiaire',fr?e.name:e.nameEn||e.name,'/bestiaire?q='+encodeURIComponent(fr?e.name:e.nameEn||e.name),fr?e.nameEn:e.name));
    data.tips.forEach(t=>add('astuces',t.title,'/astuces?q='+encodeURIComponent(t.title)));
  }
  (collectDoc.items as {id:string;name:string;nameFr?:string}[]).forEach(i=>add('collections',fr?(i.nameFr||i.name):i.name,'/collections?objet='+i.id,fr?i.name:i.nameFr));
  (secretsDoc.entries as {id:string;titleFr:string;titleEn:string}[]).forEach(e=>add('secrets',fr?e.titleFr:e.titleEn,'/secrets?q='+encodeURIComponent(fr?e.titleFr:e.titleEn),fr?e.titleEn:e.titleFr));
  (anecdotesDoc.anecdotes as {id:string;titleFr:string;titleEn:string}[]).forEach(a=>add('anecdotes',fr?a.titleFr:a.titleEn,'/anecdotes?q='+encodeURIComponent(fr?a.titleFr:a.titleEn)));
  return out;
}

/**
 * Rubriques du panneau : chacune peut se dérouler (flèche) pour montrer ses éléments,
 * avec sa propre barre de recherche. Survolée, la rubrique s'illumine d'or.
 */
export function SectionNav({sections,current,index,fr,tr,onPick}:{sections:[string,string][];current:string;index:Record<string,IndexItem[]>;fr:boolean;tr:(s:string)=>string;onPick:()=>void}){
  const [open,setOpen]=useState<string|null>(null);
  const [search,setSearch]=useState<Record<string,string>>({});
  return <>{sections.map(([id,label])=>{
    const items=index[id]??[];const expanded=open===id;const q=search[id]??'';
    const shown=expanded?items.filter(it=>hit(q,it.label+' '+(it.alt??''))):[];
    return <div key={id} className={'guide-nav-group'+(current===id?' is-current':'')+(expanded?' is-open':'')}>
      <div className="guide-nav-row">
        <a className={current===id?'active':''} href={id==='accueil'?'/':'/'+id} aria-current={current===id?'page':undefined} onClick={onPick}>{tr(label)}</a>
        {items.length>0&&<button type="button" className="guide-nav-arrow" aria-expanded={expanded} aria-label={(expanded?(fr?'Replier ':'Collapse '):(fr?'Dérouler ':'Expand '))+tr(label)} onClick={()=>setOpen(expanded?null:id)}><span aria-hidden="true">›</span></button>}
      </div>
      {expanded&&<div className="guide-nav-list">
        <input type="search" value={q} onChange={e=>setSearch(s=>({...s,[id]:e.target.value}))} placeholder={(fr?'Chercher dans ':'Search in ')+tr(label).toLowerCase()} aria-label={(fr?'Chercher dans ':'Search in ')+tr(label)} autoFocus/>
        <ul>{shown.slice(0,80).map(it=><li key={it.href+it.label}><a href={it.href} onClick={onPick}>{it.label}</a></li>)}
          {!shown.length&&<li className="is-empty">{fr?'Aucun résultat':'No results'}</li>}</ul>
        <small>{shown.length} / {items.length}</small>
      </div>}
    </div>;
  })}</>;
}

/** Recherche générale, dans tout le site, depuis l'en-tête. */
export function GlobalSearch({index,labels,fr}:{index:Record<string,IndexItem[]>;labels:Record<string,string>;fr:boolean}){
  const [q,setQ]=useState(''),[focus,setFocus]=useState(false);
  const all=useMemo(()=>Object.values(index).flat(),[index]);
  const hits=q.trim().length<2?[]:all.filter(it=>hit(q,it.label+' '+(it.alt??''))).slice(0,12);
  const pick=()=>{setQ('');setFocus(false);};
  return <div className={'global-search'+(focus&&hits.length?' has-results':'')} role="search">
    <svg className="global-search-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="gs-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6dfa8"/><stop offset=".55" stopColor="#d8b872"/><stop offset="1" stopColor="#9c7a3c"/></linearGradient></defs><circle cx="10.5" cy="10.5" r="6.2" fill="none" stroke="url(#gs-gold)" strokeWidth="1.8"/><path d="M15.2 15.2 20.5 20.5" stroke="url(#gs-gold)" strokeWidth="2.2" strokeLinecap="round"/><path d="M7.6 8.4a3.6 3.6 0 0 1 2.6-2.1" fill="none" stroke="#f6dfa8" strokeWidth="1" strokeLinecap="round" opacity=".7"/></svg>
    <input type="search" value={q} onChange={e=>setQ(e.target.value)} onFocus={()=>setFocus(true)} onBlur={()=>window.setTimeout(()=>setFocus(false),180)} onKeyDown={e=>{if(e.key==='Enter'&&hits[0]){navigate(hits[0].href);pick();}if(e.key==='Escape')pick();}} placeholder={fr?'Chercher dans tout le site':'Search the whole site'} aria-label={fr?'Chercher dans tout le site':'Search the whole site'}/>
    {focus&&q.trim().length>=2&&<ul className="global-search-results">
      {hits.map(it=><li key={it.href+it.label}><a href={it.href} onMouseDown={e=>e.preventDefault()} onClick={pick}><span>{it.label}</span><small>{labels[it.section]??it.section}</small></a></li>)}
      {!hits.length&&<li className="is-empty">{fr?'Aucun résultat':'No results'}</li>}
    </ul>}
  </div>;
}
