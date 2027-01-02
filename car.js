// ================= dari car.js =================
// MOBIL (setir kanan)
const car=new T.Group();S.add(car);car.position.set(-6,0,0);const bodyG=new T.Group();car.add(bodyG);
const paint=new T.MeshPhongMaterial({color:0xdfe3e8,shininess:90,specular:0x666666}),dark=M(0x22252a),liner=M(0x060607),seat=M(0x34363a),skin=M(0xc68e6a),shirt=M(0x2d5d8c);
// kaca modern: kaca depan agak gelap (kaca depan & pintu depan), kaca belakang privasi gelap, permukaan mengkilap
const glass=new T.MeshPhongMaterial({color:0x14222c,transparent:true,opacity:.3,depthWrite:false,shininess:140,specular:0x9fb4c4}),
 glassR=new T.MeshPhongMaterial({color:0x04070a,transparent:true,opacity:.7,depthWrite:false,shininess:140,specular:0x9fb4c4});
const glassS=new T.MeshPhongMaterial({color:0x070b10,transparent:true,opacity:.6,depthWrite:false,shininess:140,specular:0x9fb4c4});   // kaca samping baris 1-3: seragam 60% gelap
box(1.9,.12,4.4,dark,0,.42,0,car);
// panel melengkung: profil samping [z,y] atau kurva [cz,cy,z,y], ditebalkan selebar w
function slab(pts,x,w,m,p=car,oz=0,oy=0,b=.03){const s=new T.Shape();
 pts.forEach((q,i)=>q.length>2?s.quadraticCurveTo(q[0]-oz,q[1]-oy,q[2]-oz,q[3]-oy):s[i?'lineTo':'moveTo'](q[0]-oz,q[1]-oy));
 const d=Math.max(.004,w-2*b),g=new T.ExtrudeGeometry(s,{depth:d,curveSegments:14,bevelThickness:b,bevelSize:b,bevelSegments:3});
 g.rotateY(-Math.PI/2);g.translate(d/2+x,0,0);const o=new T.Mesh(g,m);p.add(o);return o}
// hidung, spatbor, seperempat belakang, atap, kaca, pilar, bumper
slab([[-2,.45],[-2.17,.48],[-2.17,.86],[-2,.9]],0,1.86,paint,car,0,0,.08);
for(const x of[-.92,.92]){
 slab([[-2.13,.45],[-1.93,.45],[-1.9,.87,-1.45,.87],[-1,.87,-.97,.45],[-.83,.45],[-.83,1.08],[-1.6,1.04,-2.13,.91]],x,.12,paint);
 slab([[1.31,.85],[1.86,.92,1.93,.45],[2.16,.5],[2.3,.85,2.14,1.08],[1.31,1.08]],x,.12,paint);
 slab([[2,1.08],[2.15,1.08],[2.1,1.55,1.95,1.74],[1.65,1.75],[1.96,1.5,2,1.14]],x*.98,.07,paint);
 slab([[1.36,1.1],[2,1.13],[1.93,1.55,1.66,1.69],[1.36,1.71]],x*.96,.02,glassS,car,0,0,.004);
 slab([[-.92,1.08],[-.65,1.52,-.33,1.71],[-.28,1.68],[-.62,1.48,-.83,1.08]],x*.94,.08,paint);
 for(const z of[.35,1.33])box(.05,.66,.06,dark,x*.97,1.4,z,car)}
slab([[-.35,1.69],[.4,1.88,1.2,1.83],[1.62,1.82,1.94,1.79],[1.94,1.745],[1.2,1.77,.4,1.78],[-.05,1.78,-.35,1.66]],0,1.82,paint,car,0,0,.06);
slab([[-.9,1.08],[-.65,1.5,-.33,1.69],[-.31,1.67],[-.63,1.48,-.88,1.08]],0,1.7,glass,car,0,0,.004);
box(.5,.35,.6,M(0x777777),0,.68,-1.5,car);box(.4,.2,.3,dark,-.4,.6,-1.8,car);
const wheels=[];
for(const x of[-.95,.95])for(const z of[-1.45,1.45]){const g=new T.Group(),r=new T.Group();g.position.set(x,.39,z);car.add(g);g.add(r);
 const w=new T.Mesh(new T.CylinderGeometry(.38,.38,.28,18),dark);w.rotation.z=Math.PI/2;r.add(w);
 const vm=M(0xcccccc);for(let i=0;i<5;i++){const a=i*Math.PI*.4;box(.3,.27,.07,vm,0,Math.cos(a)*.13,Math.sin(a)*.13,r).rotation.x=a}
 wheels.push({g,r,front:z<0})}
