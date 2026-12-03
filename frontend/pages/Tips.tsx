import {useI18n} from '../i18n';
import type {Catalog} from '../types';
import {matches} from '../types';
import {Heading,Empty,Evidence,Steps} from '../components/Shared';
export default function Tips({data,query}:{data:Catalog;query:string}){const {tr}=useI18n();const tips=data.tips.filter(t=>matches(query,t.title,t.category,t.steps));return <><Heading index="07" title={tr("Les détails font les légendes.")} subtitle={tr("Farm de Luminas, préparation et mécaniques : des itinéraires et réflexes à essayer sur votre sauvegarde.")} count={tips.length}/><div className="tips-grid">{tr(tips.map((t,i)=><article className={'tip-card '+(i===0?'featured-tip':'')} key={t.id}><div className="eyebrow">{tr(t.category)} {tr(" / ")}{tr(String(i+1).padStart(2,'0'))}</div><h3>{tr(t.title)}</h3><Steps items={t.steps}/>{tr(t.versionNote&&<p className="hint">{tr(t.versionNote)}</p>)}<Evidence item={t}/></article>))}</div>{tr(!tips.length&&<Empty/>)}</>}

