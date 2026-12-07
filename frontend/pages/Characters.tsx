import {useState} from 'react';
import BuildShots from '../components/BuildShots';
import ShinraCredit from '../components/ShinraCredit';
import {useI18n} from '../i18n';
import type {Catalog,Build} from '../types';
import {matches} from '../types';
import {Heading,Empty,Evidence} from '../components/Shared';
import BuildCard from '../components/BuildCard';
import VideoLinks from '../components/VideoLinks';
import CharacterCollection from '../components/CharacterCollection';
import {characterLore} from '../character-lore';

const order=['maelle','verso','lune','sciel','monoco','gustave'];
export default function Characters({data,initial,initialStyle='tous',allBuilds=false,query,onPicto}:{data:Catalog;initial:string;initialStyle?:string;allBuilds?:boolean;query:string;motion:boolean;onPicto:(id:string)=>void}){
 const {tr,locale}=useI18n(),fr=locale==='fr';
 const [selected,setSelected]=useState(initial||'maelle');
 const [style,setStyle]=useState(['tous','fun','puissant'].includes(initialStyle)?initialStyle:'tous');
 const chars=[...data.characters].sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
 const c=data.characters.find(item=>item.id===selected)??data.characters[0];
 const lore=characterLore[c.id];
 const builds=data.builds.filter(b=>(allBuilds||b.characterId===c.id)&&(style==='tous'||b.style===style)&&matches(query,b.name,b.weapon,b.skills,b.characterId));
 return <section className="character-dossier" aria-label={fr?'Dossier de personnage':'Character dossier'}>
  <Heading index={allBuilds?'02':'01'} title={tr(allBuilds?'La puissance a plusieurs visages.':'Le dossier des six.')} subtitle={tr(allBuilds?'Des synergies offensives aux compositions à jouer pour le plaisir.':'Histoire, combat et équipement : toute l’expédition, personnage par personnage.')} count={allBuilds?builds.length:6}/>
  {!allBuilds&&<>
   <nav className="dossier-switcher" aria-label={fr?'Changer de personnage':'Change character'}>{chars.map(ch=><button key={ch.id} type="button" className={c.id===ch.id?'active':''} aria-pressed={c.id===ch.id} onClick={()=>setSelected(ch.id)}><img loading="lazy" decoding="async" src={'/images/portraits/'+ch.id+'-hd.webp'} alt=""/><span>{tr(ch.name)}</span></button>)}</nav>
   <article className={'dossier-feature dossier-'+c.id} key={c.id}>
    <div className="dossier-art"><div className="dossier-ring" aria-hidden="true"/><img loading="lazy" decoding="async" src={'/images/portraits/'+c.id+'-hd.webp'} alt={tr(c.name)}/><span className="dossier-art-caption">{fr?'PORTRAIT OFFICIEL':'OFFICIAL PORTRAIT'} · SANDFALL INTERACTIVE</span></div>
    <div className="dossier-story"><span className="eyebrow">{fr?'EXPÉDITIONNAIRE · '+lore.motif:'EXPEDITIONER'}</span><h2>{tr(c.name)}</h2><p className="dossier-role">{tr(c.role)}</p><div className="dossier-separator"/><h3>{fr?'Son histoire':'Their story'}</h3><p>{fr?lore.fr:lore.en}</p><h3>{fr?'Sa mécanique de combat':'Combat mechanic'}</h3><p>{tr(c.mechanic)}</p><a className="dossier-source" href="https://www.expedition33.com/overview/characters" target="_blank" rel="noopener noreferrer">{fr?'Biographie officielle':'Official biography'} ↗</a><Evidence item={c}/></div>
   </article>
   <div className="dossier-chapter"><span>Ⅱ</span><div><small>{fr?'ÉQUIPEMENT ET APPARENCE':'GEAR AND APPEARANCE'}</small><h2>{fr?'Tout ce qui lui appartient.':'Everything that belongs to them.'}</h2></div></div>
   <CharacterCollection key={c.id} character={c}/>
  </>}
  <div className="dossier-chapter"><span>Ⅲ</span><div><small>{fr?'STRATÉGIE':'STRATEGY'}</small><h2>{allBuilds?fr?'Les builds de l’expédition.':'Expedition builds.':fr?'Ses builds, votre manière de jouer.':'Their builds, your way to play.'}</h2></div></div>
  <ShinraCredit/>
  <BuildShots characterId={allBuilds?undefined:c.id}/>
  <VideoLinks topic="builds" characterId={allBuilds?undefined:c.id}/>
  <div className="filter-row"><div className="segmented" aria-label={tr('Style de build')}>{['tous','puissant','fun'].map(s=><button aria-pressed={style===s} className={style===s?'active':''} onClick={()=>setStyle(s)} key={s}>{tr(s==='tous'?'Tous les builds':s==='puissant'?'Puissants':'Fun & créatifs')}</button>)}</div><span className="muted">{tr('Propositions éditoriales · équipements requis')}</span></div>
  {builds.length?builds.map((b:Build)=><BuildCard key={b.id} build={b} data={data} onPicto={onPicto}/>):<Empty/>}
 </section>;
}
