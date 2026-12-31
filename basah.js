// AIR HUJAN DI MOBIL (muat setelah weather.js, sebelum main.js)
let basah=0,waktuKering=0,waktuBodi=0,ujungLama=[],adaAir=false;
function kanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return{c,g:c.getContext('2d'),t:new T.CanvasTexture(c)}}
const kaca=kanvas(512,256),bodi=kanvas(256,256);bodi.t.wrapS=bodi.t.wrapT=T.RepeatWrapping;bodi.t.repeat.set(1.6,1.6);
function bahanAir(k){return new T.MeshPhongMaterial({map:k.t,transparent:true,opacity:0,depthWrite:false,shininess:160,specular:0xbbccdd,emissive:0x1a2228,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
const airKaca=bahanAir(kaca),airBodi=bahanAir(bodi);
// bodi: jangan tampilkan air di sisi yang menghadap ke bawah (plafon dari dalam kabin)
airBodi.side=T.FrontSide;airBodi.onBeforeCompile=s=>{
 s.vertexShader='varying float vAtas;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAtas=normalize(mat3(modelMatrix)*normal).y;');
 s.fragmentShader='varying float vAtas;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(vAtas<-.15)discard;')};
// lapisan air melengkung mengikuti kaca depan: z=-.9+.5t+.07t², y=1.08+.84t-.23t²
{const g=new T.PlaneGeometry(1.68,1,24,16),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++){const t=uv.getY(i),dy=.84-.46*t,dz=.5+.14*t,l=Math.hypot(dy,dz);
  p.setXYZ(i,p.getX(i),1.08+.84*t-.23*t*t+dz/l*.008,-.9+.5*t+.07*t*t-dy/l*.008)}
 g.computeVertexNormals();bodyG.add(new T.Mesh(g,airKaca))}
// lapisan air menempel di semua kaca lain dan bodi
{const daftar=[];car.traverse(o=>{if(o.isMesh&&(o.material===paint||o.material===glassS||o.material===glassR))daftar.push(o)});
 for(const o of daftar)o.add(new T.Mesh(o.geometry,airBodi))}
function tetesan(k,jumlah){const g=k.g,w=k.c.width,h=k.c.height;
 for(let i=0;i<jumlah;i++){const x=Math.random()*w,y=Math.random()*h,r=1+Math.random()*2.2;
  g.fillStyle='rgba(170,195,220,.5)';g.beginPath();g.arc(x,y,r,0,7);g.fill();
  g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(x-r*.3,y-r*.3,r*.35,0,7);g.fill();
  if(Math.random()<.03){g.fillStyle='rgba(180,205,230,.3)';g.fillRect(x-1,y,2,6+Math.random()*16)}}   // sesekali mengalir
 k.t.needsUpdate=true}
// satu titik air
function butir(g,x,y,r){g.fillStyle='rgba(170,195,220,.55)';g.beginPath();g.arc(x,y,r,0,7);g.fill();
 g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(x-r*.3,y-r*.3,r*.35,0,7);g.fill()}
// air mengalir: butiran besar yang turun (naik tertiup angin saat mobil kencang), meninggalkan jejak
const alirKaca=[],alirBodi=[];
function alirkan(k,daftar,maks,hujan,dt,angin){const g=k.g,w=k.c.width,h=k.c.height;
 if(Math.random()<hujan*dt*maks*.6&&daftar.length<maks)daftar.push({x:Math.random()*w,y:Math.random()*h,r:2.2+Math.random()*1.8,v:14+Math.random()*40,umur:1.5+Math.random()*3,fase:Math.random()*7});
 for(let i=daftar.length-1;i>=0;i--){const d=daftar[i];
  g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.arc(d.x,d.y,d.r+.5,0,7);g.fill();g.globalCompositeOperation='source-over';
  if(Math.random()<.35){g.fillStyle='rgba(180,205,230,.35)';g.beginPath();g.arc(d.x,d.y,d.r*.4,0,7);g.fill()}   // jejak air
  d.fase+=dt*6;d.x+=Math.sin(d.fase)*10*dt;d.y+=d.v*(1-angin)*(.6+.4*Math.sin(d.fase*.7))*dt;
  if((d.umur-=dt)<0||d.y>h||d.y<0){daftar.splice(i,1);continue}
  butir(g,d.x,d.y,d.r);k.t.needsUpdate=true}}
