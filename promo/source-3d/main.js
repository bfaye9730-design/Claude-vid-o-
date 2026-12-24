import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry as RB} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const c01=x=>Math.max(0,Math.min(1,x)),E=x=>1-Math.pow(1-c01(x),3),IO=x=>{x=c01(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const B=x=>{x=c01(x);return x==0?0:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const cuts=[[7.55,.2],[14.1,.2],[16.1,.3],[20.2,.9],[25.24,.9],[27.15,.9],[29.65,.9],[37.5,.4],[40.1,.3],[43,.2]];
const S=t=>t+cuts.reduce((a,c)=>a+(c[0]<=t?c[1]:0),0);
const DUR=56;window.DUR=DUR;
const V=(x,y,z)=>new T.Vector3(x,y,z);
// ---------- renderer
const R=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});
R.setSize(1080,1920,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const cam=new T.PerspectiveCamera(36,1080/1920,.05,120);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,envMapIntensity:.5,...o});
const mesh=(g,m,p=[0,0,0],r=[0,0,0],par)=>{const x=new T.Mesh(g,m);x.position.set(...p);x.rotation.set(...r);x.castShadow=x.receiveShadow=true;par&&par.add(x);return x};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// ---------- phone
function rr(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,1.5*Math.PI);return s}
const SW=780,SH=1690;
function mkPhone(){const g=new T.Group();
 const body=new T.ExtrudeGeometry(rr(.70,1.48,.115),{depth:.05,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:5,curveSegments:20});body.translate(0,0,-.025);
 mesh(body,M('#c9764a',{metalness:.85,roughness:.28,envMapIntensity:1.1}),[0,0,0],[0,0,0],g);
 mesh(new T.ShapeGeometry(rr(.705,1.485,.117),20),new T.MeshBasicMaterial({color:'#000'}),[0,0,.0395],[0,0,0],g).castShadow=false;
 const cv=document.createElement('canvas');cv.width=SW;cv.height=SH;const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;tx.generateMipmaps=true;
 const sg=new T.ShapeGeometry(rr(.67,1.45,.1),20),p=sg.attributes.position,uv=sg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/.67+.5,p.getY(i)/1.45+.5);
 const sm=mesh(sg,new T.MeshBasicMaterial({map:tx,toneMapped:false}),[0,0,.0405],[0,0,0],g);sm.castShadow=sm.receiveShadow=false;
 const back=new T.Group();g.add(back);mesh(new RB(.33,.33,.03,4,.012),M('#b7653b',{metalness:.5,roughness:.35}),[.15,.53,-.05],[0,0,0],back);
 [[.08,.6],[.08,.46],[.22,.53]].forEach(([x,y])=>{mesh(new T.CylinderGeometry(.052,.052,.03,24),M('#15161c',{metalness:.7,roughness:.15}),[x,y,-.072],[Math.PI/2,0,0],back)});
 mesh(new RB(.012,.17,.03,2,.005),M('#c9764a',{metalness:.85,roughness:.3}),[.367,.25,0],[0,0,0],g);
 g.userData={ctx:cv.getContext('2d'),tx};return g}
// ---------- 2D UI
let X;const txt=(s,x,y,z,c='#fff',w=600,al='left',f='Inter')=>{X.font=`${w} ${z}px "${f}"`;X.fillStyle=c;X.textAlign=al;X.fillText(s,x,y)};
const box=(x,y,w,h,r,c)=>{X.beginPath();X.roundRect(x,y,w,h,r);X.fillStyle=c;X.fill()};
const YEL='#ffd23f',BLU='#2f7bff',GRN='#30d158',RED='#ff3b46';
const hl=(x,y,w,h,k)=>{if(k<=0)return;X.save();X.globalAlpha=c01(k*2);X.strokeStyle=YEL;X.lineWidth=9;X.shadowColor=YEL;X.shadowBlur=26;const g=16*(1-E(k));X.beginPath();X.roundRect(x-g,y-g,w+2*g,h+2*g,30);X.stroke();X.restore()};
function bar(c='#fff'){txt('19:22',70,66,34,c,700);box(286,24,208,58,30,'#000');for(let i=0;i<4;i++)box(590+i*13,64-10-i*6,9,12+i*6,3,c);X.strokeStyle=c;X.lineWidth=3;X.beginPath();X.roundRect(660,40,52,26,8);X.stroke();box(665,45,34,16,4,c)}
const wall=()=>{let g=X.createLinearGradient(0,0,SW,SH);g.addColorStop(0,'#1d2a78');g.addColorStop(.5,'#6a3bd0');g.addColorStop(1,'#ff8a5c');X.fillStyle=g;X.fillRect(0,0,SW,SH)};
const face=(x,y,s,c)=>{X.save();X.translate(x,y);X.scale(s/100,s/100);X.strokeStyle=c;X.lineWidth=7;X.lineCap='round';X.lineJoin='round';const q=[[1,1],[-1,1],[1,-1],[-1,-1]];q.forEach(([a,b])=>{X.beginPath();X.moveTo(-46*a,-24*b);X.lineTo(-46*a,-34*b);X.quadraticCurveTo(-46*a,-46*b,-34*a,-46*b);X.lineTo(-24*a,-46*b);X.stroke()});X.beginPath();X.moveTo(-20,-16);X.lineTo(-20,-6);X.moveTo(20,-16);X.lineTo(20,-6);X.moveTo(2,-16);X.lineTo(2,6);X.lineTo(-5,6);X.moveTo(-18,20);X.quadraticCurveTo(0,34,18,20);X.stroke();X.restore()};
const padlock=(x,y,s,c,open=0)=>{X.save();X.translate(x,y);X.scale(s/100,s/100);X.strokeStyle=c;X.lineWidth=12;X.beginPath();X.arc(0,-22-open*14,22,Math.PI,0);X.lineTo(22,0-open*14);X.moveTo(-22,-22-open*14);X.lineTo(-22,0);X.stroke();box(-36,-6,72,56,12,c);X.restore()};
const KEY=['1','2','3','4','5','6','7','8','9','','0',''],CODE='258014';
function ui_pin(n,press,{title='Saisir le code',bad=0,dark=0}={}){if(dark){X.fillStyle='#0b0d18';X.fillRect(0,0,SW,SH)}else{wall();X.fillStyle='#0a0d2488';X.fillRect(0,0,SW,SH)}bar();padlock(390,185,70,'#fff');txt(title,390,330,50,'#fff',700,'center');
 for(let i=0;i<6;i++){X.beginPath();X.arc(390+(i-2.5)*62,410,17,0,7);X.lineWidth=4;X.strokeStyle='#fff';X.stroke();if(i<n){X.fillStyle=bad?RED:'#fff';X.fill()}}
 KEY.forEach((k,i)=>{if(!k)return;const x=170+(i%3)*220,y=620+Math.floor(i/3)*215,on=press===k;X.beginPath();X.arc(x,y,on?98:88,0,7);X.fillStyle=on?'#ffffffee':'#ffffff30';X.fill();txt(k,x,y+27,78,on?'#111':'#fff',500,'center')})}
