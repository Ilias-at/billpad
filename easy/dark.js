/* The small sun at the top: one press for dark, one press for light. The choice stays on this device.
   No second set of colours is written by hand: this file reads every style of the page and works out its dark twin,
   so a new screen is dark too without extra work. The paper document (.a4) is never touched. */
(()=>{
// kept before the example puts its own memory in place, so the choice is remembered there too
let MEM;try{MEM=localStorage}catch(e){}
const ME=document.currentScript,WHITE=+(ME&&ME.dataset.w)||.13,SAT=+(ME&&ME.dataset.s)||.22,KEY='billpad_dark',R=document.documentElement,on=()=>R.classList.contains('dark');
const WORDS={ar:['الوضع الداكن','الوضع الفاتح'],fr:['Mode sombre','Mode clair'],en:['Dark mode','Light mode']};
const SVG='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="s"><circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/></g><path class="m" d="M20 14.500A8.300 8.300 0 0 1 9.500 4a8.300 8.300 0 1 0 10.500 10.500z"/></svg>';

/* ---- one colour ---- */
function read(c){
  let m=/^#([0-9a-f]{3,8})$/i.exec(c);
  if(m){let h=m[1];if(h.length<5)h=h.replace(/./g,'$&$&');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).concat(h.length>6?parseInt(h.slice(6,8),16)/255:1);}
  if(/^white$/i.test(c))return[255,255,255,1];if(/^black$/i.test(c))return[0,0,0,1];
  m=/^rgba?\(([^)]*)\)$/i.exec(c);if(!m||/var|calc|from/.test(m[1]))return null;
  const p=m[1].split(/[\s,\/]+/).filter(Boolean),n=(x,k)=>/%$/.test(x)?parseFloat(x)/100*k:+x;
  const v=[n(p[0],255),n(p[1],255),n(p[2],255),p[3]===undefined?1:n(p[3],1)];return v.some(isNaN)?null:v;
}
function hsl([r,g,b]){r/=255;g/=255;b/=255;const a=Math.max(r,g,b),z=Math.min(r,g,b),l=(a+z)/2,d=a-z;if(!d)return[222,0,l];
  const s=d/(1-Math.abs(2*l-1)),h=a===r?((g-b)/d+6)%6:a===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l];}
const put=(h,s,l,a)=>`hsl(${Math.round(h)} ${Math.round(s*100)}% ${(l*100).toFixed(1)}%${a<1?` / ${+a.toFixed(3)}`:''})`;
const memo={};
// t = words and drawings, b = grounds, l = lines, s = shadows
function shade(c,k){
  const id=k+c;if(id in memo)return memo[id];const v=read(c);if(!v)return memo[id]=c;
  let[h,s,l]=hsl(v),a=v[3],o=c;const plain=s<.6;
  if(k==='t'){if(l<.6){const n=.93-l*.55;o=plain?put(h,Math.min(s,.24),n,a):put(h,Math.min(s,.92),Math.max(n,.7),a);}}
  else if(k==='b'){
    if(l>=.6){if(a<.5&&l>.98)o=c;
      else if(plain||l>=.995)o=put(222,SAT,l>=.985?WHITE:l>=.97?Math.min(.088,WHITE):.15+(.97-l)*.62,a);
      else o=put(h,Math.min(s,.42),.165+Math.max(0,.97-l)*.55,a);}
    else if(l<.3&&plain&&a===1)o=put(h,Math.min(s,.24),Math.max(l,.2),a);}
  else if(k==='l'){
    if(l>=.6)o=plain||l>=.995?put(222,SAT-.02,l>=.985?WHITE:.215+(1-l)*.3,a):put(h,Math.min(s,.42),.3+(.95-l)*.5,a);
    else if(l<.3&&plain)o=a<1?`rgb(255 255 255 / ${a})`:put(h,.15,.82,a);}
  else{ // shadows: deeper on a dark ground, coloured rings stay
    if(l<.35&&plain)o=`rgb(0 0 0 / ${Math.min(.6,a*2.5+.08).toFixed(2)})`;else if(l>=.6)o=a<1&&l>.98?c:shade(c,'l');}
  return memo[id]=o;
}

