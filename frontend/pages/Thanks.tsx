import {useEffect,useRef} from 'react';
import {useI18n} from '../i18n';
import {Heading} from '../components/Shared';

type Block={image:string;credit:string;titleFr:string;titleEn:string;fr:string;en:string;source:string;sourceName:string};
type Chapter={image:string;fr:[string,string];en:[string,string];blocks:Block[]};
const chapters:Chapter[]=[
  {image:'/images/sandfall/equipe.webp',fr:['Un studio de Montpellier','Sandfall Interactive, fondé en 2020.'],en:['A studio from Montpellier','Sandfall Interactive, founded in 2020.'],blocks:[
    {image:'/images/sandfall/broche.webp',credit:'Photo · Angela Bermúdez, CC BY-SA 4.0 (Wikimedia Commons) · Guillaume Broche, au centre, aux Game Awards 2025',titleFr:'Un directeur qui s’ennuyait chez Ubisoft',titleEn:'A director bored at Ubisoft',fr:'Guillaume Broche, fondateur et directeur créatif, quitte Ubisoft pour faire le jeu qu’il a envie de jouer. Avec lui, Tom Guillermin, programmeur principal, venu lui aussi d’Ubisoft.',en:'Guillaume Broche, founder and creative director, left Ubisoft to make the game he wanted to play. With him came lead programmer Tom Guillermin, also from Ubisoft.',source:'https://www.3djuegos.com/juegos/clair-obscur-expedition-33/noticias/clair-obscur-expedition-33-existe-porque-su-director-estaba-aburrido-ubisoft-queria-hacer-algo-nuevo',sourceName:'3DJuegos'},
    {image:'/images/sandfall/testard.webp',credit:'Photo · Mickaël Schauli, CC BY-SA 4.0 (Wikimedia Commons) · Lorien Testard et Alice Duport-Percier, ZEVENT 2025',titleFr:'Un compositeur trouvé sur SoundCloud, une scénariste sur Reddit',titleEn:'A composer found on SoundCloud, a writer on Reddit',fr:'Lorien Testard publiait sa musique sur SoundCloud. Jennifer Svedberg-Yen a répondu à une annonce Reddit qui cherchait des voix pour une démo : elle est devenue scénariste principale.',en:'Lorien Testard was posting his music on SoundCloud. Jennifer Svedberg-Yen answered a Reddit post looking for voices for a demo, and became lead writer.',source:'https://www.pcgamer.com/games/rpg/hes-very-good-at-finding-really-cool-people-clair-obscur-expedition-33s-director-found-its-composer-on-soundcloud-and-lead-writer-on-reddit',sourceName:'PC Gamer'},
    {image:'/images/sandfall/equipe2.webp',credit:'Photo · Official GDC, CC BY 4.0 (Wikimedia Commons) · l’équipe Sandfall aux GDC Awards 2026',titleFr:'33 personnes et un chien',titleEn:'33 people and a dog',fr:'Une trentaine de salariés, épaulés par des prestataires. Le studio ne veut pas grandir : « 33 membres et un chien » reste, pour eux, la bonne taille.',en:'Around thirty staff, helped by contractors. The studio does not want to grow: “33 members and a dog” remains, for them, the right size.',source:'https://www.notebookcheck.net/Just-33-Team-Members-and-a-Dog-remains-ideal-team-size-for-Clair-Obscur-Expedition-33-developers.1075089.0.html',sourceName:'Notebookcheck'}
  ]},
  {image:'/images/sandfall/we-lost.webp',fr:['Avant d’être Clair Obscur','D’un prototype brut au jeu qu’on connaît.'],en:['Before it was Clair Obscur','From a raw prototype to the game we know.'],blocks:[
    {image:'/images/sandfall/we-lost.webp',credit:'Image · prototype « We Lost » (2019), via PC Gamer',titleFr:'« We Lost », le prototype de 2019',titleEn:'“We Lost”, the 2019 prototype',fr:'Le jeu s’appelait d’abord « We Lost ». Une vidéo de ce prototype a refait surface : décors vides, combats rudimentaires, mais déjà le tour par tour en temps réel.',en:'The game was first called “We Lost”. Footage of the prototype resurfaced: empty sets, rough combat, but already real-time turn-based fights.',source:'https://www.spaziogames.it/notizie/la-prima-versione-di-clair-obscur-era-davvero-brutta',sourceName:'SpazioGames'},
    {image:'/images/sandfall/premiere-video.webp',credit:'Image · ancienne chaîne YouTube de Sandfall, via GamesRadar+',titleFr:'Des personnages animés comme un VTuber',titleEn:'Characters puppeted like a VTuber',fr:'L’unique vidéo de l’ancienne chaîne de Sandfall montre Broche animer les toutes premières ébauches de personnages en direct, comme un modèle de VTuber.',en:'The only video on Sandfall’s old channel shows Broche puppeting the very first character drafts live, like a VTuber model.',source:'https://www.gamesradar.com/games/rpg/watch-in-horror-and-awe-as-clair-obscur-expedition-33-director-uses-early-builds-of-characters-like-a-vtuber-model-in-the-only-video-on-sandfalls-old-youtube-channel',sourceName:'GamesRadar+'},
    {image:'/images/sandfall/esquisses-verso.webp',credit:'Capture · Les Esquisses de Verso, via PC Gamer',titleFr:'Et après la sortie : la mise à jour « Merci »',titleEn:'And after launch: the “Thank You” update',fr:'Le 11 décembre 2025, la mise à jour gratuite 1.5.0 ajoute les Esquisses de Verso, de nouveaux boss, des tenues et un mode photo avec 33 filtres.',en:'On 11 December 2025, the free 1.5.0 update added Verso’s Drafts, new bosses, outfits and a photo mode with 33 filters.',source:'https://blog.playstation.com/2025/12/11/new-clair-obscur-expedition-33-content-available-today-including-versos-drafts-level',sourceName:'PlayStation Blog'}
  ]},
  {image:'/images/sandfall/goty.webp',fr:['Le jeu de l’année','Un record aux Game Awards, et toutes les grandes cérémonies.'],en:['Game of the Year','A Game Awards record, and every major ceremony.'],blocks:[
    {image:'/images/sandfall/goty.webp',credit:'Visuel officiel · Sandfall Interactive / Kepler Interactive',titleFr:'9 trophées aux Game Awards 2025, dont le GOTY',titleEn:'9 trophies at The Game Awards 2025, including GOTY',fr:'Le 11 décembre 2025 : Jeu de l’année, Meilleure réalisation, Narration, Direction artistique, Musique, Interprétation (Jennifer English), Jeu indépendant, RPG et Premier jeu indépendant. Neuf prix, un record (l’ancien était de sept).',en:'On 11 December 2025: Game of the Year, Best Game Direction, Narrative, Art Direction, Score and Music, Performance (Jennifer English), Independent Game, RPG and Debut Indie Game. Nine awards, a record (the previous one was seven).',source:'https://www.videogameschronicle.com/news/the-game-awards-2025-complete-list-of-winners-as-clair-obscur-wins-game-of-the-year-and-sets-a-new-record-for-awards-won/',sourceName:'VGC'},
    {image:'/images/sandfall/equipe.webp',credit:'Photo · Official GDC, CC BY 4.0 (Wikimedia Commons) · le prix du jeu de l’année aux GDC Awards 2026',titleFr:'Les cinq grands GOTY',titleEn:'All five major GOTYs',fr:'Golden Joysticks (7 prix, dont Ultimate GOTY), D.I.C.E., GDC Awards, BAFTA : c’est le deuxième jeu de l’histoire, après Baldur’s Gate 3, à remporter les cinq grands titres de jeu de l’année.',en:'Golden Joysticks (7 awards, including Ultimate GOTY), D.I.C.E., GDC Awards, BAFTA: it is the second game ever, after Baldur’s Gate 3, to win all five major Game of the Year awards.',source:'https://www.gamesradar.com/games/rpg/clair-obscur-expedition-33-follows-baldurs-gate-3-to-become-the-second-game-ever-to-win-all-five-major-goty-awards/',sourceName:'GamesRadar+'},
    {image:'/images/sandfall/ventes-8m.webp',credit:'Visuel officiel · Sandfall Interactive / Kepler Interactive, via Gematsu',titleFr:'Des millions d’expéditionnaires',titleEn:'Millions of expeditioners',fr:'Un million de ventes en trois jours, 3,3 millions en 33 jours, plus de 5 millions en octobre 2025, puis 8 millions en avril 2026. Et plus de 333 millions d’écoutes de la bande originale.',en:'One million sales in three days, 3.3 million in 33 days, over 5 million by October 2025, then 8 million in April 2026. And over 333 million soundtrack streams.',source:'https://www.gematsu.com/2026/04/clair-obscur-expedition-33-sales-top-eight-million',sourceName:'Gematsu'}
  ]}
];
type Concert={date:string;city:string;venue:string;source:string;planned?:boolean};
const concerts:Concert[]=[
  {date:'2025-10-28',city:'Paris',venue:'Salle Pleyel',source:'https://www.parisgamesweek.com/news/clair-obscur-in-concert'},
  {date:'2025-10-30',city:'Paris',venue:'Dôme de Paris (Paris Games Week)',source:'https://www.parisgamesweek.com/news/clair-obscur-in-concert'},
  {date:'2025-12-11',city:'Los Angeles',venue:'Peacock Theater (The Game Awards)',source:'https://www.malaymail.com/news/tech-gadgets/2025/12/12/french-indie-clair-obscur-sweeps-game-awards-with-record-nine-wins-takes-best-video-game-of-the-year/201675'},
  {date:'2026-03-25',city:'Luxembourg',venue:'Rockhal',source:'https://www.atelier.lu/?p=41031'},
  {date:'2026-04-08',city:'Londres',venue:'Eventim Apollo',source:'https://www.eventimapollo.com/events/expedition-33'},
  {date:'2026-04-25',city:'Nantes',venue:'Zénith Nantes Métropole',source:'https://concerts.consequence.net/events/clair-obscur-expedition-33-at-zenith-nantes-metropole-on-2026-04-25-20-00'},
  {date:'2026-04-30',city:'Bordeaux',venue:'Arkéa Arena',source:'https://www.bordeaux-tourism.co.uk/events/clair-obscur-expedition-33-symphonic-concert.html'},
  {date:'2026-05-28',city:'Boulogne-Billancourt',venue:'La Seine Musicale (28, 29 et 30 mai)',source:'https://www.sortiraparis.com/en/what-to-see-in-paris/concerts-music-festival/articles/337318-clair-obscur-expedition-33-concert-paris-seine-musicale'},
  {date:'2027-01-28',city:'Amnéville',venue:'Galaxie',source:'https://www.techloy.com/clair-obscur-expedition-33-2027-tour-dates/',planned:true},
  {date:'2027-02-28',city:'Londres',venue:'The O2',source:'https://www.videogameschronicle.com/news/clair-obscurs-world-tour-adds-24-more-dates-for-2027-28-including-the-first-ever-video-game-concert-at-londons-o2/',planned:true},
  {date:'2027-09-29',city:'New York',venue:'Radio City Music Hall',source:'https://www.invenglobal.com/articles/25751/clair-obscur-expedition-33-concert-tour-announces-first-us-dates',planned:true}
];

