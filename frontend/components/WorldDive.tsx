import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {useI18n} from '../i18n';
import VideoLoop from './VideoLoop';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

/** Un plan du film : image (ou carton noir), point vers lequel avance la caméra, et texte court. */
type Shot={video?:{id:string;start:number;end:number;credit:string};href?:string;image?:string;focus?:string;portal?:boolean;kickerFr?:string;kickerEn?:string;fr:string;en:string;factFr?:string;factEn?:string};
const shots:Shot[]=[
  {video:{id:'OOrqIw6J1us',start:123,end:146,credit:'LaytatoClips'},href:'#chapitres',image:'/images/monolith-index-noam.webp',focus:'55% 72%',portal:true,kickerFr:'Le Monolithe',kickerEn:'The Monolith',fr:'Chaque année, elle peint un nombre.',en:'Every year, she paints a number.',factFr:'Défile : la Peintresse efface 34 et peint 33. Tous ceux qui ont cet âge disparaissent.',factEn:'Scroll: the Paintress erases 34 and paints 33. Everyone that age vanishes.'},
  {href:'#chapitres',image:'/images/lumiere-festival.webp',focus:'50% 45%',kickerFr:'Le Gommage',kickerEn:'The Gommage',fr:'Ce soir, on fête ceux qui partent.',en:'Tonight, we celebrate those who leave.',factFr:'Des pétales, des adieux, et une Expédition 33 qui part la tuer.',factEn:'Petals, farewells, and an Expedition 33 setting out to kill her.'},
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
  const diveAt=()=>parseFloat(ref.current?.style.getPropertyValue('--dive')||'0');
  const [near,setNear]=useState(-1);
  useEffect(()=>{const t=window.setInterval(()=>setNear(Math.round(diveAt())),300);return()=>clearInterval(t);},[]);
  // La vidéo du premier plan avance tant qu'on défile, puis se fige sur l'image.
  const [scrolling,setScrolling]=useState(false);
  useEffect(()=>{let t=0;const on=()=>{setScrolling(true);clearTimeout(t);t=window.setTimeout(()=>setScrolling(false),260);};window.addEventListener('scroll',on,{passive:true});window.addEventListener('wheel',on,{passive:true});window.addEventListener('touchmove',on,{passive:true});return()=>{clearTimeout(t);window.removeEventListener('scroll',on);window.removeEventListener('wheel',on);window.removeEventListener('touchmove',on);};},[]);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    if(!motion){el.style.setProperty('--dive','0');return;}
    gsap.registerPlugin(ScrollTrigger);
    const petals=[...el.querySelectorAll<HTMLElement>('.world-dive-petal')];
    const layers=[...el.querySelectorAll<HTMLElement>('.world-dive-layer')];
    const seeds=petals.map((_,i)=>{let x=((i*37)%100)/100-.5;const y=((i*53)%100)/100-.5;if(y>-.05&&x<.1)x=.15+Math.abs(x)*.7;return {z:(i*0.618)%1,x,y,r:(i*47)%360};});
    let jolt=0;const state={d:0};
    const paint=()=>{
      el.style.setProperty('--dive',state.d.toFixed(4));
      el.style.setProperty('--progress',(state.d/(shots.length-1)).toFixed(4));
      layers.forEach((l,i)=>{const near=i>=Math.floor(state.d)-0&&i<=Math.floor(state.d)+1;if(l.hidden===near)l.hidden=!near;});
      // Pétales du Gommage : chacun avance vers la caméra à sa propre profondeur, puis la dépasse.
      petals.forEach((pe,i)=>{const sd=seeds[i];const t=(sd.z+state.d*.55)%1;const sc=.25+Math.pow(t,3)*4.2;const op=t>.86?(1-t)/.14:Math.min(1,t*3);
        pe.style.transform='translate3d('+(sd.x*t*160)+'vw,'+(sd.y*t*120)+'vh,0) rotate('+(sd.r+state.d*90)+'deg) scale('+sc.toFixed(3)+')';
        pe.style.opacity=(op*(t>.75?.55:.9)).toFixed(3);});
    };
    // scrub : la caméra rattrape le défilement avec un temps de retard, comme un vrai travelling.
    const head=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h'))||62;
    const tween=gsap.to(state,{d:shots.length-1,ease:'none',onUpdate:paint,scrollTrigger:{trigger:el,start:()=>'top '+head()+'px',end:'bottom bottom',scrub:1.4,
      onUpdate:self=>{jolt=Math.min(1,Math.max(jolt,Math.abs(self.getVelocity())/2600));}}});
    const settle=gsap.ticker.add(()=>{if(jolt>.005){jolt*=.9;el.style.setProperty('--jolt',jolt.toFixed(3));}});
    paint();
    // Dès que la scène se fixe sous la barre, le film prend la place de la dernière rencontre, sans défilement visible.
    const gate=()=>{el.classList.toggle('is-on',el.getBoundingClientRect().top<=head()+.5);};
    gate();window.addEventListener('scroll',gate,{passive:true});
    return()=>{window.removeEventListener('scroll',gate);tween.scrollTrigger?.kill();tween.kill();gsap.ticker.remove(settle as never);};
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
            {s.video&&motion&&<><VideoLoop id={s.video.id} start={s.video.start} end={s.video.end} active={Math.abs(near-i)<=1} once rate={1.5} scrubbing={i===0?scrolling:undefined}/><small className="video-loop-credit">{fr?'Vidéo':'Video'} · {s.video.credit}</small></>}
            {copy}
          </a>;
        })}
      </div>
      <div className="world-dive-fore" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} className="world-dive-petal"/>)}</div>
      <div className="world-dive-grade" aria-hidden="true"/>
      <div className="world-dive-grain" aria-hidden="true"/>
      <div className="world-dive-bars" aria-hidden="true"/>
      <div className="world-dive-progress" aria-hidden="true"><i/></div>
    </div>
  </section>;
}
