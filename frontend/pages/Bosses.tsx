import {useMemo,useState} from 'react';
import EncounterImage from '../components/EncounterImage';
import TeamPlan from '../components/TeamPlan';
import BossIndex from '../components/BossIndex';
import {useI18n} from '../i18n';
import type {Boss,Catalog,Enemy} from '../types';
import {matches} from '../types';
import {Heading,Evidence,Modal,Tags,Steps,Team} from '../components/Shared';
import photos from '../../public/data/encounter-photos.json';
import overrides from '../../public/data/boss-photo-overrides.json';

type View='index'|'tour';
const supplied:Record<string,string>={'encounter-037-alicia':'/images/noam-scenes/alicia.webp',simon:'/images/noam-scenes/simon.webp','simon-divergent':'/images/noam-scenes/simon-divergent-hd.webp'};
const photoIndex={...photos,...overrides} as Record<string,{image:string;sourceUrl:string;author:string}>;
// Ordre des fiches complètes : histoire d'abord, puis les combats facultatifs, puis les plus durs.
const order=['Histoire','Boss d’histoire','Optionnel','Boss optionnel','Peinture','Superboss'];

/**
 * Les boss, sans détour : les fiches complètes en cartes, puis toutes les rencontres dans un tableau filtrable,
 * et la Tour éternelle à part. Chaque ligne ouvre la même fiche (faiblesses, attaques, équipe, plan de combat).
 */
