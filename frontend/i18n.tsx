import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from 'react';
import english from './locales/en.json';
import french from './locales/fr.json';
import type {Catalog} from './types';

export type Locale='fr'|'en';
const dictionaries:Record<Locale,Record<string,string>>={fr:french,en:english};
export function translate<T>(value:T,locale:Locale):T {
  if(typeof value!=='string')return value;
  const dictionary=dictionaries[locale],key=value.trim();
  const result=dictionary[key];
  return (result===undefined?value:value.replace(key,result)) as T;
}
const Context=createContext({locale:'fr' as Locale,setLocale:(_locale:Locale)=>{},tr:<T,>(value:T)=>translate(value,'fr')});
export function LanguageProvider({children,initialLocale='fr'}:{children:ReactNode;initialLocale?:Locale}){
  const [locale,setLocale]=useState<Locale>(()=>typeof window==='undefined'?initialLocale:new URLSearchParams(location.search).get('lang')==='en'?'en':initialLocale);
  useEffect(()=>{
    document.documentElement.lang=locale;
    document.title=locale==='fr'?'L’Archive — Clair Obscur: Expedition 33':'The Archive — Clair Obscur: Expedition 33';
    document.querySelector('meta[name="description"]')?.setAttribute('content',locale==='fr'?'Guide Clair Obscur : personnages, builds, Pictos et cartes interactives.':'Clair Obscur guide: characters, builds, Pictos and interactive maps.');
    const url=new URL(location.href);url.searchParams.set('lang',locale);history.replaceState(history.state,'',url);
  },[locale]);
  const value=useMemo(()=>({locale,setLocale,tr:<T,>(text:T)=>translate(text,locale)}),[locale]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useI18n=()=>useContext(Context);
const identifiers=new Set(['id','characterId','style','sourceUrl','mapUrl','confidence','strategyConfidence','researchedAt','language','pictos','luminas','team','buildIds','nameEn']);
export function localizeCatalog(data:Catalog,locale:Locale):Catalog{
  function walk(value:unknown,key=''):unknown{
    if(identifiers.has(key))return value;
    if(typeof value==='string')return translate(value,locale);
    if(Array.isArray(value))return value.map(v=>walk(v));
    if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,walk(v,k)]));
    return value;
  }
  // Pictos are references elsewhere in the catalogue, but objects at its root.
  const result=walk({...data,pictos:undefined}) as Catalog;
  result.pictos=data.pictos.map(p=>({...p,name:locale==='en'?p.nameEn:translate(p.nameEn,'fr'),category:translate(p.category,locale),effect:translate(p.effect,locale),region:translate(p.region,locale),location:translate(p.location,locale)}));
  return result;
}
