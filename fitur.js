// ================= dari pemain.js =================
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
;
// ================= dari sabuk.js =================
// SABUK PENGAMAN + SUARA LOCK SESUAI JARAK (muat setelah main.js)
// buang sabuk pajangan lama
for(const o of[...bodyG.children]){const p=o.isMesh&&o.geometry.parameters;if(p&&p.width===.04&&p.height===.75&&p.depth===.012)bodyG.remove(o)}
const kainSabuk=M(0x5a5f66),logam=M(0xc9ced4),merah=M(0xd22a20),hitam=M(0x0c0d0f);
function tali(a,b,g){const d=b.clone().sub(a),o=box(.048,d.length(),.01,kainSabuk,0,0,0,g);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
const terpasang=seats.map(()=>false);
const sabuk=seats.map(([x,z],i)=>{const s=x<0?-1:1,tengah=x===0;
 // pangkal menempel di pilar: depan, baris 2, baris 3 (kursi tengah: di sandaran)
 const dinding=tengah?.2:s*.86,zp=tengah?z+.3:z<.5?.35:z<1.5?1.33:2.2,tinggi=tengah?1.3:1.39,zl=tengah?z+.23:zp;
 const lepas=new T.Group(),pasang=new T.Group();bodyG.add(lepas,pasang);
 const bx=x-s*.26;box(.05,.1,.05,hitam,bx,.76,z+.12,bodyG);box(.03,.02,.035,merah,bx,.815,z+.12,bodyG);   // pengunci di sisi seberang
 for(const g of[lepas,pasang])box(.03,.07,.05,hitam,dinding,tinggi,zp,g);        // pangkal atas
 box(.01,tinggi-.72,.048,kainSabuk,dinding-s*.01,(tinggi+.72)/2,zl,lepas);box(.016,.06,.05,logam,dinding-s*.016,.98,zl,lepas); // menggantung tegak
 const atas=V(dinding-s*.01,tinggi,zp),bahu=V(x+s*.15,1.27,z+.04),kunci=V(bx,.82,z+.11);
 tali(atas,bahu,pasang);tali(bahu,V(x-s*.19,.87,z+.04),pasang);tali(V(x-s*.19,.87,z+.04),kunci,pasang);   // menyilang dada
 tali(V(x+s*.26,.73,z+.16),V(x+s*.2,.865,z-.01),pasang);tali(V(x+s*.2,.865,z-.01),V(x-s*.2,.865,z-.01),pasang);tali(V(x-s*.2,.865,z-.01),kunci,pasang); // pinggang
 box(.035,.04,.02,logam,bx,.84,z+.11,pasang);
 return{lepas,pasang}});
function klik(){audioInit();if(AC&&bus){const t=AC.currentTime+.01;burst(bus,t,.03,'bandpass',2600,3,.9);burst(bus,t+.06,.02,'bandpass',3400,3,.6)}}
const tombolSabuk=btn('Sabuk',()=>{if(!st.inCar)return;terpasang[st.seat]=!terpasang[st.seat];klik();say(terpasang[st.seat]?'Sabuk terpasang':'Sabuk dilepas')},$('side'));
tombolSabuk.style.fontSize='13px';btns.push({b:tombolSabuk,on:()=>st.inCar&&terpasang[st.seat]});
// peringatan beep berulang
const belumPasang=()=>st.inCar&&!terpasang[st.seat];
let kursiLama=st.seat,jedaBeep=0;
function bipSabuk(){if(!AC||st.third)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.frequency.value=950;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.02);g.gain.setValueAtTime(.18,t+.28);g.gain.linearRampToValueAtTime(0,t+.32);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.35)}
const cuacaSebelumSabuk=updateCuaca;updateCuaca=function(dt){cuacaSebelumSabuk(dt);
 if(st.seat!==kursiLama){if(kursiLama>=0)terpasang[kursiLama]=false;kursiLama=st.seat}   // pindah/keluar = sabuk lepas
 sabuk.forEach((q,i)=>{q.pasang.visible=terpasang[i];q.lepas.visible=!terpasang[i]});
 if(belumPasang()&&Math.abs(speed)>1){if((jedaBeep-=dt)<=0){jedaBeep=.8;bipSabuk()}}else jedaBeep=0};
// lampu indikator merah di speedometer
const gambarPanel=drawCluster;drawCluster=function(blink){gambarPanel(blink);
 if(!belumPasang()||!st.engine||(Math.abs(speed)>1&&!blink))return;
  c2.save();c2.translate(76,58);c2.scale(.85,.85);
 c2.strokeStyle=c2.fillStyle='#ff3b30';c2.lineWidth=2.5;
 c2.beginPath();c2.arc(0,-8,4,0,7);c2.fill();c2.beginPath();c2.moveTo(-5,12);c2.lineTo(-5,1);c2.quadraticCurveTo(0,-5,5,1);c2.lineTo(5,12);c2.stroke();
 c2.beginPath();c2.moveTo(8,-4);c2.lineTo(-8,12);c2.stroke();c2.restore()};