export default function Bosses({data,query,initial=''}:{data:Catalog;query:string;initial?:string}){
 const {tr,locale}=useI18n(),fr=locale==='fr';
 const [view,setView]=useState<View>('index');
 const [selected,setSelected]=useState<Boss|Enemy|null>(()=>initial?data.bosses.find(b=>b.id===initial)??(data.bossIndex?.find(b=>b.id===initial) as Boss|undefined)??null:null);
 const trials=data.towerTrials.filter(t=>matches(query,t.enemies,'palier '+t.stage));
 const image=(id:string)=>supplied[id]??photoIndex[id]?.image;
 const featured=useMemo(()=>[...data.bosses].filter(b=>matches(query,b.name,b.region,b.nameEn)).sort((a,b)=>{const i=(c:string)=>{const k=order.findIndex(o=>c?.includes(o));return k<0?order.length:k;};return i(a.category)-i(b.category);}),[data.bosses,query]);
 // Le tableau réunit les 12 fiches détaillées et les 150 rencontres de l'index, sans doublon.
 const rows=useMemo(()=>{const seen=new Set(data.bosses.map(b=>b.id));return [...data.bosses.map(b=>({...b,image:image(b.id),detailed:true})),...(data.bossIndex??[]).filter(b=>!seen.has(b.id)).map(b=>({...b,image:image(b.id),detailed:false}))];},[data]);
 return <>
  <Heading index="05" title={fr?'Les boss, un par un.':'Every boss, one by one.'} subtitle={fr?'Les fiches complètes des grands combats, puis toutes les rencontres du jeu avec leurs faiblesses. Clique sur un boss pour voir ses attaques, l’équipe et le plan de combat.':'Full dossiers for the major fights, then every encounter with its weaknesses. Click a boss for its attacks, team and battle plan.'}/>
  <div className="segmented boss-tabs" role="group" aria-label={fr?'Explorer les boss':'Explore bosses'}><button className={view==='index'?'active':''} aria-pressed={view==='index'} onClick={()=>setView('index')}>{fr?'Tous les boss':'All bosses'}</button><button className={view==='tour'?'active':''} aria-pressed={view==='tour'} onClick={()=>setView('tour')}>{fr?'Tour éternelle · 33 épreuves':'Endless Tower · 33 trials'}</button></div>
  {view==='index'&&<>
   <section className="boss-dossiers" aria-label={fr?'Fiches complètes':'Full dossiers'}>
    <h3>{fr?'Fiches complètes':'Full dossiers'} <small>{featured.length}</small></h3>
    <div className="boss-dossiers-grid">{featured.map(b=><button type="button" key={b.id} className="bossfile" onClick={()=>setSelected(b)}>
     <span className="bossfile-img">{image(b.id)?<img src={image(b.id)} alt="" loading="lazy" decoding="async"/>:null}</span>
     <span className="bossfile-copy"><small>{tr(b.category)}</small><strong>{tr(b.name)}</strong><em>{tr(b.region)}</em>{b.weaknesses?.length?<span className="bossfile-weak">{fr?'Faible à ':'Weak to '}{b.weaknesses.map(tr).join(', ')}</span>:null}</span>
    </button>)}</div>
   </section>
   <BossIndex rows={rows as any[]} query={query} onOpen={b=>setSelected(b)}/>
  </>}
  {view==='tour'&&<><div className="editorial-note">{fr?'Tour d’origine : 11 paliers, 3 épreuves par palier. Les quatre tableaux ajoutés ensuite (Maître des lampes chromatique, Duollistes, Cléa déchaînée, Simon l’Étoile divergente) ont leur fiche complète dans « Tous les boss ».':'Original tower: 11 stages, 3 trials each. The four later paintings have full dossiers under All bosses.'}</div><div className="trials-grid">{Array.from({length:11},(_,i)=>i+1).filter(n=>trials.some(t=>t.stage===n)).map(n=><article className="trial-card" key={n}><div className="eyebrow">{fr?'PALIER':'STAGE'} {String(n).padStart(2,'0')}</div>{trials.filter(t=>t.stage===n).map(t=><div className="trial" key={t.id}><span>{fr?'ÉPREUVE':'TRIAL'} {t.trial}</span><p>{t.enemies.map(tr).join(' · ')}</p><div className="tower-foes">{t.enemies.map(name=>{const boss=data.bosses.find(b=>b.name.toLowerCase()===name.toLowerCase());return boss?<button key={name} onClick={()=>setSelected(boss)}>{fr?'Fiche de ':'Dossier for '}{tr(boss.name)}</button>:null})}</div></div>)}<a className="source-link" target="_blank" rel="noopener noreferrer" href={trials.find(t=>t.stage===n)?.sourceUrl}>{fr?'Détail du palier ↗':'Stage details ↗'}</a></article>)}</div></>}
  {selected&&<Modal title={tr(selected.name)} onClose={()=>setSelected(null)}>{supplied[selected.id]?<img loading="lazy" decoding="async" className="archive-shot cinema-image" src={supplied[selected.id]} alt=""/>:<EncounterImage id={selected.id} credit/>}<p className="muted boss-where"><b>{fr?'Où le trouver':'Where to find it'}</b> {tr(selected.region)}</p>{(()=>{const names=[selected.name,(selected as {nameEn?:string}).nameEn].filter(Boolean).map(n=>String(n).toLowerCase());const seen=data.towerTrials.filter(t=>t.enemies.some(e=>names.includes(e.toLowerCase())));return seen.length?<p className="muted boss-where"><b>{fr?'Dans la Tour éternelle':'In the Endless Tower'}</b> {seen.map(t=>(fr?'palier ':'stage ')+t.stage+'·'+t.trial).join(', ')}</p>:null;})()}<div className="affinities"><div><h4>{fr?'Faiblesses':'Weaknesses'}</h4><Tags items={selected.weaknesses} tone="weak"/></div><div><h4>{fr?'Résistances':'Resistances'}</h4><Tags items={selected.resistances} tone="resist"/></div></div>{Boolean(selected.attacks?.length)&&<><h4>{fr?'Attaques à reconnaître':'Attacks to recognise'}</h4><ul className="text-list">{selected.attacks?.map(a=><li key={a}>{tr(a)}</li>)}</ul></>}{'strategy' in selected?<><h4>{fr?'Équipe conseillée':'Suggested team'}</h4><Team ids={selected.team} data={data}/><div className="pills">{selected.buildIds.map(id=>{const build=data.builds.find(b=>b.id===id);return build?<a key={id} href={'/builds?perso='+build.characterId} onClick={()=>setSelected(null)}>{tr(build.name)}</a>:null})}</div><TeamPlan data={data} ids={selected.buildIds}/><h4>{fr?'Plan de combat':'Battle plan'}</h4><Steps items={selected.strategy}/>{Boolean(selected.rewards?.length)&&<><h4>{fr?'Récompenses documentées':'Documented rewards'}</h4><Tags items={selected.rewards}/></>}</>:<p className="hint">{fr?'Cette rencontre figure dans l’index. Le guide source détaille son emplacement ; aucun build vérifié n’est encore publié ici.':'This encounter is in the index. The source guide details its location; no verified build is published here yet.'}</p>}<Evidence item={selected}/></Modal>}
 </>;
}
