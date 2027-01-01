// Billpad website: the first page, the country, the menu, the price and the helper voice. Nothing typed here leaves the page.
const $=i=>document.getElementById(i),C=BP.c,find=k=>C.find(c=>c[0]===k);
addEventListener('scroll',()=>document.querySelector('.top').classList.toggle('on',scrollY>8),{passive:true});
document.addEventListener('click',e=>document.querySelectorAll('.top details[open]').forEach(d=>{if(!d.contains(e.target)||e.target.closest('a'))d.open=false;}));
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.top details[open]').forEach(d=>{d.open=false;d.firstElementChild.focus();});});
// the app opens in the language of this page
try{localStorage.setItem('billpad_site_l',BP.l);}catch(e){}
// Arabic-Indic digits, spaces and a decimal comma are all understood
const num=v=>{v=v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').replace(/[^\d.,]/g,'');const k=Math.max(v.lastIndexOf('.'),v.lastIndexOf(','));v=k>=0&&v.length-k<=3?v.slice(0,k).replace(/[.,]/g,'')+'.'+v.slice(k+1):v.replace(/[.,]/g,'');return Math.min(parseFloat(v)||0,999999999);};
const TZ={'Africa/Casablanca':'MA','Africa/El_Aaiun':'MA','Africa/Algiers':'DZ','Africa/Tunis':'TN','Africa/Cairo':'EG','Asia/Riyadh':'SA','Asia/Dubai':'AE','Asia/Qatar':'QA','Asia/Kuwait':'KW','Asia/Bahrain':'BH','Asia/Muscat':'OM','Asia/Amman':'JO','Asia/Beirut':'LB','Asia/Baghdad':'IQ','Europe/Paris':'FR','Europe/Brussels':'BE','Europe/Madrid':'ES','Europe/Rome':'IT','Europe/Berlin':'DE','Europe/Amsterdam':'NL','Europe/Zurich':'CH','Europe/London':'GB','America/Toronto':'CA','America/New_York':'US','America/Chicago':'US','America/Los_Angeles':'US','Africa/Dakar':'SN','Africa/Abidjan':'CI','Africa/Nouakchott':'MR','Africa/Lagos':'NG'};
let cc='',W3=null;try{cc=localStorage.getItem('billpad_site_c')||TZ[Intl.DateTimeFormat().resolvedOptions().timeZone];}catch(e){}
if(!find(cc))cc=BP.def||'GB';
const cur=()=>(find(cc)||[0,0,'MAD',20]),fmt=(n,s)=>n.toLocaleString('en-US',{minimumFractionDigits:s&&Number.isInteger(n)?0:2,maximumFractionDigits:2})+' '+cur()[2];
const doc3=()=>({price:2500,tax:cur()[3],cur:cur()[2],item:BP.w.item,co:BP.w.co,who:BP.w.who});
const pick=f=>e=>{cc=e.target.value;try{localStorage.setItem(e.target.id==='ct2'?'billpad_site_p':'billpad_site_c',cc);}catch(x){}f();};
const fill=(s,f)=>{s.innerHTML=C.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');s.value=cc;s.onchange=pick(f);f();};
// the screen of the app stands up while the page goes down
const scr=document.querySelector('.scr');if(scr&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let w=0;const f=()=>{w=0;const r=scr.parentNode.getBoundingClientRect(),h=innerHeight;scr.style.setProperty('--t',Math.min(1,Math.max(0,(r.top-h*.18)/(h*.62))).toFixed(3));};const q=()=>{if(!w)w=requestAnimationFrame(f);};addEventListener('scroll',q,{passive:true});addEventListener('resize',q);f();}
// the professions: the same list as in the app. The one chosen here is already chosen when the account opens
const tl=$('tl');if(tl&&window.TRADES){const n={ar:0,fr:1}[BP.l]??2,key=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim(),first=['alu','paint','plumb','elec','wood','photo','web','cater','sew','whole'],pr=document.querySelector('.ppr.tr');let me='alu',all=false;
  const svg=x=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x}</svg>`;
  const list=()=>{const q=key($('tq').value),L=q?TRADES.filter(x=>x[3].some(v=>key(v).includes(q))||key((window.TRADE_S||{})[x[0]]||'').includes(q)||x[4].some(l=>l.slice(1).some(v=>key(v).includes(q)))):all?TRADES:first.map(i=>TRADES.find(x=>x[0]===i)).filter(Boolean);
    tl.innerHTML=L.map(x=>`<button type="button" data-i="${x[0]}" class="${x[0]===me?'on':''}" aria-pressed="${x[0]===me}"><i class="ti i${x[1]}">${svg(x[2])}</i><span></span></button>`).join('');tl.querySelectorAll('button').forEach((b,j)=>b.lastChild.textContent=L[j][3][n]);$('tn').hidden=!!L.length;$('ta').hidden=!!q||all;};
  const show=()=>{const x=TRADES.find(t=>t[0]===me),i=pr.querySelector('.ph0 i');i.innerHTML=svg(x[2]);i.className='i'+x[1];pr.querySelector('.rw').innerHTML=x[4].map(()=>'<p><span></span><u></u></p>').join('');pr.querySelectorAll('.rw span').forEach((s,j)=>s.textContent=x[4][j][1+n]);};
  tl.onclick=e=>{const b=e.target.closest('button');if(!b)return;me=b.dataset.i;tl.querySelectorAll('button').forEach(o=>{const on=o===b;o.classList.toggle('on',on);o.setAttribute('aria-pressed',on);});show();};
  $('tq').oninput=list;$('ta').onclick=()=>{all=true;list();};$('tg').onclick=()=>{try{localStorage.setItem('billpad_trade',me);}catch(e){}};list();show();}
// people at work, one after the other; the paper in front changes with them. Nothing holds the scroll
const pb=document.querySelector('.pb');if(pb&&BP.pp.length){const L=[...pb.querySelectorAll('.pl')],B=[...pb.querySelectorAll('.pt li')],V=L.map(l=>l.querySelector('video')),N=L.length,pr=pb.querySelector('.ppr'),still=matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection&&navigator.connection.saveData;let i=0,see=false,next=0,hold=false;
  const nf=v=>v.toLocaleString(BP.l==='fr'?'fr-FR':'en-US',{minimumFractionDigits:2});
  const play=()=>{if(still)return;V.forEach((x,j)=>{if(see&&j===i){if(!x.src){x.src='../site/w-'+x.dataset.v+(innerWidth<=760?'-m':'')+'.mp4';x.onplaying=()=>x.classList.add('go');}x.play().catch(()=>{});}else if(!x.paused)x.pause();});};
  const go=j=>{i=j;next=performance.now()+4600;L.forEach((l,k)=>l.classList.toggle('a',k===i));B.forEach((b,k)=>{b.classList.toggle('a',k===i);b.firstChild.setAttribute('aria-pressed',k===i);});pr.style.opacity=0;setTimeout(()=>{const[d,p,w]=BP.pp[i];pr.querySelector('.who').textContent=w;pr.querySelector('.rw span').textContent=d;pr.querySelector('.rw b').textContent=nf(p);pr.querySelector('.tt b').textContent=nf(p)+' MAD';pr.style.opacity='';},260);play();};
  new IntersectionObserver(e=>{see=e[0].isIntersecting;next=performance.now()+4600;play();},{threshold:.3}).observe(pb);
  if(!still)setInterval(()=>{if(see&&!hold&&!document.hidden&&performance.now()>next)go((i+1)%N);},300);
  B.forEach((b,j)=>{b.firstChild.onclick=()=>{go(j);next+=5000;};b.firstChild.onfocus=()=>hold=b.firstChild.matches(':focus-visible');b.firstChild.onblur=()=>hold=false;});}
document.addEventListener('click',e=>{const h=document.querySelector('.hlp[open]');if(h&&!h.contains(e.target))h.open=false;});addEventListener('keydown',e=>{const h=document.querySelector('.hlp[open]');if(e.key==='Escape'&&h){h.open=false;h.firstElementChild.focus();}});
// prices: the way to pay depends on the country
// the country of the price is kept apart from the country of the example document on the first page
let known=true;
if($('ct2')){try{cc=localStorage.getItem('billpad_site_p')||TZ[Intl.DateTimeFormat().resolvedOptions().timeZone];}catch(e){}known=!!find(cc);if(!known)cc=BP.def;}
if($('ct2'))fill($('ct2'),()=>{const c=cur(),ma=cc==='MA';$('p-c').textContent=c[2];$('p-t').textContent=c[3]+'%';$('p-w').textContent=ma?BP.t.ma:BP.t.ot;
  // the button opens WhatsApp with the period, the price and the country already written
  if(known)document.querySelectorAll('[data-plan]').forEach(a=>{a.dataset.h=a.dataset.h||a.getAttribute('href');a.href=a.dataset.h+encodeURIComponent('\n'+BP.t.wc.replace('{c}',c[1]));});known=true;});
// every price button, on every page, is counted before WhatsApp opens. The country is added only when it is known
else if(BP.t&&BP.t.wc){const c=find(TZ[Intl.DateTimeFormat().resolvedOptions().timeZone]);if(c)document.querySelectorAll('[data-plan]').forEach(a=>{a.href+=encodeURIComponent('\n'+BP.t.wc.replace('{c}',c[1]));});}
document.querySelectorAll('[data-plan]').forEach(a=>{a.onclick=()=>ping(a.dataset.plan);});
// profit of one job
const calc=()=>{const[a,w,g]=['m1','m2','m3'].map(i=>num($(i).value)),n=Math.round((a-w-g)*100)/100,r=$('mr');r.classList.toggle('bad',n<0);r.textContent=!a?'':(n<0?BP.t.no:BP.t.ok).replace('{n}','\u2066'+fmt(Math.abs(n),1)+'\u2069').replace('{p}','\u2066'+(a?Math.round(n/a*100):0)+'%\u2069');return{price:a,w,g,cur:cur()[2]};};
if($('mf')){calc();$('mf').oninput=()=>{const d=calc();if(W3)W3.set(d);};}
// the video opens over the page
document.querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{let d=document.querySelector('dialog');if(!d){d=document.createElement('dialog');d.innerHTML=`<button type="button">${BP.x||'×'}</button><video controls playsinline poster="../site/film-${BP.l}.webp" src="../site/film-${BP.l}.mp4"></video>`;document.body.append(d);d.onclick=e=>{if(e.target===d||e.target.tagName==='BUTTON')d.close();};d.onclose=()=>d.lastChild.pause();}d.showModal();d.lastChild.currentTime=0;d.lastChild.play().catch(()=>{});});
// the helper speaks; its mouth in the 3D scene follows the voice
let talking=0;const hb=$('hb');if(hb){let on=false,au=null,q=0;const stop=()=>{on=false;q++;talking=0;if(au){au.pause();au=null;}if(window.speechSynthesis)speechSynthesis.cancel();hb.firstElementChild.textContent=BP.t.hr;};
  const tell=async()=>{on=true;const me=++q;hb.firstElementChild.textContent=BP.t.hs;
    for(const x of BP.v){if(me!==q)return;await new Promise(ok=>{const end=()=>{talking=0;ok();};if(BP.l==='ar'){au=new Audio('../guide/'+x+'.mp3');au.onplaying=()=>talking=1;au.onended=au.onerror=end;au.play().catch(end);}else{const u=new SpeechSynthesisUtterance(x);u.lang='en-US';u.onstart=()=>talking=1;u.onend=u.onerror=end;speechSynthesis.speak(u);}});}
    if(me===q)stop();};
  if(BP.l!=='ar'&&!window.speechSynthesis)hb.hidden=true;hb.onclick=()=>on?stop():tell();}
// 3D, after the page is readable. Without WebGL, on a saving connection or on a device that is too slow, the still pictures stay.
const stage=document.querySelector('.stage');
if(stage&&BP.w&&!/[?&]3d=0/.test(location.search)&&!(navigator.connection&&navigator.connection.saveData)){
  const go=async()=>{const root=document.documentElement,fail=()=>root.classList.remove('d3');try{
    const c=document.createElement('canvas');if(!(c.getContext('webgl2')))return;
    const{start}=await import('./3d.js?'+BP.b),bot=!!document.querySelector('.bots');
    W3=await start({stage,canvas:stage.querySelector('canvas'),rtl:BP.l==='ar',text:BP.w,data:$('mf')?calc():doc3(),img:'../site/'+BP.l+'-',money:fmt,taxOf:d=>Math.round(d.price*d.tax)/100,fail,trip:null,people:[],at:bot?7:5.02,live:bot,fov:bot?26:30,x:bot?{bot:true,botPos:[0,.36,1.3],botS:.84,botR:BP.l==='ar'?.25:-.25,wave:0,talk:()=>talking?Math.abs(Math.sin(performance.now()/95))*.8+.1:0}:{}});
    root.classList.add('d3');}catch(e){fail();}};
  const later=()=>('requestIdleCallback'in window?requestIdleCallback(go,{timeout:1500}):setTimeout(go,300));document.readyState==='complete'?later():addEventListener('load',later);
}

// counts one visit, like the app: a random number kept on this device, no email and no name. Not on the owner's own browser. ask = the period that was pressed
// Google refuses to open inside the browser of Instagram, Facebook or TikTok: the button is not shown there
if(/FBAN|FBAV|FB_IAB|Instagram|musical_ly|TikTok|Snapchat|Line\/|; wv\)/i.test(navigator.userAgent))document.querySelectorAll('.goo').forEach(e=>e.remove());
// ?a=<name of the ad> in the link: the first one stays on this device, and the app says it again
try{const a=/[?&]a=([a-z0-9-]{1,20})(?:&|$)/.exec(location.search);if(a){if(!localStorage.getItem('billpad_a'))localStorage.setItem('billpad_a',a[1]);history.replaceState(null,'',location.pathname+location.hash);}}catch(e){}
// the kind of device, the same in every browser of it
function devOf(){const u=navigator.userAgent;return(['iPhone','iPad','Android','Windows','Mac','CrOS','Linux'].find(x=>u.includes(x))||'other')+[screen.width,screen.height].sort((a,b)=>a-b).join('x')+'c'+(navigator.hardwareConcurrency||0);}
// a person touches the page, a robot does not. The browser makes a mouse move by itself when the page changes: only a move to another place counts
function onTouch(f){if(navigator.webdriver)return;let at='';const E=['pointerdown','pointermove','touchstart','wheel','keydown'],g=e=>{if(!e.isTrusted||document.hidden)return;if(e.type==='pointermove'){const k=e.screenX+','+e.screenY,n=at&&at!==k;at=k;if(!n)return;}E.forEach(x=>removeEventListener(x,g,true));f();};E.forEach(x=>addEventListener(x,g,{capture:true,passive:true}));}
function ping(ask,touched){if(BP.u)try{if(!localStorage.getItem('billpad_owner')&&!localStorage.getItem('billpad_me')){let v=localStorage.getItem('billpad_v');if(v==='done')return;if(!v){v=[...crypto.getRandomValues(new Uint8Array(20))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b&31]).join('');localStorage.setItem('billpad_v',v);}
  let tz=null;try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch(e){}fetch(BP.u[0]+'/rest/v1/rpc/visit',{method:'POST',keepalive:true,headers:{apikey:BP.u[1],'Content-Type':'application/json'},body:JSON.stringify({v,tz,phone:matchMedia('(pointer:coarse)').matches,dev:devOf(),...ask?{ask}:{},...touched?{touched}:{},...localStorage.getItem('billpad_a')?{src:localStorage.getItem('billpad_a')}:{}})}).then(r=>r.ok?r.json():0).then(i=>{if(i&&i!==v&&localStorage.getItem('billpad_v')===v)localStorage.setItem('billpad_v',i);if(i&&touched)localStorage.setItem('billpad_r','1');}).catch(()=>{});}}catch(e){}}
ping();onTouch(()=>{try{if(!localStorage.getItem('billpad_r'))ping('',true);}catch(e){}});
