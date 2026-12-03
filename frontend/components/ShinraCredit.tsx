import {useI18n} from '../i18n';
const hub='https://shinrasetora.blogspot.com/2025/10/clair-obscur-expedition-33-referentiel.html';
export default function ShinraCredit({compact=false}:{compact?:boolean}){
 const {locale}=useI18n();
 return <aside className={compact?'archive-credits':'editorial-note'}>
 <strong>Shinra Setora</strong> · <a href="https://www.youtube.com/@shinrasetora" target="_blank" rel="noreferrer">YouTube</a> · <a href={hub} target="_blank" rel="noreferrer">{locale==='fr'?'Référentiel des builds et des armes':'Build and weapon guide index'}</a>
 {!compact&&<> · <a href="https://www.youtube.com/watch?v=njdqnNLU0a0" target="_blank" rel="noreferrer">{locale==='fr'?'Guide vidéo Simon':'Simon video guide'}</a></>}
 </aside>;
}