const pin=(t,a,d)=>{const k=(t-a)/d*6,n=Math.max(0,Math.min(6,Math.floor(k)+1));return k<0?[0,null]:[n,k<6&&k%1<.65?CODE[n-1]:null]};
const L0=()=>{X.fillStyle='#0a0b10';X.fillRect(0,0,SW,SH)};
function ic(x,y,c,d){box(x,y,62,62,15,c);d&&d(x+31,y+31)}
const chev=(x,y)=>{X.strokeStyle='#6b7080';X.lineWidth=5;X.beginPath();X.moveTo(x,y-12);X.lineTo(x+12,y);X.lineTo(x,y+12);X.stroke()};
const glyph=s=>(x,y)=>txt(s,x,y+14,38,'#fff',800,'center');
function ui_set(sc,k,press){L0();X.save();X.translate(0,-sc);txt('Réglages',44,210,74,'#fff',800);
 const gs=[[['Wi-Fi',BLU,'W'],['Bluetooth',BLU,'B'],['Données cellulaires',GRN,'D']],[['Notifications',RED,'N'],['Sons',RED,'S'],['Concentration','#6e5cff','C']],[['Général','#777c8c','G'],['Accessibilité',BLU,'A'],['Appareil photo','#777c8c','P'],['Écran d’accueil',BLU,'E']],[['Face ID et code',GRN,'F'],['SOS d’urgence',RED,'!'],['Confidentialité',BLU,'P'],['Batterie',GRN,'B']]];
 let y=260;gs.forEach((g,gi)=>{box(34,y,712,g.length*118,34,'#1c1e27');g.forEach((r,i)=>{const yy=y+i*118;if(press&&gi==3&&i==0)box(34,yy,712,118,30,'#3a3f52');ic(66,yy+28,r[1],r[2]=='F'?(a,b)=>face(a,b,42,'#fff'):glyph(r[2]));txt(r[0],156,yy+73,40);chev(698,yy+59);if(i){X.fillStyle='#ffffff14';X.fillRect(156,yy,590,2)}});if(gi==3)hl(34,y,712,118,k);y+=g.length*118+44});
 X.restore();box(0,0,SW,100,0,'#0a0b10');bar()}
const tog=(x,y,k)=>{box(x,y,118,68,34,k>.5?GRN:'#4a4e5c');X.beginPath();X.arc(x+34+50*k,y+34,29,0,7);X.fillStyle='#fff';X.fill()};
function ui_face(sc,k,press){L0();X.save();X.translate(0,-sc);txt('Face ID et code',390,190,44,'#fff',700,'center');
 box(34,240,712,4*112,34,'#1c1e27');['Déverrouiller l’iPhone','Apple Pay','Remplissage auto','App Store'].forEach((s,i)=>{txt(s,66,240+i*112+70,38);tog(600,240+i*112+22,1)});
 box(34,740,712,224,34,'#1c1e27');txt('Configurer une autre apparence',66,810,36,BLU);txt('Réinitialiser Face ID',66,922,36,RED);
 box(34,1010,712,224,34,'#1c1e27');txt('Désactiver le code',66,1080,38,BLU);txt('Changer le code',66,1192,38,BLU);
 box(34,1290,712,150,34,press?'#3a3f52':'#1c1e27');txt('Protection en cas de vol',66,1356,40,'#fff',700);txt('de l’appareil',66,1408,40,'#fff',700);chev(698,1365);hl(34,1290,712,150,k);
 txt('Autoriser l’accès en mode verrouillé',44,1540,32,'#8b90a2');box(34,1570,712,560,34,'#1c1e27');['Centre de notifications','Centre de contrôle','Siri','Répondre par message','Portefeuille'].forEach((s,i)=>{txt(s,66,1640+i*112,38);tog(600,1592+i*112,i%2)});
 X.restore();box(0,0,SW,100,0,'#0a0b10');bar()}
function ui_prot(on,kT,op,kO){L0();bar();txt('Protection en cas de vol',390,190,46,'#fff',700,'center');box(330,240,120,120,30,BLU);padlock(390,300,74,'#fff');
 box(34,410,712,130,34,'#1c1e27');txt('Protection en cas',66,466,38,'#fff',700);txt('de vol',66,512,38,'#fff',700);tog(596,441,on);hl(34,410,712,130,kT);
 if(op>0){X.globalAlpha=op;txt('EXIGER UN DÉLAI DE SÉCURITÉ',50,626,32,'#8b90a2',700);box(34,656,712,280,34,'#1c1e27');txt('Loin des lieux familiers',66,740,42);txt('Toujours',66,880,42,'#fff',700);X.fillStyle='#ffffff18';X.fillRect(66,795,680,2);const ck=kO>0?880:740;X.strokeStyle=BLU;X.lineWidth=9;X.lineCap='round';X.beginPath();X.moveTo(664,ck-16);X.lineTo(680,ck+2);X.lineTo(708,ck-34);X.stroke();hl(34,798,712,138,kO);X.globalAlpha=1;}}