// suara lock/unlock memudar sesuai jarak (hilang di sekitar 50 meter)
sfxLock=function(unlock=false){audioInit();if(!AC)return;
 const jarak=st.inCar?0:Math.hypot(me.x-car.position.x,me.z-car.position.z),v=Math.pow(Math.max(0,1-Math.max(0,jarak-3)/47),2);if(!v)return;
 beepData.then(d=>sBeep||(sBeep=AC.decodeAudioData(d))).then(b=>{const o=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  o.buffer=b;f.type='lowpass';f.frequency.value=9000/(1+jarak/20);g.gain.value=v;o.connect(f);f.connect(g);g.connect(AC.destination);o.start(0,0,unlock?.8:.38)}).catch(e=>console.error(e))};
// ===== TOMBOL IKON + MESIN DI BAWAH KAMERA =====
let ikonSiap=false,tombolKunci=null;
function pasangIkon(){const cari=t=>[...document.querySelectorAll('button')].find(b=>b.textContent===t);
 const kamera=cari('Kamera'),cuaca=cari('Waktu & Cuaca');tombolKunci=cari('Lock');
 mesinB=mesinB||cari('Mesin');                                   // simpan dulu sebelum tulisannya diganti
 const ikon=(b,isi,nama)=>{b.innerHTML=isi;b.title=nama;b.setAttribute('aria-label',nama);b.style.cssText+=';width:46px;height:46px;padding:0;font-size:22px;border-radius:10px'};
 ikon(kamera,'📷','Kamera');ikon(cuaca,'🌦️','Waktu dan cuaca');ikon(tombolKunci,'🔓','Kunci');
 ikon(mesinB,'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" style="vertical-align:middle;pointer-events:none"><path d="M12 3v9M7 6.5a8 8 0 1 0 10 0"/></svg>','Mesin');
 document.body.append(mesinB);mesinB.style.cssText+=';position:fixed;left:8px;top:calc(62px + env(safe-area-inset-top,0px))';
 more.style.fontSize='22px';
 const panel=$('wC').parentNode;panel.style.left='62px'}
const cuacaSebelumIkon=updateCuaca;updateCuaca=function(dt){cuacaSebelumIkon(dt);
 if(!ikonSiap){ikonSiap=true;pasangIkon()}
 const k=st.locked?'🔒':'🔓';if(tombolKunci.textContent!==k)tombolKunci.textContent=k};
// tukar posisi tombol pintu dan ⋯
{const pintu=document.querySelector('[title="Keluar mobil"]');$('side').insertBefore(pintu,more);pintu.style.fontSize='22px'}
;
// ================= dari kontak.js =================
// KONTAK KEYLESS: 0=OFF, 1=ACC, 2=ON, 3=mesin hidup (muat paling akhir)
st.power=0;
const tahap=()=>st.engine?3:st.power;
const tombol=nama=>btns[acts.findIndex(a=>a[0]===nama)].b;
const tombolMesin=tombol('Mesin'),WARNA=['','#f2a900','#2f7de1','#1faa59'];
function bunyi(f,d,v){audioInit();if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}
function tekanMesin(){if(!st.inCar)return say('Masuk mobil dulu');if(st.seat!==0)return say('Hanya pengemudi');
 const rem=keys.s||keys.arrowdown;
 if(st.engine){if(Math.abs(speed)>.5)return say('Hentikan mobil dulu');st.engine=false;st.power=0;bunyi(500,.15,.2);return say('OFF: mesin mati')}
 if(rem){if(!st.park&&st.gear)return say('Pindah ke P atau N untuk start');st.engine=true;st.power=2;return say('START: mesin hidup')}
 st.power=(st.power+1)%3;bunyi(st.power?1200:500,.12,.2);if(st.power===2)bunyi(140,1.4,.12);   // dengung pompa bensin
 say(['OFF: kelistrikan mati','ACC: head unit, meter, power outlet','ON: kelistrikan penuh. Injak rem + tekan untuk start'][st.power])}
