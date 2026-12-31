// WAKTU & CUACA
const W={cuaca:'cerah',aktif:'cerah',auto:true,jam:12,timer:90,gelap:0,awan:.15,hujan:0,kabut:700,kilat:0,jeda:6,siap:false};
// cuaca: [seberapa kelabu, tebal awan, jumlah hujan, jarak kabut]
const CUACA={cerah:[0,.15,0,750],berawan:[.2,.6,0,650],mendung:[.65,1,0,480],hujan:[.75,1,.55,300],badai:[.92,1,1,190]};
// warna langit menurut jam
const LANGIT=[[0,0x0b1026],[4.5,0x1a2448],[5.6,0xe8967a],[7,0xbcd9f0],[12,0x86c4f2],[15.5,0xa5c9e8],[17.4,0xf0b370],[18.3,0xd0604c],[19.3,0x2b2a55],[21,0x0b1026],[24,0x0b1026]];
const wSky=new T.Color(),wAbu=new T.Color(),wFog=new T.Fog(0,120,700);
const wSun=new T.DirectionalLight(0xffffff,.6);S.add(wSun);
function warnaLangit(j){let i=1;while(i<LANGIT.length-1&&LANGIT[i][0]<j)i++;const[a,ca]=LANGIT[i-1],[b,cb]=LANGIT[i];return wSky.setHex(ca).lerp(wAbu.setHex(cb),(j-a)/(b-a))}
// awan
const awanCv=document.createElement('canvas');awanCv.width=awanCv.height=256;
{const g=awanCv.getContext('2d');for(let i=0;i<90;i++){const x=Math.random()*256,y=Math.random()*256,r=14+Math.random()*30;
 for(const dx of[-256,0,256])for(const dy of[-256,0,256]){const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x+dx-r,y+dy-r,r*2,r*2)}}}
const awanTx=new T.CanvasTexture(awanCv);awanTx.wrapS=awanTx.wrapT=T.RepeatWrapping;awanTx.repeat.set(4,4);
const awan=new T.Mesh(new T.PlaneGeometry(1600,1600),new T.MeshBasicMaterial({map:awanTx,transparent:true,depthWrite:false,fog:false}));
awan.rotation.x=Math.PI/2;awan.position.y=230;S.add(awan);
// hujan
const NH=900,tetes=Array.from({length:NH},()=>[Math.random()*30-15,Math.random()*14,Math.random()*30-15]);
const hujanG=new T.BufferGeometry();hujanG.setAttribute('position',new T.BufferAttribute(new Float32Array(NH*6),3));
const hujanM=new T.LineSegments(hujanG,new T.LineBasicMaterial({color:0xbfd4e8,transparent:true,opacity:.55}));hujanM.frustumCulled=false;S.add(hujanM);
function gerakHujan(dt){const n=Math.round(NH*W.hujan),p=hujanG.attributes.position.array,c=Math.cos(car.rotation.y),s=Math.sin(car.rotation.y);
 for(let i=0;i<n;i++){const t=tetes[i];t[1]-=14*dt;if(t[1]<0)t[1]+=14;
  const x=cam.position.x+t[0],y=t[1],z=cam.position.z+t[2],X=x-car.position.x,Z=z-car.position.z;
    const dalam=Math.abs(X*c-Z*s)<1.05&&X*s+Z*c>-2.5&&X*s+Z*c<2.9&&y<2;   // tidak hujan di dalam kabin
  p.set(dalam?[0,-9,0,0,-9,0]:[x,y,z,x+.03,y+.45,z],i*6)}
 hujanG.setDrawRange(0,n*2);hujanG.attributes.position.needsUpdate=true}
// suara hujan
let suaraH=null;
function suaraHujan(){if(!AC)return;if(!suaraH){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();s.loop=true;f.type='lowpass';g.gain.value=0;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();suaraH={f,g}}
  const kabin=st.inCar&&!st.third;let maks=0,total=0;
 for(const[n,d]of Object.entries(doors))if(n!=='Kap mesin'){const b=d.open?1:d.win?Math.min(1,-d.win.position.y/.62):0;maks=Math.max(maks,b);total+=b}
 const buka=kabin?Math.min(1,maks*.75+total*.07):1;   // 0 = kabin tertutup, 1 = terbuka / di luar
 suaraH.g.gain.setTargetAtTime(W.hujan*(.05+.14*buka),AC.currentTime,.15);suaraH.f.frequency.setTargetAtTime(900+4100*buka*buka,AC.currentTime,.15)}
