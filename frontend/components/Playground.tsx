import {useI18n} from '../i18n';
import {useEffect,useRef,useState} from 'react';
import type {Build,Catalog} from '../types';
import {Modal} from './Shared';

export function CanvasExplorer({moon,setMoon,zoom,setZoom,onBurst,onClose,motion}:{moon:boolean;setMoon:(v:boolean)=>void;zoom:number;setZoom:(v:number)=>void;onBurst:()=>void;onClose:()=>void;motion:boolean}) {const {tr}=useI18n();
  const [shattered,setShattered]=useState(false);
  return <Modal title={tr("De l’autre côté de la Toile.")} onClose={onClose} className="toile-dialog">
    <p>{tr("Un instant suspendu. Déplacez la souris pour changer de perspective.")}</p>
    <div className="toile-controls"><div><span className="eyebrow">{tr("LUMIÈRE")}</span><div className="segmented"><button aria-pressed={!moon} className={!moon?'active':''} onClick={()=>setMoon(false)}>{tr("☀ Crépuscule")}</button><button aria-pressed={moon} className={moon?'active':''} onClick={()=>setMoon(true)}>{tr("☾ Clair de lune")}</button></div></div>
      <label className="zoom-control"><span>{tr("PROFONDEUR ")}<output>{tr(zoom)}{tr("%")}</output></span><input type="range" min="0" max="100" value={zoom} onChange={e=>setZoom(Number(e.target.value))} aria-label={tr("Profondeur de la scène")}/></label>
      <button className="primary-button" disabled={!motion} onClick={()=>{onBurst();setShattered(true);}}>{tr("Faire éclater la Toile ")}<span aria-hidden="true">{tr("✧")}</span></button>
    </div><p className="toile-note" role="status">{tr(!motion?'Mode Calme : décor fixe. Activez Immersion pour animer les fragments.':shattered?'Les fragments se dispersent, puis retrouvent leur orbite.':'Touchez la lumière. Rapprochez les fragments. Prenez le temps.')}</p>
    <small className="concept-credit">{tr("Décor original imaginé pour L’Archive · illustration générée et fragments 3D interactifs.")}</small>
  </Modal>;
}

function ParryGame(){const {tr}=useI18n();
  const [phase,setPhase]=useState<'ready'|'playing'|'result'>('ready');
  const [message,setMessage]=useState('Visez la zone dorée.'),[streak,setStreak]=useState(0),[best,setBest]=useState(0);
  const startTime=useRef(0),frame=useRef(0),track=useRef<HTMLDivElement>(null),running=useRef(false);
  useEffect(()=>{const pause=()=>{if(document.hidden&&running.current){running.current=false;cancelAnimationFrame(frame.current);setPhase('result');setMessage('Épreuve interrompue. Prêt à recommencer ?');}};document.addEventListener('visibilitychange',pause);return()=>{running.current=false;cancelAnimationFrame(frame.current);document.removeEventListener('visibilitychange',pause);};},[]);
  function tick(now:number){if(!running.current)return;const p=Math.min((now-startTime.current)/2000,1);track.current?.style.setProperty('--progress',String(p));if(p>=1){running.current=false;setPhase('result');setMessage('Trop tard. Attendez la zone dorée, puis parez !');setStreak(0);}else frame.current=requestAnimationFrame(tick);}
  function play(){
    if(running.current){running.current=false;cancelAnimationFrame(frame.current);const delta=Math.abs(performance.now()-startTime.current-1600);const hit=delta<=100;const next=hit?streak+1:0;setStreak(next);setBest(Math.max(best,next));setMessage(delta<=45?'Parade parfaite !':hit?'Parade réussie !':performance.now()-startTime.current<1600?'Trop tôt. Laissez venir le coup.':'Trop tard. Encore une tentative.');setPhase('result');}
    else{startTime.current=performance.now();running.current=true;setPhase('playing');setMessage('Le coup approche…');track.current?.style.setProperty('--progress','0');frame.current=requestAnimationFrame(tick);}
  }
  return <><p>{tr("Appuyez quand le trait lumineux entre dans la zone dorée. Cliquez ou utilisez Entrée sur le bouton.")}</p><div className="parry-arena"><span className="parry-sigil" aria-hidden="true">{tr("✧")}</span><div className="parry-track" ref={track}><span className="parry-target"/><span className="parry-cursor"/></div><div className="parry-timing"><span>{tr("ATTENDRE")}</span><span>{tr("PARER")}</span></div><p role="status" className="parry-status">{tr(message)}</p><button className="primary-button" onClick={play}>{tr(phase==='playing'?'PARER MAINTENANT':phase==='ready'?'Commencer l’épreuve':'Retenter la parade')} <span aria-hidden="true">{tr("◇")}</span></button><div className="parry-score"><span>{tr("Série ")}<strong>{tr(streak)}</strong></span><span>{tr("Record de session ")}<strong>{tr(best)}</strong></span></div></div><p className="hint">{tr("Mini-jeu original du site. Ces timings ne reproduisent pas les attaques du jeu.")}</p></>;
}

