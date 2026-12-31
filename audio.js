// suara sein (rekaman dari pengguna): "tik" saat lampu menyala, "tok" saat padam
let AC=null,sTick=null,sTock=null,lastB=false,bus=null,fl=null,eng=null,rpm=850,thr=0,sStart=null,sIdle=null,sRev=null,sAccC=null,sFanA=null,sFanB=null,sDoorO=null,sDoorC=null,sWin=null,acPrev=0,acB=null,acPh=2,acT=5,slowPrev=true,psein=0,phaz=false,NB=null,mesinB=null;
const b64buf=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer;
function audioInit(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();AC.decodeAudioData(b64buf(SK)).then(b=>sTick=b);AC.decodeAudioData(b64buf(SO)).then(b=>sTock=b);AC.decodeAudioData(b64buf(ES)).then(b=>sStart=b);AC.decodeAudioData(b64buf(EI)).then(b=>sIdle=b);AC.decodeAudioData(b64buf(ER)).then(b=>sRev=b);AC.decodeAudioData(b64buf(EC)).then(b=>sAccC=b);AC.decodeAudioData(b64buf(EA)).then(b=>sFanA=b);AC.decodeAudioData(b64buf(EB)).then(b=>sFanB=b);AC.decodeAudioData(b64buf(DO)).then(b=>sDoorO=b);AC.decodeAudioData(b64buf(DC)).then(b=>sDoorC=b);AC.decodeAudioData(b64buf(WSX)).then(b=>sWin=b);bus=AC.createGain();fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=9000;bus.connect(fl);const cp=AC.createDynamicsCompressor();cp.threshold.value=-22;cp.ratio.value=8;cp.knee.value=10;fl.connect(cp);cp.connect(AC.destination)}if(AC.state==='suspended')AC.resume()}catch(e){}}
addEventListener('pointerdown',audioInit);
// mesin: starter + idle + rev (rekaman pengguna). Di dalam kabin diredam lowpass; kaca/pintu terbuka membukanya.
// suara panjang bertukar pelan: tiap suara memutar rekaman utuh dari posisi acak, saling memudar 1,2 dtk.
// Tanpa potongan pendek -> tidak 'robotik', dan tanpa loop pendek -> tidak terdengar berulang.
function voices(L,buf,rate,dt){const F=Math.min(1.2,buf.duration/3),D=buf.duration-.05;L.v=L.v||[];
 for(const v of L.v)v.pos+=rate*dt;
 const last=L.v[L.v.length-1];
 if(!last||last.pos>D-F-.1){const off=Math.random()*Math.max(0,buf.duration-2*F-.3),o=AC.createBufferSource(),g=AC.createGain();o.buffer=buf;o.playbackRate.value=rate;g.gain.value=0;o.connect(g);g.connect(L.g);o.start(0,off);L.v.push({o,g,pos:off,off})}
 for(const v of L.v){v.g.gain.value=Math.sin(Math.max(0,Math.min(1,(v.pos-v.off)/F,(D-v.pos)/F))*Math.PI/2);v.o.playbackRate.value=rate}
 L.v=L.v.filter(v=>{if(v.pos>=D){try{v.o.stop()}catch(_){}return false}return true})}
function stopVoices(L){for(const v of L.v||[]){try{v.o.stop(AC.currentTime+.4)}catch(_){}}L.v=[]}
// mesin: starter + idle + rev (rekaman pengguna). Di dalam kabin diredam lowpass; kaca/pintu terbuka membukanya.
const FC=1788.8,FE=1652.2;
const HANN=Float32Array.from({length:32},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/31));
// butiran (granular): potongan acak 0,2 dtk dari rekaman saling tumpang 50% -> tidak ada pola yang berulang
function grains(L,buf,rate,now){if(L.next<now)L.next=now;
 while(L.next<now+.12){const D=.2,r=rate*(1+(Math.random()-.5)*.03),o=AC.createBufferSource(),g=AC.createGain(),dur=D/r;o.buffer=buf;o.playbackRate.value=r;o.connect(g);g.connect(L.g);
  g.gain.setValueCurveAtTime(HANN,L.next,dur);o.start(L.next,Math.random()*Math.max(0,buf.duration-D-.02),D);L.next+=dur/2}}
