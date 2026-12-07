import {useEffect,useRef,useState} from 'react';
import {useI18n} from '../i18n';

type Stop={id:string;fr:string;en:string;teaseFr:string;teaseEn:string;image:string};
/** L'ordre de la traversée : chaque rubrique débouche sur la suivante. */
const stops:Stop[]=[
  {id:'personnages',fr:'Personnages',en:'Characters',teaseFr:'Six destins, et ce qui les pousse à avancer.',teaseEn:'Six fates, and what keeps them moving.',image:'/images/hero-official.webp'},
  {id:'builds',fr:'Builds',en:'Builds',teaseFr:'Tu les connais. Apprends maintenant à les faire frapper fort.',teaseEn:'You know them. Now learn to make them hit hard.',image:'/images/battlefield-rosace.webp'},
  {id:'pictos',fr:'Pictos',en:'Pictos',teaseFr:'Un build tient à ses Pictos. Voici où ils se cachent.',teaseEn:'A build lives by its Pictos. Here is where they hide.',image:'/images/surreal-cathedral.webp'},
  {id:'atlas',fr:'Atlas',en:'Atlas',teaseFr:'Le Continent est vaste. Ne le traverse pas à l’aveugle.',teaseEn:'The Continent is vast. Do not cross it blind.',image:'/images/continent-map.webp'},
  {id:'collections',fr:'Collections',en:'Collections',teaseFr:'Journaux, disques, tenues : ce que les autres expéditions ont laissé.',teaseEn:'Journals, records, outfits: what other expeditions left behind.',image:'/images/monolith-gommage.webp'},
  {id:'chapitres',fr:'Chapitres',en:'Chapters',teaseFr:'Reprends le fil de l’histoire, acte après acte.',teaseEn:'Pick up the thread of the story, act by act.',image:'/images/paintress-lumiere-4k.webp'},
  {id:'boss',fr:'Boss',en:'Bosses',teaseFr:'Chaque victoire ouvre un monde plus sombre. Simon attend au fond.',teaseEn:'Each victory opens a darker world. Simon waits at the bottom.',image:'/images/noam-scenes/simon.webp'},
  {id:'bestiaire',fr:'Bestiaire',en:'Bestiary',teaseFr:'Avant les géants, il y a tout ce qui rôde.',teaseEn:'Before the giants, there is everything that prowls.',image:'/images/noam-scenes/lampmaster.webp'},
  {id:'astuces',fr:'Astuces',en:'Tips',teaseFr:'Ce que les vétérans auraient aimé savoir plus tôt.',teaseEn:'What veterans wish they had known sooner.',image:'/images/noam-scenes/gustave-bg.webp'},
  {id:'anecdotes',fr:'Anecdotes',en:'Anecdotes',teaseFr:'Ce que la toile ne dit pas, et que les joueurs ratent.',teaseEn:'What the canvas does not say, and players miss.',image:'/images/anecdotes/tour-eiffel-tordue.webp'},
  {id:'gestrals',fr:'Gestrals',en:'Gestrals',teaseFr:'Ils se sont perdus un peu partout. Va les chercher.',teaseEn:'They got lost all over the place. Go and find them.',image:'/images/noam-scenes/monoco-bg.webp'},
  {id:'fleurs',fr:'Fleurs',en:'Flowers',teaseFr:'Un détour par le jardin, là où le jeu rejoint le réel.',teaseEn:'A detour through the garden, where the game meets the real.',image:'/images/noam-scenes/lune-bg.webp'},
  {id:'reseaux',fr:'Réseaux',en:'Socials',teaseFr:'L’expédition continue ailleurs, avec les autres.',teaseEn:'The expedition continues elsewhere, with others.',image:'/images/noam-scenes/sciel-bg.webp'}
];
const THRESHOLD=300;

/** Fin de rubrique : la suite de la traversée. Continuer à défiler au bas de la page fait entrer dans la rubrique suivante. */
export default function JourneyNext({section,motion}:{section:string;motion:boolean}){
  const {locale}=useI18n(),fr=locale==='fr';
  const at=section==='accueil'?-1:stops.findIndex(stop=>stop.id===section);
  const next=at<0?null:stops[(at+1)%stops.length];
  const box=useRef<HTMLAnchorElement>(null);
  const [leaving,setLeaving]=useState(false);
  useEffect(()=>{setLeaving(false);},[section]);
  useEffect(()=>{
    const el=box.current;if(!el||!next)return;
    let charge=0,last=0,touchY=0,gone=false,frame=0;
    const atBottom=()=>el.getBoundingClientRect().bottom<=window.innerHeight+4;
    const paint=()=>el.style.setProperty('--journey-charge',String(Math.min(1,charge/THRESHOLD)));
    const leave=()=>{if(gone)return;gone=true;setLeaving(true);window.setTimeout(()=>{location.hash='#'+next.id;},motion?620:0);};
    const add=(amount:number)=>{if(gone)return;charge=Math.max(0,charge+amount);last=performance.now();paint();if(charge>=THRESHOLD)leave();};
    // La charge retombe si l'on s'arrête : il faut vraiment vouloir continuer.
    const decay=()=>{if(!gone&&charge>0&&performance.now()-last>450){charge=Math.max(0,charge-14);paint();}frame=requestAnimationFrame(decay);};
    frame=requestAnimationFrame(decay);
    const wheel=(e:WheelEvent)=>{if(e.ctrlKey||!atBottom())return;if(e.deltaY>0)add(Math.min(e.deltaY,120));else if(charge){charge=0;paint();}};
    const start=(e:TouchEvent)=>{touchY=e.touches[0].clientY;};
    const move=(e:TouchEvent)=>{const y=e.touches[0].clientY;if(atBottom()&&touchY-y>0)add((touchY-y)*1.6);touchY=y;};
    window.addEventListener('wheel',wheel,{passive:true});window.addEventListener('touchstart',start,{passive:true});window.addEventListener('touchmove',move,{passive:true});
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('wheel',wheel);window.removeEventListener('touchstart',start);window.removeEventListener('touchmove',move);};
  },[next,motion]);
  if(!next)return null;
  return <a ref={box} className={'journey-next'+(leaving?' is-leaving':'')} href={'#'+next.id} aria-label={(fr?'Continuer vers ':'Continue to ')+(fr?next.fr:next.en)}>
    <span className="journey-next-image" style={{backgroundImage:`url("${next.image}")`}} aria-hidden="true"/>
    <span className="journey-next-copy">
      <small>{fr?'La suite de l’expédition':'The expedition continues'}</small>
      <strong>{fr?next.fr:next.en}</strong>
      <em>{fr?next.teaseFr:next.teaseEn}</em>
    </span>
    <span className="journey-next-charge" aria-hidden="true"><i/><b>{fr?'Continue de défiler pour entrer':'Keep scrolling to enter'}</b></span>
  </a>;
}