export default function Playground({data,onExplore}:{data:Catalog;onExplore:()=>void}) {const {tr}=useI18n();
  const [panel,setPanel]=useState<'oracle'|'parry'|null>(null),[draw,setDraw]=useState<Build|null>(null),[number,setNumber]=useState(0);
  function pick(){const candidates=data.builds.filter(b=>b.style==='fun'&&b.id!==draw?.id);const pool=candidates.length?candidates:data.builds;setDraw(pool[Math.floor(Math.random()*pool.length)]??null);setNumber(n=>n+1);setPanel('oracle');}
  const character=data.characters.find(c=>c.id===draw?.characterId);
  return <><div className="playground"><div className="playground-intro"><span className="eyebrow">{tr("HORS DU CADRE")}</span><h3>{tr("La Toile a ses secrets.")}</h3></div><button className="experiment-button" onClick={pick}><span className="experiment-symbol" aria-hidden="true">{tr("✺")}</span><span><strong>{tr("La Toile décide")}</strong><small>{tr("Un build inattendu à essayer")}</small></span><span aria-hidden="true">{tr("↗")}</span></button><button className="experiment-button" onClick={()=>setPanel('parry')}><span className="experiment-symbol" aria-hidden="true">{tr("◈")}</span><span><strong>{tr("L’art de la parade")}</strong><small>{tr("Défiez votre sens du rythme")}</small></span><span aria-hidden="true">{tr("↗")}</span></button><button className="experiment-button world-button" onClick={onExplore}><span className="experiment-symbol" aria-hidden="true">{tr("☾")}</span><span><strong>{tr("Traverser la Toile")}</strong><small>{tr("Un monde à manipuler")}</small></span><span aria-hidden="true">{tr("↗")}</span></button></div>
    {tr(panel==='oracle'&&draw&&<Modal title={tr("La Toile a choisi.")} onClose={()=>setPanel(null)}><div className="oracle-card" key={number}><img loading="lazy" decoding="async" src={'/images/'+draw.characterId+'.webp'} alt={tr(character?.name??draw.characterId)}/><div><span className="eyebrow">{tr(character?.name)} {tr(" · BUILD FUN")}</span><h3>{tr(draw.name)}</h3><p>{tr(draw.weapon)}</p><p className="hint">{tr(draw.caveat)}</p></div></div><div className="dialog-actions"><button className="outline-button" onClick={pick}>{tr("✺ Repeindre le destin")}</button><a className="primary-button" href={'#personnages?perso='+draw.characterId+'&style=fun'} onClick={()=>setPanel(null)}>{tr("Découvrir ce build ↗")}</a></div><p className="hint">{tr("Tirage parmi les builds créatifs documentés dans le guide. Vérifiez les équipements requis.")}</p></Modal>)}
    {tr(panel==='parry'&&<Modal title={tr("L’art de la parade.")} onClose={()=>setPanel(null)}><ParryGame/></Modal>)}
  </>;
}