tombolMesin.onpointerdown=e=>{e.preventDefault();tekanMesin()};acts.find(a=>a[0]==='Mesin')[2]=tekanMesin;
// fitur hanya bisa dipakai di tahap tertentu
function syarat(b,min){const asli=b.onpointerdown;b.onpointerdown=e=>{e.preventDefault();if(tahap()<min)return say(min===1?'Butuh posisi ACC':'Butuh posisi ON');asli(e)}}
for(const[n,min]of[['Wiper',1],['Lampu',2],['◀',2],['▶',2],['AC',2]]){syarat(tombol(n),min);const a=acts.find(a=>a[0]===n),f=a[2];a[2]=()=>{if(tahap()>=min)f()}}
for(const b of $('wmenu').children)syarat(b,2);
// head unit di dasbor + soket power outlet
const layar=bodyG.children.find(o=>o.isMesh&&o.geometry.parameters&&o.geometry.parameters.width===.32&&o.geometry.parameters.height===.18);
const lampuSoket=new T.MeshBasicMaterial({color:0x222222});
{const s=new T.Mesh(new T.CylinderGeometry(.028,.028,.02,14),M(0x0c0d0f));s.rotation.x=Math.PI/2;s.position.set(0,.82,-.59);bodyG.add(s);
 const c=new T.Mesh(new T.TorusGeometry(.028,.004,6,18),lampuSoket);c.position.set(0,.82,-.578);bodyG.add(c)}
// suara kipas AC saat ON (mesin belum hidup)
let kipas=null;
function suaraKipas(){if(!AC)return;if(!kipas){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();s.loop=true;f.type='lowpass';f.frequency.value=600;g.gain.value=0;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();kipas=g}
 kipas.gain.setTargetAtTime(tahap()===2&&st.ac&&st.inCar?.12:0,AC.currentTime,.3)}
const cuacaSebelumKontak=updateCuaca;updateCuaca=function(dt){const t=tahap();
 if(st.locked)st.power=0;
 if(t<1)st.wiper=false;
 if(t<2){st.head=false;st.sein=0;$('wmenu').hidden=true}
 cuacaSebelumKontak(dt);
 layar.material.color.setHex(t?0x1d3a55:0x05070a);layar.material.emissive.setHex(t?0x10253a:0);
 lampuSoket.color.setHex(t?0x35ff6a:0x222222);
 tombolMesin.style.background=WARNA[t];tombolMesin.style.color=t===1?'#000':'#fff';
 suaraKipas()};
// layar meter: menyala di ACC, ikon self check di sisi kiri
let mulaiCek=0,tahapLama=0;
// ikon digambar di kotak 24x24, (x,y) = titik tengah
function ikonPanel(nama,x,y,warna,skala=1){c2.save();c2.translate(x,y);c2.scale(skala,skala);c2.strokeStyle=c2.fillStyle=warna;c2.lineWidth=2.5;c2.lineCap=c2.lineJoin='round';
 const garis=(...p)=>{c2.beginPath();c2.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c2.lineTo(p[i],p[i+1]);c2.stroke()};
 const bulat=(a,b,r,isi)=>{c2.beginPath();c2.arc(a,b,r,0,7);isi?c2.fill():c2.stroke()};
 const huruf=(t,b,s)=>{c2.font='bold '+s+'px sans-serif';c2.textAlign='center';c2.fillText(t,0,b)};
 if(nama==='mesin'){garis(-7,-4,-1,-4,0,-6,5,-6,5,-2,8,-2,8,7,-3,7,-7,3,-7,-4);garis(-4,-9,3,-9);garis(-1,-9,-1,-5);garis(-11,-3,-11,5);garis(-11,1,-7,1);garis(11,-3,11,7)}
 else if(nama==='oli'){garis(-8,-2,2,-2,2,6,-8,6,-8,-2);garis(2,0,11,-5);garis(-8,0,-11,-4,-8,-5);garis(-4,-2,-4,-6);garis(-7,-6,-1,-6);bulat(11,3,2,true)}
 else if(nama==='aki'){garis(-10,-5,10,-5,10,8,-10,8,-10,-5);garis(-7,-5,-7,-8,-4,-8,-4,-5);garis(4,-5,4,-8,7,-8,7,-5);garis(-7,1,-3,1);garis(3,1,7,1);garis(5,-1,5,3)}
 else if(nama==='abs'){bulat(0,0,8);c2.beginPath();c2.arc(0,0,11.5,2.4,3.9);c2.stroke();c2.beginPath();c2.arc(0,0,11.5,-.75,.75);c2.stroke();huruf('ABS',3,7.5)}
 else if(nama==='traksi'){garis(-8,0,-5,-7,5,-7,8,0,-8,0);garis(-8,0,-8,3,8,3,8,0);bulat(-4,1,1,true);bulat(4,1,1,true);garis(-5,6,-7,8,-4,10);garis(5,6,3,8,6,10)}
 else if(nama==='airbag'){bulat(-5,-7,3,true);garis(-7,-2,-5,5,2,6,6,10);garis(-6,1,0,0);bulat(5,-1,5)}
 else if(nama==='eps'){bulat(-2,0,8);garis(-10,0,6,0);garis(-2,0,-2,8);bulat(-2,0,2,true);garis(10,-7,10,2);bulat(10,7,1.4,true)}
 else if(nama==='suhu'){garis(-1,-9,-1,3);bulat(-1,5,3,true);garis(1,-8,6,-8);garis(1,-4,6,-4);garis(1,0,6,0);garis(-10,9,-7,7,-5,9);garis(3,9,6,7,9,9)}
 else if(nama==='lampu'){c2.beginPath();c2.moveTo(0,-7);c2.quadraticCurveTo(11,-7,11,0);c2.quadraticCurveTo(11,7,0,7);c2.closePath();c2.stroke();for(const b of[-5,0,5])garis(-11,b+2,-4,b)}
 c2.restore()}
