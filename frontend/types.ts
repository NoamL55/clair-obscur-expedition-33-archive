export interface Source { sourceUrl:string; confidence:string }
export interface Character extends Source {id:string;name:string;role:string;mechanic:string;stage?:string}
export interface Build extends Source {id:string;characterId:string;name:string;style:'puissant'|'fun';stage:string;weapon:string;attributes:string[];skills:string[];pictos:string[];luminas:string[];rotation:string[];team:string[];caveat:string}
export interface Picto extends Source {spotImage?:string;spotMap?:string;spotUrl?:string;howTo?:string;howToLang?:string;id:string;name:string;nameEn:string;category:string;cost:number|null;effect:string;region:string|null;location:string|null;locationPrecision?:'region'|'condition'|'detailed';mapUrl?:string|null}
export interface Enemy extends Source {id:string;name:string;nameEn?:string;weaknesses:string[]|null;resistances:string[]|null;immunities?:string[]|null;absorbs?:string[]|null;weakpoint?:string|null;region:string|null;attacks?:string[]|null}
export interface Boss extends Enemy {category:string;strategy:string[];team:string[];buildIds:string[];rewards?:string[];strategyConfidence?:string}
export interface Trial extends Source{id:string;stage:number;trial:number;enemies:string[]}
export interface Tip extends Source{id:string;title:string;category:string;steps:string[];versionNote?:string}
export interface Catalog{meta:{researchedAt:string;coverage:string;notes:string[]};characters:Character[];builds:Build[];pictos:Picto[];bosses:Boss[];enemies:Enemy[];towerTrials:Trial[];tips:Tip[];bossIndex?:Enemy[]}
export type Section='accueil'|'personnages'|'builds'|'pictos'|'atlas'|'collections'|'chapitres'|'boss'|'bestiaire'|'astuces'|'anecdotes'|'secrets'|'gestrals'|'fleurs'|'reseaux'|'confidentialite'|'cookies'|'droits-rgpd'|'mentions-legales'|'credits'|'merci';
export const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const matches=(q:string,...values:unknown[])=>normalize(values.filter(Boolean).join(' ')).includes(normalize(q.trim()));
export function fuzzyMatches(q:string,...values:unknown[]){
 const needle=normalize(q.trim());if(!needle)return true;
 const hay=normalize(values.filter(Boolean).join(' '));if(hay.includes(needle))return true;
 const words=hay.split(/[^a-z0-9]+/).filter(Boolean);
 const distance=(a:string,b:string,limit:number)=>{
  if(Math.abs(a.length-b.length)>limit)return limit+1;
  let prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
   const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   prev=next;if(Math.min(...prev)>limit)return limit+1;
  }
  return prev[b.length];
 };
 return needle.split(/[^a-z0-9]+/).filter(Boolean).every(token=>words.some(word=>word.includes(token)||token.length>=4&&distance(token,word,token.length>=7?2:1)<= (token.length>=7?2:1)));
}
export function safeUrl(value?:string|null){try{const u=new URL(value??'');return u.protocol==='https:'?u.href:undefined;}catch{return undefined;}}

