// The Billpad 3D world: one paper, one stamp, one phone, a calendar, coins, a laptop and the helper.
// Everything is a pure function of (t, time): the website moves t with the scroll, the film moves it with the clock.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,sm=k=>k*k*(3-2*k),out=k=>1-Math.pow(1-k,3),back=k=>{const c=1.5;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const seg=(t,a,b)=>cl((t-a)/(b-a));
// keys: [t, v0, v1 ...] smooth in between
const track=(t,ks)=>{let i=0;while(i<ks.length-1&&t>=ks[i+1][0])i++;const a=ks[i],b=ks[Math.min(i+1,ks.length-1)];const k=a===b?0:sm(cl((t-a[0])/(b[0]-a[0])));return a.slice(1).map((v,j)=>mix(v,b[j+1],k));};
const FONT='Alx,system-ui,sans-serif',INK='#0f172a',BLUE='#2563eb';

export function createWorld(canvas,o){
  const rtl=o.rtl,X=o.text,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:!!o.film});
  r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1;r.setClearColor(0,0);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60);
  const pm=new T.PMREMGenerator(r);const room=new RoomEnvironment();scene.environment=pm.fromScene(room,.03).texture;scene.environmentIntensity=.62;room.dispose();pm.dispose();
  const key=new T.DirectionalLight(0xffffff,1.5);key.position.set(rtl?4:-4,6.5,7);scene.add(key);
  const rim=new T.DirectionalLight(0xbfd4ff,1.1);rim.position.set(rtl?-6:6,3,-3);scene.add(rim);
  const maxA=Math.min(8,r.capabilities.getMaxAnisotropy()),all=[];
  const tex=c=>{const x=c instanceof T.Texture?c:new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=maxA;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;all.push(x);return x};
  const mat=(c,ro=.5,me=0,x={})=>new T.MeshStandardMaterial({color:c,roughness:ro,metalness:me,...x});
  const rb=(w,h,d,ra,m,s=5)=>new T.Mesh(new RoundedBoxGeometry(w,h,d,s,ra),m);
  const plane=(w,h,m)=>new T.Mesh(new T.PlaneGeometry(w,h),m);
  const flat=(t,x={})=>new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,...x});

  // soft contact shadow: one blurred picture, no shadow maps
  const sc=cv(128,128),sx=sc.getContext('2d'),sg=sx.createRadialGradient(64,64,4,64,64,64);sg.addColorStop(0,'rgba(8,16,48,.62)');sg.addColorStop(.45,'rgba(8,16,48,.26)');sg.addColorStop(1,'rgba(8,16,48,0)');sx.fillStyle=sg;sx.fillRect(0,0,128,128);const sT=tex(sc);
  const shadow=(w,d)=>{const s=plane(1,1,flat(sT,{depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.y=.004;s.userData.s=[w,d];s.scale.set(w,d,1);s.renderOrder=-1;scene.add(s);return s};
  const setSh=(s,x,z,h,vis=1)=>{const k=cl(1-h/4.2)*vis;s.visible=k>.02;s.position.x=x;s.position.z=z;s.material.opacity=k;const g=1+h*.22;s.scale.set(s.userData.s[0]*g,s.userData.s[1]*g,1)};

  // paper ------------------------------------------------------------------
  const PW=2.1,PH=2.97,pc=cv(1024,1448),pT=tex(pc),pg=new T.PlaneGeometry(PW,PH,22,30),p0=pg.attributes.position.array.slice();
  const pM=mat(0xffffff,.78,0,{map:pT,side:T.DoubleSide,envMapIntensity:.9}),paper=new T.Mesh(pg,pM);
  const bc=cv(512,724),bT=tex(bc),bk=mat(0xffffff,.8,0,{map:bT,side:T.BackSide});{const g=bc.getContext('2d');g.fillStyle='#f4f7fd';g.fillRect(0,0,512,724);g.translate(512,0);g.scale(-1,1);g.textAlign='center';g.direction='ltr';g.font=`700 76px ${FONT}`;g.fillStyle=BLUE;g.fillText('Billpad',256,388);}const paperB=new T.Mesh(pg,bk);pM.side=T.FrontSide;const pG=new T.Group();pG.add(paper,paperB);scene.add(pG);
  const pS=plane(1,1,flat(sT,{depthWrite:false}));pS.renderOrder=-1;pS.visible=false;scene.add(pS); // its shadow on the picture behind
  let bent=null;const bend=(k,k2=0)=>{const id=k.toFixed(3)+k2.toFixed(3);if(id===bent)return;bent=id;const a=pg.attributes.position;for(let i=0;i<a.count;i++){const x=p0[i*3],y=p0[i*3+1];let Y=y,z=0;if(Math.abs(k)>1e-3){const R=1/k,h=(y+PH/2);Y=-PH/2+R*Math.sin(h/R);z=R*(1-Math.cos(h/R));}z+=k2*(x*x)*.35;a.setXYZ(i,x,Y,z);}a.needsUpdate=true;pg.computeVertexNormals();};
  let sig='';const D={...o.data};
  const drawPaper=(typed,inv,ink)=>{
    const s=[typed.toFixed(3),inv,ink.toFixed(2),JSON.stringify(D)].join('|');if(s===sig)return;sig=s;
    const g=pc.getContext('2d'),W=1024,H=1448,m=84,S=rtl?W-m:m,E=rtl?m:W-m,st=rtl?'right':'left',en=rtl?'left':'right';g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H);
    const tx=(s,x,y,z,w,c,al,d)=>{g.direction=d||(rtl?'rtl':'ltr');g.textAlign=al;g.fillStyle=c;g.font=`${w} ${z}px ${FONT}`;g.fillText(s,x,y)};
    const bar=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,h/2);g.fill()};
    const cut=(s,a,b)=>{const k=seg(typed,a,b);return k>=1?s:s.slice(0,Math.floor(s.length*k))};
    g.fillStyle=BLUE;g.fillRect(0,0,W,20);
    g.fillStyle='#dbeafe';g.beginPath();g.roundRect(rtl?S-96:S,80,96,96,24);g.fill();tx((D.co||X.co).trim().charAt(0),rtl?S-48:S+48,150,56,700,BLUE,'center');
    tx(D.co||X.co,rtl?S-120:S+120,124,38,700,INK,st);bar(rtl?S-120-200:S+120,146,200,13,'#dbe3ef');
    tx(inv?X.inv:X.quo,E,142,74,700,BLUE,en);tx((inv?'INV':'QUO')+'-001',E,186,27,500,'#64748b',en,'ltr');
    g.fillStyle=BLUE;g.fillRect(m,226,W-2*m,4);
    tx(X.to,S,296,27,500,'#64748b',st);tx(cut(D.who||X.who,0,.22),S,342,38,600,INK,st);
    g.fillStyle='#f1f5fb';g.beginPath();g.roundRect(m,404,W-2*m,72,14);g.fill();tx(X.desc,rtl?S-26:S+26,451,28,600,'#475569',st);tx(X.price,rtl?E+26:E-26,451,28,600,'#475569',en);
    const desc=cut(D.item||X.item,.24,.6),z=desc.length>26?30:36;tx(desc,rtl?S-26:S+26,544,z,600,INK,st);
    if(typed>.62)tx(cut(o.money(D.price),.62,.78),rtl?E+26:E-26,544,36,600,INK,en,'ltr');
    g.fillStyle='#dce4ef';for(const y of[584,664,744])g.fillRect(m,y,W-2*m,2);
    for(const y of[624,704])bar(rtl?S-26-230:S+26,y-7,230,14,'#eef2f8');
    const tot=typed>=.8,rows=[[X.sub,o.money(D.price)],[X.tax+' '+D.tax+'%',o.money(o.taxOf(D))]];
    if(tot){rows.forEach(([a,b],i)=>{const y=822+i*58;tx(a,rtl?W*.58:W*.42,y,30,500,'#475569',st);tx(b,E,y,31,500,INK,en,'ltr')});
      const k=out(seg(typed,.86,1));g.globalAlpha=cl(k*1.6);g.fillStyle=BLUE;g.beginPath();const w=W*.58-m+20;g.roundRect(rtl?m-12:W-m-w+12,904,w,104,20);g.fill();tx(X.tot,rtl?W*.58-14:W*.42+14,970,36,700,'#fff',st);const tt=o.money(D.price+o.taxOf(D)),room=w-76-g.measureText(X.tot).width;let tz=42;g.font=`700 ${tz}px ${FONT}`;tz=Math.min(42,Math.floor(tz*room/g.measureText(tt).width));tx(tt,rtl?E+14:E-14,972,tz,700,'#fff',en,'ltr');g.globalAlpha=1;}
    if(typed>=1){// signature
      const q=rtl?610:140;g.strokeStyle=INK;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(q,1210);g.bezierCurveTo(q+40,1120,q+72,1130,q+58,1200);g.bezierCurveTo(q+44,1268,q+110,1190,q+128,1170);g.bezierCurveTo(q+150,1150,q+128,1236,q+166,1204);g.bezierCurveTo(q+190,1184,q+206,1184,q+252,1192);g.stroke();
      bar(q-12,1252,290,4,'#cbd5e1');}
    bar(W/2-190,1372,380,12,'#eef2f8');
    if(ink>0){g.save();g.translate(rtl?330:700,1180);g.rotate(-.2);g.globalAlpha=.9*ink;g.strokeStyle=g.fillStyle='#1d4ed8';g.lineWidth=11;g.beginPath();g.arc(0,0,146,0,7);g.stroke();g.lineWidth=4;g.beginPath();g.arc(0,0,122,0,7);g.stroke();
      let n=(D.co||X.co),fz=46;g.font=`700 ${fz}px ${FONT}`;while(g.measureText(n).width>214&&fz>20)g.font=`700 ${--fz}px ${FONT}`;g.textAlign='center';g.direction=rtl?'rtl':'ltr';g.fillText(n,0,16);g.fillRect(-70,44,140,5);g.fillRect(-70,-52,140,5);g.restore();}
    pT.needsUpdate=true;
  };

  // stamp ------------------------------------------------------------------
  const stamp=new T.Group();{const wood=mat(0xe2a868,.42,0),dk=mat(0x0f172a,.3,.1),br=mat(0xffd36b,.25,.75),L=(p,m)=>new T.Mesh(new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),48),m);
    stamp.add(L([[0,2.02],[.16,2],[.29,1.9],[.34,1.74],[.31,1.58],[.2,1.42],[.13,1.22],[.12,.95],[.15,.74],[.25,.58],[.38,.5],[.4,.44],[0,.44]],wood),L([[0,.45],[.42,.45],[.44,.42],[.44,.35],[.42,.32],[0,.32]],br),L([[0,.33],[.44,.33],[.46,.3],[.46,.1],[.44,.08],[0,.08]],dk),L([[0,.09],[.43,.09],[.43,0],[0,0]],mat(0x1d4ed8,.7)));scene.add(stamp);}

  // phone ------------------------------------------------------------------
  const loader=new T.TextureLoader(),pic=(u,fit)=>{const m=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});const done=new Promise(ok=>loader.load(u,x=>{tex(x);if(fit)fit(x);m.map=x;m.needsUpdate=true;need=true;ok()},undefined,ok));waits.push(done);return m};
  const waits=[];let need=true;
  const roundPlane=(w,h,ra)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+ra,y);s.lineTo(x+w-ra,y);s.quadraticCurveTo(x+w,y,x+w,y+ra);s.lineTo(x+w,y+h-ra);s.quadraticCurveTo(x+w,y+h,x+w-ra,y+h);s.lineTo(x+ra,y+h);s.quadraticCurveTo(x,y+h,x,y+h-ra);s.lineTo(x,y+ra);s.quadraticCurveTo(x,y,x+ra,y);const g=new T.ShapeGeometry(s,10),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-x)/w,(p.getY(i)-y)/h);return g};
  const phone=new T.Group(),body=mat(0x0b1226,.32,.55);{const b=rb(1.56,3.2,.17,.082,body,6);phone.add(b);const f=new T.Mesh(roundPlane(1.5,3.14,.2),mat(0x05070f,.2,.1));f.position.z=.0865;phone.add(f);}
  const chat=cv(720,1504),chT=tex(chat),scr=new T.Mesh(roundPlane(1.4,2.93,.16),new T.MeshBasicMaterial({map:chT,toneMapped:false}));scr.position.z=.089;phone.add(scr);
  const appScr=new T.Mesh(roundPlane(1.4,2.93,.16),pic(o.img+'m-home.webp',x=>{const a=(x.image.width/x.image.height)/(1.4/2.93);if(a<1){x.repeat.set(1,a);x.offset.set(0,1-a)}}));appScr.position.z=.0905;phone.add(appScr);
  const isl=new T.Mesh(roundPlane(.4,.1,.05),new T.MeshBasicMaterial({color:0x05070f}));isl.position.set(0,1.37,.092);phone.add(isl);scene.add(phone);
  {const g=chat.getContext('2d');g.fillStyle='#e9e3da';g.fillRect(0,0,720,1504);g.fillStyle='#0b6156';g.fillRect(0,0,720,214);g.fillStyle='#ffffff33';g.beginPath();g.arc(rtl?628:92,150,42,0,7);g.fill();g.fillStyle='#fff';g.font=`600 40px ${FONT}`;g.direction=rtl?'rtl':'ltr';g.textAlign=rtl?'right':'left';g.textBaseline='middle';g.fillText(o.data.who||X.who,rtl?564:156,150);g.textAlign='center';g.fillStyle='#fff';g.beginPath();g.roundRect(24,1390,572,82,41);g.fill();g.fillStyle='#0b8a72';g.beginPath();g.arc(652,1431,41,0,7);g.fill();}
  const bubble=(w,h,dr)=>{const k=440,c=cv(Math.round(w*k),Math.round(h*k)),g=c.getContext('2d');g.scale(k/100,k/100);dr(g,w*100,h*100);const m=plane(w,h,flat(tex(c)));m.renderOrder=3;phone.add(m);return m};
  const txt=(g,s,x,y,z,w,c,al)=>{g.direction=rtl?'rtl':'ltr';g.textAlign=al||(rtl?'right':'left');g.fillStyle=c;g.font=`${w} ${z}px ${FONT}`;g.fillText(s,x,y)};
  const box=(g,x,y,w,h,ra,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,ra);g.fill()};
  const tickB=(g,x,y,c)=>{g.strokeStyle=c;g.lineWidth=1.5;g.lineCap=g.lineJoin='round';for(const d of[0,4]){g.beginPath();g.moveTo(x+d,y);g.lineTo(x+d+3,y+3);g.lineTo(x+d+9,y-5);g.stroke()}};
  const b1=bubble(1.12,1.12,(g,w,h)=>{box(g,0,0,w,h,9,'#d8f8cd');box(g,5,5,w-10,74,6,'#fff');box(g,5,5,w-10,3,1,BLUE);const s=rtl?w-14:14,e=rtl?14:w-14;txt(g,X.quo,e,24,11,700,BLUE,rtl?'left':'right');box(g,rtl?s-12:s,14,12,12,3,'#dbeafe');for(const y of[36,45,54])box(g,14,y,w-28,2.4,1.2,'#e2e8f0');box(g,rtl?14:w-60,62,46,10,3,BLUE);box(g,8,86,15,18,3,'#ef4444');g.direction='ltr';txt(g,'PDF',15.5,97.5,6,700,'#fff','center');g.textAlign='left';g.direction='ltr';g.fillStyle=INK;g.font=`600 8.500px ${FONT}`;g.fillText('QUO-001.pdf',28,98);tickB(g,w-20,101,'#2b9fd8')});
  const lines=(g,s,w,z)=>{g.font=`500 ${z}px ${FONT}`;const L=[];let l='';for(const x of s.split(' ')){const q=l?l+' '+x:x;if(g.measureText(q).width>w&&l){L.push(l);l=x}else l=q}L.push(l);return L};
  const b2=bubble(.86,.3,(g,w,h)=>{box(g,0,0,w,h,9,'#fff');let z=11.5;g.font=`600 ${z}px ${FONT}`;while(g.measureText(X.ok).width>w-20)g.font=`600 ${z-=.5}px ${FONT}`;txt(g,X.ok,rtl?w-10:10,19,z,600,INK)});
  const b3=bubble(1.16,.78,(g,w,h)=>{box(g,0,0,w,h,9,'#d8f8cd');lines(g,X.rem,w-20,10.5).forEach((l,i)=>txt(g,l,rtl?w-10:10,19+i*15.5,10.5,500,INK));tickB(g,w-20,h-6,'#2b9fd8')});

  // calendar ---------------------------------------------------------------
  const cal=new T.Group(),cw=1.5,ch=1.62;{const b=rb(cw+.1,ch+.12,.1,.05,mat(0x0f172a,.35,.1));b.position.set(0,ch/2+.08,-.09);cal.add(b);for(const x of[-.42,.42]){const t=new T.Mesh(new T.TorusGeometry(.085,.022,10,28),mat(0xd8e2f4,.2,.9));t.position.set(x,ch+.06,0);t.rotation.y=Math.PI/2;cal.add(t)}const q=rb(cw*.8,.06,.9,.03,mat(0x0f172a,.35,.1));q.position.set(0,.03,-.1);cal.add(q);scene.add(cal)}
  const dayT=n=>{const c=cv(384,414),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,384,414);g.fillStyle=n>=20?'#dc2626':BLUE;g.fillRect(0,0,384,92);txt(g,X.day,192,62,42,600,'#fff','center');txt(g,String(n),192,316,212,700,n>=20?'#dc2626':INK,'center');return tex(c)};
  const days=[1,5,10,15,20,25],leaf=days.map((n,i)=>{const g=new T.Group(),m=plane(cw,ch,new T.MeshStandardMaterial({map:dayT(n),roughness:.8,side:T.DoubleSide}));m.position.y=-ch/2;g.add(m);g.position.set(0,ch+.05,.012*(days.length-i));cal.add(g);return g});

  // coins ------------------------------------------------------------------
  const N=25,PER=[8,7,10],split=()=>{const p=Math.max(1,D.price),w=D.w??Math.round(p*.32),g=D.g??Math.round(p*.28);let a=Math.round(N*w/p),b=Math.round(N*g/p);if(w>0&&!a)a=1;if(g>0&&!b)b=1;if(a+b>N){const k=N/(a+b);a=Math.min(N,Math.round(a*k));b=N-a}PER[0]=a;PER[1]=b;PER[2]=N-a-b;return[w,g,D.price-w-g]},cg=new T.CylinderGeometry(.43,.43,.125,56),cf=cv(256,256);{const g=cf.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.strokeStyle='#c9c9c9';g.lineWidth=9;g.beginPath();g.arc(128,128,106,0,7);g.stroke();g.lineWidth=22;g.lineCap='round';g.strokeStyle='#bdbdbd';g.beginPath();g.moveTo(92,166);g.lineTo(118,90);g.moveTo(138,166);g.lineTo(164,90);g.stroke()}
  const cm=[mat(0xffbe2e,.38,.35),mat(0xffd257,.36,.3,{map:tex(cf)}),mat(0xffbe2e,.38,.35)],coins=new T.InstancedMesh(cg,cm,N);coins.frustumCulled=false;scene.add(coins);
  const pads=PER.map((n,i)=>{const p=new T.Mesh(new T.CylinderGeometry(.58,.6,.07,56),mat([0x93b7ff,0x93b7ff,0x22c55e][i],.45));scene.add(p);return p});
  let labSig='';const labs=PER.map(()=>{const c=cv(512,230),m=plane(1.36,.61,flat(tex(c)));m.renderOrder=4;m.userData.c=c;scene.add(m);return m});
  const drawLabs=()=>{const v=split(),s=v.join()+D.cur;if(s===labSig)return;labSig=s;labs.forEach((m,i)=>{const c=m.userData.c,g=c.getContext('2d');g.clearRect(0,0,512,230);const bad=i===2&&v[2]<0;txt(g,bad?X.loss:X.parts[i],256,84,56,600,bad?'#fecaca':i===2?'#bbf7d0':'#dbe7ff','center');g.direction='ltr';let z=72;g.font=`700 ${z}px ${FONT}`;const q=o.money(v[i],1);while(g.measureText(q).width>500)g.font=`700 ${--z}px ${FONT}`;g.fillStyle=bad?'#fecaca':i===2?'#4ade80':'#fff';g.textAlign='center';g.fillText(q,256,172);m.material.map.needsUpdate=true})};

  // laptop -----------------------------------------------------------------
  const lap=new T.Group(),lid=new T.Group();{const al=mat(0xcfd8e8,.34,.75),b=rb(4.5,.13,2.9,.06,al);b.position.set(0,.075,0);lap.add(b);const kc=cv(1024,360),kx=kc.getContext('2d');kx.fillStyle='#aab6cb';kx.fillRect(0,0,1024,360);kx.fillStyle='#141c2e';for(let y=0;y<5;y++)for(let x=0;x<14;x++){if(y===4&&x>3&&x<9){if(x===4){kx.beginPath();kx.roundRect(4*73+5,y*72+5,5*73-8,62,9);kx.fill()}continue}kx.beginPath();kx.roundRect(x*73+5,y*72+5,65,62,9);kx.fill()}const k=plane(3.95,1.36,mat(0xffffff,.6,0,{map:tex(kc)}));k.rotation.x=-Math.PI/2;k.position.set(0,.146,-.45);lap.add(k);const tp=rb(1.3,.012,.72,.005,mat(0xb7c2d6,.4,.6));tp.position.set(0,.142,.86);lap.add(tp);const l=rb(4.5,2.9,.09,.044,al);l.position.y=1.45;lid.add(l);const f=new T.Mesh(roundPlane(4.42,2.82,.1),mat(0x05070f,.25,.1));f.position.set(0,1.45,.047);lid.add(f);const s=new T.Mesh(roundPlane(4.24,2.65,.05),pic(o.img+'d-costs.webp'));s.position.set(0,1.45,.05);lid.add(s);lid.position.set(0,.14,-1.42);lap.add(lid);scene.add(lap)}

  // helper -----------------------------------------------------------------
  const bot=new T.Group(),head=new T.Group();let eyes=[],mouth;{const bl=mat(0x2f6df2,.34,.05),nv=mat(0x0b1226,.22,.1);head.add(rb(1.5,1.36,1.1,.4,bl,8));const v=rb(1.16,.82,.16,.075,nv,6);v.geometry=new RoundedBoxGeometry(1.16,.82,.2,6,.1);v.position.z=.52;head.add(v);const w=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});for(const x of[-.24,.24]){const e=new T.Mesh(new T.CapsuleGeometry(.065,.08,6,16),w);e.scale.z=.4;e.position.set(x,.07,.625);head.add(e);eyes.push(e)}mouth=new T.Mesh(new T.CapsuleGeometry(.03,.17,6,14),new T.MeshBasicMaterial({color:0x8db4ff,toneMapped:false}));mouth.rotation.z=Math.PI/2;mouth.scale.z=.4;mouth.position.set(0,-.2,.625);head.add(mouth);for(const s of[-1,1]){const e=rb(.16,.42,.42,.078,nv);e.position.x=s*.79;head.add(e)}const a=new T.Mesh(new T.CylinderGeometry(.028,.028,.26,12),nv);a.position.y=.78;head.add(a);const q=new T.Mesh(new T.SphereGeometry(.1,24,16),mat(0xffffff,.3));q.position.y=.95;head.add(q);head.position.y=1.72;bot.add(head);const b=rb(.92,.78,.72,.3,bl,8);b.position.y=.62;bot.add(b);const c=rb(.42,.3,.06,.028,mat(0xffffff,.4));c.position.set(0,.66,.36);bot.add(c);const arm=s=>{const g=new T.Group(),m=new T.Mesh(new T.CapsuleGeometry(.1,.32,6,16),nv);m.position.y=-.2;g.add(m);g.position.set(s*.5,.88,.02);bot.add(g);return g};bot.userData.a=[arm(-1),arm(1)];scene.add(bot)}

  // time line --------------------------------------------------------------
  const sd=rtl?-1:1,M=new T.Matrix4(),Q=new T.Quaternion(),E3=new T.Euler(),V=new T.Vector3(),S1=new T.Vector3(1,1,1);
  let W=1,H=1,last='';
  const fit=()=>cam.aspect<1.15?1:0;
  function pose(t,time,x={}){
    const f=fit(),idle=o.film?1:x.idle??1,w=Math.sin(time*1.1)*.05*idle,w2=Math.sin(time*.8+1)*.05*idle,mx=(x.mx||0),my=(x.my||0);
    // camera: [t, x,y,z, lookX, lookY]
    const c=track(t,[[0,0,2.15,9.6,0,1.72],[1,0,1.95,8.8,0,1.68],[2,.15*sd,1.95,8.7,.05*sd,1.72],[3,0,3.1,8.9,0,1.5],[4,0,2.2,9.4,0,1.5],[5,0,2.5,9.3,0,1.42],[6,0,2.5,11.4,0,1.55],[7,0,1.95,8.6,0,1.55]]);
    const z=f?[1.06,1.02,1.02,1.08,1.12,1.02,1.28]:[1,1,1,1,1,1,1],zz=t>6?1:mix(z[Math.floor(cl(t,0,6))],z[Math.min(6,Math.floor(cl(t,0,6))+1)],sm(t%1))*(x.far?track(t,[[2,1.04],[3,1.04],[4,1.36],[5,1.3],[6,1.5]])[0]:1);
    cam.position.set(c[0]+mx*.5,c[1]+my*.25,c[2]*zz);cam.lookAt(c[3],c[4],0);
    // paper: x y z rx ry rz scale
    const p=track(t,[[0,0,1.8,.2,-.12,-.46*sd,.06*sd,1.08],[.75,0,1.72,.3,-.03,0,0,1.02],[1.02,0,1.72,.3,-.03,0,0,1.02],[1.5,-.5*sd,2.3,1.1,-.55,.5*sd,-.2*sd,.6],[1.78,.1*sd,1.75,.6,-.1,.05*sd,0,.2],[2.3,.1*sd,1.75,.3,-.1,.1*sd,0,.2],[2.36,-3.2*sd,2.6,1,-.6,.7*sd,.3*sd,.9],[2.62,0,1.3,.2,-.62,.12*sd,.02*sd,1],[3.15,0,1.3,.2,-.62,.12*sd,.02*sd,1],[3.7,-1.75*sd,1.66,-.9,-.12,.42*sd,0,.84],[4.2,-1.75*sd,1.66,-.9,-.12,.42*sd,0,.84],[4.6,0,3.5,-1.5,-.35,0,0,.8],[5,0,5.7,-2,-.4,0,0,.8],[6,0,6.5,-2,-.4,0,0,.8]]);
    const hit=t>2.8&&t<3.02?Math.sin(seg(t,2.8,3.02)*Math.PI*3)*(1-seg(t,2.8,3.02))*.05:0,hov=1-seg(t,1,1.3);
    pG.position.set(p[0],p[1]+w*hov-hit,p[2]);pG.rotation.set(p[3]+my*.06*hov,p[4]+mx*.16*hov+w2*.5*hov,p[5]);pG.scale.setScalar(p[6]);
    // in front of the people: smaller, between the text and the face (on a phone: low, on the side)
    const pk=(x.on||0)*(1-seg(t,1.15,1.5));if(pk>0){const vw=2*(cam.position.z-p[2])*Math.tan(cam.fov*Math.PI/360)*cam.aspect,a=(x.turn||0)%1*Math.PI*2;
      pG.position.x+=pk*vw*(x.far?-.24:.245)*sd;pG.position.y+=pk*(x.far?-.24:-1.02);pG.position.z+=pk*.2;pG.rotation.y+=(a+pk*.24)*sd;pG.rotation.z-=pk*.05*sd;pG.scale.setScalar(p[6]*(1-pk*(x.far?.3:.33)));
      const s=pG.scale.x,a2=Math.abs(Math.cos(pG.rotation.y));pS.position.set(pG.position.x+.12*sd,pG.position.y-.2,pG.position.z-.75);pS.scale.set(PW*s*(.5+a2)*1.45,PH*s*1.5,1);pS.material.opacity=pk*.85;}pS.visible=pk>0;
    pG.visible=!(t>1.8&&t<2.31)&&t<5.05;const cu=seg(t,1.02,1.5)*(1-seg(t,1.62,1.8))+seg(t,2.31,2.36)*(1-seg(t,2.42,2.62));bend(.07+.05*Math.sin(time*.9)*hov*idle+cu*.62,.03+cu*.1);
    drawPaper(x.typed??1,t>=2.8?1:0,cl(seg(t,2.8,2.83)));
    // stamp
    const s=track(t,[[2.3,1.6*sd,5.6,2.2],[2.62,.42*sd,2.6,1.5],[2.72,.42*sd,2.7,1.55],[2.8,.42*sd,.62,.62],[2.86,.42*sd,.62,.62],[3.05,1.1*sd,2.7,1.8],[3.4,3*sd,5.8,2]]);
    stamp.visible=t>2.3&&t<3.4;stamp.position.set(s[0],s[1],s[2]);stamp.rotation.set(Math.PI/2-.62-.02,0,-.12*sd);stamp.rotation.order='YXZ';
    // phone
    const h=track(t,[[1,2.2*sd,-3.2,.2,0,-.9*sd,1],[1.55,.1*sd,1.78,.2,-.04,-.3*sd,1.06],[2.12,.1*sd,1.78,.2,-.04,-.12*sd,1.06],[2.42,3.6*sd,1.2,-.4,0,-.9*sd,1.06],[3.2,4*sd,1.7,-.2,0,-.9*sd,.95],[3.65,1.5*sd,1.66,.35,-.04,-.34*sd,.98],[4.2,1.5*sd,1.66,.35,-.04,-.26*sd,.98],[4.6,4.4*sd,1.2,-.2,0,-1*sd,.95],[5.2,4.6*sd,1,1.4,0,-1*sd,.8],[5.75,(f?1.45:2.25)*sd,1.02,1.75,-.05,-.32*sd,.62]]);
    phone.visible=t>1&&(t<2.42||t>3.2&&t<4.6||t>5.2&&t<6.5);phone.position.set(h[0],h[1]+w*.5,h[2]);phone.rotation.set(h[3],h[4]+mx*.1,0);phone.scale.setScalar(h[5]);appScr.visible=t>5;
    const pop=(m,k,x0,y0)=>{m.visible=k>.01;const q=k<=0?.001:back(k);m.scale.setScalar(Math.max(.001,q));m.position.set(x0,y0,.098+.1*out(k))};
    const L=x=>x*sd;pop(b1,t<3?seg(t,1.74,1.86):0,L(.1),.42);pop(b2,t<3?seg(t,1.95,2.05):0,L(-.2),-.42);pop(b3,t>3&&t<4.7?seg(t,3.86,3.98):0,L(.08),.5);
    // calendar
    const kc=out(seg(t,3.15,3.5))*(1-seg(t,4.25,4.55));cal.visible=t>3.15&&t<4.55;cal.position.set(-.12*sd,mix(-2.6,0,kc),1.5);cal.rotation.y=.2*sd;cal.scale.setScalar(.86);
    const fl=seg(t,3.35,3.85)*(days.length-1);leaf.forEach((g,i)=>{const k=i===days.length-1?0:sm(cl(fl-i));g.rotation.x=-k*2.9;g.visible=k<.98});
    // coins
    drawLabs();const cx=[-1.55,0,1.55].map(v=>v*sd*(f?.86:1)),vis=t>4.3&&t<5.55;coins.visible=vis;let q=0;const end=seg(t,5.05,5.55);
    PER.forEach((n,i)=>{pads[i].visible=vis&&end<1;const up=out(seg(t,4.3,4.5));pads[i].position.set(cx[i],mix(-.4,.035,up)-end*3.4,.55);
      for(let j=0;j<n;j++,q++){const a=4.4+i*.09+j*.025,k=seg(t,a,a+.15),y=.135+j*.13,h0=5.2,yy=k<.82?mix(h0,y,Math.pow(k/.82,2)):y+Math.sin((k-.82)/.18*Math.PI)*.05;const jx=Math.sin(q*12.9)*.028,jz=Math.cos(q*7.7)*.028;V.set(cx[i]+jx,yy-end*3.4,.55+jz);E3.set((1-k)*2.4*Math.sin(q),q*1.3,(1-k)*2*Math.cos(q*2));Q.setFromEuler(E3);const s=k<=0?0:1;S1.setScalar(s);M.compose(V,Q,S1);coins.setMatrixAt(q,M)}});coins.instanceMatrix.needsUpdate=true;
    labs.forEach((m,i)=>{const k=seg(t,4.62+i*.1,4.76+i*.1)*(1-seg(t,5.05,5.2));m.visible=k>0;m.material.opacity=k;m.scale.setScalar(f?.98:1);m.position.set(cx[i],.135+PER[i]*.13+.42+(1-out(k))*.2,.6);m.quaternion.copy(cam.quaternion)});
    // laptop
    const kl=out(seg(t,5.25,5.65));lap.visible=t>5.2&&t<6.5;lap.position.set(0,mix(6.5,0,kl),0);lap.rotation.y=-.16*sd+mx*.08;lap.scale.setScalar(f?.86:1);lid.rotation.x=mix(1.52,-.2,sm(seg(t,5.42,5.9)));
    // helper
    const kb=back(seg(t,5.6,5.95));bot.visible=x.bot??t>5.6;const bx=x.botPos||[(f?-1.5:-2.75)*sd,0,1.5];bot.position.set(bx[0],mix(-2.8,0,x.bot?1:kb)+bx[1],bx[2]);bot.scale.setScalar(x.botS||(f?.62:.78));bot.rotation.y=(x.botR??.3*sd)+mx*.3;head.rotation.set(-my*.2+Math.sin(time*1.3)*.03,mx*.25+Math.sin(time*.7)*.08,Math.sin(time*.9)*.04);head.position.y=1.72+Math.sin(time*1.6)*.025;
    const bl=(time%3.7)<.12?.12:1;eyes.forEach(e=>e.scale.y=bl);mouth.scale.x=1+(x.talk||0)*1.9;const wa=x.wave??sm(seg(t,5.8,6));bot.userData.a[0].rotation.z=mix(-.25,sd>0?-.25:-2.5+Math.sin(time*6)*.25,wa);bot.userData.a[1].rotation.z=mix(.25,sd>0?2.5+Math.sin(time*6)*.25:.25,wa);
    // shadows
    setSh(sh.p,pG.position.x,pG.position.z,Math.max(0,pG.position.y-1.3*p[6])*1.6+.35,pG.visible?.9*(1-pk):0);setSh(sh.s,stamp.position.x,1.1,stamp.position.y*.8,0);setSh(sh.h,phone.position.x,phone.position.z,Math.max(0,phone.position.y-1.6*h[5])*2+.2,phone.visible&&h[1]>0?1:0);setSh(sh.c,cal.position.x,1.45,.1,kc);PER.forEach((n,i)=>setSh(sh.k[i],cx[i],.62,.1,vis?seg(t,4.4,4.55)*(1-end):0));setSh(sh.l,0,.1,.1,lap.visible?kl*kl:0);setSh(sh.b,bot.position.x,bot.position.z,.1,bot.visible?(x.bot?1:cl(kb)):0);
  }
  const sh={p:shadow(3,1.7),s:shadow(1.4,1),h:shadow(2.3,1.2),c:shadow(2.4,1.9),k:PER.map(()=>shadow(1.9,1.6)),l:shadow(6.6,4.6),b:shadow(1.9,1.5)};
  return{
    ready:Promise.all(waits),data:D,renderer:r,
    set(d){Object.assign(D,d);sig=labSig='';need=true},
    // side: how far the stage moves away from the text, as a part of the width (+ right) and of the height (+ up)
    size(w,h,dpr,side=0,up=0){W=w;H=h;r.setPixelRatio(dpr);r.setSize(w,h,false);cam.aspect=w/h;cam.fov=o.fov||(cam.aspect<1.15?28:28);cam.setViewOffset(w,h,-side*w,up*h,w,h);cam.updateProjectionMatrix();need=true},
    render(t,time,x){const id=[t.toFixed(4),x&&x.still?0:time,JSON.stringify(x||0)].join();if(id===last&&!need)return false;last=id;need=false;pose(t,time,x||{});r.render(scene,cam);return true},
    fov(v){cam.fov=v;cam.updateProjectionMatrix();need=true},
    dispose(){scene.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)[].concat(m.material).forEach(q=>q.dispose())});all.forEach(x=>x.dispose());scene.environment.dispose();r.dispose()}
  };
}
