import {useEffect} from 'react';

export default function InteractionEffects({motion}:{motion:boolean}) {
  useEffect(()=>{
    if(!motion)return;
    let hovered:HTMLElement|null=null;
    const reset=()=>{hovered?.style.removeProperty('--pointer-x');hovered?.style.removeProperty('--pointer-y');hovered=null;};
    const move=(event:PointerEvent)=>{
      if(event.pointerType==='touch')return;
      const target=(event.target as Element).closest<HTMLElement>('button,.primary-button,.hero-secondary');
      if(hovered!==target)reset();
      if(!target)return;
      hovered=target;const r=target.getBoundingClientRect();
      target.style.setProperty('--pointer-x',((event.clientX-r.left)/r.width*100)+'%');
      target.style.setProperty('--pointer-y',((event.clientY-r.top)/r.height*100)+'%');
    };
    const click=(event:MouseEvent)=>{
      const target=(event.target as Element).closest<HTMLElement>('button,a');if(!target)return;
      const r=target.getBoundingClientRect();
      const x=event.detail?event.clientX:r.left+r.width/2,y=event.detail?event.clientY:r.top+r.height/2;
      // Temporary paint particles never intercept clicks or enter the accessibility tree.
      for(let i=0;i<7;i++){
        const spark=document.createElement('i');spark.className='paint-spark';spark.setAttribute('aria-hidden','true');
        spark.style.left=x+'px';spark.style.top=y+'px';document.body.appendChild(spark);
        const a=i/7*Math.PI*2;
        const animation=spark.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*55}px,${Math.sin(a)*55}px) rotate(120deg) scale(0)`,opacity:0}],{duration:650,easing:'cubic-bezier(.1,.6,.3,1)'});
        animation.onfinish=()=>spark.remove();
      }
    };
    document.addEventListener('pointermove',move,{passive:true});document.addEventListener('click',click);
    return()=>{reset();document.removeEventListener('pointermove',move);document.removeEventListener('click',click);document.querySelectorAll('.paint-spark').forEach(e=>e.remove());};
  },[motion]);
  return null;
}
