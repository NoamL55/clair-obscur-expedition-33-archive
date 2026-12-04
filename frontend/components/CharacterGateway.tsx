import {useEffect,useMemo,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import VideoLinks from './VideoLinks';
import {useI18n} from '../i18n';
import type {Catalog} from '../types';
import {fuzzyMatches} from '../types';
import {characterLore} from '../character-lore';
import collectibles from '../../public/data/collectibles.json';
import '../character-redesign.css';

const people=[['maelle','Maëlle'],['verso','Verso'],['lune','Lune'],['sciel','Sciel'],['monoco','Monoco'],['gustave','Gustave']] as const;
const storyPeople=[people[1],people[0],people[5],people[3],people[2],people[4]];
const storyBackground:Record<string,string>={verso:'verso-bg',maelle:'maelle-bg',gustave:'gustave-bg',sciel:'sciel-bg',lune:'lune-bg',monoco:'monoco-bg'};
const videos:Record<string,string>={
 maelle:'https://www.youtube.com/watch?v=xdD1Jch6UK0',
 verso:'https://www.youtube.com/watch?v=ClR9n7eo3PE',
 lune:'https://www.youtube.com/watch?v=2-9NUF1fguw',
 sciel:'https://www.youtube.com/watch?v=QUfuYbeOi5c',
 monoco:'https://www.youtube.com/watch?v=AjDH4_uPsFQ',
 gustave:'https://www.youtube.com/watch?v=rWXYBSohs0o'
};
type Tab='story'|'builds'|'gear';
type Kind='all'|'weapon'|'outfit'|'hair';
const englishMotif:Record<string,string>={maelle:'FREEDOM',verso:'MYSTERY',lune:'KNOWLEDGE',sciel:'TWILIGHT',monoco:'COMBAT',gustave:'HOPE'};

export default function CharacterGateway({motion,data,initial='',showPrelude=false}:{motion:boolean;data:Catalog|null;initial?:string;showPrelude?:boolean}){
 const {locale,tr}=useI18n(),fr=locale==='fr';
 const [selected,setSelected]=useState(people.some(([id])=>id===initial)?initial:'');
 const [tab,setTab]=useState<Tab>('story');
 const [kind,setKind]=useState<Kind>('all');
 const [search,setSearch]=useState('');
 const [buildIndex,setBuildIndex]=useState(0);
 const [storyIndex,setStoryIndex]=useState(0);
 const preludeRef=useRef<HTMLElement>(null);
 const storyRef=useRef<HTMLElement>(null);
 useEffect(()=>{if(initial&&people.some(([id])=>id===initial)){setSelected(initial);setTab('story');}},[initial]);
 useEffect(()=>{const scene=preludeRef.current;if(!scene||!motion)return;let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const rect=scene.getBoundingClientRect();const distance=Math.max(1,rect.height-window.innerHeight);const progress=Math.min(1,Math.max(0,-rect.top/distance));scene.style.setProperty('--prelude-progress',progress.toFixed(3));scene.dataset.step=progress<.18?'intro':progress<.49?'gommage':progress<.79?'expedition':'end';});};update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};},[motion,showPrelude]);
 useEffect(()=>{const scene=storyRef.current;if(!scene||!showPrelude)return;let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const rect=scene.getBoundingClientRect();const distance=Math.max(1,rect.height-window.innerHeight);const progress=Math.min(1,Math.max(0,-rect.top/distance));setStoryIndex(Math.min(storyPeople.length-1,Math.floor(progress*storyPeople.length)));scene.style.setProperty('--story-progress',progress.toFixed(3));});};update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};},[showPrelude]);
 const character=data?.characters.find(person=>person.id===selected);
 const builds=data?.builds.filter(build=>build.characterId===selected)??[];
 const build=builds[buildIndex]??builds[0];
 const gear=useMemo(()=>collectibles.items.filter(item=>item.character.split(' / ').includes(people.find(([id])=>id===selected)?.[1]??'')),[selected]);
 const filteredGear=gear.filter(item=>(kind==='all'||item.kind===kind)&&fuzzyMatches(search,item.name,item.nameFr));
 function choose(id:string){if(selected===id){setSelected('');return;}setSelected(id);setTab('story');setKind('all');setSearch('');setBuildIndex(0);}
 function parallax(event:PointerEvent<HTMLDivElement>){if(!motion||event.pointerType==='touch')return;const rect=event.currentTarget.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width-.5;const y=(event.clientY-rect.top)/rect.height-.5;event.currentTarget.style.setProperty('--shift-x',`${Math.round(x*26)}px`);event.currentTarget.style.setProperty('--shift-y',`${Math.round(y*18)}px`);event.currentTarget.style.setProperty('--tilt-y',`${(x*8).toFixed(2)}deg`);event.currentTarget.style.setProperty('--tilt-x',`${(-y*5).toFixed(2)}deg`);}
 // Un geste = une rencontre : molette, balayage tactile et flèches font avancer d'un personnage, puis la page repart normalement aux extrémités.
 const storyIndexRef=useRef(0);storyIndexRef.current=storyIndex;
 useEffect(()=>{const scene=storyRef.current;if(!scene||!showPrelude)return;let lockUntil=0,touchY=0;
  const pinned=()=>{const r=scene.getBoundingClientRect();return r.top<=150&&r.bottom>=window.innerHeight-2;};
  const step=(dir:number)=>{const target=storyIndexRef.current+dir;if(target<0||target>=storyPeople.length)return false;if(performance.now()<lockUntil)return true;lockUntil=performance.now()+(motion?900:200);goToStory(target);return true;};
  const wheel=(e:WheelEvent)=>{if(e.ctrlKey||Math.abs(e.deltaY)<4||!pinned())return;if(step(Math.sign(e.deltaY)))e.preventDefault();};
  const start=(e:TouchEvent)=>{touchY=e.touches[0].clientY;};
  const move=(e:TouchEvent)=>{if(!pinned())return;const dy=touchY-e.touches[0].clientY;const dir=Math.sign(dy);const target=storyIndexRef.current+dir;if(dir&&target>=0&&target<storyPeople.length)e.preventDefault();if(Math.abs(dy)>45){if(step(dir))touchY=e.touches[0].clientY;}};
  const key=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(/INPUT|SELECT|TEXTAREA/.test(t.tagName)||!pinned())return;const dir=e.key==='ArrowDown'||e.key==='PageDown'?1:e.key==='ArrowUp'||e.key==='PageUp'?-1:0;if(dir&&step(dir))e.preventDefault();};
  window.addEventListener('wheel',wheel,{passive:false});window.addEventListener('touchstart',start,{passive:true});window.addEventListener('touchmove',move,{passive:false});window.addEventListener('keydown',key);
  return()=>{window.removeEventListener('wheel',wheel);window.removeEventListener('touchstart',start);window.removeEventListener('touchmove',move);window.removeEventListener('keydown',key);};},[showPrelude,motion]);
 function goToStory(index:number){const scene=storyRef.current;if(!scene)return;const distance=Math.max(1,scene.offsetHeight-window.innerHeight);window.scrollTo({top:scene.getBoundingClientRect().top+window.scrollY+distance*(index+.1)/storyPeople.length,behavior:motion?'smooth':'instant'});}
 return <>{showPrelude&&<section ref={preludeRef} className="gateway-prelude" aria-label={fr?'Entrée de l’Archive':'Archive entrance'}>
  <div className="gateway-prelude-stage"><div className="gateway-prelude-sky" aria-hidden="true"/><div className="gateway-prelude-city" aria-hidden="true"/><div className="gateway-prelude-veil" aria-hidden="true"/><div className="gateway-prelude-shards" aria-hidden="true">{Array.from({length:15},(_,index)=><i key={index} style={{'--shard-x':`${(index*43+5)%97}%`,'--shard-bottom':`${(index*19+3)%67}%`,'--shard-rise':`${220+(index%5)*105}px`,'--shard-size':`${18+(index%4)*15}px`} as CSSProperties}/>)}</div><div className="gateway-prelude-petals" aria-hidden="true">{Array.from({length:36},(_,index)=><i key={index} style={{'--petal-x':`${(index*37+11)%96}%`,'--petal-bottom':`${(index*17+3)%56}%`,'--petal-rise':`${180+(index%6)*85}px`,'--petal-size':`${9+(index%5)*3}px`} as CSSProperties}/>)}</div>
   <div className="gateway-prelude-copy"><span className="gateway-prelude-kicker">{fr?'L’ARCHIVE · EXPÉDITION 33':'THE ARCHIVE · EXPEDITION 33'}</span><h1>{fr?<>Le monde<br/><em>attend.</em></>:<>The world<br/><em>awaits.</em></>}</h1><p>{fr?'Six destins face à l’impossible. Entre dans l’expédition et découvre ce qui les anime.':'Six destinies facing the impossible. Enter the expedition and discover what drives them.'}</p><a href="#personnages-galerie" onClick={event=>{event.preventDefault();document.getElementById('personnages-galerie')?.scrollIntoView({behavior:motion?'smooth':'instant'});}}>{fr?'DÉCOUVRIR LES PERSONNAGES':'DISCOVER THE CHARACTERS'} <span aria-hidden="true">↘</span></a></div>
   <div className="gateway-prelude-echo gateway-prelude-echo-one"><small>{fr?'LE GOMMAGE':'THE GOMMAGE'}</small><p>{fr?'Le nombre se fissure. Le monde retient son souffle.':'The number fractures. The world holds its breath.'}</p></div>
   <div className="gateway-prelude-echo gateway-prelude-echo-two"><small>{fr?'L’EXPÉDITION':'THE EXPEDITION'}</small><p>{fr?'Sous le Monolithe, six destins avancent ensemble.':'Beneath the Monolith, six destinies move forward together.'}</p></div>
   <div className="gateway-prelude-end"><span>{fr?'LA SUITE DE L’HISTOIRE':'THE STORY CONTINUES'}</span><a href="#personnages-galerie" onClick={event=>{event.preventDefault();document.getElementById('personnages-galerie')?.scrollIntoView({behavior:motion?'smooth':'instant'});}}>{fr?'Rencontrer l’expédition':'Meet the expedition'} <span aria-hidden="true">↓</span></a></div>
   <div className="gateway-prelude-scroll" aria-hidden="true"><span>{fr?'DÉFILER POUR ENTRER':'SCROLL TO ENTER'}</span><i/></div>
  </div>
 </section>}{showPrelude?<section ref={storyRef} id="personnages-galerie" tabIndex={-1} className="character-scroll-story" aria-label={fr?'Rencontrer les six personnages':'Meet the six characters'}>
  <div className="character-scroll-stage">
   <div className="character-scroll-ambient" aria-hidden="true"/>
   <div className="character-scroll-topline"><span>CLAIR OBSCUR · EXPEDITION 33</span><span>{fr?'LES VISAGES DE L’EXPÉDITION':'FACES OF THE EXPEDITION'}</span></div>
   {storyPeople.map(([id,name],index)=>{const active=storyIndex===index,lore=characterLore[id],role=data?.characters.find(person=>person.id===id)?.role;return <article key={id} className={'character-scroll-slide'+(active?' is-current':index<storyIndex?' is-before':' is-after')} aria-hidden={!active}>
    <div className="character-scroll-scene" style={{backgroundImage:`url('/images/noam-scenes/${storyBackground[id]}.png')`}} aria-hidden="true"/>
    <div className="character-scroll-art"><img src={'/images/portraits/'+id+'-hd.webp'} alt=""/></div>
    <div className="character-scroll-copy"><span className="character-scroll-count">{fr?'RENCONTRE':'ENCOUNTER'} {String(index+1).padStart(2,'0')} <i/> 06</span><span className="character-scroll-motif">{fr?lore.motif:englishMotif[id]}</span><h2>{name}</h2><p>{role?tr(role):fr?lore.motif:englishMotif[id]}</p><a href={'#personnages?perso='+id} tabIndex={active?0:-1}>{fr?'Ouvrir son dossier':'Open their dossier'} <span aria-hidden="true">↗</span></a></div>
   </article>;})}
   <div className="character-scroll-bottom"><span>{fr?'DÉFILE POUR LES RENCONTRER':'SCROLL TO MEET THEM'}</span><div className="character-scroll-progress" aria-hidden="true"><i/></div><a href="#personnages">{fr?'VOIR TOUS LES PERSONNAGES':'VIEW ALL CHARACTERS'} ↗</a></div>
   <div className="character-scroll-dots" aria-label={fr?'Choisir une rencontre':'Choose an encounter'}>{storyPeople.map(([id,name],index)=><button key={id} type="button" className={index===storyIndex?'is-current':''} onClick={()=>goToStory(index)} aria-label={(fr?'Voir ':'View ')+name} aria-current={index===storyIndex?'step':undefined}><span>{String(index+1).padStart(2,'0')}</span></button>)}</div>
  </div>
 </section>:<section id="personnages-galerie" tabIndex={-1} className={'character-gateway-v2'+(selected?' has-selection':'')} aria-label={fr?'Choisir parmi les six personnages':'Choose from six characters'}>
  <div className="gateway-v2-heading"><div><span className="gateway-v2-kicker">CLAIR OBSCUR · EXPEDITION 33</span><h1>{fr?'Choisis ton expéditionnaire.':'Choose your expeditioner.'}</h1></div><p>{fr?'Six destins. Touchez un portrait : son histoire et son arsenal restent dans son cadre.':'Six destinies. Select a portrait: their story and arsenal stay inside their frame.'}</p></div>
  <div className="gateway-v2-panels">{people.map(([id,name],index)=>{
   const active=selected===id, lore=characterLore[id];
   return <div key={id} className={'gateway-v2-panel'+(active?' is-active':'')} onPointerMove={parallax} onPointerLeave={event=>{for(const key of ['--shift-x','--shift-y','--tilt-x','--tilt-y'])event.currentTarget.style.removeProperty(key);}}>
    <button className="gateway-v2-select" type="button" onClick={()=>choose(id)} aria-expanded={active} aria-label={(fr?'Afficher les informations de ':'Show details for ')+name}>
     <span className="gateway-v2-plane gateway-v2-plane-back" aria-hidden="true"/><span className="gateway-v2-plane gateway-v2-plane-mid" aria-hidden="true"/>
     <img className="gateway-v2-person" src={'/images/portraits/'+id+'-hd.webp'} alt=""/>
     <span className="gateway-v2-index">{String(index+1).padStart(2,'0')} / 06</span>
     <span className="gateway-v2-name"><small>{fr?lore.motif:englishMotif[id]}</small><strong>{name}</strong><em>{active?fr?'Refermer':'Close':fr?'Découvrir':'Discover'} <span aria-hidden="true">{active?'−':'+'}</span></em></span>
    </button>
    {active&&<div className="gateway-v2-detail" key={id}>
      <header className="gateway-v2-detail-head"><div><small>{fr?'DOSSIER DE L’EXPÉDITION':'EXPEDITION DOSSIER'}</small><h2>{tr(name)}</h2><p>{character?tr(character.role):fr?'Chargement des archives…':'Loading the archive…'}</p></div><a href={videos[id]} target="_blank" rel="noopener noreferrer" aria-label={(fr?'Voir une vidéo de ':'Watch a video of ')+name}>{fr?'Voir la vidéo':'Watch video'} ↗<small>{id==='verso'?(fr?'Bande-annonce du jeu':'Game trailer'):(fr?'Bande-annonce du personnage':'Character trailer')}</small></a></header>
      <div className="gateway-v2-tabs" role="tablist" aria-label={fr?'Rubriques du dossier':'Dossier sections'}>{(['story','builds','gear'] as const).map(value=><button key={value} type="button" role="tab" aria-selected={tab===value} className={tab===value?'is-current':''} onClick={()=>setTab(value)}>{value==='story'?(fr?'Histoire':'Story'):value==='builds'?'Builds':(fr?'Arsenal & style':'Gear & style')}</button>)}</div>
      <div className="gateway-v2-scroll" role="tabpanel">
       {tab==='story'&&<div className="gateway-v2-story"><h3>{fr?'Son histoire':'Their story'}</h3><p>{fr?lore.fr:lore.en}</p><h3>{fr?'En combat':'In combat'}</h3><p>{character?tr(character.mechanic):'…'}</p><a href="https://www.expedition33.com/overview/characters" target="_blank" rel="noopener noreferrer">{fr?'Biographie officielle':'Official biography'} ↗</a></div>}
       {tab==='builds'&&<div className="gateway-v2-builds">{builds.length>1&&<div className="gateway-v2-build-picker">{builds.map((item,i)=><button type="button" key={item.id} className={i===buildIndex?'is-current':''} onClick={()=>setBuildIndex(i)}>{tr(item.name)}</button>)}</div>}{build?<div className="gateway-v2-build"><small>{tr(build.stage)} · {tr(build.style==='fun'?'FUN':'PUISSANT')}</small><h3>{tr(build.name)}</h3><dl><div><dt>{fr?'Arme':'Weapon'}</dt><dd>{tr(build.weapon)}</dd></div><div><dt>{fr?'Attributs':'Attributes'}</dt><dd>{tr(build.attributes.join(' · '))}</dd></div></dl><h4>{fr?'Compétences':'Skills'}</h4><p>{tr(build.skills.join(' · '))}</p><h4>Pictos</h4><p>{build.pictos.map(pic=>tr(data?.pictos.find(item=>item.id===pic)?.name??pic)).join(' · ')}</p><h4>Luminas</h4><p>{build.luminas.map(pic=>tr(data?.pictos.find(item=>item.id===pic)?.name??pic)).join(' · ')}</p><h4>{fr?'Rotation':'Rotation'}</h4><ol>{build.rotation.map((step,i)=><li key={i}>{tr(step)}</li>)}</ol><p className="gateway-v2-build-note">{tr(build.caveat)}</p></div>:<p>{fr?'Aucun build disponible.':'No build available.'}</p>}</div>}
       {tab==='gear'&&<div className="gateway-v2-gear"><p className="gateway-v2-gear-intro">{gear.length} {fr?'armes, tenues et coiffures répertoriées pour ce personnage. Sélectionnez un objet pour voir son emplacement.':'weapons, outfits and hairstyles listed for this character. Select an item to see its location.'}</p><div className="gateway-v2-gear-tools"><input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder={fr?'Rechercher un objet…':'Search an item…'} aria-label={fr?'Rechercher dans son équipement':'Search their gear'}/><div>{(['all','weapon','outfit','hair'] as const).map(value=><button type="button" key={value} className={kind===value?'is-current':''} onClick={()=>setKind(value)}>{value==='all'?(fr?'Tout':'All'):value==='weapon'?(fr?'Armes':'Weapons'):value==='outfit'?(fr?'Tenues':'Outfits'):(fr?'Coiffures':'Hair')}</button>)}</div></div><div className="gateway-v2-gear-list">{filteredGear.map(item=><a key={item.id} href={'#collections?perso='+id+'&objet='+encodeURIComponent(item.id)}><small>{item.kind==='weapon'?(fr?'ARME':'WEAPON'):item.kind==='outfit'?(fr?'TENUE':'OUTFIT'):(fr?'COIFFURE':'HAIRSTYLE')}</small><strong>{fr?item.nameFr:item.name}</strong><span>↗</span></a>)}</div>{!filteredGear.length&&<p>{fr?'Aucun objet trouvé.':'No item found.'}</p>}<VideoLinks topic="outfits" characterId={id}/></div>}
      </div>
    </div>}
   </div>;
  })}</div>
  <div className="gateway-v2-source">{fr?'Portraits et panorama du jeu · Sandfall Interactive / Kepler Interactive · Ouverture composée d’après le visuel fourni par Noam':'Game portraits and panorama · Sandfall Interactive / Kepler Interactive · Entrance composed from an image supplied by Noam'} · <a href="https://www.expedition33.com/" target="_blank" rel="noopener noreferrer">{fr?'Source des visuels':'Visual source'} ↗</a></div>
 </section>}</>;
}
