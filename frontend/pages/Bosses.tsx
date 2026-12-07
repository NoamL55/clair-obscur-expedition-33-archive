import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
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
import towerPhotos from '../../public/data/tower-photos.json';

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
const supplied:Record<string,string>={'encounter-037-alicia':'/images/noam-scenes/alicia.webp',simon:'/images/noam-scenes/simon.webp',dualliste:'/images/noam-scenes/dualliste.webp','chromatic-lampmaster':'/images/noam-scenes/lampmaster.webp','clea-unleashed':'/images/noam-scenes/clea-unleashed.webp','simon-divergent':'/images/noam-scenes/simon-divergent.webp'};
const photoIndex={...photos,...overrides} as Record<string,{image:string;sourceUrl:string;author:string}>;
const extra=['encounter-037-alicia','clea','serpenphare','sprong'];
const challenge=['chromatic-lampmaster','duollistes','clea-unleashed'];
const towerIndex=towerPhotos as Record<string,{image:string;sourceUrl:string;author:string}>;
const scenes={drafts:'/images/renoir-drafts.webp',tower:'/images/endless-tower-map.webp'};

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
 const slug=(name:string)=>name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const foe=(name:string)=>{const n=name.toLowerCase();return data.bosses.find(b=>b.name.toLowerCase()===n||b.nameEn?.toLowerCase()===n)??data.bossIndex?.find(b=>b.name.toLowerCase()===n)??data.enemies.find(e=>e.name.toLowerCase()===n||e.nameEn?.toLowerCase()===n);};
 const thumb=(name:string)=>{const entry=foe(name);return towerIndex[slug(name)]?.image??(entry?(supplied[entry.id]??photoIndex[entry.id]?.image):undefined);};
 const towerPanel=(from:number,to:number)=><div className="boss-tower-panel"><span>{fr?'LA TOUR ÉTERNELLE · PALIERS '+from+' À '+to:'THE ENDLESS TOWER · STAGES '+from+' TO '+to}</span><table><thead><tr><th scope="col">{fr?'Palier':'Stage'}</th><th scope="col">{fr?'Épreuve':'Trial'}</th><th scope="col">{fr?'Adversaires':'Opponents'}</th></tr></thead><tbody>{data.towerTrials.filter(t=>t.stage>=from&&t.stage<=to).map(t=><tr key={t.id} className={t.trial===1?'stage-start':''}>{t.trial===1&&<th scope="rowgroup" rowSpan={data.towerTrials.filter(x=>x.stage===t.stage).length}>{String(t.stage).padStart(2,'0')}</th>}<td>{t.trial}</td><td><div className="tower-chips">{t.enemies.map(name=>{const entry=foe(name),img=thumb(name);const inner=<>{img&&<img src={img} alt="" loading="lazy" decoding="async"/>}{tr(name)}</>;return entry?<button key={name} type="button" onClick={()=>setSelected(entry as Boss|Enemy)}>{inner}</button>:<span key={name}>{inner}</span>;})}</div></td></tr>)}</tbody></table></div>;
 const steps:{fx:string;key?:string;node:ReactNode}[]=[
  {fx:'dive',node:<div className="boss-journey-intro"><span>{fr?'I · L’HISTOIRE':'I · THE STORY'}</span><h2>{fr?'Chaque victoire ouvre un monde plus sombre.':'Each victory opens a darker world.'}</h2><p>{fr?'Les grands affrontements de la campagne, dans l’ordre de la traversée.':'The major campaign battles, in the order of the journey.'}</p></div>},
  ...story.map((entry,index)=>({fx:'dive',node:storyCard(entry,index)})),
  {fx:'slide',node:<div className="boss-journey-intro boss-beyond-intro"><span>{fr?'II · AU-DELÀ DU RÉCIT':'II · BEYOND THE STORY'}</span><h2>{fr?'Les puissants que rien n’oblige à affronter.':'The mighty no one forces you to face.'}</h2><p>{fr?'Maëlle peinte, Cléa et les géants du Continent : des combats optionnels qui préparent la suite.':'Painted Maëlle, Clea and the giants of the Continent: optional battles that prepare what comes next.'}</p></div>},
  ...extra.map((id,index)=>({fx:'slide',node:tile(id,index)})),
  {fx:'fall',node:<div className="boss-descent" style={{'--boss-image':'url("'+scenes.drafts+'")'} as CSSProperties}><span>{fr?'III · LA DESCENTE':'III · THE DESCENT'}</span><h2>{fr?'L’esquisse de Renoir':'Renoir’s Drafts'}</h2><p>{fr?'Sous la toile, il reste un brouillon. Et sous le brouillon, quelque chose attend.':'Beneath the canvas lies a draft. And beneath the draft, something waits.'}</p><i aria-hidden="true">↓</i></div>},
  {fx:'fall',node:<div className="boss-warning"><span>{fr?'LA LUMIÈRE S’ÉTEINT':'THE LIGHT FADES'}</span><h2>{fr?'Vous êtes encore là ?':'Still here?'}</h2><p>{fr?'Êtes-vous sûr de vouloir continuer ?':'Are you sure you want to continue?'}</p><i aria-hidden="true">↓</i></div>},
  {fx:'abyss',key:'simon',node:simon&&<button type="button" className="boss-simon-card" onClick={()=>setSelected(simon)} style={bg('simon')}><span>{fr?'LE FOND DE L’ABYSSE':'THE BOTTOM OF THE ABYSS'}</span><strong>Simon</strong><em>{fr?'Voir son équipe, ses attaques et ses builds':'View his team, attacks and builds'} ↗</em></button>},
  {fx:'iris',node:<div className="boss-descent boss-tower-intro" style={{'--boss-image':'url("'+scenes.tower+'")'} as CSSProperties}><span>{fr?'IV · POUR LES FANATIQUES DE COMBAT':'IV · FOR THOSE WHO LIVE FOR BATTLE'}</span><h2>{fr?'La Tour éternelle':'The Endless Tower'}</h2><p>{fr?'Onze paliers, trente-trois épreuves. Chaque étage aligne trois combats sans repos.':'Eleven stages, thirty-three trials. Each floor lines up three fights with no rest.'}</p><i aria-hidden="true">↓</i></div>},
  ...([[1,3],[4,6],[7,9],[10,11]] as const).map(([from,to])=>({fx:'iris',node:towerPanel(from,to)})),
  {fx:'frame',node:<div className="boss-journey-intro boss-after-intro"><span>{fr?'V · LES PEINTURES':'V · THE PAINTINGS'}</span><h2>{fr?'Les tableaux ne sont pas vides.':'The paintings are not empty.'}</h2><p>{fr?'Quatre toiles ajoutées au sommet de la Tour. Les affrontements les plus exigeants du jeu.':'Four canvases added at the top of the Tower. The most demanding fights in the game.'}</p></div>},
  ...challenge.map((id,index)=>({fx:'frame',node:tile(id,index)})),
  {fx:'frame',node:divergent&&<button type="button" className="boss-divergent-card" onClick={()=>setSelected(divergent)} style={bg('simon-divergent')}><span>{fr?'LE DERNIER TABLEAU':'THE FINAL PAINTING'}</span><strong>{tr(divergent.name)}</strong><em>{fr?'Préparer l’ultime combat':'Prepare the ultimate battle'} ↗</em></button>}
 ].filter(step=>Boolean(step.node));
 const panels=steps.map(step=>step.node);
 useEffect(()=>{const scene=journeyRef.current;if(view!=='parcours'||!scene)return;let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const rect=scene.getBoundingClientRect();const distance=Math.max(1,rect.height-window.innerHeight);const progress=Math.min(1,Math.max(0,-rect.top/distance));const position=progress*panels.length;const phase=position%1;setJourneyIndex(Math.min(panels.length-1,Math.floor(position)));scene.style.setProperty('--boss-progress',progress.toFixed(3));scene.style.setProperty('--boss-scale',(1.08+phase*.055).toFixed(3));scene.style.setProperty('--boss-drift',`${(-phase*1.6).toFixed(2)}%`);});};update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};},[view,panels.length,query]);
 useStepScroll(journeyRef,panels.length,journeyIndex,view==='parcours',true);
 // Simon a son thème : arriver sur lui (ou ouvrir sa fiche) lance « We Lost » dans le lecteur.
 const simonStep=steps.findIndex(step=>step.key==='simon');
 const facingSimon=(view==='parcours'&&simonStep>=0&&journeyIndex===simonStep)||selected?.id==='simon';
 useEffect(()=>{if(facingSimon)window.dispatchEvent(new CustomEvent('archive-music-cue',{detail:'gwAL9RG5YK8'}));},[facingSimon]);
 return <>
  <Heading index="05" title={fr?'La descente vers l’impossible.':'The descent into the impossible.'} subtitle={fr?'Des affrontements de l’histoire aux tableaux les plus cruels. Choisis un boss pour découvrir ses faiblesses et ton plan de combat.':'From the story battles to the cruelest paintings. Select a boss to see weaknesses and a battle plan.'}/>
  <div className="segmented boss-tabs" role="group" aria-label={fr?'Explorer les boss':'Explore bosses'}><button className={view==='parcours'?'active':''} aria-pressed={view==='parcours'} onClick={()=>setView('parcours')}>{fr?'Le parcours':'The journey'}</button><button className={view==='tour'?'active':''} aria-pressed={view==='tour'} onClick={()=>setView('tour')}>{fr?'Les 33 épreuves':'The 33 trials'}</button><button className={view==='index'?'active':''} aria-pressed={view==='index'} onClick={()=>setView('index')}>{fr?'Tous les boss':'All bosses'}</button></div>
  {view==='parcours'&&<div className="boss-journey" ref={journeyRef} style={{'--boss-steps':panels.length} as CSSProperties}>
   <div className="boss-journey-stage"><div className="boss-journey-vignette" aria-hidden="true"/><div className="boss-journey-particles" aria-hidden="true">{Array.from({length:18},(_,index)=><i key={index} style={{'--particle-x':`${(index*37+9)%100}%`,'--particle-delay':`${(index%9)*-.73}s`,'--particle-size':`${2+(index%4)*2}px`} as CSSProperties}/>)}</div>{steps.map(({node:panel,fx},index)=><div data-fx={fx} className={'boss-journey-panel'+(index===journeyIndex?' is-current':index<journeyIndex?' is-before':' is-after')} key={index} aria-hidden={index!==journeyIndex}>{panel}</div>)}<div className="boss-journey-progress"><span>{String(journeyIndex+1).padStart(2,'0')} / {String(panels.length).padStart(2,'0')}</span><i><b/></i><span>{fr?'DÉFILER':'SCROLL'} ↓</span></div></div>
   <p className="boss-supplied-credit">{fr?'Esquisse de Renoir : art de Nicholas Maxson-Francombe (Sandfall), via clairobscur.wiki.gg · Tour éternelle : Clair Obscur Wiki (Fandom) · Captures de référence fournies par Noam · Clair Obscur: Expedition 33 © Sandfall Interactive / Kepler Interactive.':'Reference screenshots supplied by Noam · Clair Obscur: Expedition 33 © Sandfall Interactive / Kepler Interactive.'}</p>
  </div>}
  {view==='tour'&&<><div className="editorial-note">{fr?'Tour d’origine : 11 paliers, 3 épreuves par palier. Les quatre tableaux ajoutés ensuite ont leurs fiches dans « Le parcours ».':'Original tower: 11 stages, 3 trials each. The four later paintings have dossiers in The journey.'}</div><div className="trials-grid">{Array.from({length:11},(_,i)=>i+1).filter(n=>trials.some(t=>t.stage===n)).map(n=><article className="trial-card" key={n}><div className="eyebrow">{fr?'PALIER':'STAGE'} {String(n).padStart(2,'0')}</div>{trials.filter(t=>t.stage===n).map(t=><div className="trial" key={t.id}><span>{fr?'ÉPREUVE':'TRIAL'} {t.trial}</span><p>{t.enemies.map(tr).join(' · ')}</p><div className="tower-foes">{t.enemies.map(name=>{const boss=data.bosses.find(b=>b.name.toLowerCase()===name.toLowerCase());return boss?<button key={name} onClick={()=>setSelected(boss)}>{fr?'Fiche de ':'Dossier for '}{tr(boss.name)}</button>:null})}</div></div>)}<a className="source-link" target="_blank" rel="noopener noreferrer" href={trials.find(t=>t.stage===n)?.sourceUrl}>{fr?'Détail du palier ↗':'Stage details ↗'}</a></article>)}</div></>}
  {view==='index'&&<BossIndex rows={(data.bossIndex?.length?data.bossIndex:data.bosses) as any[]} query={query} onOpen={b=>setSelected(b)}/>}
  {view==='parcours'&&query&&!story.some(([id])=>matches(query,find(id)?.name,find(id)?.region))&&!data.bosses.some(b=>matches(query,b.name,b.region))&&<Empty/>}
  {selected&&<Modal title={tr(selected.name)} onClose={()=>setSelected(null)}>{supplied[selected.id]?<img loading="lazy" decoding="async" className="archive-shot cinema-image" src={supplied[selected.id]} alt=""/>:<EncounterImage id={selected.id} credit/>}<p className="muted boss-where"><b>{fr?'Où le trouver':'Where to find it'}</b> {tr(selected.region)}</p>{(()=>{const names=[selected.name,(selected as {nameEn?:string}).nameEn].filter(Boolean).map(n=>String(n).toLowerCase());const seen=data.towerTrials.filter(t=>t.enemies.some(e=>names.includes(e.toLowerCase())));return seen.length?<p className="muted boss-where"><b>{fr?'Dans la Tour éternelle':'In the Endless Tower'}</b> {seen.map(t=>(fr?'palier ':'stage ')+t.stage+'·'+t.trial).join(', ')}</p>:null;})()}<div className="affinities"><div><h4>{fr?'Faiblesses':'Weaknesses'}</h4><Tags items={selected.weaknesses} tone="weak"/></div><div><h4>{fr?'Résistances':'Resistances'}</h4><Tags items={selected.resistances} tone="resist"/></div></div>{Boolean(selected.attacks?.length)&&<><h4>{fr?'Attaques à reconnaître':'Attacks to recognise'}</h4><ul className="text-list">{selected.attacks?.map(a=><li key={a}>{tr(a)}</li>)}</ul></>}{'strategy' in selected?<><h4>{fr?'Équipe conseillée':'Suggested team'}</h4><Team ids={selected.team} data={data}/><div className="pills">{selected.buildIds.map(id=>{const build=data.builds.find(b=>b.id===id);return build?<a key={id} href={'#personnages?perso='+build.characterId} onClick={()=>setSelected(null)}>{tr(build.name)}</a>:null})}</div><TeamPlan data={data} ids={selected.buildIds}/><h4>{fr?'Plan de combat':'Battle plan'}</h4><Steps items={selected.strategy}/>{Boolean(selected.rewards?.length)&&<><h4>{fr?'Récompenses documentées':'Documented rewards'}</h4><Tags items={selected.rewards}/></>}</>:<p className="hint">{fr?'Cette rencontre figure dans l’index. Le guide source détaille son emplacement ; aucun build vérifié n’est encore publié ici.':'This encounter is in the index. The source guide details its location; no verified build is published here yet.'}</p>}<Evidence item={selected}/></Modal>}
 </>;
}
