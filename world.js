const T = THREE;

export function buildWorld(S) {
  const M = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
  const hemi = new T.HemisphereLight(0xddeeff, 0x445533, 1);
  S.add(hemi);

  const L = 2000;
  let rs = 11;
  const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  const gm = new T.Mesh(new T.BoxGeometry(L + 600, 1, L + 600), M(0x6f8f5a));
  gm.position.y = -0.52;
  S.add(gm);

  const fc = document.createElement('canvas');
  fc.width = fc.height = 64;
  {
    const c = fc.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = '#6f8499';
    c.fillRect(6, 10, 40, 36);
    c.fillStyle = '#e4e4e4';
    c.fillRect(6, 46, 40, 3);
  }
  const ft = new T.CanvasTexture(fc);
  ft.wrapS = ft.wrapT = T.RepeatWrapping;
  const cityMat = new T.MeshLambertMaterial({ map: ft, vertexColors: true });
  const flatMat = new T.MeshLambertMaterial({
    vertexColors: true,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });

  const UB = new T.BoxGeometry(1, 1, 1).toNonIndexed();
  const UP = UB.attributes.position.array;
  const UN = UB.attributes.normal.array;
  const UU = UB.attributes.uv.array;
  const _q = new T.Quaternion(), _v = new T.Vector3(), _e = new T.Euler();
  const mk = () => ({ p: [], n: [], u: [], c: [] });
  let ch = mk();
  const flat = mk();

  function bx(x, y, z, w, h, d, col, win = 0, rz = 0, ry = 0, t = ch) {
    const cc = new T.Color(col);
    _q.setFromEuler(_e.set(0, ry, rz));
    for (let i = 0; i < 36; i++) {
      _v.set(UP[i * 3] * w, UP[i * 3 + 1] * h + h / 2, UP[i * 3 + 2] * d).applyQuaternion(_q);
      t.p.push(_v.x + x, _v.y + y, _v.z + z);
      _v.set(UN[i * 3], UN[i * 3 + 1], UN[i * 3 + 2]).applyQuaternion(_q);
      t.n.push(_v.x, _v.y, _v.z);
      if (win && Math.abs(UN[i * 3 + 1]) < 0.5)
        t.u.push((UU[i * 2] * (Math.abs(UN[i * 3]) > 0.5 ? d : w)) / 6, (UU[i * 2 + 1] * h) / 3.6);
      else t.u.push(0.95, 0.5);
      t.c.push(cc.r, cc.g, cc.b);
    }
  }

  function out(t, mat) {
    if (!t.p.length) return;
    const g = new T.BufferGeometry();
    [['position', t.p, 3], ['normal', t.n, 3], ['uv', t.u, 2], ['color', t.c, 3]].forEach(([n, a, k]) =>
      g.setAttribute(n, new T.Float32BufferAttribute(a, k))
    );
    g.computeBoundingSphere();
    S.add(new T.Mesh(g, mat));
  }

  const cgrid = new Map(), bumps = [], rc = {};
  function addCol(x, z, w, d) {
    const c = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 };
    for (let i = Math.floor(c.x0 / 16); i <= Math.floor(c.x1 / 16); i++)
      for (let j = Math.floor(c.z0 / 16); j <= Math.floor(c.z1 / 16); j++) {
        const k = (i + 128) * 4096 + j + 128;
        (cgrid.get(k) || cgrid.set(k, []).get(k)).push(c);
      }
  }

  const gl = mk(), pl = [];
  const tree = (x, z, y = 0.14) => {
    addCol(x, z, 0.8, 0.8);
    bx(x, y, z, 0.35, 2.6, 0.35, 0x6b4a2f);
    bx(x, y + 2.4, z, 2.8, 3, 2.8, pick([0x3f7a3a, 0x4d8a45, 0x35692f]));
  };
  const slamp = (x, z, dx, dz) => {
    addCol(x, z, 0.4, 0.4);
    bx(x, 0.14, z, 0.2, 7, 0.2, 0x55595e);
    bx(x + dx, 7, z + dz, dx ? 2.2 : 0.2, 0.2, dz ? 2.2 : 0.2, 0x55595e);
    bx(x + dx * 2, 6.8, z + dz * 2, dx ? 0.8 : 0.5, 0.2, dz ? 0.8 : 0.5, 0xfff2c0, 0, 0, 0, gl);
    const qx = x + dx * 3, qz = z + dz * 3;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]])
      pl.push(qx + u * 9, 0.21, qz + v * 9, u / 2 + 0.5, v / 2 + 0.5);
  };

  const rx = [-800, -600, -400, -200, 0, 200, 400, 600, 800];
  const rw = rx.map((_, i) => (i % 2 ? 16 : 28));
  const xr = [-1000, ...rx, 1000];
  const hw = [0, ...rw.map((w) => w / 2), 0];

  function rtex(art) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#3a3d42';
    g.fillRect(0, 0, 64, 128);
    g.fillStyle = '#e8e8e8';
    g.fillRect(1, 0, 2, 128);
    g.fillRect(61, 0, 2, 128);
    if (art) {
      g.fillRect(13, 0, 2, 64);
      g.fillRect(49, 0, 2, 64);
    } else {
      g.fillStyle = '#f2c200';
      g.fillRect(31, 0, 2, 64);
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(1, L / 12);
    return t;
  }

  const rt = [rtex(0), rtex(1)];
  rx.forEach((r, i) => {
    const art = i % 2 ? 0 : 1;
    const m = new T.MeshLambertMaterial({ map: rt[art], polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    for (const ax of [0, 1]) {
      const g = new T.PlaneGeometry(rw[i], L + 400);
      g.rotateX(-Math.PI / 2);
      if (ax) g.rotateY(Math.PI / 2);
      const o = new T.Mesh(g, m);
      o.position.set(ax ? 0 : r, 0.02, ax ? r : 0);
      S.add(o);
    }
    rx.forEach((q, j) => {
      const X = r, Z = q, a = rw[i] / 2, b = rw[j] / 2;
      bx(X, 0, Z, rw[i], 0.025, rw[j], 0x3a3d42, 0, 0, 0, flat);
      for (const sx of [-1, 1]) for (let u = -a + 1.6; u < a; u += 2.2) bx(X + u, 0.02, Z + sx * (b + 2.5), 1, 0.02, 3.5, 0xeeeeee, 0, 0, 0, flat);
      for (const sz of [-1, 1]) for (let u = -b + 1.6; u < b; u += 2.2) bx(X + sz * (a + 2.5), 0.02, Z + u, 3.5, 0.02, 1, 0xeeeeee, 0, 0, 0, flat);
      for (const [sx, sz] of [[1, 1], [-1, -1]]) {
        const px = X + sx * (a + 1.2), pz = Z + sz * (b + 1.2);
        addCol(px, pz, 0.4, 0.4);
        bx(px, 0.14, pz, 0.2, 5, 0.2, 0x44484d, 0, 0, 0, flat);
        bx(px, 5, pz, 0.5, 1.3, 0.5, 0x15171a, 0, 0, 0, flat);
        bx(px, 5.9, pz + 0.26 * sz, 0.3, 0.3, 0.04, 0xe03020, 0, 0, 0, flat);
      }
    });
  });

  const PAL = [0xe8d9b5, 0xd9e3c0, 0xf0c8a0, 0xc9dde8, 0xe9c4c4, 0xf2efe6, 0xd6c7e0];
  function ex(pts, w) {
    const sh = new T.Shape();
    pts.forEach((q, i) => (i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1])));
    const g = new T.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false });
    g.translate(0, 0, -w / 2);
    g.rotateY(-Math.PI / 2);
    return g.toNonIndexed();
  }

  const VS = [
    [4.5, 1.85, [[-2.25, 0.35], [-2.25, 0.85], [-1.2, 1.02], [1.9, 1.02], [2.25, 0.9], [2.25, 0.35]], [[-1.05, 1.02], [-0.4, 1.72], [1.95, 1.72], [2.15, 1.02]]],
    [4.6, 1.8, [[-2.3, 0.35], [-2.3, 0.82], [-1.4, 0.97], [2.3, 0.95], [2.3, 0.35]], [[-0.85, 0.97], [-0.25, 1.45], [1.2, 1.45], [1.8, 0.95]]],
    [4.5, 1.85, [[-2.25, 0.4], [-2.25, 0.95], [-1.5, 1.12], [2.2, 1.12], [2.25, 0.4]], [[-0.95, 1.12], [-0.5, 1.8], [2.1, 1.8], [2.2, 1.12]]],
    [3.9, 1.7, [[-1.95, 0.35], [-1.95, 0.8], [-1.1, 0.95], [1.95, 0.95], [1.95, 0.35]], [[-0.75, 0.95], [-0.3, 1.5], [1.3, 1.5], [1.95, 0.95]]],
    [5.2, 1.9, [[-2.6, 0.45], [-2.6, 0.95], [-1.8, 1.1], [0.3, 1.1], [0.3, 1], [2.6, 1], [2.6, 0.45]], [[-1, 1.1], [-0.6, 1.7], [0.3, 1.7], [0.3, 1.1]]],
    [4.3, 1.75, [[-2.15, 0.4], [-2.15, 0.92], [-1.95, 1.05], [2.15, 1.05], [2.15, 0.4]], [[-1.85, 1.05], [-1.75, 2.05], [2.1, 2.05], [2.15, 1.05]]],
  ];

  const VR = VS.map(([len, w, lo, ca]) => {
    const P = [], N = [], K = [];
    const add = (g, k) => {
      const p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
      for (let i = 0; i < p.length / 3; i++) K.push(k);
    };
    add(ex(lo, w), 0);
    add(ex(ca, w - 0.14), 1);
    add(ex([[ca[1][0], ca[1][1] - 0.04], [ca[2][0], ca[2][1] - 0.04], [ca[2][0], ca[2][1] + 0.03], [ca[1][0], ca[1][1] + 0.03]], w - 0.1), 0);
    for (const sx of [-1, 1]) {
      for (const z of [-len * 0.31, len * 0.31]) add(new T.BoxGeometry(0.24, 0.68, 0.68).translate(sx * (w / 2 - 0.1), 0.34, z).toNonIndexed(), 2);
      add(new T.BoxGeometry(0.12, 0.1, 0.18).translate(sx * (w / 2 + 0.05), ca[0][1] + 0.1, ca[0][0] + 0.5).toNonIndexed(), 0);
    }
    return { P, N, K, len };
  });

  let ncar = 0;
  const obs = [];
  function addGeo(g, x, y, z, col) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, c = new T.Color(col);
    for (let i = 0; i < P.length; i += 3) {
      ch.p.push(P[i] + x, P[i + 1] + y, P[i + 2] + z);
      ch.n.push(N[i], N[i + 1], N[i + 2]);
      ch.u.push(0.95, 0.5);
      ch.c.push(c.r, c.g, c.b);
    }
  }

  function house(x, z, sd) {
    const w = pick([8, 9, 10]), d = pick([8, 9, 10]), two = rnd() < 0.3, hh = two ? 6.6 : 3.4, y = 0.18, k = w + '|' + d;
    addCol(x, z, w, d);
    bx(x, y, z, w, hh, d, pick(PAL), 1);
    addGeo(rc[k] || (rc[k] = ex([[-d / 2 - 0.6, 0], [d / 2 + 0.6, 0], [0, 2.3]], w + 1.4)), x, y + hh, z, pick([0xb5523b, 0xa8452e, 0x7d5a4a, 0x5d6b73]));
    bx(x - sd * (w / 2 + 0.02), y, z + d * 0.12, 0.1, 2.3, 1.1, 0x5a3a26);
    bx(x - sd * (w / 2 + 0.02), y, z - d * 0.22, 0.1, 2.1, 2.6, 0xcfd3d6);
    const L2 = 10 - w / 2;
    bx(x - sd * (w / 2 + L2 / 2), y, z - d * 0.22, L2, 0.012, 3, 0x9a9a96);
    if (rnd() < 0.5) tree(x + sd * (w / 2 + 6), z + pick([-4, 4]));
  }

  const bumpG = (() => {
    const a = [[-0.45, 0]];
    for (let t = -0.875; t < 0.88; t += 0.25) a.push([t * 0.45, 0.14 * (1 - t * t)]);
    a.push([0.45, 0]);
    return ex(a, 1);
  })();

  function pcar(x, z, y) {
    if (ncar++ > 600) return;
    const v = pick(VR), yaw = rnd() < 0.5 ? 0 : Math.PI, c = Math.cos(yaw), sn = Math.sin(yaw);
    const cols = [
      new T.Color(pick([0xf0f0f0, 0xf0f0f0, 0x1a1a1c, 0x1a1a1c, 0xb9bcc0, 0x8c8f93, 0x9a1b1b, 0x3d5a80, 0xf2c200])),
      new T.Color(0x07090c),
      new T.Color(0x151515),
    ];
    for (let i = 0; i < v.K.length; i++) {
      const px = v.P[i * 3], pz = v.P[i * 3 + 2], nx = v.N[i * 3], nz = v.N[i * 3 + 2], q = cols[v.K[i]];
      ch.p.push(px * c + pz * sn + x, v.P[i * 3 + 1] + y, -px * sn + pz * c + z);
      ch.n.push(nx * c + nz * sn, v.N[i * 3 + 1], -nx * sn + nz * c);
      ch.u.push(0.95, 0.5);
      ch.c.push(q.r, q.g, q.b);
    }
    obs.push({ x, z, fx: -sn, fz: -c, c: [-v.len * 0.3, 0, v.len * 0.3] });
  }

  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 10; j++) {
      const x0 = xr[i] + hw[i], x1 = xr[i + 1] - hw[i + 1], z0 = xr[j] + hw[j], z1 = xr[j + 1] - hw[j + 1];
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, r = Math.hypot(cx, cz), iw = w - 8, id = d - 8, zn = rnd();
      const kind = r < 330 ? 0 : r < 760 ? (zn < 0.35 ? 1 : zn < 0.65 ? 2 : 3) : zn < 0.2 ? 4 : zn < 0.35 ? 1 : 5;
      const y = 0.18;
      bx(cx, 0, cz, w, 0.14, d, 0xb9b6ae);
      bx(cx, 0.14, cz, iw, 0.04, id, [0xa4a8aa, 0x4b4e52, 0x9a9a96, 0xa9a39a, 0x6fa05a, 0x86b36a][kind]);
      if (kind == 0) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const bw = iw / 2 - 8, bd = id / 2 - 8, hh = 45 + rnd() * Math.max(20, 190 - r * 0.4), px = cx + (sx * iw) / 4, pz = cz + (sz * id) / 4;
          addCol(px, pz, bw + 6, bd + 6);
          bx(px, y, pz, bw + 6, 9, bd + 6, 0xd4d0c6, 1);
          bx(px, y + 9, pz, bw, hh, bd, pick([0x8fb2c8, 0xa7b4bd, 0x7d97a8, 0xc9c2b4, 0x9bb0a0]), 1);
          bx(px, y + 9 + hh, pz, bw * 0.4, 6, bd * 0.4, 0x888888);
        }
      } else if (kind < 3) {
        const mall = kind == 2;
        if (mall) {
          addCol(cx, cz - id * 0.28, iw * 0.8, id * 0.3);
          bx(cx, y, cz - id * 0.28, iw * 0.8, 15, id * 0.3, pick([0xd9d2c3, 0xc7cdd3]), 1);
          bx(cx, y + 15, cz - id * 0.28, iw * 0.8, 2, id * 0.3, 0xb23a3a);
        }
        for (let k = 0; k < 3; k++) {
          const zr = cz + (mall ? -id * 0.05 : -id * 0.35) + k * 13 + 3;
          bx(cx, y, zr + 2.6, iw * 0.8, 0.03, 0.15, 0xffffff);
          bx(cx, y, zr - 2.6, iw * 0.8, 0.03, 0.15, 0xffffff);
          for (let a = cx - iw * 0.4; a <= cx + iw * 0.4 + 0.1; a += 3.2) bx(a, y, zr, 0.15, 0.03, 5.2, 0xffffff);
          for (let a = cx - iw * 0.4 + 1.6; a < cx + iw * 0.4 - 1.6; a += 3.2) if (rnd() < 0.5) pcar(a, zr, y);
        }
      } else if (kind == 3) {
        for (const sz of [-1, 1]) for (let a = cx - iw / 2 + 6; a < cx + iw / 2 - 4; a += 6.2) {
          const hh = pick([10.8, 14.4, 18]);
          addCol(a, cz + sz * (id / 2 - 9), 6, 14);
          bx(a, y, cz + sz * (id / 2 - 9), 6, hh, 14, pick(PAL), 1);
          bx(a, y + hh, cz + sz * (id / 2 - 9), 6.2, 1.2, 14.2, pick([0xc0392b, 0x2e86c1, 0xd4a017, 0x555555]));
        }
      } else if (kind == 4) {
        for (let k = 0; k < 55; k++) tree(cx + (rnd() - 0.5) * (iw - 10), cz + (rnd() - 0.5) * (id - 10), 0.18);
        bx(cx, 0.18, cz, 40, 0.04, 30, 0x5b9bc4);
      } else {
        for (const sx of [cx - 30, cx + 30]) {
          bx(sx, y, cz, 6, 0.01, id, 0x3a3d42);
          for (let zz = cz - id / 2 + 16; zz < cz + id / 2 - 8; zz += 18) { house(sx + 13, zz, 1); house(sx - 13, zz, -1); }
          for (const zb of [cz - id / 2 + 12, cz, cz + id / 2 - 12]) {
            bumps.push({ x: sx, z: zb });
            for (let k = 0; k < 6; k++) addGeo(bumpG, sx - 2.5 + k + 0.5, y + 0.01, zb, k % 2 ? 0xf2c200 : 0x151515);
          }
          for (const e of [-1, 1]) {
            const zp = cz + e * (id / 2 - 5);
            for (const o of [-3.6, 3.6]) { addCol(sx + o, zp, 0.6, 0.6); bx(sx + o, y, zp, 0.6, 4, 0.6, 0xcdbb98); }
            bx(sx, y + 4, zp, 7.8, 0.5, 0.6, 0xb23a3a);
          }
        }
        for (let zz = cz - id / 2 + 10; zz < cz + id / 2 - 6; zz += 14) tree(cx, zz, 0.18);
      }
      for (let a = x0 + 14; a < x1 - 8; a += 40) { tree(a, z0 + 2); tree(a, z1 - 2); }
      for (let b = z0 + 14; b < z1 - 8; b += 40) { tree(x0 + 2, b); tree(x1 - 2, b); }
      for (let a = x0 + 30; a < x1 - 10; a += 60) { slamp(a, z0 + 1.2, 0, -1); slamp(a, z1 - 1.2, 0, 1); }
      out(ch, cityMat);
      ch = mk();
    }
  }

  rx.forEach((r, i) => {
    if (i % 2) return;
    for (let k = 0; k < 10; k++) {
      const a = xr[k] + hw[k], b = xr[k + 1] - hw[k + 1];
      bx(r, 0.02, (a + b) / 2, 3, 0.3, b - a, 0x6d8a55);
      bx((a + b) / 2, 0.02, r, b - a, 0.3, 3, 0x6d8a55);
      for (let u = a + 10; u < b - 6; u += 18) { tree(r, u, 0.3); tree(u, r, 0.3); }
    }
  });
  out(ch, cityMat);
  ch = mk();
  out(flat, flatMat);
  out(gl, new T.MeshBasicMaterial({ vertexColors: true }));

  const ptc = document.createElement('canvas');
  ptc.width = ptc.height = 64;
  {
    const g = ptc.getContext('2d');
    for (let r = 30; r > 1; r -= 2) {
      g.fillStyle = 'rgba(255,255,255,0.05)';
      g.beginPath();
      g.arc(32, 32, r, 0, 6.283);
      g.fill();
    }
  }
  const poolMat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(ptc),
    color: 0xffd88a,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  {
    const pg = new T.BufferGeometry(), pp = [], pu = [];
    for (let i = 0; i < pl.length; i += 5) { pp.push(pl[i], pl[i + 1], pl[i + 2]); pu.push(pl[i + 3], pl[i + 4]); }
    pg.setAttribute('position', new T.Float32BufferAttribute(pp, 3));
    pg.setAttribute('uv', new T.Float32BufferAttribute(pu, 2));
    pg.computeBoundingSphere();
    S.add(new T.Mesh(pg, poolMat));
  }

  const edge = (v) => { let m = 1e9; for (let i = 0; i < 9; i++) m = Math.min(m, Math.abs(v - rx[i]) - rw[i] / 2); return m; };
  const bump = (x, z) => { for (const b of bumps) { const u = (z - b.z) / 0.45; if (Math.abs(u) < 1 && Math.abs(x - b.x) < 3) return 0.14 * (1 - u * u); } return 0; };
  const med = (x, z) => { for (let i = 0; i < 9; i += 2) if (Math.abs(x - rx[i]) < 1.5 && edge(z) > 0) return true; return false; };
  const gh = (x, z) => {
    if (Math.abs(x) > 1000 || Math.abs(z) > 1000) return -0.02;
    if (med(x, z) || med(z, x)) return 0.32;
    const a = edge(x), b = edge(z);
    return (a < 0 || b < 0 ? 0.02 : Math.min(a, b) < 4 ? 0.14 : 0.18) + bump(x, z);
  };

  return { hemi, poolMat, cgrid, obs, gh };
}
