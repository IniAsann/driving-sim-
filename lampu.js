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