const sprs=wheels.map(w=>{const g=new T.Group();car.add(g);const rm=M(0xff7a00);for(let k=0;k<=8;k++){const t=new T.Mesh(new T.TorusGeometry(.05,.022,6,10),rm);t.rotation.x=Math.PI/2;t.position.y=k/8;g.add(t)}
 const rod=new T.Mesh(new T.CylinderGeometry(.03,.03,1,6),M(0xb8bec4));rod.position.y=.5;g.add(rod);const sx=Math.sign(w.g.position.x)*.84,sz=w.g.position.z;return{g,b:V(sx,.34,sz),t:V(sx,.88,sz)}});
wheels.forEach(w=>box(.2,.38,.95,liner,Math.sign(w.g.position.x)*.7,.66,w.g.position.z,car));
// interior
box(1.8,.38,.3,dark,0,.95,-.755,car);box(.25,.25,1,dark,0,.6,-.1,car);
// 7 kursi dengan sandaran kepala
const seats=[[.45,.12,'Pintu kanan depan'],[-.45,.12,'Pintu kiri depan'],[.55,1,'Pintu kanan belakang'],[-.55,1,'Pintu kiri belakang'],[0,1,'Pintu kiri belakang'],[.4,1.65,'Pintu kanan belakang'],[-.4,1.65,'Pintu kiri belakang']];
for(const[x,z]of seats){box(.5,.14,.48,seat,x,.65,z,car);box(.5,.68,.11,seat,x,.99,z+.3,car).rotation.x=.12;box(.26,.18,.1,seat,x,1.42,z+.36,car)}
const mirrors=[];
function mirror(pw,ph,rw,rh,parent,x,y,z,fov,place){const rt=new T.WebGLRenderTarget(rw,rh),tx=rt.texture;tx.wrapS=T.RepeatWrapping;tx.repeat.x=-1;tx.offset.x=1;
 const m=new T.Mesh(new T.PlaneGeometry(pw,ph),new T.MeshBasicMaterial({map:tx}));m.position.set(x,y,z);parent.add(m);
 const c=new T.PerspectiveCamera(fov,pw/ph,.3,600);mirrors.push({m,rt,c,place});return m}
const hous=box(.34,.1,.03,dark,0,1.56,-.3,car);hous.rotation.y=.12;box(.03,.12,.03,dark,0,1.67,-.3,car);
mirror(.3,.07,256,60,hous,0,0,.017,24,(c)=>{c.position.copy(bodyG.localToWorld(V(0,1.35,2.35)));c.lookAt(bodyG.localToWorld(V(0,1.2,40)))});
// pintu, kap, bagasi
const doors={};
function hinge(name,x,y,z,axis,max){const g=new T.Group();g.position.set(x,y,z);car.add(g);doors[name]={g,axis,max,open:false};return g}
function door(name,side,z,len){const g=hinge(name,side*.95,0,z,'y',side*1.15);
 const e=len-.02,lo=z<0?[[.02,.45],[e,.45],[e,1.08],[.02,1.08]]:[[.02,.45],[.64,.45],[.68,.83,e,.86],[e,1.08],[.02,1.08]];
 slab(lo,-side*.02,.1,paint,g);slab(z<0?[[.06,.5],[e-.04,.5],[e-.04,1.03],[.06,1.03]]:[[.06,.5],[.66,.5],[.7,.88,e-.05,.9],[e-.04,.92],[e-.04,1.03],[.06,1.03]],-side*.085,.025,liner,g,0,0,.004);
 const top=z<0?[[.03,1.1],[.33,1.56,.7,1.69],[e,1.72],[e,1.1]]:[[.03,1.1],[.03,1.72],[e,1.71],[e,1.1]];
 doors[name].win=slab(top,-side*.03,.02,glassS,g,0,0,.004);
 slab(z<0?[[.03,1.1],[.33,1.56,.7,1.69],[e,1.72],[e,1.77],[.66,1.75],[.3,1.6,-.02,1.1]]:[[.03,1.71],[e,1.7],[e,1.75],[.03,1.76]],-side*.03,.06,paint,g,0,0,.012);
 box(.04,.04,.2,dark,-side*.07,.95,len-.25,g);box(.04,.05,.2,dark,side*.06,.95,len-.25,g);
 Object.assign(doors[name],{len,side,label:'pintu',p:V(-side*.02,.95,len-.25)})}
