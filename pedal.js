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