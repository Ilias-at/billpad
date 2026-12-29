// Puts the 3D world in the pages. Loaded after the text and only where the device can show it (see s.js).
import {createWorld} from './world.js';
export async function start(o){
  const {stage,canvas,rtl,trip}=o;
  await Promise.all(['500','600','700'].map(w=>document.fonts.load(w+' 20px Alx',rtl?'عربي abc 12':'abc 12')));
  const w=createWorld(canvas,o);await w.ready;
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let dpr=Math.min(devicePixelRatio||1,1.5),t=o.at||0,goal=t,on=true,raf=0,t0=performance.now(),mx=0,my=0,gx=0,gy=0,slow=0,last=0,n=0,x={},wide=true,dead=false,sayT=0;
  const size=()=>{const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;wide=r.width>1060;w.size(r.width,r.height,dpr,trip&&wide?(rtl?-.225:.225):0,trip&&wide?-.03:0);kick();};
  const read=()=>{if(!trip)return;const mid=innerHeight*(wide?.5:.78),// a scene is centred at one place, or from a to b when it stays on the screen (the people)
      c=trip.map(e=>{const big=e.classList.contains('pp'),r=(wide||big?e:e.firstElementChild).getBoundingClientRect(),m=r.top+r.height/2;return big?[r.top+mid,r.bottom-innerHeight+mid]:[m,m]});let v=0;
    for(let i=0;i<c.length;i++){if(mid>=c[i][0])v=i;const n=c[i+1];if(n&&mid>c[i][1]&&mid<n[0]){const k=(mid-c[i][1])/(n[0]-c[i][1]);v=i+Math.min(1,Math.max(0,(k-.16)/.68));}}
    goal=v;kick();};
  const frame=now=>{raf=0;if(!on||dead||document.hidden)return;const dt=Math.min(.1,(now-last)/1000)||.016;
    if(last&&now-last<400){slow=slow*.92+(now-last)*.08;n++;if(n>30&&slow>27&&dpr>1){dpr=1;n=0;slow=0;size();}else if(n>40&&slow>95&&!window.SLOWOK){dead=true;w.dispose();return o.fail();}}
    last=now;const k=calm?1:1-Math.exp(-dt*7);t+=(goal-t)*k;mx+=(gx-mx)*k;my+=(gy-my)*k;if(Math.abs(goal-t)<.0008)t=goal;
    w.render(t,calm?1.2:(now-t0)/1000,{mx,my,far:!!trip&&wide,...x,talk:x.talk?x.talk():0});
    // the first scene, the last one and the helper breathe; the rest is drawn only while something moves
    const live=!calm&&(t!==goal||Math.abs(gx-mx)>.002||Math.abs(gy-my)>.002||t<.9||t>5.6||wide&&x.on>.5||x.talk||o.live);if(live)raf=requestAnimationFrame(frame);else last=0;};
  const kick=()=>{if(!raf&&on&&!dead)raf=requestAnimationFrame(frame);};
  if(o.x)x=o.x;size();if(trip)read();t=goal;
  new ResizeObserver(size).observe(stage);if(trip)addEventListener('scroll',read,{passive:true});
  new IntersectionObserver(e=>{on=e[0].isIntersecting;last=0;kick();}).observe(stage);document.addEventListener('visibilitychange',()=>{last=0;kick();});
  if(!calm&&matchMedia('(pointer:fine)').matches)addEventListener('pointermove',e=>{gx=e.clientX/innerWidth*2-1;gy=e.clientY/innerHeight*2-1;kick();},{passive:true});
  canvas.addEventListener('webglcontextlost',()=>{dead=true;o.fail();});
  w.render(t,1.2,{...x,talk:0});
  let who=-1;
  return{set(d){w.set(d);kick();},
    // the paper turns once for each person and is rewritten while its back is shown
    people({v,on,i}){const n=on<.5?-1:i;if(n!==who){who=n;w.set(n<0?{...o.data}:o.people[n]);}x={...x,on,turn:v+on};kick();},x(y){x={...x,...y};kick();},go(v){goal=v;kick();},get t(){return t}};
}
