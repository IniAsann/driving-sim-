// SOSOK PEMAIN (muat setelah main.js)
const rambutM=M(0x2a1a10),putih=M(0xffffff),pupil=M(0x1a1410),bibir=M(0x8a3f3f),sepatu=M(0x17181a),celana=M(0x2b3140);
function bentuk(geo,m,x,y,z,p){const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
const bola=(r,m,x,y,z,p)=>bentuk(new T.SphereGeometry(r,14,10),m,x,y,z,p);
const tabung=(a,b,h,m,x,y,z,p)=>bentuk(new T.CylinderGeometry(a,b,h,10),m,x,y,z,p);
const sendi=(x,y,z,p)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
// kepala bulat: wajah menghadap -z
function buatKepala(p){const k=sendi(0,0,0,p);
 bola(.135,skin,0,0,0,k).scale.set(1,1.12,1);
 for(const s of[-1,1]){bola(.026,putih,s*.048,.02,-.118,k).scale.z=.6;bola(.012,pupil,s*.048,.02,-.136,k);
  box(.05,.011,.012,rambutM,s*.048,.062,-.13,k);bola(.03,skin,s*.135,0,0,k).scale.set(.45,1,.7)}
 bentuk(new T.ConeGeometry(.022,.062,8),skin,0,-.018,-.142,k).rotation.x=-.45;       // hidung
 bentuk(new T.TorusGeometry(.032,.007,6,12,Math.PI),bibir,0,-.062,-.127,k).rotation.z=Math.PI; // mulut
 const r=bentuk(new T.SphereGeometry(.147,16,10,0,Math.PI*2,0,Math.PI*.5),rambutM,0,.015,.006,k);r.rotation.x=.42;r.scale.set(1,1.12,1.02);
 bola(.11,rambutM,0,.015,.055,k).scale.set(1.15,1.2,.8);
 return k}
// tangan berjari (menggantung ke bawah)
function buatTangan(p,s){box(.075,.085,.032,skin,0,-.04,0,p);
 for(let i=0;i<4;i++){const h=i===0||i===3?.058:.072;box(.015,h,.018,skin,-.028+i*.0187,-.082-h/2,0,p)}
 box(.018,.06,.02,skin,-s*.048,-.055,-.008,p).rotation.z=-s*.5}
for(const o of[...body.children])body.remove(o);
tabung(.2,.155,.5,shirt,0,1.17,0,body).scale.z=.62;                 // torso
bola(.2,shirt,0,1.41,0,body).scale.set(1,.42,.62);                   // bahu
bola(.158,celana,0,.93,0,body).scale.set(1,.65,.66);                 // pinggul
tabung(.052,.058,.1,skin,0,1.48,0,body);                             // leher
buatKepala(body).position.set(0,1.63,0);
const kaki=[-1,1].map(s=>{const paha=sendi(s*.092,.9,0,body);tabung(.083,.062,.42,celana,0,-.21,0,paha);
 const lutut=sendi(0,-.43,0,paha);bola(.062,celana,0,0,0,lutut);tabung(.062,.048,.4,celana,0,-.2,0,lutut);
 box(.11,.08,.23,sepatu,0,-.43,-.045,lutut);return{paha,lutut,s}});
const lengan=[-1,1].map(s=>{const bahu=sendi(s*.245,1.39,0,body);bahu.rotation.z=s*.07;bola(.064,shirt,0,0,0,bahu);tabung(.056,.044,.29,shirt,0,-.15,0,bahu);
 const siku=sendi(0,-.3,0,bahu);bola(.043,skin,0,0,0,siku);tabung(.042,.03,.25,skin,0,-.125,0,siku);
 const t=sendi(0,-.25,0,siku);buatTangan(t,s);return{bahu,siku,s}});
// sosok saat duduk di mobil: kepala baru, dan jari pada tangan di setir
for(const o of[...figHead.children])figHead.remove(o);
figHead.material=new T.MeshBasicMaterial({visible:false});buatKepala(figHead).position.y=.02;
for(const h of hand)for(let i=0;i<4;i++)box(.014,.018,.055,skin,0,-.036+i*.024,-.05,h.h);
// animasi jalan, arah badan, dan guncangan kamera
let langkah=0,ayun=0,hadap=null,px=me.x,pz=me.z,tLama=performance.now();
function gerakPemain(){const kini=performance.now(),dt=Math.max(.001,Math.min(.1,(kini-tLama)/1000));tLama=kini;
 const dx=me.x-px,dz=me.z-pz,jarak=Math.hypot(dx,dz);px=me.x;pz=me.z;
 if(st.inCar){hadap=null;ayun=0;return}
 const arah=yaw+look,jalan=jarak<1&&jarak/dt>.4;              // lompatan besar (keluar mobil) diabaikan
 if(hadap===null||!st.third)hadap=arah;
 else if(jalan){const t=Math.atan2(-dx,-dz),beda=Math.atan2(Math.sin(t-hadap),Math.cos(t-hadap));hadap+=beda*Math.min(1,dt*10)}
 if(jalan)langkah+=jarak*2.6;
 ayun+=((jalan?Math.min(1,jarak/dt/2.5):0)-ayun)*Math.min(1,dt*8);
 body.rotation.y=hadap;body.position.y=gh(me.x,me.z)+Math.abs(Math.cos(langkah))*.035*ayun;
 for(const k of kaki){const f=langkah+(k.s>0?Math.PI:0);k.paha.rotation.x=Math.sin(f)*.6*ayun;k.lutut.rotation.x=-Math.max(0,Math.cos(f))*.95*ayun}
 for(const l of lengan){const f=langkah+(l.s>0?0:Math.PI);l.bahu.rotation.x=Math.sin(f)*.55*ayun;l.siku.rotation.x=.12+(.25+Math.max(0,Math.sin(f))*.3)*ayun}
 if(!st.third){const g=Math.sin(langkah)*ayun;cam.position.y+=(Math.abs(Math.cos(langkah))-.6)*.07*ayun;
  cam.position.x+=Math.cos(arah)*g*.03;cam.position.z-=Math.sin(arah)*g*.03;cam.rotation.z=g*.008}}
// dijalankan tepat sebelum gambar utama, jadi main.js tidak perlu diubah
const gambarAsli=R.render.bind(R);R.render=(s,c)=>{if(c===cam)gerakPemain();gambarAsli(s,c)};
// ===== JARI DI SETIR (terlihat dari kursi pengemudi) =====
const pergelangan=hand.map(({s,h})=>{h.remove(...h.children);
 h.geometry=new T.BoxGeometry(.028,.092,.05).translate(s*.038,0,-.012);          // telapak di sisi luar setir
 for(let i=0;i<4;i++){const y=-.033+i*.022;
  box(.07,.016,.018,skin,0,y,.016,h);box(.018,.016,.036,skin,-s*.033,y,-.004,h)}  // jari melingkar di depan setir
 box(.018,.052,.018,skin,-s*.012,.062,.008,h).rotation.z=s*.5;                    // jempol
 return box(.042,.042,.07,skin,0,0,0,car)});
bodyG.add(...pergelangan);
const gambarJari=R.render.bind(R);R.render=(s,c)=>{if(c===cam)hand.forEach(({h,arm},i)=>{
 const w=pergelangan[i],arah=V(0,0,1).applyQuaternion(arm.quaternion),ujung=arm.position.clone().addScaledVector(arah,arm.scale.z/2);
 arm.scale.z-=.09;arm.position.addScaledVector(arah,-.045);                         // lengan baju dipendekkan agar jari tak tertutup
 w.position.copy(ujung).addScaledVector(arah,-.06);w.quaternion.copy(arm.quaternion);w.visible=h.visible});gambarJari(s,c)};
