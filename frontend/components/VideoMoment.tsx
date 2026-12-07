import {useState} from 'react';
import {useI18n} from '../i18n';
import moments from '../../public/data/video-moments.json';

type Moment={video:string;t:number;end:number|null;channel:string;label:string};
const clock=(s:number)=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');

/** La vidéo d'un créateur, calée sur la minute où il montre l'objet. Elle ne se charge qu'au clic. */
export default function VideoMoment({kind,id}:{kind:'pictos'|'items';id:string}){
  const {locale}=useI18n(),fr=locale==='fr';
  const list=((moments as unknown as Record<string,Record<string,Moment[]>>)[kind]?.[id])??[];
  const [pick,setPick]=useState(0),[open,setOpen]=useState(false);
  if(!list.length)return null;
  const m=list[pick];
  const src=`https://www.youtube-nocookie.com/embed/${m.video}?start=${m.t}${m.end?`&end=${m.end}`:''}&autoplay=1&rel=0&modestbranding=1`;
  return <section className="video-moment">
    <h4>{fr?'Le chemin en vidéo':'The route on video'}</h4>
    <div className="video-moment-frame">
      {open?<iframe src={src} title={`${m.channel} · ${m.label}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy"/>:
      <button type="button" onClick={()=>setOpen(true)} style={{backgroundImage:`url("https://i.ytimg.com/vi/${m.video}/hqdefault.jpg")`}} aria-label={(fr?'Lire la vidéo à ':'Play the video at ')+clock(m.t)}><span>▶ {clock(m.t)}</span></button>}
    </div>
    <p className="video-moment-credit">{m.channel} · {fr?'chapitre':'chapter'} « {m.label} » · {clock(m.t)}{list.length>1&&<> · {list.map((x,i)=>i===pick?null:<button key={i} type="button" onClick={()=>{setPick(i);setOpen(true);}}>{fr?'autre vidéo':'other video'} ({x.channel})</button>)}</>}</p>
  </section>;
}
