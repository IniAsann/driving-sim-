import { SK, SO, DO, DC, EA, EB, EC, ES, EI, ER, WSX } from './sounds.js';

export function createAudioSystem(st, doors, cam, car, keys) {
  let AC = null, sTick = null, sTock = null, lastB = false, bus = null, fl = null, eng = null;
  let rpm = 850, thr = 0, sStart = null, sIdle = null, sRev = null, sAccC = null;
  let sFanA = null, sFanB = null, sDoorO = null, sDoorC = null, sWin = null;
  let acPrev = 0, acPh = 2, acT = 5, slowPrev = true, psein = 0, phaz = false, NB = null;

  const b64buf = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)).buffer;

  function init() {
    try {
      if (!AC) {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        AC.decodeAudioData(b64buf(SK)).then((b) => (sTick = b));
        AC.decodeAudioData(b64buf(SO)).then((b) => (sTock = b));
        AC.decodeAudioData(b64buf(ES)).then((b) => (sStart = b));
        AC.decodeAudioData(b64buf(EI)).then((b) => (sIdle = b));
        AC.decodeAudioData(b64buf(ER)).then((b) => (sRev = b));
        AC.decodeAudioData(b64buf(EC)).then((b) => (sAccC = b));
        AC.decodeAudioData(b64buf(EA)).then((b) => (sFanA = b));
        AC.decodeAudioData(b64buf(EB)).then((b) => (sFanB = b));
        AC.decodeAudioData(b64buf(DO)).then((b) => (sDoorO = b));
        AC.decodeAudioData(b64buf(DC)).then((b) => (sDoorC = b));
        AC.decodeAudioData(b64buf(WSX)).then((b) => (sWin = b));
        bus = AC.createGain();
        fl = AC.createBiquadFilter();
        fl.type = 'lowpass';
        fl.frequency.value = 9000;
        bus.connect(fl);
        const cp = AC.createDynamicsCompressor();
        cp.threshold.value = -22;
        cp.ratio.value = 8;
        cp.knee.value = 10;
        fl.connect(cp);
        cp.connect(AC.destination);
      }
      if (AC.state === 'suspended') AC.resume();
    } catch (e) {}
  }

  function voices(L, buf, rate, dt) {
    const F = Math.min(1.2, buf.duration / 3), D = buf.duration - 0.05;
    L.v = L.v || [];
    for (const v of L.v) v.pos += rate * dt;
    const last = L.v[L.v.length - 1];
    if (!last || last.pos > D - F - 0.1) {
      const off = Math.random() * Math.max(0, buf.duration - 2 * F - 0.3);
      const o = AC.createBufferSource(), g = AC.createGain();
      o.buffer = buf;
      o.playbackRate.value = rate;
      g.gain.value = 0;
      o.connect(g);
      g.connect(L.g);
      o.start(0, off);
      L.v.push({ o, g, pos: off, off });
    }
    for (const v of L.v) {
      v.g.gain.value = Math.sin(Math.max(0, Math.min(1, (v.pos - v.off) / F, (D - v.pos) / F)) * Math.PI / 2);
      v.o.playbackRate.value = rate;
    }
    L.v = L.v.filter((v) => {
      if (v.pos >= D) { try { v.o.stop(); } catch (_) {} return false; }
      return true;
    });
  }

  function stopVoices(L) {
    for (const v of L.v || []) { try { v.o.stop(AC.currentTime + 0.4); } catch (_) {} }
    L.v = [];
  }

  const FC = 1788.8, FE = 1652.2;

  function noiseBuf() {
    const n = AC.sampleRate | 0, b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    return b;
  }

  function burst(dest, t, dur, type, f, q, vol, att = 0.002) {
    if (!NB) NB = noiseBuf();
    const s = AC.createBufferSource(), fl2 = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = NB;
    fl2.type = type;
    fl2.frequency.value = f;
    fl2.Q.value = q;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl2);
    fl2.connect(g);
    g.connect(dest);
    s.start(t, Math.random() * 0.4, dur + 0.02);
  }

  function thump(dest, t, f0, dur, vol) {
    const o = AC.createOscillator(), g = AC.createGain();
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.5, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function sfxDoor(open, name) {
    if (!AC || !bus) return;
    const t = AC.currentTime + 0.01, hood = name === 'Kap mesin', tr = name === 'Bagasi';
    const smp = open ? sDoorO : sDoorC;
    if (smp) {
      const o = AC.createBufferSource(), g = AC.createGain();
      o.buffer = smp;
      o.playbackRate.value = hood || tr ? 0.85 : 1;
      g.gain.value = open ? 0.8 : (st.inCar && !st.third ? 2 : 1) * 0.9;
      o.connect(g);
      g.connect(bus);
      o.start();
      return;
    }
    if (open) {
      burst(bus, t, 0.035, 'bandpass', 2400, 2.2, 0.5);
      burst(bus, t + 0.05, 0.22, 'bandpass', hood || tr ? 900 : 520, 1.1, 0.16, 0.04);
      if (tr || hood) burst(bus, t + 0.1, 0.7, 'highpass', 3200, 0.7, 0.07, 0.1);
    } else {
      thump(bus, t, hood || tr ? 70 : 95, 0.17, 0.95);
      burst(bus, t, 0.14, 'lowpass', 600, 0.7, 0.6);
      burst(bus, t + 0.045, 0.03, 'bandpass', 2600, 2.5, 0.45);
    }
  }

  function sfxWin(d, down) {
    if (!AC || !bus || !sWin) return;
    const t = AC.currentTime + 0.01, rem = Math.abs((down ? -0.62 : 0) - (d.win ? d.win.position.y : 0)), dur = Math.max(0.9, rem / 0.182);
    if (d.wsn) {
      for (const n of d.wsn) {
        try {
          n.g.gain.cancelScheduledValues(t);
          n.g.gain.setValueAtTime(n.g.gain.value, t);
          n.g.gain.linearRampToValueAtTime(0, t + 0.06);
          n.o.stop(t + 0.1);
        } catch (_) {}
      }
    }
    const V2 = (st.inCar && !st.third ? 2.2 : 0.9) * 0.5, S = 0.5, E = 0.45, mid = Math.max(0.05, dur - S - E), ns = [];
    const play = (when, off, len, fi, fo) => {
      const o = AC.createBufferSource(), g = AC.createGain();
      o.buffer = sWin;
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(V2, when + fi);
      g.gain.setValueAtTime(V2, when + len - fo);
      g.gain.linearRampToValueAtTime(0, when + len);
      o.connect(g);
      g.connect(bus);
      o.start(when, off, len);
      ns.push({ o, g });
    };
    play(t, 0, S + 0.04, 0.004, 0.04);
    play(t + S, S, mid + 0.04, 0.04, 0.04);
    play(t + dur - E, 3.25, E, 0.04, 0.05);
    d.wsn = ns;
  }

  function cabinSfx(f) {
    if (!AC || !st.inCar || st.third) return;
    const g = AC.createGain();
    g.gain.value = [0.7, 0.65, 0.4, 0.4, 0.4, 0.22, 0.22][st.seat];
    g.connect(AC.destination);
    f(g, AC.currentTime + 0.005);
  }
  function sfxStalk() { cabinSfx((g, t) => { burst(g, t, 0.02, 'bandpass', 1600, 3, 0.55); thump(g, t, 260, 0.06, 0.3); burst(g, t + 0.05, 0.015, 'bandpass', 2200, 3, 0.25); }); }
  function sfxHaz() { cabinSfx((g, t) => { burst(g, t, 0.025, 'bandpass', 1900, 2.5, 0.6); thump(g, t, 320, 0.05, 0.35); }); }
  function snd(buf, v) { if (!AC || !buf || v <= 0) return; const o = AC.createBufferSource(), g = AC.createGain(); o.buffer = buf; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); }

  function update(dt, speed, blink) {
    const sg = st.haz || st.sein !== 0, bo = sg && blink;
    if (sg && bo !== lastB) snd(bo ? sTick : sTock, st.inCar && !st.third ? [0.7, 0.65, 0.4, 0.4, 0.4, 0.22, 0.22][st.seat] : 0);
    lastB = sg ? bo : false;

    if (!AC || !bus) return { rpm, thr };
    const now = AC.currentTime;
    if (st.sein !== psein) { sfxStalk(); psein = st.sein; }
    if (st.haz !== phaz) { sfxHaz(); phaz = st.haz; }

    for (const [n, d] of Object.entries(doors)) {
      if (d.po === undefined) { d.po = d.open; d.pw = !!d.wd; }
      if (d.open !== d.po) { d.po = d.open; if (d.open) { sfxDoor(true, n); d.closing = false; } else d.closing = true; }
      if (d.closing && Math.abs(d.g.rotation[d.axis]) < 0.07) { d.closing = false; sfxDoor(false, n); }
      if (d.win && !!d.wd !== d.pw) { d.pw = !!d.wd; sfxWin(d, d.pw); }
    }

    if (st.engine && !eng && sStart && sIdle && sRev && sAccC && sFanA && sFanB) {
      const lay = (dest) => { const g = AC.createGain(); g.gain.value = 0; g.connect(dest); return { g, v: [] }; };
      const a = AC.createBufferSource(), ag = AC.createGain();
      a.buffer = sStart; a.connect(ag); ag.connect(bus); a.start(); ag.gain.value = 0.3;
      const idf = AC.createBiquadFilter(); idf.type = 'lowpass'; idf.frequency.value = 9000; idf.connect(bus);
      const af = AC.createBiquadFilter(); af.type = 'lowpass'; af.frequency.value = 1700; af.connect(bus);
      eng = { a: { o: a, g: ag }, i: lay(idf), c: lay(af), r: lay(af), idf, af, t0: now };
      rpm = 850;
      const ii = AC.createBufferSource(); ii.buffer = sIdle; ii.loop = true; ii.connect(eng.i.g); ii.start(now + 1.0); eng.ii = ii;
      const fb = AC.createGain(); fb.gain.value = 0;
      const ffl = AC.createBiquadFilter(); ffl.type = 'lowpass'; ffl.frequency.value = 9000; fb.connect(ffl); ffl.connect(bus); eng.ffl = ffl;
      const mkf = (b) => { const o = AC.createBufferSource(), g = AC.createGain(); o.buffer = b; o.loop = true; g.gain.value = 0; o.connect(g); g.connect(fb); o.start(); return { o, g }; };
      eng.fa = mkf(sFanA); eng.fb = mkf(sFanB); eng.fbus = fb; acPrev = 0; acPh = 2; acT = 4.5 + Math.random() * 2; slowPrev = true;
    }

    if (!st.engine && eng) {
      const e = eng; eng = null;
      for (const k of [e.a, e.i, e.c, e.r]) { k.g.gain.cancelScheduledValues(now); k.g.gain.setTargetAtTime(0, now, 0.08); }
      try { e.a.o.stop(now + 0.6); e.ii.stop(now + 0.6); e.fa.o.stop(now + 0.6); e.fb.o.stop(now + 0.6); } catch (_) {}
      [e.i, e.c, e.r].forEach(stopVoices);
    }

    const cab = st.inCar && !st.third;
    let open = 0;
    if (cab) for (const n of ['Pintu kanan depan', 'Pintu kiri depan']) {
      const d = doors[n]; open = Math.max(open, d.open ? 1 : 0, (-(d.win ? d.win.position.y : 0) / 0.62) * 0.9);
    }
    const dist = Math.hypot(cam.position.x - car.position.x, cam.position.z - car.position.z), m = cab ? open : 1;
    fl.frequency.setTargetAtTime(cab ? 9000 : 9000 / (1 + dist / 20), now, 0.1);
    bus.gain.setTargetAtTime(cab ? 0.25 + 0.2 * open : (0.6 * 6) / (6 + dist), now, 0.1);

    if (eng) {
      const gas = (keys.w || keys.arrowup) && st.seat === 0 ? 1 : 0, v = Math.abs(speed);
      let tgt, up, dn;
      if (st.gear) { tgt = gas ? 2400 + v * 45 : Math.max(850, 1000 + v * 45); up = 3400; dn = 1500; }
      else { tgt = 850 + gas * 3600; up = 6000; dn = 4000; }
      rpm += Math.max(-dn * dt, Math.min(up * dt, tgt - rpm));
      rpm = Math.min(4400, Math.max(850, rpm));
      thr += (gas - thr) * Math.min(1, dt * 6);

      const rn = Math.max(0, (rpm - 850) / 3550), sn = Math.min(1, Math.abs(speed) / 33);
      const boost = Math.max(Math.pow(rn, 2.4), Math.pow(sn, 2.8));
      const qc = 0.12 + 0.88 * boost, qe = 0.25 + 0.75 * boost, q = cab ? qc + (qe - qc) * open : qe;
      const wr = Math.min(1, Math.max(0, (rpm - 1000) / 700)), el = Math.max(0, Math.min(1, (now - eng.t0 - 1) / 0.9));
      const vol = (0.7 + 0.25 * thr) * el * q, sa = Math.sin((wr * Math.PI) / 2) * vol;
      const gi = Math.cos((wr * Math.PI) / 2) * vol, gc = sa * Math.cos((m * Math.PI) / 2), gr = sa * Math.sin((m * Math.PI) / 2);

      eng.i.g.gain.setTargetAtTime(gi * (1 + 0.08 * Math.sin(now * 1.9) + 0.05 * Math.sin(now * 4.3)), now, 0.05);
      eng.c.g.gain.setTargetAtTime(gc, now, 0.05);
      eng.r.g.gain.setTargetAtTime(gr, now, 0.05);
      eng.idf.frequency.setTargetAtTime(cab ? 650 + 3000 * open : 9000, now, 0.1);
      eng.af.frequency.setTargetAtTime(cab ? 900 + 1500 * open : 1700, now, 0.1);
      eng.ii.playbackRate.setTargetAtTime((rpm / 850) * (1 + 0.004 * Math.sin(now * 2.3) + 0.003 * Math.sin(now * 5.1)), now, 0.05);

      const slow = Math.abs(speed) < 5.55;
      if (slow && !slowPrev) { acPh = 2; acT = 4.5 + Math.random() * 2; }
      slowPrev = slow;
      acT -= dt;
      if (acT <= 0) { acPh = (acPh + 1) % 3; const R = [[7, 10], [5, 8], [4.5, 6.5]][acPh]; acT = R[0] + Math.random() * (R[1] - R[0]); }
      const want = st.ac ? [2, 1, 0][acPh] : 0;
      if (want !== acPrev) {
        for (const [F, lv] of [[eng.fa, 2], [eng.fb, 1]]) {
          const was = acPrev === lv, is = want === lv;
          if (was === is) continue;
          F.g.gain.cancelScheduledValues(now); F.o.playbackRate.cancelScheduledValues(now);
          if (is) {
            if (acPrev === 0) {
              F.o.playbackRate.setValueAtTime(0.5, now); F.o.playbackRate.linearRampToValueAtTime(1, now + 1.3);
              F.g.gain.setValueAtTime(0, now); F.g.gain.linearRampToValueAtTime(1, now + 1.3);
            } else {
              F.o.playbackRate.setValueAtTime(1, now); F.g.gain.setValueAtTime(F.g.gain.value, now); F.g.gain.linearRampToValueAtTime(1, now + 0.4);
            }
          } else {
            if (want === 0) {
              F.o.playbackRate.setValueAtTime(1, now); F.o.playbackRate.linearRampToValueAtTime(0.5, now + 1.2);
              F.g.gain.setValueAtTime(1, now); F.g.gain.linearRampToValueAtTime(0, now + 1.2);
            } else {
              F.g.gain.setValueAtTime(1, now); F.g.gain.linearRampToValueAtTime(0, now + 0.4);
            }
          }
        }
        acPrev = want;
      }
      eng.fbus.gain.setTargetAtTime((cab ? 0.3 + 0.7 * open : 1) * Math.max(0, Math.min(1, (6.4 - Math.abs(speed)) / 0.85)), now, 0.15);
      eng.ffl.frequency.setTargetAtTime(cab ? 600 + 3000 * open : 9000, now, 0.1);
      for (const [L, b, r, g] of [[eng.c, sAccC, rpm / FC, gc], [eng.r, sRev, rpm / FE, gr]])
        g > 0.004 ? voices(L, b, r, dt) : stopVoices(L);
    }

    return { rpm, thr };
  }

  return { init, update };
}
