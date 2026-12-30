// What a person says becomes a document: "Devis l Karim, sbagha dyal salon, 5000 dirham" -> name, work, price.
// Numbers said in Moroccan Arabic, standard Arabic, French and English. No network: this file only reads text.
(function(root){
const A={'صفر':0,'واحد':1,'وحده':1,'واحده':1,'جوج':2,'زوج':2,'اثنين':2,'اثنان':2,'اتنين':2,'ثلاثه':3,'ثلاث':3,'تلاته':3,'تلات':3,'تلت':3,'ثلث':3,'اربعه':4,'اربع':4,'ربعه':4,'ربع':4,'خمسه':5,'خمس':5,'سته':6,'ست':6,'سبعه':7,'سبع':7,'ثمانيه':8,'ثمانيا':8,'ثماني':8,'تمنيه':8,'تمن':8,'ثمن':8,'تسعه':9,'تسعود':9,'تسع':9,'عشره':10,'عشر':10,'ثمان':8,
'احد عشر':11,'اثنا عشر':12,'اثني عشر':12,'ثلاثه عشر':13,'اربعه عشر':14,'خمسه عشر':15,'سته عشر':16,'سبعه عشر':17,'ثمانيه عشر':18,'تسعه عشر':19,'مئتا':200,'مئتي':200,'مائتي':200,'الفي':2000,'مائتان':200,'مائتين':200,
'حداش':11,'حضاش':11,'طناش':12,'تناش':12,'اطناش':12,'تلتاش':13,'تلطاش':13,'ربعطاش':14,'اربعطاش':14,'خمسطاش':15,'خمستاش':15,'سطاش':16,'ستاش':16,'سبعطاش':17,'تمنطاش':18,'تسعطاش':19,
'عشرين':20,'عشرون':20,'ثلاثين':30,'ثلاثون':30,'تلاتين':30,'اربعين':40,'اربعون':40,'ربعين':40,'خمسين':50,'خمسون':50,'ستين':60,'ستون':60,'سبعين':70,'سبعون':70,'ثمانين':80,'ثمانون':80,'تمانين':80,'تسعين':90,'تسعون':90,'ميتين':200,'مئتين':200,'مايتين':200,'مئتان':200,'الفين':2000,'الفان':2000,
'zero':0,'un':1,'une':1,'deux':2,'trois':3,'quatre':4,'cinq':5,'six':6,'sept':7,'huit':8,'neuf':9,'dix':10,'onze':11,'douze':12,'treize':13,'quatorze':14,'quinze':15,'seize':16,'vingt':20,'vingts':20,'trente':30,'quarante':40,'cinquante':50,'soixante':60,
'one':1,'two':2,'three':3,'four':4,'five':5,'seven':7,'eight':8,'nine':9,'ten':10,'eleven':11,'twelve':12,'fifteen':15,'twenty':20,'thirty':30,'forty':40,'fifty':50,'sixty':60,'seventy':70,'eighty':80,'ninety':90};
const HUN=new Set(['ميه','مييه','مايه','مئه','مائه','ميات','cent','cents','hundred']),THO=new Set(['الف','الاف','لاف','اف','الفا','mille','mil','thousand','k']),MIL=new Set(['مليون','ملايين','مليونين','مليونان','مليونا','million','millions']);
const CUR=/^(?:ل?درهم|دراهم|دراهيم|درهما|دهم|dh|dhs|mad|dirham|dirhams|drhm)$/,RYAL=/^(?:ريال|ريالات|ريالا|rial|rials|ryal)$/,OTHER=/^(?:دينار|دنانير|دينارا|اورو|يورو|euro|euros|eur|دولار|دولارات|دولارا|جنيه|جنيها|جنيهات|ليره|ليرات|اوقيه|اواقي|dollar|dollars|usd|sar|aed|درهمم)$/;
const CC={'درهم':['MAD','AED'],'ريال':['SAR','QAR','OMR','YER'],'دينار':['TND','DZD','LYD','KWD','BHD','JOD','IQD'],'اورو':['EUR'],'دولار':['USD','CAD','AUD'],'جنيه':['EGP','SDG','GBP'],'ليره':['LBP','SYP','TRY'],'اوقيه':['MRU']},curOf=c=>CUR.test(c)?'درهم':RYAL.test(c)?'ريال':/^دينار|^دنانير/.test(c)?'دينار':/^(?:اورو|يورو|eur)/.test(c)?'اورو':/^(?:دولار|dollar|usd)/.test(c)?'دولار':/^جنيه/.test(c)?'جنيه':/^لير/.test(c)?'ليره':/^او?ا?قيه|^اواقي/.test(c)?'اوقيه':'';
const UNIT={'متر':'م','امتار':'م','مترا':'م','ميترو':'م','ميترات':'م','metre':'m','metres':'m','m2':'m²','m²':'m²','حبه':'','حبات':'','قطعه':'','قطع':'','ساعه':'ساعة','ساعات':'ساعة','سوايع':'ساعة','heure':'h','heures':'h','يوم':'يوم','ايام':'يوم','يوما':'يوم','jour':'j','jours':'j','كيلو':'kg','kg':'kg','kilo':'kg','kilos':'kg','hours':'h','days':'day'};
const norm=w=>w.toLowerCase().normalize('NFC').replace(/[\u064b-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىی]/g,'ي').replace(/ة/g,'ه').replace(/é|è|ê/g,'e').replace(/à|â/g,'a');
const digits=s=>s.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776);
const teen=n=>bare(n).replace(/^ثلاث$/,'ثلاثه').replace(/^(اربع|خمس|ست|سبع|تسع)$/,'$1ه').replace(/^ثماني$/,'ثمانيه').replace(/^احدي$/,'احد');
function words(s){
  s=digits(String(s||'')).replace(/(\d)[\s\u00a0\u202f.,٬'’](?=\d{3}(?!\d))/g,'$1').replace(/(\d)[,٫](\d{1,2})(?!\d)/g,'$1.$2').replace(/(\d)([^\d\s.])/g,'$1 $2').replace(/([^\d\s.])(\d)/g,'$1 $2').replace(/\bm 2\b/gi,'m2').replace(/-/g,' ').replace(/[،,;:!?؟"()«»]|\.(?!\d)/g,' ، ');
  const w=s.split(/\s+/).filter(Boolean).map(raw=>({raw,n:norm(raw)}));
  // "سبعة عشر" is one number in two words
  return w.filter((x,i)=>{const y=w[i+1];if(y&&/^عشره?$/.test(y.n)&&(teen(x.n)+' عشر') in A){const o=x.n.slice(0,x.n.length-bare(x.n).length);x.n=o+teen(x.n)+' عشر';x.raw+=' '+y.raw;y.gone=1;}if(i&&/^مربعا?$/.test(x.n)&&/^(?:متر|مترا|امتار|م)$/.test(w[i-1].n))return false;return!x.gone;});
}
// one number starting at i, or null: {v, end, mil}. "و" may be stuck to the next word.
const bare=n=>n.length>2&&n[0]==='و'&&n!=='واحد'&&n!=='واحده'&&n!=='وحده'?n.slice(1):n;
function piece(n){
  if(/^\d+(?:\.\d+)?$/.test(n))return{k:'d',v:+n};
  if(HUN.has(n))return{k:'h'};if(THO.has(n))return{k:'t'};if(MIL.has(n))return{k:'m',v:/^مليونين$|^مليونان$/.test(n)?2:1};
  if(n in A)return{k:'u',v:A[n]};
  const h=/^(.+?)(?:ميه|مييه|مايه|مئه|مائه|ميات)$/.exec(n);if(h&&A[h[1]]>=3&&A[h[1]]<=9)return{k:'u',v:A[h[1]]*100};
  return null;
}
function number(w,i){
  let tot=0,cur=0,seen=false,mil=false,last=0,j=i;
  for(;j<w.length;j++){
    let n=w[j].n;const and=n==='و'||n==='et'||n==='and';
    if(and){if(!seen||j+1>=w.length)break;const q=w[j+1].n;if(!piece(q)&&!/^(?:نص|نصف|demi|demie|half)$/.test(q))break;continue;}
    let p=piece(n);const glued=!p&&bare(n)!==n;if(!p&&seen)p=piece(bare(n));
    if(!p){if(seen&&/^(?:نص|نصف|demi|demie|half)$/.test(bare(n))){const u=last||1;if(cur){cur+=u===1?.5:0;if(u>1)cur=cur+u/2;}else tot+=u/2;j++;}break;}
    if(p.k==='d'){if(seen&&!glued&&!(j&&/^(?:و|et|and)$/.test(w[j-1].n)))break;cur+=p.v;last=1;}
    // "quatre vingt dix": 4 x 20 + 10
    else if(p.k==='u'){if(p.v===20&&cur%100===4&&/^vingt/.test(n))cur=cur-4+80;else{if(seen&&!glued&&cur%100&&p.v>=cur%100&&!(p.v===10&&cur%100>=60))break;cur+=p.v;}last=p.v>=1000?1000:p.v>=100?100:1;}
    else if(p.k==='h'){const r=cur%10;cur=r?cur-r+r*100:cur+100;last=100;}
    else if(p.k==='t'){if(n==='k'&&!seen)break;tot+=(cur||(n==='الفا'?2:1))*1000;cur=0;last=1000;}
    else{tot+=(cur||p.v)*1e6;cur=0;mil=true;last=1e6;}
    seen=true;
  }
  while(j>i&&/^(?:و|et|and)$/.test(w[j-1].n))j--;
  return seen?{v:Math.round((tot+cur)*100)/100,end:j,mil}:null;
}
const DOC=/^(?:devis|devi|دوفي|ديفي|دوفيس|ديفيس|facture|فاتوره|فاكتوره|فاكتور|عرض|سعر|اسعار|اثمنه|quote|invoice|estimate|bon|كتب|اكتب|دير|صاوب|صايب|بغيت|بغي|اريد|ليا|لي|واحد|une?|a|an|fais|faire|moi|je|veux|make|write|new|جديد|جديده|ابغي|ابغا|ابي|ابا|نبي|عايز|عايزه|عاوز|بدي|ودي|نحب|حاب|نريد|اصنع|انشئ|اعمل|سوي|جهز|حضر|تسعيره|من|فضلك|ممكن|لو|سمحت|please|nouveau|nouvelle)$/;
const TITLE=/^(?:سي|السي|سيد|السيد|سيدي|الحاج|حاج|الحاجه|للا|لاله|مدام|السيده|شركه|الشركه|مسيو|استاذ|الاستاذ|monsieur|madame|mr|mme|mrs|ste|societe|si|hajj|company)$/;
const PER=/^(?:للمتر|للميترو|للحبه|للوحده|للقطعه|للساعه|لليوم|للنهار|الواحد|الوحده|الواحده|المتر|الحبه|لمتر|metre|unite|piece|heure|jour|each|per|chaque|لكل|كل)$/;
const FILL=/^(?:،|ب|بـ|بي|ديال|دال|a|à|de|d|du|pour|for|le|la|les|و|et|and|الثمن|ثمن|prix|price|بثمن|السعر|سعر|بسعر|سعره|سعرها|وسعره|وسعرها|المبلغ|مبلغ|بمبلغ|قيمه|بقيمه|قيمته|قيمتها|وقيمته|قدره|غادي|هو|هي|راه|خاصو|خاصه|باش|فيها|فيه)$/;
const tidy=ws=>{let a=0,b=ws.length;const cut=x=>FILL.test(x.n);while(a<b&&cut(ws[a]))a++;while(b>a&&cut(ws[b-1]))b--;return ws.slice(a,b).filter(x=>x.n!=='،').map((x,i)=>i===0&&bare(x.n)!==x.n&&x.stuck?x.raw.slice(1):x.raw).join(' ').trim();};
/* people: names already known, so that "Karim Alaoui" is taken whole. cur: the currency of the account; another one said aloud is reported in ask, never converted. */
function hear(text,o){
  o=o||{};const ma=o.cur==='MAD',cen=ma||o.cur==='DZD',w=words(text),out={who:'',items:[],ask:'',heard:String(text||'').trim()};if(!w.length)return out;
  let i=0,had=false;while(i<w.length&&(DOC.test(w[i].n)||w[i].n==='،')){had=had||/dev|fact|دوف|ديف|فات|فاك|عرض|تسعير|quote|invoice|estimate/.test(w[i].n);i++;}
  // who: "لكريم", "ل كريم", "pour Karim", "for Karim"
  const known=(o.people||[]).map(p=>({p,k:words(p).map(x=>x.n)})).filter(x=>x.k.length).sort((a,b)=>b.k.length-a.k.length);
  const at=(k,j)=>k.every((x,q)=>w[j+q]&&(w[j+q].n===x||q===0&&w[j].n==='ل'+x||q===0&&w[j].n==='ل'+x.replace(/^ال/,'ل')));
  let s=i,strip=false;
  if(w[i]&&/^(?:ل|لـ|pour|for|to|l|لفائده)$/.test(w[i].n)){s=i+1;had=true;}
  else if(w[i]&&had&&/^ل[^ل]/.test(w[i].n)&&(w[i].n.length>3||TITLE.test(w[i].n.slice(1)))){strip=true;}
  const kn=known.find(x=>at(x.k,s));
  if(kn){out.who=kn.p;i=s+kn.k.length;}
  else if(s>i||strip){
    let e=s;const first=strip?norm(w[s].raw).slice(1):w[s]?w[s].n:'';e++;
    while(w[e-1]&&TITLE.test(e-1===s?first:w[e-1].n)&&w[e]&&w[e].n!=='،')e++;
    // a comma, or a last name written like one in Latin letters
    if(w[e]&&/^[A-ZÉ]/.test(w[e].raw)&&/^[A-Za-z]/.test(w[s].raw))e++;
    out.who=w.slice(s,e).map((x,q)=>q===0&&strip?x.raw.slice(1):x.raw).join(' ');i=e;
  }
  // what and how much: each price closes a line
  let buf=[],qty=1,unit='',per=false;
  const nums=[];
  const push=v=>{const d=tidy(buf);if(d||v)out.items.push({desc:d,qty:per?qty:1,unit:per?unit:'',price:v});buf=[];qty=1;unit='';per=false;};
  while(i<w.length){
    let j=i,b=false;
    // "بخمسة آلاف", "بـ 500"
    if(/^(?:ب|بـ|بي)$/.test(w[i].n)&&w[i+1]){j=i+1;b=true;}
    let sv=null;if(!b&&w[j].n[0]==='ب'&&w[j].n.length>2&&piece(w[j].n.slice(1))){sv=w[j].n;w[j].n=sv.slice(1);b=true;}
    const n=number(w,j);if(sv&&!n)w[j].n=sv;
    if(!n){const x=w[i];x.stuck=!buf.length&&out.items.length>0;buf.push(x);i++;continue;}
    let e=n.end,v=n.v,c=w[e]?w[e].n:'',money=false;
    if(CUR.test(c)){e++;money=true;}
    else if(RYAL.test(c)){e++;money=true;if(ma){v=v/20;out.ask='ryal';}}
    else if(OTHER.test(c)){e++;money=true;}
    // "مليون" said alone in Morocco and Algeria counts in centimes: 10 000 dirhams
    if(n.mil&&cen&&!CUR.test(c)&&!RYAL.test(c)&&!OTHER.test(c)){v=v/100;out.ask='million';money=true;}
    const cu=curOf(c);if(cu&&o.cur&&!CC[cu].includes(o.cur)&&out.ask!=='ryal')out.ask='cur';
    // money is not yet sure: is there a real price later?
    if(!money){
      const later=w.slice(e).some((x,q)=>CUR.test(x.n)||RYAL.test(x.n)||OTHER.test(x.n)),u=c in UNIT;
      if(u&&!b){qty=v;unit=UNIT[c];nums.push({v});for(let q=i;q<=e;q++)buf.push(w[q]);i=e+1;continue;}
      if(!b&&later){qty=v;for(let q=i;q<e;q++)buf.push(w[q]);i=e;continue;}
    }
    // "للمتر", "الواحد": the price is for one
    let p=e;while(w[p]&&/^(?:،|ل|le|la|l|par|the|au)$/.test(w[p].n))p++;
    if(w[p]&&(PER.test(w[p].n)||p>e&&w[p].n in UNIT)){per=qty!==1;e=p+1;if(/^(?:لكل|كل|per|chaque)$/.test(w[p].n)&&w[e]&&(w[e].n in UNIT||/^(?:واحد|وحده|حبه|un|one|unit)$/.test(w[e].n)))e++;
      if(per){// the quantity goes to its own box, out of the words
        const q=buf.findIndex((x,z)=>number(buf,z)&&number(buf,z).v===qty);if(q>=0){const r=number(buf,q);buf.splice(q,r.end-q+(buf[r.end]&&buf[r.end].n in UNIT?1:0));}}}
    push(Math.round(v*100)/100);i=e;
  }
  if(tidy(buf))push(0);
  // one word and nothing else: it is a name
  if(!out.who&&o.name&&out.items.length===1&&!out.items[0].price){out.who=out.items[0].desc;out.items=[];}
  return out;
}
root.HEAR={hear,number:s=>{const w=words(s);const n=number(w,0);return n&&n.end===w.length?n.v:null;},words};
if(typeof module!=='undefined')module.exports=root.HEAR;
})(typeof window!=='undefined'?window:globalThis);