function ui_msg(col,ico,a,b,c,sub='#c3c9dd'){let g=X.createRadialGradient(390,600,40,390,700,1100);g.addColorStop(0,col);g.addColorStop(1,'#05060c');X.fillStyle=g;X.fillRect(0,0,SW,SH);bar();X.translate(0,-130);ico();txt(a,390,860,76,'#fff',900,'center','Inter Display');b&&txt(b,390,950,46,sub,600,'center');c&&txt(c,390,1010,46,sub,600,'center')}
const crossI=(x,y,s)=>{X.beginPath();X.arc(x,y,s,0,7);X.fillStyle=RED;X.fill();X.strokeStyle='#fff';X.lineWidth=s*.2;X.lineCap='round';const q=s*.38;X.beginPath();X.moveTo(x-q,y-q);X.lineTo(x+q,y+q);X.moveTo(x+q,y-q);X.lineTo(x-q,y+q);X.stroke()};
// ---------- materials & props
const glv=M('#23252f',{roughness:.75}),skin=M('#e0a27c'),hood=M('#2c3350',{roughness:.9}),darkF=M('#0a0b14',{roughness:1});
function mkHand(){const g=new T.Group();mesh(new RB(.52,.62,.24,5,.1),glv,[.52,0,-.05],[0,0,0],g);
 for(let i=0;i<4;i++){const y=.27-i*.175;mesh(new T.CapsuleGeometry(.082,.3,6,12),glv,[.2,y,.1],[0,0,Math.PI/2-.05*(i-1.5)],g);mesh(new T.SphereGeometry(.083,14,10),glv,[.0,y,.09],[0,0,0],g)}
 mesh(new T.CapsuleGeometry(.09,.36,6,12),glv,[.22,.42,-.12],[0,0,.9],g);mesh(new T.CylinderGeometry(.2,.24,.18,20),M('#ffd23f',{roughness:.7}),[.86,0,-.05],[0,0,Math.PI/2],g);
 mesh(new T.CylinderGeometry(.22,.34,3.2,20),hood,[2.5,0,-.05],[0,0,Math.PI/2],g);return g}
function mkThief(){const g=new T.Group();mesh(new T.LatheGeometry([[0,0],[.95,0],[1.0,.5],[.86,1.2],[.55,1.75],[.3,1.95],[0,1.98]].map(p=>new T.Vector2(...p)),36),hood,[0,0,0],[0,0,0],g);
 const h=new T.Group();h.position.y=2.35;g.add(h);mesh(new T.SphereGeometry(.68,36,28),hood,[0,0,0],[0,0,0],h).scale.set(1,1.08,1);
 mesh(new T.ConeGeometry(.3,.5,24),hood,[0,.66,-.22],[-.6,0,0],h);
 mesh(new T.SphereGeometry(.55,32,24),darkF,[0,-.02,.2],[0,0,0],h).scale.set(1,1.02,1);mesh(new T.TorusGeometry(.55,.085,12,40),M('#3a4468',{roughness:.9}),[0,0,.3],[0,0,0],h);
 const eyes=[];[-.2,.2].forEach(x=>{const e=new T.Group();e.position.set(x,.06,.72);h.add(e);const w=mesh(new T.SphereGeometry(.14,20,16),new T.MeshBasicMaterial({color:'#fff'}),[0,0,0],[0,0,0],e);w.scale.set(1,1.15,.45);const p=mesh(new T.SphereGeometry(.068,14,12),new T.MeshBasicMaterial({color:'#080810'}),[0,-.05,.05],[0,0,0],e);p.scale.z=.4;const lid=mesh(new RB(.32,.09,.09,3,.03),M('#3a4468'),[0,.13,.05],[0,0,x>0?.32:-.32],e);eyes.push({e,p,lid})});
 [-1,1].forEach(s=>mesh(new T.CylinderGeometry(.022,.022,.6,8),M('#f3ead8'),[s*.16,1.45-.0,.74],[.12,0,0],g));
 g.userData={h,eyes};return g}
