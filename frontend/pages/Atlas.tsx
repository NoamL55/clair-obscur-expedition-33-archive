import {useEffect,useMemo,useRef,useState} from 'react';
import type {Catalog} from '../types';
import {matches} from '../types';
import {translate,useI18n} from '../i18n';
import {atlas,locationsFor} from '../atlas-data';
import {Heading,Empty} from '../components/Shared';
import LocationEvidence from '../components/LocationEvidence';

export default function Atlas({data,query,initial,initialMap,initialPicto,onPicto}:{data:Catalog;query:string;initial:string;initialMap?:string;initialPicto?:string;onPicto:(id:string)=>void}){
 const {tr,locale}=useI18n();
 const initialPin=initialPicto?locationsFor(initialPicto).find(p=>!initialMap||p.mapId===initialMap):undefined;
 const startMap=atlas.maps.find(m=>m.id===initialMap)?.id??initialPin?.mapId??atlas.maps.find(m=>tr(m.name)===initial||m.name===initial)?.id??'the-continent';
 const [mapId,setMapId]=useState(startMap),[zoom,setZoom]=useState(1),[selectedId,setSelectedId]=useState(initialPin?.id??''),[missing,setMissing]=useState(false),[imageFailed,setImageFailed]=useState(false);
 const scroll=useRef<HTMLDivElement>(null),drag=useRef<{x:number;y:number;left:number;top:number}|null>(null);
 const map=atlas.maps.find(m=>m.id===mapId)??atlas.maps[0];
 const pins=useMemo(()=>atlas.pins.filter(p=>p.mapId===map.id&&data.pictos.some(item=>item.id===p.pictoId&&matches(query,item.name,item.nameEn,translate(item.nameEn,'fr'),item.region,item.effect))),[map.id,data,query]);
 const selected=pins.find(p=>p.id===selectedId),picto=data.pictos.find(p=>p.id===selected?.pictoId);
 const unknown=data.pictos.filter(p=>!locationsFor(p.id).length&&matches(query,p.name,p.nameEn,translate(p.nameEn,'fr'),p.region));
 const available=new Set(atlas.pins.map(p=>p.pictoId));
 useEffect(()=>{setImageFailed(false);},[mapId]);
 useEffect(()=>{
  if(!selected||!scroll.current)return;
  const host=scroll.current;const frame=requestAnimationFrame(()=>host.scrollTo({left:host.scrollWidth*selected.x/100-host.clientWidth/2,top:host.scrollHeight*selected.y/100-host.clientHeight/2,behavior:'instant'}));
  return()=>cancelAnimationFrame(frame);
 },[selected?.id,zoom]);
 function changeMap(id:string){setMapId(id);setSelectedId('');setZoom(1);setMissing(false);}
 return <>
  <Heading index="04" title={tr('Chaque trace mène quelque part.')} subtitle={tr('Choisissez une zone, cliquez sur un ping et retrouvez le Picto dans sa capture de gameplay.')} count={available.size}/>
  <a className="outline-button" href="#collections">{locale==='fr'?'Carte des tenues, coiffures et armes':'Outfit, haircut and weapon map'}</a><div className="atlas-coverage"><span>⌖ {available.size}/210 {tr('Pictos avec repères')}</span><span>◈ {atlas.maps.length} {tr('cartes')}</span><span>▶ {atlas.videos.length} {tr('parcours minutés')}</span></div>
  <div className="atlas-layout atlas-interactive">
   <div className="map-shell">
    <div className="map-tools"><label className="map-select"><span className="sr-only">{tr('Carte à explorer')}</span><select value={mapId} onChange={e=>changeMap(e.target.value)}>{atlas.maps.map(m=><option key={m.id} value={m.id}>{tr(m.name)}</option>)}</select></label><button onClick={()=>setZoom(z=>Math.max(1,z-.5))} disabled={zoom===1} aria-label={tr('Réduire la carte')}>−</button><output>{Math.round(zoom*100)}%</output><button onClick={()=>setZoom(z=>Math.min(4,z+.5))} disabled={zoom===4} aria-label={tr('Agrandir la carte')}>+</button><button onClick={()=>{setZoom(1);scroll.current?.scrollTo({left:0,top:0});}} aria-label={tr('Réinitialiser la carte')}>↺</button></div>
    <div ref={scroll} className="map-scroll map-pan" tabIndex={0} aria-label={tr('Carte interactive : tabulation pour choisir les points, flèches pour défiler')}
     onPointerDown={e=>{if(e.pointerType!=='mouse'||(e.target as HTMLElement).closest('button'))return;drag.current={x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};e.currentTarget.setPointerCapture(e.pointerId);}}
     onPointerMove={e=>{if(!drag.current)return;e.currentTarget.scrollLeft=drag.current.left-(e.clientX-drag.current.x);e.currentTarget.scrollTop=drag.current.top-(e.clientY-drag.current.y);}}
     onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}>
     <div className="map-canvas" style={{width:zoom*100+'%',aspectRatio:map.width+'/'+map.height}}>
      {imageFailed?<p role="alert">{tr('La carte ne peut pas être chargée. Utilisez le lien source.')}</p>:<img loading="lazy" decoding="async" src={map.image} alt={tr(map.name)} draggable={false} onError={()=>setImageFailed(true)}/>}
      {!imageFailed&&pins.map((p,i)=>{const item=data.pictos.find(x=>x.id===p.pictoId)!;return <button key={p.id} className={'map-pin '+(selectedId===p.id?'selected':'')} style={{left:p.x+'%',top:p.y+'%'}} aria-label={item.name+' · '+tr(p.precision==='region'?'Repère de région':'Repère dans la zone')} aria-pressed={selectedId===p.id} title={item.name} onClick={()=>{setSelectedId(p.id);setMissing(false);}}><span>{i+1}</span></button>;})}
     </div>
    </div>
    <div className="map-caption"><strong>{tr(map.name)}</strong> · <a href={map.sourceUrl} target="_blank" rel="noopener noreferrer">GMTreks ↗</a><p>{tr(map.kind==='overview'?'Vue du Continent : les pings indiquent les régions d’obtention. Ouvrez une carte de zone pour les positions à l’intérieur.':'Plan de zone réalisé par GMTreks. Les pings reprennent ses coordonnées, sans position inventée.')}</p><small>{tr('Les annotations des images conservent la langue de leur auteur.')}</small></div>
   </div>
   <aside className="atlas-sidebar">
    <div className="segmented atlas-tabs"><button aria-pressed={!missing} onClick={()=>setMissing(false)}>{tr('Dans cette zone')} · {pins.length}</button><button aria-pressed={missing} onClick={()=>setMissing(true)}>{tr('Sans repère')} · {unknown.length}</button></div>
    {picto&&!missing?<div className="atlas-selected" key={selected!.id}><div className="eyebrow">{tr('VOTRE DESTINATION')}</div><h3>{picto.name}</h3><p>{picto.effect}</p><LocationEvidence picto={picto} pin={selected}/><button className="outline-button wide" onClick={()=>onPicto(picto.id)}>{tr('Ouvrir la fiche complète')} ↗</button><button className="source-link" onClick={()=>setSelectedId('')}>{tr('Revenir à la liste')}</button></div>:<div className="atlas-results" aria-label={tr('Liste des Pictos')}>
     {missing?unknown.map(p=><button key={p.id} onClick={()=>onPicto(p.id)}><span className="gold-text">◇</span><div><strong>{p.name}</strong><small>{p.region}</small><p>{atlas.videos.some(v=>v.pictoId===p.id)?tr('Parcours vidéo disponible'):tr('Parcours visuel à documenter')}</p></div></button>):pins.map((p,i)=>{const item=data.pictos.find(x=>x.id===p.pictoId)!;return <button key={p.id} onClick={()=>setSelectedId(p.id)}><span className="atlas-list-number">{i+1}</span><div><strong>{item.name}</strong><small>{tr(p.precision==='region'?'Repère de région':'Repère dans la zone')} · {item.cost??'?'} {tr('points de Lumina')}</small></div></button>;})}
     {!(missing?unknown.length:pins.length)&&<Empty/>}
    </div>}
    <p className="hint">{locale==='fr'?'Les pings numérotés correspondent à la liste. Zoomez puis faites glisser la carte ; sur mobile, balayez avec un doigt.':'Numbered pins match the list. Zoom then drag the map; on mobile, swipe with one finger.'}</p>
   </aside>
  </div>
 </>;
}
