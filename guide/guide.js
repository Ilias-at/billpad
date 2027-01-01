// The Billpad helper: a small robot that says what to do on this page and rings the button to press.
// It follows the person: when a field is filled or a page changes, the next sentence starts. It never presses or writes anything itself.
// Arabic is a recorded computer voice (guide/<key>.mp3), English uses the voice of the device. No French yet.
(()=>{
const TX={ar:{up1:'أهلاً بك. أنا المساعد. اكتب هنا بريدك الإلكتروني.',up1p:'أهلاً بك. أنا المساعد. اكتب هنا رقم هاتفك، أو بريدك الإلكتروني.',up2:'الآن اختر كلمة سر من ثمانية حروف أو أكثر. ثم اضغط على الزر الأزرق.',code1:'أرسلنا لك رمزاً في رسالة. افتح الرسالة، وانسخ الرمز، واكتبه هنا.',code2:'لم يصل الرمز؟ انتظر دقيقة واحدة، ثم اضغط هنا لنرسل رمزاً جديداً.',in1:'اكتب هنا بريدك أو رقم هاتفك، ثم كلمة السر.',in2:'هل نسيت كلمة السر؟ اضغط هنا، ونرسل لك رمزاً جديداً.',pass1:'اختر رمزاً سرياً جديداً تتذكره، واكتبه هنا. ثم اضغط على الزر.',pay1:'اختر المدة التي تناسبك.',pay2:'ثم اضغط على الزر الأخضر. سيفتح واتساب والرسالة مكتوبة. أرسلها فقط.',pay3:'نرسل لك معلومات الدفع. وعندما يصل المبلغ، نفتح حسابك.',biz1:'اكتب هنا اسم نشاطك التجاري. سيظهر الاسم في كل مستند.',home1:'لتكتب أول عرض سعر، اضغط على هذا الزر.',home2:'هنا تجد كل المستندات التي كتبتها.',ed1:'اكتب هنا اسم الشخص الذي سترسل له العرض.',ed2:'اكتب ماذا تبيع، أو ما هي الخدمة.',ed3:'اكتب الثمن بالأرقام.',ed4:'كل شيء جاهز. اضغط هنا لترسل المستند في واتساب.',ed5:'عندما يوافق على العرض، اضغط هنا ليصبح فاتورة.',cost1:'هنا ترى ما دخل، وما خرج، وما ربحت.',cost2:'اضغط هنا لتكتب مصروفاً جديداً.',any1:'اختر من القائمة الصفحة التي تريدها. وإن احتجت شرحاً أطول، افتح الدروس.',
 name:'مساعد Billpad',ask:'تحتاج مساعدة؟',offer:'هل أشرح لك هذه الصفحة؟',yes:'نعم، اشرح لي',no:'لا، شكراً',again:'أعد',next:'التالي',close:'إغلاق المساعد',ls:'الدروس',hu:'تحدث معنا',end:'هذا كل شيء هنا.'},
en:{up1:'Hello, I am the helper. Write your email here.',up1p:'Hello, I am the helper. Write your phone number here, or your email.',up2:'Now choose a password of eight characters or more. Then press the blue button.',code1:'We sent you a code in a message. Open the message, copy the code and write it here.',code2:'No code yet? Wait one minute, then press here and we send a new one.',in1:'Write your email or your phone number here, then the password.',in2:'Forgot the password? Press here and we send you a new code.',pass1:'Choose a new secret code that you will remember, write it here, then press the button.',pay1:'Choose how long you want.',pay2:'Then press the green button. WhatsApp opens with the message already written. Just send it.',pay3:'We send you the payment details. When the money arrives, we open your account.',biz1:'Write the name of your business here. It appears on every document.',home1:'To write your first quote, press this button.',home2:'All the documents you wrote are here.',ed1:'Write the name of the person you are sending the quote to.',ed2:'Write what you sell, or what the service is.',ed3:'Type the price in numbers.',ed4:'Everything is ready. Press here to send the document by WhatsApp or e-mail.',ed5:'When they accept the quote, press here to turn it into an invoice.',cost1:'Here you see what came in, what went out and what you earned.',cost2:'Press here to add an expense.',any1:'Choose the page you want from the menu. For a longer explanation, open the lessons.',
 name:'Billpad helper',ask:'Need help?',offer:'Shall I explain this page?',yes:'Yes, explain',no:'No, thanks',again:'Repeat',next:'Next',close:'Close the helper',ls:'Lessons',hu:'Talk to us',end:'That is all for this page.'}};
const seen=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden'?e:null;},$=s=>{for(const e of document.querySelectorAll(s))if(seen(e))return e;return null;},full=s=>{const e=$(s);return!!e&&!!e.value.trim();};
// what the person is looking at, and the sentences for it: [sentence, where to point, already done?]
function here(){
  if(document.getElementById('lessons')||document.getElementById('easy')||document.getElementById('wa-sheet'))return null;
  const l=$('#screen-login'),p=S.page;
  if(l)return{up:['up',[[typeof PHONE_CODE!=='undefined'&&PHONE_CODE?'up1p':'up1','#cl-mail',()=>full('#cl-mail')],['up2','#cl-pass',()=>full('#cl-pass')||!$('#cl-pass')]]],code:['code',[['code1','#cl-code'],['code2','#cl-again']]],in:['in',[['in1','#cl-mail'],['in2','#cl-forgot']]],pass:['pass',[['pass1','#cl-pass']]],wait:['pay',[['pay1','.pl-row'],['pay2','.wa-go'],['pay3','']]],buy:['pay',[['pay1','.pl-row'],['pay2','.wa-go'],['pay3','']]]}[_step]||null;
  if($('#su-flow .su'))return null;
  if($('#screen-setup'))return['biz',[['biz1','#s-company']]];
  const go=$('.hero-cta .btn-primary');
  if(p==='editor'){const w=S.currentDoc&&S.currentDoc.type==='quote';return['editor'+(w?'':'2'),[['ed1','#ed-cname',()=>full('#ed-cname')],['ed2','#it-desc-0',()=>full('#it-desc-0')],['ed3','#it-price-0',()=>full('#it-price-0')&&+$('#it-price-0').value!==0],['ed4','.act-wa']].concat(w&&$('#ed-conv')?[['ed5','#ed-conv']]:[])];}
  if(p==='dashboard')return['home',[['home1',go?'.hero-cta .btn-primary':'.tb-new,.bb-new'],['home2','.hero-cta .btn-ghost']]];
  if(p==='docs')return['docs',[['home2','.ph-tbl,.doc-tbl,table']]];
  if(p==='costs')return['costs',[['cost1','#cx-left'],['cost2','#cx-new']]];
  return['any',[['any1','.bb-more,.sidebar']]];
}
const FACE='<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 34V16" stroke="#0f172a" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="14" r="10" fill="#2563eb"/><rect x="6" y="88" width="20" height="44" rx="10" fill="#0f172a"/><rect x="174" y="88" width="20" height="44" rx="10" fill="#0f172a"/><rect x="22" y="34" width="156" height="146" rx="46" fill="#2563eb"/><rect x="42" y="60" width="116" height="84" rx="30" fill="#0f172a"/><rect class="e" x="66" y="82" width="17" height="26" rx="8.5" fill="#fff"/><rect class="e" x="117" y="82" width="17" height="26" rx="8.5" fill="#fff"/><rect class="m" x="84" y="119" width="32" height="8" rx="4" fill="#8db4ff"/></svg>';
const css=document.createElement('style');css.textContent=`#bp-help{position:fixed;z-index:8900;inset-inline-start:16px;bottom:calc(16px + env(safe-area-inset-bottom));font-family:inherit;color:#0f172a}#bp-help.in{position:relative;inset:auto;z-index:70}#bp-help.in .bph-b{width:38px;height:38px;padding:5px;box-shadow:none;background:none;border-radius:8px}#bp-help.in .bph-b svg{width:28px;height:28px}#bp-help.in .bph-o{top:46px;bottom:auto;inset-inline-start:auto;inset-inline-end:0}@media(max-width:560px){#bp-help.in .bph-o{position:fixed;top:62px;inset-inline:12px;width:auto}}#bp-help[hidden]{display:none}
#bp-help button,.bph-p button{font:inherit;cursor:pointer;border:0}#bp-help button:focus-visible,.bph-p :focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.bph-b{width:58px;height:58px;border-radius:50%;background:#fff;box-shadow:0 6px 22px #0f172a38;padding:9px;display:block}.bph-b svg{width:40px;height:40px;display:block}
.bph-o{position:absolute;bottom:4px;inset-inline-start:68px;background:#fff;border-radius:16px;box-shadow:0 10px 34px #0f172a33;padding:14px 16px;width:min(270px,calc(100vw - 104px))}.bph-o b{display:block;font-size:15px;margin-bottom:10px}.bph-o div{display:flex;gap:8px;flex-wrap:wrap}.bph-o button,.bph-p .r button,.bph-p .r a{min-height:44px;border-radius:11px;padding:6px 14px;font-weight:700;font-size:14px;background:#eff6ff;color:#1e40af;text-decoration:none;display:inline-flex;align-items:center}.bph-o .y,.bph-p .r .y{background:#2563eb;color:#fff}
.bph-p{position:fixed;z-index:8901;inset-inline:12px;margin-inline:auto;max-width:460px;background:#fff;color:#0f172a;border-radius:20px;box-shadow:0 18px 60px #0f172a59;padding:14px 16px;display:flex;gap:13px;align-items:flex-start}.bph-p.t{top:calc(12px + env(safe-area-inset-top))}.bph-p.b{bottom:calc(12px + env(safe-area-inset-bottom))}.bph-p>svg{width:54px;flex:none}.bph-p>div{flex:1;min-width:0}.bph-p p{font-size:17px;line-height:1.55;font-weight:600;margin:2px 0 11px;padding-inline-end:40px}.bph-p .r{display:flex;gap:8px;flex-wrap:wrap}.bph-p .x{position:absolute;top:6px;inset-inline-end:6px;width:44px;height:44px;border-radius:12px;background:none;color:#64748b;font-size:24px;line-height:1}
#bp-ring{position:fixed;z-index:8899;pointer-events:none;border-radius:16px;border:4px solid #f59e0b;box-shadow:0 0 0 6px #f59e0b40;transition:top .18s,left .18s,width .18s,height .18s}@media(prefers-reduced-motion:no-preference){#bp-ring{animation:bpr 1.3s infinite}@keyframes bpr{50%{box-shadow:0 0 0 13px #f59e0b1f}}.bph-p.talk .m{transform-box:fill-box;transform-origin:center;animation:bpm .3s infinite alternate}@keyframes bpm{to{transform:scaleY(2.4)}}}@media print{#bp-help,#bp-ring,.bph-p{display:none!important}}`;document.head.appendChild(css);
const root=document.createElement('div');root.id='bp-help';root.hidden=true;document.body.appendChild(root);
let on=false,ctx='',i=0,panel=null,ring=null,au=null,say=0,moved=Date.now(),offered={},errs=0,lastErr=null;
const lang=()=>TX[S.lang]?S.lang:'',tt=k=>TX[lang()][k],E=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function hush(){say++;if(au){au.pause();au=null;}if(window.speechSynthesis)speechSynthesis.cancel();if(panel)panel.classList.remove('talk');}
function speak(k){
  hush();const me=say,done=()=>{if(me===say&&panel)panel.classList.remove('talk');};panel.classList.add('talk');
  if(lang()==='ar'){au=new Audio('guide/'+k+'.mp3');au.onended=au.onerror=done;au.play().catch(done);}
  else if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(tt(k));u.lang='en-US';u.onend=u.onerror=done;speechSynthesis.speak(u);}else done();
}
function off(){on=false;ctx='';hush();if(panel){panel.remove();panel=null;}if(ring){ring.remove();ring=null;}draw();const b=root.querySelector('.bph-b');if(b)b.focus();}
function place(){
  if(!on||!panel)return;const h=here(),st=h&&h[1][i],e=st&&st[1]?$(st[1]):null;
  if(!e){if(ring){ring.remove();ring=null;}panel.className=panel.className.replace(/ ?\b[tb]\b/g,'')+' b';return;}
  if(!ring){ring=document.createElement('div');ring.id='bp-ring';document.body.appendChild(ring);}
  const r=e.getBoundingClientRect(),h2=Math.min(r.height,innerHeight*.5);Object.assign(ring.style,{top:r.top-6+'px',left:Math.max(2,r.left-6)+'px',width:Math.min(r.width+12,innerWidth-4)+'px',height:h2+12+'px'});
  const low=r.top+h2/2>(window.visualViewport?visualViewport.height:innerHeight)/2;panel.classList.toggle('t',low);panel.classList.toggle('b',!low);
}
function step(n,quiet){
  const h=here();if(!h)return;const st=h[1];i=Math.min(n,st.length-1);const[k,s]=st[i],last=i===st.length-1;
  if(!panel){panel=document.createElement('section');panel.setAttribute('role','region');document.body.appendChild(panel);}
  panel.className='bph-p b';panel.setAttribute('aria-label',tt('name'));
  panel.innerHTML=`${FACE}<div><p role="status">${E(tt(k))}</p><div class="r">${last?'':`<button type="button" class="y" data-h="next">${tt('next')}</button>`}<button type="button" data-h="again">${tt('again')}</button>${last?`<button type="button" data-h="ls">${tt('ls')}</button><a href="${typeof WA!=='undefined'&&WA?'https://wa.me/'+WA:lang()+'/contact.html'}" target="_blank" rel="noopener">${tt('hu')}</a>`:''}</div></div><button type="button" class="x" data-h="x" aria-label="${tt('close')}">×</button>`;
  const e=s&&$(s);if(e){const r=e.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90)e.scrollIntoView({block:'center',behavior:'auto'});}
  place();if(!quiet)speak(k);
}
// starts at the first thing that is not done yet
function begin(n){const h=here();if(!h||!lang())return;on=true;ctx=h[0];let k=n===undefined?h[1].findIndex(s=>!s[2]||!s[2]()):n;root.innerHTML='';step(k<0?h[1].length-1:k);}
function draw(ask){
  const h=here();root.hidden=!h||!lang()||on;if(root.hidden){root.innerHTML='';return;}
  // inside the workspace it sits in the top bar and covers nothing; on the first screens too
  const slot=document.getElementById($('#screen-login')?'lg-help':$('#screen-setup')?'su-help':'help-slot'),home=slot||document.body;if(root.parentNode!==home)home.appendChild(root);root.classList.toggle('in',!!slot);
  root.innerHTML=`<button type="button" class="bph-b" data-h="go" aria-label="${tt('ask')}" title="${tt('ask')}">${FACE}</button>${ask?`<div class="bph-o" role="status"><b>${tt('offer')}</b><div><button type="button" class="y" data-h="go${ask>1?ask-1:''}">${tt('yes')}</button><button type="button" data-h="no">${tt('no')}</button></div></div>`:''}`;root.dataset.k=ctxNow();
}
const ctxNow=()=>{const h=here();return(h?h[0]:'')+lang();};
document.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b||!(root.contains(b)||panel&&panel.contains(b)))return;const a=b.dataset.h;
  if(a==='go'||a==='go1')begin(a==='go1'?1:undefined);else if(a==='no'){offered[ctxNow()]=1;draw();}else if(a==='x')off();else if(a==='again')step(i);else if(a==='next')step(i+1);else if(a==='ls'){off();openLessons();}});