const light=(sc,k=1)=>{sc.environment=env;const d=new T.DirectionalLight('#fff',2.2*k);d.position.set(3,7,5);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-6,right:6,top:7,bottom:-5,near:.5,far:24});d.shadow.bias=-.0006;d.shadow.normalBias=.02;sc.add(d);return d};
// ---------- café
const cafe=new T.Scene();cafe.background=new T.Color('#151a45');cafe.fog=new T.Fog('#1c2258',9,26);cafe.environmentIntensity=.55;
{const d=light(cafe,.9);d.color.set('#ffd9b0');const p=new T.PointLight('#5f7bff',30,14);p.position.set(-4,3,2);cafe.add(p);const q=new T.PointLight('#ff9a4a',38,12);q.position.set(2.5,3.6,-2.6);cafe.add(q);
 const fl=tex(512,512,(x)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#4a4f86':'#3a3f73';x.fillRect(i*64,j*64,62,62)}});fl.wrapS=fl.wrapT=T.RepeatWrapping;fl.repeat.set(5,5);mesh(new T.PlaneGeometry(40,40),M('#fff',{map:fl}),[0,-2.2,0],[-Math.PI/2,0,0],cafe);
 const wd=tex(1024,1024,(x)=>{x.fillStyle='#b8733f';x.fillRect(0,0,1024,1024);for(let i=0;i<8;i++){x.fillStyle=['#c17d48','#ad6a38','#c98850','#b57240'][i%4];x.fillRect(0,i*128,1024,125);x.strokeStyle='#8a4f2733';x.lineWidth=3;for(let j=0;j<5;j++){x.beginPath();x.moveTo(0,i*128+14+j*24);x.bezierCurveTo(300,i*128+j*24+(j*37%30),700,i*128+j*24-6,1024,i*128+18+j*24);x.stroke()}}});
 mesh(new T.CylinderGeometry(2,2,.12,64),[M('#8a5230'),M('#fff',{map:wd,roughness:.5}),M('#8a5230')],[0,-.06,0],[0,.4,0],cafe);mesh(new T.CylinderGeometry(.09,.09,2.1,16),M('#1c1e2a'),[0,-1.15,0],[0,0,0],cafe);mesh(new T.CylinderGeometry(.75,.85,.08,32),M('#1c1e2a'),[0,-2.16,0],[0,0,0],cafe);
 const cup=new T.Group();cup.position.set(-1.08,0,.1);cafe.add(cup);const wh=M('#fff6ea',{roughness:.3});mesh(new T.CylinderGeometry(.46,.3,.05,40),wh,[0,.025,0],[0,0,0],cup);mesh(new T.LatheGeometry([[0,.05],[.18,.05],[.27,.2],[.31,.42],[.29,.42],[.24,.2],[0,.12]].map(p=>new T.Vector2(...p)),40),wh,[0,0,0],[0,0,0],cup);mesh(new T.CylinderGeometry(.285,.27,.02,36),M('#6b3a1c',{roughness:.3}),[0,.36,0],[0,0,0],cup);mesh(new T.TorusGeometry(.11,.03,10,24),wh,[-.33,.25,0],[0,0,0],cup);
 const cr=new T.Group();cr.position.set(1.12,.05,.55);cafe.add(cr);mesh(new T.CylinderGeometry(.55,.4,.05,40),M('#7fb4c9'),[0,-.02,0],[0,0,0],cr);for(let i=0;i<7;i++){const a=(i-3)*.42,s=.2-.036*Math.abs(i-3);mesh(new T.SphereGeometry(s,20,14),M(i%2?'#d88a35':'#e7a04b',{roughness:.45}),[Math.sin(a)*.34,.12,Math.cos(a)*.34-.22],[0,a,0],cr).scale.set(.75,.9,1.1)}
 // façade
 mesh(new T.BoxGeometry(22,11,.4),M('#6b4a86'),[0,2.6,-7.2],[0,0,0],cafe);for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=-7+i*3.5,y=1+j*3.7;mesh(new T.BoxGeometry(1.9,2.4,.15),M('#3f2a57'),[x,y,-6.95],[0,0,0],cafe);mesh(new T.BoxGeometry(1.6,2.1,.1),new T.MeshBasicMaterial({color:(i+j)%3?'#ffb866':'#4b4f9a'}),[x,y,-6.88],[0,0,0],cafe);mesh(new T.BoxGeometry(.08,2.1,.12),M('#3f2a57'),[x,y,-6.84],[0,0,0],cafe)}
 for(let i=0;i<16;i++)mesh(new T.BoxGeometry(1,.08,2.2),M(i%2?'#fff3e2':'#e8503f'),[-7.5+i,3.3,-5.9],[.42,0,0],cafe);
 const bl=new T.MeshBasicMaterial({color:'#ffe2a0'});for(let r=0;r<2;r++)for(let i=0;i<13;i++){const u=(i-6)/6;mesh(new T.SphereGeometry(.085,12,10),bl,[u*5,3.25-r*.5+u*u*.8,-2.6-r*1.7],[0,0,0],cafe).castShadow=false}
 const lf=M('#3f8f5b',{roughness:.8}),lf2=M('#56ab6b',{roughness:.8});[[-3.6,-3],[3.9,-3.6]].forEach(([x,z],k)=>{mesh(new T.CylinderGeometry(.6,.45,1,24),M('#e8a24a'),[x,-1.7,z],[0,0,0],cafe);for(let i=0;i<13;i++)mesh(new T.IcosahedronGeometry(.42,1),i%2?lf:lf2,[x+Math.sin(i*2.4)*.55,-.9+(i%5)*.35,z+Math.cos(i*2.4)*.55],[i,i,0],cafe)});
 [[-2.9,.6],[2.9,1.2]].forEach(([x,z])=>{const r=M('#e8503f');mesh(new T.CylinderGeometry(.7,.7,.12,32),r,[x,-1,z],[0,0,0],cafe);mesh(new T.TorusGeometry(.62,.07,10,32,Math.PI),r,[x*1.18,-.9,z],[0,Math.PI/2,0],cafe);for(let i=0;i<4;i++)mesh(new T.CylinderGeometry(.04,.04,1.2,8),M('#1c1e2a'),[x+(i%2?.45:-.45),-1.6,z+(i<2?.45:-.45)],[0,0,0],cafe)})}
const cPhone=mkPhone();cafe.add(cPhone);const cThief=mkThief();cafe.add(cThief);const cHand=mkHand();cafe.add(cHand);
// ---------- studio
const stu=new T.Scene();stu.background=null;stu.environmentIntensity=.8;light(stu,.9).position.set(2,4,6);
const bgT=(h)=>tex(270,480,(x,w,hh)=>{const g=x.createRadialGradient(135,215,10,135,240,300);g.addColorStop(0,`hsl(${h} 70% 30%)`);g.addColorStop(.55,`hsl(${h} 72% 12%)`);g.addColorStop(1,'#04050d');x.fillStyle=g;x.fillRect(0,0,w,hh)});
const BG={r:bgT(350),b:bgT(228),g:bgT(158),v:bgT(262),o:bgT(28)};
const ph=mkPhone();stu.add(ph);const sHand=mkHand();stu.add(sHand);const sThief=mkThief();stu.add(sThief);
const dust=[];for(let i=0;i<46;i++){const m=mesh(new T.SphereGeometry(.012+.02*(i%3),8,6),new T.MeshBasicMaterial({color:'#9db4ff',transparent:true,opacity:.35}),[0,0,0],[0,0,0],stu);m.castShadow=false;dust.push(m)}
// chiffres 3D
const dig=[...CODE].map((d,i)=>{const t=tex(256,256,x=>{x.fillStyle='#ffd23f';x.fillRect(0,0,256,256);x.fillStyle='#141a3c';x.font='900 190px "Inter Display"';x.textAlign='center';x.fillText(d,128,196)});const g=new T.Group();mesh(new RB(.36,.36,.16,4,.05),M('#ffd23f',{roughness:.35}),[0,0,0],[0,0,0],g);const f=mesh(new T.PlaneGeometry(.29,.29),new T.MeshBasicMaterial({map:t,toneMapped:false}),[0,0,.0815],[0,0,0],g);f.castShadow=false;stu.add(g);return g});
// bulle de protection
const sm=new T.MeshStandardMaterial({color:'#4f9bff',emissive:'#2f7bff',emissiveIntensity:.6,transparent:true,opacity:.22,roughness:.1,depthWrite:false,side:T.DoubleSide}),wm=new T.MeshBasicMaterial({color:'#8fc0ff',wireframe:true,transparent:true,opacity:.35});
const dome=new T.Group();const d1=mesh(new T.SphereGeometry(1,40,30),sm,[0,0,0],[0,0,0],dome),d2=mesh(new T.IcosahedronGeometry(1.01,3),wm,[0,0,0],[0,0,0],dome);d1.castShadow=d2.castShadow=d1.receiveShadow=false;d2.castShadow=false;stu.add(dome);
// maison / bureau
const house=new T.Group(),office=new T.Group();stu.add(house,office);{const y=M('#5fae6a');mesh(new T.CylinderGeometry(.72,.72,.1,40),y,[0,-.05,0],[0,0,0],house);mesh(new T.BoxGeometry(.8,.62,.7),M('#fff0dc'),[0,.31,0],[0,0,0],house);const ro=new T.CylinderGeometry(.02,.66,.46,4,1);ro.rotateY(Math.PI/4);mesh(ro,M('#e8503f'),[0,.85,0],[0,0,0],house);mesh(new T.BoxGeometry(.2,.36,.04),M('#7a4526'),[0,.18,.36],[0,0,0],house);[-.26,.26].forEach(x=>mesh(new T.BoxGeometry(.16,.17,.03),new T.MeshBasicMaterial({color:'#ffd27a'}),[x,.38,.36],[0,0,0],house));mesh(new T.IcosahedronGeometry(.17,1),M('#3f8f5b'),[.52,.15,.3],[0,0,0],house);
 mesh(new T.CylinderGeometry(.72,.72,.1,40),M('#8890b5'),[0,-.05,0],[0,0,0],office);mesh(new T.BoxGeometry(.75,1.35,.6),M('#5c79d6',{metalness:.3,roughness:.3}),[0,.68,0],[0,0,0],office);for(let i=0;i<3;i++)for(let j=0;j<5;j++)mesh(new T.BoxGeometry(.15,.15,.03),new T.MeshBasicMaterial({color:(i*2+j)%3?'#ffe3a1':'#26346f'}),[-.22+i*.22,.3+j*.22,.305],[0,0,0],office)}