// mesin: starter + idle (rekaman luar) + akselerasi (rekaman kabin & rekaman luar). Dicampur otomatis:
// di kabin yang terdengar rekaman kabin; kaca/pintu terbuka atau di luar mobil -> rekaman luar.
function engineAudio(dt){if(!AC||!bus)return;const now=AC.currentTime;
 // deteksi aksi untuk SFX: sein/hazard, pintu/kap/bagasi, kaca
 if(st.sein!==psein){sfxStalk();psein=st.sein}if(st.haz!==phaz){sfxHaz();phaz=st.haz}
 for(const[n,d]of Object.entries(doors)){if(d.po===undefined){d.po=d.open;d.pw=!!d.wd}
  if(d.open!==d.po){d.po=d.open;if(d.open){sfxDoor(true,n);d.closing=false}else d.closing=true}
  if(d.closing&&Math.abs(d.g.rotation[d.axis])<.07){d.closing=false;sfxDoor(false,n)}
  if(d.win&&!!d.wd!==d.pw){d.pw=!!d.wd;sfxWin(d,d.pw)}}
 if(st.engine&&!eng&&sStart&&sIdle&&sRev&&sAccC&&sFanA&&sFanB){const lay=(dest)=>{const g=AC.createGain();g.gain.value=0;g.connect(dest);return{g,v:[]}};
  const a=AC.createBufferSource(),ag=AC.createGain();a.buffer=sStart;a.connect(ag);ag.connect(bus);a.start();ag.gain.value=.3;
  const idf=AC.createBiquadFilter();idf.type='lowpass';idf.frequency.value=9000;idf.connect(bus);
  const af=AC.createBiquadFilter();af.type='lowpass';af.frequency.value=1700;af.connect(bus);
  eng={a:{o:a,g:ag},i:lay(idf),c:lay(af),r:lay(af),idf,af,t0:now};rpm=850;
  const ii=AC.createBufferSource();ii.buffer=sIdle;ii.loop=true;ii.connect(eng.i.g);ii.start(now+1.0);eng.ii=ii;
  const fb=AC.createGain();fb.gain.value=0;const ffl=AC.createBiquadFilter();ffl.type='lowpass';ffl.frequency.value=9000;fb.connect(ffl);ffl.connect(bus);eng.ffl=ffl;const mkf=(b)=>{const o=AC.createBufferSource(),g=AC.createGain();o.buffer=b;o.loop=true;g.gain.value=0;o.connect(g);g.connect(fb);o.start();return{o,g}};
  eng.fa=mkf(sFanA);eng.fb=mkf(sFanB);eng.fbus=fb;acPrev=0;acPh=2;acT=4.5+Math.random()*2;slowPrev=true}
 if(!st.engine&&eng){const e=eng;eng=null;for(const k of[e.a,e.i,e.c,e.r]){k.g.gain.cancelScheduledValues(now);k.g.gain.setTargetAtTime(0,now,.08)}try{e.a.o.stop(now+.6);e.ii.stop(now+.6);e.fa.o.stop(now+.6);e.fb.o.stop(now+.6)}catch(_){}[e.i,e.c,e.r].forEach(stopVoices)}
 const cab=st.inCar&&!st.third;let open=0;
 if(cab)for(const n of['Pintu kanan depan','Pintu kiri depan']){const d=doors[n];open=Math.max(open,d.open?1:0,-(d.win?d.win.position.y:0)/.62*.9)}
 const dist=Math.hypot(cam.position.x-car.position.x,cam.position.z-car.position.z),m=cab?open:1;
 // makin jauh makin pelan dan makin tumpul; di dalam kabin lebih pelan
 fl.frequency.setTargetAtTime(cab?9000:9000/(1+dist/20),now,.1);bus.gain.setTargetAtTime(cab?.25+.2*open:.6*6/(6+dist),now,.1);
 if(eng){const gas=(keys.w||keys.arrowup)&&st.seat===0?1:0,v=Math.abs(speed);let tgt,up,dn;
// CVT: rpm naik/turun linear (tanpa pindah gigi); gas -> rpm tinggi, lepas gas -> kembali ke rpm jelajah
  if(st.gear){tgt=gas?2400+v*45:Math.max(850,1000+v*45);up=3400;dn=1500}else{tgt=850+gas*3600;up=6000;dn=4000}
  rpm+=Math.max(-dn*dt,Math.min(up*dt,tgt-rpm));rpm=Math.min(4400,Math.max(850,rpm));thr+=(gas-thr)*Math.min(1,dt*6);
  const rn=Math.max(0,(rpm-850)/3550),sn=Math.min(1,Math.abs(speed)/33),boost=Math.max(Math.pow(rn,2.4),Math.pow(sn,2.8)),qc=.12+.88*boost,qe=.25+.75*boost,q=cab?qc+(qe-qc)*open:qe;   // senyap saat jalan pelan; makin keras saat rpm/kecepatan tinggi atau geber; di kabin lebih senyap
  const wr=Math.min(1,Math.max(0,(rpm-1000)/700)),el=Math.max(0,Math.min(1,(now-eng.t0-1)/.9)),vol=(.7+.25*thr)*el*q,sa=Math.sin(wr*Math.PI/2)*vol;
  const gi=Math.cos(wr*Math.PI/2)*vol,gc=sa*Math.cos(m*Math.PI/2),gr=sa*Math.sin(m*Math.PI/2);
  eng.i.g.gain.setTargetAtTime(gi*(1+.08*Math.sin(now*1.9)+.05*Math.sin(now*4.3)),now,.05);eng.c.g.gain.setTargetAtTime(gc,now,.05);eng.r.g.gain.setTargetAtTime(gr,now,.05);
  eng.idf.frequency.setTargetAtTime(cab?650+3000*open:9000,now,.1);eng.af.frequency.setTargetAtTime(cab?900+1500*open:1700,now,.1);eng.ii.playbackRate.setTargetAtTime(rpm/850*(1+.004*Math.sin(now*2.3)+.003*Math.sin(now*5.1)),now,.05);
  // kipas AC: berputar naik (nada naik) saat dinyalakan dan melambat saat dimatikan, seperti di rekaman
  // siklus otomatis seperti rekaman: kipas kencang -> kipas pelan -> mesin saja -> kipas lagi, terus berulang
  const slow=Math.abs(speed)<5.55;if(slow&&!slowPrev){acPh=2;acT=4.5+Math.random()*2}slowPrev=slow;   // melambat ke <20 km/jam: mulai lagi dari mesin saja, lalu kipas
  acT-=dt;if(acT<=0){acPh=(acPh+1)%3;const R=[[7,10],[5,8],[4.5,6.5]][acPh];acT=R[0]+Math.random()*(R[1]-R[0])}
  const want=st.ac?[2,1,0][acPh]:0;if(want!==acPrev){for(const[F,lv]of[[eng.fa,2],[eng.fb,1]]){const was=acPrev===lv,is=want===lv;if(was===is)continue;F.g.gain.cancelScheduledValues(now);F.o.playbackRate.cancelScheduledValues(now);
    if(is){if(acPrev===0){F.o.playbackRate.setValueAtTime(.5,now);F.o.playbackRate.linearRampToValueAtTime(1,now+1.3);F.g.gain.setValueAtTime(0,now);F.g.gain.linearRampToValueAtTime(1,now+1.3)}else{F.o.playbackRate.setValueAtTime(1,now);F.g.gain.setValueAtTime(F.g.gain.value,now);F.g.gain.linearRampToValueAtTime(1,now+.4)}}
    else{if(want===0){F.o.playbackRate.setValueAtTime(1,now);F.o.playbackRate.linearRampToValueAtTime(.5,now+1.2);F.g.gain.setValueAtTime(1,now);F.g.gain.linearRampToValueAtTime(0,now+1.2)}else{F.g.gain.setValueAtTime(1,now);F.g.gain.linearRampToValueAtTime(0,now+.4)}}}
   acPrev=want}
  eng.fbus.gain.setTargetAtTime((cab?.3+.7*open:1)*Math.max(0,Math.min(1,(6.4-Math.abs(speed))/.85)),now,.15);eng.ffl.frequency.setTargetAtTime(cab?600+3000*open:9000,now,.1);   // kipas: jelas sampai 20 km/jam lalu hilang; lebih jelas di luar, teredam di kabin
  for(const[L,b,r,g]of[[eng.c,sAccC,rpm/FC,gc],[eng.r,sRev,rpm/FE,gr]])g>.004?voices(L,b,r,dt):stopVoices(L)}}
