import {useMemo,useState} from 'react';
import {useI18n} from '../i18n';
import {matches} from '../types';
import {Tags} from './Shared';

type Row={id:string;name:string;region?:string|null;weaknesses?:string[]|null;resistances?:string[]|null};
const elements=['Feu','Glace','Foudre','Terre','Lumière','Ténèbres','Physique'];

/** Index des rencontres, rangé par région, avec filtre de faiblesse et affinités connues. */
export default function BossIndex({rows,query,onOpen}:{rows:any[];query:string;onOpen:(row:any)=>void}){
  const {tr,locale}=useI18n(),fr=locale==='fr';
  const [element,setElement]=useState('Tous'),[known,setKnown]=useState(false);
  const noRegion=fr?'Région à préciser':'Region to confirm';
  const filtered=useMemo(()=>(rows as Row[]).filter(r=>matches(query,r.name,r.region)&&(element==='Tous'||r.weaknesses?.includes(tr(element)))&&(!known||r.weaknesses!=null)),[rows,query,element,known,tr]);
  const groups=useMemo(()=>{const map=new Map<string,Row[]>();for(const r of filtered){const key=r.region||noRegion;const list=map.get(key)??[];list.push(r);map.set(key,list);}return [...map.entries()];},[filtered,noRegion]);
  const knownCount=(rows as Row[]).filter(r=>r.weaknesses!=null).length;
  const open=!!query||element!=='Tous'||known;
  return <>
    <div className="editorial-note">{fr?`Index complet, rangé par région : ${rows.length} rencontres, dont ${knownCount} avec affinités renseignées. Une case vide signifie « non vérifié », pas « aucune faiblesse ».`:`Complete index grouped by region: ${rows.length} encounters, ${knownCount} with known affinities. An empty cell means “not verified”, not “no weakness”.`}</div>
    <div className="filter-row"><label className="select-label">{fr?'Faible à':'Weak to'}<select value={element} onChange={e=>setElement(e.target.value)}><option value="Tous">{fr?'Tous':'All'}</option>{elements.map(x=><option key={x} value={x}>{tr(x)}</option>)}</select></label><label className="check-label"><input type="checkbox" checked={known} onChange={e=>setKnown(e.target.checked)}/> {fr?' Affinités renseignées':' Known affinities only'}</label><p className="muted">{filtered.length} / {rows.length}</p></div>
    {groups.map(([region,list],i)=><details className="boss-region" key={region+(open?'-o':'-c')} open={open||i===0}><summary><span>{tr(region)}</span><small>{list.length} {fr?(list.length>1?'rencontres':'rencontre'):(list.length>1?'encounters':'encounter')}</small></summary><div className="table-wrap"><table><thead><tr><th>Boss</th><th>{fr?'Faiblesses':'Weaknesses'}</th><th>{fr?'Résistances':'Resistances'}</th><th>{fr?'Guide':'Guide'}</th></tr></thead><tbody>{list.map(b=><tr key={b.id}><td><strong>{tr(b.name)}</strong></td><td><Tags items={b.weaknesses} tone="weak"/></td><td><Tags items={b.resistances} tone="resist"/></td><td><button className="source-link" onClick={()=>onOpen(b)}>{fr?'Voir la fiche ↗':'View dossier ↗'}</button></td></tr>)}</tbody></table></div></details>)}
    {!groups.length&&<div className="empty"><h3>{fr?'Aucune rencontre ne correspond.':'No encounter matches.'}</h3><p>{fr?'Change le filtre ou efface la recherche.':'Change the filter or clear the search.'}</p></div>}
  </>;
}