// panel pengaturan
function panelCuaca(){const p=document.createElement('div');p.hidden=true;
 p.style.cssText='position:fixed;left:8px;top:64px;z-index:5;background:#14202cee;color:#fff;border:1px solid #fff5;border-radius:10px;padding:10px;width:230px';
 p.innerHTML='Cuaca <select id="wC"><option value="cerah">Cerah</option><option value="berawan">Berawan</option><option value="mendung">Mendung</option><option value="hujan">Hujan</option><option value="badai">Badai</option><option value="auto">Otomatis (siklus)</option></select><br><br><label><input type="checkbox" id="wA" checked> Jam mengikuti HP</label><br><br>Jam <b id="wT"></b><input type="range" id="wR" min="0" max="23.75" step="0.25" style="width:100%"><div id="wP" style="display:flex;flex-wrap:wrap;gap:4px"></div>';
 document.body.append(p);
 $('wC').onchange=e=>{W.cuaca=e.target.value;W.timer=90;if(W.cuaca!=='auto')W.aktif=W.cuaca};
 const manual=j=>{W.auto=false;$('wA').checked=false;W.jam=j};
 $('wA').onchange=e=>W.auto=e.target.checked;$('wR').oninput=e=>manual(+e.target.value);
 for(const[n,j]of[['Fajar',5.5],['Pagi',8],['Siang',12],['Sore',15.5],['Senja',18.25],['Malam',22]])btn(n,()=>manual(j),$('wP'));
 btn('Waktu & Cuaca',()=>p.hidden=!p.hidden,$('top'))}
// dipanggil tiap frame dari main.js
function updateCuaca(dt){if(!W.siap){W.siap=true;panelCuaca()}
 if(W.cuaca==='auto'&&(W.timer-=dt)<0){const u=Object.keys(CUACA);W.aktif=u[(u.indexOf(W.aktif)+1)%u.length];W.timer=90;say('Cuaca: '+W.aktif)}
 if(W.auto){const d=new Date();W.jam=d.getHours()+d.getMinutes()/60}
 const[g,a,h,k]=CUACA[W.aktif],l=Math.min(1,dt*.6);W.gelap+=(g-W.gelap)*l;W.awan+=(a-W.awan)*l;W.hujan+=(h-W.hujan)*l;W.kabut+=(k-W.kabut)*l;
 // jam di langit bergeser pelan menuju jam tujuan (1,5 jam game per detik)
 if(W.tampil===undefined)W.tampil=W.jam;
 const beda=(W.jam-W.tampil+36)%24-12;W.tampil=(W.tampil+Math.sign(beda)*Math.min(Math.abs(beda),1.5*dt)+24)%24;
 const j=W.tampil,siang=Math.max(0,Math.min(1,(j-4.8)/2.4,(19.6-j)/2.4));st.night=siang<.35;
 if(W.aktif==='badai'&&(W.jeda-=dt)<0){W.jeda=4+Math.random()*9;W.kilat=.18;if(AC&&bus)burst(bus,AC.currentTime+.6,1,'lowpass',220,.7,1.2,.05)}
 const kilat=(W.kilat-=dt)>0?1:0;
 warnaLangit(j).lerp(wAbu.setHex(0x6e7882).multiplyScalar(.15+.85*siang),W.gelap);if(kilat)wSky.setHex(0xcfd8ff);
 S.background=wSky;wFog.color.copy(wSky);wFog.far=W.kabut;wFog.near=Math.min(120,W.kabut*.2);S.fog=wFog;
 const hangat=Math.max(0,1-Math.abs(j-6.2)/1.8,1-Math.abs(j-17.8)/1.8);
 hemi.color.setHex(0x6b7db5).lerp(wAbu.setHex(0xddeeff),siang);hemi.intensity=.5+.4*siang-.12*W.gelap*siang+kilat*1.5;
 wSun.color.setHex(0x8fa4e0).lerp(wAbu.setHex(0xfff0d8),siang).lerp(wAbu.setHex(0xffa860),hangat);wSun.intensity=(.12+.5*siang)*(1-.85*W.gelap);
 const sd=(j-6)/12*Math.PI;wSun.position.set(Math.cos(sd)*80,70*(1-siang)+(15+Math.max(0,Math.sin(sd))*90)*siang,30);
 awan.material.opacity=W.awan;awan.material.color.setScalar((.18+.82*siang)*(1-.45*W.gelap));awan.position.x=cam.position.x;awan.position.z=cam.position.z;
 awanTx.offset.x=(cam.position.x/400+performance.now()/4e5)%1;awanTx.offset.y=(cam.position.z/400)%1;
 poolMat.opacity=.9*(1-siang);
 if($('wT').offsetParent){$('wT').textContent=String(j|0).padStart(2,'0')+':'+String(Math.round(j%1*60)%60).padStart(2,'0');if(W.auto)$('wR').value=j}
 gerakHujan(dt);suaraHujan()}