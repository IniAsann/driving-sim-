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