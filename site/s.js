// Billpad website: the document in the first screen, the country, the menu and the helper voice. Nothing typed here leaves the page.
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
const doc3=()=>({price:$('pr')?num($('pr').value):2500,tax:cur()[3],cur:cur()[2],item:$('sv')?$('sv').value.trim()||BP.w.item:BP.w.item,co:BP.w.co,who:BP.w.who});
const pick=f=>e=>{cc=e.target.value;try{localStorage.setItem(e.target.id==='ct2'?'billpad_site_p':'billpad_site_c',cc);}catch(x){}f();};
const fill=(s,f)=>{s.innerHTML=C.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');s.value=cc;s.onchange=pick(f);f();};
// first page: the paper in the 3D scene shows what is typed
if($('sv')){const draw=()=>{$('cu').textContent=cur()[2];if(W3)W3.set(doc3());};fill($('ct'),draw);$('sv').oninput=$('pr').oninput=draw;}
// prices: the way to pay depends on the country
// the country of the price is kept apart from the country of the example document on the first page
if($('ct2')){try{cc=localStorage.getItem('billpad_site_p')||TZ[Intl.DateTimeFormat().resolvedOptions().timeZone];}catch(e){}if(!find(cc))cc=BP.def;}
if($('ct2'))fill($('ct2'),()=>{const c=cur(),ma=cc==='MA';document.documentElement.classList.toggle('ab',!ma);$('p-c').textContent=c[2];$('p-t').textContent=c[3]+'%';$('p-w').textContent=ma?BP.t.ma:BP.t.ot;
  // the button opens WhatsApp with the period, the price and the country already written
  document.querySelectorAll('[data-plan]').forEach(a=>{a.dataset.h=a.dataset.h||a.getAttribute('href');a.href=(ma?a.dataset.h:a.dataset.q)+encodeURIComponent('\n'+BP.t.wc.replace('{c}',c[1]));a.onclick=()=>ping(a.dataset.plan);});});
try{if($('own')&&localStorage.getItem('billpad_owner'))$('own').hidden=false;}catch(e){}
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
    const{start}=await import('./3d.js?'+BP.b),home=document.body.classList.contains('home'),bot=!!document.querySelector('.bots');
    if(home)root.classList.add('d3'); // the page gets its scroll length first, then the scene is measured
    W3=await start({stage,canvas:stage.querySelector('canvas'),rtl:BP.l==='ar',text:BP.w,data:$('mf')?calc():doc3(),img:'../site/'+BP.l+'-',money:fmt,taxOf:d=>Math.round(d.price*d.tax)/100,fail,trip:home?[...document.querySelectorAll('.ch')]:null,at:bot?7:5.02,live:bot,fov:home?0:bot?26:30,x:bot?{bot:true,botPos:[0,.36,1.3],botS:.84,botR:BP.l==='ar'?.25:-.25,wave:0,talk:()=>talking?Math.abs(Math.sin(performance.now()/95))*.8+.1:0}:{}});
    root.classList.add('d3');}catch(e){fail();}};
  const later=()=>('requestIdleCallback'in window?requestIdleCallback(go,{timeout:1500}):setTimeout(go,300));document.readyState==='complete'?later():addEventListener('load',later);
}

// counts one visit, like the app: a random number kept on this device, no email and no name. Not on the owner's own browser. ask = the period that was pressed
function ping(ask){if(BP.u)try{if(!localStorage.getItem('billpad_owner')){let v=localStorage.getItem('billpad_v');if(v==='done')return;if(!v){v=[...crypto.getRandomValues(new Uint8Array(20))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b&31]).join('');localStorage.setItem('billpad_v',v);}
  let tz=null;try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch(e){}fetch(BP.u[0]+'/rest/v1/rpc/visit',{method:'POST',keepalive:true,headers:{apikey:BP.u[1],'Content-Type':'application/json'},body:JSON.stringify({v,tz,phone:matchMedia('(pointer:coarse)').matches,...ask?{ask}:{}})}).catch(()=>{});}}catch(e){}}
ping();
