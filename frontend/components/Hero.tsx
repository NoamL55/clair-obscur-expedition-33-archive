import {useI18n} from '../i18n';
import {useEffect,useRef} from 'react';

export default function Hero({motion,onExplore}:{motion:boolean;onExplore:()=>void}) {const {tr}=useI18n();
  const scene=useRef<HTMLElement>(null);
  useEffect(()=>{
    const el=scene.current;if(!el||!motion)return;
    const move=(e:PointerEvent)=>{if(e.pointerType==='touch')return;const r=el.getBoundingClientRect();el.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));el.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3));};
    el.addEventListener('pointermove',move,{passive:true});
    return()=>{el.style.setProperty('--mx','0');el.style.setProperty('--my','0');el.removeEventListener('pointermove',move);};
  },[motion]);
  return <section className="hero immersive-hero" ref={scene}>
    <div className="hero-shade"/><div className="hero-grain" aria-hidden="true"/>
    <div className="hero-depth hero-depth-far" aria-hidden="true"/><div className="hero-depth hero-depth-near" aria-hidden="true"/><div className="hero-astral-ring" aria-hidden="true"/><div className="hero-drift-mark" aria-hidden="true">33</div>
    <div className="hero-content"><div className="eyebrow"><span/> {tr(" CLAIR OBSCUR · EXPEDITION 33")}</div>
      <div className="hero-overline">{tr("IL RESTE TANT À PEINDRE.")}</div>
      <h1>{tr("Défiez")}<br/>{tr("l’")}<em>{tr("impossible.")}</em></h1>
      <p>{tr("Six destins. Un monde qui s’efface.")}<br/>{tr("Composez votre équipe, brisez les limites")}<br className="desktop-break"/> {tr(" et laissez votre empreinte sur la Toile.")}</p>
      <div className="hero-actions"><a className="primary-button" href="#builds"><span>{tr("Forger mon équipe")}</span><span aria-hidden="true">{tr("↗")}</span></a><button className="hero-secondary" onClick={onExplore}><span aria-hidden="true">{tr("◈")}</span> {tr(" Entrer dans la Toile")}</button></div>
      <div className="hero-proof"><span><strong>{tr("06")}</strong> {tr(" expéditionnaires")}</span><span><strong>{tr("210")}</strong> {tr(" Pictos")}</span><span><strong>{tr("33")}</strong> {tr(" épreuves")}</span></div>
    </div>
    <button className="portal-hotspot" onClick={onExplore} aria-label={tr("Explorer le décor en 3D")}><span className="hotspot-icon" aria-hidden="true">{tr("✧")}</span><span>{tr("LA TOILE VOUS ATTEND")}<small>{tr("Ouvrir le passage ↗")}</small></span></button>
    <div className="hero-foot"><span>{tr("POUR CEUX QUI VIENDRONT APRÈS.")}</span><a href="#guide" onClick={e=>{e.preventDefault();document.getElementById('guide')?.scrollIntoView({behavior:motion?'smooth':'instant'});document.getElementById('guide')?.focus({preventScroll:true});}}>{tr("EXPLORER LES ARCHIVES ")}<span aria-hidden="true">{tr("↓")}</span></a></div>
  </section>;
}
