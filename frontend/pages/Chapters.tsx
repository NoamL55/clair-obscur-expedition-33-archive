import {useI18n} from '../i18n';
import {Heading} from '../components/Shared';
import '../chapters.css';

const acts=[
 {fr:'Prologue',en:'Prologue',place:'Lumière',image:'/images/chapters/prologue.jpg',source:'https://www.neoseeker.com/clair-obscur-expedition-33/Lumiere',zones:['Lumière']},
 {fr:'Acte I',en:'Act I',place:'Spring Meadows',image:'/images/chapters/act-one.jpg',source:'https://game-checklists.com/expedition33/spring-meadows-checklist.html',zones:['Spring Meadows','Flying Waters','Ancient Sanctuary','Gestral Village',"Esquie’s Nest",'Stone Wave Cliffs']},
 {fr:'Acte II',en:'Act II',place:'Visages',image:'/images/chapters/act-two.jpg',source:'https://www.mobygames.com/game/241065/clair-obscur-expedition-33/screenshots/playstation-5/1224421/',zones:['Forgotten Battlefield',"Monoco’s Station",'Old Lumière','Visages','Sirène','The Monolith','The Manor']},
 {fr:'Acte III',en:'Act III',place:'Lumière',image:'/images/chapters/act-three.jpg',source:'https://vandal.elespanol.com/guias/guia-clair-obscur-expedition-33-trucos-consejos-y-secretos/final-lumire',zones:['Lumière']}
];

export default function Chapters(){
 const {locale,tr}=useI18n();
 return <section className="chapters-page"><Heading index="33" title={locale==='fr'?'Les chapitres de l’expédition':'Expedition chapters'} subtitle={locale==='fr'?'Quatre visions du voyage, capturées dans leurs lieux respectifs. Ouvrez un acte pour afficher ses zones principales.':'Four visions of the journey, captured in their own locations. Open an act to see its main areas.'}/>
 <div className="chapters-gallery">{acts.map((act,i)=><details key={act.fr} className="chapter-dossier"><summary><img src={act.image} alt={tr(act.place)} loading="lazy"/><span className="chapter-shade"/><span className="chapter-number">{String(i+1).padStart(2,'0')} / 04</span><span className="chapter-title"><strong>{locale==='fr'?act.fr:act.en}</strong><small>{tr(act.place)}</small></span><span className="chapter-open" aria-hidden="true">＋</span></summary><div className="chapter-body"><p>{locale==='fr'?'Lieux marquants':'Key locations'}</p><ol>{act.zones.map(zone=><li key={zone}>{tr(zone)}</li>)}</ol><a href={act.source} target="_blank" rel="noopener noreferrer">{locale==='fr'?'Source de la capture : ouvrir le guide':'Screenshot source: open guide'} ↗</a></div></details>)}</div>
 <p className="chapter-attribution">{locale==='fr'?'Images du jeu : Clair Obscur: Expedition 33 © Sandfall Interactive. Captures attribuées à leurs pages sources dans chaque acte.':'Game imagery: Clair Obscur: Expedition 33 © Sandfall Interactive. Screenshots credited to their source pages within each act.'}</p>
 <a className="source-link" href="https://www.radiotimes.com/technology/gaming/clair-obscur-expedition-33-chapters/" target="_blank" rel="noreferrer">Radio Times · Rob Leane</a></section>;
}
