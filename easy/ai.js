// A quote prepared by AI: the person writes, speaks or takes a photo of the place, and gets the lines. The person's own prices are put next to them.
// The server (functions/ai-quote) never sends a price that was not written. What has no price stays empty and is counted in front of the person.
(()=>{
const TX={
ar:{h:'عرض سعر جديد',e:'عرض فارغ',ep:'تكتبه بنفسك',a:'بالذكاء الاصطناعي',ap:'اكتب أو صوّر المكان، ونجهّز لك القائمة',t:'ما العمل المطلوب؟',tp:'اكتبه بكلماتك، أو أضف صورة للمكان.',ph:'مثال: دهان غرفة 40 متراً مع السقف، لكريم',ph_add:'أضف صورة للمكان',ph_del:'احذف الصورة',ex:'أمثلة من مهنتك',go:'جهّز العرض',say:'تحدث',stop:'انتهيت',w:'نقرأ طلبك ونجهّز القائمة',w2:'يأخذ هذا بضع ثوانٍ',r:'راجع وضع أسعارك',rp:'الأسعار لا يخترعها الذكاء الاصطناعي. هي أسعارك.',q:'العدد',u:'الوحدة',p:'السعر',m:'يحتاج القياس',s:'من الصورة',tot:'المجموع',open:'افتح العرض',miss:n=>n===1?'سعر واحد ناقص':n===2?'سعران ناقصان':n<11?`${n} أسعار ناقصة`:`${n} سعراً ناقصاً`,again:'ابدأ من جديد',ask:'أسئلة قد تفيدك',x:'إغلاق',b:'رجوع',del:'احذف السطر',
 priv:'يُرسل النص والصورة إلى خدمة ذكاء اصطناعي خارج البلد لقراءة الطلب. Billpad لا يحفظ الصورة. لا تصوّر أشخاصاً ولا أوراقاً شخصية.',left:n=>`بقي لك هذا الشهر: ${n}`,hand:'اكتبه بيدي',
 ai_off:'الذكاء الاصطناعي غير مفعّل بعد.',ai_closed:'اشتراكك متوقف. جدّده لتستخدم الذكاء الاصطناعي.',ai_free:'استخدمت المحاولة المجانية. اشترك لتكمل.',ai_month:'وصلت إلى حد هذا الشهر.',ai_day:'وصلت إلى حد اليوم. عد غداً.',ai_busy:'الخدمة مشغولة الآن. حاول بعد قليل.',ai_nothing:'لم نجد عملاً في طلبك. اكتب ما تريد إنجازه.',ai_none:'لم تنجح القراءة. حاول مرة أخرى، لم تُحسب عليك.',ai_photo:'لم نستطع قراءة الصورة. جرّب صورة أخرى.',ai_empty:'اكتب العمل أو أضف صورة.',net:'لا يوجد اتصال بالإنترنت.',mic:'لم نسمعك. اسمح بالميكروفون، أو اكتب.'},
fr:{h:'Nouveau devis',e:'Devis vide',ep:'Vous l’écrivez vous-même',a:'Avec l’IA',ap:'Écrivez ou prenez une photo, la liste se prépare',t:'Quel est le travail ?',tp:'Écrivez avec vos mots, ou ajoutez une photo du lieu.',ph:'Exemple : peinture d’un salon de 40 m² et du plafond, pour Karim',ph_add:'Ajouter une photo du lieu',ph_del:'Retirer la photo',ex:'Exemples de votre métier',go:'Préparer le devis',say:'Parler',stop:'Terminé',w:'Nous lisons votre demande et préparons la liste',w2:'Cela prend quelques secondes',r:'Vérifiez et mettez vos prix',rp:'L’IA n’invente pas de prix. Ce sont les vôtres.',q:'Qté',u:'Unité',p:'Prix',m:'À mesurer',s:'Vu sur la photo',tot:'Total',open:'Ouvrir le devis',miss:n=>n===1?'1 prix manque':`${n} prix manquent`,again:'Recommencer',ask:'Questions utiles',x:'Fermer',b:'Retour',del:'Supprimer la ligne',
 priv:'Le texte et la photo sont envoyés à un service d’IA à l’étranger pour lire la demande. Billpad ne garde pas la photo. Ne photographiez ni personnes ni papiers personnels.',left:n=>`Restant ce mois-ci : ${n}`,hand:'Écrire à la main',
 ai_off:'L’IA n’est pas encore activée.',ai_closed:'Votre abonnement est arrêté. Renouvelez-le pour utiliser l’IA.',ai_free:'Vous avez utilisé l’essai gratuit. Abonnez-vous pour continuer.',ai_month:'Vous avez atteint la limite du mois.',ai_day:'Vous avez atteint la limite du jour. Revenez demain.',ai_busy:'Le service est occupé. Réessayez dans un moment.',ai_nothing:'Nous n’avons pas trouvé de travail dans votre demande. Écrivez ce qu’il faut faire.',ai_none:'La lecture n’a pas marché. Réessayez, cet essai n’est pas compté.',ai_photo:'Impossible de lire cette photo. Essayez une autre.',ai_empty:'Écrivez le travail ou ajoutez une photo.',net:'Pas de connexion Internet.',mic:'Nous n’avons rien entendu. Autorisez le micro, ou écrivez.'},
en:{h:'New quote',e:'Empty quote',ep:'You write it yourself',a:'With AI',ap:'Write or take a photo, the list is prepared',t:'What is the work?',tp:'Write it in your words, or add a photo of the place.',ph:'Example: paint a 40 m² living room and the ceiling, for Karim',ph_add:'Add a photo of the place',ph_del:'Remove the photo',ex:'Examples from your profession',go:'Prepare the quote',say:'Speak',stop:'Done',w:'We are reading your request and preparing the list',w2:'This takes a few seconds',r:'Check and add your prices',rp:'AI does not invent prices. They are yours.',q:'Qty',u:'Unit',p:'Price',m:'To measure',s:'Seen in the photo',tot:'Total',open:'Open the quote',miss:n=>n===1?'1 price is missing':`${n} prices are missing`,again:'Start again',ask:'Useful questions',x:'Close',b:'Back',del:'Delete the line',
 priv:'The text and the photo are sent to an AI service abroad to read the request. Billpad does not keep the photo. Do not photograph people or personal papers.',left:n=>`Left this month: ${n}`,hand:'Write it myself',
 ai_off:'AI is not switched on yet.',ai_closed:'Your plan has stopped. Renew it to use AI.',ai_free:'You have used the free try. Subscribe to continue.',ai_month:'You have reached the limit for this month.',ai_day:'You have reached the limit for today. Come back tomorrow.',ai_busy:'The service is busy. Try again in a moment.',ai_nothing:'We found no work in your request. Write what has to be done.',ai_none:'The reading did not work. Try again, this one is not counted.',ai_photo:'This photo cannot be read. Try another one.',ai_empty:'Write the work or add a photo.',net:'No internet connection.',mic:'We heard nothing. Allow the microphone, or write.'}};
const L=k=>(TX[S.lang]||TX.en)[k];
// First only for the owner of Billpad, who tries it on real photos. Put true here to open it to everybody.
const ALL=!!window.aiAll||false,may=()=>!TRY&&!isOver()&&(ALL||!!(cloudOn()&&(owner()||{}).admin));
const UN={'':['','',''],m:['م','m','m'],'m²':['م²','m²','m²'],'m³':['م³','m³','m³'],h:['ساعة','h','h'],day:['يوم','jour','day'],kg:['كغ','kg','kg'],l:['لتر','l','l'],set:['مجموعة','ens.','set']};
const sv=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={x:sv('<path d="M6 6l12 12M18 6 6 18"/>'),back:sv('<path d="M15 5l-7 7 7 7"/>'),mic:sv('<rect x="9" y="2.500" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500"/>'),cam:sv('<path d="M4 7.500h3.500L9.300 5h5.400l1.800 2.500H20a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 20 19.500H4A1.500 1.500 0 0 1 2.500 18V9A1.500 1.500 0 0 1 4 7.500z"/><circle cx="12" cy="13" r="3.500"/>'),doc:sv('<path d="M14 2.500H6.500a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.500V8h5.500M12 11.500v6M9 14.500h6"/>'),ai:sv('<path d="M11 4l1.900 5.100L18 11l-5.100 1.900L11 18l-1.900-5.100L4 11l5.100-1.900z"/><path d="M18.500 3v4M16.500 5h4M18.500 17v4M16.500 19h4"/>'),del:sv('<path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>')};
let box=null,step='',text='',photo='',lines=[],ask=[],left=null,who='',msg='',rec=null,run=0,base=null;
const el=s=>box&&box.querySelector(s),sym=()=>S.profile.symbol||'$',val=l=>(+l.qty||0)*(+l.price||0);
function stop(){if(rec){const r=rec;rec=null;r.onresult=r.onend=null;try{r.abort();}catch(e){}}}
function close(){stop();run++;if(box){box.remove();box=null;document.body.classList.remove('ai-on');}}
function show(s){
  step=s;if(!box){box=document.createElement('div');box.id='aiq';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.appendChild(box);document.body.classList.add('ai-on');
    box.addEventListener('click',e=>{if(e.target===box&&step==='pick')return close();const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b.dataset.v);});box.addEventListener('keydown',e=>{if(e.key==='Escape')act('back');});}
  box.className=s==='pick'?'pick':'';
  const top=`<div class="aq-t"><button type="button" class="aq-i" data-a="back" aria-label="${esc(L(s==='write'?'x':'b'))}">${s==='write'?I.x:I.back}</button></div>`,err=msg?`<p class="aq-m" role="alert">${esc(msg)}</p>`:'';
  if(s==='pick'){const r=(a,i,h,p)=>`<button type="button" class="aq-r" data-a="${a}">${i}<span><b>${esc(h)}</b><small>${esc(p)}</small></span></button>`;
    box.innerHTML=`<div class="aq-s"><h2>${esc(L('h'))}</h2>${r('empty',I.doc,L('e'),L('ep'))}${r('ai',I.ai,L('a'),L('ap'))}</div>`;}
  else if(s==='write'){
    const ex=trLines().slice(0,5),mic=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
    box.innerHTML=`<div class="aq-c">${top}<h2>${esc(L('t'))}</h2><p>${esc(L('tp'))}</p>${err}
<div class="aq-w"><textarea id="aq-x" rows="4" maxlength="1500" aria-label="${esc(L('t'))}" placeholder="${esc(L('ph'))}">${esc(text)}</textarea>${mic?`<button type="button" class="aq-mic${rec?' on':''}" data-a="mic" aria-label="${esc(L(rec?'stop':'say'))}">${I.mic}</button>`:''}</div>
${photo?`<div class="aq-p"><img src="data:image/jpeg;base64,${photo}" alt=""><button type="button" class="aq-i" data-a="nophoto" aria-label="${esc(L('ph_del'))}">${I.x}</button></div>`:`<button type="button" class="aq-cam" data-a="photo">${I.cam}<span>${esc(L('ph_add'))}</span></button>`}<input type="file" accept="image/*" id="aq-f" hidden>
${ex.length?`<h3>${esc(L('ex'))}</h3><div class="aq-e">${ex.map(x=>`<button type="button" data-a="ex" data-v="${esc(x.name)}">${esc(x.name)}</button>`).join('')}</div>`:''}
<div class="aq-g"></div><button type="button" class="aq-b" data-a="go">${I.ai}<span>${esc(L('go'))}</span></button><small class="aq-n">${esc(L('priv'))}</small></div>`;
    el('#aq-f').addEventListener('change',e=>{const f=e.target.files[0];if(f)take(f);});el('#aq-x').addEventListener('input',e=>{text=e.target.value;});}
  else if(s==='wait')box.innerHTML=`<div class="aq-c mid">${top}<div class="aq-d">${photo?`<img src="data:image/jpeg;base64,${photo}" alt="">`:'<i></i><i></i><i></i><i></i>'}</div><h2 role="status">${esc(L('w'))}</h2><p>${esc(L('w2'))}</p></div>`;
  else{
    const row=(l,i)=>`<div class="aq-l"><div class="aq-l1"><input data-f="name" data-i="${i}" value="${esc(l.name)}" maxlength="120" aria-label="${esc(L('t'))}"><button type="button" class="aq-i" data-a="del" data-v="${i}" aria-label="${esc(L('del'))}">${I.del}</button></div>
<div class="aq-l2"><label${l.from==='measure'?' class="ms"':''}><small>${esc(L(l.from==='measure'?'m':'q'))}</small><input class="ltr-in" inputmode="decimal" data-f="qty" data-i="${i}" value="${esc(numShow(l.qty,'qty'))}"></label><label><small>${esc(L('u'))}</small><input data-f="unit" data-i="${i}" value="${esc(l.unit)}" maxlength="20"></label><label class="pr${l.price>0?'':' no'}"><small>${esc(L('p'))} <bdi>${esc(sym())}</bdi></small><input class="ltr-in" inputmode="decimal" data-f="price" data-i="${i}" value="${l.price>0?esc(numShow(l.price,'price')):''}" placeholder="0"></label></div>${l.from==='seen'?`<em>${esc(L('s'))}</em>`:''}</div>`;
    box.innerHTML=`<div class="aq-c">${top}<h2>${esc(L('r'))}</h2><p>${esc(L('rp'))}</p>${lines.map(row).join('')}${ask.length?`<div class="aq-q"><b>${esc(L('ask'))}</b>${ask.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}<div class="aq-g"></div>
<div class="aq-f"><div class="aq-o"><span>${esc(L('tot'))}</span><strong id="aq-tot"></strong><small id="aq-miss"></small></div><button type="button" class="aq-b" data-a="open"><span>${esc(L('open'))}</span></button>${left==null?'':`<small class="aq-n">${esc(L('left')(left))}</small>`}</div></div>`;
    box.querySelectorAll('[data-f]').forEach(e=>e.addEventListener('input',()=>{const l=lines[+e.dataset.i],k=e.dataset.f;if(k==='name'||k==='unit')l[k]=e.value;else l[k]=Math.max(0,numIn(e.value,k)||0);if(k==='qty'&&l.from==='measure'){l.from='said';const b=e.closest('label');b.className='';b.firstElementChild.textContent=L('q');}if(k==='price')e.closest('label').classList.toggle('no',!(l.price>0));sum();}));sum();}
  box.scrollTop=0;
}
function sum(){const n=lines.filter(l=>!(l.price>0)).length,m=el('#aq-miss');el('#aq-tot').innerHTML=`<bdi>${esc(sym())}</bdi> ${fmt(lines.reduce((s,l)=>s+val(l),0))}`;m.textContent=n?L('miss')(n):'';}
// the photo is drawn again at 1200 pixels: lighter, and without the place and the date hidden in the file
function take(f){
  const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,1200/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);
    let q=.82,d='';do{d=c.toDataURL('image/jpeg',q).split(',')[1];q-=.14;}while(d.length>1.2e6&&q>.3);photo=d;msg='';if(box)show('write');};
  i.onerror=()=>{URL.revokeObjectURL(u);msg=L('ai_photo');if(box)show('write');};i.src=u;
}
function mic(){
  if(rec){rec.stop();return;}const R=window.SpeechRecognition||window.webkitSpeechRecognition,r=rec=new R(),was=text?text.trim()+' ':'';let got='';msg='';
  r.lang={ar:'ar-'+(S.profile.country||'MA'),fr:'fr-FR',en:'en-US'}[S.lang];r.interimResults=true;r.continuous=false;
  r.onresult=e=>{got=[...e.results].map(x=>x[0].transcript).join(' ').trim();text=was+got;const x=el('#aq-x');if(x)x.value=text;};
  r.onend=()=>{if(rec!==r)return;rec=null;if(!got)msg=L('mic');show('write');};try{r.start();}catch(e){rec=null;msg=L('mic');}show('write');
}
// my own price for this line: the same name first, then a name that holds it or is held in it
function mineFor(cat,name){
  const k=nameKey(name),all=[...cat.values()].filter(e=>e.price>0);if(!k)return null;
  return all.find(e=>e.k===k)||findItems(all,name)[0]||all.filter(e=>{const w=e.k.split(' ');return w.length>1&&w.every(x=>(' '+k+' ').includes(' '+x+' '));}).sort((a,b)=>b.k.length-a.k.length)[0]||null;
}
async function go(){
  stop();text=(el('#aq-x')||{value:text}).value.trim();msg='';if(!text&&!photo){msg=L('ai_empty');return show('write');}
  if(!navigator.onLine){msg=L('net');return show('write');}
  const my=++run;show('wait');let r,d;
  try{const s=(await SB.auth.getSession()).data.session;if(!s)throw 0;const x=trOf(S.profile.trade);
    r=await fetch(CLOUD.url+'/functions/v1/ai-quote',{method:'POST',headers:{apikey:CLOUD.key,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},body:JSON.stringify({text,photo,lang:S.lang,trade:x?x[3][2]:S.profile.trade||''}),signal:AbortSignal.timeout?AbortSignal.timeout(120000):undefined});d=await r.json();}
  catch(e){if(my!==run)return;msg=L(navigator.onLine?'ai_none':'net');return show('write');}
  if(my!==run)return;if(!r.ok||!Array.isArray(d.lines)){msg=TX[S.lang][d.code]||L('ai_none');return show('write');}
  const cat=catalog('quote',S.profile.currency,''),i={ar:0,fr:1,en:2}[S.lang];
  lines=d.lines.map(l=>{const e=l.price>0?null:mineFor(cat,l.name);return{name:l.name,qty:l.qty,unit:e&&e.unit||(UN[l.unit]||['','',''])[i],from:l.from,price:l.price>0?l.price:e?e.price:0,tax:e?e.tax:null};});
  who=d.client||'';ask=d.ask||[];left=d.left==null?null:d.left;show('done');
}
function open(){
  const L2=lines.filter(l=>l.name.trim());if(!L2.length){close();return base('quote');}
  const c=who&&clientList().find(x=>x.name.toLowerCase()===who.toLowerCase());window.aiFill=true;try{base('quote',c||{name:who});}finally{window.aiFill=false;}
  const d=S.currentDoc;if(S.page!=='editor'||!d)return close();
  d.items=L2.map(l=>({desc:l.name.trim(),qty:l.qty||1,unit:l.unit.trim(),price:l.price||0,tax:S.profile.noTax?0:l.tax==null?defTax():l.tax}));
  text='';photo='';close();draftKeep();renderPage('editor');
}
function act(a,v){
  if(a==='empty'){close();base('quote');}
  else if(a==='ai'){msg='';show('write');}
  else if(a==='photo')el('#aq-f').click();
  else if(a==='nophoto'){photo='';show('write');}
  else if(a==='ex'){text=(text.trim()?text.trim().replace(/[,،]$/,'')+(S.lang==='ar'?'، ':', '):'')+v;show('write');const x=el('#aq-x');x.focus();x.setSelectionRange(text.length,text.length);}
  else if(a==='mic')mic();
  else if(a==='go')go();
  else if(a==='del'){lines.splice(+v,1);if(lines.length)show('done');else show('write');}
  else if(a==='open')open();
  else if(a==='back'){if(step==='write'||step==='pick')close();else{run++;show('write');}}
}
const nd=window.newDoc;base=function(){return nd.apply(window,arguments);};
window.newDoc=function(type,c){if(type==='quote'&&!c&&!window.aiFill&&may()){msg='';return show('pick');}return nd.apply(this,arguments);};
window.aiOpen=()=>{if(may())show('write');};
const st=document.createElement('style');st.textContent=`
#aiq{position:fixed;inset:0;z-index:380;background:#fff;color:var(--navy);overflow:auto;font-family:inherit;-webkit-overflow-scrolling:touch}#aiq button,#aiq input,#aiq textarea{font:inherit;color:inherit}#aiq button{cursor:pointer;border:0;background:none}#aiq :focus-visible{outline:2px solid var(--blue);outline-offset:2px}#aiq svg{width:24px;height:24px;flex:none}
#aiq.pick{background:rgba(15,23,42,.45);display:grid;place-items:center;padding:16px}.aq-s{background:#fff;border-radius:22px;padding:22px 18px 14px;width:100%;max-width:440px}#aiq h2{font-size:24px;font-weight:700;line-height:1.35;margin:0 0 4px}.aq-s h2{font-size:20px!important;padding:0 6px 8px}
#aiq .aq-r{width:100%;display:flex;align-items:center;gap:16px;min-height:76px;padding:10px 6px;border-top:1px solid #eef2f7;text-align:start}.aq-r>svg{color:var(--blue);width:28px!important;height:28px!important}.aq-r span{flex:1}.aq-r b{display:block;font-size:17px;font-weight:600}.aq-r small{color:var(--gray-500);font-size:14px;line-height:1.5}
.aq-c{width:100%;max-width:560px;min-height:100dvh;margin:0 auto;padding:calc(8px + env(safe-area-inset-top)) 20px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;box-sizing:border-box}.aq-c p{font-size:15px;color:var(--gray-500);margin:0 0 16px;line-height:1.6}.aq-t{margin:0 -10px 8px}#aiq .aq-i{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:var(--ink2);flex:none}#aiq .aq-i:hover{background:var(--gray-100)}[dir=rtl] #aiq .aq-t [data-a=back] svg{transform:scaleX(-1)}
#aiq .aq-m{color:#b42318;background:#fef3f2;border-radius:12px;padding:12px 14px;font-weight:500}.aq-w{position:relative}.aq-w textarea{width:100%;box-sizing:border-box;border:1px solid var(--gray-300);border-radius:16px;padding:14px 16px 62px;font-size:17px!important;line-height:1.6!important;resize:none;min-height:170px;background:#fff;text-align:start}.aq-w textarea:focus{outline:0!important;border-color:var(--blue);box-shadow:0 0 0 3px #2563eb22}#aiq .aq-mic{position:absolute;inset-inline-end:12px;bottom:16px;width:48px;height:48px;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-items:center}#aiq .aq-mic.on{background:#dc2626}
#aiq .aq-cam{display:flex;align-items:center;gap:14px;width:100%;min-height:58px;margin-top:12px;padding:0 16px;border:1px solid var(--line);border-radius:14px;font-size:16px;font-weight:500;text-align:start}.aq-cam svg{color:var(--blue)}.aq-p{position:relative;margin-top:12px;border-radius:16px;overflow:hidden;background:#eef2f7}.aq-p img{display:block;width:100%;height:190px;object-fit:cover}#aiq .aq-p .aq-i{position:absolute;top:10px;inset-inline-end:10px;background:#fff}
#aiq h3{font-size:14px;font-weight:600;color:var(--gray-500);margin:20px 0 8px}.aq-e{display:flex;flex-wrap:wrap;gap:8px}#aiq .aq-e button{min-height:44px;padding:0 16px;border-radius:99px;background:#f1f5fb;font-size:15px;font-weight:500}.aq-g{flex:1;min-height:20px}#aiq .aq-b{width:100%;min-height:54px;border-radius:14px;background:linear-gradient(90deg,#2b74f0,#2458e6);color:#fff;font-size:17px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:10px}#aiq .aq-b:hover{background:linear-gradient(90deg,#2467de,#1f4dcd)}.aq-n{display:block;font-size:12.500px;line-height:1.6;color:var(--gray-500);margin-top:10px;text-align:center}
.aq-c.mid{text-align:center}.aq-c.mid .aq-t{text-align:start}.aq-d{width:210px;aspect-ratio:.8;margin:9vh auto 30px;border-radius:18px;background:#fff;box-shadow:0 24px 50px -24px #1e3a8a66,0 0 0 1px var(--line);padding:24px;display:flex;flex-direction:column;gap:16px;position:relative;overflow:hidden}.aq-d i{height:14px;border-radius:9px;background:#e8edf4}.aq-d i:nth-child(1){width:50%;background:var(--blue)}.aq-d i:nth-child(3){width:80%}.aq-d img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.aq-d::after{content:"";position:absolute;inset-inline:0;height:3px;top:0;background:var(--blue);box-shadow:0 0 22px 7px #2563eb66}@media(prefers-reduced-motion:no-preference){.aq-d::after{animation:aqs 1.800s ease-in-out infinite alternate}}@keyframes aqs{to{top:calc(100% - 3px)}}
.aq-l{border:1px solid var(--line);border-radius:16px;padding:8px 14px 14px;margin-bottom:12px}.aq-l1{display:flex;align-items:center;gap:6px}.aq-l1 input{flex:1;min-width:0;border:0;background:none;font-size:16px!important;font-weight:600!important;min-height:44px;padding:0}.aq-l1 .aq-i{color:var(--gray-400)!important;margin-inline-end:-10px}.aq-l1 svg{width:19px!important;height:19px!important}.aq-l2{display:grid;grid-template-columns:1fr 1fr 1.500fr;gap:10px}.aq-l2 small{display:block;font-size:13px;color:var(--gray-500);margin-bottom:4px;white-space:nowrap}.aq-l2 input{width:100%;box-sizing:border-box;height:46px;border:1px solid var(--gray-300);border-radius:11px;padding:0 12px;font-size:16px!important}.aq-l2 .ms small{color:#b45309;font-weight:600}.aq-l2 .ms input,.aq-l2 .no input{border-color:#f0b35a;background:#fffaf0}.aq-l em{display:block;font-style:normal;font-size:13px;color:var(--gray-500);margin-top:8px}
.aq-q{background:#f4f7fc;border-radius:14px;padding:14px 16px;font-size:15px;line-height:1.6}.aq-q b{display:block;font-weight:600;margin-bottom:4px}.aq-q span{display:block;color:var(--ink2)}.aq-f{position:sticky;bottom:0;background:#fff;padding:14px 0 4px;margin-bottom:-14px}.aq-o{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;margin-bottom:12px}.aq-o span{font-size:15px;color:var(--gray-500)}.aq-o strong{font-size:24px;font-weight:700}.aq-o bdi{font-size:15px;font-weight:600}.aq-o small{margin-inline-start:auto;color:#b45309;font-size:14px;font-weight:600}
@media(max-width:600px){#aiq.pick{place-items:end center;padding:0}.aq-s{border-radius:22px 22px 0 0;padding-bottom:calc(20px + env(safe-area-inset-bottom))}}`;
document.head.appendChild(st);
})();