door('Pintu kanan depan',1,-.8,1.15);door('Pintu kiri depan',-1,-.8,1.15);
door('Pintu kanan belakang',1,.35,.95);door('Pintu kiri belakang',-1,.35,.95);
{const hg=hinge('Kap mesin',0,1.03,-1.02,'x',.95);slab([[-1,1.125],[-1.6,1.135,-2.21,.965],[-2.21,.935],[-1.6,1.105,-1,1.095]],0,1.86,paint,hg,-1.02,1.03,.015);slab([[-1.04,1.075],[-1.6,1.075,-2.14,.92],[-2.14,.9],[-1.6,1.05,-1.04,1.05]],0,1.66,liner,hg,-1.02,1.03,.01)}
const tr=hinge('Bagasi',0,1.75,1.95,'x',-1.5);slab([[2.14,.7],[2.2,.7],[2.26,1,2.17,1.2],[2.11,1.18],[2.2,1,2.14,.7]],0,1.84,paint,tr,1.95,1.75,.02);slab([[2.06,.74],[2.09,.74],[2.09,1.14],[2.06,1.14]],0,1.7,liner,tr,1.95,1.75,.005);slab([[2.16,1.2],[2.14,1.55,1.95,1.74],[1.93,1.72],[2.11,1.53,2.13,1.19]],0,1.68,glassR,tr,1.95,1.75,.004);
Object.assign(doors['Kap mesin'],{label:'kap',p:V(0,.06,-1.14)});Object.assign(doors.Bagasi,{label:'bagasi',p:V(0,-1,.3)});
const black0=M(0x0c0d0f);
// parit wiper: ceruk kecil di antara kap mesin dan kaca depan
box(1.72,.02,.11,black0,0,1.03,-.945,car);
const wipers=[-.72,.25].map(x=>{const g=new T.Group();g.position.set(x,1.085,-.937);g.rotation.set(.64,0,-Math.PI/2);car.add(g);
 const poros=new T.Mesh(new T.CylinderGeometry(.018,.018,.02,10),black0);poros.rotation.x=Math.PI/2;g.add(poros);
 box(.014,.3,.01,black0,0,.15,-.012,g);                  // gagang
 box(.009,.2,.008,black0,-.012,.33,-.016,g).rotation.z=.06;   // ujung gagang
 box(.034,.045,.014,black0,-.012,.27,-.012,g);           // penjepit
 box(.008,.34,.012,black0,-.018,.27,-.006,g);            // rangka bilah
 box(.006,.48,.014,black0,-.026,.26,.002,g);             // karet
 return g});
function gerakWiper(wt){for(const g of wipers)g.rotation.z=-Math.PI/2+.75*(1-Math.cos(wt))}
// lampu
function lamp(c,x,z){const m=M(0x555555,{emissive:0});m.userData.c=c;box(.25,.14,.06,m,x,.82,z,car);return m}
const head=[lamp(0xffffcc,-.55,-2.26),lamp(0xffffcc,.55,-2.26)],tail=[lamp(0xff1100,-.55,2.22),lamp(0xff1100,.55,2.22)];
const sl=[lamp(0xff9900,-.83,-2.26),lamp(0xff9900,-.83,2.22)],sr=[lamp(0xff9900,.83,-2.26),lamp(0xff9900,.83,2.22)];
// tombol lampu belakang & sein belakang menempel di tutup bagasi
for(const o of car.children.filter(o=>[...tail,sl[1],sr[1]].includes(o.material))){o.position.y=1;tr.add(o);o.position.sub(tr.position)}
const silver=M(0xb8bec4),red=M(0xa31515),black=M(0x0c0d0f),amber=()=>{const m=M(0x555555,{emissive:0});m.userData.c=0xff9900;return m};
// detail eksterior: list krom, gagang, lampu kabut, tutup bensin, knalpot, side skirt, repeater sein
for(const n of['Pintu kanan depan','Pintu kiri depan','Pintu kanan belakang','Pintu kiri belakang']){const d=doors[n],g=d.g,L2=d.len,sd=d.side;
 box(.025,.03,L2-.06,silver,sd*.04,1.09,L2/2,g);box(.012,.003,L2-.12,black,-sd*.03,1.1125,L2/2,g);box(.03,.05,L2*.7,black,-sd*.115,.93,L2*.5,g);box(.03,.07,.14,black,-sd*.115,1,.12,g);box(.03,.02,.03,silver,-sd*.13,1.01,.09,g);box(.03,.02,.03,silver,-sd*.13,1.01,.15,g)}
