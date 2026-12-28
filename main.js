import { buildWorld } from './world.js';
import { createCar } from './car.js';
import { createAudioSystem } from './audio.js';

const T = THREE;
const V = (x, y, z) => new T.Vector3(x, y, z);

const R = new T.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.toneMapping = T.ACESFilmicToneMapping;
document.body.appendChild(R.domElement);

const S = new T.Scene();
const cam = new T.PerspectiveCamera(62, 1, 0.1, 1200);
S.background = new T.Color(0x9fd0f0);
S.fog = new T.Fog(0x9fd0f0, 260, 1100);

function size() {
  R.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
addEventListener('resize', size);
size();

const sun = new T.DirectionalLight(0xfff5e0, 0.9);
sun.position.set(140, 240, 120);
S.add(sun);

const world = buildWorld(S);
const st = {
  inCar: true, seat: 0, third: false, head: false, sein: 0, haz: false,
  wiper: false, engine: false, ac: false, gear: 0, hb: true, mode: 0,
  px: 0, pz: 4, pyaw: 0, yaw: 0, pitch: 0.05, spd: 0, steer: 0, t: 0,
  trip: 0, roll: 0, pitchB: 0, y: 0, vy: 0,
};

const v = createCar(S, st);
const { car, bodyG, wheels, sprs, seats, mirrors, doors, wipers, head, tail, sl, sr, rvm, spotR, glow, spot, tex, drawCluster, wheel, hand, knob, hbG, stK, wpK, body, fig, figHead, rest } = v;

const keys = {};
const audio = createAudioSystem(st, doors, cam, car, keys);

onkeydown = (e) => {
  keys[e.key.toLowerCase()] = 1;
  if (e.key === ' ') st.hb = true;
};
onkeyup = (e) => {
  keys[e.key.toLowerCase()] = 0;
  if (e.key === ' ') st.hb = false;
};

let drag = false, px0 = 0, py0 = 0, swOn = false, swA0 = 0, swS0 = 0;
const swEl = document.getElementById('sw');
const swAng = (e) => {
  const r = swEl.getBoundingClientRect();
  return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
};
swEl.onpointerdown = (e) => {
  swEl.setPointerCapture(e.pointerId);
  swOn = true;
  swA0 = swAng(e);
  swS0 = st.steer;
};
swEl.onpointermove = (e) => {
  if (!swOn) return;
  let d = swAng(e) - swA0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  swA0 += d;
  swS0 = Math.max(-0.55, Math.min(0.55, swS0 - d / 16));
  st.steer = swS0;
};
swEl.onpointerup = swEl.onpointercancel = () => { swOn = false; };

R.domElement.onpointerdown = (e) => { drag = true; px0 = e.clientX; py0 = e.clientY; };
onpointerup = () => { drag = false; };
onpointermove = (e) => {
  if (!drag) return;
  st.yaw -= (e.clientX - px0) * 0.004;
  st.pitch = Math.max(-0.5, Math.min(1, st.pitch - (e.clientY - py0) * 0.004));
  px0 = e.clientX;
  py0 = e.clientY;
};

const $ = (s) => document.querySelector(s);
const topBar = $('#top'), menu = $('#menu'), wmenu = $('#wmenu'), side = $('#side'), gearBar = $('#gear'), bot = $('#bot'), msg = $('#msg');
const btn = (p, t, fn) => {
  const b = document.createElement('button');
  b.textContent = t;
  b.onclick = () => { audio.init(); fn(b); };
  p.appendChild(b);
  return b;
};

const bRide = btn(side, '', () => {
  if (st.inCar) {
    if (Math.abs(st.spd) > 0.3) return;
    if (!doors[seats[st.seat][2]].open) {
      msg.textContent = 'Buka pintu dulu untuk turun';
      setTimeout(() => (msg.textContent = ''), 1800);
      return;
    }
    st.inCar = false;
    st.third = false;
    const p = car.localToWorld(V(Math.sign(seats[st.seat][0] || 1) * 1.4, 0, seats[st.seat][1]));
    st.px = p.x;
    st.pz = p.z;
    st.pyaw = car.rotation.y;
    st.yaw = car.rotation.y;
    st.pitch = 0.25;
  } else {
    let best = -1, bd = 2.6;
    seats.forEach((s, i) => {
      if (!doors[s[2]].open) return;
      const d = body.position.distanceTo(car.localToWorld(V(Math.sign(s[0] || 1) * 1.4, 0, s[1])));
      if (d < bd) { bd = d; best = i; }
    });
    if (best < 0) return;
    st.inCar = true;
    st.seat = best;
    st.yaw = 0;
    st.pitch = 0.05;
  }
  ui();
});

const bCam = btn(topBar, 'Kamera', (b) => {
  st.third = !st.third;
  b.classList.toggle('on', st.third);
  st.yaw = 0;
  st.pitch = st.third ? 0.25 : 0.05;
});
const bMenu = btn(side, '⋯', (b) => {
  menu.hidden = !menu.hidden;
  if (menu.hidden) wmenu.hidden = true;
  b.classList.toggle('on', !menu.hidden);
});
const bDoorMenu = btn(side, '🚪', (b) => {
  wmenu.hidden = !wmenu.hidden;
  b.classList.toggle('on', !wmenu.hidden);
});
btn(menu, 'Lampu', (b) => { st.head = !st.head; b.classList.toggle('on', st.head); });
const bSL = btn(bot, '◀', (b) => { st.sein = st.sein == -1 ? 0 : -1; st.haz = false; ui(); });
const bHaz = btn(bot, '⚠', () => { st.haz = !st.haz; if (st.haz) st.sein = 0; ui(); });
const bSR = btn(bot, '▶', (b) => { st.sein = st.sein == 1 ? 0 : 1; st.haz = false; ui(); });
const bHB = btn(bot, 'P', () => { st.hb = !st.hb; ui(); });
btn(menu, 'Wiper', (b) => { st.wiper = !st.wiper; b.classList.toggle('on', st.wiper); });
const bEng = btn(menu, 'Mesin', () => {
  st.engine = !st.engine;
  if (!st.engine) st.ac = false;
  ui();
});
const bAC = btn(menu, 'AC', () => {
  if (!st.engine) return;
  st.ac = !st.ac;
  ui();
});

const gBtns = [['D', 1], ['N', 0], ['R', -1]].map(([t, g]) => btn(gearBar, t, () => {
  if (Math.abs(st.spd) > 0.3 && g && g != st.gear) return;
  st.gear = g;
  ui();
}));
const bSeat = btn(menu, 'Pindah kursi', () => {
  if (!st.inCar) return;
  st.seat = (st.seat + 1) % 7;
  st.yaw = 0;
  st.pitch = 0.05;
  ui();
});
const bMode = btn(topBar, 'Siang/malam', () => {
  st.mode = (st.mode + 1) % 3;
  ui();
});

Object.entries(doors).forEach(([n, d]) => {
  if (!d.win) return;
  const k = n.slice(6).replace('kanan ', 'Kanan ').replace('kiri ', 'Kiri ');
  btn(wmenu, 'Kaca ' + k, (b) => { d.wd = !d.wd; b.classList.toggle('on', d.wd); });
});

const hBtns = Object.values(doors).map((d) => {
  const b = document.createElement('button');
  b.className = 'h';
  b.textContent = d.label;
  b.onclick = () => { audio.init(); d.open = !d.open; };
  document.body.appendChild(b);
  return { b, d };
});

document.querySelectorAll('#gas button').forEach((b) => {
  const k = b.dataset.k;
  b.onpointerdown = (e) => {
    e.preventDefault();
    audio.init();
    b.setPointerCapture(e.pointerId);
    keys[k] = 1;
    b.classList.add('on');
  };
  b.onpointerup = b.onpointercancel = () => {
    keys[k] = 0;
    b.classList.remove('on');
  };
});

const stick = $('#stick'), knobEl = $('#knob');
let stId = null, sx = 0, sy = 0;
stick.onpointerdown = (e) => {
  e.preventDefault();
  stick.setPointerCapture(e.pointerId);
  stId = e.pointerId;
  mvS(e);
};
stick.onpointermove = (e) => { if (e.pointerId === stId) mvS(e); };
stick.onpointerup = stick.onpointercancel = (e) => {
  if (e.pointerId === stId) { stId = null; sx = sy = 0; knobEl.style.transform = ''; }
};
function mvS(e) {
  const r = stick.getBoundingClientRect(), R2 = r.width / 2;
  let dx = e.clientX - r.left - R2, dy = e.clientY - r.top - R2, d = Math.hypot(dx, dy), m = R2 - 27;
  if (d > m) { dx *= m / d; dy *= m / d; }
  sx = dx / m;
  sy = dy / m;
  knobEl.style.transform = `translate(${dx}px,${dy}px)`;
}

function ui() {
  bCam.hidden = !st.inCar;
  bSeat.hidden = !st.inCar;
  bMenu.hidden = !st.inCar;
  bDoorMenu.hidden = !st.inCar;
  if (!st.inCar) {
    menu.hidden = true;
    wmenu.hidden = true;
    bMenu.classList.remove('on');
    bDoorMenu.classList.remove('on');
  }
  const drv = st.inCar && st.seat == 0;
  $('#move').hidden = !drv;
  $('#gas').hidden = !drv;
  gearBar.hidden = !drv;
  bot.hidden = !drv;
  bEng.classList.toggle('on', st.engine);
  bAC.classList.toggle('on', st.ac);
  bHB.classList.toggle('on', st.hb);
  gBtns.forEach((b, i) => b.classList.toggle('on', [1, 0, -1][i] == st.gear));
  bSL.classList.toggle('on', st.sein == -1);
  bSR.classList.toggle('on', st.sein == 1);
  bHaz.classList.toggle('on', st.haz);
  stick.hidden = st.inCar;
  bMode.textContent = ['Otomatis', 'Siang', 'Malam'][st.mode];
  bRide.textContent = st.inCar ? 'Turun' : 'Naik';
}
ui();

const sky = new T.Color(), dayC = new T.Color(0x9fd0f0), nightC = new T.Color(0x09111e);
function tod() {
  const d = new Date(), h = st.mode == 1 ? 12 : st.mode == 2 ? 0 : d.getHours() + d.getMinutes() / 60;
  const f = Math.max(0, Math.min(1, Math.sin(((h - 6) / 12) * Math.PI) * 1.4 + 0.3));
  sky.copy(nightC).lerp(dayC, f);
  S.background.copy(sky);
  S.fog.color.copy(sky);
  sun.intensity = 0.08 + f * 0.92;
  world.hemi.intensity = 0.14 + f * 0.86;
  world.poolMat.opacity = (1 - f) * 0.85;
}

let lt = performance.now();
function clear(x, z, r) {
  const i = Math.floor(x / 16) + 128, j = Math.floor(z / 16) + 128;
  for (let a = i - 1; a <= i + 1; a++)
    for (let b = j - 1; b <= j + 1; b++)
      for (const c of world.cgrid.get(a * 4096 + b) || [])
        if (x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1) return false;
  return true;
}

function hitVeh(x, z, fx, fz) {
  const rx = -fz, rz = fx;
  for (const v of world.obs) {
    const dx = x - v.x, dz = z - v.z;
    if (dx * dx + dz * dz > 49) continue;
    for (const s of [-1.45, 0, 1.45]) {
      const cx = x + fx * s, cz = z + fz * s;
      for (const o of v.c) {
        const qx = v.x + v.fx * o, qz = v.z + v.fz * o;
        if (Math.hypot(cx - qx, cz - qz) < 1.65) return true;
      }
    }
    if (Math.abs(dx * rx + dz * rz) < 1.85 && Math.abs(dx * fx + dz * fz) < 4.5) return true;
  }
  return false;
}

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lt) / 1000);
  lt = now;
  st.t += dt;
  tod();

  const blink = Math.floor(st.t * 2.2) % 2 == 0;
  const aud = audio.update(dt, st.spd, blink);

  for (const d of Object.values(doors)) {
    const t = d.open ? d.max : 0;
    d.g.rotation[d.axis] += (t - d.g.rotation[d.axis]) * Math.min(1, dt * 8);
    if (d.win) {
      const wt = d.wd ? -0.62 : 0;
      d.win.position.y += Math.sign(wt - d.win.position.y) * Math.min(Math.abs(wt - d.win.position.y), dt * 0.182);
    }
  }

  head.forEach((m) => glow(m, st.head));
  tail.forEach((m) => glow(m, st.head || keys.s || keys.arrowdown));
  sl.forEach((m) => glow(m, blink && (st.haz || st.sein < 0)));
  sr.forEach((m) => glow(m, blink && (st.haz || st.sein > 0)));
  spot.intensity = st.head ? 1.8 : 0;
  const rev = st.engine && st.gear < 0;
  rvm.forEach((m) => glow(m, rev));
  spotR.intensity = rev ? 1.1 : 0;

  wipers.forEach((w) => {
    const tgt = st.wiper ? 1.45 - Math.abs(Math.sin(st.t * 3.5)) * 1.3 : 1.45;
    w.rotation.z += (tgt - w.rotation.z) * Math.min(1, dt * 14);
  });

  const drv = st.inCar && st.seat == 0;
  if (drv) {
    const a = (keys.a || keys.arrowleft ? 1 : 0) - (keys.d || keys.arrowright ? 1 : 0);
    if (a) st.steer = Math.max(-0.55, Math.min(0.55, st.steer + a * dt * 1.6));
    else if (!swOn) st.steer *= Math.max(0, 1 - dt * 5);
  } else st.steer *= Math.max(0, 1 - dt * 5);

  const gas = drv && st.engine && st.gear != 0 && (keys.w || keys.arrowup) ? 1 : 0;
  const brk = drv && (keys.s || keys.arrowdown) ? 1 : 0;
  const sp0 = st.spd;
  st.spd += gas * st.gear * 9 * dt;
  const b = (brk ? 22 : 0) + (st.hb ? 26 : 0) + (!st.engine || !st.gear ? 0.8 : 0.4);
  st.spd -= Math.sign(st.spd) * Math.min(Math.abs(st.spd), b * dt);
  st.spd = Math.max(-10, Math.min(28, st.spd));
  const ay = (st.spd - sp0) / dt;

  if (Math.abs(st.spd) > 0.01) {
    const ny = car.rotation.y + ((st.spd * Math.tan(st.steer)) / 2.7) * dt;
    const fx = -Math.sin(ny), fz = -Math.cos(ny);
    const nx = car.position.x + fx * st.spd * dt, nz = car.position.z + fz * st.spd * dt;
    const ok = [[1.05, -2.2], [-1.05, -2.2], [1.05, 2.2], [-1.05, 2.2], [1.05, 0], [-1.05, 0]].every(([cx, cz]) =>
      clear(nx - fz * cx - fx * cz, nz + fx * cx - fz * cz, 0.25)
    );
    if (ok && !hitVeh(nx, nz, fx, fz)) {
      car.position.x = nx;
      car.position.z = nz;
      car.rotation.y = ny;
      st.trip += (Math.abs(st.spd) * dt) / 1000;
    } else st.spd = 0;
  }

    // tinggi tanah di bawah tiap roda
  const h = wheels.map((w) => {
    const p = w.g.getWorldPosition(V());
    return world.gh(p.x, p.z);
  });
  let gy = 0, gp = 0, gr = 0;
  wheels.forEach((w, i) => {
    gy += h[i] / 4;
    gp += ((w.front ? 1 : -1) * h[i]) / (2 * 2.9);    // depan vs belakang
    gr += (Math.sign(w.g.position.x) * h[i]) / (2 * 1.9); // kanan vs kiri
  });

  const lim = (x, m) => Math.max(-m, Math.min(m, x));
  const dive = Math.abs(ay) < 1 ? 0 : lim(ay * 0.004, 0.06); // rem: hidung turun
  const lat = (st.spd * st.spd * Math.tan(st.steer)) / 2.7;
  const lean = -lim(lat * 0.008, 0.06); // miring ke luar tikungan

  // pegas + peredam, jadi ada ayunan balik
  st.vy += ((gy - st.y) * 90 - st.vy * 10) * dt;
  st.y += st.vy * dt;
  st.pv += ((gp + dive - st.pitchB) * 70 - st.pv * 7) * dt;
  st.pitchB += st.pv * dt;
  st.rv += ((gr + lean - st.roll) * 70 - st.rv * 9) * dt;
  st.roll += st.rv * dt;

  car.position.y = st.y;
  bodyG.rotation.x = st.pitchB;
  bodyG.rotation.z = st.roll;

  wheels.forEach((w, i) => {
    if (w.front) w.g.rotation.y = st.steer;
    w.r.rotation.x -= (st.spd * dt) / 0.38;
    w.g.position.y = Math.max(0.22, Math.min(0.56, 0.39 + h[i] - st.y));
  });
  sprs.forEach((q, i) => {
    q.b.y = wheels[i].g.position.y - 0.05;
    q.g.position.copy(q.b);
    q.g.scale.y = q.t.y + q.b.x * st.roll - q.b.z * st.pitchB - q.b.y; // per ikut bodi
  });
    wheel.rotation.z = st.steer * 16;
  hand.forEach((q) => {
    const a = st.steer * 16;
    q.h.position.set(q.s * 0.18 * Math.cos(a) - 0.02 * Math.sin(a), q.s * 0.18 * Math.sin(a) + 0.02 * Math.cos(a), 0.02);
    q.h.rotation.z = a;
    q.h.updateMatrixWorld(true);
    const p = bodyG.worldToLocal(q.h.getWorldPosition(V()));
    const sh = V(0.45 + q.s * 0.2, 1.15, 0.1);
    const len = Math.min(0.65, sh.distanceTo(p));
    q.arm.position.copy(sh).add(p).multiplyScalar(0.5);
    q.arm.lookAt(bodyG.localToWorld(p.clone()));
    q.arm.scale.z = len;
  });
  knob.position.z = -0.28 + (st.gear > 0 ? -0.1 : st.gear < 0 ? 0.1 : 0);
  hbG.rotation.x += ((st.hb ? -0.55 : 0) - hbG.rotation.x) * Math.min(1, dt * 12);
  stK.rotation.z += ((st.sein < 0 ? 0.32 : st.sein > 0 ? -0.32 : 0) - stK.rotation.z) * Math.min(1, dt * 16);
  wpK.rotation.z += ((st.wiper ? -0.3 : 0) - wpK.rotation.z) * Math.min(1, dt * 16);

  fig.visible = st.inCar;
  if (st.inCar) {
    const [sx2, sz] = seats[st.seat];
    fig.position.set(sx2 - 0.45, 0, sz - 0.12);
    figHead.visible = st.third;
    hand.forEach((q) => (q.h.visible = q.arm.visible = st.seat == 0));
    rest.forEach((m) => (m.visible = st.seat != 0));
  }
  body.visible = !st.inCar;

  if (!st.inCar) {
    const fw = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - sy;
    const rt = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + sx;
    if (fw || rt) {
      const nx = st.px - (Math.sin(st.yaw) * fw - Math.cos(st.yaw) * rt) * 3.5 * dt;
      const nz = st.pz - (Math.cos(st.yaw) * fw + Math.sin(st.yaw) * rt) * 3.5 * dt;
      if (clear(nx, nz, 0.4)) { st.px = nx; st.pz = nz; }
      st.pyaw = Math.atan2(-Math.sin(st.yaw) * fw + Math.cos(st.yaw) * rt, -Math.cos(st.yaw) * fw - Math.sin(st.yaw) * rt);
    }
    body.position.set(st.px, world.gh(st.px, st.pz), st.pz);
    body.rotation.y = st.pyaw;
    cam.position.set(st.px + Math.sin(st.yaw) * 3.5, body.position.y + 1.8 + st.pitch * 2, st.pz + Math.cos(st.yaw) * 3.5);
    cam.lookAt(st.px, body.position.y + 1.3, st.pz);
    const ok2 = seats.some((s) => doors[s[2]].open && body.position.distanceTo(car.localToWorld(V(Math.sign(s[0] || 1) * 1.4, 0, s[1]))) < 2.6);
    bRide.disabled = !ok2;
    msg.textContent = ok2 ? 'Tekan Naik' : 'Dekati pintu yang terbuka';
  } else {
    bRide.disabled = false;
    msg.textContent = '';
    const [sx2, sz] = seats[st.seat];
    if (st.third) {
      const y = car.rotation.y + st.yaw;
      cam.position.set(car.position.x + Math.sin(y) * 6, car.position.y + 2 + st.pitch * 3, car.position.z + Math.cos(y) * 6);
      cam.lookAt(car.position.x, car.position.y + 1.1, car.position.z);
    } else {
      cam.position.copy(bodyG.localToWorld(V(sx2, 1.44, sz + 0.12)));
      cam.quaternion.copy(bodyG.getWorldQuaternion(new T.Quaternion())).multiply(new T.Quaternion().setFromEuler(new T.Euler(st.pitch, st.yaw, 0, 'YXZ')));
    }
  }

  hBtns.forEach(({ b, d }) => {
    const p = d.g.localToWorld(d.p.clone()), dist = p.distanceTo(cam.position);
    p.project(cam);
    b.hidden = dist > 3 || p.z > 1;
    if (!b.hidden) {
      b.style.left = ((p.x + 1) * innerWidth) / 2 + 'px';
      b.style.top = ((-p.y + 1) * innerHeight) / 2 + 'px';
    }
  });

  drawCluster(blink, aud.rpm, aud.thr, Math.abs(st.spd), st.spd, st.trip);
  tex.needsUpdate = true;

  mirrors.forEach((m) => (m.m.visible = false));
  if (st.inCar && !st.third) {
    car.updateMatrixWorld();
    mirrors.forEach((m) => {
      m.place(m.c);
      R.setRenderTarget(m.rt);
      R.render(S, m.c);
    });
    R.setRenderTarget(null);
  }
  mirrors.forEach((m) => (m.m.visible = true));
  R.render(S, cam);
}
requestAnimationFrame(loop);
