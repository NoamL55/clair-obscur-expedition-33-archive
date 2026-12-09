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
    // « Gommage » : à chaque changement de rubrique, quelques pétales dorés s'envolent puis disparaissent.
    let lastSection=location.pathname;
    const gommage=()=>{
      const section=location.pathname;if(section===lastSection)return;lastSection=section;
      for(let i=0;i<22;i++){
        const petal=document.createElement('i');petal.className='gommage-petal';petal.setAttribute('aria-hidden','true');
        petal.style.left=(5+Math.random()*90)+'vw';petal.style.top=(55+Math.random()*40)+'vh';document.body.appendChild(petal);
        const dx=(Math.random()-.5)*160,dy=-(140+Math.random()*220),spin=(Math.random()-.5)*540;
        const animation=petal.animate([{transform:'translate(0,0) rotate(0deg) scale(1)',opacity:0},{opacity:.9,offset:.18},{transform:`translate(${dx}px,${dy}px) rotate(${spin}deg) scale(.2)`,opacity:0}],{duration:1100+Math.random()*700,delay:Math.random()*220,easing:'cubic-bezier(.2,.6,.3,1)',fill:'backwards'});
        animation.onfinish=()=>petal.remove();
      }
    };
    document.addEventListener('pointermove',move,{passive:true});document.addEventListener('click',click);
    const later=()=>requestAnimationFrame(gommage);window.addEventListener('hashchange',later);window.addEventListener('popstate',later);
    return()=>{reset();document.removeEventListener('pointermove',move);document.removeEventListener('click',click);window.removeEventListener('hashchange',later);window.removeEventListener('popstate',later);document.querySelectorAll('.gommage-petal').forEach(e=>e.remove());document.querySelectorAll('.paint-spark').forEach(e=>e.remove());};
  },[motion]);
  return null;
}