for(const x of[-.7,.7]){box(.14,.08,.03,M(0xfff4c8),x,.5,-2.27,car)}
box(.02,.14,.12,silver,-.99,.95,1.55,car);
{const ex=new T.Mesh(new T.CylinderGeometry(.04,.04,.25,8),black);ex.rotation.x=Math.PI/2;ex.position.set(.6,.42,2.3);car.add(ex)}
for(const x of[-.94,.94]){box(.04,.07,2.4,dark,x,.45,.1,car);box(.03,.04,.12,black,x,.92,-.95,car)}
// repeater sein dipindah ke spion (depan & samping rumah spion), ikut berkedip
for(const n of['Pintu kanan depan','Pintu kiri depan']){const g=doors[n].g,d=doors[n].side,m=amber();box(.08,.035,.01,m,d*.3,1.2,-.075,g);box(.01,.035,.08,m,d*.385,1.2,-.02,g);(d>0?sr:sl).push(m)}
// lampu mundur: dua lampu putih di bumper belakang + sorotan ke jalan, menyala saat gigi R
const rvm=[-.7,.7].map(x=>{const m=M(0x666666,{emissive:0});m.userData.c=0xffffff;box(.16,.06,.03,m,x,.6,2.32,car);return m});
const spotR=new T.SpotLight(0xffffff,0,28,.9,.6);spotR.position.set(0,.8,2.3);spotR.target.position.set(0,0,10);car.add(spotR,spotR.target);
// detail interior: sabuk pengaman, pedal, tombol setir, sun visor, lampu kabin, pegangan atap
for(const[x,z]of seats){const b=box(.04,.75,.012,dark,x-.1,1.05,z+.245,car);b.rotation.z=.35}
for(const[x,w]of[[.42,.1],[.6,.14]]){const b=box(w,.02,.07,black,x,.46,-.52,car);b.rotation.x=-.55}
for(const x of[-.45,.45])box(.34,.02,.2,M(0x777777),x,1.69,-.48,car);
for(const z of[.2,1.35])box(.16,.02,.12,white,0,1.735,z,car);
for(const x of[-.86,.86])for(const z of[.35,1.35])box(.03,.05,.14,dark,x,1.67,z,car);
// depan: lampu LED tipis, grille, intake, pelat
for(const o of car.children)if(head.includes(o.material))o.scale.set(1.7,.55,1);
box(.75,.24,.04,black,0,.77,-2.26,car);for(const y of[.71,.79,.87])box(.72,.018,.02,silver,0,y,-2.29,car);
box(1.3,.14,.04,black,0,.53,-2.26,car);box(.44,.11,.02,white,0,.62,-2.29,car);for(const x of[-.78,.78])box(.22,.22,.04,black,x,.57,-2.26,car);
// belakang: garis lampu penuh, bumper, spoiler; atap: rel dan antena
box(1.3,.06,.03,red,0,-.75,.29,tr);box(.44,.12,.02,white,0,-.93,.29,tr);slab([[2.02,.45],[2.18,.47],[2.25,.58,2.19,.67],[2.02,.68]],0,1.9,paint,car,0,0,.06);
for(const x of[-.78,.78])box(.04,.04,1.7,silver,x,1.87,.75,car);box(.04,.1,.16,paint,0,1.86,1.75,car);
for(const[n,d]of[['Pintu kanan depan',1],['Pintu kiri depan',-1]]){const g=doors[n].g;box(.3,.045,.055,paint,d*.13,1.12,.1,g);box(.2,.15,.13,paint,d*.28,1.18,.07,g);box(.22,.15,.04,dark,d*.28,1.18,.155,g);box(.12,.11,.08,paint,d*.28,1.18,-.03,g);box(.2,.02,.13,paint,d*.28,1.265,.07,g);
 mirror(.2,.125,200,125,g,d*.28,1.18,.178,38,(c)=>{c.position.copy(bodyG.localToWorld(V(d*1.4,1.18,.5)));c.lookAt(bodyG.localToWorld(V(d*9,.9,40)))})}