// SFX sintetis (tanpa file audio): pintu, kap, bagasi, dan motor power window
let sfxB=null,sfxF=null,sfxN=null;
function sfxInit(){if(sfxB||!AC)return;sfxB=AC.createGain();sfxF=AC.createBiquadFilter();sfxF.type='lowpass';sfxF.frequency.value=9000;sfxB.connect(sfxF);sfxF.connect(AC.destination);sfxN=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=sfxN.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
function sxTone(f0,f1,dur,vol,t0,type){const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g);g.connect(sfxB);o.start(t0);o.stop(t0+dur+.02)}
function sxNoise(fc,q,dur,vol,t0,type){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=sfxN;f.type=type||'lowpass';f.frequency.value=fc;f.Q.value=q;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(f);f.connect(g);g.connect(sfxB);s.start(t0,Math.random()*.4,dur+.02)}
// jarak & posisi pendengar: di kabin sedikit teredam, di luar mengecil seiring jarak
function sfxSpace(wp){const cab=st.inCar&&!st.third,dist=cam.position.distanceTo(wp);sfxF.frequency.setValueAtTime(cab?3500:9000/(1+dist/20),AC.currentTime);return cab?1:6/(6+dist)}
function sfxDoor(d,kind){if(!AC||!sfxB)return;const t=AC.currentTime+.01,big=!d.side,v=sfxSpace(d.g.localToWorld(V(0,1,.5)))*(big?1.1:1);
 if(kind==='close'){sxTone(big?70:95,big?32:42,big?.35:.22,.9*v,t);sxNoise(big?300:450,.7,big?.25:.14,.6*v,t);sxNoise(3200,1.2,.012,.5*v,t+.025,'highpass');sxNoise(2600,1.2,.012,.45*v,t+.07,'highpass');sxTone(1700,1500,.04,.12*v,t+.07)}
 else{sxNoise(3000,1,.012,.35*v,t,'highpass');sxTone(2400,1900,.03,.08*v,t);
  if(big){sxNoise(1800,.5,.5,.12*v,t+.05);sxTone(70,40,.2,.35*v,t+.55)}else{sxTone(310,430,.22,.035*v,t+.04,'sawtooth');sxTone(80,50,.1,.25*v,t+.45)}}}