['input','pointerdown','keydown','scroll'].forEach(n=>addEventListener(n,()=>{moved=Date.now();},{passive:true,capture:true}));
// a field was filled: the next sentence
document.addEventListener('change',e=>{if(!on)return;const h=here(),st=h&&h[1][i];if(st&&st[1]&&st[2]&&e.target.matches(st[1])&&st[2]()&&i<h[1].length-1)setTimeout(()=>on&&step(i+1),250);});
addEventListener('scroll',place,{passive:true,capture:true});addEventListener('resize',place);
setInterval(()=>{
  if(document.hidden)return;const h=here(),n=h?h[0]:'';
  if(on){if(!h||!lang()){hush();if(panel){panel.remove();panel=null;}if(ring){ring.remove();ring=null;}ctx='';return;}if(n!==ctx){ctx=n;const k=h[1].findIndex(s=>!s[2]||!s[2]());moved=Date.now();step(k<0?h[1].length-1:k);}else place();return;}
  if(root.dataset.k!==ctxNow()||root.hidden===(!!h&&!!lang())){draw();moved=Date.now();errs=0;lastErr=null;}
  if(!h||!lang()||offered[ctxNow()]||root.querySelector('.bph-o'))return;
  // the same page refused two times, or nothing happens for 25 seconds where people usually stop: the helper offers, silently and once
  const er=document.querySelector('#screen-login .cl-err');if(er&&er.textContent&&er!==lastErr){lastErr=er;errs++;}
  const stuck=['up','code','pay','biz','editor'].includes(n)&&Date.now()-moved>25e3;
  if(errs>1||stuck){offered[ctxNow()]=1;draw(errs>1&&n==='code'?2:1);}
},500);
window.BPHelp={begin,off,here};
})();
