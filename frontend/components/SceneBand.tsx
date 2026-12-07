import {useEffect,useRef} from 'react';
import {useI18n} from '../i18n';

/** Un plan large en bas de chaque rubrique : l'image avance doucement au défilement, une phrase la légende. */
const bands:Record<string,{image:string;fr:string;en:string}>={
  builds:{image:'/images/continent-party.webp',fr:'Un build, c’est une équipe qui tient debout ensemble.',en:'A build is a team that stands together.'},
  pictos:{image:'/images/flying-waters.webp',fr:'Certains Pictos dorment au fond de l’eau.',en:'Some Pictos sleep at the bottom of the water.'},
  atlas:{image:'/images/endless-tower-map.webp',fr:'Chaque point de la carte cache un détour.',en:'Every point on the map hides a detour.'},
  collections:{image:'/images/lumiere-festival.webp',fr:'Ce que les autres expéditions ont laissé derrière elles.',en:'What other expeditions left behind.'},
  chapitres:{image:'/images/paintress-lumiere-4k.webp',fr:'L’histoire avance, la Peintresse attend.',en:'The story moves on, the Paintress waits.'},
  bestiaire:{image:'/images/noam-scenes/lampmaster.webp',fr:'Tout ce qui rôde a un point faible.',en:'Everything that prowls has a weak spot.'},
  astuces:{image:'/images/lumiere-shore.webp',fr:'Les vétérans connaissent les raccourcis de Lumière.',en:'Veterans know the shortcuts of Lumière.'},
  gestrals:{image:'/images/noam-scenes/monoco-bg.webp',fr:'Neuf Gestrals perdus. Sastro compte sur toi.',en:'Nine lost Gestrals. Sastro is counting on you.'},
  fleurs:{image:'/images/continent-party.webp',fr:'Les prairies du Continent ont leurs fleurs, et le réel aussi.',en:'The Continent’s meadows have their flowers, and so does the real world.'},
  reseaux:{image:'/images/lumiere-festival.webp',fr:'Pour ceux qui viendront après.',en:'For those who come after.'}
};

export default function SceneBand({section,motion}:{section:string;motion:boolean}){
  const {locale}=useI18n(),fr=locale==='fr';
  const ref=useRef<HTMLElement>(null);
  const band=bands[section];
  useEffect(()=>{
    const el=ref.current;if(!el||!motion)return;let frame=0;
    const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const r=el.getBoundingClientRect();const p=Math.min(1,Math.max(0,(window.innerHeight-r.top)/(window.innerHeight+r.height)));el.style.setProperty('--band',p.toFixed(4));});};
    update();window.addEventListener('scroll',update,{passive:true});return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);};
  },[motion,section]);
  if(!band)return null;
  return <section className="scene-band" ref={ref} aria-label={fr?band.fr:band.en}>
    <span className="scene-band-image" style={{backgroundImage:`url("${band.image}")`}} aria-hidden="true"/>
    <p>{fr?band.fr:band.en}</p>
  </section>;
}
