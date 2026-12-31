// BODI MONOKOK (muat setelah car.js, sebelum weather.js)
{const Z=1.65,doff=new T.MeshBasicMaterial({color:0x050506}),plat=M(0x121315);
 // roda belakang dimundurkan: overhang belakang lebih pendek
 for(const w of wheels)if(!w.front)w.g.position.z=Z;
 for(const q of sprs)if(q.b.z>0)q.b.z=q.t.z=Z;
 for(const o of car.children){const p=o.isMesh&&o.geometry.parameters;if(p&&p.width===.2&&p.height===.38&&p.depth===.95&&o.position.z>0)o.position.z=Z}
 // lengkungan fender belakang ikut mundur (panel samping & pintu belakang)
 const geser=z=>.2*Math.max(0,Math.min(1,(z-.45)/.54,(2.6-z)/.67));
 const panel=[...car.children];for(const n of['Pintu kanan belakang','Pintu kiri belakang'])panel.push(...doors[n].g.children);
 for(const o of panel){if(!o.isMesh||(o.material!==paint&&o.material!==liner)||o.geometry.parameters&&o.geometry.parameters.width!==undefined)continue;
  o.updateMatrix();const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox;if(b.max.x-b.min.x>.2)continue;
  const dz=o.parent===car?0:o.parent.position.z,p=g.attributes.position;
  if(o.parent===car){g.applyMatrix4(o.matrix);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1)}
  for(let i=0;i<p.count;i++)if(p.getY(i)<.95)p.setZ(i,p.getZ(i)+geser(p.getZ(i)+dz));
  p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}
 for(const x of[-1,1]){
  // side skirt / rocker: satu garis lurus dengan bawah bemper
  box(.11,.13,2.26,dark,x*.93,.435,.1,car);box(.11,.13,.3,dark,x*.93,.435,-2.05,car);box(.11,.13,.5,dark,x*.93,.435,2.34,car);
  // inner fender hitam doff di belakang tiap ban
  for(const z of[-1.45,Z]){box(.04,.6,.98,doff,x*.66,.61,z,car);box(.3,.04,.98,doff,x*.8,.9,z,car)}}
 // pelat kolong rata
 box(1.34,.05,4.6,plat,0,.37,.2,car);                 // tengah, depan sampai belakang
 box(1.84,.05,.55,plat,0,.385,2.33,car);              // belakang roda belakang
 box(1.84,.05,.3,plat,0,.385,-2.04,car);              // depan roda depan
 box(1.86,.11,.1,dark,0,.425,-2.19,car);box(1.86,.11,.1,dark,0,.425,2.58,car)}  // bibir bawah bemper
// ruang belok ban depan: roda sedikit ke dalam, dinding kolong depan digeser
for(const w of wheels)if(w.front)w.g.position.x=Math.sign(w.g.position.x)*.8;
for(const o of car.children){const p=o.isMesh&&o.geometry.parameters;if(!p)continue;
 if(o.position.z<0&&((p.width===.04&&p.height===.6)||(p.width===.2&&p.height===.38)))o.position.x=Math.sign(o.position.x)*.42;
 if(p.width===1.34&&p.depth===4.6)o.scale.x=.62}
// buang benda yang ditabrak ban depan saat belok
for(const o of[...car.children]){const p=o.isMesh&&o.geometry.parameters;if(!p)continue;
 if(p.width===1.9&&p.height===.12&&p.depth===4.4){car.remove(o);              // lantai utuh diganti dua potong
  box(1.9,.12,3.6,dark,0,.42,.8,car);box(.96,.12,1.2,dark,0,.42,-1.6,car)}
 else if(p.width===.04&&p.height===.07&&p.depth===2.4)car.remove(o);          // side skirt lama
 else if(p.width===.2&&p.height===.38&&o.position.z<0)car.remove(o);          // liner depan lama
 else if(p.width===.4&&p.height===.2&&p.depth===.3)o.position.x=-.24}         // kotak aki
// lengkungan fender depan dinaikkan sedikit supaya ban tidak menabrak saat suspensi turun
for(const o of car.children){if(!o.isMesh||o.material!==paint)continue;const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox;
 if(b.max.x-b.min.x>.2||b.min.z>-2||b.max.z>-.7)continue;const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i);if(z>-1.96&&z<-.94&&y>.5&&y<.93)p.setY(i,.45+(y-.45)*1.14)}
 p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}
// ban belakang: beri ruang, naikkan lengkungan fender, buang sun visor yang menonjol
for(const o of[...car.children]){const p=o.isMesh&&o.geometry.parameters;if(!p)continue;
 if(p.width===1.9&&p.height===.12&&p.depth===3.6){car.remove(o);box(1.9,.12,2.2,dark,0,.42,.1,car);box(1.32,.12,1.4,dark,0,.42,1.9,car)}
 else if(p.width===.2&&p.height===.38&&o.position.z>0)car.remove(o);
 else if(p.width===.34&&p.height===.02&&p.depth===.2)car.remove(o)}
{const panel=[...car.children];for(const n of['Pintu kanan belakang','Pintu kiri belakang'])panel.push(...doors[n].g.children);
 for(const o of panel){if(!o.isMesh||(o.material!==paint&&o.material!==liner)||o.geometry.parameters&&o.geometry.parameters.width!==undefined)continue;
  const g=o.geometry;g.computeBoundingBox();const b=g.boundingBox,dz=o.parent===car?0:o.parent.position.z;
  if(b.max.x-b.min.x>.2||b.max.z+dz<1.2||b.min.z+dz>2.2)continue;const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i)+dz;if(z>1.14&&z<2.18&&y>.5&&y<.93)p.setY(i,.45+(y-.45)*1.14)}
  p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}}