function sfxMotor(d,i,on,wp){
 if(on&&!d.mot){const t=AC.currentTime,g=AC.createGain(),vg=AC.createGain(),f=AC.createBiquadFilter(),o1=AC.createOscillator(),o2=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain();
  f.type='lowpass';f.frequency.value=900;o1.type='sawtooth';o1.frequency.value=175+i*9+(d.wd?0:25);o2.type='square';o2.frequency.value=350+i*17+(d.wd?0:50);lf.frequency.value=13+i;lg.gain.value=.012;
  g.gain.value=0;g.gain.setTargetAtTime(.045,t,.03);lf.connect(lg);lg.connect(g.gain);o1.connect(f);o2.connect(f);f.connect(g);g.connect(vg);vg.connect(sfxB);o1.start();o2.start();lf.start();
  sxNoise(2500,1,.015,.2*sfxSpace(wp),t+.005,'highpass');d.mot={g,vg,o:[o1,o2,lf]}}
 if(d.mot){d.mot.vg.gain.setTargetAtTime(sfxSpace(wp)*(st.inCar&&!st.third?.9:.5),AC.currentTime,.05);
  if(!on){const t=AC.currentTime,m=d.mot;d.mot=null;m.g.gain.cancelScheduledValues(t);m.g.gain.setTargetAtTime(0,t,.02);m.o.forEach(o=>o.stop(t+.15));const v=sfxSpace(wp);sxTone(120,70,.07,.25*v,t);sxNoise(1200,1,.03,.2*v,t)}}}
function sfxUpdate(dt){if(!AC)return;sfxInit();if(!sfxB)return;
 Object.values(doors).forEach((d,i)=>{if(d.po===undefined)d.po=d.open;
  if(d.open!==d.po){d.po=d.open;if(d.open){d.pc=false;sfxDoor(d,'open')}else d.pc=true}
  if(d.pc&&Math.abs(d.g.rotation[d.axis])<.04){d.pc=false;sfxDoor(d,'close')}
  if(d.win)sfxMotor(d,i,Math.abs((d.wd?-.62:0)-d.win.position.y)>.003,d.g.localToWorld(V(0,1.2,.5)))})}