let _pbBtn,_pbEnt;
const remTangan=()=>{if(!_pbBtn){_pbBtn=[...document.querySelectorAll('#bot button')].find(e=>e.textContent.includes('P'));_pbEnt=_pbBtn&&btns.find(o=>o.b===_pbBtn)}return _pbEnt&&_pbEnt.on?!!_pbEnt.on():!!(_pbBtn&&_pbBtn.classList.contains('on'))};
const panelSebelumKontak=drawCluster;drawCluster=function(blink){const t=tahap();
 if(t>=2&&tahapLama<2)mulaiCek=performance.now();tahapLama=t;
 if(t===1||t===2){const r=rpm,a=st.ac;rpm=0;st.engine=true;if(t===1)st.ac=0;panelSebelumKontak(blink);st.engine=false;rpm=r;st.ac=a}
   if(t===1||t===2){/* ...biarkan baris 57 kamu seperti aslinya... */}
 else panelSebelumKontak(blink);
  c2.fillStyle='#04060a';c2.fillRect(0,0,95,200);
 if(blink&&(st.haz||st.sein<0)){c2.fillStyle='#3dff7a';c2.beginPath();c2.moveTo(16,30);c2.lineTo(38,18);c2.lineTo(38,42);c2.closePath();c2.fill()}   // sein kiri
 if(t===0)return;
 const cek=t===2&&performance.now()-mulaiCek<2500;    // hanya posisi ON
 if(t===2){
  ikonPanel('mesin',16,110,'#ffb020',.85);ikonPanel('oli',42,110,'#ff3b30',.85);ikonPanel('aki',69,110,'#ff3b30',.85)}
 if(cek){
  ikonPanel('abs',16,52,'#ffb020',.85);ikonPanel('traksi',48,52,'#ffb020',.85);
  ikonPanel('eps',16,82,'#ff3b30',.85);ikonPanel('suhu',48,82,'#ff3b30',.85);ikonPanel('airbag',76,82,'#ff3b30',.85)}
 if(t>=2&&belumPasang()&&(Math.abs(speed)<=1||blink)){ // gambar ulang seatbelt agar utuh & sejajar
  c2.save();c2.translate(76,52);c2.scale(.85,.85);c2.strokeStyle=c2.fillStyle='#ff3b30';c2.lineWidth=2.5;c2.lineCap=c2.lineJoin='round';
  c2.beginPath();c2.arc(0,-8,4,0,7);c2.fill();c2.beginPath();c2.moveTo(-5,12);c2.lineTo(-5,1);c2.quadraticCurveTo(0,-5,5,1);c2.lineTo(5,12);c2.stroke();
  c2.beginPath();c2.moveTo(8,-4);c2.lineTo(-8,12);c2.stroke();c2.restore()}
 if(st.head)ikonPanel('lampu',66,30,'#4dff7a',.85);
 if(t>=2&&remTangan()){c2.save();c2.translate(c2.canvas.width-145,95);c2.scale(.85,.85);c2.strokeStyle=c2.fillStyle='#ff3b30';c2.lineWidth=2.5;
  c2.beginPath();c2.arc(0,0,9,0,7);c2.stroke();c2.beginPath();c2.arc(0,0,12.5,2.3,4);c2.stroke();c2.beginPath();c2.arc(0,0,12.5,-.8,.8);c2.stroke();
  c2.font='bold 11px sans-serif';c2.textAlign='center';c2.textBaseline='middle';c2.fillText('P',0,1);c2.restore()}};                                                