// jetons visage / 1 H
const mkTok=(col,f)=>{const g=new T.Group();const t=tex(512,512,(x)=>{const o=X;X=x;x.fillStyle=col;x.fillRect(0,0,512,512);f(x);X=o});mesh(new T.CylinderGeometry(.43,.43,.12,56),M(col,{metalness:.35,roughness:.3}),[0,0,0],[Math.PI/2,0,0],g);mesh(new T.CircleGeometry(.39,48),new T.MeshBasicMaterial({map:t,toneMapped:false}),[0,0,.062],[0,0,0],g).castShadow=false;stu.add(g);return g};
const tk=[mkTok('#1f9d4c',()=>face(256,256,270,'#fff')),mkTok('#e8872a',()=>txt('1 H',256,320,190,'#fff',900,'center','Inter Display')),mkTok('#1f9d4c',()=>face(256,256,270,'#fff'))];
// étiquette vente
const tag=new T.Group();{const s=new T.Shape();s.moveTo(-.3,-.42);s.lineTo(.3,-.42);s.lineTo(.3,.22);s.lineTo(0,.46);s.lineTo(-.3,.22);const g=new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:true,bevelSize:.02,bevelThickness:.01});mesh(g,M('#ffd23f',{roughness:.5}),[0,0,0],[0,0,0],tag);const t=tex(512,512,x=>{x.fillStyle='#ffd23f';x.fillRect(0,0,512,512);x.fillStyle='#141a3c';x.textAlign='center';x.font='900 112px "Inter Display"';x.fillText('À',256,190);x.fillText('VENDRE',256,350);});mesh(new T.PlaneGeometry(.52,.52),new T.MeshBasicMaterial({map:t,toneMapped:false}),[0,-.12,.055],[0,0,0],tag).castShadow=false;mesh(new T.CircleGeometry(.045,20),new T.MeshBasicMaterial({color:'#141a3c'}),[0,.28,.056],[0,0,0],tag);stu.add(tag)}
// ---------- mots
let W=[];const CAP="Un voleur regarde ton code. Puis il prend ton iPhone. Avec ces six chiffres, il peut changer ton mot de passe Apple, et te bloquer dehors. Ton iPhone a une protection contre ça. Mais par défaut, elle se relâche dans tes lieux familiers. Chez toi. Ou au travail. Voici comment l'activer partout. Étape un. Ouvre Réglages, puis Face ID et code. Étape deux. Tape ton code, et descends jusqu'à Protection en cas de vol de l'appareil. Étape trois. Active -la. Étape quatre. Choisis Toujours. Maintenant, le voleur tape ton code. Refusé ! L'iPhone veut ton visage. Puis une heure d'attente. Puis encore ton visage. Une heure, c'est assez pour le marquer comme perdu. Et pense à la désactiver avant de vendre ton iPhone. Fais -le maintenant, et envoie cette vidéo à quelqu'un qui tape son code devant tout le monde.".replace(/ !/g,'\u00a0!').split(' ');
let G=[];
window.init=w=>{W=w.map(S1=>S(S1+.001));for(let i=0;i<CAP.length;){let j=i+1,s=CAP[i];while(j<CAP.length&&(CAP[j][0]=='-'||(s+' '+CAP[j]).length<=11&&!/[.,!?]$/.test(s))){s+=(CAP[j][0]=='-'?'':' ')+CAP[j];j++}G.push({s:W[i],x:s.replace(/[.,]$/,'')});i=j}return[CAP.length,W.length]};
function draw(p,f){X=p.userData.ctx;X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.textBaseline='alphabetic';f();p.userData.tx.needsUpdate=true}
const look=(p,q,f=36)=>{cam.fov=f;cam.position.set(...p);cam.lookAt(...q);cam.updateProjectionMatrix()};
const hide=(...a)=>a.forEach(x=>x.visible=false);
const kf=(t,...k)=>{for(let i=0;i<k.length-1;i++){const[a,A]=k[i],[b,Bb]=k[i+1];if(t<=b){const u=IO((t-a)/(b-a));return A.map((v,j)=>mix(v,Bb[j],u))}}return k[k.length-1][1]};
const chip=(x,y,s,k,c=YEL,z=58)=>k>0?`<div class=chip style="top:${y}px;border-color:${c};font-size:${z}px;transform:translateX(-50%) scale(${.7+.3*B(k)});opacity:${c01(k*3)}"><i style="background:${c};left:-10px;top:-10px"></i><i style="background:${c};right:-10px;top:-10px"></i><i style="background:${c};left:-10px;bottom:-10px"></i><i style="background:${c};right:-10px;bottom:-10px"></i>${s}</div>`:'';
const st=[0,3.28,7.84,16.32,20.48,25.356,27.356,29.916,33.036,37.756,40.316,43.196].map((x,i)=>i?S(x)-.14:0);
window.render=t=>{let n=0;st.forEach((s,i)=>{if(t>=s)n=i});const l=x=>t-S(x);let sc=stu,H='',shake=0;const top=n>=3&&n<=6?'<div style="position:absolute;left:0;right:0;top:0;height:420px;background:linear-gradient(#04050d,#04050df2 65%,#04050d00)"></div>':'';
 [ph,sHand,sThief,dome,house,office,tag,...dig,...tk].forEach(x=>x.visible=false);ph.visible=true;ph.scale.setScalar(1);ph.rotation.set(0,0,0);ph.position.set(0,0,0);dome.scale.setScalar(1);
 dust.forEach((d,i)=>{d.position.set(Math.sin(i*12.9)*2.6,((i*.37+t*.12*(1+i%3))%6)-3,-2.6+Math.cos(i*7.3)*1.4)});
 const f0=.05*Math.sin(t*1.4),step=(k,a)=>`<div class=hud style="left:48px;color:${YEL};border-color:${YEL}">ÉTAPE ${k}/4</div><div class=pg>${[1,2,3,4].map(i=>`<b style="background:${i<k||(i==k&&a)?YEL:'#ffffff30'}"></b>`).join('')}</div>`;
 const tl=(a,b)=>`<div class=ttl>${a}<br><em>${b}</em></div>`;
 if(n==0){sc=cafe;const g=t-1.62,k=E((g-.42)/.75);
  const p0=[0,.045,.35];cPhone.position.set(p0[0]+k*k*5,p0[1]+k*1.5,p0[2]-k*1.2);cPhone.rotation.set(-Math.PI/2+k*.7,0,-.06-k*.7);
  const a=IO(g/.42);cHand.position.set(mix(3.6,.30,a)+k*k*5,mix(1.2,.2,a)+k*1.5,mix(-.6,.3,a)-k*1.2);cHand.rotation.set(-Math.PI/2+.25+k*.4,.0,-.12-k*.5);cHand.visible=g>-.1;
  const u=E((t+.35)/.8);cThief.position.set(.1+k*1.3,-3.3+u*1.35,-3.2);cThief.rotation.y=-.05+k*.5;cThief.userData.h.rotation.x=.28;cThief.userData.eyes.forEach(e=>{e.p.position.x=.05*Math.sin(t*6);e.p.position.y=-.075;e.lid.position.y=.13+.03*Math.sin(t*3)});
  const[m,pr]=pin(t,.1,1.15);draw(cPhone,()=>{m>=6&&t>1.4?(wall(),bar(),txt('19:22',390,400,190,'#fff',800,'center','Inter Display'),padlock(390,190,60,'#fff',1),txt('Déverrouillé',390,500,46,'#fff',600,'center')):ui_pin(m,pr)});
  const c=kf(t,[0,[.0,3.0,4.3, .0,-.25,-.55]],[1.5,[.0,2.6,3.6, .0,-.15,-.55]],[2.1,[.1,2.5,3.8,.1,-.1,-.6]],[3.2,[.35,1.9,4.8,.5,.0,-1.4]]);look(c.slice(0,3),c.slice(3),41);
  if(g>.42&&g<.8)shake=14*(1-(g-.42)/.38);
  H=tl('Le voleur','connaît ton code')+chip(0,1175,'VOLÉ',(g-.75)/.25,RED,74)}
 else if(n==1){const a=l(3.28),b=l(6.32);stu.background=b>0?BG.r:BG.v;dig.forEach((d,i)=>{d.visible=true;const k=B((a-.12-i*.07)/.4),an=(i-2.5)*.36;d.position.set((i-2.5)*.205,.8-Math.abs(i-2.5)*.02+.02*Math.sin(t*3+i),.3);d.scale.setScalar(.01+.5*k);d.rotation.set(.1,(1-k)*5-an*.4,0)});
  ph.position.set(0,-.13,0);ph.rotation.set(-.08,.32*Math.sin(t*1.1)-(b>0?0:.1),f0*.5);if(b>0&&b<.35)shake=16*(1-b/.35);
  draw(ph,()=>{if(b>0)ui_msg('#a3122a',()=>padlock(390,560,250,'#fff'),'Déconnecté','Ton compte Apple','n’est plus à toi');else{L0();bar();txt('Compte Apple',390,300,60,'#fff',800,'center');txt('Nouveau mot de passe',60,480,40,'#a6adc4');box(50,510,680,120,30,'#1c1e27');txt('•'.repeat(Math.floor(c01((a-1.2)/1.1)*10)),86,590,60);box(50,720,680,126,34,a>2.35?GRN:BLU);txt(a>2.35?'Modifié ✓':'Modifier',390,800,48,'#fff',800,'center')}});
  const z=mix(4.3,3.75,IO(a/4));look([0,.12,z],[0,.08,0]);H=chip(0,1185,b>0?'TU ES BLOQUÉ DEHORS':'6 CHIFFRES SUFFISENT',b>0?b/.25:(a-.35)/.25,b>0?RED:YEL,54)}
 else if(n==2){const a=l(7.84),b=l(9.84),c=l(10.8),h=l(12.56),o=l(13.35),e=l(14.4),w=l(15.36);stu.background=e>0?BG.g:c>0?BG.o:BG.b;
  const k=IO((b-.0)/.9);dome.visible=true;const low=c01(c/.4)*(1-c01(e/.35)),R0=mix(1.02,1.0,k)*(e>0?1+1.15*E((w+.1)/.5):1);{const q=Math.max(.01,B(a/.45))*R0*mix(1,.66,k);dome.scale.set(q*.66,q,q*.66)};dome.rotation.y=t*.5;dome.position.set(0,mix(.1,.42,k),0);sm.opacity=mix(.24,.05,low)*(1+.15*Math.sin(t*4));wm.opacity=mix(.38,.07+.07*(Math.sin(t*28)>0),low);const col=low>.5?'#ff8b3d':e>0?'#30d158':'#4f9bff';sm.color.set(col);sm.emissive.set(col);wm.color.set(col);
  ph.position.set(0,mix(.1,.42,k),0);ph.scale.setScalar(mix(.95,.6,k));ph.rotation.set(-.05,.35*Math.sin(t*1.2),0);
  house.visible=h>-.02;office.visible=o>-.02;house.position.set(-.36,-.17,.5);office.position.set(.36,-.17,.5);house.scale.setScalar(.01+.36*B(h/.35));office.scale.setScalar(.01+.34*B(o/.35));house.rotation.set(.18,.45+.1*Math.sin(t),0);office.rotation.set(.18,-.45+.1*Math.sin(t),0);
  draw(ph,()=>{e>0?ui_msg('#0c7a3d',()=>padlock(390,560,260,'#fff'),'Protégé','partout'):c>0?ui_msg('#a14a10',()=>padlock(390,560,260,'#fff',1.2),'Relâchée','lieu familier'):ui_msg('#1c4ccf',()=>padlock(390,560,260,'#fff'),'Protégé','en cas de vol')});
  look([0,.1,mix(4.2,3.9,IO(a/6))],[0,0,0]);H=e>0?chip(0,1185,'PROTÉGÉ PARTOUT',w/.2,GRN):o>0?chip(0,1185,'AU TRAVAIL',o/.2,'#ff8b3d'):h>0?chip(0,1185,'CHEZ TOI',h/.2,'#ff8b3d'):c>0?chip(0,1185,'ELLE SE RELÂCHE',c/.2,'#ff8b3d'):chip(0,1185,'PROTECTION ACTIVE',(a-.5)/.2,'#6fa8ff')}
 else if(n==3){const a=l(16.32),b=l(18.56),pr=l(19.7);stu.background=BG.b;draw(ph,()=>ui_set(900*IO((a-1.5)/.95),(b+.05)/.4,pr>.35&&pr<.75));
  const c=kf(a,[0,[.9,.3,3.9,0,0,0]],[1.2,[.25,.1,3.3,0,.05,0]],[2.5,[-.25,.0,2.45,0,.0,0]],[4.6,[-.05,.02,2.2,0,.03,0]]);ph.rotation.set(0,mix(-1.2,0,E(a/.8)),0);look(c.slice(0,3),c.slice(3));H=step(1,b>0)+chip(0,215,'Réglages › Face ID et code',(b+.9)/.25,YEL,46)}
 else if(n==4){const a=l(20.48),b=l(22.4),c1=l(23.12),pr=l(24.9);stu.background=BG.b;draw(ph,()=>{if(b<0){const[m,q]=pin(a,.75,1.0);ui_pin(m,q,{dark:1})}else ui_face(700*IO((b-.15)/.8),(c1)/.4,pr>.45&&pr<.85)});
  ph.rotation.set(0,.16*Math.sin(t*1.1),0);const c=kf(a,[0,[-.5,-.1,2.9,0,.05,0]],[1.8,[0,0,2.7,0,.1,0]],[2.8,[.3,.1,2.2,0,.1,0]],[5.6,[.05,.12,2.0,0,.12,0]]);look(c.slice(0,3),c.slice(3));H=step(2,c1>0)+chip(0,215,b<0?'Tape ton code':'Protection en cas de vol',b<0?(a-.6)/.25:c1/.25,YEL,50)}
 else if(n==5){const a=l(25.356),b=l(26.4);stu.background=b>.15?BG.g:BG.b;draw(ph,()=>ui_prot(IO((b-.02)/.25),(a-.3)/.4,0,0));ph.rotation.set(0,-.2+.12*a,0);const c=kf(a,[0,[.4,.6,2.4,0,.25,0]],[1.0,[.1,.42,2.2,0,.3,0]],[2.7,[0,.38,2.05,0,.3,0]]);look(c.slice(0,3),c.slice(3));H=step(3,b>0)+chip(0,215,b>0?'ACTIVÉE ✓':'Active-la',b>0?b/.25:(a-.6)/.25,b>0?GRN:YEL)}
 else if(n==6){const a=l(27.356),b=l(28.876);stu.background=b>.1?BG.g:BG.b;draw(ph,()=>ui_prot(1,0,c01(a/.35),b/.5));ph.rotation.set(0,.18-.09*a,0);const c=kf(a,[0,[-.35,.3,2.3,0,.12,0]],[1.3,[0,.15,2.2,0,.12,0]],[3,[.03,.12,2.05,0,.1,0]]);look(c.slice(0,3),c.slice(3));H=step(4,b>0)+chip(0,215,'Choisis « Toujours »',(a-.8)/.25,b>.2?GRN:YEL)}
 else if(n==7){const a=l(29.916),b=l(31.996);stu.background=b>0?BG.r:BG.v;sThief.visible=sHand.visible=true;sThief.position.set(0,-2.15+E(a/.5)*.35,-1.9);sThief.rotation.y=.05;sThief.userData.h.rotation.x=b>0?.05:.2;sThief.userData.eyes.forEach(e=>{e.p.position.set(0,b>0?-.01:-.06,.05);e.e.scale.setScalar(b>0?1.45:1);e.lid.position.y=b>0?.24:.13});
  ph.scale.setScalar(.72);ph.position.set(0,-.3,.35);ph.rotation.set(-.06,.12*Math.sin(t*2),0);sHand.position.set(.2,-.42,.36);sHand.scale.setScalar(.5);sHand.rotation.set(0,.1,-.3);if(b>0&&b<.45)shake=22*(1-b/.45);
  const[m,q]=pin(a,.9,.95);draw(ph,()=>b>0?ui_msg('#b5132b',()=>crossI(390,560,150),'Refusé','Le code','ne suffit plus'):ui_pin(m,q,{dark:1,title:'Code de l’iPhone'}));look([0,.05,mix(4.5,4.0,IO(a/3))],[0,-.05,0]);H=chip(0,1185,'REFUSÉ',b/.15,RED,92)}
 else if(n==8){const a=l(33.036),b=l(34.636),c=l(35.996);stu.background=BG.v;const it=[a-.45,b-.1,c-.1];tk.forEach((k,i)=>{k.visible=it[i]>0;const s=B(it[i]/.4);k.position.set((i-1)*.36,.8+.015*Math.sin(t*3+i),.3);k.scale.setScalar(.01+.4*s);k.rotation.set(0,(1-E(it[i]/.6))*6+.12*Math.sin(t*2+i),0)});
  ph.position.set(0,-.17,0);ph.rotation.set(0,.15*Math.sin(t*1.3),0);draw(ph,()=>{if(b>0&&c<0){const m=Math.max(0,60-Math.floor(c01(b/1.25)*60));ui_msg('#a14a10',()=>{X.lineWidth=34;X.strokeStyle='#ffffff22';X.beginPath();X.arc(390,560,190,0,7);X.stroke();X.strokeStyle='#ff9d3d';X.lineCap='round';X.beginPath();X.arc(390,560,190,-Math.PI/2,-Math.PI/2+6.283*Math.max(.001,m/60));X.stroke();txt(m+'',390,600,130,'#fff',900,'center','Inter Display')},'1 heure','d’attente')}else{const q=c>0?c:a,ly=430+260*(.5+.5*Math.sin(q*6));ui_msg('#1b2f8f',()=>{face(390,560,300,'#fff');box(210,ly,360,8,4,GRN)},'Face ID','Ce n’est pas','ton visage')}});
  look([0,.08,4.0],[0,.04,0]);H=chip(0,1185,c>0?'TON VISAGE, ENCORE':b>0?'1 HEURE D’ATTENTE':'TON VISAGE',(c>0?c:b>0?b:a-.4)/.2,b>0&&c<0?'#ff9d3d':GRN,56)}
 else if(n==9){const a=l(37.756),b=l(39.036);stu.background=b>0?BG.g:BG.b;ph.rotation.set(0,(1-E(a/.6))*-2.2+.15*Math.sin(t),0);draw(ph,()=>{if(b<0){X.fillStyle='#22315f';X.fillRect(0,0,SW,SH);X.strokeStyle='#40528c';X.lineWidth=44;[[0,300,780,180],[0,760,780,900],[0,1250,780,1100],[180,0,280,1690],[580,0,500,1690]].forEach(q=>{X.beginPath();X.moveTo(q[0],q[1]);X.lineTo(q[2],q[3]);X.stroke()});const p=(t*1.2)%1;X.fillStyle=`rgba(90,160,255,${.5*(1-p)})`;X.beginPath();X.arc(400,700,60+180*p,0,7);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(400,700,50,0,7);X.fill();X.fillStyle=BLU;X.beginPath();X.arc(400,700,36,0,7);X.fill();box(250,540,300,86,30,'#0b0d18');txt('Ton iPhone',400,597,42,'#fff',700,'center');bar()}else ui_msg('#0c7a3d',()=>padlock(390,560,260,'#fff'),'iPhone perdu','Verrouillé','à distance')});look([0,.05,mix(4,3.5,IO(a/2.5))],[0,.0,0]);H=chip(0,1185,b>0?'MARQUÉ COMME PERDU':'TU AS LE TEMPS',(b>0?b:a-.3)/.2,b>0?GRN:YEL,56)}
 else if(n==10){const a=l(40.316),b=l(40.88),c=l(41.596);stu.background=BG.v;tag.visible=c>-.02;tag.position.set(.36,.52+(1-B(c/.4))*1.2,.25);tag.rotation.set(0,-.2,.12*Math.sin(t*3)-.12);tag.scale.setScalar(.5);ph.position.set(-.12,0,0);ph.rotation.set(0,.25,0);draw(ph,()=>ui_prot(1-IO((b-.25)/.25),b/.3,0,0));look([0,.12,mix(3.6,3.3,IO(a/3))],[0,.08,0]);H=chip(0,1185,'AVANT DE VENDRE',c/.2,YEL)}
 else{const a=l(43.196),b=l(44.2),e=t-S(47.3);stu.background=BG.b;ph.rotation.set(0,(1-E(a/.6))*2+.1*Math.sin(t),0);ph.position.y=-.1;draw(ph,()=>{if(b<0)ui_prot(1,0,1,1);else{L0();bar();X.beginPath();X.arc(390,190,62,0,7);X.fillStyle='#e8503f';X.fill();txt('M',390,213,64,'#fff',800,'center');txt('Maman',390,300,40,'#fff',700,'center');const p=B((b-.1)/.35);X.save();X.translate(740,360);X.scale(p,p);box(-560,0,560,560,46,BLU);box(-530,30,500,340,32,'#0b1030');padlock(-280,185,150,YEL);txt('Active « Toujours »',-280,440,46,'#fff',800,'center');txt('avant de te faire voler',-280,500,40,'#dfe8ff',600,'center');X.restore();if(b>1.7){const q=B((b-1.7)/.3);X.save();X.translate(40,970);X.scale(q,q);box(0,0,500,130,44,'#2a2d3a');txt('C’est fait, merci !',250,82,46,'#fff',600,'center');X.restore()}}});look([0,.05,mix(3.9,3.45,IO(a/6))],[0,.0,0]);H=e>0?tl('Vérifie ton réglage','maintenant')+chip(0,1390,'ENREGISTRE ET ENVOIE',e/.25,YEL,60):chip(0,1185,'ENVOIE-LA',(b-.1)/.2,YEL,64)}
 // transition flash zoom
 const q=t-st[n];if(n&&q<.18)cam.fov*=1+.28*Math.pow(1-q/.18,2),cam.updateProjectionMatrix();
 R.render(sc,cam);
 let g=null;G.forEach(c=>{if(t>=c.s-.04)g=c});let cp='';if(g&&t<S(47.3)){const k=(t-g.s+.04)/.12;cp=`<div class=cap style="transform:scale(${.8+.2*B(k)})">${g.x}</div>`}
 document.getElementById('c').style.transform=`translate(${shake*Math.sin(t*95)}px,${shake*Math.cos(t*83)}px) scale(${shake?1.03:1})`;
 document.getElementById('h').innerHTML=(n&&q<.1?`<div style="position:absolute;inset:0;background:#fff;opacity:${.28*(1-q/.1)}"></div>`:'')+`<div class=vg></div>`+top+H+cp};
window.ready=1;
