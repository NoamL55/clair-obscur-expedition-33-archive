import {useI18n} from '../i18n';
import type {Catalog} from '../types';
import secrets from '../../public/data/secrets.json';

type Tile={href:string;fr:string;en:string;askFr:string;askEn:string;count?:number};

/** Sortie de l'accueil immersif : chaque rubrique répond à une question qu'un joueur se pose. */
export default function HomeShortcuts({data}:{data:Catalog|null}){
  const {locale}=useI18n(),fr=locale==='fr';
  const tiles:Tile[]=[
    {href:'/boss',fr:'Boss',en:'Bosses',askFr:'Je bloque sur un boss',askEn:'I’m stuck on a boss',count:data?(data.bossIndex?.length??0)+data.bosses.length:undefined},
    {href:'/pictos',fr:'Pictos',en:'Pictos',askFr:'Où trouver un Picto ?',askEn:'Where is that Picto?',count:data?.pictos.length},
    {href:'/builds',fr:'Builds',en:'Builds',askFr:'Comment monter mon équipe ?',askEn:'How do I build my team?',count:data?.builds.length},
    {href:'/bestiaire',fr:'Bestiaire',en:'Bestiary',askFr:'Avec quoi frapper cet ennemi ?',askEn:'What does this enemy fear?',count:data?.enemies.length},
    {href:'/secrets',fr:'Secrets',en:'Secrets',askFr:'Qu’est-ce que j’ai raté ?',askEn:'What did I miss?',count:secrets.entries.length},
    {href:'/astuces',fr:'Astuces',en:'Tips',askFr:'Lumina, XP, parade : les bons réflexes',askEn:'Lumina, XP, parry: the right habits',count:data?.tips.length},
    {href:'/collections',fr:'Collections',en:'Collectibles',askFr:'Journaux, disques, armes, tenues',askEn:'Journals, records, weapons, outfits'},
    {href:'/atlas',fr:'Atlas',en:'Atlas',askFr:'Où aller ensuite ?',askEn:'Where do I go next?'},
    {href:'/gestrals',fr:'Gestrals perdus',en:'Lost Gestrals',askFr:'Les neuf Gestrals à retrouver',askEn:'The nine Gestrals to find',count:9},
    {href:'/personnages',fr:'Personnages',en:'Characters',askFr:'Qui est qui, et comment les jouer',askEn:'Who is who, and how to play them',count:data?.characters.length}
  ];
  return <section className="home-shortcuts" aria-labelledby="home-shortcuts-title">
    <h2 id="home-shortcuts-title">{fr?'Que cherches-tu ?':'What are you looking for?'}</h2>
    <p>{fr?'Va droit au but : chaque rubrique répond à une question.':'Go straight to it: each section answers one question.'}</p>
    <div className="home-shortcuts-grid">{tiles.map(t=><a key={t.href} href={t.href} className="home-shortcut">
      <span className="home-shortcut-ask">{fr?t.askFr:t.askEn}</span>
      <strong>{fr?t.fr:t.en}{t.count?<small>{t.count}</small>:null}</strong>
    </a>)}</div>
  </section>;
}