// ===== SFX sintetis (dibuat langsung di game) =====
function noiseBuf(){const n=AC.sampleRate|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;return b}
function burst(dest,t,dur,type,f,q,vol,att=.002){if(!NB)NB=noiseBuf();const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,Math.random()*.4,dur+.02)}
function thump(dest,t,f0,dur,vol){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.5,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.02)}
function sfxDoor(open,name){if(!AC||!bus)return;const t=AC.currentTime+.01,hood=name==='Kap mesin',tr=name==='Bagasi';
 const smp=open?sDoorO:sDoorC;   // rekaman pengguna; kap & bagasi diputar sedikit lebih berat (lebih lambat)
 if(smp){const o=AC.createBufferSource(),g=AC.createGain();o.buffer=smp;o.playbackRate.value=hood||tr?.85:1;g.gain.value=open?.8:(st.inCar&&!st.third?2:1)*.9;o.connect(g);g.connect(bus);o.start();return}
 if(open){burst(bus,t,.035,'bandpass',2400,2.2,.5);burst(bus,t+.05,.22,'bandpass',hood||tr?900:520,1.1,.16,.04);if(tr||hood)burst(bus,t+.1,.7,'highpass',3200,.7,.07,.1)}   // tuas/kunci lepas + engsel (+ peredam gas)
 else{thump(bus,t,hood||tr?70:95,.17,.95);burst(bus,t,.14,'lowpass',600,.7,.6);burst(bus,t+.045,.03,'bandpass',2600,2.5,.45)}}                // bantingan + klik kunci
function sfxWin(d,down){const t=AC.currentTime+.01,rem=Math.abs((down?-.62:0)-(d.win?d.win.position.y:0)),dur=Math.max(.9,rem/.182);
 if(d.wsn)for(const n of d.wsn){try{n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(n.g.gain.value,t);n.g.gain.linearRampToValueAtTime(0,t+.06);n.o.stop(t+.1)}catch(_){}}
 // rekaman pengguna: awal motor (0-0,5 dtk) + dengung (0,5-3,1) dipotong sepanjang jarak sisa + benturan di ujung (3,25-3,7)
 const V=(st.inCar&&!st.third?2.2:.9)*.5,S=.5,E=.45,mid=Math.max(.05,dur-S-E),ns=[];
 const play=(when,off,len,fi,fo)=>{const o=AC.createBufferSource(),g=AC.createGain();o.buffer=sWin;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(V,when+fi);g.gain.setValueAtTime(V,when+len-fo);g.gain.linearRampToValueAtTime(0,when+len);o.connect(g);g.connect(bus);o.start(when,off,len);ns.push({o,g})};
 play(t,0,S+.04,.004,.04);play(t+S,S,mid+.04,.04,.04);play(t+dur-E,3.25,E,.04,.05);d.wsn=ns}
function cabinSfx(f){if(!AC||!st.inCar||st.third)return;const g=AC.createGain();g.gain.value=[.7,.65,.4,.4,.4,.22,.22][st.seat];g.connect(AC.destination);f(g,AC.currentTime+.005)}
function sfxStalk(){cabinSfx((g,t)=>{burst(g,t,.02,'bandpass',1600,3,.55);thump(g,t,260,.06,.3);burst(g,t+.05,.015,'bandpass',2200,3,.25)})}   // tuas sein tersenggol: tak-tk
function sfxHaz(){cabinSfx((g,t)=>{burst(g,t,.025,'bandpass',1900,2.5,.6);thump(g,t,320,.05,.35)})}
function snd(buf,v){if(!AC||!buf||v<=0)return;const o=AC.createBufferSource(),g=AC.createGain();o.buffer=buf;g.gain.value=v;o.connect(g);g.connect(AC.destination);o.start()}
let sBeep=null;
const beepData=fetch('unlock.mp3').then(r=>r.arrayBuffer());
function sfxLock(unlock=false){audioInit();if(!AC)return;
 beepData.then(d=>sBeep||(sBeep=AC.decodeAudioData(d))).then(b=>{const o=AC.createBufferSource();o.buffer=b;o.connect(AC.destination);o.start(0,0,unlock?.8:.38)}).catch(e=>console.error(e))}
// suara power window ikut kamera: senyap di third person, terdengar di first person
let gJendela=null,gMotor=null;
const kerasJendela=()=>st.inCar&&st.third?0:1;
function gerbang(tujuan){const g=AC.createGain();g.gain.value=kerasJendela();g.connect(tujuan);return g}
const winAsli=sfxWin,motorAsli=sfxMotor,updateSfxAsli=sfxUpdate;
sfxWin=function(d,down){if(!AC||!bus)return;gJendela=gJendela||gerbang(bus);const b=bus;bus=gJendela;winAsli(d,down);bus=b};
sfxMotor=function(d,i,on,wp){if(!AC||!sfxB)return;gMotor=gMotor||gerbang(sfxB);const b=sfxB;sfxB=gMotor;motorAsli(d,i,on,wp);sfxB=b};
sfxUpdate=function(dt){updateSfxAsli(dt);for(const g of[gJendela,gMotor])if(g)g.gain.value=kerasJendela()};
