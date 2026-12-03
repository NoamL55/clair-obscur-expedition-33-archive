import photos from '../../public/data/encounter-photos.json';
import improved from '../../public/data/boss-photo-overrides.json';
const index={...photos,...improved} as Record<string,{image:string;sourceUrl:string;author:string}>;
export default function EncounterImage({id,credit=false}:{id:string;credit?:boolean}){
 const photo=index[id];
 if(!photo)return null;
 return <><img className="archive-shot cinema-image" loading="lazy" src={photo.image} alt=""/>{credit&&<a className="archive-credits" href={photo.sourceUrl} target="_blank" rel="noreferrer">Capture · {photo.author}</a>}</>;
}
