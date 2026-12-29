'use strict';
const Motion = (() => {
  const { PI, sin, cos, sqrt, exp, hypot, atan2, acos, asin, min, max, abs, floor, round, ceil } = Math, TAU = PI * 2;
  const stride = v => STRIDE + .6 * (v - PACE);
  const SEAT = /ride|drive|passenger|pillion/, wrap = a => a - TAU * round(a / TAU), V3 = () => new Vector3(), QT = () => new Quaternion(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0);
  const follow = (s, to, w, dt, tv = 0) => { const d = s[0] - to + tv * dt, b = s[1] - tv + w * d, e = exp(-w * dt); s[0] = to + (d + b * dt) * e; s[1] = tv + (s[1] - tv - w * b * dt) * e; return s[0]; };
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
  const go2 = u => { u = cl(u); return u * u * (4.5 + u * (-6.75 + u * (5 - 1.75 * u))); };
  const step1 = u => sm(0, .32, u) * (1 - u) * (1 - .5 * sin(PI * u)) * 2.05, WAY = [[.2, .53], [.4, .92], [.6, .98], [.8, .68]];
  const H = V3(), D = V3(), K = V3(), N = V3(), T = V3(), W = V3(), O = V3(), qA = QT(), qB = QT(), qC = QT(), qD = QT(), eu = new Euler(0, 0, 0, 'YXZ'), M4 = new Matrix4();
  const basis = (q, x, y, z) => q.setFromRotationMatrix(M4.makeBasis(x, y, z)), turn = (q, y, x, z) => q.setFromEuler(eu.set(x, y, z, 'YXZ'));
  const local = (bone, parent, q) => bone.quaternion.copy(parent).conjugate().multiply(q);

  function make(body, opts = {}) {
    const B = body.bones, root = body.root;
    let hash = 7; for (const c of JSON.stringify(body.look || 0)) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619); const rnd = rng(hash), vary = (a, b) => a + (b - a) * rnd();
    const ME = { stride: vary(.95, 1.05), width: vary(.066, .09), toe: vary(.07, .16), sway: vary(.75, 1.3), arm: vary(.75, 1.25), lean: vary(-.015, .045), bob: vary(.85, 1.15), t: vary(0, 99) };
    const at = n => B[n].position, LEG = ['L', 'R'].map(n => { const t = at('shin' + n), s = at('foot' + n), l1 = hypot(t.y, t.z), l2 = hypot(s.y, s.z); return { hip: at('thigh' + n).clone(), l1, l2, off: t.x + s.x, d1: atan2(-t.z, -t.y), k0: atan2(t.z, -t.y) - atan2(s.z, -s.y) }; });
    const HIP = at('hips').y, TH = -at('thighL').y, TH0 = HIP - TH, AH = HIP - TH + at('shinL').y + at('footL').y, JY = AH + at('toeL').y, JZ = at('toeL').z, HEEL = -.06, TIP = JZ + .085, REACH = (LEG[0].l1 + LEG[0].l2) * .9975;
    const foot = [1, -1].map((s, i) => ({ i, s, n: s > 0 ? 'L' : 'R', on: true, u: 0, T: .5, D: .62, x: 0, y: 0, z: 0, yaw: 0, tp: 0, tr: 0, a: [0, 0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0, 0], sx: 1e9, sz: 0, p: [0, 0], up: 0, hump: 0, need: 0, grip: 1, ank: V3(), q: QT(), qt: QT(), ext: 0 }));
    const P = { x: [0, 0], y: [0, 0], z: [0, 0], yaw: [0, 0], v: [0, 0], m: [0, 0], act: [0, 0], dz: [0, 0], off: [0, 0], drop: [0, 0], side: [0, 0], list: [0, 0], give: [1, 0], pop: [0, 0], shift: [0, 0] }, c = { x: 0, y: 0, z: 0, yaw: 0, path: 0, offT: 0, fo: [0, 0], since: 9, m: 0, drop: 0, vr: 0, slow: 0, end: null, last: false, one: false, to: undefined, gaze: false, still: 0, bk: 0, ax: 0, az: 0 }, Z2 = () => [0, 0], G = { sit: Z2(), kneel: Z2(), sip: Z2(), pole: Z2(), cup: Z2(), yaw: Z2(), nod: Z2(), low: Z2(), bow: Z2(), twist: Z2() };
    let fresh = true, sw = -1, next = 0, go = false, rest = true, k = 1, t = 0, S = 1, f = 0, DU = .62, LEAD = .27, onPath = false, vp = 0;
    const pel = V3(), qH = QT(), qCh = QT(), qHd = QT();
    const ENDS = { x: 0, z: 0 }, phase = i => { const a = m.ph / TAU + (i ? 0 : .5); return a - floor(a); };

    function plant(q, g) {
      const b = q.b, sy = sin(b[3]), cy = cos(b[3]), h = g(b[0], b[2]); b[1] = h; q.sx = b[0]; q.sz = b[2];
      const z1 = g(b[0] + sy * .15 * k, b[2] + cy * .15 * k), x1 = g(b[0] + cy * .06 * k, b[2] - sy * .06 * k); b[4] = cl(-atan2(z1 - h, .15 * k), -.45, .45); b[5] = cl(atan2(x1 - h, .06 * k), -.3, .3);
      q.hump = 0; for (const [e, w] of WAY) q.hump = max(q.hump, (g(mix(q.a[0], b[0], e) + sy * .1 * k, mix(q.a[2], b[2], e) + cy * .1 * k) - mix(q.a[1], h, e)) / w);
    }
    const aimed = [0, 0, 0], toe = (yaw, o, s) => o + s * cl(wrap(yaw - o) * s, -.35, 1.3);
    function aim(q, tl, alone) {
      const r = reachFor(q, tl, alone); c.last = false; if (alone || !go || !c.end) return r;
      const d = c.to === undefined ? 0 : wrap(c.to - c.yaw), turned = d * q.s > 0 ? d : 0, yaw = c.yaw + turned, sp = hypot(c.vx, c.vz) || 1, ux = c.vx / sp, uz = c.vz / sp, hx = q.s * .1 * k, hz = (c.fo[q.i] - .018) * k, x = c.end.x + cos(c.yaw) * hx + sin(c.yaw) * hz, z = c.end.z - sin(c.yaw) * hx + cos(c.yaw) * hz;
      if ((aimed[0] - x) * ux + (aimed[1] - z) * uz < -.05 * k) return r; c.last = true; aimed[0] = x; aimed[1] = z; aimed[2] = toe(yaw + q.s * ME.toe, foot[1 - q.i].yaw, q.s); return (x - c.x) * ux + (z - c.z) * uz;
    }
    function reachFor(q, tl, alone) {
      const o = foot[1 - q.i], soon = go ? min(1.4, hypot(c.vx + c.ax * tl, c.vz + c.az * tl)) : 0, lead = (LEAD + .1 * cl(soon - P.v[0], 0, .6)) * sm(.04, .3, max(P.v[0], soon * .8)), sp = hypot(c.vx, c.vz) || 1; const more = go ? .4 * tl * tl * min(1, 1.6 / (hypot(c.ax, c.az) + .01)) : 0; let x = c.x + c.vx * tl + c.vx / sp * lead + c.ax * more, z = c.z + c.vz * tl + c.vz / sp * lead + c.az * more, yaw = (go || alone || c.to === undefined ? c.yaw + cl(c.yr * .12, -.3, .3) : c.to) + q.s * ME.toe;
      if (onPath) { const n = q.i ? .25 : .75, e = round((c.path + vp * tl + lead + .055 * k) / STRIDE - n) + n, ahead = min(e * STRIDE - .073 * k - c.path, ((o.x - c.x) * c.vx + (o.z - c.z) * c.vz) / vp + .66 * k, c.one ? vp * tl * (1 + .5 * cl(-c.slow, 0, 4) * tl) + LEAD : 9); aimed[0] = c.x + ahead * c.vx / vp; aimed[1] = c.z + ahead * c.vz / vp - q.s * .1; aimed[2] = atan2(c.vx, c.vz) + q.s * .07; return ahead; }
      const hx = q.s * mix(.1, ME.width, sm(.1, .5, P.v[0])) * k, hz = (c.fo[q.i] - .018) * k; x += cos(yaw) * hx + sin(yaw) * hz; z += -sin(yaw) * hx + cos(yaw) * hz;
      if (alone) { aimed[0] = x; aimed[1] = z; aimed[2] = yaw; return 0; }
      const dx = x - o.x, dz = z - o.z, side = q.s * (dx * cos(yaw) - dz * sin(yaw)), gap = mix(.15, -.12, sm(.15, .42, abs(dx * sin(yaw) + dz * cos(yaw)) / k)) * k; if (side < gap) { x += q.s * cos(yaw) * (gap - side); z -= q.s * sin(yaw) * (gap - side); }
      if (go) { const ux = c.vx / sp, uz = c.vz / sp, far = (x - o.x) * ux + (z - o.z) * uz - (.57 + .33 * cl(max(sp, soon) - PACE, -.3, 1)) * k; if (far > 0) { x -= far * ux; z -= far * uz; } }
      yaw = go ? o.yaw + cl(wrap(yaw - o.yaw), -1, 1) : toe(yaw, o.yaw, q.s); aimed[0] = x; aimed[1] = z; aimed[2] = yaw; return 0;
    }
    function ride(at) { const v = P.v[0], w = sm(.03, .45, v), dh = LEAD / k - .03, top = TH0 - .0075, low = AH + .012 + sqrt(REACH * REACH - dh * dh) + .006; return mix(TH0 - .016, (top + low) * .5 + (top - low) * .5 * ME.bob * cos(2 * at - 2 * TAU * .31), w); }
    function sink(q, x, y, z, tl, at) { const cy = cos(c.yaw), sy = sin(c.yaw), hx = LEG[q.i].hip.x * k, w = exp(-3.5 * tl), o = (c.offT + (P.off[0] - c.offT) * w) * (1 - G.sit[0]) * k, d = max(0, hypot(x - c.x - c.vx * tl - (P.x[0] - c.x) * w - sy * o - cy * hx, z - c.z - c.vz * tl - (P.z[0] - c.z) * w - cy * o + sy * hx) / k - .012); return max(0, ride(at) - (y - P.y[0] - P.m[0] * P.v[0] * tl) / k - AH - .025 - sqrt(max(.2, REACH * REACH - d * d))); }
    const off = q => { aim(q, .15); return hypot(aimed[0] - q.x, aimed[1] - q.z) / (.075 * k) + abs(wrap(aimed[2] - q.yaw)) / .38; };
    function lift(q, g) {
      sw = q.i; next = 1 - sw; rest = false; q.on = false; q.u = 0; q.D = phase(q.i); q.T = go ? cl((1 - q.D) / max(f, .1), .36, .72) : .46; Object.assign(q.a, [q.x, q.y, q.z, q.yaw, q.tp, q.tr]); aim(q, q.T); q.b[0] = aimed[0]; q.b[2] = aimed[1]; q.b[3] = q.yaw + wrap(aimed[2] - q.yaw); plant(q, g);
    }
    function sim(dt, s, x, y, z, yaw, path) {
      const g = s.ground, o = foot, p0 = m.ph, vx0 = c.vx || 0, vz0 = c.vz || 0, er = 1 - exp(-9 * dt); c.vx = (x - c.x) / dt; c.vz = (z - c.z) / dt; c.ax += ((c.vx - vx0) / dt - c.ax) * er; c.az += ((c.vz - vz0) / dt - c.az) * er; vp = path === undefined ? 0 : (path - c.path) / dt; const dy = wrap(yaw - c.yaw); c.yr = dy / dt; c.yaw += dy; c.x = x; c.y = y; c.z = z; c.path = path || 0; t += dt; c.since += dt;
      const vr = hypot(c.vx, c.vz); c.slow += ((c.vr > .05 ? (c.vr - vr) / (c.vr * dt) : 0) - c.slow) * (1 - exp(-18 * dt)); c.vr = vr; c.to = s.to; c.end = s.stop || (vr > .05 && c.slow > 1.5 ? (ENDS.x = x + c.vx / c.slow, ENDS.z = z + c.vz / c.slow, ENDS) : null); follow(P.x, x, 4.5, dt, c.vx); follow(P.z, z, 4.5, dt, c.vz); follow(P.yaw, c.yaw, 7, dt); const bx = P.x[1], bz = P.z[1], v = hypot(bx, bz), sy = sin(P.yaw[0]), cy = cos(P.yaw[0]); follow(P.v, v, 5, dt);
      go = vr > (go ? .06 : .1); onPath = go && vp > .5 * vr; posture(s); follow(P.off, c.offT, 3.5, dt);
      const fw = v > .01 ? (bx * sy + bz * cy) / v : 1, sd = v > .01 ? (bx * cy - bz * sy) / v : 0; c.fw = fw; S = onPath ? STRIDE : ME.stride / hypot(fw / (fw > 0 ? stride(v) : .5 + .25 * v), sd / (.36 + .15 * v)); f = cl(v / S, 0, 1.6); DU = cl(1 - .95 * f + .56 * f * f, .58, .68); LEAD = (.4 - .05 * sm(.7, 1.4, v)) * DU * S;
      const A = o[0], Z = o[1], apart = ((A.b[0] - Z.b[0]) * bx + (A.b[2] - Z.b[2]) * bz) / max(v, .01); if (abs(apart) > .2 * k && v > .1) c.m = cl((A.b[1] - Z.b[1]) / apart, -.6, .6); follow(P.m, c.m, 4, dt); follow(P.y, y, 7, dt, P.m[0] * v);
      let busy = 0;
      if (sw < 0) {
        if (go) {
          if (rest) { rest = false; c.first = true; next = pick(); m.ph = TAU * (DU - .03 + (next ? 0 : .5)); }
          m.ph += TAU * max(f, c.first ? .5 : 0) * dt; const q = o[next], ph = phase(next); let ready = ph >= DU && ph < .98;
          if (onPath && !c.first) { aim(q, (1 - DU) / max(f, .1)); const e = aimed[0]; ready = path >= printAt(q) - (1 - DU) * S; }
          if (c.end && !c.first) { aim(q, .45); if (c.last) ready = c.since > .1 && hypot(aimed[0] - q.x, aimed[1] - q.z) > .05 * k; }
          const back = -((q.x - P.x[0]) * bx + (q.z - P.z[0]) * bz) / max(v, .01); if (ready && c.since > .05 || back > max(.45, .45 * S) * k && c.since > .02) { c.one = c.first && onPath; c.first = false; lift(q, g); }
          else if (c.since > .05) { const far = q => hypot(q.x - P.x[0], q.z - P.z[0]) / k, j = far(o[0]) > far(o[1]) ? 0 : 1; if (far(o[j]) > .56) { c.first = false; m.ph = TAU * (DU + (j ? 0 : .5)); lift(o[j], g); } }
        } else {
          const e0 = off(o[0]), e1 = off(o[1]), j = e1 > e0 ? 1 : 0, e = max(e0, e1), other = off(o[next]), about = c.to === undefined ? 0 : wrap(c.to - (o[0].yaw + o[1].yaw) * .5), lead = abs(about) > .45 ? about > 0 ? 0 : 1 : -1;
          if (e > (c.since < .9 ? lead < 0 ? .8 : .45 : 1)) { busy = 1; const q = lead >= 0 && (lead ? e1 : e0) > .8 ? lead : other > .45 && c.since < .9 ? next : j; if (phase(q.i ?? q) > .75 || phase(q) < .45) { if (P.act[0] < .1 || c.since > .35) m.ph = TAU * (.55 + (q ? 0 : .5)); } else m.ph += TAU * .85 * dt; if (phase(q) >= .62 && phase(q) < .75 && c.since > .06) lift(o[q], g); } else rest = c.since > .25;
        }
      } else {
        const q = o[sw]; busy = go ? 0 : 1; let T1 = go ? cl((1 - q.D) / max(f, .1), .36, .7) : .46; const tl = (1 - q.u) * T1, ahead = aim(q, tl);
        if (go && c.last) T1 = .5; else if (onPath) { const d = (ahead + .018 * k - LEAD) / vp; T1 = 1 - q.u > .03 ? cl(d / (1 - q.u), .36, .8) : T1; }
        if (go && v > .1 && 1 - q.u > .05) { const w = o[1 - sw], back = -((w.x - P.x[0]) * bx + (w.z - P.z[0]) * bz) / v, left = (max(.42, .38 * S) * k - back) / (max(v, vr) + .5 * tl * max(0, (c.ax * c.vx + c.az * c.vz) / max(vr, .1))); T1 = min(T1, max(.3, left / (1 - q.u))); }
        const e = 1 - exp(-dt * 15 * (1 - q.u) ** 2); q.b[0] += (aimed[0] - q.b[0]) * e; q.b[2] += (aimed[1] - q.b[2]) * e; q.b[3] += wrap(aimed[2] - q.b[3]) * e; if (hypot(q.b[0] - q.sx, q.b[2] - q.sz) > .02 * k) plant(q, g);
        q.u = min(1, q.u + dt / T1); m.ph = TAU * (floor(m.ph / TAU + (sw ? 0 : .5) - 1e-9) + q.D + q.u * (1 - q.D) - (sw ? 0 : .5));
        const u = q.u, w = go2(u), r = sm(.05, .9, u), a = q.a, b = q.b, up = w; q.x = mix(a[0], b[0], w); q.z = mix(a[2], b[2], w); q.yaw = mix(a[3], b[3], r); q.tp = mix(a[4], b[4], r); q.tr = mix(a[5], b[5], r);
        q.up = step1(u); q.y = mix(a[1], b[1], up) + q.up * (.05 + .012 * P.v[0]) * k + q.hump * sin(PI * u) ** 2;
        if (u >= 1) { c.one = false; q.on = true; q.up = 0; sw = -1; c.since = 0; if (m.onStep) m.onStep(q.n, q.x + sin(q.yaw) * .073 * k, q.z + cos(q.yaw) * .073 * k, q.yaw); }
      }
      if (sw >= 0) c.drop = sink(o[sw], o[sw].b[0], o[sw].b[1], o[sw].b[2], (1 - o[sw].u) * o[sw].T, 0); else if (!go) c.drop = max(sink(o[0], o[0].x, o[0].y, o[0].z, 0, m.ph), sink(o[1], o[1].x, o[1].y, o[1].z, 0, m.ph));
      { const e = m.ph - p0; if (e < -.02 || e > TAU * 1.9 * dt + .02) P.shift[0] = wrap(P.shift[0] - e); } follow(P.shift, 0, 7, dt); follow(P.drop, c.drop, 9, dt); follow(P.act, busy, 9, dt);
      { const w = sm(.03, .45, P.v[0]), r = (m.ph - p0) / dt, g = TAU / 14 * cl(r / TAU, 0, 1.6), e = (1 + g * g), h = m.ph + 2 * Math.atan(g); follow(P.side, -((.021 + .008 * (1 - cl(P.v[0]))) * w * ME.sway + .035 * P.act[0]) * e * cos(h - TAU * .29), 14, dt); follow(P.list, (.075 * w * ME.sway + .025 * P.act[0]) * e * cos(h - TAU * .16), 14, dt); }
      const vv = P.v[0], fwd = max(0, fw), big = sm(.1, .5, vv), push = mix(.4, .7 + .3 * vv, big * fwd), toes = mix(.04, .12 + .22 * vv, big * fwd);
      for (const q of o) {
        let to = 0; if (q.on) { const ph = phase(q.i); if (go || c.since < .3) { if (ph < .09 && q.i !== next) to = -toes * (1 - ph / .09) ** 2; const e = ph + .045 * f; if (go && e > .3 && ph < .8 && q.i === next) to = push * min(1.15, (e - .3) / (DU - .3)) ** 2.3; } } else { const u = min(1, q.u + .05 / q.T); to = push * (1 + .08 * sm(0, .1, u)) * (1 - sm(.06, .7, u)) - toes * sm(.55, .88, u); }
        follow(q.p, to, 42, dt);
      }
    }
    const printAt = q => { const n = q.i ? .25 : .75; return (round((c.path + vp * (1 - DU) / max(f, .1) + LEAD + .055 * k) / STRIDE - n) + n) * STRIDE - .055 * k - LEAD; };
    function pick() {
      if (onPath) { const d = n => { const e = (c.path + .2) / STRIDE - n; return (ceil(e) - e) * STRIDE; }; return d(.25) < d(.75) ? 1 : 0; }
      const wide = ((foot[0].x - foot[1].x) * c.vx + (foot[0].z - foot[1].z) * c.vz) / (hypot(c.vx, c.vz) || 1); if (abs(wide) > .25 * k) return wide > 0 ? 1 : 0; const side = wrap(atan2(c.vx, c.vz) - P.yaw[0]); if (abs(side) > .4 && abs(side) < 2.7) return side > 0 ? 0 : 1; const [A, Z] = foot, d = (A.x - Z.x) * c.vx + (A.z - Z.z) * c.vz; return abs(d) > .02 ? d > 0 ? 1 : 0 : hash & 1;
    }

    const RESTS = /sit|sip|warm|pour|toast|stow|take|stars/, KNEE = /kneel|lace/;
    function posture(s) {
      const down = RESTS.test(s.pose) && !go, knee = KNEE.test(s.pose) && !go, up = G.sit[0] < .06 && G.kneel[0] < (knee || down ? .06 : .55); if (up) c.bk = s.back || 0;
      if (go) { c.offT = c.fo[0] = c.fo[1] = 0; } else if (up || down && G.kneel[0] < .06 || knee && G.sit[0] < .06) { c.offT = down ? .4 - c.bk : 0; c.fo[0] = down ? .45 - c.bk : knee ? .36 : 0; c.fo[1] = down ? .37 - c.bk : knee ? -.42 : 0; }
      c.ready = sw < 0 && abs(foot[0].need) < .5 && off(foot[0]) < 1 && off(foot[1]) < 1 && (c.to === undefined || abs(wrap(c.to - c.yaw)) < .35);
    }
    function weights(dt, s) {
      const down = RESTS.test(s.pose) && !go, knee = KNEE.test(s.pose) && !go, seat = SEAT.test(s.pose);
      follow(G.sit, down && !seat && c.fo[0] > .4 - c.bk && c.fo[1] > .3 - c.bk && (c.ready && P.off[0] > .3 - c.bk || G.sit[0] > .3) ? 1 : 0, go ? 7 : 3.1, dt); const last = sw >= 0 && foot[sw].u > .12 && off(foot[1 - sw]) < 1; follow(G.kneel, knee && c.fo[1] < -.3 && (c.ready || last || G.kneel[0] > .1) ? 1 : 0, go ? 7 : 3.4, dt);
      const sipping = s.pose === 'sip' && s.hold === 'cup' && G.sit[0] > .8; c.sip = sipping ? (c.sip || 0) + dt : 0; follow(G.sip, sipping && c.sip % 4.6 > .5 && c.sip % 4.6 < 2.7 ? 1 : 0, 4.5, dt); if (s.snap) { G.cup[0] = s.hold === 'cup' ? 1 : 0; G.cup[1] = 0; } else follow(G.cup, s.hold === 'cup' ? 1 : 0, 6, dt); c.pour = s.pose === 'pour' && G.sit[0] > .8 ? (c.pour || 0) + dt : 0; follow(G.bow, { pour: .2, toast: .1, stow: .2, take: .14, stars: -.27, lace: .4 }[s.pose] || 0, 4.5, dt); follow(G.twist, { pour: -.3, stow: -.2, take: -.16 }[s.pose] || 0, 4.5, dt); follow(G.pole, s.hold === 'poles' ? 1 : 0, 6, dt); follow(G.low, s.pose === 'look' ? 1 : 0, 4, dt);
    }
    function gazeAt(dt, s, x, y, z, yaw) {
      let a = .22 * sin(t * .31 + ME.t) + .12 * sin(t * .83), b = .03 + .05 * sin(t * .47 + ME.t);
      if (s.look) { O.copy(s.look); if (SEAT.test(s.pose)) root.worldToLocal(O); else O.sub(root.position).multiplyScalar(1 / k); const dx = O.x - x, dz = O.z - z, l = hypot(dx, dz), w = wrap(atan2(dx, dz) - yaw), n = 1 - sm(1.7, 2.3, abs(w)); a = mix(a, cl(w, -1.15, 1.15), n); b = mix(b, cl(-atan2(O.y - y, l + .05), -.5, .55), n); }
      if (G.kneel[0] > .3 || SEAT.test(s.pose) && !s.look) { a *= .4; b = G.kneel[0] > .3 ? .5 : b; } follow(G.yaw, a, 4.5, dt); follow(G.nod, b, 4.5, dt);
    }

    const track = o => ({ off: [Z2(), Z2(), Z2()], last: V3(), vel: V3(), goal: V3(), ...o });
    const XYZ = ['x', 'y', 'z'];
    const V = (x, y, z) => new Vector3(x, y, z), TASK = {
      rest: { p: V(.125, .1, .33), f: V(-.1, -.36, .93), n: V(0, -.93, -.36), e: V(.8, -.5, -.5), c: .3 },
      cup: { p: V(.012, .215, .345), f: V(-.55, .12, .83), n: V(-.83, .1, -.55), e: V(.55, -.8, -.2), c: .8, grip: 1 },
      warm: { p: V(.13, .25, .46), f: V(.08, .8, .6), n: V(0, -.6, .8), e: V(.5, -.85, 0), c: .12 },
      lace: { p: V(.05, -.35, .47), f: V(-.45, -.8, .4), n: V(-.75, .1, -.65), e: V(.9, .25, -.35), c: .95 },
      pour: { p: V(.5, .085, .42), f: V(-.18, -.12, .97), n: V(-.98, -.05, -.18), e: V(.75, -.6, -.35), c: 1, grip: 1 },
      take: { p: V(.3, .055, .42), f: V(-.3, -.3, .9), n: V(-.93, -.05, -.36), e: V(.7, -.6, -.4), c: .8, grip: 1 },
      toast: { p: V(.17, .11, .4), f: V(-.12, -.06, .99), n: V(-.95, -.28, -.12), e: V(.6, -.8, -.2), c: 1, grip: 1 },
      stow: { p: V(.43, .03, .34), f: V(.02, -.42, .9), n: V(-.98, -.12, -.03), e: V(.8, -.5, -.3), c: 1, grip: 1 },
      kneel: { p: V(.075, -.04, .5), f: V(-.35, -.5, .79), n: V(-.75, -.5, -.4), e: V(.7, .1, -.7), c: .75 },
      look: { p: V(.11, 0, 0), f: V(-.93, .12, .34), n: V(-.05, -.98, .2), e: V(.9, -.45, .1), c: .05 },
      wave: { p: V(.36, .8, .15), f: V(.12, 1, .05), n: V(0, -.05, 1), e: V(.9, -.5, -.2), c: .02 },
      pole: { p: V(.25, 0, .2), f: V(-.08, -.22, .97), n: V(-1, 0, -.08), e: V(.35, -.6, -.9), c: 1, grip: 1 },
      strap: { p: V(.165, .3, .185), f: V(-.6, .74, .1), n: V(-.25, .1, -.97), e: V(.75, -.75, -.25), c: .7 },
      ride: { p: V(.055, .19, .36), f: V(-.3, -.12, .95), n: V(-.92, -.25, -.3), e: V(.35, -.9, -.45), c: 1, grip: 1 },
      drive: { p: V(.1, .2, .43), f: V(-.25, -.1, .96), n: V(-.93, -.2, -.25), e: V(.45, -.9, -.35), c: 1, grip: 1 },
      pillion: { p: V(.17, .17, .385), f: V(-.12, -.16, .98), n: V(-.97, -.1, -.15), e: V(.8, -.6, -.35), c: .55 },
      offer: { p: V(.5, .04, -.06), f: V(.82, -.48, -.2), n: V(-.1, -.35, .93), e: V(.2, -.8, -.6), c: .3 },
      grab: { p: V(0, 0, 0), f: V(-.12, -.3, .94), n: V(0, -.94, -.3), e: V(.75, -.4, -.5), c: .3 },
      passenger: { p: V(.07, .1, .27), f: V(-.7, -.2, .68), n: V(-.1, -.97, -.2), e: V(.75, -.6, -.4), c: .45 },
    };
    const straps = opts.poles ? false : !!(body.look && body.look.pack) && rnd() < .5, hands = foot.map(q => {
      const s = q.s, n = q.n, d0 = at('fore' + n).clone().setZ(0), l1 = at('fore' + n).length(), l2 = at('hand' + n).length(); d0.normalize(); const p0 = new Vector3(s * d0.y, -s * d0.x, 0), h0 = new Vector3().crossVectors(d0, p0).multiplyScalar(-s), hx = new Vector3(-d0.y, d0.x, 0);
      const inv = (a, b) => new Quaternion().setFromRotationMatrix(M4.makeBasis(a, b, new Vector3().crossVectors(a, b))).conjugate();
      return { ...{ s, n, l1, l2, i: q.i }, arm: inv(hx, d0), hand: inv(p0, d0), job: null, at: V3(), el: V3(), jo: [0, 1, 2].map(() => ({ rv: [Z2(), Z2(), Z2()], spin: V3(), was: QT(), q: QT() })), gp: track(), gu: track(), mode: -1, q: QT(), curl: Z2(), cl: Z2(), grip: at('grip' + n).clone(), tip: { on: false, x: 0, y: 0, z: 0, ax: 0, ay: 0, az: 0, u: 0, has: false }, got: V3(), up: new Vector3(0, 1, 0), pole: null, h0 };
    });
    const qSp = QT(), qNk = QT(), pCh = V3(), pHd = V3(), sh = V3(), wr = V3(), u1 = V3(), u2 = V3(), hh = V3(), qF = QT(), qU = QT(), qW = QT(), mouth = V3(), low = V3(), el = V3();
    const palm = (q, h, f, n) => { u1.copy(f).normalize(); u2.copy(n).addScaledVector(u1, -n.dot(u1)).normalize(); hh.crossVectors(u2, u1); return basis(q, u2, u1, hh).multiply(h.hand); };
    const side = (v, s) => low.set(v.x * s, v.y, v.z);
    const V1 = V3(), V2 = V3(), AXZ = new Vector3(0, 0, 1), RV = V3(), qT = QT(), qS = QT();
    const log = (q, o) => { const w = q.w < 0 ? -1 : 1, l = hypot(q.x, q.y, q.z), k = l < 1e-7 ? 2 : 2 * atan2(l, q.w * w) / l; return o.set(q.x * w * k, q.y * w * k, q.z * w * k); }, turned = (q, v) => { const l = v.length(); return l < 1e-7 ? q.identity() : q.setFromAxisAngle(N.copy(v).multiplyScalar(1 / l), l); };
    function glide(o, to, w, dt, fresh) {
      if (fresh) XYZ.forEach((n, i) => { o.off[i][0] = o.last[n] - to[n]; o.off[i][1] = cl(o.vel[n], -3, 3); }); XYZ.forEach((n, i) => { const v = to[n] + follow(o.off[i], 0, w, dt); o.vel[n] = (v - o.last[n]) / dt; o.last[n] = v; }); return o.last;
    }
    function ease(o, q, w, dt, swap, first) {
      if (first) { o.q.copy(q); o.spin.set(0, 0, 0); for (const e of o.rv) e[0] = e[1] = 0; }
      else if (swap) { log(qS.copy(o.q).multiply(qW.copy(q).conjugate()), RV); XYZ.forEach((n, i) => { o.rv[i][0] = RV[n]; o.rv[i][1] = cl(o.spin[n], -5, 5); }); }
      RV.set(follow(o.rv[0], 0, w, dt), follow(o.rv[1], 0, w, dt), follow(o.rv[2], 0, w, dt)); o.was.copy(o.q); o.q.copy(turned(qS, RV)).multiply(q); log(qS.copy(o.q).multiply(qW.copy(o.was).conjugate()), o.spin).multiplyScalar(1 / dt); q.copy(o.q);
    }
    function arms(dt, s, yaw, v, a) {
      const sy = sin(yaw), cy = cos(yaw), seat = SEAT.test(s.pose), out = p => { const x = p.x, z = p.z; p.x = x * cy + z * sy; p.z = -x * sy + z * cy; return p; }, carries = s.hold === 'poles' && !seat && G.sit[0] < .35 && G.kneel[0] < .3;
      c.still = go ? 0 : c.still + dt; c.gaze = s.pose === 'look' && !go && (c.gaze || c.ready || c.still > 1.1);
      O.copy(at('neck')).applyQuaternion(qCh).add(pCh); pHd.copy(at('head')).applyQuaternion(qNk).add(O);
      for (const h of hands) {
        const L = h.i === 0, A = B['arm' + h.n], F = B['fore' + h.n], Hn = B['hand' + h.n]; let job = 'swing';
        if (s.wave && L) job = 'wave'; else if (seat) job = s.climb !== undefined ? 'grab' : s.offer && !L ? 'offer' : s.pose; else if (G.kneel[0] > .35) job = s.pose === 'lace' ? 'lace' : 'kneel'; else if (G.sit[0] > .4) job = !L && /pour|toast|stow|take/.test(s.pose) ? s.pose : /pour|toast|stow|take|stars/.test(s.pose) && (s.hold !== 'cup' || L) ? 'rest' : s.pose === 'warm' ? 'warm' : s.hold === 'cup' && (!L || G.sip[0] < .15) ? 'cup' : 'rest'; else if (c.gaze && L) job = 'look'; else if (h.pole && carries) job = 'pole'; else if (straps && s.pose !== 'look' && sin(t * .13 + ME.t) > -.3) job = 'strap';
        if (h.pole) stick(h, dt, s, yaw, v, job === 'pole');
        const swap = job !== h.job, first = h.job === null; if (swap) h.pace = /look|wave/.test(job) || /look|wave/.test(h.job) ? 4.6 : 6.5; h.job = job; const pc = h.pace || 6.5; const J = TASK[job]; follow(h.cl, job === 'wave' || job === 'look' ? .22 : 0, 7, dt); follow(h.curl, J ? h.pole && carries ? 1 : J.c : .32, 8, dt);
        B['clav' + h.n].rotation.set(0, 0, h.s * h.cl[0]); qC.copy(qCh).multiply(B['clav' + h.n].quaternion); sh.copy(at('clav' + h.n)).applyQuaternion(qCh).add(pCh).add(O.copy(at('arm' + h.n)).applyQuaternion(qC)); B['fing' + h.n].quaternion.setFromAxisAngle(AXZ, -h.s * (h.curl[0] * 1.6 - .28));
        if (J) {
          wr.copy(J.p); wr.x *= h.s; u1.copy(J.f); u2.copy(J.n); el.copy(J.e);
          if (job === 'wave') { const q = sin(t * 7.4); wr.x += h.s * .05 * q; u1.x = .1 + .38 * q; } else if (job === 'lace') { const q = sin(t * 2.3), e = max(0, q); wr.x += .075 + h.s * .07 * e; wr.y += .085 * e + .008 * sin(t * 9 + h.i * 2); wr.z -= .05 * e; } else if (job === 'pour') { const e = c.pour, u = sm(.7, 1.7, e) * (1 - sm(5.4, 6.5, e)), q = sm(1.7, 2.6, e) * (1 - sm(4.7, 5.5, e)); c.tilt = q; wr.x -= u * .035; wr.y += .115 * u + .03 * q; u2.y -= .62 * q; } else if (job === 'toast') { const q = sin(t * .5); wr.y += .012 * sin(t * 1.1); u2.y -= .35 * sm(-.3, .3, q); } else if (job === 'kneel') { const q = L ? sin(t * 2.1) * .3 : sin(t * 5.6) * (.55 + .45 * sin(t * .9)); wr.z += .028 * q; wr.y += .012 * q; } else if (job === 'rest' || job === 'passenger') wr.y += .004 * sin(t * 1.5 + h.i); else if (job === 'cup' && L) { wr.x = h.s * .045; wr.y -= .012; } else if (job === 'ride' || job === 'drive') { wr.z += .014 * sin(c.beat - .6); wr.y += .008 * sin(c.beat); } else if (job === 'warm') wr.x += h.s * .02 * sin(t * 2.6);
          if (job === 'cup' && !L) { const q = G.sip[0]; u1.lerp(low.set(-.72, .62, .3), q); u2.lerp(low.set(-.6, -.45, -.66), q); el.lerp(low.set(.85, -.5, -.05), q); }
          u1.x *= h.s; u2.x *= h.s; out(wr); V1.copy(out(low.copy(u1))); V2.copy(out(low.copy(u2))); palm(qT, h, V1, V2); wr.add(pel);
          if (job === 'grab') wr.copy(grab[h.i]); if (job === 'pole') wr.copy(h.want); if (job === 'look') wr.set(h.s * .095, .112, .155).applyQuaternion(qHd).add(pHd);
          if (job === 'cup' && !L && G.sip[0] > .01) { mouth.set(0, .012, .155).applyQuaternion(qHd).add(pHd); wr.lerp(mouth, G.sip[0]); }
          if (J.grip) wr.sub(O.copy(h.grip).applyQuaternion(qT));
        } else { qU.copy(qC).multiply(A.quaternion); wr.copy(sh).add(O.copy(at('fore' + h.n)).applyQuaternion(qU)); qT.copy(qU).multiply(F.quaternion); wr.add(O.copy(at('hand' + h.n)).applyQuaternion(qT)); el.set(.12, -.15, -1); }
        wr.sub(pel); el.x *= h.s; out(el); h.at.copy(wr); h.el.copy(el); h.q.copy(qT);
        reach(h, A, F, Hn); ease(h.jo[0], A.quaternion, pc, dt, swap, first); ease(h.jo[1], F.quaternion, pc, dt, swap, first); ease(h.jo[2], Hn.quaternion, pc + .5, dt, swap, first);
        qU.copy(qC).multiply(A.quaternion); qF.copy(qU).multiply(F.quaternion); h.q.copy(qF).multiply(Hn.quaternion); h.got.copy(sh).add(O.copy(at('fore' + h.n)).applyQuaternion(qU)).add(O.copy(at('hand' + h.n)).applyQuaternion(qF)).add(O.copy(h.grip).applyQuaternion(h.q));
      }
    }
    function reach(h, A, F, Hn) {
      const L = h.l1 + h.l2, r0 = L * .95, r1 = L * .045; u1.copy(h.at).add(pel).sub(sh); let d = max(.12, u1.length()); u1.normalize(); if (d > r0) d = r0 + r1 * (1 - exp((r0 - d) / r1)); const pl = h.el, k0 = pl.dot(u1); u2.copy(pl).addScaledVector(u1, -k0); const f = u2.length(); if (f < .25) { low.set(0, -1, 0).addScaledVector(u1, u1.y); u2.addScaledVector(low, (.25 - f) * 1.2); } u2.normalize();
      const ca = cl((h.l1 * h.l1 + d * d - h.l2 * h.l2) / (2 * h.l1 * d), -1, 1), sa = sqrt(1 - ca * ca); V1.copy(u1).multiplyScalar(ca).addScaledVector(u2, sa); V2.copy(u1).multiplyScalar(d).addScaledVector(V1, -h.l1).normalize(); hh.crossVectors(u1, u2).normalize();
      basis(qU, hh, V1, O.crossVectors(hh, V1)).multiply(h.arm); basis(qF, hh, V2, O.crossVectors(hh, V2)).multiply(h.arm); local(A, qC, qU); local(F, qU, qF); local(Hn, qF, h.q);
    }
    function stick(h, dt, s, yaw, v, used) {
      const T = h.tip, turns = (m.ph + P.shift[0]) / TAU + (h.i ? .5 : 0), ph = turns - floor(turns), DP = .56, w = sm(.05, .4, v), sy = sin(yaw), cy = cos(yaw), len = 1, S0 = S / k, rel = go ? .34 : .19, x = h.s * .27, hx = h.s * .25, hz = mix(.2, .185 + .115 * cos(TAU * (ph - .02)), w);
      h.want = h.want || V3(); const wx = P.x[0] + (cy * x + sy * rel) * k, wz = P.z[0] + (-sy * x + cy * rel) * k; if (!T.has || used && hypot(T.x - wx, T.z - wz) > 1.6 * k) { T.has = true; T.x = T.ax = wx; T.z = T.az = wz; T.y = T.ay = s.ground(wx, wz); T.on = !go; T.u = 0; }
      if (!used) { T.on = true; T.y += (s.ground(T.x, T.z) - T.y) * (1 - exp(-9 * dt)); } else {
const far = hypot(T.x - wx, T.z - wz) / k; if (T.on && (go ? ph >= DP && ph < .9 || far > .8 : far > .3)) { T.on = false; T.u = 0; T.ax = T.x; T.ay = T.y; T.az = T.z; }
        if (!T.on) { T.u += go ? min(max(0, (ph >= DP ? (ph - DP) / (1 - DP) : 1) - T.u), dt / .26) : dt / .5; const u = cl(T.u), e = u * u * (3 - 2 * u), g = s.ground(wx, wz), q = 1 - exp(-30 * dt); T.x += (mix(T.ax, wx, e) - T.x) * q; T.z += (mix(T.az, wz, e) - T.z) * q; T.y += (mix(T.ay, g, e) + .085 * k * sin(PI * u) - T.y) * q; if (u >= 1 && T.y - s.ground(T.x, T.z) < .006 * k) { T.on = true; T.y = s.ground(T.x, T.z); } }
      }
      h.tp = h.tp || V3(); h.tp.set((T.x - root.position.x) / k, (T.y - root.position.y) / k, (T.z - root.position.z) / k); h.want.set(cy * hx + sy * hz, 0, -sy * hx + cy * hz).add(pel); const d = min(.75, hypot(h.want.x - h.tp.x, h.want.z - h.tp.z)); h.want.y = min(pel.y + .32, h.tp.y + sqrt(len - d * d));
    }
    const bring = V3(), aim2 = V3();
    function carry(dt, s) {
      const seat = SEAT.test(s.pose), up = s.hold === 'poles' && !seat && G.sit[0] < .35 && G.kneel[0] < .3;
      for (const h of hands) if (h.pole) {
        const M = h.pole, mode = s.stow ? 3 : up ? h.job === 'pole' ? 1 : 2 : 0; if (mode && h.mode === 0 && hypot(h.gp.last.x, h.gp.last.z) > 1.6) h.mode = -1; const swap = mode !== h.mode; M.visible = mode === 3 || h.tip.has && !seat && (up || hypot(h.tp.x - pel.x, h.tp.z - pel.z) < 4); if (!M.visible) { h.mode = -1; continue; }
        if (mode === 2) { h.tp.copy(h.got); h.tp.y -= 1; const T = h.tip; T.on = false; T.u = 0; T.x = T.ax = root.position.x + h.tp.x * k; T.y = T.ay = root.position.y + h.tp.y * k; T.z = T.az = root.position.z + h.tp.z * k; }
        if (mode === 3) { O.set(h.s * .19, .14, -.285).applyQuaternion(qCh).add(pCh); aim2.set(h.s * .06, 1, -.04).applyQuaternion(qCh); bring.copy(O).addScaledVector(aim2, .72); h.tp.copy(O).addScaledVector(aim2, -.28); h.tip.has = false; } else if (mode) bring.copy(h.got); else { bring.copy(h.tp); bring.x += h.s * .03; bring.y += .985; } aim2.copy(bring).sub(h.tp); if (aim2.lengthSq() < .1) aim2.set(0, 1, 0); aim2.normalize(); bring.sub(pel);
        if (h.mode === -1) { h.gp.last.copy(bring); h.gu.last.copy(aim2); h.gp.vel.set(0, 0, 0); h.gu.vel.set(0, 0, 0); for (const o of [h.gp, h.gu]) o.off.forEach(q => { q[0] = q[1] = 0; }); } h.mode = mode; glide(h.gp, bring, 9, dt, swap); glide(h.gu, aim2, 9, dt, swap);
        M.position.copy(h.gp.last).add(pel).applyQuaternion(qA); M.quaternion.setFromUnitVectors(Y, h.up.copy(h.gu.last).normalize().applyQuaternion(qA));
      }
      for (const M of m.held.cup) { const w = G.cup[0], h = hands[1]; M.visible = w > .05 && G.sit[0] > .4; M.scale.setScalar(sm(.05, .8, w)); M.position.copy(h.got).applyQuaternion(qA); M.quaternion.setFromAxisAngle(X, -.95 * G.sip[0] + .06); }
      const h = hands[1], pot = m.held.pot, fork = m.held.fork; if (pot) { pot.visible = s.pose === 'pour' && c.pour > .72 && c.pour < 6.55; pot.position.copy(h.got).applyQuaternion(qA); pot.quaternion.setFromAxisAngle(AXZ, -.62 * (c.tilt || 0)); }
      if (fork) { fork.visible = s.hold === 'fork'; fork.position.copy(h.got).applyQuaternion(qA); fork.quaternion.copy(qA).multiply(h.q).multiply(h.fk || (h.fk = new Quaternion().copy(h.hand).conjugate())); }
    }

    const bend = p => p < .95 ? p : .95 + .42 * (1 - exp((.95 - p) / .42));
    function chain(q, p) {
      const up = q.on ? 0 : .3 * min(1, q.up * 2), c1 = q.on ? p < 0 ? 1 : 0 : sm(up + 1e-6, -up - 1e-6, p), tau = .4 * sm(.6, 1.25, p), sp = sin(p), cp = cos(p), hy = AH * cp + HEEL * sp, hz = HEEL + AH * sp - HEEL * cp;
      const jy = JY * cos(tau) + (TIP - JZ) * sin(tau), jz = TIP + JY * sin(tau) - (TIP - JZ) * cos(tau), a = AH - JY, ty = jy + a * cp + JZ * sp, tz = jz + a * sp - JZ * cp;
      turn(qA, q.yaw, q.tp, q.tr); q.ank.set(0, mix(ty, hy, c1), mix(tz, hz, c1)).applyQuaternion(qA); q.ank.x += (q.x - root.position.x) / k; q.ank.y += (q.y - root.position.y) / k; q.ank.z += (q.z - root.position.z) / k;
      q.ext = p > 0 ? (p - tau) * (q.on ? 1 : 1 - .6 * sm(0, .45, q.u)) : 0; q.q.copy(qA).multiply(qB.setFromAxisAngle(X, p)); q.qt.copy(q.q).multiply(qB.setFromAxisAngle(X, -q.ext));
    }
    function leg(i, A) {
      const g = LEG[i], n = i ? 'R' : 'L'; D.subVectors(A, H); const l = D.length() || 1; N.crossVectors(K, D).normalize(); const o = g.off / l; N.multiplyScalar(sqrt(1 - o * o)).addScaledVector(D, o / l); D.addScaledVector(N, -g.off); let d = max(.12, D.length()); const r0 = (g.l1 + g.l2) * .99, r1 = (g.l1 + g.l2) * .0085; if (d > r0) d = r0 + r1 * (1 - exp((r0 - d) / r1)); D.normalize();
      const kn = acos(cl((d * d - g.l1 * g.l1 - g.l2 * g.l2) / (2 * g.l1 * g.l2), -1, 1)), s1 = g.l2 * sin(kn) / d; T.crossVectors(D, N); D.multiplyScalar(-sqrt(1 - s1 * s1)).addScaledVector(T, -s1); T.crossVectors(N, D);
      basis(qA, N, D, T).multiply(qB.setFromAxisAngle(X, -g.d1)); local(B['thigh' + n], qH, qA); B['shin' + n].quaternion.setFromAxisAngle(X, kn - g.k0); qB.copy(qA).multiply(B['shin' + n].quaternion); return kn;
    }
    function solve(dt, s) {
      const wS = G.sit[0], wK = G.kneel[0], yaw = P.yaw[0], sy = sin(yaw), cy = cos(yaw), v = P.v[0], a = m.ph + P.shift[0], act = P.act[0], walk = sm(.03, .45, v), rp = root.position, [L, R] = foot;
      const dz = follow(P.dz, ((L.x - R.x) * sy + (L.z - R.z) * cy) / k, 16, dt), list = P.list[0], side = P.side[0], along = .007 * walk * sin(2 * (a - TAU * .06)) + P.off[0] * (1 - wS) - c.bk * wS + .05 * wK;
      const move = wS * (1 - wS) * 4, lean = G.bow[0] + (.035 + .06 * v + ME.lean) * (1 - wS) + .012 * sin(t * 1.55 + ME.t) + .17 * wS + .62 * move + .52 * wK + (P.m[0] > 0 ? .5 : .2) * atan2(P.m[0], 1) * walk + .1 * (hypot(P.x[1], P.z[1]) - v);
      const level = ride(a); if (c.level && abs(level - c.level) > .16 * dt + .001) P.pop[0] += c.level - level; c.level = level; const h = mix(mix(level + follow(P.pop, 0, 8, dt) - P.drop[0], .485, wS), .5, wK), idle = (1 - walk) * (1 - wS) * (1 - wK), rock = idle * .014 * sin(t * .37 + ME.t);
      turn(qH, yaw - .13 * dz * (1 - wK), mix(.02 + lean * .35, -.1 + lean * .3, wS), -list - rock * 1.6); pel.set((P.x[0] - rp.x) / k + cy * (side + rock) + sy * along, (P.y[0] - rp.y) / k + h + TH, (P.z[0] - rp.z) / k - sy * (side + rock) + cy * along);
      let lim = 9; for (const q of foot) {
        H.copy(LEG[q.i].hip).applyQuaternion(qH); const jx = pel.x + H.x, jy = pel.y + H.y, jz = pel.z + H.z; chain(q, q.i ? mix(q.p[0], max(q.p[0], 1.22), wK) : q.p[0]);
        if (q.on) { const e = hypot(jx - q.ank.x, jy - q.ank.y, jz - q.ank.z) - REACH, back = (jx - q.ank.x) * sy + (jz - q.ank.z) * cy; q.need = min(.9, max(e, e > -.012 ? (e + .012) ** 2 / .048 : 0) / .13) * sm(0, .1, back) * sm(0, .8, q.grip); }
        if (q.need > 1e-4) chain(q, bend(q.p[0] + q.need * (q.on ? 1 : 1 - sm(0, .5, q.u))));
        q.grip = cl(q.grip + (q.on ? 6 : -5) * dt); if (q.grip) lim = smin(lim, q.ank.y + sqrt(max(.01, REACH * REACH - (jx - q.ank.x) ** 2 - (jz - q.ank.z) ** 2)) - H.y + .15 * (1 - sm(0, 1, q.grip)), .01);
      }
      const free = pel.y, give = max(-.22, min(0, smin(free, lim, .012) - free)); if (P.give[0] > .5) { P.give[0] = give; P.give[1] = 0; } pel.y = free + follow(P.give, give, give < P.give[0] ? 30 : 13, dt);
      for (const q of foot) { H.copy(LEG[q.i].hip).applyQuaternion(qH).add(pel); const e = yaw + wrap(q.yaw - yaw) * .6; K.set(sin(e) + q.s * cy * .16 * wS, 0, cos(e) - q.s * sy * .16 * wS); leg(q.i, q.ank); local(B['foot' + q.n], qB, q.q); B['toe' + q.n].quaternion.setFromAxisAngle(X, -q.ext); }
      gazeAt(dt, s, pel.x, pel.y + .7, pel.z, yaw); turn(qCh, yaw + G.twist[0] + .1 * dz * (1 - wK) + .24 * G.yaw[0], lean, list * .35 + side * .5); turn(qHd, yaw + G.yaw[0], G.nod[0] - .28 * G.sip[0], .04 * sin(t * .29)); trunk();
      for (const q of foot) swing(q, a, v); weights(dt, s); arms(dt, s, yaw, v, a);
      qA.setFromAxisAngle(Y, -root.rotation.y); B.hips.position.copy(pel).applyQuaternion(qA); B.hips.quaternion.copy(qA).multiply(qH); carry(dt, s);
    }
    const SEATS = { ride: { y: .125, foot: [.3, -.655, .03], yaw: .22, pitch: -.12, knee: [.5, .1, .85], lean: .03 }, drive: { y: .115, foot: [.1, -.335, .4], yaw: .1, pitch: -.12, knee: [.12, .3, 1], lean: .1 }, pillion: { y: .125, foot: [.33, -.585, .06], yaw: .2, pitch: .12, knee: [.62, .12, .78], lean: .05 }, passenger: { y: .11, foot: [.085, -.35, .36], yaw: .08, pitch: 0, knee: [.06, .3, 1], lean: -.03 } };
    function climb(dt, s) {
      const C = mount(s.climb), yaw = C[3]; t += dt; P.v[0] = 0; weights(dt, s); pel.set(C[0], C[1], C[2]); turn(qH, yaw, C[4] * .45, C[5]);
      for (const q of foot) { const o = q.i ? 9 : 6, n = q.i ? 15 : 12; H.copy(LEG[q.i].hip).applyQuaternion(qH).add(pel); q.ank.set(C[o], C[o + 1], C[o + 2]); K.set(C[n], C[n + 1], C[n + 2]).normalize(); leg(q.i, q.ank); turn(q.q, yaw + q.s * .2, C[18 + q.i], 0); local(B['foot' + q.n], qB, q.q); B['toe' + q.n].quaternion.identity(); }
      gazeAt(dt, s, pel.x, pel.y + .7, pel.z, yaw); turn(qCh, yaw + .2 * G.yaw[0], C[4], C[5] * .4); turn(qHd, yaw + G.yaw[0], G.nod[0] * .7 + C[4] * .2, 0); trunk(); for (const q of foot) swing(q, 0, 0); arms(dt, s, yaw, 0, 0); qA.identity(); B.hips.position.copy(pel); B.hips.quaternion.copy(qH); carry(dt, s);
    }
    const RISE = [
      [0, -.8, -.64, .16, 1.5, .06, 0, -.84, -1.46, .06, -.8, -1.46, .27, .9, .1, .1, .9, .1, .2, 0, 0, -.62, -.2, -.1, -.6, -.1, .42],
      [.17, -.82, -.66, .14, 1.4, .1, 0, -.84, -1.46, .04, -.44, -.78, .4, .9, .1, 0, -.3, .7, .7, 0, .1, -.3, .02, -.22, -.52, .13, .42],
      [.27, -.76, -.62, .14, 1.4, .22, 0, -.82, -1.4, .02, -.4, -.72, .43, .9, .1, 0, -.4, .7, .7, .35, .05, -.2, .1, -.26, -.5, .15, .42],
      [.46, -.5, -.08, .1, 1.36, .42, 0, -.66, -.9, -.16, -.38, -.7, .43, .8, .1, -.2, -.7, .3, .7, .7, 0, -.1, .15, -.28, -.42, .2, .42],
      [.6, -.4, .14, .06, 1.1, .5, 0, -.52, -.42, -.66, -.38, -.68, .42, -.4, .3, .5, -.7, .1, .7, .8, 0, -.08, .16, -.26, -.3, .26, .42],
      [.74, -.22, .24, .04, .62, .42, -.08, -.1, .24, -.76, -.36, -.64, .32, .2, .85, .45, -.7, .1, .7, .7, 0, 0, .18, -.16, -.2, .3, .42],
      [.87, -.05, .19, .01, .2, .22, -.04, .42, -.12, -.42, -.34, -.6, .16, .8, .35, .5, -.62, .12, .78, .4, .06, .14, .24, .2, -.17, .3, .4],
      [1, 0, .125, 0, 0, .05, 0, .33, -.585, .06, -.33, -.585, .06, .62, .12, .78, -.62, .12, .78, .12, .12, .17, .295, .385, -.17, .295, .385]], mounted = [], grab = [V3(), V3()];
    function mount(u) {
      let i = 0; while (i < RISE.length - 2 && u > RISE[i + 1][0]) i++; const a = RISE[Math.max(0, i - 1)], b = RISE[i], c = RISE[i + 1], d = RISE[min(RISE.length - 1, i + 2)], w = c[0] - b[0], e = cl((u - b[0]) / w), e2 = e * e, e3 = e2 * e;
      for (let j = 1; j < b.length; j++) { const m0 = i ? (c[j] - a[j]) / (c[0] - a[0]) * w : 0, m1 = d === c ? 0 : (d[j] - b[j]) / (d[0] - b[0]) * w; mounted[j - 1] = (2 * e3 - 3 * e2 + 1) * b[j] + (e3 - 2 * e2 + e) * m0 + (3 * e2 - 2 * e3) * c[j] + (e3 - e2) * m1; }
      grab[0].set(mounted[20], mounted[21], mounted[22]); grab[1].set(mounted[23], mounted[24], mounted[25]); return mounted;
    }
    const shade0 = {}; let old = null; const oP = V3(), oQ = QT();
    function blend(dt) {
      if (!old) return; old.t += dt; const e = sm(0, 1, old.t / old.T); if (e >= 1) return old = null; for (const n in shade0) if (n !== 'hips') B[n].quaternion.copy(qA.copy(shade0[n]).slerp(B[n].quaternion, e));
      root.updateWorldMatrix(true, false); root.getWorldQuaternion(oQ); O.copy(B.hips.position).applyMatrix4(root.matrixWorld); oP.copy(old.p).lerp(O, e); B.hips.position.copy(root.worldToLocal(oP)); qA.copy(oQ).multiply(B.hips.quaternion); qB.copy(old.q).slerp(qA, e); B.hips.quaternion.copy(oQ.invert().multiply(qB));
    }
    function seated(dt, s) {
      if (s.climb !== undefined) return climb(dt, s); const Q = SEATS[s.pose], v = s.v || 0; t += dt; P.v[0] = v; c.beat = (c.beat || 0) + dt * TAU * (/ride|pillion/.test(s.pose) ? 1.05 : 1.6) * min(1.6, v); const w = sm(.05, .6, v) * (/ride|pillion/.test(s.pose) ? 1 : .35), b = c.beat; weights(dt, s);
      follow(c.lift ||= [0, 0], s.offer ? 1 : 0, 3.5, dt); pel.set(.011 * w * sin(b * .5), Q.y + .011 * w * cos(b), .012 * w * sin(b - .5)); turn(qH, .03 * w * sin(b * .5), -.04 + .035 * w * sin(b + .4), .025 * w * sin(b * .5));
      for (const q of foot) { H.copy(LEG[q.i].hip).applyQuaternion(qH).add(pel); q.ank.set(q.s * Q.foot[0], Q.foot[1], Q.foot[2] + .008 * w * sin(b)); if (q.i && c.lift[0] > .001) { const e = c.lift[0]; q.ank.x -= .04 * e; q.ank.y += .15 * e; q.ank.z += .22 * e; } K.set(q.s * Q.knee[0], Q.knee[1], Q.knee[2]); leg(q.i, q.ank); turn(q.q, q.s * Q.yaw, Q.pitch, 0); local(B['foot' + q.n], qB, q.q); B['toe' + q.n].quaternion.identity(); }
      gazeAt(dt, s, 0, .82, 0, 0); turn(qCh, .22 * G.yaw[0], Q.lean + .012 * sin(t * 1.5 + ME.t) - .02 * w * sin(b + .4), -.018 * w * sin(b * .5)); turn(qHd, G.yaw[0], G.nod[0], .03 * sin(t * .27 + ME.t)); trunk(); for (const q of foot) swing(q, 0, 0); arms(dt, s, 0, 0, 0); qA.identity(); B.hips.position.copy(pel); B.hips.quaternion.copy(qH); carry(dt, s);
    }
    function trunk() { qA.copy(qH).slerp(qCh, .45); local(B.spine, qH, qA); local(B.chest, qA, qCh); qSp.copy(qA); qA.copy(qCh).slerp(qHd, .5); local(B.neck, qCh, qA); local(B.head, qA, qHd); qNk.copy(qA); pCh.copy(at('spine')).applyQuaternion(qH).add(pel).add(O.copy(at('chest')).applyQuaternion(qSp)); }
    function swing(q, a, v) { const s = q.s, w = sm(0, .4, v) * ME.arm, th = .03 + (.05 + .27 * v) * w * cos(a - .3) * s, el = .22 + .1 * v + (.06 + .22 * v) * w * (.5 + .5 * s * cos(a - .75)); B['arm' + q.n].rotation.set(-th, 0, -s * .27); B['fore' + q.n].rotation.set(-el, 0, 0); }

    const m = {
      body, root, ph: 0, held: { poles: [], cup: [], pot: null, fork: null }, get poured() { return c.pour || 0; }, get tilt() { return c.tilt || 0; }, onStep: null, stride: v => stride(v) * ME.stride,
      step(dt, s) {
        dt = cl(dt || 0, 1e-4, 1); k = root.scale.y; if (SEAT.test(s.pose)) { if (!fresh) for (const h of hands) h.mode = -1; fresh = true; seated(dt, s); blend(dt); body.step(dt, s); return; } const p = root.position, yaw = root.rotation.y, path = s.path;
        if (fresh || hypot(p.x - c.x, p.z - c.z) > 2.2) settle(s);
        const n = ceil(dt / .035), x = c.x, y = c.y, z = c.z, q = c.yaw, dq = wrap(yaw - q), d = path === undefined ? undefined : c.path; for (let i = 1; i <= n; i++) { const e = i / n; sim(dt / n, s, mix(x, p.x, e), mix(y, p.y, e), mix(z, p.z, e), q + dq * e, d === undefined ? undefined : mix(d, path, e)); }
        solve(dt, s); blend(dt); body.step(dt, s);
      },
      fade(T) { root.updateWorldMatrix(true, true); for (const n in B) (shade0[n] ||= QT()).copy(B[n].quaternion); old = { t: 0, T, p: B.hips.getWorldPosition(V3()), q: B.hips.getWorldQuaternion(QT()) }; },
      halt(x, v) { const h = .055 * root.scale.y; return (ceil(((x + v * .27 + h) / STRIDE - .25) * 2) / 2 + .25) * STRIDE - h; },
      reset() { fresh = true; old = null; body.reset(); }, dispose() { body.dispose(); },
    };
    function settle(s) {
      fresh = false; for (const h of hands) { h.tip.has = false; h.job = null; h.mode = -1; } const still = !((s.v || 0) > .1), sits = still && RESTS.test(s.pose), kn = still && KNEE.test(s.pose); c.bk = s.back || 0; c.fo[0] = sits ? .45 - c.bk : kn ? .36 : 0; c.fo[1] = sits ? .37 - c.bk : kn ? -.42 : 0; const p = root.position, yaw = root.rotation.y, v = min(2, s.v || 0), h = 1 / 30, N = v > .1 ? 120 : 1, sx = sin(yaw) * v * h, sz = cos(yaw) * v * h, x0 = p.x - sx * N, z0 = p.z - sz * N;
      for (const key in P) P[key][0] = P[key][1] = 0; P.give[0] = 1; c.level = 0; P.x[0] = c.x = x0; P.z[0] = c.z = z0; P.yaw[0] = c.yaw = yaw; P.x[1] = sx / h; P.z[1] = sz / h; P.v[0] = v; c.path = (s.path || 0) - v * h * N; c.vx = c.vz = c.yr = c.m = c.ax = c.az = 0; c.offT = P.off[0] = sits ? .4 - c.bk : 0; G.sit[0] = sits ? 1 : 0; G.kneel[0] = kn ? 1 : 0; G.pole[0] = s.hold === 'poles' ? 1 : 0; G.cup[0] = s.hold === 'cup' ? 1 : 0; G.sit[1] = G.kneel[1] = G.pole[1] = G.cup[1] = 0; c.since = 9; c.vr = v; c.slow = 0; c.end = null; c.one = false; c.to = undefined; c.gaze = false; c.still = 9; sw = -1; rest = true; go = false; m.ph = 0;
      P.y[0] = c.y = v > .1 ? s.ground(x0, z0) : p.y; for (const q of foot) { q.on = true; q.p[0] = q.p[1] = q.up = 0; S = 1; DU = .62; onPath = false; aim(q, 0, true); q.b[0] = q.x = q.a[0] = aimed[0]; q.b[2] = q.z = q.a[2] = aimed[1]; q.b[3] = q.yaw = c.yaw + q.s * ME.toe; q.a[1] = p.y; plant(q, s.ground); q.y = q.b[1]; q.tp = q.b[4]; q.tr = q.b[5]; }
      const cb = m.onStep; m.onStep = null; for (let i = 1; i < N; i++) sim(h, s, x0 + sx * i, mix(c.y, p.y, 1 / (N - i + 1)), z0 + sz * i, yaw, s.path === undefined ? undefined : s.path - v * h * (N - i)); m.onStep = cb;
    }
    const has = [opts.poles ? 1 : -1, opts.poles > 1 ? 0 : -1]; for (const i of has) if (i >= 0) { const M = Body.prop('pole'); M.visible = false; root.add(M); hands[i].pole = M; m.held.poles.push(M); } if (opts.cup) { const M = Body.prop('cup'); M.visible = false; root.add(M); m.held.cup.push(M); }
    for (const k of ['pot', 'fork']) if (opts[k]) { const M = Body.prop(k); M.visible = false; root.add(M); m.held[k] = M; }
    return m;
  }
  return { make, stride };
})();
