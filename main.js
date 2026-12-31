
box(.1,.08,.05,dark,0,0,0,wheel);for(const x of[-.12,.12])box(.05,.03,.03,silver,x,0,.02,wheel);
const stK=new T.Group();stK.position.set(.08,-.09,-.06);col.add(stK);box(.15,.02,.02,dark,.075,0,0,stK);box(.035,.045,.035,silver,.165,0,0,stK);
const wpK=new T.Group();wpK.position.set(-.08,-.09,-.06);col.add(wpK);box(.15,.02,.02,dark,-.075,0,0,wpK);box(.035,.045,.035,silver,-.165,0,0,wpK);
const st={engine:false,head:false,haz:false,sein:0,night:false,inCar:true,wiper:false,seat:0,third:false,gear:0,hb:false,ac:1,locked:false,park:true},keys={};
let jx=0,jy=0,wt=0,ds=0,fr=0,pS=0,wh=[.02,.02,.02,.02],SH=.02,SP=0,SR=0,SvH=0,SvP=0,SvR=0;const CL=[[-.83,-1.45],[-.83,1.65],[.83,-1.45],[.83,1.65]];
let speed=0,steer=0,yaw=0,look=0,pitch=-.22,msgT=0;
let sSteer=0,leanR=0;
const me=V(0,1.65,0),$=id=>document.getElementById(id);
function say(t){$('msg').textContent=t;msgT=3}
function sit(i){if(st.locked&&!st.inCar)return say('Mobil terkunci');{st.seat=i;st.inCar=true;doors[seats[i][2]].open=false;look=0;pitch=-.22;jx=jy=0;$('knob').style.transform=''}}
function leave(){if(Math.abs(speed)>.5)return say('Hentikan mobil dulu');
 if(st.locked)return say('Buka kunci dulu'); 
const[x,z,d]=seats[st.seat],s=Math.sign(x)||-1;doors[d].open=true;st.inCar=false;st.seat=-1;speed=0;
 car.updateMatrixWorld();me.copy(bodyG.localToWorld(V(s*2.3,1.65,z)));look=s*Math.PI/2;pitch=-.4}
// badan pemain (terlihat di kamera orang ketiga)
const body=new T.Group();S.add(body);box(.45,.65,.25,shirt,0,1.05,0,body);box(.28,.28,.28,skin,0,1.55,0,body);
for(const x of[-.12,.12])box(.18,.72,.2,dark,x,.36,0,body);
for(const x of[-.31,.31])box(.14,.65,.16,shirt,x,1.03,0,body);
// sosok pemain saat duduk
const fig=new T.Group();car.add(fig);box(.4,.55,.22,shirt,0,1,.17,fig);
const figHead=box(.24,.26,.24,skin,0,1.43,.14,fig);box(.26,.08,.26,dark,0,.15,0,figHead);
for(const x of[-.11,.11]){box(.16,.14,.5,dark,x,.77,-.1,fig);box(.14,.36,.14,dark,x,.6,-.36,fig)}
const rest=[-.25,.25].map(x=>box(.1,.1,.46,shirt,x,.97,-.02,fig));
let flashT=0,flashN=0;
const acts=[['Kamera','k',()=>st.third=!st.third,()=>st.third],
['Mesin','e',()=>{if(!st.inCar)return say('Masuk mobil dulu');st.engine=!st.engine},()=>st.engine],
['Lampu','l',()=>st.head=!st.head,()=>st.head],
['◀','z',()=>st.sein=st.sein<0?0:-1,()=>st.sein<0],
['⚠️','h',()=>st.haz=!st.haz,()=>st.haz],
['▶','c',()=>st.sein=st.sein>0?0:1,()=>st.sein>0],
['(P)','b',()=>st.hb=!st.hb,()=>st.hb],
['AC','x',()=>{st.ac=st.ac?0:1},()=>st.ac>0],
['Kaca','g',()=>$('wmenu').hidden=!$('wmenu').hidden,()=>!$('wmenu').hidden],
['Wiper','v',()=>st.wiper=!st.wiper,()=>st.wiper],
['Lock','u',()=>{if(st.seat>0)return say('Hanya pengemudi');
 if(!st.locked&&st.engine)return say('Matikan mesin dulu');
 if(!st.locked&&Object.values(doors).some(d=>d.open))return say('Tutup pintu, kap, dan bagasi dulu');
 st.locked=!st.locked;st.fold=st.locked&&!st.inCar;flashT=performance.now();flashN=st.locked?1:2;sfxLock(!st.locked);say(st.locked?'Mobil terkunci':'Kunci terbuka')},()=>st.locked]];
