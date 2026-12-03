import {useState} from 'react';
import {atlas,locationsFor,timestamp,type AtlasPin} from '../atlas-data';
import {useI18n} from '../i18n';
import type {Picto} from '../types';

export default function LocationEvidence({picto,pin,onNavigate}:{picto:Picto;pin?:AtlasPin;onNavigate?:()=>void}){
 const {tr}=useI18n(),[index,setIndex]=useState(0),[failed,setFailed]=useState(false);
 const locations=locationsFor(picto.id),current=pin??locations[index]??locations[0];
 const map=atlas.maps.find(m=>m.id===current?.mapId),video=atlas.videos.find(v=>v.pictoId===picto.id);
 return <section className="location-evidence">
  <div className="location-steps"><strong>{tr('1. Choisissez la zone et le repère sur la carte.')}</strong><strong>{tr('2. Comparez la capture avec le décor du jeu.')}</strong><strong>{tr('3. Ouvrez la vidéo au bon minutage si disponible.')}</strong></div>
  <div className="evidence-heading"><span className="eyebrow">{tr('SUR LES TRACES DU PICTO')}</span>{current&&<span className="tag">{tr(current.precision==='area'?'Repère dans la zone':'Repère de région')}</span>}</div>
  {map&&current&&<div className="picto-map-preview"><img src={map.image} alt={tr(map.name)}/><span className="picto-preview-pin" style={{left:current.x+'%',top:current.y+'%'}}>⌖</span></div>}
  {current?.image&&!failed?<a className="gameplay-shot cinema-image" href={current.image} target="_blank" rel="noopener noreferrer" aria-label={tr('Agrandir la capture de gameplay')}><img key={current.image} src={current.image} loading="lazy" alt={picto.name+' · '+tr(map?.name??'')} onError={()=>setFailed(true)}/><span>{tr('Capture de gameplay')} <b>↗</b></span></a>:<p className="hint">{tr('Aucune capture disponible pour ce parcours.')}</p>}
  {map&&<><p className="location-map-name">⌖ {tr(map.name)}</p><p className="hint">{tr(map.kind==='overview'?'Ce point situe la région sur le Continent. Consultez la capture ou le parcours pour le lieu de récupération.':'Coordonnées reprises de la carte de zone GMTreks. La capture montre le repère visuel associé ; plusieurs exemplaires peuvent exister.')}</p></>}
  {!pin&&locations.length>1&&<label className="select-label">{tr('Autre emplacement')}<select value={index} onChange={e=>{setIndex(Number(e.target.value));setFailed(false);}}>{locations.map((p,i)=><option value={i} key={p.id}>{tr(atlas.maps.find(m=>m.id===p.mapId)?.name??p.mapId)} · {i+1}</option>)}</select></label>}
  <div className="dialog-actions">
   {current&&<a className="outline-button" href={'#atlas?map='+current.mapId+'&picto='+picto.id} onClick={onNavigate}>{tr('Ping sur la carte')} ⌖</a>}
   {video&&<a className="primary-button video-route" href={video.url} target="_blank" rel="noopener noreferrer">▶ {tr('Voir le parcours')} <strong>{timestamp(video.seconds)}</strong> ↗</a>}
  </div>
  {video&&<p className="hint">{tr('Minutage publié dans le guide vidéo.')} <a href={video.sourceUrl} target="_blank" rel="noopener noreferrer">{video.author} · {tr('Source du minutage')} ↗</a></p>}
  {current&&<a className="source-link" href={current.sourceUrl} target="_blank" rel="noopener noreferrer">GMTreks · {tr('Carte et capture source')} ↗</a>}
  {!current&&!video&&<p className="hint">{tr('Parcours visuel à documenter. Le lien source de la fiche reste disponible.')}</p>}
 </section>;
}