/** Merci à Sandfall Interactive : le studio, ses débuts, ses trophées et ses concerts. */
export default function Thanks({motion}:{motion:boolean}){
  const {locale}=useI18n(),fr=locale==='fr';
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const items=root.current?.querySelectorAll<HTMLElement>('[data-reveal]');if(!items)return;
    if(!motion||!('IntersectionObserver' in window)){items.forEach(el=>el.classList.add('is-in'));return;}
    const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-in');io.unobserve(entry.target);}}),{rootMargin:'0px 0px -18% 0px',threshold:.15});
    items.forEach(el=>io.observe(el));return()=>io.disconnect();
  },[motion,locale]);
  const day=(d:string)=>new Date(d+'T12:00:00').toLocaleDateString(fr?'fr-FR':'en-GB',{day:'numeric',month:'long',year:'numeric'});
  let n=0;
  return <div className="anecdotes thanks" ref={root}>
    <Heading index="11" title={fr?'Merci, Sandfall.':'Thank you, Sandfall.'} subtitle={fr?'Pour ce jeu, et pour tout ce qu’il a fait naître. Chaque fait renvoie à sa source.':'For this game, and everything it set in motion. Every fact links to its source.'}/>
    {chapters.map(c=><div key={c.fr[0]}>
      <header className="anecdote-chapter" data-reveal style={{backgroundImage:`url("${c.image}")`}}><h2>{fr?c.fr[0]:c.en[0]}</h2><p>{fr?c.fr[1]:c.en[1]}</p></header>
      {c.blocks.map(b=><article key={b.titleFr} className={'anecdote has-image'+(n++%2?' is-flipped':'')} data-reveal>
        <figure className="anecdote-image"><img src={b.image} alt="" loading="lazy" decoding="async"/><figcaption><span>{b.credit}</span></figcaption></figure>
        <div className="anecdote-copy"><h3>{fr?b.titleFr:b.titleEn}</h3><p>{fr?b.fr:b.en}</p><a className="anecdote-source" href={b.source} target="_blank" rel="noopener noreferrer">Source · {b.sourceName} ↗</a></div>
      </article>)}
    </div>)}
    <header className="anecdote-chapter" data-reveal style={{backgroundImage:'url("/images/sandfall/concert.webp")'}}><h2>{fr?'A Painted Symphony':'A Painted Symphony'}</h2><p>{fr?'Lorien Testard, Alice Duport-Percier et le Curieux Orchestra, en concert.':'Lorien Testard, Alice Duport-Percier and the Curieux Orchestra, live.'}</p></header>
    <ol className="thanks-concerts" data-reveal>
      {concerts.map(c=><li key={c.date+c.venue} className={c.planned?'is-planned':''}>
        <time dateTime={c.date}>{day(c.date)}</time><strong>{c.city}</strong><span>{c.venue}</span>
        <a href={c.source} target="_blank" rel="noopener noreferrer">{c.planned?(fr?'Annoncé':'Announced'):(fr?'Source':'Source')} ↗</a>
      </li>)}
    </ol>
    <p className="editorial-note">{fr?'La tournée 2027–2028 compte 24 dates : seules celles confirmées par une source sont listées ici. Photos : crédits sous chaque image ; visuels © Sandfall Interactive / Kepler Interactive.':'The 2027–2028 tour has 24 dates: only those confirmed by a source are listed. Screenshots © Sandfall Interactive / Kepler Interactive.'}</p>
  </div>;
}