function btn(label,fn,p){const b=document.createElement('button');b.textContent=label;b.onpointerdown=e=>{e.preventDefault();fn()};p.append(b);return b}
const btns=acts.map(a=>({b:btn(a[0],a[2],$('knu'.includes(a[1])?'top':'zhcb'.includes(a[1])?'bot':'e'===a[1]?'side':'menu')),on:a[3]}));
const WN=[['Kanan depan','Pintu kanan depan'],['Kiri depan','Pintu kiri depan'],['Kanan belakang','Pintu kanan belakang'],['Kiri belakang','Pintu kiri belakang']];
const wb=WN.map(([l,n])=>{const b=btn(l+' ▲',()=>{doors[n].wd=!doors[n].wd;b.textContent=l+(doors[n].wd?' ▼':' ▲')},$('wmenu'));return b});
btn('Semua',()=>{const dn=WN.some(([,n])=>!doors[n].wd);WN.forEach(([l,n],i)=>{doors[n].wd=dn;wb[i].textContent=l+(dn?' ▼':' ▲')})},$('wmenu'));
const more=btn('⋯',()=>{$('menu').hidden=!$('menu').hidden},$('side'));btns.push({b:more,on:()=>!$('menu').hidden});
btn('🚪',leave,$('side')).title='Keluar mobil';
const sits=seats.map((q,i)=>{const b=btn('👆',()=>sit(i),document.body);b.className='h';return{b,i,x:q[0],p:V(q[0],.95,q[1])}});
const handles=Object.values(doors).map(d=>{const b=btn('👆',()=>{if(st.locked)return say('Mobil terkunci');d.open=!d.open},document.body);b.className='h';return{d,b}});
const stick=$('stick');
function joy(e){const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-65)/45,y=(e.clientY-r.top-65)/45;const n=Math.max(1,Math.hypot(x,y));jx=x/n;jy=y/n;$('knob').style.transform=`translate(${jx*40}px,${jy*40}px)`}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);joy(e)};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))joy(e)};
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=()=>{jx=jy=0;$('knob').style.transform=''};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;const a=acts.find(a=>a[1]===k);if(a&&!e.repeat&&(st.seat===0||a[1]==='g'))a[2]()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.querySelectorAll('[data-k]').forEach(b=>{b.oncontextmenu=e=>e.preventDefault();
 b.onpointerdown=e=>{e.preventDefault();keys[b.dataset.k]=true;b.setPointerCapture(e.pointerId)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[b.dataset.k]=false});
// setir layar: diputar dengan jari, maksimal 1,5 putaran tiap arah
const sw=$('sw');let wa=null;
const angle=e=>{const r=sw.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
sw.onpointerdown=e=>{e.preventDefault();sw.setPointerCapture(e.pointerId);wa=angle(e)};
sw.onpointermove=e=>{if(wa===null||!sw.hasPointerCapture(e.pointerId))return;const a=angle(e),d=Math.atan2(Math.sin(a-wa),Math.cos(a-wa));wa=a;steer=Math.max(-1,Math.min(1,steer-d/(3*Math.PI)))};
sw.onpointerup=sw.onpointercancel=sw.onlostpointercapture=()=>wa=null;
// satu jari: melihat sekitar; dua jari (cubit): zoom kamera orang ketiga
const el=R.domElement,pts=new Map();let zoom=1;el.style.touchAction='none';el.oncontextmenu=e=>e.preventDefault();
const setZoom=z=>zoom=Math.max(.6,Math.min(2.5,z));
const gap=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
el.onpointerdown=e=>{e.preventDefault();pts.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture(e.pointerId)};
el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>pts.delete(e.pointerId);
el.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y,old=pts.size>1?gap():0;p.x=e.clientX;p.y=e.clientY;
 if(pts.size>1){if(st.third)setZoom(zoom*old/Math.max(1,gap()));return}
 look-=dx*.006;pitch=Math.max(-1.2,Math.min(.9,pitch-dy*.005))};
el.onwheel=e=>{if(st.third)setZoom(zoom*(e.deltaY>0?1.1:.9))};
// transmisi
const gears=[['P',2],['R',-1],['N',0],['D',1]].map(([n,v])=>{const b=btn(n,()=>{if(v&&Math.abs(speed)>(v===2?.5:1))return say('Hentikan mobil dulu');st.park=v===2;st.gear=v===2?0:v},$('gear'));btns.push({b,on:()=>v===2?st.park:!st.park&&st.gear===v});return b});
say('Tekan Mesin, pilih D, lalu tahan Gas. Geser layar untuk melihat sekitar.');
{const keep=new Set([bodyG,...wheels.map(w=>w.g),...sprs.map(q=>q.g)]);car.children.filter(o=>!keep.has(o)).forEach(o=>bodyG.add(o))}
let last=performance.now(),t=0;
function loop(now){
 const dt=Math.min((now-last)/1000,.05);last=now;t+=dt;
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),turn=(keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0);
 const dr=st.seat===0,g=dr?f:0;
 // setir: 1,5 putaran ke tiap arah, kembali sendiri saat mobil melaju
 if(dr&&turn)steer=Math.max(-1,Math.min(1,steer+turn*dt*1.8));
 else if(wa===null)steer-=Math.sign(steer)*Math.min(Math.abs(steer),dt*1.5*Math.min(1,Math.abs(speed)/6));
 if(st.hb)speed-=Math.sign(speed)*Math.min(Math.abs(speed),7*dt);
 else if(st.engine&&g>0&&st.gear){const lim=st.gear>0?40:8;speed+=st.gear*(st.gear>0?4:2.2)*(1-Math.abs(speed)/lim)*dt}
  else if(dr&&st.engine&&st.gear&&!g&&speed*st.gear>-.3&&speed*st.gear<2.2)speed+=st.gear*Math.min(.2*dt,2.2-speed*st.gear);
 else{const dec=g<0?9:.6+.0015*speed*speed;speed-=Math.sign(speed)*Math.min(Math.abs(speed),dec*dt)}
  speed=st.park?0:Math.max(-8,Math.min(40,speed));
  sSteer+=(steer-sSteer)*(1-Math.exp(-dt*8));   // setir dihaluskan
 const yr=speed*Math.tan(sSteer*.55/(1+Math.abs(speed)*.012))/2.8,cap=9/Math.max(3,Math.abs(speed));const ywr=cap*Math.tanh(yr/cap);yaw+=ywr*dt;
 for(const w of wheels){if(w.front)w.g.rotation.y=sSteer*.48;w.r.rotation.x-=speed*dt/.38}
 if(!st.inCar){
  const y=yaw+look,s=Math.max(-1,Math.min(1,turn-jx))*3*dt,a=Math.max(-1,Math.min(1,f-jy))*4*dt;
  me.x+=-Math.sin(y)*a-Math.cos(y)*s;me.z+=-Math.cos(y)*a+Math.sin(y)*s;
 }
 car.rotation.order='YXZ';car.rotation.y=yaw;car.position.x-=Math.sin(yaw)*speed*dt;car.position.z-=Math.cos(yaw)*speed*dt;
 {let hit=false;const mv=(dx,dz)=>{if(st.inCar){car.position.x+=dx;car.position.z+=dz}else{me.x+=dx;me.z+=dz}};
  const cs=st.inCar?[-1.8,0,1.4].map(a=>[car.position.x-Math.sin(yaw)*a,car.position.z-Math.cos(yaw)*a,.95]):[[me.x,me.z,.4]];
  for(const[x0,z0,r]of cs){let px=x0,pz=z0;
   for(const o of obs){if((px-o.x)**2+(pz-o.z)**2>60)continue;for(const b of o.c){const ex=px-(o.x+o.fx*b),ez=pz-(o.z+o.fz*b),dd=Math.hypot(ex,ez),rr=r+.95;if(dd<rr&&dd>.001){const k=(rr-dd)/dd;mv(ex*k,ez*k);px+=ex*k;pz+=ez*k;hit=true}}}
   for(let i=Math.floor((px-r)/16);i<=Math.floor((px+r)/16);i++)for(let j=Math.floor((pz-r)/16);j<=Math.floor((pz+r)/16);j++)for(const c of cgrid.get((i+128)*4096+j+128)||[]){
    const ex=px-Math.max(c.x0,Math.min(px,c.x1)),ez=pz-Math.max(c.z0,Math.min(pz,c.z1)),dd=Math.hypot(ex,ez);
    if(dd<r){let ux,uz,pen;if(dd>.001){ux=ex/dd;uz=ez/dd;pen=r-dd}else{const l=px-c.x0,rt_=c.x1-px,tp=pz-c.z0,bt=c.z1-pz,m=Math.min(l,rt_,tp,bt);ux=m===l?-1:m===rt_?1:0;uz=ux?0:m===tp?-1:1;pen=m+r}
     mv(ux*pen,uz*pen);px+=ux*pen;pz+=uz*pen;hit=true}}}
  if(hit&&st.inCar&&Math.abs(speed)>1)speed*=-.25}
 // suspensi sungguhan: bodi ditopang 4 pegas-peredam, tiap roda mengikuti tanahnya sendiri
 {const acc=Math.max(-12,Math.min(12,(speed-pS)/Math.max(dt,.001)));pS=speed;const ay=ywr*speed,cy=Math.cos(yaw),sy=Math.sin(yaw),old=wh.slice();
    wheels.forEach((w,i)=>{const[lx,lz]=CL[i],X=car.position.x+lx*cy+lz*sy,Z=car.position.z-lx*sy+lz*cy,sx=Math.sign(lx)*.14;
   const tanah=Math.max(gh(X,Z),gh(X-sy*.25,Z-cy*.25)-.09,gh(X+sy*.25,Z+cy*.25)-.09,gh(X+cy*sx,Z-sy*sx));
   wh[i]+=(tanah+Math.sin(X*1.9+Z*1.3)*.004*Math.min(1,Math.abs(speed)/10)-wh[i])*Math.min(1,dt*30)});
  const n=3,h=Math.min(dt,.05)/n;
  for(let k=0;k<n;k++){let F=0,TP=0,TR=0;
   CL.forEach(([lx,lz],i)=>{const e=SH-lz*SP+lx*SR-wh[i],ed=SvH-lz*SvP+lx*SvR-(wh[i]-old[i])/Math.max(dt,.001);let f=-14*e-1.4*ed;if(e<-.14)f-=60*(e+.14);if(e>.14)f-=60*(e-.14);F+=f;TP-=f*lz;TR+=f*lx});
   SvH+=F*h;SvP+=(TP+acc*.26)/1.44*h;SvR+=((TR-ay*.045)/.6-SvR*8)*h;SH+=SvH*h;SP+=SvP*h;SR+=SvR*h}
    for(let k=0;k<3;k++)CL.forEach(([lx,lz],i)=>{const d=wh[i]-(SH-lz*SP*1.3+lx*SR)-.05;if(d>0){const q=d/(1+lz*lz+lx*lx);SH+=q;SP-=lz*q/1.3;SR+=lx*q}});
  bodyG.rotation.x=SP*1.3;bodyG.rotation.z=SR;bodyG.position.y=SH-.04;car.position.y=0;bodyG.updateMatrix();
  wheels.forEach((w,i)=>{const[lx,lz]=CL[i],a=w.a||(w.a=w.g.position.clone()),r=Math.max(-.06,Math.min(.03,wh[i]-(SH-lz*SP*1.3+lx*SR)));
   w.g.position.set(a.x,.43+r,a.z).applyMatrix4(bodyG.matrix);w.g.rotation.order='XZY';w.g.rotation.x=SP*1.3;w.g.rotation.z=SR})}
  leanR+=(Math.max(-.03,Math.min(.03,-speed*sSteer*.004))-leanR)*(1-Math.exp(-dt*4));bodyG.rotation.z+=leanR;   // body roll
  for(const k of['x','z'])if(Math.abs(car.position[k])>980){car.position[k]=Math.sign(car.position[k])*980;speed=0;say('Ujung peta, putar balik')}
 for(const d of Object.values(doors)){d.g.rotation[d.axis]+=((d.open?d.max:0)-d.g.rotation[d.axis])*Math.min(1,dt*6);if(d.win){const dy=(d.wd?-.62:0)-d.win.position.y;d.win.position.y+=Math.sign(dy)*Math.min(Math.abs(dy),.182*dt)}}
   updateSpion(dt,st.fold);
 const ang=steer*3*Math.PI,k=Math.min(1,Math.abs(ang)/1.2);wheel.rotation.z=ang;sw.style.transform=`rotate(${-ang}rad)`;
 // tangan bergantian: ikut memutar, lalu diangkat dan pindah pegangan
 for(const h of hand){const p=((ang/2.4+.375+(h.s>0?.5*k:0))%1+1)%1,back=p>=.75,a=back?.8-(p-.75)*6.4:-.8+p/.75*1.6;
  h.h.position.set(h.s*.18*Math.cos(a),h.s*.18*Math.sin(a),back?.09:.02);h.h.rotation.z=a}
 car.updateMatrixWorld(true);
 for(const[i,q]of sprs.entries()){q.b.y=wheels[i].g.position.y-.05;const d=car.worldToLocal(bodyG.localToWorld(q.t.clone())).sub(q.b),l=Math.max(.15,d.length());q.g.position.copy(q.b);q.g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());q.g.scale.y=l}
 for(const h of hand){const a=bodyG.worldToLocal(h.h.getWorldPosition(V())),b=V(.45+h.s*.23,1.2,.28),d=a.clone().sub(b);
  h.arm.position.copy(a).add(b).multiplyScalar(.5);h.arm.scale.z=d.length();h.arm.quaternion.setFromUnitVectors(V(0,0,1),d.normalize());h.arm.visible=h.h.visible=st.seat===0}
 knob.position.z=-.28+(st.park?-2:st.gear)*.07;hbG.rotation.x+=((st.hb?.55:0)-hbG.rotation.x)*Math.min(1,dt*10);stK.rotation.z+=((st.sein>0?.3:st.sein<0?-.3:0)-stK.rotation.z)*Math.min(1,dt*16);wpK.rotation.z+=((st.wiper?-.3:0)-wpK.rotation.z)*Math.min(1,dt*16);ds+=(Math.abs(speed)-ds)*Math.min(1,dt*6);
 const blink=t%.7<.35,sg=st.haz||st.sein!==0,bo=sg&&blink;
 if(sg&&bo!==lastB)snd(bo?sTick:sTock,st.inCar&&!st.third?[.7,.65,.4,.4,.4,.22,.22][st.seat]:0);
 lastB=sg?bo:false;
  engineAudio(dt);sfxUpdate(dt);
 const e=(now-flashT)/400,fl=e<flashN&&e%1<.55;
 sl.forEach(m=>glow(m,fl||blink&&(st.haz||st.sein<0)));sr.forEach(m=>glow(m,fl||blink&&(st.haz||st.sein>0)));
 head.forEach(m=>glow(m,st.head));tail.forEach(m=>glow(m,st.head||(f<0&&st.seat===0)));const rev=st.gear===-1&&st.engine;rvm.forEach(m=>glow(m,rev));spotR.intensity=rev?1.6:0;
  spot.intensity=st.head?2:0;updateCuaca(dt);
 const seat=seats[st.seat],y=yaw+look;
 fig.visible=st.inCar;if(seat)fig.position.set(seat[0],0,seat[1]);
 figHead.visible=st.third;rest.forEach(m=>m.visible=st.seat!==0);
 body.visible=st.third&&!st.inCar;body.position.set(me.x,0,me.z);body.rotation.y=y;
 if(st.third){const tg=st.inCar?bodyG.localToWorld(V(0,1.2,0)):me.clone(),d=(st.inCar?7:4)*zoom,c=Math.cos(pitch);
  cam.position.set(tg.x+Math.sin(y)*d*c,Math.max(.5,tg.y+.6-Math.sin(pitch)*d),tg.z+Math.cos(y)*d*c);cam.lookAt(tg)}
 else{cam.position.copy(st.inCar?bodyG.localToWorld(V(seat[0],1.43,seat[1]-(st.seat<2?.08:.1))):me);cam.rotation.set(pitch,y,0)}
 trip+=Math.abs(speed)*dt/1000;if((cf2++&1)===0){drawCluster(blink);tex.needsUpdate=true}
 btns.forEach(o=>o.on&&o.b.classList.toggle('on',o.on()));
 $('stick').hidden=st.inCar;$('side').hidden=!st.inCar;if(!st.inCar)$('menu').hidden=true;if($('menu').hidden)$('wmenu').hidden=true;
 if(st.seat===0&&!st.engine&&(keys.w||keys.arrowup))say('Mesin masih mati. Ketuk tombol Mesin di kanan.');$('move').hidden=$('gas').hidden=$('gear').hidden=$('bot').hidden=st.seat!==0;
 if(st.seat===0&&st.hb&&(keys.w||keys.arrowup))say('Rem tangan masih aktif.');
 // penumpang tidak bisa memakai mesin/lampu/wiper/sein/AC; hanya power window di sisinya sendiri
 {const ps=st.seat,own=ps===0?'':({1:'Pintu kiri depan',2:'Pintu kanan belakang',3:'Pintu kiri belakang'}[ps]||'x'),menuEl=$('menu');
  (mesinB||(mesinB=btns.find(o=>o.b.textContent==='Mesin').b)).hidden=ps!==0;
  for(const o of btns)if(o.b.parentNode===menuEl)o.b.hidden=ps!==0&&!/^Kaca/.test(o.b.textContent);
  more.hidden=ps!==0&&own==='x';if(more.hidden)menuEl.hidden=true;
  wb.forEach((b,i)=>b.hidden=ps!==0&&WN[i][1]!==own);const sm=$('wmenu').lastElementChild;if(sm)sm.hidden=ps!==0}
 (acB||(acB=btns.find(o=>/^AC/.test(o.b.textContent)).b)).textContent=st.ac?'AC on':'AC';
 if(st.seat===0&&st.engine&&!st.gear&&(keys.w||keys.arrowup))say('Pilih D untuk maju atau R untuk mundur.');
 if(st.wiper)wt+=dt*4;else if(wt%(Math.PI*2)>.1)wt+=dt*4;else wt=0;
   gerakWiper(wt);
 cam.updateMatrixWorld();car.updateMatrixWorld(true);const eye=bodyG.worldToLocal(me.clone()),inside=st.inCar&&!st.third;
 for(const{b,i,x,p}of sits){const w=bodyG.localToWorld(p.clone()),near=me.distanceTo(w)<3.5,v=w.project(cam);
  const ok=i!==st.seat&&(st.inCar?inside:near&&eye.x*x>0);
  b.hidden=!(ok&&Math.abs(speed)<.5&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1);b.style.left=(v.x+1)/2*innerWidth+'px';b.style.top=(1-v.y)/2*innerHeight+'px'}
 for(const{d,b}of handles){const w=d.g.localToWorld(d.p.clone()),near=me.distanceTo(w)<4,v=w.project(cam);
  const ok=st.inCar?inside&&!!d.side:near&&(!d.side||eye.x*d.side>.95);
  b.hidden=!(ok&&Math.abs(speed)<.5&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1);
  b.title=(d.open?'Tutup ':'Buka ')+d.label;b.style.left=(v.x+1)/2*innerWidth+'px';b.style.top=(1-v.y)/2*innerHeight+'px'}
 if((msgT-=dt)<0)$('msg').textContent='';
 if(st.inCar&&!st.third){fr++;mirrors.forEach((q,i)=>{if(i&&(fr+i)%2)return;q.place(q.c);R.setRenderTarget(q.rt);R.render(S,q.c);R.setRenderTarget(null)})}
 R.render(S,cam);requestAnimationFrame(loop);
}
                         
requestAnimationFrame(loop);            