// engsel lipat spion (pivot di pangkal batang)
const spion=[['Pintu kanan depan',1],['Pintu kiri depan',-1]].map(([n,d])=>{const g=doors[n].g,p=new T.Group();p.position.set(d*.02,1.12,.1);
 for(const o of g.children.filter(o=>o.position.x*d>.1&&o.position.y>1.1)){o.position.sub(p.position);p.add(o)}
 g.add(p);return{p,d}});
function updateSpion(dt,lipat){for(const{p,d}of spion)p.rotation.y+=((lipat?-d*1.2:0)-p.rotation.y)*Math.min(1,dt*5)}

// dasbor: layar tengah, ventilasi, garis perak, tombol hazard, tuas
box(.36,.22,.03,black,0,1.2,-.64,car);box(.32,.18,.01,M(0x1d3a55,{emissive:0x10253a}),0,1.2,-.62,car);
for(const x of[-.78,-.12,.12,.82]){box(.16,.08,.02,black,x,.97,-.6,car);box(.17,.012,.02,silver,x,1.015,-.59,car)}
box(.04,.05,.02,red,0,.97,-.59,car);box(.75,.02,.02,silver,-.45,.9,-.59,car);
for(const x of[-.14,.14])box(.025,.3,.5,silver,x,.64,-.38,car);
const knob=box(.07,.14,.07,silver,0,.82,-.28,car);
const hbG=new T.Group();hbG.position.set(.17,.68,.15);car.add(hbG);box(.035,.035,.32,dark,0,0,-.16,hbG);box(.05,.05,.07,silver,0,0,-.33,hbG);
const glow=(m,on)=>{m.emissive.setHex(on?m.userData.c:0);m.color.setHex(on?m.userData.c:0x555555)};
const spot=new T.SpotLight(0xfff2cc,0,70,.6,.5);spot.position.set(0,.9,-2.3);spot.target.position.set(0,0,-14);car.add(spot,spot.target);
// panel instrumen
const cv=document.createElement('canvas');cv.width=512;cv.height=200;const c2=cv.getContext('2d'),tex=new T.CanvasTexture(cv);
// rumah panel instrumen menyatu dengan dasbor: tertanam di permukaan dasbor, dengan kap (visor) dan pipi samping
const pod=new T.Group();pod.position.set(.45,1.165,-.65);pod.rotation.x=-.3;car.add(pod);
const panel=new T.Mesh(new T.PlaneGeometry(.46,.18),new T.MeshBasicMaterial({map:tex}));pod.add(panel);
box(.56,.24,.05,dark,0,0,-.03,pod);box(.56,.025,.12,dark,0,.112,.05,pod);box(.02,.2,.1,dark,-.27,0,.03,pod);box(.02,.2,.1,dark,.27,0,.03,pod);
// panel instrumen digital: dirancang sendiri (tata letak umum: kecepatan digital di kanan, info tengah, indikator kiri)
function rr(x,y,w,h,r){c2.beginPath();c2.moveTo(x+r,y);c2.arcTo(x+w,y,x+w,y+h,r);c2.arcTo(x+w,y+h,x,y+h,r);c2.arcTo(x,y+h,x,y,r);c2.arcTo(x,y,x+w,y,r);c2.closePath()}
function drawCluster(blink){
 const on=st.engine,rp=on?rpm:0,ARR=(x,y,s)=>{c2.fillStyle='#3dff7a';c2.beginPath();c2.moveTo(x+s*14,y);c2.lineTo(x-s*8,y-12);c2.lineTo(x-s*8,y+12);c2.closePath();c2.fill()};
 c2.clearRect(0,0,512,200);c2.fillStyle='#04060a';c2.fillRect(0,0,512,200);c2.textAlign='center';
 const d=new Date(),clk=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
const g=st.park?'P':st.gear>0?'D':st.gear<0?'R':'N';
 if(on){
  rr(96,22,236,156,14);c2.fillStyle='#0a1422';c2.fill();
  c2.font='bold 20px sans-serif';c2.fillStyle='#e8eef5';c2.fillText(clk,296,48);
  c2.textAlign='left';c2.font='13px sans-serif';c2.fillStyle='#8fa3b8';c2.fillText('Outside 28\u00b0C',108,48);c2.fillText('Current',108,76);c2.fillText('TRIP '+trip.toFixed(1)+' km',108,170);
  const cons=Math.min(1,thr*.8+Math.min(1,ds/30)*.2);rr(160,66,100,10,3);c2.fillStyle='#1b2a3d';c2.fill();rr(160,66,Math.max(4,100*cons),10,3);c2.fillStyle=thr>.6?'#ff9a3c':'#38d0c6';c2.fill();
  const cx=214,cy=150,R=68;c2.lineWidth=10;c2.lineCap='butt';c2.strokeStyle='#14243a';c2.beginPath();c2.arc(cx,cy,R,Math.PI,2*Math.PI);c2.stroke();
  const f=Math.min(1,rp/6000);c2.strokeStyle=rp<3000?'#38d0c6':rp<4200?'#9be15d':'#ff8a3c';c2.beginPath();c2.arc(cx,cy,R,Math.PI,Math.PI+Math.PI*f);c2.stroke();
  c2.lineWidth=2;c2.strokeStyle='#5d7590';for(let i=0;i<=6;i++){const a=Math.PI+Math.PI*i/6;c2.beginPath();c2.moveTo(cx+Math.cos(a)*(R-8),cy+Math.sin(a)*(R-8));c2.lineTo(cx+Math.cos(a)*(R-15),cy+Math.sin(a)*(R-15));c2.stroke()}
  c2.textAlign='center';c2.font='11px sans-serif';c2.fillStyle='#8fa3b8';for(let i=0;i<=6;i+=2){const a=Math.PI+Math.PI*i/6;c2.fillText(String(i),cx+Math.cos(a)*(R-27),cy+Math.sin(a)*(R-27)+4)}
  c2.font='10px sans-serif';c2.fillText('x1000 rpm',cx,cy+14);c2.font='bold 22px sans-serif';c2.fillStyle='#e8eef5';c2.fillText(String(Math.round(rp/10)*10),cx,cy-2);
 }
 if(on)['P','R','N','D'].forEach((h,n)=>{c2.font='bold 26px sans-serif';c2.fillStyle=h===g?(h==='P'?'#ff4d4d':h==='R'?'#ffd34d':'#ffffff'):'#3d4b5e';c2.fillText(h,372+n*28,34)});
 if(!on){c2.font='bold 20px sans-serif';c2.fillStyle='#51657c';c2.fillText(clk,214,60);c2.font='13px sans-serif';c2.fillText('TRIP '+trip.toFixed(1)+' km',214,150)}
 // indikator kiri
 const tl=(y,txt,col,onv)=>{c2.textAlign='center';c2.font='bold 12px sans-serif';c2.fillStyle=onv?col:'#131c27';c2.fillText(txt,52,y)};
 tl(70,'LAMPU','#4dff7a',st.head);tl(94,'HAZARD','#ff5a5a',st.haz&&blink);tl(142,'A/C','#4db8ff',on&&st.ac);tl(166,'REM','#ff5a5a',st.hb);
 if(blink&&(st.haz||st.sein<0))ARR(30,30,-1);if(blink&&(st.haz||st.sein>0))ARR(482,30,1);
 // kanan: kecepatan digital, lampu rem tangan, bensin
if(st.hb&&on){c2.lineWidth=3;c2.strokeStyle='#ff3b30';c2.beginPath();c2.arc(72,30,15,0,7);c2.stroke();c2.font='bold 16px sans-serif';c2.fillStyle='#ff3b30';c2.fillText('!',72,36)}
 c2.font='bold 100px sans-serif';c2.fillStyle=on?'#ffffff':'#2a3441';c2.fillText(String(on?Math.round(ds*3.6):0),432,128);c2.font='bold 18px sans-serif';c2.fillStyle=on?'#cfd8e3':'#2a3441';c2.fillText('km/h',436,156);
 const fuel=Math.max(0,.82-trip/540),n=Math.ceil(fuel*8);c2.font='bold 12px sans-serif';c2.fillStyle='#cfd8e3';c2.fillText('E',366,189);c2.fillText('F',502,189);
 for(let i=0;i<8;i++){c2.fillStyle=i<n?(fuel<.15?'#ff9a3c':'#eef3f8'):'#16202c';c2.fillRect(376+i*15,178,12,12)}
}
let trip=0,cf2=0;
// setir + tangan
const col=new T.Group();col.position.set(.45,.98,-.44);col.rotation.x=-.38;car.add(col);
const wheel=new T.Group(),hands=new T.Group();col.add(wheel,hands);
wheel.add(new T.Mesh(new T.TorusGeometry(.18,.025,10,32),dark));
box(.34,.035,.02,dark,0,0,0,wheel);box(.035,.17,.02,dark,0,-.09,0,wheel);box(.02,.04,.03,yellow,0,.18,0,wheel);
const hand=[-1,1].map(s=>({s,h:box(.065,.1,.07,skin,s*.18,.02,.02,hands),arm:box(.07,.07,1,shirt,0,0,0,car)}));
// ===== BODI BELAKANG DIPANJANGKAN + RODA SEJAJAR FENDER =====
{const P=.4,BATAS=1.93;car.updateMatrixWorld(true);
 // semua yang berada di belakang kursi ke-3 digeser / ditarik mundur
 for(const o of [...car.children]){if(o===tr){o.position.z+=P;continue}
  if(!o.isMesh||o.material===seat)continue;
  o.updateMatrix();const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrix);
  if(b.min.z>BATAS)o.position.z+=P;
  else if(b.max.z>BATAS){g.applyMatrix4(o.matrix);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);
   const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>BATAS)p.setZ(i,p.getZ(i)+P);
   p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}}
 spotR.position.z+=P;
 mirrors[0].place=c=>{c.position.copy(bodyG.localToWorld(V(0,1.35,2.35+P)));c.lookAt(bodyG.localToWorld(V(0,1.2,40)))};
 box(1.7,.04,.42,liner,0,.69,2.23,car);   // lantai bagasi
 // roda masuk ke dalam garis fender
 for(const w of wheels)w.g.position.x=Math.sign(w.g.position.x)*.83;
 for(const q of sprs)q.b.x=q.t.x=Math.sign(q.b.x)*.66}
