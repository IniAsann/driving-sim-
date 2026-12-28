const T = THREE;
const V = (x, y, z) => new T.Vector3(x, y, z);

export function createCar(S, st) {
  const M = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
  function box(w, h, d, m, x, y, z, p = S) {
    const b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    p.add(b);
    return b;
  }

  const car = new T.Group();
  S.add(car);
  car.position.set(-6, 0, 0);
  const bodyG = new T.Group();
  car.add(bodyG);

  const paint = new T.MeshPhongMaterial({ color: 0xdfe3e8, shininess: 90, specular: 0x666666 });
  const dark = M(0x22252a), liner = M(0x060607), seat = M(0x34363a), skin = M(0xc68e6a), shirt = M(0x2d5d8c);
  const white = M(0xeeeeee), yellow = M(0xf2c200);
  const glass = new T.MeshPhongMaterial({ color: 0x14222c, transparent: true, opacity: 0.3, depthWrite: false, shininess: 140, specular: 0x9fb4c4 });
  const glassR = new T.MeshPhongMaterial({ color: 0x04070a, transparent: true, opacity: 0.7, depthWrite: false, shininess: 140, specular: 0x9fb4c4 });
  const glassS = new T.MeshPhongMaterial({ color: 0x070b10, transparent: true, opacity: 0.6, depthWrite: false, shininess: 140, specular: 0x9fb4c4 });

  box(1.9, 0.12, 4.4, dark, 0, 0.42, 0, car);

  function slab(pts, x, w, m, p = car, oz = 0, oy = 0, b = 0.03) {
    const s = new T.Shape();
    pts.forEach((q, i) => (q.length > 2 ? s.quadraticCurveTo(q[0] - oz, q[1] - oy, q[2] - oz, q[3] - oy) : s[i ? 'lineTo' : 'moveTo'](q[0] - oz, q[1] - oy)));
    const d = Math.max(0.004, w - 2 * b);
    const g = new T.ExtrudeGeometry(s, { depth: d, curveSegments: 14, bevelThickness: b, bevelSize: b, bevelSegments: 3 });
    g.rotateY(-Math.PI / 2);
    g.translate(d / 2 + x, 0, 0);
    const o = new T.Mesh(g, m);
    p.add(o);
    return o;
  }

  slab([[-2, 0.45], [-2.17, 0.48], [-2.17, 0.86], [-2, 0.9]], 0, 1.86, paint, car, 0, 0, 0.08);
  for (const x of [-0.92, 0.92]) {
    slab([[-2.13, 0.45], [-1.93, 0.45], [-1.9, 0.87, -1.45, 0.87], [-1, 0.87, -0.97, 0.45], [-0.83, 0.45], [-0.83, 1.08], [-1.6, 1.04, -2.13, 0.91]], x, 0.12, paint);
    slab([[1.31, 0.85], [1.86, 0.92, 1.93, 0.45], [2.16, 0.5], [2.3, 0.85, 2.14, 1.08], [1.31, 1.08]], x, 0.12, paint);
    slab([[2, 1.08], [2.15, 1.08], [2.1, 1.55, 1.95, 1.74], [1.65, 1.75], [1.96, 1.5, 2, 1.14]], x * 0.98, 0.07, paint);
    slab([[1.36, 1.1], [2, 1.13], [1.93, 1.55, 1.66, 1.69], [1.36, 1.71]], x * 0.96, 0.02, glassS, car, 0, 0, 0.004);
    slab([[-0.92, 1.08], [-0.65, 1.52, -0.33, 1.71], [-0.28, 1.68], [-0.62, 1.48, -0.83, 1.08]], x * 0.94, 0.08, paint);
    for (const z of [0.35, 1.33]) box(0.05, 0.66, 0.06, dark, x * 0.97, 1.4, z, car);
  }
  slab([[-0.35, 1.69], [0.4, 1.88, 1.2, 1.83], [1.8, 1.81, 2.08, 1.72], [2.04, 1.68], [1.2, 1.77, 0.4, 1.78], [-0.05, 1.78, -0.35, 1.66]], 0, 1.82, paint, car, 0, 0, 0.06);
  slab([[-0.9, 1.08], [-0.65, 1.5, -0.33, 1.69], [-0.31, 1.67], [-0.63, 1.48, -0.88, 1.08]], 0, 1.7, glass, car, 0, 0, 0.004);
  box(0.5, 0.35, 0.6, M(0x777777), 0, 0.68, -1.5, car);
  box(0.4, 0.2, 0.3, dark, -0.4, 0.6, -1.8, car);

  const wheels = [];
  for (const x of [-0.95, 0.95]) {
    for (const z of [-1.45, 1.45]) {
      const g = new T.Group(), r = new T.Group();
      g.position.set(x, 0.39, z);
      car.add(g);
      g.add(r);
      const w = new T.Mesh(new T.CylinderGeometry(0.38, 0.38, 0.28, 18), dark);
      w.rotation.z = Math.PI / 2;
      r.add(w);
      const vm = M(0xcccccc);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4;
        box(0.3, 0.27, 0.07, vm, 0, Math.cos(a) * 0.13, Math.sin(a) * 0.13, r).rotation.x = a;
      }
      wheels.push({ g, r, front: z < 0 });
    }
  }

  const sprs = wheels.map((w) => {
    const g = new T.Group();
    car.add(g);
    const rm = M(0xff7a00);
    for (let k = 0; k <= 8; k++) {
      const t = new T.Mesh(new T.TorusGeometry(0.05, 0.022, 6, 10), rm);
      t.rotation.x = Math.PI / 2;
      t.position.y = k / 8;
      g.add(t);
    }
    const rod = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 6), M(0xb8bec4));
    rod.position.y = 0.5;
    g.add(rod);
    const sx = Math.sign(w.g.position.x) * 0.84, sz = w.g.position.z;
    return { g, b: V(sx, 0.34, sz), t: V(sx, 0.88, sz) };
  });
  wheels.forEach((w) => box(0.2, 0.38, 0.95, liner, Math.sign(w.g.position.x) * 0.7, 0.66, w.g.position.z, car));

  box(1.8, 0.38, 0.35, dark, 0, 0.95, -0.78, car);
  box(0.25, 0.25, 1, dark, 0, 0.6, -0.1, car);

  const seats = [
    [0.45, 0.12, 'Pintu kanan depan'], [-0.45, 0.12, 'Pintu kiri depan'],
    [0.55, 1, 'Pintu kanan belakang'], [-0.55, 1, 'Pintu kiri belakang'],
    [0, 1, 'Pintu kiri belakang'], [0.4, 1.65, 'Pintu kanan belakang'], [-0.4, 1.65, 'Pintu kiri belakang'],
  ];
  for (const [x, z] of seats) {
    box(0.5, 0.14, 0.48, seat, x, 0.65, z, car);
    box(0.5, 0.68, 0.11, seat, x, 0.99, z + 0.3, car).rotation.x = 0.12;
    box(0.26, 0.18, 0.1, seat, x, 1.42, z + 0.36, car);
  }

  const mirrors = [];
  function mirror(pw, ph, rw, rh, parent, x, y, z, fov, place) {
    const rt = new T.WebGLRenderTarget(rw, rh), tx = rt.texture;
    tx.wrapS = T.RepeatWrapping;
    tx.repeat.x = -1;
    tx.offset.x = 1;
    const m = new T.Mesh(new T.PlaneGeometry(pw, ph), new T.MeshBasicMaterial({ map: tx }));
    m.position.set(x, y, z);
    parent.add(m);
    const c = new T.PerspectiveCamera(fov, pw / ph, 0.3, 600);
    mirrors.push({ m, rt, c, place });
    return m;
  }

  const hous = box(0.34, 0.1, 0.03, dark, 0, 1.56, -0.3, car);
  hous.rotation.y = 0.12;
  box(0.03, 0.12, 0.03, dark, 0, 1.67, -0.3, car);
  mirror(0.3, 0.07, 256, 60, hous, 0, 0, 0.017, 24, (c) => {
    c.position.copy(bodyG.localToWorld(V(0, 1.35, 2.35)));
    c.lookAt(bodyG.localToWorld(V(0, 1.2, 40)));
  });

  const doors = {};
  function hinge(name, x, y, z, axis, max) {
    const g = new T.Group();
    g.position.set(x, y, z);
    car.add(g);
    doors[name] = { g, axis, max, open: false };
    return g;
  }
  function door(name, side, z, len) {
    const g = hinge(name, side * 0.95, 0, z, 'y', side * 1.15);
    const e = len - 0.02;
    const lo = z < 0 ? [[0.02, 0.45], [e, 0.45], [e, 1.08], [0.02, 1.08]] : [[0.02, 0.45], [0.64, 0.45], [0.68, 0.83, e, 0.86], [e, 1.08], [0.02, 1.08]];
    slab(lo, -side * 0.02, 0.1, paint, g);
    slab(z < 0 ? [[0.06, 0.5], [e - 0.04, 0.5], [e - 0.04, 1.03], [0.06, 1.03]] : [[0.06, 0.5], [0.66, 0.5], [0.7, 0.88, e - 0.05, 0.9], [e - 0.04, 0.92], [e - 0.04, 1.03], [0.06, 1.03]], -side * 0.085, 0.025, liner, g, 0, 0, 0.004);
    const top = z < 0 ? [[0.03, 1.1], [0.33, 1.56, 0.7, 1.69], [e, 1.72], [e, 1.1]] : [[0.03, 1.1], [0.03, 1.72], [e, 1.71], [e, 1.1]];
    doors[name].win = slab(top, -side * 0.03, 0.02, glassS, g, 0, 0, 0.004);
    slab(z < 0 ? [[0.03, 1.1], [0.33, 1.56, 0.7, 1.69], [e, 1.72], [e, 1.77], [0.66, 1.75], [0.3, 1.6, -0.02, 1.1]] : [[0.03, 1.71], [e, 1.7], [e, 1.75], [0.03, 1.76]], -side * 0.03, 0.06, paint, g, 0, 0, 0.012);
    box(0.04, 0.04, 0.2, dark, -side * 0.07, 0.95, len - 0.25, g);
    box(0.04, 0.05, 0.2, dark, side * 0.06, 0.95, len - 0.25, g);
    Object.assign(doors[name], { len, side, label: 'pintu', p: V(-side * 0.02, 0.95, len - 0.25) });
  }
  door('Pintu kanan depan', 1, -0.8, 1.15);
  door('Pintu kiri depan', -1, -0.8, 1.15);
  door('Pintu kanan belakang', 1, 0.35, 0.95);
  door('Pintu kiri belakang', -1, 0.35, 0.95);

  {
    const hg = hinge('Kap mesin', 0, 1.03, -0.88, 'x', 0.95);
    slab([[-0.86, 1.09], [-1.6, 1.1, -2.19, 0.93], [-2.19, 0.87], [-1.6, 1.03, -0.86, 1.03]], 0, 1.86, paint, hg, -0.88, 1.03, 0.05);
    slab([[-0.95, 0.975], [-1.6, 0.975, -2.1, 0.84], [-2.1, 0.81], [-1.6, 0.94, -0.95, 0.94]], 0, 1.66, liner, hg, -0.88, 1.03, 0.01);
  }
  const tr = hinge('Bagasi', 0, 1.75, 1.95, 'x', -1.5);
  slab([[2.14, 0.7], [2.2, 0.7], [2.26, 1, 2.17, 1.2], [2.11, 1.18], [2.2, 1, 2.14, 0.7]], 0, 1.84, paint, tr, 1.95, 1.75, 0.02);
  slab([[2.06, 0.74], [2.09, 0.74], [2.09, 1.14], [2.06, 1.14]], 0, 1.7, liner, tr, 1.95, 1.75, 0.005);
  slab([[2.16, 1.2], [2.14, 1.55, 1.95, 1.74], [1.93, 1.72], [2.11, 1.53, 2.13, 1.19]], 0, 1.68, glassR, tr, 1.95, 1.75, 0.004);
  Object.assign(doors['Kap mesin'], { label: 'kap', p: V(0, 0.06, -1.28) });
  Object.assign(doors.Bagasi, { label: 'bagasi', p: V(0, -1, 0.3) });

  const wipers = [-0.1, 0.65].map((x) => {
    const g = new T.Group();
    g.position.set(x, 1.08, -0.86);
    g.rotation.set(0.3, 0, 1.45);
    car.add(g);
    box(0.025, 0.48, 0.025, dark, 0, 0.24, 0, g);
    return g;
  });

  function lamp(c, x, z) {
    const m = M(0x555555, { emissive: 0 });
    m.userData.c = c;
    box(0.25, 0.14, 0.06, m, x, 0.82, z, car);
    return m;
  }
  const head = [lamp(0xffffcc, -0.55, -2.26), lamp(0xffffcc, 0.55, -2.26)];
  const tail = [lamp(0xff1100, -0.55, 2.22), lamp(0xff1100, 0.55, 2.22)];
  const sl = [lamp(0xff9900, -0.83, -2.26), lamp(0xff9900, -0.83, 2.22)];
  const sr = [lamp(0xff9900, 0.83, -2.26), lamp(0xff9900, 0.83, 2.22)];

  for (const o of car.children.filter((o) => [...tail, sl[1], sr[1]].includes(o.material))) {
    o.position.y = 1;
    tr.add(o);
    o.position.sub(tr.position);
  }

  const silver = M(0xb8bec4), red = M(0xa31515), black = M(0x0c0d0f);
  const amber = () => { const m = M(0x555555, { emissive: 0 }); m.userData.c = 0xff9900; return m; };

  for (const n of ['Pintu kanan depan', 'Pintu kiri depan', 'Pintu kanan belakang', 'Pintu kiri belakang']) {
    const d = doors[n], g = d.g, L2 = d.len, sd = d.side;
    box(0.025, 0.03, L2 - 0.06, silver, sd * 0.04, 1.09, L2 / 2, g);
    box(0.012, 0.003, L2 - 0.12, black, -sd * 0.03, 1.1125, L2 / 2, g);
    box(0.03, 0.05, L2 * 0.7, black, -sd * 0.115, 0.93, L2 * 0.5, g);
    box(0.03, 0.07, 0.14, black, -sd * 0.115, 1, 0.12, g);
    box(0.03, 0.02, 0.03, silver, -sd * 0.13, 1.01, 0.09, g);
    box(0.03, 0.02, 0.03, silver, -sd * 0.13, 1.01, 0.15, g);
  }
  for (const x of [-0.7, 0.7]) box(0.14, 0.08, 0.03, M(0xfff4c8), x, 0.5, -2.27, car);
  box(0.02, 0.14, 0.12, silver, -0.99, 0.95, 1.55, car);
  {
    const ex = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.25, 8), black);
    ex.rotation.x = Math.PI / 2;
    ex.position.set(0.6, 0.42, 2.3);
    car.add(ex);
  }
  for (const x of [-0.94, 0.94]) {
    box(0.04, 0.07, 2.4, dark, x, 0.45, 0.1, car);
    box(0.03, 0.04, 0.12, black, x, 0.92, -0.95, car);
  }

  for (const n of ['Pintu kanan depan', 'Pintu kiri depan']) {
    const g = doors[n].g, d = doors[n].side, m = amber();
    box(0.08, 0.035, 0.01, m, d * 0.3, 1.2, -0.075, g);
    box(0.01, 0.035, 0.08, m, d * 0.385, 1.2, -0.02, g);
    (d > 0 ? sr : sl).push(m);
  }

  const rvm = [-0.7, 0.7].map((x) => {
    const m = M(0x666666, { emissive: 0 });
    m.userData.c = 0xffffff;
    box(0.16, 0.06, 0.03, m, x, 0.6, 2.32, car);
    return m;
  });
  const spotR = new T.SpotLight(0xffffff, 0, 28, 0.9, 0.6);
  spotR.position.set(0, 0.8, 2.3);
  spotR.target.position.set(0, 0, 10);
  car.add(spotR, spotR.target);

  for (const [x, z] of seats) {
    const b = box(0.04, 0.75, 0.012, dark, x - 0.1, 1.05, z + 0.245, car);
    b.rotation.z = 0.35;
  }
  for (const [x, w] of [[0.42, 0.1], [0.6, 0.14]]) {
    const b = box(w, 0.02, 0.07, black, x, 0.46, -0.52, car);
    b.rotation.x = -0.55;
  }
  for (const x of [-0.45, 0.45]) box(0.34, 0.02, 0.2, M(0x777777), x, 1.69, -0.48, car);
  for (const z of [0.2, 1.35]) box(0.16, 0.02, 0.12, white, 0, 1.735, z, car);
  for (const x of [-0.86, 0.86]) for (const z of [0.35, 1.35]) box(0.03, 0.05, 0.14, dark, x, 1.67, z, car);

  for (const o of car.children) if (head.includes(o.material)) o.scale.set(1.7, 0.55, 1);
  box(0.75, 0.24, 0.04, black, 0, 0.77, -2.26, car);
  for (const y of [0.71, 0.79, 0.87]) box(0.72, 0.018, 0.02, silver, 0, y, -2.29, car);
  box(1.3, 0.14, 0.04, black, 0, 0.53, -2.26, car);
  box(0.44, 0.11, 0.02, white, 0, 0.62, -2.29, car);
  for (const x of [-0.78, 0.78]) box(0.22, 0.22, 0.04, black, x, 0.57, -2.26, car);

  box(1.3, 0.06, 0.03, red, 0, -0.75, 0.29, tr);
  box(0.44, 0.12, 0.02, white, 0, -0.93, 0.29, tr);
  slab([[2.02, 0.45], [2.18, 0.47], [2.25, 0.58, 2.19, 0.67], [2.02, 0.68]], 0, 1.9, paint, car, 0, 0, 0.06);
  for (const x of [-0.78, 0.78]) box(0.04, 0.04, 1.7, silver, x, 1.87, 0.75, car);
  box(0.04, 0.1, 0.16, paint, 0, 1.86, 1.75, car);
  for (const [n, d] of [['Pintu kanan depan', 1], ['Pintu kiri depan', -1]]) {
    const g = doors[n].g;
    box(0.3, 0.045, 0.055, paint, d * 0.13, 1.12, 0.1, g);
    box(0.2, 0.15, 0.13, paint, d * 0.28, 1.18, 0.07, g);
    box(0.22, 0.15, 0.04, dark, d * 0.28, 1.18, 0.155, g);
    box(0.12, 0.11, 0.08, paint, d * 0.28, 1.18, -0.03, g);
    box(0.2, 0.02, 0.13, paint, d * 0.28, 1.265, 0.07, g);
    mirror(0.2, 0.125, 200, 125, g, d * 0.28, 1.18, 0.178, 38, (c) => {
      c.position.copy(bodyG.localToWorld(V(d * 1.4, 1.18, 0.5)));
      c.lookAt(bodyG.localToWorld(V(d * 9, 0.9, 40)));
    });
  }

  box(0.36, 0.22, 0.03, black, 0, 1.2, -0.64, car);
  box(0.32, 0.18, 0.01, M(0x1d3a55, { emissive: 0x10253a }), 0, 1.2, -0.62, car);
  for (const x of [-0.78, -0.12, 0.12, 0.82]) {
    box(0.16, 0.08, 0.02, black, x, 0.97, -0.6, car);
    box(0.17, 0.012, 0.02, silver, x, 1.015, -0.59, car);
  }
  box(0.04, 0.05, 0.02, red, 0, 0.97, -0.59, car);
  box(0.75, 0.02, 0.02, silver, -0.45, 0.9, -0.59, car);
  for (const x of [-0.14, 0.14]) box(0.025, 0.3, 0.5, silver, x, 0.64, -0.38, car);
  const knob = box(0.07, 0.14, 0.07, silver, 0, 0.82, -0.28, car);
  const hbG = new T.Group();
  hbG.position.set(0.17, 0.68, 0.15);
  car.add(hbG);
  box(0.035, 0.035, 0.32, dark, 0, 0, -0.16, hbG);
  box(0.05, 0.05, 0.07, silver, 0, 0, -0.33, hbG);

  const glow = (m, on) => { m.emissive.setHex(on ? m.userData.c : 0); m.color.setHex(on ? m.userData.c : 0x555555); };
  const spot = new T.SpotLight(0xfff2cc, 0, 70, 0.6, 0.5);
  spot.position.set(0, 0.9, -2.3);
  spot.target.position.set(0, 0, -14);
  car.add(spot, spot.target);

  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 200;
  const c2 = cv.getContext('2d'), tex = new T.CanvasTexture(cv);
  const pod = new T.Group();
  pod.position.set(0.45, 1.165, -0.65);
  pod.rotation.x = -0.3;
  car.add(pod);
  const panel = new T.Mesh(new T.PlaneGeometry(0.46, 0.18), new T.MeshBasicMaterial({ map: tex }));
  pod.add(panel);
  box(0.56, 0.24, 0.05, dark, 0, 0, -0.03, pod);
  box(0.56, 0.025, 0.12, dark, 0, 0.112, 0.05, pod);
  box(0.02, 0.2, 0.1, dark, -0.27, 0, 0.03, pod);
  box(0.02, 0.2, 0.1, dark, 0.27, 0, 0.03, pod);

  function rr(x, y, w, h, r) {
    c2.beginPath();
    c2.moveTo(x + r, y);
    c2.arcTo(x + w, y, x + w, y + h, r);
    c2.arcTo(x + w, y + h, x, y + h, r);
    c2.arcTo(x, y + h, x, y, r);
    c2.arcTo(x, y, x + w, y, r);
    c2.closePath();
  }

  function drawCluster(blink, rpm, thr, ds, speed, trip) {
    const on = st.engine, rp = on ? rpm : 0;
    const ARR = (x, y, s) => {
      c2.fillStyle = '#3dff7a';
      c2.beginPath();
      c2.moveTo(x + s * 14, y);
      c2.lineTo(x - s * 8, y - 12);
      c2.lineTo(x - s * 8, y + 12);
      c2.closePath();
      c2.fill();
    };
    c2.clearRect(0, 0, 512, 200);
    c2.fillStyle = '#04060a';
    c2.fillRect(0, 0, 512, 200);
    c2.textAlign = 'center';
    const d = new Date(), clk = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const g = !on ? 'P' : st.hb && Math.abs(speed) < 0.3 ? 'P' : st.gear > 0 ? 'D' : st.gear < 0 ? 'R' : 'N';
    if (on) {
      rr(96, 22, 236, 156, 14);
      c2.fillStyle = '#0a1422';
      c2.fill();
      c2.font = 'bold 20px sans-serif';
      c2.fillStyle = '#e8eef5';
      c2.fillText(clk, 296, 48);
      c2.textAlign = 'left';
      c2.font = '13px sans-serif';
      c2.fillStyle = '#8fa3b8';
      c2.fillText('Outside 28\u00b0C', 108, 48);
      c2.fillText('Current', 108, 76);
      c2.fillText('TRIP ' + trip.toFixed(1) + ' km', 108, 170);
      const cons = Math.min(1, thr * 0.8 + Math.min(1, ds / 30) * 0.2);
      rr(160, 66, 100, 10, 3);
      c2.fillStyle = '#1b2a3d';
      c2.fill();
      rr(160, 66, Math.max(4, 100 * cons), 10, 3);
      c2.fillStyle = thr > 0.6 ? '#ff9a3c' : '#38d0c6';
      c2.fill();
      const cx = 214, cy = 150, R = 68;
      c2.lineWidth = 10;
      c2.lineCap = 'butt';
      c2.strokeStyle = '#14243a';
      c2.beginPath();
      c2.arc(cx, cy, R, Math.PI, 2 * Math.PI);
      c2.stroke();
      const f = Math.min(1, rp / 6000);
      c2.strokeStyle = rp < 3000 ? '#38d0c6' : rp < 4200 ? '#9be15d' : '#ff8a3c';
      c2.beginPath();
      c2.arc(cx, cy, R, Math.PI, Math.PI + Math.PI * f);
      c2.stroke();
      c2.lineWidth = 2;
      c2.strokeStyle = '#5d7590';
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI + (Math.PI * i) / 6;
        c2.beginPath();
        c2.moveTo(cx + Math.cos(a) * (R - 8), cy + Math.sin(a) * (R - 8));
        c2.lineTo(cx + Math.cos(a) * (R - 15), cy + Math.sin(a) * (R - 15));
        c2.stroke();
      }
      c2.textAlign = 'center';
      c2.font = '11px sans-serif';
      c2.fillStyle = '#8fa3b8';
      for (let i = 0; i <= 6; i += 2) {
        const a = Math.PI + (Math.PI * i) / 6;
        c2.fillText(String(i), cx + Math.cos(a) * (R - 27), cy + Math.sin(a) * (R - 27) + 4);
      }
      c2.font = '10px sans-serif';
      c2.fillText('x1000 rpm', cx, cy + 14);
      c2.font = 'bold 22px sans-serif';
      c2.fillStyle = '#e8eef5';
      c2.fillText(String(Math.round(rp / 10) * 10), cx, cy - 2);
    }
    c2.font = 'bold 46px sans-serif';
    c2.fillStyle = g === 'P' ? '#ff4d4d' : g === 'R' ? '#ffd34d' : on ? '#ffffff' : '#33404f';
    c2.fillText(g, on ? 305 : 214, on ? 162 : 118);
    if (!on) {
      c2.font = 'bold 20px sans-serif';
      c2.fillStyle = '#51657c';
      c2.fillText(clk, 214, 60);
      c2.font = '13px sans-serif';
      c2.fillText('TRIP ' + trip.toFixed(1) + ' km', 214, 150);
    }
    const tl = (y, txt, col, onv) => {
      c2.textAlign = 'center';
      c2.font = 'bold 12px sans-serif';
      c2.fillStyle = onv ? col : '#131c27';
      c2.fillText(txt, 52, y);
    };
    tl(70, 'LAMPU', '#4dff7a', st.head);
    tl(94, 'HAZARD', '#ff5a5a', st.haz && blink);
    tl(118, 'READY', '#4dff7a', on);
    tl(142, 'A/C', '#4db8ff', on && st.ac);
    tl(166, 'REM', '#ff5a5a', st.hb);
    if (blink && (st.haz || st.sein < 0)) ARR(30, 30, -1);
    if (blink && (st.haz || st.sein > 0)) ARR(482, 30, 1);
    if (st.hb) {
      c2.lineWidth = 3;
      c2.strokeStyle = '#ff3b30';
      c2.beginPath();
      c2.arc(366, 46, 17, 0, 7);
      c2.stroke();
      c2.font = 'bold 18px sans-serif';
      c2.fillStyle = '#ff3b30';
      c2.fillText('P', 366, 53);
    }
    c2.font = 'bold 100px sans-serif';
    c2.fillStyle = on ? '#ffffff' : '#2a3441';
    c2.fillText(String(on ? Math.round(ds * 3.6) : 0), 432, 128);
    c2.font = 'bold 18px sans-serif';
    c2.fillStyle = on ? '#cfd8e3' : '#2a3441';
    c2.fillText('km/h', 436, 156);
    const fuel = Math.max(0, 0.82 - trip / 540), n = Math.ceil(fuel * 8);
    c2.font = 'bold 12px sans-serif';
    c2.fillStyle = '#cfd8e3';
    c2.fillText('E', 366, 189);
    c2.fillText('F', 502, 189);
    for (let i = 0; i < 8; i++) {
      c2.fillStyle = i < n ? (fuel < 0.15 ? '#ff9a3c' : '#eef3f8') : '#16202c';
      c2.fillRect(376 + i * 15, 178, 12, 12);
    }
  }

  const col = new T.Group();
  col.position.set(0.45, 0.98, -0.44);
  col.rotation.x = -0.38;
  car.add(col);
  const wheel = new T.Group(), hands = new T.Group();
  col.add(wheel, hands);
  wheel.add(new T.Mesh(new T.TorusGeometry(0.18, 0.025, 10, 32), dark));
  box(0.34, 0.035, 0.02, dark, 0, 0, 0, wheel);
  box(0.035, 0.17, 0.02, dark, 0, -0.09, 0, wheel);
  box(0.02, 0.04, 0.03, yellow, 0, 0.18, 0, wheel);
  const hand = [-1, 1].map((s) => ({ s, h: box(0.065, 0.1, 0.07, skin, s * 0.18, 0.02, 0.02, hands), arm: box(0.07, 0.07, 1, shirt, 0, 0, 0, car) }));

  box(0.1, 0.08, 0.05, dark, 0, 0, 0, wheel);
  for (const x of [-0.12, 0.12]) box(0.05, 0.03, 0.03, silver, x, 0, 0.02, wheel);
  const stK = new T.Group();
  stK.position.set(0.08, -0.09, -0.06);
  col.add(stK);
  box(0.15, 0.02, 0.02, dark, 0.075, 0, 0, stK);
  box(0.035, 0.045, 0.035, silver, 0.165, 0, 0, stK);
  const wpK = new T.Group();
  wpK.position.set(-0.08, -0.09, -0.06);
  col.add(wpK);
  box(0.15, 0.02, 0.02, dark, -0.075, 0, 0, wpK);
  box(0.035, 0.045, 0.035, silver, -0.165, 0, 0, wpK);

  const body = new T.Group();
  S.add(body);
  box(0.45, 0.65, 0.25, shirt, 0, 1.05, 0, body);
  box(0.28, 0.28, 0.28, skin, 0, 1.55, 0, body);
  for (const x of [-0.12, 0.12]) box(0.18, 0.72, 0.2, dark, x, 0.36, 0, body);
  for (const x of [-0.31, 0.31]) box(0.14, 0.65, 0.16, shirt, x, 1.03, 0, body);

  const fig = new T.Group();
  car.add(fig);
  box(0.4, 0.55, 0.22, shirt, 0, 1, 0.17, fig);
  const figHead = box(0.24, 0.26, 0.24, skin, 0, 1.43, 0.14, fig);
  box(0.26, 0.08, 0.26, dark, 0, 0.15, 0, figHead);
  for (const x of [-0.11, 0.11]) {
    box(0.16, 0.14, 0.5, dark, x, 0.77, -0.1, fig);
    box(0.14, 0.36, 0.14, dark, x, 0.6, -0.36, fig);
  }
  const rest = [-0.25, 0.25].map((x) => box(0.1, 0.1, 0.46, shirt, x, 0.97, -0.02, fig));

  const keep = new Set([bodyG, ...wheels.map((w) => w.g), ...sprs.map((q) => q.g)]);
  car.children.filter((o) => !keep.has(o)).forEach((o) => bodyG.add(o));

  return { car, bodyG, wheels, sprs, seats, mirrors, doors, wipers, head, tail, sl, sr, rvm, spotR, glow, spot, tex, drawCluster, wheel, hand, knob, hbG, stK, wpK, body, fig, figHead, rest };
}
