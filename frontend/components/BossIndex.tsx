import {useMemo,useState} from 'react';
import {useI18n} from '../i18n';
import {matches} from '../types';
import {Tags} from './Shared';

type Row={id:string;name:string;nameEn?:string;region?:string|null;category?:string;weaknesses?:string[]|null;resistances?:string[]|null;image?:string;detailed?:boolean};
const elements=['Physique','Feu','Glace','Foudre','Terre','Lumière','Ténèbres','Néant'];

/**
 * Toutes les rencontres dans un seul tableau : image, nom, région, faiblesses et résistances.
 * Trois filtres suffisent (type, région, faiblesse) ; la recherche du haut de page filtre aussi.
 */
export default function BossIndex({rows,query,onOpen}:{rows:any[];query:string;onOpen:(row:any)=>void}){
  const {tr,locale}=useI18n(),fr=locale==='fr';
  const [element,setElement]=useState(''),[region,setRegion]=useState(''),[kind,setKind]=useState<'all'|'detailed'|'known'>('all');
  const list=rows as Row[];
  const regions=useMemo(()=>[...new Set(list.map(r=>r.region).filter(Boolean) as string[])].sort((a,b)=>tr(a).localeCompare(tr(b),locale)),[list,tr,locale]);
  const filtered=useMemo(()=>list.filter(r=>matches(query,r.name,r.region,r.nameEn)
    &&(!element||r.weaknesses?.some(w=>w===element||w===tr(element)))
    &&(!region||r.region===region)
    &&(kind==='all'||(kind==='detailed'?r.detailed:r.weaknesses?.length))),[list,query,element,region,kind,tr]);
  const reset=()=>{setElement('');setRegion('');setKind('all');};
  return <section className="boss-table" aria-label={fr?'Toutes les rencontres':'All encounters'}>
    <h3>{fr?'Toutes les rencontres':'All encounters'} <small>{filtered.length} / {list.length}</small></h3>
    <div className="boss-filters">
      <div className="segmented" role="group" aria-label={fr?'Type':'Type'}>
        {([['all',fr?'Tous':'All'],['detailed',fr?'Fiches complètes':'Full dossiers'],['known',fr?'Faiblesses connues':'Known weaknesses']] as const).map(([k,l])=><button key={k} type="button" className={kind===k?'active':''} aria-pressed={kind===k} onClick={()=>setKind(k)}>{l}</button>)}
      </div>
      <label className="select-label">{fr?'Région':'Region'}<select value={region} onChange={e=>setRegion(e.target.value)}><option value="">{fr?'Toutes':'All'}</option>{regions.map(r=><option key={r} value={r}>{tr(r)}</option>)}</select></label>
      <label className="select-label">{fr?'Faible à':'Weak to'}<select value={element} onChange={e=>setElement(e.target.value)}><option value="">{fr?'Tout':'Any'}</option>{elements.map(x=><option key={x} value={x}>{tr(x)}</option>)}</select></label>
    </div>
    <p className="muted boss-table-note">{fr?'Une case vide veut dire « pas encore vérifié », pas « aucune faiblesse ».':'An empty cell means “not verified yet”, not “no weakness”.'}</p>
    {filtered.length?<div className="table-wrap"><table>
      <thead><tr><th scope="col"><span className="visually-hidden">{fr?'Image':'Image'}</span></th><th scope="col">Boss</th><th scope="col">{fr?'Région':'Region'}</th><th scope="col">{fr?'Faiblesses':'Weaknesses'}</th><th scope="col">{fr?'Résistances':'Resistances'}</th><th scope="col"><span className="visually-hidden">{fr?'Fiche':'Dossier'}</span></th></tr></thead>
      <tbody>{filtered.map(b=><tr key={b.id} onClick={()=>onOpen(b)} className={b.detailed?'is-detailed':''}>
        <td className="boss-thumb">{b.image?<img src={b.image} alt="" loading="lazy" decoding="async" width="96" height="54"/>:<span aria-hidden="true"/>}</td>
        <td><strong>{tr(b.name)}</strong>{b.detailed&&<small className="boss-badge">{fr?'Fiche complète':'Full dossier'}</small>}</td>
        <td>{b.region?tr(b.region):<span className="muted">—</span>}</td>
        <td><Tags items={b.weaknesses} tone="weak"/></td>
        <td><Tags items={b.resistances} tone="resist"/></td>
        <td><button type="button" className="boss-open" onClick={e=>{e.stopPropagation();onOpen(b);}}>{fr?'Voir la fiche':'Open'}</button></td>
      </tr>)}</tbody>
    </table></div>:<div className="empty"><h3>{fr?'Aucune rencontre ne correspond.':'No encounter matches.'}</h3><p>{fr?'Change un filtre ou efface la recherche.':'Change a filter or clear the search.'}</p><button type="button" className="outline-button" onClick={reset}>{fr?'Effacer les filtres':'Clear filters'}</button></div>}
  </section>;
}