// ===== SPOILER IKUT PINTU BAGASI =====
{const lama=tr.position.clone(),baru=V(0,1.76,2.38),geser=baru.clone().sub(lama);
 tr.position.copy(baru);for(const o of tr.children)o.position.sub(geser);doors.Bagasi.p.sub(geser);
 slab([[2.43,1.795],[2.52,1.78,2.6,1.73],[2.57,1.7],[2.5,1.74,2.43,1.75]],0,1.82,paint,tr,baru.z,baru.y,.025)}
// lampu mundur menempel di bumper, knalpot ditarik ke balik bumper
for(const o of car.children)if(rvm.includes(o.material))o.position.z=2.685;
for(const o of car.children){const p=o.isMesh&&o.geometry.parameters;if(p&&p.radiusTop===.04&&p.height===.25)o.position.set(.6,.35,2.53)}
// ================= dari bodi.js =================
// BODI MONOKOK (muat setelah car.js, sebelum weather.js)
{const Z=1.65,doff=new T.MeshBasicMaterial({color:0x050506}),plat=M(0x121315);
 // roda belakang dimundurkan: overhang belakang lebih pendek
 for(const w of wheels)if(!w.front)w.g.position.z=Z;
 for(const q of sprs)if(q.b.z>0)q.b.z=q.t.z=Z;
 for(const o of car.children){const p=o.isMesh&&o.geometry.parameters;if(p&&p.width===.2&&p.height===.38&&p.depth===.95&&o.position.z>0)o.position.z=Z}
 // lengkungan fender belakang ikut mundur (panel samping & pintu belakang)
 const geser=z=>.2*Math.max(0,Math.min(1,(z-.45)/.54,(2.6-z)/.67));
 const panel=[...car.children];for(const n of['Pintu kanan belakang','Pintu kiri belakang'])panel.push(...doors[n].g.children);
 for(const o of panel){if(!o.isMesh||(o.material!==paint&&o.material!==liner)||o.geometry.parameters&&o.geometry.parameters.width!==undefined)continue;
  o.updateMatrix();const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox;if(b.max.x-b.min.x>.2)continue;
  const dz=o.parent===car?0:o.parent.position.z,p=g.attributes.position;
  if(o.parent===car){g.applyMatrix4(o.matrix);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1)}
  for(let i=0;i<p.count;i++)if(p.getY(i)<.95)p.setZ(i,p.getZ(i)+geser(p.getZ(i)+dz));
  p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}
 for(const x of[-1,1]){
  // side skirt / rocker: satu garis lurus dengan bawah bemper
  box(.11,.13,2.26,dark,x*.93,.435,.1,car);box(.11,.13,.3,dark,x*.93,.435,-2.05,car);box(.11,.13,.5,dark,x*.93,.435,2.34,car);
  // inner fender hitam doff di belakang tiap ban
  for(const z of[-1.45,Z]){box(.04,.6,.98,doff,x*.66,.61,z,car);box(.3,.04,.98,doff,x*.8,.9,z,car)}}
 // pelat kolong rata
 box(1.34,.05,4.6,plat,0,.37,.2,car);                 // tengah, depan sampai belakang
 box(1.84,.05,.55,plat,0,.385,2.33,car);              // belakang roda belakang
 box(1.84,.05,.3,plat,0,.385,-2.04,car);              // depan roda depan
 box(1.86,.11,.1,dark,0,.425,-2.19,car);box(1.86,.11,.1,dark,0,.425,2.58,car)}  // bibir bawah bemper
