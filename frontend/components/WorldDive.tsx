import {useEffect,useRef,type CSSProperties} from 'react';
import {useI18n} from '../i18n';

/** Un plan du film : image (ou carton noir), point vers lequel avance la caméra, et texte court. */
type Shot={href?:string;image?:string;focus?:string;portal?:boolean;kickerFr?:string;kickerEn?:string;fr:string;en:string;factFr?:string;factEn?:string};
const shots:Shot[]=[
  {href:'#chapitres',image:'/images/lumiere-shore.webp',focus:'62% 40%',kickerFr:'Lumière',kickerEn:'Lumière',fr:'Une ville qui compte ses années.',en:'A city counting its years.',factFr:'Ses quais, son Arc de Triomphe brisé, sa tour Eiffel tordue.',factEn:'Its docks, its broken Arc de Triomphe, its twisted Eiffel Tower.'},
  {href:'#chapitres',image:'/images/lumiere-festival.webp',focus:'50% 45%',kickerFr:'Le Gommage',kickerEn:'The Gommage',fr:'Ce soir, on fête ceux qui partent.',en:'Tonight, we celebrate those who leave.',factFr:'Des pétales, des adieux, et une foule qui sait déjà.',factEn:'Petals, farewells, and a crowd that already knows.'},
  {fr:'Chaque année, elle peint un nombre.',en:'Every year, she paints a number.'},
  {href:'#chapitres',image:'/images/monolith-index-noam.webp',focus:'55% 72%',portal:true,kickerFr:'Le Monolithe',kickerEn:'The Monolith',fr:'33.',en:'33.',factFr:'Tous ceux qui ont cet âge disparaissent. L’Expédition 33 part la tuer.',factEn:'Everyone that age vanishes. Expedition 33 sets out to kill her.'},
  {href:'#personnages',image:'/images/continent-party.webp',focus:'58% 42%',kickerFr:'Personnages',kickerEn:'Characters',fr:'Ils ont traversé la mer.',en:'They crossed the sea.',factFr:'Gustave, Maëlle, Lune, Sciel, Verso, Monoco : leurs dossiers, tenues et builds.',factEn:'Gustave, Maelle, Lune, Sciel, Verso, Monoco: dossiers, outfits and builds.'},
  {href:'#atlas',image:'/images/flying-waters.webp',focus:'50% 40%',kickerFr:'Atlas',kickerEn:'Atlas',fr:'Le Continent ne ressemble à rien de connu.',en:'The Continent is like nothing known.',factFr:'Eaux volantes, prairies, falaises : chaque région, ses secrets et ses chemins en vidéo.',factEn:'Flying Waters, meadows, cliffs: every region, its secrets and routes on video.'},
  {href:'#pictos',image:'/images/surreal-cathedral.webp',focus:'50% 52%',kickerFr:'Pictos',kickerEn:'Pictos',fr:'210 Pictos sur la route.',en:'210 Pictos along the way.',factFr:'Chacun avec sa vidéo, calée à la minute où on le trouve.',factEn:'Each with its video, set to the minute it is found.'},
  {fr:'Plus loin, la toile se déchire.',en:'Further on, the canvas tears.'},
  {href:'#boss',image:'/images/renoir-drafts.webp',focus:'50% 45%',portal:true,kickerFr:'Boss',kickerEn:'Bosses',fr:'L’esquisse de Renoir.',en:'Renoir’s Drafts.',factFr:'Des combats de l’histoire jusqu’aux peintures les plus cruelles.',factEn:'From the story battles to the cruellest paintings.'},
  {href:'#boss',image:'/images/noam-scenes/simon.webp',focus:'50% 50%',kickerFr:'Le fond de l’abysse',kickerEn:'The bottom of the abyss',fr:'Simon.',en:'Simon.',factFr:'Le combat le plus redouté du jeu.',factEn:'The most feared fight in the game.'}
];

/** Travelling : la caméra s'enfonce dans chaque plan (le bord avance plus vite que le centre), avec tremblé, grain et cartons. */
export default function WorldDive({motion}:{motion:boolean}){
  const {locale}=useI18n(),fr=locale==='fr';
  const ref=useRef<HTMLElement>(null);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    if(!motion){el.style.setProperty('--dive','0');return;}
    let frame=0,lastY=window.scrollY,lastT=performance.now(),jolt=0;
    const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
      const r=el.getBoundingClientRect(),total=Math.max(1,r.height-window.innerHeight);
      const p=Math.min(1,Math.max(0,-r.top/total));
      const now=performance.now(),speed=Math.abs(window.scrollY-lastY)/Math.max(16,now-lastT);lastY=window.scrollY;lastT=now;
      jolt=Math.min(1,Math.max(jolt*.85,speed*.9));
      el.style.setProperty('--dive',(p*(shots.length-1)).toFixed(4));
      el.style.setProperty('--jolt',jolt.toFixed(3));
      el.style.setProperty('--progress',p.toFixed(4));
    });};
    const settle=window.setInterval(()=>{if(jolt>.01){jolt*=.8;el.style.setProperty('--jolt',jolt.toFixed(3));}},80);
    update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
    return()=>{cancelAnimationFrame(frame);clearInterval(settle);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
  },[motion]);
  return <section className={'world-dive'+(motion?'':' is-static')} ref={ref} style={{'--layers':shots.length} as CSSProperties} aria-label={fr?'Travelling à travers le monde du jeu':'Tracking shot through the game world'}>
    <div className="world-dive-stage">
      <div className="world-dive-camera">
        {shots.map((s,i)=>{
          const copy=<span className="world-dive-copy">{(s.kickerFr||s.kickerEn)&&<small>{fr?s.kickerFr:s.kickerEn}</small>}<strong>{fr?s.fr:s.en}</strong>{(s.factFr||s.factEn)&&<em>{fr?s.factFr:s.factEn}</em>}</span>;
          const style={'--i':i,zIndex:shots.length-i} as CSSProperties;
          if(!s.image)return <div key={i} className="world-dive-layer is-card" style={style} aria-hidden="true">{copy}</div>;
          return <a key={i} className={'world-dive-layer'+(s.portal?' is-portal':'')} href={s.href} style={style}>
            <span className="world-dive-image" style={{backgroundImage:`url("${s.image}")`,transformOrigin:s.focus} as CSSProperties} aria-hidden="true"/>
            <span className="world-dive-depth" style={{backgroundImage:`url("${s.image}")`,transformOrigin:s.focus} as CSSProperties} aria-hidden="true"/>
            {copy}
          </a>;
        })}
      </div>
      <div className="world-dive-grade" aria-hidden="true"/>
      <div className="world-dive-grain" aria-hidden="true"/>
      <div className="world-dive-bars" aria-hidden="true"/>
      <div className="world-dive-progress" aria-hidden="true"><i/></div>
    </div>
  </section>;
}
