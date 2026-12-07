import {useEffect,useRef,type CSSProperties} from 'react';
import {useI18n} from '../i18n';

/** Un plan : une image, le point vers lequel la caméra avance (focus), et ce qu'on y découvre. */
type Shot={href:string;image:string;focus:string;kickerFr:string;kickerEn:string;fr:string;en:string;factFr:string;factEn:string};
const shots:Shot[]=[
  {href:'#chapitres',image:'/images/lumiere-shore.webp',focus:'62% 40%',kickerFr:'Depuis la rive de Lumière',kickerEn:'From the shore of Lumière',fr:'Au-delà de l’eau, quelque chose attend.',en:'Beyond the water, something waits.',factFr:'Lumière, ses quais et sa tour Eiffel tordue. Avance : le Monolithe est là-bas.',factEn:'Lumière, its docks and its twisted Eiffel Tower. Move in: the Monolith is out there.'},
  {href:'#chapitres',image:'/images/monolith-index-noam.webp',focus:'55% 70%',kickerFr:'Le Monolithe',kickerEn:'The Monolith',fr:'Là-bas, le Monolithe.',en:'Out there, the Monolith.',factFr:'Chaque année, la Peintresse y inscrit un nombre. Cette année : 33.',factEn:'Every year, the Paintress writes a number on it. This year: 33.'},
  {href:'#personnages',image:'/images/hero-official.webp',focus:'42% 45%',kickerFr:'Personnages',kickerEn:'Characters',fr:'Six destins qui partent vers lui.',en:'Six fates heading towards it.',factFr:'Gustave, Maëlle, Lune, Sciel, Verso et Monoco : leurs dossiers, leurs tenues, leurs builds.',factEn:'Gustave, Maelle, Lune, Sciel, Verso and Monoco: their dossiers, outfits and builds.'},
  {href:'#pictos',image:'/images/surreal-cathedral.webp',focus:'50% 52%',kickerFr:'Pictos',kickerEn:'Pictos',fr:'210 Pictos cachés sur la route.',en:'210 Pictos hidden along the way.',factFr:'Où les trouver, ce qu’ils coûtent en Lumina, et les vidéos qui montrent le chemin.',factEn:'Where to find them, their Lumina cost, and the videos that show the way.'},
  {href:'#atlas',image:'/images/endless-tower-map.webp',focus:'55% 42%',kickerFr:'Atlas',kickerEn:'Atlas',fr:'Le Continent, région par région.',en:'The Continent, region by region.',factFr:'Secrets, portes du Manoir, chemins : rien ne se traverse à l’aveugle.',factEn:'Secrets, Manor doors, routes: nothing is crossed blind.'},
  {href:'#boss',image:'/images/renoir-drafts.webp',focus:'50% 45%',kickerFr:'Boss',kickerEn:'Bosses',fr:'Sous la toile, l’esquisse de Renoir.',en:'Beneath the canvas, Renoir’s Drafts.',factFr:'Des combats de l’histoire jusqu’aux peintures les plus cruelles.',factEn:'From the story battles to the cruellest paintings.'},
  {href:'#boss',image:'/images/noam-scenes/simon.webp',focus:'50% 50%',kickerFr:'Le fond de l’abysse',kickerEn:'The bottom of the abyss',fr:'Simon.',en:'Simon.',factFr:'Le combat le plus redouté du jeu. Son équipe, ses attaques et ses builds sont dans sa fiche.',factEn:'The most feared fight in the game. His team, attacks and builds are in his dossier.'}
];

/** Travelling : chaque image est un plan dans lequel la caméra s'enfonce, avec un léger tremblé de caméra portée. */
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
      // Plus on défile vite, plus la caméra tremble, puis elle se calme.
      jolt=Math.min(1,Math.max(jolt*.85,speed*.9));
      el.style.setProperty('--dive',(p*(shots.length-1)).toFixed(4));
      el.style.setProperty('--jolt',jolt.toFixed(3));
    });};
    const settle=window.setInterval(()=>{if(jolt>.01){jolt*=.8;el.style.setProperty('--jolt',jolt.toFixed(3));}},80);
    update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
    return()=>{cancelAnimationFrame(frame);clearInterval(settle);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
  },[motion]);
  return <section className={'world-dive'+(motion?'':' is-static')} ref={ref} style={{'--layers':shots.length} as CSSProperties} aria-label={fr?'Travelling vers le Monolithe':'Tracking shot towards the Monolith'}>
    <div className="world-dive-stage">
      <div className="world-dive-camera">
        {shots.map((s,i)=><a key={i} className="world-dive-layer" href={s.href} style={{'--i':i,zIndex:shots.length-i} as CSSProperties}>
          <span className="world-dive-image" style={{backgroundImage:`url("${s.image}")`,transformOrigin:s.focus} as CSSProperties} aria-hidden="true"/>
          <span className="world-dive-copy"><small>{fr?s.kickerFr:s.kickerEn}</small><strong>{fr?s.fr:s.en}</strong><em>{fr?s.factFr:s.factEn}</em></span>
        </a>)}
      </div>
      <div className="world-dive-grain" aria-hidden="true"/>
      <div className="world-dive-bars" aria-hidden="true"/>
      <div className="world-dive-hint" aria-hidden="true">{fr?'Continue de défiler pour avancer':'Keep scrolling to move in'}</div>
    </div>
  </section>;
}