/* ---- one rule ---- */
const ROLE=p=>p.startsWith('--')?'v':/^(color|fill|stroke|stop-color|caret-color|-webkit-text-fill-color|text-decoration.*)$/.test(p)?'t':/^background(-color|-image)?$/.test(p)?'b':/^(border(?!-(radius|spacing|collapse|image|.*radius)).*|outline(-color)?|column-rule.*|scrollbar-color)$/.test(p)?'l':p==='box-shadow'?'s':'';
const COL=/#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|(?<![\w-])(?:white|black)(?![\w-])/gi;
function cut(s,ch){const o=[];let d=0,q='',i=0,n=0;for(;n<s.length;n++){const c=s[n];if(q){if(c===q&&s[n-1]!=='\\')q='';}else if(c==='"'||c==="'")q=c;else if(c==='('||c==='[')d++;else if(c===')'||c===']')d--;else if(c===ch&&!d){o.push(s.slice(i,n));i=n+1;}}o.push(s.slice(i));return o;}
function val(v,k,base){
  const u=[];v=v.replace(/url\((["']?)(.*?)\1\)/g,(m,q,x)=>{u.push(/^(data:|#|https?:|blob:)/.test(x)?m:`url("${new URL(x,base)}")`);return`\u0001${u.length-1}\u0002`;});
  v=v.replace(/(?<![\w-])(--[\w-]+)(?=\s*[,)])/g,(m,n)=>n+'--'+k).replace(/var\((--[\w-]+)--([tbls])\s*\)/g,'var($1--$2,var($1))');
  v=v.replace(COL,c=>shade(c,k));
  return v.replace(/\u0001(\d+)\u0002/g,(m,i)=>u[i]);
}
function decls(st,base){let o='';
  for(const d of cut(st.cssText,';')){const i=d.indexOf(':');if(i<0)continue;const p=d.slice(0,i).trim(),v=d.slice(i+1).trim(),k=ROLE(p);if(!k||!v)continue;
    if(k==='v'){if(/url\(/.test(v))continue;for(const x of'tbls')o+=`${p}--${x}:${val(v,x,base)};`;}else o+=`${p}:${val(v,k,base)};`;}
  return o;}
// what keeps its own colours day and night: the paper, and the parts that already stand on a strong colour
const KEEP='.a4,.ppr,.art,.fbx,.strip,.calc,.shw,.prc,.end,.ppl,.fp-logo-icon,.sigpad,.lm-one,.sig-thumb,.st-big,.tr-pill.pro,.keep'.split(','),OUT=`:where(:not(${KEEP.concat(KEEP.map(k=>k+' *')).join()}))`;
const sel=s=>cut(s,',').filter(x=>!/\.a4\b/.test(x)).map(x=>{x=x.trim();const m=/::[\w-]+(\([^)]*\))?(:[\w-]+)*$/.exec(x);return m?x.slice(0,m.index)+OUT+m[0]:x+OUT;}).join(',');
function walk(rules,base){let o='';for(const r of rules){
  if(r.selectorText!==undefined&&r.style){const d=decls(r.style,base),s=d&&sel(r.selectorText);if(s)o+=`${s}{${d}}\n`;}
  else if(r.cssRules&&!/^@(-webkit-)?(keyframes|font-face)/.test(r.cssText)){const c=r.media?r.media.mediaText:'';if(/\bprint\b/.test(c))continue;const b=walk(r.cssRules,base);if(b)o+=r.media?`@media ${c}{${b}}\n`:r.conditionText&&r.cssText.startsWith('@supports')?`@supports ${r.conditionText}{${b}}\n`:b;}
}return o;}

/* ---- the page ---- */
const own=document.createElement('style');own.id='dark-base';own.textContent=`
.sun.sun{display:inline-grid;place-items:center;flex:none;width:40px;height:40px;min-height:0;padding:0;margin:0;border:0;border-radius:10px;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sun.sun:hover{background:rgba(100,116,139,.14)}.sun:focus-visible{outline:2px solid #2563eb;outline-offset:2px}
.sun svg{display:block}.sun .m{display:none}html.dark .sun .m{display:inline}html.dark .sun .s{display:none}
@media screen{html.dark{color-scheme:dark}html.dark .a4{color-scheme:light}
/* ink needs paper under it: signature, stamp, logo */
html.dark :is(.st-big,.sig-thumb){background:#fff}html.dark :is(.sig-saved,.st-tiles,.logo-prev) img{background:#fff;border-radius:8px}}
#screen-setup .setup-topbar .sun{margin-inline-start:auto}
@media(max-width:380px){.topbar .sun.sun.sun{width:30px;margin-inline:-6px}}
@media(max-width:480px){.topbar .sun.sun{width:34px}body:has(.ed-top) .topbar .sun,.cl-nav:has(>button:not(.sun)) .sun{display:none}}`;
// colours written directly on an element
const FIX=`line[stroke="#e2e8f0"]{stroke:${shade('#e2e8f0','l')}}[style*="background:var(--white)"]{background-color:${shade('#fff','b')}!important}[style*="color:var(--gray-900)"]{color:${shade('#0f172a','t')}!important}[style*="solid var(--gray-200)"]{border-color:${shade('#e2e8f0','l')}!important}[style*="color:#b45309"]{color:${shade('#b45309','t')}!important}[stroke="#eef2f7"],[stroke="#cbd5e1"]{stroke:${shade('#e2e8f0','l')}}`.replace(/\{/g,OUT+'{');
let twin=null,watch=null,wait=0;
function build(){
  let o='';for(const s of document.styleSheets){const n=s.ownerNode;if(n&&(n.id==='dark-base'||n.id==='dark-twin')||s.disabled)continue;let r;try{r=s.cssRules}catch(e){continue}
    const m=s.media&&s.media.mediaText;if(/\bprint\b/.test(m||''))continue;const b=walk(r,s.href||document.baseURI);o+=m?`@media ${m}{${b}}`:b;}
  // a colour the person chose for the workspace is set on the page itself
  const h=decls(R.style,document.baseURI);if(h)o+=`:root:root{${h}}`;
  if(!twin){twin=document.createElement('style');twin.id='dark-twin';}
  twin.textContent=`@media screen{${o}${FIX}}`;(document.body||document.head).appendChild(twin);
}
function follow(){if(watch)return;let last=R.getAttribute('style');watch=new MutationObserver(l=>{
    const st=R.getAttribute('style');if(st===last&&!l.some(m=>[...m.addedNodes].some(n=>n!==twin&&n!==own&&/^(STYLE|LINK)$/.test(n.nodeName))))return;last=st;
    clearTimeout(wait);wait=setTimeout(()=>on()&&build(),0);});
  const go=()=>{watch.observe(document.head,{childList:true});watch.observe(R,{attributes:true,attributeFilter:['style']});if(document.body){watch.observe(document.body,{childList:true});if(on())build();}};
  document.body?go():(go(),document.addEventListener('DOMContentLoaded',()=>{watch.disconnect();go();},{once:true}));}
function set(d){
  R.classList.toggle('dark',d);if(d){build();follow();}else if(twin)twin.remove();
  const m=document.querySelector('meta[name=theme-color]');if(m){m.dataset.day=m.dataset.day||m.content;m.content=d?'#10141c':m.dataset.day;}
  name();
}
function name(){const w=WORDS[R.lang]||WORDS.en;document.querySelectorAll('.sun').forEach(b=>{if(!b.firstChild)b.innerHTML=SVG;const x=w[on()?1:0];if(b.title!==x){b.title=x;b.setAttribute('aria-label',x);}});}
const save=()=>{try{MEM.setItem(KEY,on()?'1':'0')}catch(e){}};
document.head.append(own);
let start=false;try{start=MEM.getItem(KEY)==='1'}catch(e){}
if(start)set(true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.sun');if(!b)return;e.preventDefault();const go=()=>{set(!on());save();};
  document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.startViewTransition(go):go();});
addEventListener('storage',e=>{if(e.key===KEY&&on()!==(e.newValue==='1'))set(e.newValue==='1');});
// the button is drawn wherever a page or a screen puts <button class="sun">
const ready=()=>{name();new MutationObserver(()=>name()).observe(document.body,{childList:true,subtree:true});new MutationObserver(()=>name()).observe(R,{attributes:true,attributeFilter:['lang']});};
document.body&&document.readyState!=='loading'?ready():document.addEventListener('DOMContentLoaded',ready);
})();
