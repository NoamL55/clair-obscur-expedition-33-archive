import {useEffect,useRef} from 'react';
import {useI18n} from '../i18n';
import {Heading} from '../components/Shared';
import {matches} from '../types';
import doc from '../../public/data/anecdotes.json';

type Anecdote={id:string;category:string;titleFr:string;textFr:string;titleEn:string;textEn:string;sourceUrl:string;sourceName:string;image:string|null;imageSourceUrl:string|null;imageAuthor:string|null};
const anecdotes=doc.anecdotes as Anecdote[];
const chapterImage:Record<string,string>={histoire:'/images/paintress-lumiere-4k.webp',personnages:'/images/hero-official.webp',monde:'/images/anecdotes/gare-musee-orsay.webp',musique:'/images/anecdotes/nos-vies-en-lumiere.webp',coulisses:'/images/renoir-drafts.webp'};
const chapters:Record<string,[string,string,string,string]>={
  histoire:['Ce que l’histoire cache','What the story hides','Les indices étaient là dès le prologue.','The clues were there from the prologue.'],
  personnages:['Ceux qui peuplent la toile','Those who people the canvas','Derrière chaque visage, un modèle.','Behind every face, a model.'],
  monde:['Le monde dans les détails','The world in the details','Portes, poubelles et monuments tordus.','Doors, bins and twisted monuments.'],
  musique:['La partition','The score','Deux cents morceaux, et un de trente-trois minutes.','Two hundred pieces, and one lasting thirty-three minutes.'],
  coulisses:['Les coulisses de Sandfall','Behind the scenes at Sandfall','Un studio, un chien, un forum et un roman.','A studio, a dog, a forum and a novel.']
};

/** Les anecdotes se dévoilent comme une toile qu'on découvre, une à une, au fil du défilement. */
export default function Anecdotes({query,motion}:{query:string;motion:boolean}){
  const {locale}=useI18n(),fr=locale==='fr';
  const root=useRef<HTMLDivElement>(null);
  const list=anecdotes.filter(a=>matches(query,a.titleFr,a.textFr,a.titleEn,a.textEn));
  useEffect(()=>{
    const items=root.current?.querySelectorAll<HTMLElement>('[data-reveal]');if(!items)return;
    if(!motion||!('IntersectionObserver' in window)){items.forEach(el=>el.classList.add('is-in'));return;}
    const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-in');io.unobserve(entry.target);}}),{rootMargin:'0px 0px -18% 0px',threshold:.15});
    items.forEach(el=>io.observe(el));return()=>io.disconnect();
  },[motion,query,locale]);
  let last='';
  return <div className="anecdotes" ref={root}>
    <Heading index="10" title={fr?'Ce que la toile ne dit pas.':'What the canvas does not say.'} subtitle={fr?'Détails cachés, clins d’œil et coulisses. Chaque anecdote renvoie à la page qui la confirme.':'Hidden details, nods and behind the scenes. Each anecdote links to the page that confirms it.'}/>
    {!list.length&&<p className="hint">{fr?'Aucune anecdote ne correspond à cette recherche.':'No anecdote matches this search.'}</p>}
    {list.map((a,i)=>{
      const chapter=a.category!==last?chapters[a.category]:null;last=a.category;
      return <div key={a.id}>
        {chapter&&<header className="anecdote-chapter" data-reveal style={{backgroundImage:`url("${chapterImage[a.category]}")`}}><h2>{fr?chapter[0]:chapter[1]}</h2><p>{fr?chapter[2]:chapter[3]}</p></header>}
        <article className={'anecdote'+(a.image?' has-image':' no-image')+(i%2?' is-flipped':'')} data-reveal>
          {a.image?<figure className="anecdote-image"><img src={a.image} alt="" loading="lazy" decoding="async"/><figcaption>{a.imageSourceUrl?<a href={a.imageSourceUrl} target="_blank" rel="noopener noreferrer">Image · {a.imageAuthor}</a>:<span>Image · {a.imageAuthor}</span>}</figcaption></figure>:<div className="anecdote-mark" aria-hidden="true">{(fr?a.titleFr:a.titleEn).replace(/^[«"“\s]+/,'').charAt(0)}</div>}
          <div className="anecdote-copy">
            <h3>{fr?a.titleFr:a.titleEn}</h3>
            <p>{fr?a.textFr:a.textEn}</p>
            <a className="anecdote-source" href={a.sourceUrl} target="_blank" rel="noopener noreferrer">{fr?'Source':'Source'} · {a.sourceName} ↗</a>
          </div>
        </article>
      </div>;
    })}
    <p className="editorial-note">{fr?doc.note:'Each anecdote links to the page that confirms it. Images: screenshots and artwork © Sandfall Interactive / Kepler Interactive, via the cited sites.'}</p>
  </div>;
}
