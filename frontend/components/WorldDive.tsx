import {useEffect,useRef,type CSSProperties} from 'react';
import {useI18n} from '../i18n';

type Layer={href:string;image:string;kickerFr:string;kickerEn:string;fr:string;en:string;factFr:string;factEn:string};
/** Chaque couche est un tableau : en défilant, on plonge à travers lui jusqu'au suivant. */
const layers:Layer[]=[
  {href:'#chapitres',image:'/images/paintress-lumiere-4k.webp',kickerFr:'Chapitres',kickerEn:'Chapters',fr:'Chaque année, elle peint un nombre.',en:'Each year, she paints a number.',factFr:'Le Monolithe affiche 33 : tous ceux qui ont cet âge disparaissent au Gommage.',factEn:'The Monolith shows 33: everyone that age vanishes in the Gommage.'},
  {href:'#anecdotes',image:'/images/anecdotes/tour-eiffel-tordue.webp',kickerFr:'Anecdotes',kickerEn:'Anecdotes',fr:'Une tour Eiffel tordue a tout décidé.',en:'A twisted Eiffel Tower decided everything.',factFr:'L’équipe imaginait un monde victorien, avant que ce croquis n’impose la Belle Époque.',factEn:'The team pictured a Victorian world until this sketch imposed the Belle Époque.'},
  {href:'#atlas',image:'/images/endless-tower-map.webp',kickerFr:'Atlas',kickerEn:'Atlas',fr:'Le Continent ne se traverse pas à l’aveugle.',en:'Do not cross the Continent blind.',factFr:'Régions, secrets et chemins, avec les vidéos des créateurs qui les ont explorés.',factEn:'Regions, secrets and routes, with videos from the creators who explored them.'},
  {href:'#boss',image:'/images/renoir-drafts.webp',kickerFr:'Boss',kickerEn:'Bosses',fr:'Sous la toile, il reste un brouillon.',en:'Beneath the canvas lies a draft.',factFr:'Et au fond de l’esquisse de Renoir, Simon attend ceux qui sont allés trop loin.',factEn:'And at the bottom of Renoir’s Drafts, Simon waits for those who went too far.'},
  {href:'#boss',image:'/images/noam-scenes/simon.webp',kickerFr:'Le fond de l’abysse',kickerEn:'The bottom of the abyss',fr:'Simon.',en:'Simon.',factFr:'Le combat le plus redouté du jeu. Son équipe, ses attaques et ses builds sont dans sa fiche.',factEn:'The most feared fight in the game. His team, attacks and builds are in his dossier.'}
];

export default function WorldDive({motion}:{motion:boolean}){
  const {locale}=useI18n(),fr=locale==='fr';
  const ref=useRef<HTMLElement>(null);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    if(!motion){el.style.setProperty('--dive','0');return;}
    let frame=0;
    const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const r=el.getBoundingClientRect();const total=Math.max(1,r.height-window.innerHeight);const p=Math.min(1,Math.max(0,-r.top/total));el.style.setProperty('--dive',(p*(layers.length-1)).toFixed(4));});};
    update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
  },[motion]);
  return <section className={'world-dive'+(motion?'':' is-static')} ref={ref} style={{'--layers':layers.length} as CSSProperties} aria-label={fr?'Plongée dans l’Archive':'Dive into the Archive'}>
    <div className="world-dive-stage">
      {layers.map((l,i)=><a key={i} className="world-dive-layer" href={l.href} style={{'--i':i,zIndex:layers.length-i} as CSSProperties}>
        <span className="world-dive-image" style={{backgroundImage:`url("${l.image}")`}} aria-hidden="true"/>
        <span className="world-dive-copy"><small>{fr?l.kickerFr:l.kickerEn}</small><strong>{fr?l.fr:l.en}</strong><em>{fr?l.factFr:l.factEn}</em></span>
      </a>)}
      <div className="world-dive-hint" aria-hidden="true">{fr?'Continue de défiler pour plonger':'Keep scrolling to dive'}</div>
    </div>
  </section>;
}
