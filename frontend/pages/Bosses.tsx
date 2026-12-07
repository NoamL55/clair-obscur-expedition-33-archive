import {useEffect,useRef,useState,type CSSProperties,type ReactNode,isValidElement} from 'react';
import EncounterImage from '../components/EncounterImage';
import TeamPlan from '../components/TeamPlan';
import BossIndex from '../components/BossIndex';
import {useStepScroll} from '../components/useStepScroll';
import {useI18n} from '../i18n';
import type {Boss,Catalog,Enemy} from '../types';
import {matches} from '../types';
import {Heading,Empty,Evidence,Modal,Tags,Steps,Team} from '../components/Shared';
import photos from '../../public/data/encounter-photos.json';
import overrides from '../../public/data/boss-photo-overrides.json';

type View='parcours'|'tour'|'index';
const story=[
 ['encounter-012-goblu','ACTE I · LE PREMIER CHOC','ACT I · FIRST SHOCK'],
 ['encounter-017-lampmaster','ACTE I · LES FALAISES','ACT I · THE CLIFFS'],
 ['dualliste','ACTE II · LE DUEL','ACT II · THE DUEL'],
 ['encounter-024-visages','ACTE II · LES MASQUES','ACT II · THE MASKS'],
 ['encounter-028-sirene','ACTE II · LE CHANT','ACT II · THE SONG'],
 ['paintress','ACTE II · LE MONOLITHE','ACT II · THE MONOLITH'],
 ['renoir-final','ACTE III · LUMIÈRE','ACT III · LUMIÈRE']
] as const;
const supplied:Record<string,string>={simon:'/images/noam-scenes/simon.webp',dualliste:'/images/noam-scenes/dualliste.webp','chromatic-lampmaster':'/images/noam-scenes/lampmaster.webp','clea-unleashed':'/images/noam-scenes/clea-unleashed.webp','simon-divergent':'/images/noam-scenes/simon-divergent.webp'};
const photoIndex={...photos,...overrides} as Record<string,{image:string;sourceUrl:string;author:string}>;
const extra=['clea','serpenphare','sprong'];
const challenge=['chromatic-lampmaster','clea-unleashed'];