// ruang belok ban depan: roda sedikit ke dalam, dinding kolong depan digeser
for(const w of wheels)if(w.front)w.g.position.x=Math.sign(w.g.position.x)*.8;
for(const o of car.children){const p=o.isMesh&&o.geometry.parameters;if(!p)continue;
 if(o.position.z<0&&((p.width===.04&&p.height===.6)||(p.width===.2&&p.height===.38)))o.position.x=Math.sign(o.position.x)*.42;
 if(p.width===1.34&&p.depth===4.6)o.scale.x=.62}
// buang benda yang ditabrak ban depan saat belok
for(const o of[...car.children]){const p=o.isMesh&&o.geometry.parameters;if(!p)continue;
 if(p.width===1.9&&p.height===.12&&p.depth===4.4){car.remove(o);              // lantai utuh diganti dua potong
  box(1.9,.12,3.6,dark,0,.42,.8,car);box(.96,.12,1.2,dark,0,.42,-1.6,car)}
 else if(p.width===.04&&p.height===.07&&p.depth===2.4)car.remove(o);          // side skirt lama
 else if(p.width===.2&&p.height===.38&&o.position.z<0)car.remove(o);          // liner depan lama
 else if(p.width===.4&&p.height===.2&&p.depth===.3)o.position.x=-.24}         // kotak aki
