import {createPortal} from 'react-dom';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {Music,Music2,SkipBack,SkipForward,Play,Pause} from 'lucide-react';
import {useI18n} from '../i18n';
import spotifyTracks from '../spotify-tracks.json';
import youtubeTracks from '../youtube-tracks.json';

const clock=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
type Player={playVideo():void;pauseVideo():void;loadVideoById(id:string):void;seekTo(seconds:number,allowSeekAhead:boolean):void;getCurrentTime():number;getDuration():number;destroy():void};
type YTEvent={target:Player;data:number};
type YTApi={Player:new (element:HTMLElement,options:object)=>Player};

export default function MusicPlayer(){
 const {locale}=useI18n(),en=locale==='en';
 const [active,setActive]=useState(false),[playing,setPlaying]=useState(false),[index,setIndex]=useState(0);
 const [position,setPosition]=useState(0),[duration,setDuration]=useState(0),[photoVisible,setPhotoVisible]=useState(false),[failed,setFailed]=useState(false);
 const player=useRef<Player|null>(null),mount=useRef<HTMLDivElement>(null),indexRef=useRef(0),switching=useRef(false),playingRef=useRef(false),userPaused=useRef(false);
 playingRef.current=playing;
 const remember=(on:boolean)=>{userPaused.current=!on;try{localStorage.setItem('archive-music',on?'on':'off');}catch{/* stockage indisponible */}};
 const song=spotifyTracks[index];
 const select=(next:number,showCover=true)=>{
  const i=(next+youtubeTracks.length)%youtubeTracks.length;
  remember(true);
  switching.current=true;indexRef.current=i;setIndex(i);setPosition(0);setDuration(youtubeTracks[i].seconds);setFailed(false);setPlaying(true);
  if(!active){setActive(true);if(showCover)setPhotoVisible(true);}
  else player.current?.loadVideoById(youtubeTracks[i].youtubeId);
 };
 const toggle=()=>{
  if(!active){remember(true);setActive(true);setPhotoVisible(true);return;}
  if(playing){remember(false);player.current?.pauseVideo();}else{remember(true);player.current?.playVideo();}
 };
 const [gate,setGate]=useState(()=>{try{return sessionStorage.getItem('archive-entered')!=='1'&&localStorage.getItem('archive-music')!=='off';}catch{return false;}});
 const enter=(withSound:boolean)=>{try{sessionStorage.setItem('archive-entered','1');}catch{/* stockage indisponible */}setGate(false);if(withSound){remember(true);setActive(true);player.current?.playVideo?.();}else{remember(false);player.current?.pauseVideo?.();}};
 // La musique est allumée par défaut (« Lumière » en premier), sauf si la personne l'a coupée lors d'une visite précédente.
 useEffect(()=>{
  let off=false;try{off=localStorage.getItem('archive-music')==='off';}catch{/* stockage indisponible */}
  if(off){userPaused.current=true;return;}
  const timer=window.setTimeout(()=>setActive(true),1200);
  return()=>clearTimeout(timer);
 },[]);
 // Les navigateurs bloquent le son tant que la page n'a reçu ni clic ni touche : on relance à la première interaction.
 useEffect(()=>{
  if(!active)return;
  const kick=()=>{if(!playingRef.current&&!userPaused.current)player.current?.playVideo?.();};
  window.addEventListener('pointerdown',kick);window.addEventListener('keydown',kick);
  return()=>{window.removeEventListener('pointerdown',kick);window.removeEventListener('keydown',kick);};
 },[active]);
 // Une page peut demander un morceau précis (ex. « We Lost » face à Simon), sauf si la musique a été coupée.
 const selectRef=useRef(select);selectRef.current=select;
 useEffect(()=>{
  const cue=(event:Event)=>{
   const i=youtubeTracks.findIndex(track=>track.youtubeId===(event as CustomEvent<string>).detail);
   if(i<0||userPaused.current||(i===indexRef.current&&playingRef.current))return;
   selectRef.current(i,false);
  };
  window.addEventListener('archive-music-cue',cue);
  return()=>window.removeEventListener('archive-music-cue',cue);
 },[]);
 useEffect(()=>{
  if(!active)return;
  const yt=window as Window & {YT?:YTApi};
  let cancelled=false;
  const timer=window.setInterval(()=>{
   if(!yt.YT?.Player||!mount.current||cancelled)return;
   clearInterval(timer);
   const target=document.createElement('div');mount.current.append(target);
   player.current=new yt.YT.Player(target,{width:200,height:113,videoId:youtubeTracks[indexRef.current].youtubeId,playerVars:{autoplay:1,playsinline:1,origin:location.origin},events:{
    onReady:(event:YTEvent)=>event.target.playVideo(),
    onStateChange:(event:YTEvent)=>{if(event.data===1){switching.current=false;setPlaying(true);}if(event.data===2&&!switching.current)setPlaying(false);if(event.data===0){const next=(indexRef.current+1)%youtubeTracks.length;switching.current=true;indexRef.current=next;setIndex(next);setPosition(0);setPlaying(true);event.target.loadVideoById(youtubeTracks[next].youtubeId);}},
    onError:()=>{switching.current=false;setFailed(true);setPlaying(false);}
   }});
  },150);
  if(!document.getElementById('archive-youtube-api')){const script=document.createElement('script');script.id='archive-youtube-api';script.src='https://www.youtube.com/iframe_api';document.head.append(script);}
  const timeout=window.setTimeout(()=>{if(!player.current){clearInterval(timer);setFailed(true);}},12000);
  const poll=window.setInterval(()=>{const p=player.current;if(p?.getCurrentTime){setPosition(p.getCurrentTime()||0);setDuration(p.getDuration()||0);}},500);
  return()=>{cancelled=true;clearInterval(timer);clearInterval(poll);clearTimeout(timeout);player.current?.destroy();player.current=null;};
 },[active]);
 return <div className="archive-music">
  {gate&&createPortal(<div className="archive-gate" role="dialog" aria-modal="true" aria-label={en?'Enter the Archive':'Entrer dans l’Archive'}><div className="archive-gate-inner"><span>{en?'CLAIR OBSCUR · EXPEDITION 33':'CLAIR OBSCUR · EXPÉDITION 33'}</span><h2>{en?'For those who come after.':'Pour ceux qui viendront après.'}</h2><button type="button" className="archive-gate-enter" onClick={()=>enter(true)} autoFocus>{en?'Enter with the music':'Entrer avec la musique'}</button><button type="button" className="archive-gate-quiet" onClick={()=>enter(false)}>{en?'Enter without sound':'Entrer sans le son'}</button></div></div>,document.body)}
  <button type="button" className={playing?'music-toggle playing':'music-toggle'} aria-label={playing?(en?'Pause music':'Mettre la musique en pause'):(en?'Play music':'Lancer la musique')} aria-pressed={playing} onClick={toggle}>{playing?<Music2 size={17}/>:<Music size={17}/>}</button>
  <div className={'music-info'+(playing?' is-playing':'')}>
   <div className="music-head"><img className="music-cover" src="/images/spotify-clair-obscur.jpg" alt=""/><div className="music-titles"><small>{en?'Original soundtrack':'Bande originale'} · {index+1}/{youtubeTracks.length}</small><strong>{song.title}</strong><span>{song.artist}</span></div><span className="music-wave" aria-hidden="true"><i/><i/><i/><i/></span></div>
   <input className="music-seek" type="range" min={0} max={Math.max(1,Math.round(duration||youtubeTracks[index].seconds))} step={1} value={Math.round(position)} disabled={!active} style={{'--seek':String(position/Math.max(1,duration||youtubeTracks[index].seconds))} as CSSProperties} onChange={e=>{const t=Number(e.target.value);setPosition(t);player.current?.seekTo(t,true);}} aria-label={en?'Position in track':'Position dans le morceau'}/>
   <div className="music-times"><span>{clock(position)}</span><span>{clock(duration||youtubeTracks[index].seconds)}</span></div>
   <div className="music-controls"><button type="button" onClick={()=>select(index-1)} aria-label={en?'Previous track':'Morceau précédent'}><SkipBack size={16}/></button><button type="button" className="music-play" onClick={toggle} aria-label={playing?(en?'Pause':'Pause'):(en?'Play':'Lecture')}>{playing?<Pause size={18}/>:<Play size={18}/>}</button><button type="button" onClick={()=>select(index+1)} aria-label={en?'Next track':'Morceau suivant'}><SkipForward size={16}/></button></div>
   <p className="music-next">{en?'Up next':'Ensuite'} · <b>{spotifyTracks[(index+1)%spotifyTracks.length].title}</b></p>
   {failed&&<a href={`https://www.youtube.com/watch?v=${youtubeTracks[index].youtubeId}`} target="_blank" rel="noopener noreferrer">{en?'Listen on YouTube ↗':'Écouter sur YouTube ↗'}</a>}
  </div>
  {active&&createPortal(<div className="youtube-audio-host" ref={mount} aria-hidden="true"/>,document.body)}
 </div>;
}