export default function Bosses({data,query}:{data:Catalog;query:string}){
 const {tr,locale}=useI18n(),fr=locale==='fr';
 const [view,setView]=useState<View>('parcours');
 const [selected,setSelected]=useState<Boss|Enemy|null>(null);
 const [journeyIndex,setJourneyIndex]=useState(0);
 const journeyRef=useRef<HTMLDivElement>(null);
 const trials=data.towerTrials.filter(t=>matches(query,t.enemies,'palier '+t.stage));
 const find=(id:string)=>data.bosses.find(b=>b.id===id)??data.bossIndex?.find(b=>b.id===id);
 const image=(id:string)=>supplied[id]??photoIndex[id]?.image??'/images/battlefield-rosace.webp';
 const bg=(id:string)=>({'--boss-image':`url("${image(id)}")`}) as CSSProperties;
 const storyCard=([id,frLabel,enLabel]:typeof story[number],index:number)=>{const boss=find(id);if(!boss||!matches(query,boss.name,boss.region))return null;return <button key={id} type="button" className="boss-journey-card" onClick={()=>setSelected(boss)} style={bg(id)}><span className="boss-journey-number">{String(index+1).padStart(2,'0')} / 07</span><span className="boss-journey-copy"><small>{fr?frLabel:enLabel}</small><strong>{tr(boss.name)}</strong><span>{tr(boss.region)}</span><em>{fr?'Ouvrir la fiche du combat':'Open the battle dossier'} ↗</em></span></button>};
 const tile=(id:string,index:number)=>{const boss=find(id);if(!boss||!matches(query,boss.name,boss.region))return null;return <button key={id} type="button" className="boss-challenge-card" onClick={()=>setSelected(boss)} style={bg(id)}><span>{String(index+1).padStart(2,'0')}</span><strong>{tr(boss.name)}</strong><small>{tr(boss.region)}</small><em>{fr?'Équipe, attaques et builds':'Team, attacks and builds'} ↗</em></button>};
 const simon=find('simon'),divergent=find('simon-divergent');
 const panels:ReactNode[]=[
  <div className="boss-journey-intro"><span>{fr?'I · L’HISTOIRE':'I · THE STORY'}</span><h2>{fr?'Chaque victoire ouvre un monde plus sombre.':'Each victory opens a darker world.'}</h2><p>{fr?'Les grands affrontements de la campagne, dans l’ordre de la traversée.':'The major campaign battles, in the order of the journey.'}</p></div>,
  ...story.map(storyCard),
  <div className="boss-journey-intro boss-beyond-intro"><span>{fr?'II · AU-DELÀ DU RÉCIT':'II · BEYOND THE STORY'}</span><h2>{fr?'Cléa et les géants du Continent.':'Clea and the giants of the Continent.'}</h2><p>{fr?'Ces combats optionnels préparent la suite. Maëlle peinte et Cléa font partie des secrets de ce monde.':'These optional battles prepare what comes next. Painted Maëlle and Clea are part of this world’s secrets.'}</p></div>,
  ...extra.map(tile),
  <div className="boss-warning"><span>{fr?'LA LUMIÈRE S’ÉTEINT':'THE LIGHT FADES'}</span><h2>{fr?'Vous êtes encore là ?':'Still here?'}</h2><p>{fr?'Êtes-vous sûr de vouloir continuer ?':'Are you sure you want to continue?'}</p><i aria-hidden="true">↓</i></div>,
  simon&&<button type="button" className="boss-simon-card" onClick={()=>setSelected(simon)} style={bg('simon')}><span>III · {fr?'LE FOND DE L’ABYSSE':'THE BOTTOM OF THE ABYSS'}</span><strong>Simon</strong><em>{fr?'Voir son équipe, ses attaques et ses builds':'View his team, attacks and builds'} ↗</em></button>,
  <div className="boss-journey-intro boss-after-intro"><span>{fr?'IV · POUR LES PASSIONNÉS DE COMBAT':'IV · FOR THOSE WHO LIVE FOR BATTLE'}</span><h2>{fr?'Les tableaux ne sont pas vides.':'The paintings are not empty.'}</h2><p>{fr?'La Tour éternelle, ses 33 épreuves et les tableaux ajoutés ensuite réservent les affrontements les plus exigeants.':'The Endless Tower, its 33 trials and the later paintings hold the most demanding fights.'}</p><button type="button" onClick={()=>setView('tour')}>{fr?'Explorer les 33 épreuves':'Explore the 33 trials'} ↗</button></div>,
  ...challenge.map(tile),
  divergent&&<button type="button" className="boss-divergent-card" onClick={()=>setSelected(divergent)} style={bg('simon-divergent')}><span>{fr?'LE DERNIER TABLEAU':'THE FINAL PAINTING'}</span><strong>{tr(divergent.name)}</strong><em>{fr?'Préparer l’ultime combat':'Prepare the ultimate battle'} ↗</em></button>
 ].filter(Boolean);
 useEffect(()=>{const scene=journeyRef.current;if(view!=='parcours'||!scene)return;let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const rect=scene.getBoundingClientRect();const distance=Math.max(1,rect.height-window.innerHeight);const progress=Math.min(1,Math.max(0,-rect.top/distance));const position=progress*panels.length;const phase=position%1;setJourneyIndex(Math.min(panels.length-1,Math.floor(position)));scene.style.setProperty('--boss-progress',progress.toFixed(3));scene.style.setProperty('--boss-scale',(1.08+phase*.055).toFixed(3));scene.style.setProperty('--boss-drift',`${(-phase*1.6).toFixed(2)}%`);});};update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};},[view,panels.length,query]);
 useStepScroll(journeyRef,panels.length,journeyIndex,view==='parcours',true);
 // Simon a son thème : arriver sur lui (ou ouvrir sa fiche) lance « We Lost » dans le lecteur.
 const simonStep=simon?panels.findIndex(panel=>isValidElement(panel)&&(panel.props as {className?:string}).className==='boss-simon-card'):-1;
 const facingSimon=(view==='parcours'&&simonStep>=0&&journeyIndex===simonStep)||selected?.id==='simon';
 useEffect(()=>{if(facingSimon)window.dispatchEvent(new CustomEvent('archive-music-cue',{detail:'gwAL9RG5YK8'}));},[facingSimon]);
 return <>
  <Heading index="05" title={fr?'La descente vers l’impossible.':'The descent into the impossible.'} subtitle={fr?'Des affrontements de l’histoire aux tableaux les plus cruels. Choisis un boss pour découvrir ses faiblesses et ton plan de combat.':'From the story battles to the cruelest paintings. Select a boss to see weaknesses and a battle plan.'}/>
  <div className="segmented boss-tabs" role="group" aria-label={fr?'Explorer les boss':'Explore bosses'}><button className={view==='parcours'?'active':''} aria-pressed={view==='parcours'} onClick={()=>setView('parcours')}>{fr?'Le parcours':'The journey'}</button><button className={view==='tour'?'active':''} aria-pressed={view==='tour'} onClick={()=>setView('tour')}>{fr?'Les 33 épreuves':'The 33 trials'}</button><button className={view==='index'?'active':''} aria-pressed={view==='index'} onClick={()=>setView('index')}>{fr?'Tous les boss':'All bosses'}</button></div>
  {view==='parcours'&&<div className="boss-journey" ref={journeyRef} style={{'--boss-steps':panels.length} as CSSProperties}>
   <div className="boss-journey-stage"><div className="boss-journey-vignette" aria-hidden="true"/><div className="boss-journey-particles" aria-hidden="true">{Array.from({length:18},(_,index)=><i key={index} style={{'--particle-x':`${(index*37+9)%100}%`,'--particle-delay':`${(index%9)*-.73}s`,'--particle-size':`${2+(index%4)*2}px`} as CSSProperties}/>)}</div>{panels.map((panel,index)=><div className={'boss-journey-panel'+(index===journeyIndex?' is-current':index<journeyIndex?' is-before':' is-after')} key={index} aria-hidden={index!==journeyIndex}>{panel}</div>)}<div className="boss-journey-progress"><span>{String(journeyIndex+1).padStart(2,'0')} / {String(panels.length).padStart(2,'0')}</span><i><b/></i><span>{fr?'DÉFILER':'SCROLL'} ↓</span></div></div>
   <p className="boss-supplied-credit">{fr?'Captures de référence fournies par Noam · Clair Obscur: Expedition 33 © Sandfall Interactive / Kepler Interactive.':'Reference screenshots supplied by Noam · Clair Obscur: Expedition 33 © Sandfall Interactive / Kepler Interactive.'}</p>
  </div>}
  {view==='tour'&&<><div className="editorial-note">{fr?'Tour d’origine : 11 paliers, 3 épreuves par palier. Les quatre tableaux ajoutés ensuite ont leurs fiches dans « Le parcours ».':'Original tower: 11 stages, 3 trials each. The four later paintings have dossiers in The journey.'}</div><div className="trials-grid">{Array.from({length:11},(_,i)=>i+1).filter(n=>trials.some(t=>t.stage===n)).map(n=><article className="trial-card" key={n}><div className="eyebrow">{fr?'PALIER':'STAGE'} {String(n).padStart(2,'0')}</div>{trials.filter(t=>t.stage===n).map(t=><div className="trial" key={t.id}><span>{fr?'ÉPREUVE':'TRIAL'} {t.trial}</span><p>{t.enemies.map(tr).join(' · ')}</p><div className="tower-foes">{t.enemies.map(name=>{const boss=data.bosses.find(b=>b.name.toLowerCase()===name.toLowerCase());return boss?<button key={name} onClick={()=>setSelected(boss)}>{fr?'Fiche de ':'Dossier for '}{tr(boss.name)}</button>:null})}</div></div>)}<a className="source-link" target="_blank" rel="noopener noreferrer" href={trials.find(t=>t.stage===n)?.sourceUrl}>{fr?'Détail du palier ↗':'Stage details ↗'}</a></article>)}</div></>}
  {view==='index'&&<BossIndex rows={(data.bossIndex?.length?data.bossIndex:data.bosses) as any[]} query={query} onOpen={b=>setSelected(b)}/>}
  {view==='parcours'&&query&&!story.some(([id])=>matches(query,find(id)?.name,find(id)?.region))&&!data.bosses.some(b=>matches(query,b.name,b.region))&&<Empty/>}
  {selected&&<Modal title={tr(selected.name)} onClose={()=>setSelected(null)}>{supplied[selected.id]?<img loading="lazy" decoding="async" className="archive-shot cinema-image" src={supplied[selected.id]} alt=""/>:<EncounterImage id={selected.id} credit/>}<p className="muted">{tr(selected.region)}</p><div className="affinities"><div><h4>{fr?'Faiblesses':'Weaknesses'}</h4><Tags items={selected.weaknesses} tone="weak"/></div><div><h4>{fr?'Résistances':'Resistances'}</h4><Tags items={selected.resistances} tone="resist"/></div></div>{Boolean(selected.attacks?.length)&&<><h4>{fr?'Attaques à reconnaître':'Attacks to recognise'}</h4><ul className="text-list">{selected.attacks?.map(a=><li key={a}>{tr(a)}</li>)}</ul></>}{'strategy' in selected?<><h4>{fr?'Équipe conseillée':'Suggested team'}</h4><Team ids={selected.team} data={data}/><div className="pills">{selected.buildIds.map(id=>{const build=data.builds.find(b=>b.id===id);return build?<a key={id} href={'#personnages?perso='+build.characterId} onClick={()=>setSelected(null)}>{tr(build.name)}</a>:null})}</div><TeamPlan data={data} ids={selected.buildIds}/><h4>{fr?'Plan de combat':'Battle plan'}</h4><Steps items={selected.strategy}/>{Boolean(selected.rewards?.length)&&<><h4>{fr?'Récompenses documentées':'Documented rewards'}</h4><Tags items={selected.rewards}/></>}</>:<p className="hint">{fr?'Cette rencontre figure dans l’index. Le guide source détaille son emplacement ; aucun build vérifié n’est encore publié ici.':'This encounter is in the index. The source guide details its location; no verified build is published here yet.'}</p>}<Evidence item={selected}/></Modal>}
 </>;
}
