import {useCallback,useEffect,useRef,type RefObject} from 'react';

const GLIDE_MS=820;
let glideFrame=0;

/** Défilement animé à durée fixe (courbe douce), identique sur tous les navigateurs. */
export function glideTo(top:number,animate=true,ms=GLIDE_MS){
  cancelAnimationFrame(glideFrame);
  const from=window.scrollY,delta=top-from;
  if(!animate||Math.abs(delta)<2){window.scrollTo({top,behavior:'instant'});return;}
  const start=performance.now();
  const ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const tick=(now:number)=>{
    const t=Math.min(1,(now-start)/ms);
    window.scrollTo({top:from+delta*ease(t),behavior:'instant'});
    if(t<1)glideFrame=requestAnimationFrame(tick);
  };
  glideFrame=requestAnimationFrame(tick);
}

/**
 * Un geste = une étape. Pendant qu'une scène épinglée est à l'écran, la molette,
 * le balayage tactile et les flèches/PageUp/PageDown avancent d'une étape ;
 * aux extrémités, la page repart normalement.
 * Un même geste (rafale de molette, inertie du pavé tactile) ne compte qu'une fois.
 * Renvoie une fonction pour aller directement à une étape.
 */
export function useStepScroll(ref:RefObject<HTMLElement|null>,count:number,index:number,enabled:boolean,motion:boolean,topOffset=150){
  const current=useRef(index);current.current=index;
  const goTo=useCallback((i:number,ms=GLIDE_MS)=>{
    const scene=ref.current;if(!scene)return;
    const distance=Math.max(1,scene.offsetHeight-window.innerHeight);
    glideTo(scene.getBoundingClientRect().top+window.scrollY+distance*(i+.1)/count,motion,ms);
  },[ref,count,motion]);
  useEffect(()=>{
    const scene=ref.current;if(!scene||!enabled||count<2)return;
    let lockUntil=0,touchY=0,lastWheel=0,consumed=false,lastDelta=0;
    const pinned=()=>{const r=scene.getBoundingClientRect();const raw=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')),header=Number.isNaN(raw)?Math.min(topOffset,132):raw;return r.top<=header+1&&r.bottom>=window.innerHeight-2;};
    const inRange=(dir:number)=>{const target=current.current+dir;return !!dir&&target>=0&&target<count;};
    // Rythme dynamique : plus les gestes s'enchaînent vite, plus le passage est court (820 → 560 → 420 → 340 ms).
    let lastStep=0,streak=0,lastDir=0,target=index;
    // Pendant un passage, un geste dans le même sens est ignoré (inertie), mais un demi-tour
    // est pris tout de suite : on repart de la position actuelle vers l'étape d'où l'on venait.
    const reversing=(dir:number)=>performance.now()<lockUntil&&dir!==0&&dir!==lastDir;
    const step=(dir:number)=>{const now=performance.now(),turn=reversing(dir),base=now<lockUntil?target:current.current,next=base+dir;
      if(!dir||next<0||next>=count)return false;if(now<lockUntil&&!turn)return true;
      streak=now-lastStep<1400?Math.min(streak+1,3):0;lastStep=now;
      const ms=[GLIDE_MS,560,420,340][streak];
      lastDir=dir;target=next;lockUntil=now+(motion?ms*.72:200);goTo(next,ms);return true;};
    const wheel=(e:WheelEvent)=>{
      if(e.ctrlKey)return;
      const now=performance.now(),size=Math.abs(e.deltaY);
      // Même geste tant que les évènements s'enchaînent sans pause et sans nouvelle impulsion.
      const sameGesture=now-lastWheel<140&&size<=lastDelta*1.6+2;
      lastWheel=now;lastDelta=size;
      if(!sameGesture)consumed=false;
      if(size<4||!pinned())return;
      if(consumed||(now<lockUntil&&!reversing(Math.sign(e.deltaY)))){e.preventDefault();return;}
      if(step(Math.sign(e.deltaY))){consumed=true;e.preventDefault();}
    };
    const start=(e:TouchEvent)=>{touchY=e.touches[0].clientY;};
    const move=(e:TouchEvent)=>{if(!pinned())return;const dy=touchY-e.touches[0].clientY,dir=Math.sign(dy);if(inRange(dir)||performance.now()<lockUntil)e.preventDefault();if(Math.abs(dy)>45&&step(dir))touchY=e.touches[0].clientY;};
    const key=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(/INPUT|SELECT|TEXTAREA/.test(t.tagName)||!pinned())return;const dir=e.key==='ArrowDown'||e.key==='PageDown'?1:e.key==='ArrowUp'||e.key==='PageUp'?-1:0;if(dir&&step(dir))e.preventDefault();};
    window.addEventListener('wheel',wheel,{passive:false});window.addEventListener('touchstart',start,{passive:true});window.addEventListener('touchmove',move,{passive:false});window.addEventListener('keydown',key);
    return()=>{window.removeEventListener('wheel',wheel);window.removeEventListener('touchstart',start);window.removeEventListener('touchmove',move);window.removeEventListener('keydown',key);};
  },[ref,count,enabled,motion,topOffset,goTo]);
  return goTo;
}
