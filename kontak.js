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

  c2.fillStyle='#04060a';c2.fillRect(0,0,95,200);
 if(t===0)return;
 const cek=t>=2&&performance.now()-mulaiCek<2500;
 if(t===2){                                           // baris 1: indikator wajib mesin
  ikonPanel('mesin',16,24,'#ffb020',.85);ikonPanel('oli',42,24,'#ff3b30',.85);ikonPanel('aki',69,24,'#ff3b30',.85)}
 if(cek){                                             // baris 2 (sejajar seatbelt) & baris 3
  ikonPanel('abs',16,52,'#ffb020',.85);ikonPanel('traksi',48,52,'#ffb020',.85);
  ikonPanel('eps',16,82,'#ff3b30',.85);ikonPanel('suhu',48,82,'#ff3b30',.85);ikonPanel('airbag',76,82,'#ff3b30',.85)}
 if(t>=2&&belumPasang()&&(Math.abs(speed)<=1||blink)){ // gambar ulang seatbelt agar utuh & sejajar
  c2.save();c2.translate(76,52);c2.scale(.85,.85);c2.strokeStyle=c2.fillStyle='#ff3b30';c2.lineWidth=2.5;c2.lineCap=c2.lineJoin='round';
  c2.beginPath();c2.arc(0,-8,4,0,7);c2.fill();c2.beginPath();c2.moveTo(-5,12);c2.lineTo(-5,1);c2.quadraticCurveTo(0,-5,5,1);c2.lineTo(5,12);c2.stroke();
  c2.beginPath();c2.moveTo(8,-4);c2.lineTo(-8,12);c2.stroke();c2.restore()}
 if(st.head)ikonPanel('lampu',cek?16:48,cek?110:52,'#4dff7a',.85);
 if(t>=2&&remTangan()){c2.save();c2.translate(c2.canvas.width-145,95);c2.scale(.85,.85);c2.strokeStyle=c2.fillStyle='#ff3b30';c2.lineWidth=2.5;
  c2.beginPath();c2.arc(0,0,9,0,7);c2.stroke();c2.beginPath();c2.arc(0,0,12.5,2.3,4);c2.stroke();c2.beginPath();c2.arc(0,0,12.5,-.8,.8);c2.stroke();
  c2.font='bold 11px sans-serif';c2.textAlign='center';c2.textBaseline='middle';c2.fillText('P',0,1);c2.restore()}};                                                
// layar tegak: pindahkan sein/hazard/rem tangan ke atas kanan agar tombol Rem tidak tertutup
document.head.insertAdjacentHTML('beforeend','<style>@media (orientation:portrait){#bot{bottom:auto;top:calc(62px + env(safe-area-inset-top,0px));left:auto;right:8px;transform:none}}</style>');
