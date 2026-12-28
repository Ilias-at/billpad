// Billpad website: the document in the first screen, the country, the menu and the helper voice. Nothing typed here leaves the page.
const $=i=>document.getElementById(i),C=BP.c,find=k=>C.find(c=>c[0]===k);
addEventListener('scroll',()=>document.querySelector('.top').classList.toggle('on',scrollY>8),{passive:true});
document.addEventListener('click',e=>document.querySelectorAll('.top details[open]').forEach(d=>{if(!d.contains(e.target)||e.target.closest('a'))d.open=false;}));
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.top details[open]').forEach(d=>{d.open=false;d.firstElementChild.focus();});});
// the app opens in the language of this page
try{localStorage.setItem('billpad_site_l',BP.l);}catch(e){}
if($('sv')){
  const TZ={'Africa/Casablanca':'MA','Africa/El_Aaiun':'MA','Africa/Algiers':'DZ','Africa/Tunis':'TN','Africa/Cairo':'EG','Asia/Riyadh':'SA','Asia/Dubai':'AE','Asia/Qatar':'QA','Asia/Kuwait':'KW','Asia/Bahrain':'BH','Asia/Muscat':'OM','Asia/Amman':'JO','Asia/Beirut':'LB','Asia/Baghdad':'IQ','Europe/Paris':'FR','Europe/Brussels':'BE','Europe/Madrid':'ES','Europe/Rome':'IT','Europe/Berlin':'DE','Europe/Amsterdam':'NL','Europe/Zurich':'CH','Europe/London':'GB','America/Toronto':'CA','America/New_York':'US','America/Chicago':'US','America/Los_Angeles':'US','Africa/Dakar':'SN','Africa/Abidjan':'CI','Africa/Nouakchott':'MR','Africa/Lagos':'NG'};
  let inv=false,cc='';try{cc=localStorage.getItem('billpad_site_c')||TZ[Intl.DateTimeFormat().resolvedOptions().timeZone];}catch(e){}
  if(!find(cc))cc=BP.def;
  const opts=C.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('');$('ct').innerHTML=$('ct2').innerHTML=opts;
  // Arabic-Indic digits, spaces and a decimal comma are all understood
  const num=v=>{v=v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').replace(/[^\d.,]/g,'');const k=Math.max(v.lastIndexOf('.'),v.lastIndexOf(','));v=k>=0&&v.length-k<=3?v.slice(0,k).replace(/[.,]/g,'')+'.'+v.slice(k+1):v.replace(/[.,]/g,'');return Math.min(parseFloat(v)||0,999999999);};
  const draw=()=>{
    const c=find(cc),p=num($('pr').value),tx=Math.round(p*c[3])/100,m=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' '+c[2];
    $('cu').textContent=c[2];$('d-t').textContent=inv?BP.t.i:BP.t.q;$('d-n').textContent=(inv?'INV':'QUO')+'-001';$('d-s').textContent=$('sv').value.trim()||BP.t.s;
    $('d-p').textContent=$('d-1').textContent=m(p);$('d-r').textContent=c[3]+'%';$('d-2').textContent=m(tx);$('d-3').textContent=m(p+tx);$('cv').textContent=inv?BP.t.b:BP.t.v;
    $('ct').value=$('ct2').value=cc;$('p-c').textContent=c[2];$('p-t').textContent=c[3]+'%';$('p-w').textContent=cc==='MA'?BP.t.ma:BP.t.ot;$('p-m').hidden=cc==='MA';
  };
  const pick=e=>{cc=e.target.value;try{localStorage.setItem('billpad_site_c',cc);}catch(x){}draw();};
  $('ct').onchange=$('ct2').onchange=pick;$('sv').oninput=$('pr').oninput=draw;
  $('cv').onclick=()=>{inv=!inv;draw();const d=$('doc');d.classList.remove('flip');void d.offsetWidth;d.classList.add('flip');};
  $('d-d').textContent=new Intl.DateTimeFormat(BP.l==='ar'?'ar-MA-u-nu-latn':BP.l==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'long',year:'numeric'}).format(new Date());
  draw();
}
const hb=$('hb');if(hb){let on=false,au=null,q=0;const face=document.querySelector('.bot .face'),stop=()=>{on=false;q++;if(au){au.pause();au=null;}if(window.speechSynthesis)speechSynthesis.cancel();face.classList.remove('talk');hb.firstElementChild.textContent=BP.t.hr;};
  const tell=async()=>{on=true;const me=++q;face.classList.add('talk');hb.firstElementChild.textContent=BP.t.hs;
    for(const x of BP.v){if(me!==q)return;await new Promise(ok=>{if(BP.l==='ar'){au=new Audio('../guide/'+x+'.mp3');au.onended=au.onerror=ok;au.play().catch(ok);}else{const u=new SpeechSynthesisUtterance(x);u.lang='en-US';u.onend=u.onerror=ok;speechSynthesis.speak(u);}});}
    if(me===q)stop();};
  if(BP.l!=='ar'&&!window.speechSynthesis)hb.hidden=true;hb.onclick=()=>on?stop():tell();}

// counts one visit, like the app: a random number kept on this device, no email and no name. Not on the owner's own browser.
if(BP.u)try{if(!localStorage.getItem('billpad_owner')&&localStorage.getItem('billpad_v')!=='done'){let v=localStorage.getItem('billpad_v');if(!v){v=[...crypto.getRandomValues(new Uint8Array(20))].map(b=>'abcdefghijkmnpqrstuvwxyz23456789'[b&31]).join('');localStorage.setItem('billpad_v',v);}
  let tz=null;try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch(e){}fetch(BP.u[0]+'/rest/v1/rpc/visit',{method:'POST',keepalive:true,headers:{apikey:BP.u[1],'Content-Type':'application/json'},body:JSON.stringify({v,tz,phone:matchMedia('(pointer:coarse)').matches})}).catch(()=>{});}}catch(e){}
