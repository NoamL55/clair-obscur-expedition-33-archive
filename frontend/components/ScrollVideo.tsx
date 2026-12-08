import {useEffect,useRef} from 'react';

/**
 * Vidéo hébergée sur le site, pilotée par le défilement : `read()` (0 → 1) donne l'image affichée.
 * Elle avance quand on descend et recule quand on remonte, sans bouton ni interface.
 */
export default function ScrollVideo({src,read,poster}:{src:string;read:()=>number;poster?:string}){
  const video=useRef<HTMLVideoElement>(null),frame=useRef(0);
  useEffect(()=>{
    const v=video.current;if(!v)return;
    // Lissage : on rattrape la position voulue un peu à chaque image, pour un rendu fluide même avec une molette saccadée.
    let shown=-1;
    const tick=()=>{
      if(v.duration&&!v.seeking){const want=Math.min(1,Math.max(0,read()))*(v.duration-.05);if(shown<0)shown=want;shown+=(want-shown)*.18;if(Math.abs(v.currentTime-shown)>1/60)v.currentTime=shown;}
      frame.current=requestAnimationFrame(tick);
    };
    frame.current=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(frame.current);
  },[]);
  return <video ref={video} className="scroll-video" src={src} poster={poster} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1}/>;
}
