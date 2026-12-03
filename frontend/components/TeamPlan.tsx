import {useI18n} from '../i18n';
import type {Catalog} from '../types';
export default function TeamPlan({data,ids}:{data:Catalog;ids:string[]}){const {tr}=useI18n();
 const used=new Set<string>();
 const plans=ids.map(id=>data.builds.find(b=>b.id===id)).filter(b=>b!==undefined).map(b=>{
   const equipped:string[]=[],moved:string[]=[];
   for(const id of b.pictos){if(used.has(id))moved.push(id);else{equipped.push(id);used.add(id)}}
   for(const id of ['auto-shell','recovery','anti-stun','aegis-revival','protecting-tint','solidifying','auto-rush','full-strength','dodger']){
     if(equipped.length>=3)break;if(!used.has(id)&&data.pictos.some(p=>p.id===id)){equipped.push(id);used.add(id)}
   }
   const luminas=[...new Set([...b.luminas,...moved])].filter(id=>!equipped.includes(id));
   return {b,equipped,moved,luminas,cost:luminas.reduce((s,id)=>s+(data.pictos.find(p=>p.id===id)?.cost??0),0)};
 });
 const name=(id:string)=>data.pictos.find(p=>p.id===id)?.name??id;
 return <div className="team-plan"><h4>{tr("Répartition sans doublon de Pictos")}</h4><p className="hint">{tr("Un Picto ne peut avoir qu’un porteur. Les passifs partagés passent en Luminas ; les emplacements libres reçoivent une option de soutien.")}</p><div className="team-plan-grid">{tr(plans.map(p=><div key={p.b.id} className="team-plan-card"><strong>{tr(data.characters.find(c=>c.id===p.b.characterId)?.name)}</strong><span>{tr(p.b.weapon)}</span><h5>{tr("PICTOS ÉQUIPÉS")}</h5><p>{tr(p.equipped.map(name).join(' · '))}</p><h5>{tr("LUMINAS · ")}{tr(p.cost)} {tr(" POINTS")}</h5><p>{tr(p.luminas.map(name).join(' · '))}</p>{tr(p.moved.length>0&&<small>{tr("Passifs déplacés : ")}{tr(p.moved.map(name).join(', '))}{tr(".")}</small>)}</div>))}</div></div>
}
