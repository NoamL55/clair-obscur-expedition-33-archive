import {useMemo,useState} from 'react';
import {useI18n} from '../i18n';
import {matches} from '../types';
import {Heading} from '../components/Shared';
import doc from '../../public/data/secrets.json';

type Entry={id:string;category:'secret'|'easter-egg'|'trophee'|'fin';titleFr:string;textFr:string;titleEn:string;textEn:string;region:string|null;sourceUrl:string;sourceName:string;spoiler:boolean};
const entries=doc.entries as Entry[];
const kinds:{id:Entry['category']|'all';fr:string;en:string}[]=[
  {id:'all',fr:'Tout',en:'All'},
  {id:'secret',fr:'Secrets et lieux cachés',en:'Secrets and hidden places'},
  {id:'easter-egg',fr:'Easter eggs',en:'Easter eggs'},
  {id:'trophee',fr:'Trophées difficiles',en:'Tricky trophies'},
  {id:'fin',fr:'Les fins',en:'Endings'}
];

/**
 * Ce qu'on rate sans guide : boss cachés, zones secrètes, références, trophées piégeux et fins.
 * Les entrées qui dévoilent l'histoire restent floutées tant qu'on ne les ouvre pas.
 */
export default function Secrets({query}:{query:string}){
  const {locale}=useI18n(),fr=locale==='fr';
  const [kind,setKind]=useState<Entry['category']|'all'>('all');
  const [shown,setShown]=useState<Record<string,boolean>>({});
  const list=useMemo(()=>entries.filter(e=>(kind==='all'||e.category===kind)&&matches(query,e.titleFr,e.textFr,e.titleEn,e.region)),[kind,query]);
  const count=(k:string)=>k==='all'?entries.length:entries.filter(e=>e.category===k).length;
  return <div className="secrets">
    <Heading index="12" title={fr?'Ce qu’on rate sans guide.':'What you miss without a guide.'} subtitle={fr?'Boss cachés, zones secrètes, clins d’œil, trophées piégeux et fins. Les révélations sur l’histoire restent masquées jusqu’à ce que tu cliques.':'Hidden bosses, secret areas, nods, tricky trophies and endings. Story reveals stay hidden until you click.'} count={list.length}/>
    <div className="segmented secrets-tabs" role="group" aria-label={fr?'Type':'Type'}>
      {kinds.map(k=><button key={k.id} type="button" className={kind===k.id?'active':''} aria-pressed={kind===k.id} onClick={()=>setKind(k.id)}>{fr?k.fr:k.en} <small>{count(k.id)}</small></button>)}
    </div>
    <div className="secrets-grid">
      {list.map(e=>{const hidden=e.spoiler&&!shown[e.id];return <article key={e.id} className={'secret-card is-'+e.category+(hidden?' is-hidden':'')}>
        <small>{fr?kinds.find(k=>k.id===e.category)?.fr:kinds.find(k=>k.id===e.category)?.en}{e.region?' · '+e.region:''}</small>
        <h3>{fr?e.titleFr:e.titleEn}</h3>
        <p aria-hidden={hidden}>{fr?e.textFr:e.textEn}</p>
        {hidden&&<button type="button" className="secret-reveal" onClick={()=>setShown(s=>({...s,[e.id]:true}))}>{fr?'Révèle (spoiler)':'Reveal (spoiler)'}</button>}
        <a className="anecdote-source" href={e.sourceUrl} target="_blank" rel="noopener noreferrer">Source · {e.sourceName} ↗</a>
      </article>;})}
    </div>
    {!list.length&&<div className="empty"><h3>{fr?'Rien ne correspond.':'Nothing matches.'}</h3><p>{fr?'Change de type ou efface la recherche.':'Change the type or clear the search.'}</p></div>}
  </div>;
}