// layar tegak: pindahkan sein/hazard/rem tangan ke atas kanan agar tombol Rem tidak tertutup
document.head.insertAdjacentHTML('beforeend','<style>@media (orientation:portrait){#bot{bottom:auto;top:calc(62px + env(safe-area-inset-top,0px));left:auto;right:8px;transform:none}}</style>');
;
// ================= dari pedal.js =================
// PEDAL GAS & REM + KAKI PENGEMUDI (muat paling akhir)
// buang pedal pajangan lama
for(const o of[...bodyG.children]){const p=o.isMesh&&o.geometry.parameters;if(p&&p.height===.02&&p.depth===.07&&(p.width===.1||p.width===.14))bodyG.remove(o)}
const logamPedal=M(0x9aa0a6),karetPedal=M(0x17181a);
function pedalBaru(x,y,z){const g=new T.Group();g.position.set(x,y,z);bodyG.add(g);return g}
// dinding api: pembatas bawah antara ruang mesin dan kabin
box(1.8,.66,.03,dark,0,.69,-.965,bodyG);
// kedua pedal menggantung dari poros di bawah dasbor, telapak miring menghadap pengemudi
function buatPedal(x,yTapak,lebar,tinggi){const g=pedalBaru(x,.75,-.86),dy=yTapak-.75,dz=.12,sdt=-.55;
 const p=new T.Group();p.position.set(0,dy,dz);p.rotation.x=sdt;g.add(p);
 box(lebar,tinggi,.022,logamPedal,0,0,0,p);
 for(let y=-tinggi/2+.018;y<tinggi/2-.008;y+=.03)box(lebar-.012,.01,.006,karetPedal,0,y,.014,p);
 // batang penghubung dari poros ke belakang telapak
 const a=V(0,0,0),b=V(0,dy-.008,dz-.014),d=b.clone().sub(a),batang=box(.025,.022,d.length(),logamPedal,0,0,0,g);
 batang.position.copy(d).multiplyScalar(.5);batang.quaternion.setFromUnitVectors(V(0,0,1),d.clone().normalize());
 const poros=box(.06,.03,.03,karetPedal,0,0,0,g);
 return{g,injakDi:V(0,dy+.52*.015,dz+.85*.015)}}
const rem=buatPedal(.4,.6,.11,.09),gas=buatPedal(.57,.585,.065,.18),pRem=rem.g,pGas=gas.g;
// kaki pengemudi: paha, betis, sepatu
function kakiDuduk(){const paha=box(.11,.1,1,celana,0,0,0,bodyG),betis=box(.09,.09,1,celana,0,0,0,bodyG),sepatuG=new T.Group();bodyG.add(sepatuG);
 box(.105,.065,.22,sepatu,0,-.03,-.06,sepatuG);return{paha,betis,sepatuG}}
const kananD=kakiDuduk(),kiriD=kakiDuduk();
function ruas(o,a,b){const d=b.clone().sub(a);o.position.copy(a).addScaledVector(d,.5);o.scale.z=d.length();o.quaternion.setFromUnitVectors(V(0,0,1),d.normalize())}
// lutut dihitung dari pinggul dan pergelangan (lutut selalu menekuk ke atas)
function aturKaki(k,pinggul,mata){const P=.41,B=.39,d=mata.clone().sub(pinggul),L=Math.min(P+B-.001,d.length()),u=d.clone().normalize();
 const a=(P*P-B*B+L*L)/(2*L),h=Math.sqrt(Math.max(0,P*P-a*a)),atas=V(0,1,0).addScaledVector(u,-u.y).normalize(),lutut=pinggul.clone().addScaledVector(u,a).addScaledVector(atas,h);
 ruas(k.paha,pinggul,lutut);ruas(k.betis,lutut,mata);k.sepatuG.position.copy(mata)}
let tGas=0,tRem=0,sisi=0,tPedal=performance.now();   // sisi: 0 = kaki di rem, 1 = di gas
function gerakPedal(){const kini=performance.now(),dt=Math.min(.05,(kini-tPedal)/1000);tPedal=kini;
 const setir=st.inCar&&st.seat===0,diremT=setir&&(keys.s||keys.arrowdown),digas=setir&&!diremT&&(keys.w||keys.arrowup),l=1-Math.exp(-dt*16);
 tRem+=((diremT?1:0)-tRem)*l;tGas+=((digas?1:0)-tGas)*l;if(diremT)sisi+=(0-sisi)*l;else if(digas)sisi+=(1-sisi)*l;
 pRem.rotation.x=.24*tRem;pGas.rotation.x=.22*tGas;pRem.updateMatrix();pGas.updateMatrix();
 // telapak kaki menempel di pedal; sedikit terangkat bila tidak diinjak
 const diRem=rem.injakDi.clone().applyMatrix4(pRem.matrix),diGas=gas.injakDi.clone().applyMatrix4(pGas.matrix),injak=Math.max(tRem,tGas);
 const telapak=diRem.lerp(diGas,sisi),angkat=.035*(1-injak)+.05*Math.sin(Math.PI*sisi)*(1-injak);
 const mata=telapak.add(V(0,.07+angkat,.11+angkat*.5));
 kananD.sepatuG.rotation.x=.45-.25*injak;kiriD.sepatuG.rotation.x=.3;
 aturKaki(kananD,V(.56,.73,.14),mata);aturKaki(kiriD,V(.33,.73,.14),V(.24,.57,-.61));
 for(const k of[kananD,kiriD])k.paha.visible=k.betis.visible=k.sepatuG.visible=setir;
 // kaki kotak lama disembunyikan khusus kursi pengemudi
 for(const o of fig.children){const p=o.geometry&&o.geometry.parameters;if(p&&(p.depth===.5||p.height===.36))o.visible=!setir}}