// titik pada bilah (h = jarak dari poros) -> posisi di kanvas kaca depan
function diKaca(g,h){const p=V(-.026,h,0).applyMatrix4(g.matrix),t=(.84-Math.sqrt(Math.max(0,.7056-.92*(p.y-1.08))))/.46;
 return[(p.x+.84)/1.68*512,(1-Math.max(-.05,Math.min(1,t)))*256]}
const H=[.03,.12,.21,.3,.39,.5];
function sapu(){const g=kaca.g;wipers.forEach((w,i)=>{w.updateMatrix();const kini=H.map(h=>diKaca(w,h)),lama=ujungLama[i];
 if(lama){const geser=Math.hypot(kini[5][0]-lama[5][0],kini[5][1]-lama[5][1]);
  if(geser>.5){g.globalCompositeOperation='destination-out';g.fillStyle=g.strokeStyle='rgba(0,0,0,.85)';   // sisakan sedikit air
   g.beginPath();lama.forEach((q,n)=>n?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));for(let n=5;n>=0;n--)g.lineTo(kini[n][0],kini[n][1]);g.closePath();g.fill();
   for(let n=alirKaca.length-1;n>=0;n--)if(g.isPointInPath(alirKaca[n].x,alirKaca[n].y))alirKaca.splice(n,1);
   g.lineWidth=4;g.beginPath();kini.forEach((q,n)=>n?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();
   g.globalCompositeOperation='source-over';
   if(adaAir)for(let n=Math.min(8,geser/4);n>0;n--){const f=Math.random();   // butiran air tertinggal di batas ujung wiper
    butir(g,lama[5][0]+(kini[5][0]-lama[5][0])*f+Math.random()*7-3.5,lama[5][1]+(kini[5][1]-lama[5][1])*f+Math.random()*7-3.5,.8+Math.random()*1.8)}
   kaca.t.needsUpdate=true}}
 ujungLama[i]=kini})}
function updateBasah(dt){const hujan=W.hujan>.03?W.hujan:0;
 // basah bertahap (±25 detik saat hujan deras), kering bertahap (±40 detik)
 basah=Math.max(0,Math.min(1,basah+(hujan?hujan/25:-1/40)*dt));
 if(hujan){adaAir=true;tetesan(kaca,Math.round(hujan*240*dt+Math.random()));
  if((waktuBodi-=dt)<0){waktuBodi=.25;tetesan(bodi,Math.round(hujan*14))}}
 else if(adaAir&&(waktuKering-=dt)<0){waktuKering=1;for(const k of[kaca,bodi]){k.g.globalCompositeOperation='destination-out';k.g.fillStyle='rgba(0,0,0,.05)';k.g.fillRect(0,0,k.c.width,k.c.height);k.g.globalCompositeOperation='source-over';k.t.needsUpdate=true}}
 if(adaAir){const angin=Math.min(1.8,Math.abs(speed)/12);alirkan(kaca,alirKaca,24,hujan,dt,angin);alirkan(bodi,alirBodi,18,hujan,dt,0)}
 sapu();
 if(adaAir&&!hujan&&basah===0){adaAir=false;for(const k of[kaca,bodi]){k.g.clearRect(0,0,k.c.width,k.c.height);k.t.needsUpdate=true}}
 airKaca.opacity=adaAir?Math.min(1,basah*4):0;airBodi.opacity=basah*.75;
 airKaca.visible=airBodi.visible=adaAir;
 // cat jadi sedikit lebih gelap dan mengkilap saat basah
 paint.color.setHex(0xdfe3e8).multiplyScalar(1-.14*basah);paint.shininess=90+120*basah;paint.specular.setScalar(.4+.3*basah)}
// menumpang di updateCuaca, jadi main.js tidak perlu diubah
const cuacaAsli=updateCuaca;updateCuaca=function(dt){cuacaAsli(dt);updateBasah(dt)};
