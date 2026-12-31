// PEDAL GAS & REM + KAKI PENGEMUDI (muat paling akhir)
// buang pedal pajangan lama
for(const o of[...bodyG.children]){const p=o.isMesh&&o.geometry.parameters;if(p&&p.height===.02&&p.depth===.07&&(p.width===.1||p.width===.14))bodyG.remove(o)}
const logamPedal=M(0x9aa0a6),karetPedal=M(0x17181a);
function pedalBaru(x,y,z){const g=new T.Group();g.position.set(x,y,z);bodyG.add(g);return g}
// rem: menggantung dari bawah dasbor, telapak pendek
const pRem=pedalBaru(.38,.72,-.6);
box(.025,.17,.02,logamPedal,0,-.08,.032,pRem).rotation.x=-.39;
box(.11,.09,.022,logamPedal,0,-.17,.07,pRem);
for(const y of[-.195,-.17,-.145])box(.095,.01,.006,karetPedal,0,y,.083,pRem);
// gas: berengsel di lantai, telapak 2x lebih panjang
const pGas=pedalBaru(.57,.49,-.5);
box(.06,.19,.022,logamPedal,0,.1,0,pGas);
for(let i=0;i<5;i++)box(.05,.01,.006,karetPedal,0,.04+i*.032,.014,pGas);
// kaki pengemudi: paha, betis, sepatu
function kakiDuduk(){const paha=box(.11,.1,1,celana,0,0,0,bodyG),betis=box(.09,.09,1,celana,0,0,0,bodyG),sepatuG=new T.Group();bodyG.add(sepatuG);
 box(.105,.065,.22,sepatu,0,-.03,-.06,sepatuG);return{paha,betis,sepatuG}}
const kananD=kakiDuduk(),kiriD=kakiDuduk();
function ruas(o,a,b){const d=b.clone().sub(a);o.position.copy(a).addScaledVector(d,.5);o.scale.z=d.length();o.quaternion.setFromUnitVectors(V(0,0,1),d.normalize())}
// lutut dihitung dari pinggul dan pergelangan (lutut selalu menekuk ke atas)
function aturKaki(k,pinggul,mata){const P=.42,B=.4,d=mata.clone().sub(pinggul),L=Math.min(P+B-.001,d.length()),u=d.clone().normalize();
 const a=(P*P-B*B+L*L)/(2*L),h=Math.sqrt(Math.max(0,P*P-a*a)),atas=V(0,1,0).addScaledVector(u,-u.y).normalize(),lutut=pinggul.clone().addScaledVector(u,a).addScaledVector(atas,h);
 ruas(k.paha,pinggul,lutut);ruas(k.betis,lutut,mata);k.sepatuG.position.copy(mata)}
let tGas=0,tRem=0,sisi=0,tPedal=performance.now();   // sisi: 0 = kaki di rem, 1 = di gas
function gerakPedal(){const kini=performance.now(),dt=Math.min(.05,(kini-tPedal)/1000);tPedal=kini;
 const setir=st.inCar&&st.seat===0,rem=setir&&(keys.s||keys.arrowdown),gas=setir&&!rem&&(keys.w||keys.arrowup),l=1-Math.exp(-dt*16);
 tRem+=((rem?1:0)-tRem)*l;tGas+=((gas?1:0)-tGas)*l;if(rem)sisi+=(0-sisi)*l;else if(gas)sisi+=(1-sisi)*l;
 pRem.rotation.x=.28*tRem;pGas.rotation.x=-.5-.3*tGas;pRem.updateMatrix();pGas.updateMatrix();
 // telapak kaki menempel di pedal; sedikit terangkat bila tidak diinjak
 const diRem=V(0,-.16,.09).applyMatrix4(pRem.matrix),diGas=V(0,.11,.022).applyMatrix4(pGas.matrix),injak=Math.max(tRem,tGas);
 const telapak=diRem.lerp(diGas,sisi),angkat=.035*(1-injak)+.05*Math.sin(Math.PI*sisi)*(1-injak);
 const mata=telapak.add(V(0,.07+angkat,.11+angkat*.5));
 kananD.sepatuG.rotation.x=.45-.25*injak;kiriD.sepatuG.rotation.x=.3;
 aturKaki(kananD,V(.56,.73,.14),mata);aturKaki(kiriD,V(.33,.73,.14),V(.24,.57,-.34));
 for(const k of[kananD,kiriD])k.paha.visible=k.betis.visible=k.sepatuG.visible=setir;
 // kaki kotak lama disembunyikan khusus kursi pengemudi
 for(const o of fig.children){const p=o.geometry&&o.geometry.parameters;if(p&&(p.depth===.5||p.height===.36))o.visible=!setir}}
const cuacaSebelumPedal=updateCuaca;updateCuaca=function(dt){cuacaSebelumPedal(dt);gerakPedal()};
// tombol Gas 2x lebih tinggi daripada Rem; tombol samping digeser naik
document.head.insertAdjacentHTML('beforeend','<style>#gas{align-items:flex-end}#gas button[data-k="w"]{height:116px}#side{bottom:calc(140px + env(safe-area-inset-bottom,0px))}</style>');
