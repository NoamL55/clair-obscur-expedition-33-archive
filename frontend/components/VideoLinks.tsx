import {useI18n} from '../i18n';
import doc from '../../public/data/videos.json';

type Video={id:string;title:string;channel:string;url:string;topic:string;language:string;characterId?:string;subject?:string};
const videos=doc.videos as Video[];
const langLabel:Record<string,string>={fr:'FR',en:'EN',pt:'PT',it:'IT'};
const heading={
  pictos:{fr:'Où trouver les Pictos en vidéo',en:'Where to find Pictos, on video'},
  gestrals:{fr:'Les Gestrals perdus en vidéo',en:'The lost Gestrals, on video'},
  builds:{fr:'Vidéos de référence pour les builds',en:'Reference videos for builds'},
  outfits:{fr:'Tenues et coiffures en vidéo',en:'Outfits and hairstyles, on video'},
  bosses:{fr:'Les boss en vidéo : chemins et stratégies',en:'Bosses on video: routes and strategies'},
  collectibles:{fr:'Journaux, disques et armes en vidéo',en:'Journals, records and weapons, on video'},
  atlas:{fr:'Les régions en vidéo : chemins et secrets',en:'Regions on video: routes and secrets'},
  bestiary:{fr:'Les créatures en vidéo',en:'Creatures on video'}
} as const;

/** Liste de vidéos de créateurs (liens externes) pour une rubrique, éventuellement filtrée par personnage. */
export default function VideoLinks({topic,characterId}:{topic:keyof typeof heading;characterId?:string}){
  const {locale}=useI18n(),fr=locale==='fr';
  const list=videos.filter(v=>v.topic===topic&&(!characterId||v.characterId===characterId||v.characterId==='all'));
  if(!list.length)return null;
  const rank=(v:Video)=>(v.channel.includes('Shinra')?0:2)+(v.language===locale?0:1);
  const sorted=[...list].sort((a,b)=>rank(a)-rank(b));
  return <section className="video-links" aria-label={heading[topic][fr?'fr':'en']}>
    <h3>{heading[topic][fr?'fr':'en']}</h3>
    <p className="hint">{fr?'Liens vers YouTube, créés par des joueurs. Les titres sont vérifiés ; le contenu n’est pas audité et peut précéder les derniers correctifs.':'Links to YouTube, made by players. Titles are verified; content is not audited and may predate the latest patches.'}</p>
    <ul>{sorted.map(v=><li key={v.id}><a href={v.url} target="_blank" rel="noopener noreferrer"><span className="video-channel">{v.channel}{v.subject&&<i>{v.subject}</i>}<b>{langLabel[v.language]??v.language.toUpperCase()}</b></span><span className="video-title">{v.title}</span><span className="video-open" aria-hidden="true">↗</span></a></li>)}</ul>
  </section>;
}
