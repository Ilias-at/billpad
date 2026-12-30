// The logo of a new account, drawn on the device from the name and the profession: black and white, no question asked.
// LOGO.draw(name, svg of the profession, n) gives the picture number n. The same three values always give the same picture.
// Letters: Cinzel, Reem Kufi and Aref Ruqaa, SIL Open Font Licence (fonts/LICENSE-logo.txt).
(()=>{
const K='#0f172a',W='#fff',Z=400,C=Z/2,AR=/[\u0600-\u06ff]/;
let fp;const fonts=()=>fp||(fp=Promise.all([['BL','logo-la'],['BK','logo-ku'],['BR','logo-rq']].map(([n,f])=>new FontFace(n,`url(fonts/${f}.woff2)`).load().then(x=>document.fonts.add(x)).catch(()=>{}))));
const ico=(svg,col)=>new Promise(r=>{if(!svg)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${svg.replace(/currentColor/g,col)}</svg>`);});
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0;};
// what stands for the name: one or two letters, or the first word when Arabic letters hold together
function parts(name){
  const nm=name.trim().replace(/\s+/g,' '),ar=AR.test(nm),w=nm.split(' ').filter(x=>/[\p{L}\p{N}]/u.test(x));
  if(ar){const s=w.filter(x=>!/^(شركة|مؤسسة|محل|مقاولة|ورشة|مكتب|متجر)$/.test(x)),f=s[0]||w[0]||nm;return{ar,nm,word:f,mono:(f.replace(/^ال(?=..)/,'')[0]||f[0]||'')};}
  const up=nm.toLocaleUpperCase('fr'),s=w.filter(x=>!/^(ste|sté|société|societe|sarl|sarlau|sa|sas|eurl|ets|entreprise|company|co|ltd|llc|inc|the|le|la|les|de|du|des|et|and|&)$/i.test(x)),f=s.length?s:w;
  return{ar,nm:up,word:(f[0]||up).toLocaleUpperCase('fr'),mono:f.slice(0,2).map(x=>x[0]).join('').toLocaleUpperCase('fr')||up[0]||''};
}
async function draw(name,svg,n){
  await fonts();const p=parts(name||'Billpad'),h=hash(p.nm),v=document.createElement('canvas');v.width=v.height=Z;const g=v.getContext('2d');
  const FF=p.ar?((h+n)&1?'BR,BK':'BK,BR'):'BL',ff=getComputedStyle(document.body).fontFamily,font=(z,f)=>`700 ${z}px ${f||FF},${ff}`;
  const white=await ico(svg,W),black=await ico(svg,K);
  const disc=(r,c,x=C,y=C)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();},ring=(r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(C,C,r,0,7);g.stroke();};
  // text in the middle of a box, as large as the box allows
  const text=(s,y,mw,mh,c,sp=0,x=C)=>{
    g.fillStyle=c;g.textAlign='center';g.direction=p.ar?'rtl':'ltr';if('letterSpacing'in g)g.letterSpacing='0px';let z=200;g.font=font(z);let m=g.measureText(s);
    const H=()=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,w=()=>Math.max(m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)*(1+(p.ar?0:sp*s.length*.5));
    z=Math.floor(z*Math.min(mw/w(),mh/H()));g.font=font(z);if(!p.ar&&sp&&'letterSpacing'in g)g.letterSpacing=(z*sp).toFixed(1)+'px';m=g.measureText(s);
    g.fillText(s,x+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);if('letterSpacing'in g)g.letterSpacing='0px';return z;};
  const pic=(im,z,y=C,x=C)=>im&&g.drawImage(im,x-z/2,y-z/2,z,z);
  // Latin letters around a circle; the name again below when it is short
  const around=(s,r,z,c)=>{
    g.fillStyle=c;g.textAlign='center';g.direction='ltr';g.textBaseline='alphabetic';let sp=z*.16,ws;const cut=()=>{g.font=font(z);ws=[...s].map(x=>g.measureText(x).width+sp);return ws.reduce((a,b)=>a+b,0)/r;};
    while(cut()>4.1&&z>17){z-=1;sp=z*.12;}const tot=cut();let a=-tot/2;[...s].forEach((x,i)=>{const d=ws[i]/r;g.save();g.translate(C,C);g.rotate(a+d/2);g.fillText(x,0,-r);g.restore();a+=d;});return tot;};
  const poly=(k,r,rot)=>{const q=new Path2D();for(let i=0;i<k;i++){const a=rot+i*2*Math.PI/k;q[i?'lineTo':'moveTo'](C+r*Math.cos(a),C+r*Math.sin(a));}q.closePath();return q;};
  const leaf=(a,r,s,z)=>{g.save();g.translate(C+r*Math.cos(a),C+r*Math.sin(a));g.rotate(a+s);g.beginPath();g.moveTo(0,-z);g.quadraticCurveTo(z*.62,0,0,z);g.quadraticCurveTo(-z*.62,0,0,-z);g.fill();g.restore();};
  const solo=()=>p.ar&&p.word.length<=6?p.word:p.mono;
  const S={
    // black disc, one thin line inside
    disc(){disc(192,K);ring(172,4,W);p.ar&&p.word.length<=6?text(p.word,C,250,150,W):text(p.mono,C,p.mono.length>1?212:170,p.mono.length>1?130:150,W);},
    // seal: the name around, letters or drawing in the middle
    seal(){disc(196,K);disc(126,W);ring(112,4,K);
      if(p.ar){for(let i=0;i<48;i++){const a=i*Math.PI/24;g.save();g.translate(C,C);g.rotate(a);g.fillStyle=W;g.fillRect(-2.5,-182,5,i%2?22:38);g.restore();}text(solo(),C,178,112,K);}
      else{const t=around(p.nm.slice(0,30),148,40,W);const e=(2*Math.PI-t)/2-.32;if(e>.12)for(let i=-3;i<=3;i++){const a=Math.PI/2+i*Math.min(.17,e/3);disc(i?4:7,W,C+161*Math.cos(a),C+161*Math.sin(a));}black&&n%2?pic(black,128):text(p.mono,C,p.mono.length>1?150:120,p.mono.length>1?92:104,K);}},
    // disc with a band that carries the name
    band(){disc(192,K);ring(174,4,W);pic(white,112,112);g.fillStyle=W;g.fillRect(0,170,Z,92);g.fillStyle=K;g.fillRect(0,178,Z,3);g.fillRect(0,251,Z,3);
      text(p.ar?(p.nm.length>16?p.word:p.nm):(p.nm.length>16?p.word:p.nm),216,350,p.ar?58:42,K,.06);g.fillStyle=W;for(let i=-1;i<=1;i++)disc(i?5:8,W,C+i*30,306);},
    hex(){g.lineJoin='round';const a=poly(6,190,-Math.PI/2),b=poly(6,166,-Math.PI/2);g.fillStyle=K;g.fill(a);g.strokeStyle=W;g.lineWidth=4;g.stroke(b);if(white&&n%2===0){pic(white,164);}else p.ar?text(solo(),C,210,130,W):text(p.mono,C,190,116,W);},
    shield(){const q=new Path2D('M200 8C262 44 316 56 372 58C384 224 330 332 200 394C70 332 16 224 28 58C84 56 138 44 200 8Z');g.fillStyle=K;g.fill(q);g.save();g.translate(C,196);g.scale(.88,.88);g.translate(-C,-200);g.strokeStyle=W;g.lineWidth=4.5;g.stroke(q);g.restore();
      if(white){pic(white,126,132);text(solo(),258,p.ar?190:170,p.ar?84:74,W);}else text(solo(),190,200,130,W);},
    // laurel around the letters
    wreath(){disc(198,W);g.fillStyle=K;for(const s of[1,-1])for(let i=0;i<11;i++){const a=Math.PI/2+s*(.28+i*.235),z=25-i*.7;leaf(a,172,s*.62,z);leaf(a+s*.1,146,-s*.62,z*.86);}g.strokeStyle=K;g.lineWidth=4;g.beginPath();g.arc(C,C,160,Math.PI/2-2.75,Math.PI/2+2.75);g.stroke();text(solo(),C,p.ar?200:p.mono.length>1?176:140,p.ar?116:108,K);},
    diamond(){g.lineJoin='round';const a=poly(4,196,-Math.PI/2),b=poly(4,170,-Math.PI/2);g.fillStyle=W;g.fill(a);g.strokeStyle=K;g.lineWidth=12;g.stroke(poly(4,186,-Math.PI/2));g.lineWidth=3.5;g.stroke(poly(4,162,-Math.PI/2));text(solo(),C,p.ar?170:p.mono.length>1?164:120,100,K);},
    plate(){g.fillStyle=K;g.beginPath();g.roundRect(10,10,380,380,86);g.fill();g.strokeStyle=W;g.lineWidth=4;g.beginPath();g.roundRect(32,32,336,336,68);g.stroke();if(white){pic(white,150,160);text(p.nm.length>14?p.word:p.nm,294,270,p.ar?62:40,W,.05);}else text(solo(),C,220,140,W);},
    // rings with the drawing above and the name below, for papers with a lot of white
    round(){disc(196,W);ring(188,11,K);ring(170,3,K);if(black){pic(black,128,146);g.fillStyle=K;g.fillRect(110,226,180,4);text(p.nm.length>16?p.word:p.nm,272,236,p.ar?62:40,K,.04);}else text(solo(),C,220,140,K);}
  };
  const seq=p.ar?['band','disc','shield','round','seal','wreath','plate','hex','diamond']:['seal','disc','band','wreath','shield','round','hex','plate','diamond'];
  // the first one is the surest; after that every name follows its own order
  const rest=seq.slice(1),k=n%seq.length,st=k?rest[(k-1+h%rest.length)%rest.length]:seq[0];
  g.textBaseline='alphabetic';S[st]();return v.toDataURL('image/png');
}
window.LOGO={draw,kinds:9};
})();
