import {useEffect,useRef,type RefObject} from 'react';

/**
 * Un geste = une étape. Pendant qu'une scène épinglée est à l'écran, la molette,
 * le balayage tactile et les flèches/PageUp/PageDown avancent d'une étape ;
 * aux extrémités, la page repart normalement.
 */
export function useStepScroll(ref:RefObject<HTMLElement|null>,count:number,index:number,enabled:boolean,motion:boolean,topOffset=150){
  const current=useRef(index);current.current=index;
  useEffect(()=>{
    const scene=ref.current;if(!scene||!enabled||count<2)return;
    let lockUntil=0,touchY=0;
    const pinned=()=>{const r=scene.getBoundingClientRect();return r.top<=topOffset&&r.bottom>=window.innerHeight-2;};
    const goTo=(i:number)=>{const distance=Math.max(1,scene.offsetHeight-window.innerHeight);window.scrollTo({top:scene.getBoundingClientRect().top+window.scrollY+distance*(i+.1)/count,behavior:motion?'smooth':'instant'});};
    const step=(dir:number)=>{const target=current.current+dir;if(!dir||target<0||target>=count)return false;if(performance.now()<lockUntil)return true;lockUntil=performance.now()+(motion?900:200);goTo(target);return true;};
    const wheel=(e:WheelEvent)=>{if(e.ctrlKey||Math.abs(e.deltaY)<4||!pinned())return;if(step(Math.sign(e.deltaY)))e.preventDefault();};
    const start=(e:TouchEvent)=>{touchY=e.touches[0].clientY;};
    const move=(e:TouchEvent)=>{if(!pinned())return;const dy=touchY-e.touches[0].clientY,dir=Math.sign(dy),target=current.current+dir;if(dir&&target>=0&&target<count)e.preventDefault();if(Math.abs(dy)>45&&step(dir))touchY=e.touches[0].clientY;};
    const key=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(/INPUT|SELECT|TEXTAREA/.test(t.tagName)||!pinned())return;const dir=e.key==='ArrowDown'||e.key==='PageDown'?1:e.key==='ArrowUp'||e.key==='PageUp'?-1:0;if(dir&&step(dir))e.preventDefault();};
    window.addEventListener('wheel',wheel,{passive:false});window.addEventListener('touchstart',start,{passive:true});window.addEventListener('touchmove',move,{passive:false});window.addEventListener('keydown',key);
    return()=>{window.removeEventListener('wheel',wheel);window.removeEventListener('touchstart',start);window.removeEventListener('touchmove',move);window.removeEventListener('keydown',key);};
  },[ref,count,enabled,motion,topOffset]);
}
