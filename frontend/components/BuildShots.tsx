import {useI18n} from '../i18n';
import shots from '../../public/data/build-shots.json';

type Shot={image:string;shows:string;sourceUrl:string;author:string|null};
const all=shots as Record<string,Shot[]>;

/** Écrans d'équipement réels publiés par des guides : à quoi ressemble un build monté. */
export default function BuildShots({characterId}:{characterId?:string}){
  const {locale}=useI18n(),fr=locale==='fr';
  const list=characterId?(all[characterId]??[]).map(s=>({...s,c:characterId})):Object.entries(all).flatMap(([c,v])=>v.map(s=>({...s,c})));
  if(!list.length)return null;
  return <section className="build-shots">
    <h3>{fr?'Des builds montés, en jeu':'Builds as equipped, in game'}</h3>
    <p className="hint">{fr?'Écrans d’équipement publiés par les guides cités : arme, Pictos, Luminas et attributs. Ce sont des exemples, pas forcément le build de cette page.':'Equipment screens published by the cited guides: weapon, Pictos, Luminas and attributes. These are examples, not necessarily the build on this page.'}</p>
    <div className="build-shots-grid">{list.map(s=><figure key={s.image}><a href={s.image} target="_blank" rel="noreferrer"><img src={s.image} alt="" loading="lazy" decoding="async"/></a><figcaption><b>{s.c.charAt(0).toUpperCase()+s.c.slice(1)}</b> · <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer">{s.author??new URL(s.sourceUrl).hostname}</a></figcaption></figure>)}</div>
  </section>;
}
