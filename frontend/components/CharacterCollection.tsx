import {useMemo,useState} from 'react';
import {useI18n} from '../i18n';
import {fuzzyMatches} from '../types';
import type {Character} from '../types';
import data from '../../public/data/collectibles.json';
import '../character-collection.css';

const kinds=['all','outfit','hair','weapon'] as const;
type Kind=typeof kinds[number];

export default function CharacterCollection({character}:{character:Character}){
 const {locale,tr}=useI18n(),fr=locale==='fr';
 const [query,setQuery]=useState(''),[kind,setKind]=useState<Kind>('all');
 const owned=useMemo(()=>data.items.filter(item=>item.character.split(' / ').includes(character.name)),[character.name]);
 const results=owned.filter(item=>(kind==='all'||item.kind===kind)&&fuzzyMatches(query,item.name,item.nameFr,data.maps.find(map=>map.id===item.mapId)?.name,item.character));
 const labels:{[K in Kind]:[string,string]}={all:['Tout','All'],outfit:['Tenues','Outfits'],hair:['Coiffures','Hairstyles'],weapon:['Armes','Weapons']};
 return <section className="character-collection" aria-labelledby={'equipment-'+character.id}>
  <div className="character-collection-heading"><div><span className="eyebrow">{fr?'SON STYLE · SON ARSENAL':'THEIR STYLE · THEIR ARSENAL'}</span><h3 id={'equipment-'+character.id}>{fr?'Tenues, coiffures et armes de ':'Outfits, hairstyles and weapons of '}{tr(character.name)}</h3><p>{fr?'Cherche un nom même approximatif, puis ouvre sa fiche pour retrouver son emplacement.':'Search even with an approximate name, then open the item entry to find its location.'}</p></div><strong>{owned.length}</strong></div>
  <div className="character-collection-tools"><label><span>{fr?'Rechercher pour ce personnage':'Search for this character'}</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={fr?'Ex. voluminneuse, medalum…':'e.g. voluminous, medalum…'} aria-label={fr?'Recherche approximative des équipements':'Approximate equipment search'}/></label><div className="segmented" aria-label={fr?'Catégorie d’équipement':'Equipment category'}>{kinds.map(value=><button type="button" key={value} className={kind===value?'active':''} aria-pressed={kind===value} onClick={()=>setKind(value)}>{fr?labels[value][0]:labels[value][1]}</button>)}</div></div>
  <p className="character-collection-count" role="status">{results.length} {fr?'résultats':'results'}</p>
  <div className="character-collection-grid">{results.slice(0,query?24:8).map(item=><a href={'#collections?perso='+character.id+'&objet='+encodeURIComponent(item.id)} key={item.id} className="character-collection-item">{item.image?<img src={item.image} alt={fr?'Capture de l’emplacement de '+item.nameFr:'Location screenshot for '+item.name} loading="lazy"/>:<span className="character-collection-noimage" aria-label={fr?'Capture indisponible':'Screenshot unavailable'}>⌖</span>}<span><small>{fr?labels[item.kind as Kind][0]:labels[item.kind as Kind][1]}</small><strong>{fr?item.nameFr:item.name}</strong><em>{tr(data.maps.find(map=>map.id===item.mapId)?.name||'')}</em></span><b aria-hidden="true">↗</b></a>)}</div>
  {!results.length&&<p className="character-collection-empty">{fr?'Aucun équipement trouvé pour cette recherche.':'No equipment found for this search.'}</p>}
  {results.length>(query?24:8)&&<a className="character-collection-more" href={'#collections?perso='+character.id}>{fr?'Explorer toute sa collection':'Explore their full collection'} ↗</a>}
  <small className="character-collection-note">{fr?'Les armes de Gustave et Verso sont partagées. Plusieurs repères peuvent concerner la même arme. Les captures montrent les lieux de collecte, pas toujours l’objet lui-même.':'Gustave and Verso share weapons. Several markers may refer to the same weapon. Screenshots show collection locations, not always the item itself.'} <a href="https://clairobscurdle.fr/fr/codex/weapons" target="_blank" rel="noopener noreferrer">{fr?'Attribution des armes ↗':'Weapon attribution ↗'}</a></small>
 </section>;
}
