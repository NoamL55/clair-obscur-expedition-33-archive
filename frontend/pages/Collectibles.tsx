import {useState} from 'react';
import VideoMoment from '../components/VideoMoment';
import {useI18n} from '../i18n';
import {Heading,Empty} from '../components/Shared';
import {fuzzyMatches} from '../types';
import {timestamp} from '../atlas-data';
import data from '../../public/data/collectibles.json';
import weaponsDoc from '../../public/data/weapons.json';
type Weapon={name:string;nameInGuide?:string|null;element:string|null;scaling:string|null;passives:{level:number;effectFr:string}[]|null;howToGet:string|null;sourceUrl:string};
const weaponOf=(name:string)=>(weaponsDoc.weapons as Weapon[]).find(w=>w.name===name||w.nameInGuide===name);
export default function Collectibles({query,initial,initialCharacter=''}:{query:string;initial:string;initialCharacter?:string}){
 const {locale,tr}=useI18n();
 const label=(fr:string,en:string)=>locale==='fr'?fr:en;
 const kinds={outfit:label('Tenues','Outfits'),hair:label('Coiffures','Haircuts'),weapon:label('Armes','Weapons'),journal:label('Journaux d’expédition','Expedition journals'),record:label('Disques','Music records'),cage:label('Cages de peinture','Paint cages')};
 const [kind,setKind]=useState(''),[id,setId]=useState(initial),[character,setCharacter]=useState(initialCharacter);
 const characters=[['maelle','Maelle'],['verso','Verso'],['lune','Lune'],['sciel','Sciel'],['monoco','Monoco'],['gustave','Gustave']];
 const rows=data.items.filter(i=>(!kind||i.kind===kind)&&(!character||i.character.split(' / ').includes(characters.find(([id])=>id===character)?.[1]??''))&&fuzzyMatches(query,i.name,i.nameFr,i.character,data.maps.find(m=>m.id===i.mapId)?.name));
 const selected=rows.find(i=>i.id===id)??rows[0];
 const map=data.maps.find(m=>m.id===selected?.mapId);
 return <><Heading index="⌖" title={label('Tout ce qui se ramasse','Everything you can collect')} subtitle={label('Armes, tenues, coiffures, journaux d’expédition, disques et cages de peinture, chacun avec une capture de l’endroit exact.','Weapons, outfits, haircuts, expedition journals, records and paint cages, each with a screenshot of the exact spot.')} count={rows.length}/>
 <div className="filter-row"><label>{label('Personnage','Character')} <select value={character} onChange={e=>setCharacter(e.target.value)}><option value="">{label('Tous','All')}</option>{characters.map(([id,name])=><option key={id} value={id}>{tr(name)}</option>)}</select></label><label>{label('Catégorie','Category')} <select value={kind} onChange={e=>setKind(e.target.value)}><option value="">{label('Toutes','All')}</option>{Object.entries(kinds).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
 {selected&&<label>{label('Objet','Item')} <select value={selected.id} onChange={e=>setId(e.target.value)}>{rows.map(i=><option key={i.id} value={i.id}>{locale==='fr'?i.nameFr:i.name} · {tr(data.maps.find(m=>m.id===i.mapId)?.name)}</option>)}</select></label>}</div>
 {selected&&map?<article className="collectible-dossier" key={selected.id}><h3>{locale==='fr'?selected.nameFr:selected.name}</h3>{selected.kind==='weapon'&&(()=>{const w=weaponOf(selected.name);return w?<div className="weapon-stats"><div className="tags">{w.element&&<span className="tag gold">{label('Élément','Element')} : {w.element}</span>}{w.scaling&&<span className="tag">{w.scaling}</span>}</div>{w.passives?<ol className="weapon-passives">{w.passives.map(p=><li key={p.level}><b>{label('Niveau','Level')} {p.level}</b> {p.effectFr}</li>)}</ol>:<p className="muted">{label('Arme de départ, sans passif.','Starting weapon, no passive.')}</p>}{w.howToGet&&<p><b>{label('Comment l’obtenir','How to get it')}</b> {w.howToGet}</p>}<a className="source-link" href={w.sourceUrl} target="_blank" rel="noopener noreferrer">{label('Fiche de l’arme','Weapon page')} · Fextralife ↗</a></div>:null;})()}
 <div className="collectible-media">
 <figure><a href={selected.sourceUrl} target="_blank" rel="noreferrer"><div className="map-canvas" style={{aspectRatio:map.width+'/'+map.height}}><img loading="lazy" decoding="async" src={map.image} alt={tr(map.name)}/><span className="map-pin selected" style={{left:selected.x+'%',top:selected.y+'%'}}>⌖</span></div></a><figcaption>{tr(map.name)} · {selected.precision==='region'?label('Repère de région','Region marker'):label('Repère dans la zone','Area marker')}</figcaption></figure>
 <figure>{selected.image?<a href={selected.image} target="_blank" rel="noreferrer"><img loading="lazy" decoding="async" className="archive-shot cinema-image" src={selected.image} alt={label('Capture sur place','Location screenshot')}/></a>:<p>{label('Capture à documenter','Screenshot pending')}</p>}<figcaption>{label('Capture de repérage','Location reference')} · GMTreks</figcaption></figure>
 </div><a className="source-link" href={selected.sourceUrl} target="_blank" rel="noreferrer">GMTreks ↗</a>
 <VideoMoment kind="items" id={selected.id}/>{selected.videos.map(v=><p key={v.url}><a className="outline-button" href={v.url} target="_blank" rel="noreferrer">▶ {label('Parcours','Walkthrough')} {timestamp(v.seconds)} · {v.author}</a></p>)}
 </article>:<Empty/>}</>;
}