// lengkungan fender depan dinaikkan sedikit supaya ban tidak menabrak saat suspensi turun
for(const o of car.children){if(!o.isMesh||o.material!==paint)continue;const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox;
 if(b.max.x-b.min.x>.2||b.min.z>-2||b.max.z>-.7)continue;const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i);if(z>-1.96&&z<-.94&&y>.5&&y<.93)p.setY(i,.45+(y-.45)*1.14)}
 p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}
// ban belakang: beri ruang, naikkan lengkungan fender, buang sun visor yang menonjol
for(const o of[...car.children]){const p=o.isMesh&&o.geometry.parameters;if(!p)continue;
 if(p.width===1.9&&p.height===.12&&p.depth===3.6){car.remove(o);box(1.9,.12,2.2,dark,0,.42,.1,car);box(1.32,.12,1.4,dark,0,.42,1.9,car)}
 else if(p.width===.2&&p.height===.38&&o.position.z>0)car.remove(o);
 else if(p.width===.34&&p.height===.02&&p.depth===.2)car.remove(o)}
{const panel=[...car.children];for(const n of['Pintu kanan belakang','Pintu kiri belakang'])panel.push(...doors[n].g.children);
 for(const o of panel){if(!o.isMesh||(o.material!==paint&&o.material!==liner)||o.geometry.parameters&&o.geometry.parameters.width!==undefined)continue;
  const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox,dz=o.parent===car?0:o.parent.position.z;
  if(b.max.x-b.min.x>.2||b.max.z+dz<1.2||b.min.z+dz>2.2)continue;const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i)+dz;if(z>1.14&&z<2.18&&y>.5&&y<.93)p.setY(i,.45+(y-.45)*1.14)}
  p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}}
// ===== REAR DEFOGGER + WIPER BELAKANG =====
const wiperBelakang=new T.Group();
{const garis=M(0xb5703c),q=(a,b,c,t)=>(1-t)*(1-t)*a+2*t*(1-t)*b+t*t*c;
 for(let t=.1;t<.8;t+=.1)box(1.5-.18*t,.005,.005,garis,0,q(1.19,1.53,1.72,t)-.003-tr.position.y,q(2.53,2.51,2.33,t)-.008-tr.position.z,tr);
 wiperBelakang.position.set(0,1.22-tr.position.y,2.61-tr.position.z);wiperBelakang.rotation.set(-.25,0,1.45);tr.add(wiperBelakang);
 box(.04,.04,.04,black0,0,0,-.015,wiperBelakang);box(.018,.32,.012,black0,0,.16,0,wiperBelakang);box(.012,.36,.016,black0,-.016,.24,-.008,wiperBelakang)}

