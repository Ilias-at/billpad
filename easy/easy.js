// The easy way to make a quote or an invoice: say it in one sentence, or answer one question per screen.
// It writes into the same document as the full page (S.currentDoc), so limits, saving, tax and WhatsApp stay the ones of the app.
(()=>{
const TX={
ar:{say:'قل ماذا تريد',sayp:'قل الاسم والعمل والثمن',ex:'عرض سعر لكريم، صباغة الصالون، 5000 درهم',ex2:'عرض سعر لكريم، صباغة الصالون، 5000',tap:'اضغط وتكلم',hearing:'أسمعك الآن',stop:'انتهيت',write:'أكتب بيدي',priv:'متصفحك يحول الصوت إلى كتابة. Billpad لا يحفظ صوتك.',lg:'لغة كلامك',
who:'لمن؟',whop:'اسم الشخص أو الشركة',what:'ما العمل؟',whatp:'مثال: صباغة الصالون',price:'كم الثمن؟',qty:'العدد',tax:'هل تزيد الضريبة؟',taxp:'نسألك مرة واحدة فقط. يمكنك تغييرها دائماً.',no:'لا',yes:'نعم',pays:'سيدفع',
next:'التالي',skip:'بدون اسم',back:'رجوع',x:'إغلاق',end:'هل هذا صحيح؟',more:'أضف عملاً آخر',total:'المجموع',hear:'اسمع',send:'أرسل في WhatsApp',keep:'احفظ',full:'كل التفاصيل',fullp:'افتح الصفحة الكاملة',notax:'بدون ضريبة',wtax:'مع الضريبة',del:'احذف',saved:'تم الحفظ',
none:'لم أسمع شيئاً. حاول مرة أخرى أو اكتب.',mic:'الميكروفون مغلق. اسمح به في المتصفح، أو اكتب بيدك.',nomic:'الكلام لا يعمل في هذا المتصفح. اكتب بيدك، أو افتح Billpad في Chrome أو Safari.',net:'لا يوجد اتصال. اكتب بيدك.',nowhat:'اكتب العمل أولاً',noprice:'اكتب الثمن أولاً',
million:'حسبت المليون بالسنتيم. تأكد من الثمن.',ryal:'حولت الريال إلى الدرهم. تأكد من الثمن.',cur:'ذكرت عملة أخرى. حسابك بعملة',easy:'الطريقة السهلة',read:(d,s,l,tot)=>`${t(d.type)}${d.clientName?' إلى '+d.clientName:''}. ${l}. المجموع ${tot}`},
fr:{say:'Dites ce que vous voulez',sayp:'Dites le nom, le travail et le prix',ex:'Devis pour Karim, peinture du salon, 5000 dirhams',ex2:'Devis pour Karim, peinture du salon, 5000',tap:'Appuyez et parlez',hearing:'Je vous écoute',stop:'Terminé',write:'Écrire à la main',priv:'Votre navigateur transforme la voix en texte. Billpad ne garde pas votre voix.',lg:'Langue parlée',
who:'Pour qui ?',whop:'Nom de la personne ou de la société',what:'Quel travail ?',whatp:'Exemple : peinture du salon',price:'Quel prix ?',qty:'Quantité',tax:'Ajouter la TVA ?',taxp:'Question posée une seule fois. Vous pouvez toujours changer.',no:'Non',yes:'Oui',pays:'À payer',
next:'Suivant',skip:'Sans nom',back:'Retour',x:'Fermer',end:'C’est correct ?',more:'Ajouter un autre travail',total:'Total',hear:'Écouter',send:'Envoyer sur WhatsApp',keep:'Enregistrer',full:'Tous les détails',fullp:'Ouvrir la page complète',notax:'Sans TVA',wtax:'Avec TVA',del:'Supprimer',saved:'Enregistré',
none:'Je n’ai rien entendu. Réessayez ou écrivez.',mic:'Le micro est bloqué. Autorisez-le dans le navigateur, ou écrivez.',nomic:'La voix ne marche pas dans ce navigateur. Écrivez, ou ouvrez Billpad dans Chrome ou Safari.',net:'Pas de connexion. Écrivez.',nowhat:'Écrivez d’abord le travail',noprice:'Écrivez d’abord le prix',
million:'« Million » compté en centimes. Vérifiez le prix.',ryal:'Ryals convertis en dirhams. Vérifiez le prix.',cur:'Vous avez dit une autre monnaie. Votre compte est en',easy:'Mode facile',read:(d,s,l,tot)=>`${t(d.type)}${d.clientName?' pour '+d.clientName:''}. ${l}. Total ${tot}`},
en:{say:'Say what you want',sayp:'Say the name, the work and the price',ex:'Quote for Karim, living room painting, 5000 dirhams',ex2:'Quote for Karim, living room painting, 5000',tap:'Tap and speak',hearing:'I am listening',stop:'Done',write:'Write it instead',priv:'Your browser turns your voice into text. Billpad does not keep your voice.',lg:'Language you speak',
who:'Who is it for?',whop:'Name of the person or company',what:'What is the work?',whatp:'Example: living room painting',price:'What is the price?',qty:'Quantity',tax:'Add tax?',taxp:'We ask only once. You can always change it.',no:'No',yes:'Yes',pays:'To pay',
next:'Next',skip:'No name',back:'Back',x:'Close',end:'Is this right?',more:'Add another job',total:'Total',hear:'Listen',send:'Send on WhatsApp',keep:'Save',full:'All details',fullp:'Open the full page',notax:'No tax',wtax:'With tax',del:'Delete',saved:'Saved',
none:'I heard nothing. Try again or write.',mic:'The microphone is blocked. Allow it in the browser, or write.',nomic:'Voice does not work in this browser. Write, or open Billpad in Chrome or Safari.',net:'No connection. Write instead.',nowhat:'Write the work first',noprice:'Write the price first',
million:'“Million” counted in centimes. Check the price.',ryal:'Ryals turned into dirhams. Check the price.',cur:'You said another currency. Your account is in',easy:'Easy mode',read:(d,s,l,tot)=>`${t(d.type)}${d.clientName?' for '+d.clientName:''}. ${l}. Total ${tot}`}};
const L=k=>(TX[S.lang]||TX.en)[k],$=s=>box&&box.querySelector(s);
const sv=(p,w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={mic:sv('<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/>'),who:sv('<circle cx="12" cy="8" r="4.2"/><path d="M4 21c.6-4.4 3.8-6.6 8-6.6s7.400 2.200 8 6.600"/>'),what:sv('<path d="M14.700 6.300a4.500 4.500 0 0 1 5.700-2.900l-2.900 2.900.4 2.300 2.300.4 2.800-2.800a4.500 4.500 0 0 1-6 5.600L8.200 20.600a2.400 2.400 0 0 1-3.400-3.400l8.900-8.800a4.500 4.500 0 0 1 1-2.100z" transform="translate(-1 -.5)"/>'),price:sv('<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.800"/><path d="M6 12h.01M18 12h.01"/>'),tax:sv('<path d="M19 5 5 19"/><circle cx="7.500" cy="7.500" r="2.500"/><circle cx="16.500" cy="16.500" r="2.500"/>'),ear:sv('<path d="M11 5 6 9H2.500v6H6l5 4z"/><path d="M15.500 8.500a5 5 0 0 1 0 7M18.800 5.500a9.500 9.500 0 0 1 0 13"/>'),pen:sv('<path d="M12 20h9"/><path d="M16.500 3.500a2.100 2.100 0 0 1 3 3L7 19l-4 1 1-4z"/>'),plus:sv('<path d="M12 5v14M5 12h14"/>',2.6),ok:sv('<path d="m4 12.500 5.500 5.500L20 6.500"/>',3),x:sv('<path d="M18 6 6 18M6 6l12 12"/>',2.4),back:sv('<path d="M19 12H5M12 19l-7-7 7-7"/>',2.4),stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor"/></svg>',list:sv('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),del:sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,PREF='billpad_easy',SPK='billpad_say';
const get=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},put=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
// First only for the owner of Billpad, who tries the voice on a real phone. Put true here to open it to everybody.
const ALL=!!window.easyAll||false,mayEasy=()=>get(PREF)!=='0'&&(ALL||get(PREF)==='1'||!!(cloudOn()&&(owner()||{}).admin));
let box=null,step='',n=0,fix=false,note='',rec=null,skip=false,msg='',live='',
// an iPhone opens speech only inside Safari: from the home screen it stays silent, so writing comes first there
dead=navigator.standalone===true;
const D=()=>S.currentDoc,it=()=>D().items[n],num=v=>numIn(v,'price'),money=v=>`<bdi><small>${esc(D().symbol||'')}</small> ${fmt(v)}</bdi>`;
const mine=d=>d&&(d.type==='quote'||d.type==='invoice');
// ── voice in: the phone turns speech into text, nothing is recorded or sent by Billpad ──
const AR={MA:1,DZ:1,TN:1,EG:1,SA:1,AE:1,QA:1,KW:1,BH:1,OM:1,JO:1,IQ:1,LB:1};
const spk=()=>get(SPK)||S.lang,code=l=>l==='ar'?'ar-'+(AR[S.profile.country]?S.profile.country:'MA'):l==='fr'?'fr-FR':'en-US';
function hush(){if(window.speechSynthesis)speechSynthesis.cancel();}
function mute(){if(rec){const r=rec;rec=null;r.onresult=r.onend=r.onerror=null;try{r.abort();}catch(e){}}}
function listen(done){
  hush();msg='';if(rec){rec.stop();return;}
  let txt='',err='';live='';const r=rec=new SR();r.lang=code(spk());r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  r.onresult=e=>{txt=[...e.results].map(x=>x[0].transcript).join(' ').trim();live=txt;const o=$('.ez-live');if(o)o.textContent=txt;};
  r.onerror=e=>{err=e.error;};
  r.onend=()=>{if(rec!==r)return;rec=null;
    if(err==='not-allowed'||err==='audio-capture')msg=L('mic');
    else if(['service-not-allowed','language-not-supported'].includes(err)){msg=L('nomic');dead=true;}
    else if(err==='network')msg=L('net');else if(!txt)msg=L('none');
    if(!txt){if(step==='say'&&dead)step=start='who';return draw();}
    done(txt);};
  // no answer at all from the device: never leave the person in front of a red button
  let up=false;r.onstart=()=>{up=true;};setTimeout(()=>{if(rec===r&&!up){mute();dead=true;msg=L('nomic');if(step==='say')step=start='who';draw();}},6000);
  setTimeout(()=>{if(rec===r)r.stop();},30000);
  try{r.start();}catch(e){rec=null;dead=true;msg=L('nomic');if(step==='say')step=start='who';}
  draw();
}
const canHear=()=>!!SR&&!dead;
// ── voice out: only when the device has a voice for this language ──
const voice=()=>window.speechSynthesis?speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(S.lang)):null;
function speak(s){hush();const v=voice();if(!v)return;const u=new SpeechSynthesisUtterance(s);u.voice=v;u.lang=v.lang;u.rate=.92;speechSynthesis.speak(u);}
function aloud(){
  const d=D(),c=s=>s+' '+(d.symbol||''),pl=x=>String(Math.round(x*100)/100);
  if(step==='end')return TX[S.lang].read(d,0,d.items.map(i=>`${i.qty!==1?pl(i.qty)+' ':''}${i.desc}, ${c(pl((i.qty||0)*(i.price||0)))}`).join('. '),c(pl(calcTotal(d))));
  return step==='say'?`${L('say')}. ${L('sayp')}`:L(step);
}
// ── from one sentence to the document ──
function people(){return clientList().map(c=>c.name);}
function noteOf(h){return h.ask==='cur'?`${L('cur')} ${D().symbol||D().currency}.`:h.ask?L(h.ask):'';}
function setWho(v){const d=D();v=v.trim();if(v===d.clientName)return;edf('clientName',v);const c=clientList().find(x=>x.name.toLowerCase()===v.toLowerCase());if(c){d.clientPhone=c.phone||'';d.clientEmail=c.email||'';d.clientAddress=c.address||'';d.clientIce=c.ice||'';}}
function took(txt){
  const h=HEAR.hear(txt,{cur:D().currency,people:people()}),d=D();note=noteOf(h);
  if(h.who)setWho(h.who);
  if(h.items.length)d.items=h.items.map(x=>({desc:x.desc,qty:x.qty,unit:x.unit,price:x.price,tax:defTax()}));
  n=0;go();
}
function part(txt){
  const h=HEAR.hear(txt,{cur:D().currency,people:people(),name:step==='who'}),x=h.items[0];
  if(step==='who')setWho(h.who||txt);
  else if(step==='what'){const p=x&&x.desc&&x.price;it().desc=p?x.desc:txt;if(p&&!it().price){it().price=x.price;it().qty=x.qty;it().unit=x.unit;note=noteOf(h);}}
  else{const v=x&&x.price;if(!v){msg=L('none');return draw();}it().price=v;if(!it().desc&&x.desc)it().desc=x.desc;note=noteOf(h);}
  ok();
}
// ── which question is next: only what is still missing ──
function go(){
  const d=D(),m=d.items.findIndex(x=>!String(x.desc||'').trim()),p=d.items.findIndex(x=>!(+x.price>0));fix=false;
  if(!(d.clientName||'').trim()&&!skip)step='who';
  else if(m>=0){step='what';n=m;}
  else if(p>=0){step='price';n=p;}
  else if(stdTax()>0&&!S.profile.ezTax)step='tax';
  else step='end';
  draw();
}
function ok(){draftKeep();if(fix){fix=false;const x=it();step=step==='what'&&!(+x.price>0)?'price':'end';if(step==='price')fix=true;return draw();}go();}
function pull(){
  const f=$('.ez-in');if(!f)return true;const v=f.value.trim();
  if(step==='who'){if(!v)return skip;setWho(v);return true;}
  if(step==='what'){if(!v){bad(L('nowhat'));return false;}it().desc=v;return true;}
  const p=num(v);if(!(p>0)){bad(L('noprice'));return false;}it().price=p;return true;
}
function bad(s){msg=s;const e=$('.ez-msg');if(e){e.textContent=s;e.hidden=false;}const f=$('.ez-in');if(f)f.focus();}
// what was used before, one tap away
function chips(){
  if(step==='who')return people().slice(0,6);
  if(step!=='what')return[];
  const have=new Set(D().items.map(x=>nameKey(x.desc)));
  return[...catalog(D().type,D().currency,D().id).values()].filter(e=>e.name&&!have.has(e.k)).sort((a,b)=>b.n-a.n).slice(0,6).map(e=>e.name);
}
const taxOn=()=>D().items.some(x=>+x.tax>0);
function sumWith(on){const d=D();return calcTotal(Object.assign({},d,{items:d.items.map(x=>Object.assign({},x,{tax:on?stdTax():0}))}));}
function setTax(on){if(on)delete S.profile.noTax;else S.profile.noTax='1';S.profile.ezTax='1';D().items.forEach(x=>{x.tax=on?stdTax():0;});save();draftKeep();}
const ORDER=['who','what','price'];
function draw(){
  if(!box)return;const d=D(),q=step,on=!!rec,v=voice();let b='';
  const talk=(big)=>canHear()?`<button type="button" class="ez-mic${big?' big':''}${on?' on':''}" data-e="${big?'talk':'ask'}" aria-label="${esc(L(on?'stop':'tap'))}">${on?I.stop:I.mic}</button>`:'';
  if(q==='say')b=`<div class="ez-c"><h2>${esc(L(on?'hearing':'say'))}</h2><p class="ez-sub">${esc(L('sayp'))}</p>${talk(1)}<b class="ez-tap">${esc(L(on?'stop':'tap'))}</b><p class="ez-live" aria-live="polite">${esc(live)}</p>${on?'':`<div class="ez-ex">${esc(L(d.currency==='MAD'?'ex':'ex2'))}</div><div class="ez-lg" role="group" aria-label="${esc(L('lg'))}">${[['ar','العربية'],['fr','Français'],['en','English']].map(([k,x])=>`<button type="button" data-e="lg" data-v="${k}" aria-pressed="${spk()===k}">${x}</button>`).join('')}</div>`}</div><div class="ez-f">${on?'':`<button type="button" class="ez-b ghost" data-e="write">${I.pen}<span>${esc(L('write'))}</span></button><p class="ez-priv">${esc(L('priv'))}</p>`}</div>`;
  else if(ORDER.includes(q)){
    const val=q==='who'?d.clientName||'':q==='what'?it().desc||'':+it().price>0?numShow(it().price,'price'):'',c=on?[]:chips(),k=it();
    b=`<div class="ez-c"><div class="ez-ic">${I[q]}</div><h2>${esc(L(q))}</h2>${q==='price'&&k.desc?`<p class="ez-sub">${esc(k.desc)}</p>`:''}
<div class="ez-line"><input class="ez-in${q==='price'?' ltr-in num':''}" ${q==='price'?'inputmode="decimal"':`maxlength="300"`} autocomplete="off" enterkeyhint="next" aria-label="${esc(L(q))}" placeholder="${esc(q==='who'?L('whop'):q==='what'?L('whatp'):'0')}" value="${esc(val)}">${q==='price'?`<b class="ez-cur">${esc(d.symbol||'')}</b>`:''}${talk()}</div><p class="ez-live" aria-live="polite">${on?esc(live||L('hearing')):''}</p>
${q==='price'?`<div class="ez-q"><span>${esc(L('qty'))}</span><button type="button" data-e="less" aria-label="-">−</button><b>${esc(numShow(k.qty,'qty'))}${k.unit?' '+esc(k.unit):''}</b><button type="button" data-e="moreq" aria-label="+">+</button></div>`:''}
${c.length?`<div class="ez-chips">${c.map(x=>`<button type="button" data-e="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}</div>
<div class="ez-f"><button type="button" class="ez-b" data-e="next">${I.ok}<span>${esc(L('next'))}</span></button>${q==='who'&&!fix?`<button type="button" class="ez-t" data-e="skip">${esc(L('skip'))}</button>`:''}</div>`;
  }else if(q==='tax'){
    const card=(x,s)=>`<button type="button" class="ez-pick" data-e="tax" data-v="${x}"><b>${s}</b><span>${esc(L('pays'))}</span><strong>${money(sumWith(!!x))}</strong></button>`;
    b=`<div class="ez-c"><div class="ez-ic">${I.tax}</div><h2>${esc(L('tax'))}</h2><div class="ez-two">${card(0,esc(L('no')))}${card(1,`${esc(L('yes'))} <bdi>${stdTax()}%</bdi>`)}</div><p class="ez-sub">${esc(L('taxp'))}</p></div>`;
  }else{
    const tx=calcTotal(d)-sumWith(false);
    b=`<div class="ez-c end"><h2>${esc(L('end'))}</h2>${note?`<p class="ez-note">${esc(note)}</p>`:''}<div class="ez-doc"><button type="button" class="ez-r" data-e="fix" data-v="who">${I.who}<span>${esc(d.clientName||L('skip'))}</span>${I.pen}</button>
${d.items.map((x,i)=>`<div class="ez-it"><button type="button" class="ez-r" data-e="fix" data-v="what" data-n="${i}">${I.what}<span>${esc(x.desc)}</span>${I.pen}</button><div class="ez-rw"><button type="button" class="ez-r m" data-e="fix" data-v="price" data-n="${i}">${I.price}<span>${x.qty!==1?`<small><bdi>${esc(numShow(x.qty,'qty'))}${x.unit?' '+esc(x.unit):''} × ${fmt(x.price)}</bdi></small> `:''}${money((x.qty||0)*(x.price||0))}</span>${I.pen}</button>${d.items.length>1?`<button type="button" class="ez-del" data-e="del" data-n="${i}" aria-label="${esc(L('del'))}">${I.del}</button>`:''}</div></div>`).join('')}
<button type="button" class="ez-add" data-e="add">${I.plus}<span>${esc(L('more'))}</span></button>${stdTax()>0?`<button type="button" class="ez-r tx" data-e="flip">${I.tax}<span>${esc(L(taxOn()?'wtax':'notax'))}${taxOn()?` <bdi>+${fmt(tx)}</bdi>`:''}</span><i class="ez-sw${taxOn()?' on':''}"></i></button>`:''}</div></div>
<div class="ez-f"><div class="ez-tot"><span>${esc(L('total'))}</span><strong>${money(calcTotal(d))}</strong></div><button type="button" class="ez-b wa" data-e="send">${waLogo(26)}<span>${esc(L('send'))}</span></button><div class="ez-fr">${v?`<button type="button" class="ez-t" data-e="read">${I.ear}<span>${esc(L('hear'))}</span></button>`:''}<button type="button" class="ez-t" data-e="keep">${I.ok}<span>${esc(L('keep'))}</span></button><button type="button" class="ez-t" data-e="full">${I.list}<span>${esc(L('full'))}</span></button></div></div>`;
  }
  const at=q==='end'?4:q==='say'?0:q==='tax'?3:ORDER.indexOf(q);
  box.innerHTML=`<div class="ez-top"><button type="button" class="ez-i" data-e="back" aria-label="${esc(L(first()?'x':'back'))}">${first()?I.x:I.back}</button><div class="ez-dots" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<at||q==='end'?'on':i===at&&q!=='say'?'at':''}"></i>`).join('')}</div>${v?`<button type="button" class="ez-i" data-e="read" aria-label="${esc(L('hear'))}">${I.ear}</button>`:`<span class="ez-i"></span>`}</div><p class="ez-msg" role="alert"${msg?'':' hidden'}>${esc(msg)}</p>${b}`;
  box.dataset.s=q;const f=$('.ez-in');if(f&&!on){f.focus();if(q!=='who'||f.value)try{f.select();}catch(e){}}
}
const first=()=>step==='say'||step===start&&!fix;
let start='say';
function open(){
  if(box)close();msg='';note='';live='';skip=false;n=0;fix=false;
  box=document.createElement('div');box.id='easy';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',L('easy'));
  document.body.appendChild(box);document.body.classList.add('ez-on');const o=document.getElementById('toast');if(o)o.classList.remove('show');
  box.addEventListener('click',tap);box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('ez-in')){e.preventDefault();act('next');}else if(e.key==='Escape')act('back');});
  // a person was already chosen: the voice screen is still first, with the name kept
  if(canHear()&&!hasWork(Object.assign({},D(),{clientName:''}))){step=start='say';draw();}else{go();start=step;draw();}
}
function close(){mute();hush();if(box){box.remove();box=null;}document.body.classList.remove('ez-on');}
function toFull(){close();if(S.page==='editor')renderPage('editor');}
function tap(e){const b=e.target.closest('[data-e]');if(b)act(b.dataset.e,b.dataset.v,+b.dataset.n);}
function act(a,v,i){
  const d=D();if(!d)return close();
  if(a!=='talk'&&a!=='ask'){mute();if(a!=='read')hush();msg='';}
  if(a==='talk')listen(took);
  else if(a==='ask'){const f=$('.ez-in');if(f&&f.value.trim()&&step!=='price'&&!rec)pull();listen(part);}
  else if(a==='lg'){put(SPK,v);draw();}
  else if(a==='write'){go();}
  else if(a==='next'){if(pull())ok();else if(step==='who')bad(L('whop'));}
  else if(a==='skip'){skip=true;go();}
  else if(a==='chip'){
    if(step==='who')setWho(v);else{const x=it(),e=catalog(d.type,d.currency,d.id).get(nameKey(v));x.desc=v;if(e){const w=e.by[nameKey(d.clientName)],p=w?w.price:e.price;if(p>0&&!(x.price>0)){x.price=p;note='';}if(e.unit)x.unit=e.unit;}}
    ok();}
  else if(a==='less'||a==='moreq'){const x=it(),f=$('.ez-in'),p=num(f.value);if(p>0)x.price=p;x.qty=Math.max(1,Math.round((+x.qty||1)+(a==='less'?-1:1)));draw();}
  else if(a==='tax'){setTax(v==='1');step='end';draw();}
  else if(a==='flip'){setTax(!taxOn());draw();}
  else if(a==='fix'){step=v;if(i>=0)n=i;fix=true;note='';draw();}
  else if(a==='add'){d.items.push({desc:'',qty:1,unit:'',price:0,tax:taxOn()?stdTax():defTax()});n=d.items.length-1;step='what';fix=true;note='';draw();}
  else if(a==='del'){d.items.splice(i,1);n=0;draftKeep();draw();}
  else if(a==='read')speak(aloud());
  else if(a==='send')sendWA();
  else if(a==='keep'){if(saveDoc()){close();navigate('dashboard');}}
  else if(a==='full')toFull();
  else if(a==='back'){
    if(fix){// a new line left empty goes away
      if(!String(it().desc||'').trim()&&d.items.length>1)d.items.splice(n,1);n=0;fix=false;step='end';return draw();}
    if(first()||step==='end'&&S.docs.some(x=>x.id===d.id))return leave();
    const o=start==='say'?['say',...ORDER]:ORDER,k=step==='tax'||step==='end'?o.length:o.indexOf(step);n=0;step=o[Math.max(0,k-1)];if(step==='who')skip=false;draw();}
}
function leave(){const d=D();if(!docDirty()){close();return navigate('dashboard');}
  navigate('dashboard');if(S.page!=='editor')close();}
// ── where it opens ──
const nd=window.newDoc;window.newDoc=function(type,c){
  const was=S.currentDoc,r=nd.apply(this,arguments),d=S.currentDoc;
  if(r!==false&&d&&d!==was&&S.page==='editor'&&mine(d)&&!S._ro&&!window.aiFill&&mayEasy())open();return r;
};
const nv=window.navigate;window.navigate=function(p){const r=nv.apply(this,arguments);if(S.page!=='editor'&&box)close();return r;};
// the button on the full page: back to the easy way for this document
window.easyCan=()=>ALL||get(PREF)==='1'||get(PREF)==='0'||mayEasy();window.easyOpen=()=>{put(PREF,'1');if(S.currentDoc&&!S._ro)open();};window.easyFull=()=>{put(PREF,'0');toFull();};window.easyName=()=>L('easy');window.easyIc=I.mic;
if(window.speechSynthesis&&speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',()=>{if(box&&!rec&&!$('[data-e=read]')&&!ORDER.includes(step))draw();});
addEventListener('pagehide',()=>{mute();hush();});
const st=document.createElement('style');st.textContent=`
#easy{position:fixed;inset:0;z-index:390;background:#fff;color:#0f172a;display:flex;flex-direction:column;overflow:auto;padding:0 20px calc(18px + env(safe-area-inset-bottom));font-family:inherit;-webkit-overflow-scrolling:touch}
#easy>*{width:100%;max-width:560px;margin-inline:auto;box-sizing:border-box}#easy button,#easy input{font:inherit;color:inherit}#easy button{cursor:pointer;border:0;background:none;-webkit-tap-highlight-color:transparent}#easy :focus-visible{outline:3px solid #f59e0b;outline-offset:3px}
#easy svg{width:26px;height:26px;flex:none;display:block}.ez-top{display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top)) 0 6px}#easy .ez-i{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:#334155;margin-inline:-8px}#easy button.ez-i{background:#f1f5f9;margin:0}[dir=rtl] #easy [data-e=back] svg{transform:scaleX(-1)}
#easy[data-s=say] .ez-c{gap:7px;padding:0 0 4px}#easy[data-s=say] .ez-sub{font-size:16px}#easy[data-s=say] .ez-sub{margin-top:-4px}.ez-dots{display:flex;gap:8px}.ez-dots i{width:34px;height:7px;border-radius:9px;background:#e2e8f0}.ez-dots i.on{background:#2563eb}.ez-dots i.at{background:#93c5fd}
.ez-c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:10px 0 18px}.ez-c.end{justify-content:flex-start;gap:10px;padding:2px 0 10px}#easy .end h2{font-size:26px}
#easy h2{font-size:32px;line-height:1.25;font-weight:800;margin:0;letter-spacing:0}.ez-sub{font-size:18px;color:#475569;margin:0;line-height:1.5}.ez-ic{width:84px;height:84px;border-radius:26px;background:#eff6ff;color:#2563eb;display:grid;place-items:center}#easy .ez-ic svg{width:46px;height:46px}
#easy .ez-mic{width:64px;height:64px;border-radius:50%;background:#2563eb;color:#fff;display:grid;place-items:center;flex:none}#easy .ez-mic.big{width:132px;height:132px;margin:8px 0 2px;box-shadow:0 18px 44px rgba(37,99,235,.35)}#easy .ez-mic.big svg{width:70px;height:70px}#easy .ez-mic.on{background:#dc2626}
@media(prefers-reduced-motion:no-preference){.ez-mic.on{animation:ezp 1.300s infinite}@keyframes ezp{0%{box-shadow:0 0 0 0 rgba(220,38,38,.45)}100%{box-shadow:0 0 0 30px rgba(220,38,38,0)}}}
.ez-tap{font-size:22px}.ez-live{min-height:30px;margin:0;font-size:22px;line-height:1.5;font-weight:700;color:#1d4ed8;overflow-wrap:anywhere}.ez-live:empty{min-height:0}.ez-ex{background:#f1f5f9;border-radius:18px;padding:10px 16px;font-size:18px;line-height:1.55;color:#0f172a;max-width:100%}
.ez-lg{display:flex;gap:8px}#easy .ez-lg button{min-height:44px;padding:0 16px;border-radius:99px;border:2px solid #e2e8f0;font-size:16px;color:#334155}#easy .ez-lg [aria-pressed=true]{border-color:#2563eb;background:#eff6ff;color:#1d4ed8;font-weight:700}
.ez-f{display:flex;flex-direction:column;gap:10px;position:sticky;bottom:0;background:#fff;padding-top:8px}#easy .ez-b{min-height:66px;border-radius:20px;background:#2563eb;color:#fff;font-size:22px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:12px;width:100%}#easy .ez-b.ghost{background:#f1f5f9;color:#0f172a}#easy .ez-b.wa{background:#0f7a3d;color:#fff}
#easy .ez-t{min-height:52px;font-size:17px;font-weight:700;color:#334155;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;padding:0 8px;flex:1}#easy .ez-t svg{width:21px;height:21px}#easy .ez-fr{display:flex;gap:8px}#easy .ez-fr .ez-t{background:#f1f5f9}.ez-priv{font-size:14px;color:#475569;margin:0;text-align:center;line-height:1.5}
.ez-line{display:flex;align-items:center;gap:10px;width:100%}#easy .ez-in{flex:1;min-width:0;min-height:68px;border:3px solid #bfdbfe;border-radius:20px;padding:0 16px;font-size:22px;font-weight:700;background:#fff;box-sizing:border-box}#easy .ez-in.num{font-size:36px;text-align:center}#easy .ez-in:focus{outline:none;border-color:#2563eb}#easy .ez-in::placeholder{color:#64748b;font-weight:500}#easy .ez-in:not(.num)::placeholder{font-size:17px}.ez-cur{font-size:20px;color:#334155}
.ez-q{display:flex;align-items:center;gap:14px;font-size:19px}.ez-q b{min-width:44px;font-size:22px}#easy .ez-q button{width:52px;height:52px;border-radius:16px;background:#f1f5f9;font-size:28px;font-weight:700;line-height:1}
.ez-chips{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}#easy .ez-chips button{min-height:50px;max-width:100%;padding:8px 18px;border-radius:16px;background:#eff6ff;color:#1d4ed8;font-size:18px;font-weight:700;overflow-wrap:anywhere}
.ez-two{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%}#easy .ez-pick{border:3px solid #dbeafe;border-radius:22px;padding:22px 10px;display:flex;flex-direction:column;gap:8px;align-items:center}.ez-pick b{font-size:26px}.ez-pick span{font-size:16px;color:#475569}.ez-pick strong{font-size:21px;color:#1d4ed8}#easy small{font-size:.7em;font-weight:600}
.ez-doc{width:100%;border:2px solid #e2e8f0;border-radius:22px;overflow:hidden;text-align:start}#easy .ez-r{display:flex;align-items:center;gap:14px;width:100%;min-height:54px;padding:8px 16px;font-size:20px;font-weight:700;text-align:start}#easy .ez-r span{flex:1;min-width:0;overflow-wrap:anywhere}#easy .ez-r>svg:first-child{color:#2563eb}#easy .ez-r>svg:last-child{width:18px;height:18px;color:#64748b}.ez-it{border-top:2px solid #e2e8f0;position:relative}#easy .ez-r.m{font-size:22px;padding-top:0}#easy .ez-rw{display:flex}#easy .ez-rw .ez-r{flex:1;min-width:0}#easy .ez-del{width:56px;min-height:48px;flex:none;color:#b91c1c;display:grid;place-items:center}#easy .ez-del svg{width:20px;height:20px}
#easy .ez-add{display:flex;align-items:center;gap:14px;width:100%;min-height:52px;padding:0 16px;border-top:2px solid #e2e8f0;color:#1d4ed8;font-size:18px;font-weight:700}#easy .ez-r.tx{border-top:2px solid #e2e8f0;font-size:18px}.ez-sw{width:46px;height:28px;border-radius:99px;background:#94a3b8;position:relative;flex:none}.ez-sw:after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:inset-inline-start .15s}.ez-sw.on{background:#2563eb}.ez-sw.on:after{inset-inline-start:21px}
.ez-tot{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;background:#eff6ff;border-radius:18px;font-size:20px;font-weight:700}.ez-tot strong{font-size:28px;color:#1d4ed8}.ez-note,.ez-msg{margin:0;background:#fef3c7;color:#78350f;border-radius:14px;padding:12px 16px;font-size:17px;line-height:1.5;font-weight:600}.ez-msg{margin-bottom:8px}.ez-msg[hidden]{display:none}
/* the sending window without the text around it: the file, then WhatsApp */
body.ez-on .wa-lbl,body.ez-on .wa-msg,body.ez-on .wa-tip,body.ez-on .wa-copy,body.ez-on .wa-app,body.ez-on .wa-pdf-p{display:none}body.ez-on .wa-body{display:flex;flex-direction:column;gap:14px}body.ez-on .wa-pdf,body.ez-on .wa-go{min-height:66px;font-size:20px;font-weight:800;border-radius:18px;margin:0;width:100%;justify-content:center}body.ez-on .wa-actions{margin:0}
body.ez-on #toast{bottom:auto;top:76px}@media(max-height:700px){.ez-chips button:nth-child(n+5){display:none}}#easy .ez-chips button{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media(max-width:340px){#easy .ez-tot strong{font-size:22px}#easy .ez-tot span{font-size:16px}.ez-priv{display:none}}.ez-tot strong{white-space:nowrap}@media(max-width:360px){#easy .ez-fr .ez-t{font-size:15px}#easy h2{font-size:28px}}@media(max-height:620px){#easy .ez-mic.big{width:108px;height:108px;margin:4px 0}.ez-ic{width:58px;height:58px}#easy .ez-ic svg{width:32px;height:32px}.ez-c{gap:10px}}`;
document.head.appendChild(st);
})();
