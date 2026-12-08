import {useEffect,useRef} from 'react';

type Player={seekTo(s:number,a:boolean):void;playVideo():void;pauseVideo():void;mute():void;destroy():void};
type YTApi={Player:new (el:HTMLElement,o:object)=>Player};

/** Extrait YouTube muet, en boucle entre deux secondes, en fond de scène. Il ne se charge que quand la scène est à l'écran. */
export default function VideoLoop({id,start,end,active,once=false,rate=1,scrubbing}:{id:string;start:number;end:number;active:boolean;once?:boolean;rate?:number;scrubbing?:boolean}){
  const host=useRef<HTMLDivElement>(null),player=useRef<Player|null>(null),scrub=useRef(scrubbing);scrub.current=scrubbing;
  useEffect(()=>{
    if(!active||player.current||!host.current)return;
    const w=window as Window&{YT?:YTApi};
    if(!document.getElementById('archive-youtube-api')){const s=document.createElement('script');s.id='archive-youtube-api';s.src='https://www.youtube.com/iframe_api';document.head.append(s);}
    let loop=0;
    const timer=window.setInterval(()=>{
      if(!w.YT?.Player||!host.current)return;clearInterval(timer);
      const target=document.createElement('div');host.current.append(target);
      player.current=new w.YT.Player(target,{videoId:id,host:'https://www.youtube-nocookie.com',playerVars:{autoplay:1,mute:1,controls:0,disablekb:1,modestbranding:1,rel:0,playsinline:1,start,end,iv_load_policy:3,vq:'hd1080',origin:location.origin},events:{
        onReady:(e:{target:Player})=>{e.target.mute();(e.target as unknown as {setPlaybackQuality?:(q:string)=>void}).setPlaybackQuality?.('hd1080');e.target.seekTo(start,true);e.target.playVideo();if(scrub.current===false)window.setTimeout(()=>{if(scrub.current===false)player.current?.pauseVideo();},700);if(once){(e.target as unknown as {setPlaybackRate?:(r:number)=>void}).setPlaybackRate?.(rate);loop=window.setInterval(()=>{const p=player.current as unknown as {getCurrentTime?:()=>number};if(p?.getCurrentTime&&p.getCurrentTime()>=end-.3)player.current?.pauseVideo();},200);return;}loop=window.setInterval(()=>{const p=player.current as unknown as {getCurrentTime?:()=>number};if(p?.getCurrentTime&&p.getCurrentTime()>=end-.25)player.current?.seekTo(start,true);},250);},
        onStateChange:(e:{target:Player;data:number})=>{if(e.data===1)host.current?.classList.add('is-playing');else if(!once&&e.data!==3)host.current?.classList.remove('is-playing');if(e.data===0){e.target.seekTo(start,true);e.target.playVideo();}}
      }});
    },150);
    return()=>{clearInterval(timer);clearInterval(loop);};
  },[active,id,start,end]);
  useEffect(()=>{if(!active)player.current?.pauseVideo?.();else{if(once)player.current?.seekTo?.(start,true);player.current?.playVideo?.();}},[active,once,start]);
  // Mode défilement : la vidéo n'avance que pendant qu'on défile, et s'arrête sur l'image quand on s'arrête.
  useEffect(()=>{if(scrubbing===undefined||!active)return;if(scrubbing)player.current?.playVideo?.();else player.current?.pauseVideo?.();},[scrubbing,active]);
  useEffect(()=>()=>{player.current?.destroy();player.current=null;},[]);
  return <div className="video-loop" ref={host} aria-hidden="true"/>;
}