const cuacaSebelumPedal=updateCuaca;updateCuaca=function(dt){cuacaSebelumPedal(dt);gerakPedal()};
// tombol Gas 2x lebih tinggi daripada Rem; tombol samping digeser naik
document.head.insertAdjacentHTML('beforeend','<style>#gas{align-items:flex-end}#gas button[data-k="w"]{height:116px}#side{bottom:calc(140px + env(safe-area-inset-bottom,0px))}</style>');
// SETIR lebih besar & naik; speedometer diturunkan ke belakang setir
col.position.y=1.03;wheel.scale.set(1.22,1.22,1);hands.scale.set(1.22,1.22,1);
for(const{h}of hand)h.scale.set(1/1.22,1/1.22,1);     // ukuran tangan tetap
pod.position.set(.45,1.045,-.57);pod.scale.set(.75,.75,.55);
// speedometer hitam total saat posisi OFF
const panelSebelumMati=drawCluster;
drawCluster=function(blink){panelSebelumMati(blink);
 if(tahap()===0){c2.fillStyle='#000';c2.fillRect(0,0,512,200)}};
;
// ================= dari lampu.js =================
// LAMPU JAUH + LAMPU JALAN (muat paling akhir)
st.jauh=false;
// ---- lampu jalan tambahan di sisi jalan utara-selatan (sebelumnya gelap) ----
const tiangL=mk(),kepalaL=mk(),kolamP=[],kolamU=[],halo=[];
for(let i=0;i<pl.length;i+=30)halo.push(pl[i]+9,6.8,pl[i+2]+9);          // halo untuk lampu lama
for(let i=0;i<10;i++)for(let j=0;j<10;j++){const x0=xr[i]+hw[i],x1=xr[i+1]-hw[i+1],z0=xr[j]+hw[j],z1=xr[j+1]-hw[j+1];
 for(let b=z0+30;b<z1-10;b+=60)for(const[x,d]of[[x0+1.2,-1],[x1-1.2,1]]){addCol(x,b,.4,.4);
  bx(x,.14,b,.2,7,.2,0x55595e,0,0,0,tiangL);bx(x+d,7,b,2.2,.2,.2,0x55595e,0,0,0,tiangL);bx(x+d*2,6.8,b,.8,.2,.5,0xfff2c0,0,0,0,kepalaL);
  halo.push(x+d*2,6.8,b);const q=x+d*3;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){kolamP.push(q+u*9,.21,b+v*9);kolamU.push(u/2+.5,v/2+.5)}}}
out(tiangL,flatMat);out(kepalaL,new T.MeshBasicMaterial({vertexColors:true}));
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(kolamP,3));g.setAttribute('uv',new T.Float32BufferAttribute(kolamU,2));g.computeBoundingSphere();
 poolMat.side=T.DoubleSide;S.add(new T.Mesh(g,poolMat));
 for(const o of S.children.filter(o=>o.material===poolMat))S.add(new T.Mesh(o.geometry,poolMat))}   // digandakan agar lebih terang
function tekstur(w,h,gambar){const c=document.createElement('canvas');c.width=w;c.height=h;gambar(c.getContext('2d'));return new T.CanvasTexture(c)}
const haloM=new T.PointsMaterial({size:3.2,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,color:0xffdf9a,
 map:tekstur(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)})});
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(halo,3));g.computeBoundingSphere();S.add(new T.Points(g,haloM))}
// ---- sorot lampu mobil di aspal (ringan untuk HP) ----
const sorotTx=tekstur(128,256,g=>{g.filter='blur(6px)';for(const[lebar,a]of[[1,.4],[.75,.4],[.45,.5]]){const r=g.createLinearGradient(0,256,0,0);
 r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(.18,'rgba(255,255,255,'+a+')');r.addColorStop(.6,'rgba(255,255,255,'+a*.7+')');r.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=r;g.beginPath();g.moveTo(64-lebar*20,250);g.lineTo(64+lebar*20,250);g.lineTo(64+lebar*56,8);g.lineTo(64-lebar*56,8);g.fill()}});
function sorotAspal(lebar,panjang){const m=new T.Mesh(new T.PlaneGeometry(lebar,panjang),new T.MeshBasicMaterial({map:sorotTx,color:0xfff0c8,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
 m.rotation.x=-Math.PI/2;m.position.set(0,.22,-2.2-panjang/2);car.add(m);return m}
const dekat=sorotAspal(9,22),jauh=sorotAspal(14,70);
// tombol Lampu: 1x dekat, 2x jauh, 3x mati
function putarLampu(){if(tahap()<2)return say('Butuh posisi ON');
 if(!st.head){st.head=true;st.jauh=false}else if(!st.jauh)st.jauh=true;else{st.head=false;st.jauh=false}
 say(!st.head?'Lampu mati':st.jauh?'Lampu jauh':'Lampu dekat')}
tombol('Lampu').onpointerdown=e=>{e.preventDefault();putarLampu()};acts.find(a=>a[0]==='Lampu')[2]=putarLampu;
// Dim: lampu jauh hanya selama tombol ditahan (ketukan singkat = satu kedipan)
let dimTahan=false,dimSampai=0;
const dimAktif=()=>tahap()>=2&&dimTahan;
const tombolDim=btn('Dim',()=>{},$('menu'));
tombolDim.onpointerdown=e=>{e.preventDefault();if(tahap()<2)return say('Butuh posisi ON');dimTahan=true;tombolDim.setPointerCapture(e.pointerId)};
tombolDim.onpointerup=tombolDim.onpointercancel=tombolDim.onlostpointercapture=()=>dimTahan=false;
btns.push({b:tombolDim,on:dimAktif});
const cuacaSebelumLampu=updateCuaca;updateCuaca=function(dt){cuacaSebelumLampu(dt);
 if(!st.head)st.jauh=false;
 const dim=dimAktif(),tinggi=st.jauh||dim,nyala=st.head||dim;
 const malam=Math.min(1,poolMat.opacity/.9);haloM.opacity=malam*.9;
 dekat.visible=nyala&&!tinggi;jauh.visible=tinggi;dekat.material.opacity=jauh.material.opacity=malam;
 if(dim)head.forEach(m=>glow(m,true));
 spot.distance=tinggi?160:70;spot.angle=tinggi?.5:.6;spot.intensity=nyala?(tinggi?3.5:2):0;spot.target.position.set(0,tinggi?.9:0,tinggi?-40:-14)};
// ikon lampu jauh biru di speedometer
const panelSebelumLampu=drawCluster;drawCluster=function(blink){panelSebelumLampu(blink);
 if((st.jauh||dimAktif())&&tahap()>=2){c2.fillStyle='#000';c2.fillRect(53,19,26,22);ikonPanel('lampu',66,30,'#4d9bff',.85)}};
// kaca samping: sedikit lebih terang dari kabin (first person), gelap dari luar & third person
const cuacaSebelumKaca=updateCuaca;
updateCuaca=function(dt){cuacaSebelumKaca(dt);
 const dalam=st.inCar&&!st.third,malam=Math.min(1,poolMat.opacity/.9);
 glassS.opacity=dalam?.48-.1*malam:.6;glassS.emissive.setHex(dalam&&malam>.5?0x0a1119:0)};
// ===== TOMBOL & GERAK WIPER BELAKANG =====
let wiperB=false,wtB=0;
const tombolWiperB=btn('Wiper Blk',()=>{if(tahap()<1)return say('Butuh posisi ACC');wiperB=!wiperB},$('menu'));
btns.push({b:tombolWiperB,on:()=>wiperB});
const cuacaSebelumWiperB=updateCuaca;updateCuaca=function(dt){cuacaSebelumWiperB(dt);
 if(tahap()<1)wiperB=false;
 if(wiperB||wtB%(Math.PI*2)>.15)wtB+=dt*4;else wtB=0;
 wiperBelakang.rotation.z=1.45-1.1*(1-Math.cos(wtB))};
// ===== AIR HUJAN DI KACA BELAKANG (disapu wiper belakang) =====
const kacaB=kanvas(512,256),airB=bahanAir(kacaB),alirB=[];let ujungB=null,keringB=0;
for(const o of tr.children.filter(o=>o.material===glassR))o.children.filter(c=>c.material===airBodi).forEach(c=>o.remove(c));
const lapisB=(()=>{const g=new T.PlaneGeometry(1.68,1,12,16),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){const t=uv.getY(i);p.setXYZ(i,p.getX(i),1.2+.7*t-.16*t*t-tr.position.y+.003,2.56-.04*t-.17*t*t-tr.position.z+.008)}
 g.computeVertexNormals();const m=new T.Mesh(g,airB);tr.add(m);return m})();
// titik pada bilah -> posisi di kanvas kaca belakang
function diKacaB(h){const p=V(-.016,h,0).applyMatrix4(wiperBelakang.matrix),t=(.7-Math.sqrt(Math.max(0,.49-.64*(p.y+tr.position.y-1.2))))/.32;
 return[(p.x+.84)/1.68*512,(1-Math.max(-.05,Math.min(1,t)))*256]}
function sapuB(){const g=kacaB.g;wiperBelakang.updateMatrix();const kini=[.06,.15,.24,.33,.42].map(diKacaB),lama=ujungB;ujungB=kini;if(!lama)return;
 const geser=Math.hypot(kini[4][0]-lama[4][0],kini[4][1]-lama[4][1]);if(geser<.5)return;
 g.globalCompositeOperation='destination-out';g.fillStyle=g.strokeStyle='rgba(0,0,0,.85)';
 g.beginPath();lama.forEach((q,n)=>n?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));for(let n=4;n>=0;n--)g.lineTo(kini[n][0],kini[n][1]);g.closePath();g.fill();
 for(let n=alirB.length-1;n>=0;n--)if(g.isPointInPath(alirB[n].x,alirB[n].y))alirB.splice(n,1);
 g.lineWidth=4;g.beginPath();kini.forEach((q,n)=>n?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();g.globalCompositeOperation='source-over';
 if(adaAir)for(let n=Math.min(8,geser/4);n>0;n--){const f=Math.random();   // butiran di batas ujung wiper
  butir(g,lama[4][0]+(kini[4][0]-lama[4][0])*f+Math.random()*7-3.5,lama[4][1]+(kini[4][1]-lama[4][1])*f+Math.random()*7-3.5,.8+Math.random()*1.8)}
 kacaB.t.needsUpdate=true}
const cuacaSebelumAirB=updateCuaca;updateCuaca=function(dt){cuacaSebelumAirB(dt);
 const hujan=W.hujan>.03?W.hujan:0,g=kacaB.g;
 if(hujan)tetesan(kacaB,Math.round(hujan*190*dt+Math.random()));
 else if(adaAir&&(keringB-=dt)<0){keringB=1;g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.05)';g.fillRect(0,0,512,256);g.globalCompositeOperation='source-over';kacaB.t.needsUpdate=true}
 if(adaAir)alirkan(kacaB,alirB,14,hujan,dt,0);
 sapuB();
 if(!adaAir){g.clearRect(0,0,512,256);alirB.length=0}
 airB.opacity=Math.min(1,basah*4);lapisB.visible=adaAir};
// ===== LIMITER KECEPATAN =====
const PILIHAN=[0,20,30,60,80];let iBatas=0,vLalu=0;
const ikonBatas=n=>'<svg width="30" height="30" viewBox="0 0 30 30" style="vertical-align:middle;pointer-events:none">'+(n
 ?'<circle cx="15" cy="15" r="13" fill="#fff" stroke="#e0352b" stroke-width="3.5"/><text x="15" y="19.5" text-anchor="middle" font-size="12" font-weight="bold" fill="#111">'+n+'</text>'
 :'<path d="M4 21a11 11 0 1 1 22 0M15 21l6-8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="15" cy="21" r="2.5" fill="currentColor"/>')+'</svg>';
const tombolBatas=btn('',()=>{if(st.seat>0)return say('Hanya pengemudi');iBatas=(iBatas+1)%PILIHAN.length;const n=PILIHAN[iBatas];
 tombolBatas.innerHTML=ikonBatas(n);say(n?'Limiter '+n+' km/jam':'Limiter mati')},$('top'));
tombolBatas.innerHTML=ikonBatas(0);tombolBatas.title='Limiter kecepatan';tombolBatas.style.cssText+=';width:46px;height:46px;padding:0;border-radius:10px';
btns.push({b:tombolBatas,on:()=>iBatas>0});
const cuacaSebelumBatas=updateCuaca;updateCuaca=function(dt){cuacaSebelumBatas(dt);
 const maks=PILIHAN[iBatas]/3.6;
 if(maks&&speed>maks)speed=Math.max(maks,Math.min(speed,vLalu)-4*dt);   // turun halus bila sudah terlanjur lebih cepat
 vLalu=speed};