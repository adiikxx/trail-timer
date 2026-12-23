'use strict';
const Director = (() => {
  const S = {
    wide: [-.12, 23, 8.2, -.16, -.34, 33, 0, .006, 0, 0], high: [.16, 27, 14.5, .1, -.2, 34, 0, -.005, 0, -.03], side: [-.22, 14.5, 4.4, -.24, -.24, 32, 0, .008, 0, -.015],
    low: [.1, 9.3, 1.35, .2, -.16, 38, 0, -.012, 0, .004], close: [-.36, 8.4, 2.3, -.28, -.12, 35, 0, .009, .02, 0], ahead: [-.72, 9.6, 2.9, -.34, -.2, 40, 0, .004, 0, .01], back: [.7, 9.4, 2.2, .32, -.14, 38, 0, -.006, 0, .008], glide: [.34, 17, 6.2, .26, -.3, 32, 0, -.007, 0, -.02],
    skim: [.12, 8.7, 1.32, .22, -.1, 40, 0, -.011, 0, .002], lane: [-.66, 8.6, 1.6, -.3, -.1, 41, 0, .006, 0, .004], brook: [.3, 10.5, 3.3, .24, -.16, 36, 0, -.01, 0, -.012],
    meet: [-.64, 8.9, 2.1, -.36, -.14, 40, 0, .004, 0, 0], after: [.42, 9.6, 2.4, .26, -.14, 38, 0, .008, 0, .01], behind: [.7, 9.2, 2.0, .36, -.14, 40, 0, -.004, 0, 0], front: [-.5, 10, 2.4, -.3, -.14, 39, 0, -.006, 0, .01], pair: [-.18, 10.8, 2.5, -.12, -.12, 35, 0, .01, 0, 0],
    campLow: [-.34, 6.4, 1.05, -.2, -.26, 37, .9, .010, 0, .003], campTurn: [.5, 7.6, 2.2, .2, -.22, 35, .9, -.016, 0, -.01], campWide: [.1, 18, 5.2, -.06, -.36, 33, .5, -.006, .03, .02], campSky: [.12, 8.4, 1.1, .16, -.5, 44, .9, -.008, .02, 0], campNear: [.16, 5.6, 1.45, .14, -.2, 34, .95, -.012, 0, 0],
    topWide: [.12, 19, 6.2, -.12, -.36, 34, .5, -.008, .04, .02], topLow: [-.4, 8.6, 1.5, -.24, -.42, 42, .8, .012, 0, .01], doorA: [.1, 10.6, 3.3, 0, -.09, 33, .25, -.007, -.06, -.01], doorB: [-.16, 10.2, 2.7, 0, -.1, 34, .25, .012, -.05, 0], prep: [.26, 9.8, 2.5, -.13, -.16, 33, 0, -.02, -.16, -.03], dress: [.2, 6.5, 1.75, 0, -.3, 30, 0, 0, 0, 0], find: [.14, 6.3, 1.62, -.06, -.2, 33, 0, -.012, -.04, 0],
    filmLong: [-.14, 38, 5.4, -.30, -.12, 16, 0, .0035, 0, -.03], filmRise: [.08, 12.5, 1.5, .24, -.26, 30, 0, -.004, .24, .2], filmHero: [-.66, 7.4, 1.25, -.32, -.12, 29, 0, .007, 0, 0], filmTrack: [.03, 11.5, 1.5, -.28, -.14, 25, 0, -.002, 0, 0],
    filmFace: [.8, 7.4, 1.7, .26, -.1, 24, 0, -.009, 0, 0], filmVista: [-.1, 34, 12, -.34, -.52, 34, 0, .005, 0, -.09], filmOver: [-.92, 5.9, 2.25, -.34, -.22, 36, 0, .004, 0, 0], filmPush: [.24, 21, 3.6, .22, -.24, 27, 0, -.003, -.42, -.05],
    railA: [-.02, 25, 6.8, -.14, -.36, 36, 0, .004, 0, .02], railB: [.1, 19, 5.2, .1, -.38, 38, 0, -.004, .05, .04],
    idleA: [-.07, 27, 7.8, -.02, -.06, 33, 0, .010, -.04, 0], idleB: [.24, 16, 4.6, .03, .02, 34, 0, -.011, 0, .01], idleC: [-.34, 20, 5.6, -.06, -.02, 34, 0, .012, 0, .02], sky: [.06, 9.4, 1.4, .18, -.52, 46, 0, -.008, 0, 0], tall: [-.05, 30, 9, -.04, -.2, 46, 0, .008, 0, 0], tallNear: [.2, 14, 3.6, .04, -.12, 46, 0, -.01, 0, 0],
  };
  const SETS = {
    walk: { wide: 2.6, high: .9, side: 1.7, low: 1.5, close: 1.4, ahead: 1.5, back: 1, glide: 1.4 }, field: { skim: 3, lane: 2, high: .5, side: .4 }, brook: { brook: 3, side: .7, low: .8 }, pair: { pair: 2.4, wide: 1, side: 1.4, back: 1.1, ahead: .9, glide: 1 },
    camp: { campLow: 1.3, campTurn: 1.4, campWide: 1.1, campNear: 1 }, stars: { campSky: 1.6, campLow: 1.1, campTurn: 1.1, campWide: 1 }, top: { topWide: 1.6, topLow: 1.3, campTurn: .8, campSky: .7 }, door: { doorA: 1, doorB: 1 }, prep: { prep: 1 }, dress: { dress: 1 }, find: { find: 1 }, rail: { railA: 1.2, railB: 1 }, idle: { idleA: 1.2, idleB: 1, idleC: 1 }, sky: { sky: 1 },
    meet: { meet: 1 }, after: { after: 1 }, behind: { behind: 1 }, front: { front: 1 }, still: { wide: 1 }, film: { filmLong: 1.5, filmRise: 1.3, filmHero: 1.3, filmTrack: 1.2, filmFace: 1, filmVista: 1.3, filmOver: .9, filmPush: 1.2 }, filmField: { skim: 1.5, lane: 1.2, filmHero: 1, filmRise: 1, filmLong: .7 }, tall: { tall: 1.4, tallNear: 1 },
  };
  const GLIDE = ['prep', 'dress', 'held', 'still', ''], LIM = [.13, 2, 1.3, .1, .09, 2.6, .4, 3, 2.4], FAST = { meet: 1.9, behind: 1.9, after: 2.3, front: 2.4, door: 2.3, prep: 1.6, dress: 1.5, find: 2.2, camp: 2.8, field: 2.6, rail: 3.2 }, N = 7, p = new Float64Array(9), v = new Float64Array(9), g = new Float64Array(N), q = new Float64Array(N), eye = new Vector3(), at = new Vector3(), aim = new Vector3(), one = new Vector3();
  let vale = 0, set = '', name = 'idleA', age = 0, len = 20, t = 0, snap = true, floor = 0, fx = 0, fz = 0, fy = 0, tau = 3, focus = 0, ap = .015, turn = 0, R = Math.random, uiK = 1, sideK = 0, rolling = 0, pull = 0;
  const damp = (i, to, T, dt) => { const w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), m = LIM[i] * (tau < 2.5 ? 1.35 : 1) * T, d0 = p[i] - to, d = cl(d0, -m, m), q = (v[i] + w * d) * dt; v[i] = (v[i] - w * q) * e; p[i] = p[i] - d + (d + q) * e; }, soft = (a, b, k) => b + k * Math.log1p(Math.exp(cl((a - b) / k, -30, 30))) + Math.max(0, a - b - 30 * k);
  function choose(s) {
    const cuts = rolling > 2 && !GLIDE.includes(s) && !GLIDE.includes(set), L = SETS[s], near = k => k === name && s === set ? 0 : L[k] * (cuts ? .3 + Math.min(1, Math.abs(Math.log(S[k][1] / p[1]))) : Math.exp(-1.3 * Math.abs(S[k][0] - p[0]))); let w = 0; for (const k in L) w += near(k); w *= R(); let n = name; for (const k in L) { const q = near(k); if (!q) continue; n = k; if ((w -= q) <= 0) break; }
    if (s !== set || n !== name) age = 0; else age = -4; set = s; name = n; len = s === 'idle' ? 15 + R() * 9 : s === 'walk' || s === 'pair' ? 19 + R() * 17 : 14 + R() * 10; tau = FAST[s] || 3.4; if (rolling) len = Math.min(len, 13 + R() * 8); if (cuts) { snap = Post.cut = true; pull = s.startsWith('film') && R() < .4 ? 1 : 0; }
  }
  function cue(c) {
    let best = '', score = 1e9, who = null; for (const a of c.cast) {
      const far = a.ride ? 1.5 : 1, near = Math.abs(a.dx); let k = ''; if (a.along) { if (score > 60) { best = 'pair'; score = 60; who = a; } continue; }
      if (a.dir < 0) k = a.dx > 1 && a.dx < 21 * far ? 'meet' : a.dx <= 1 && a.dx > -7 * far ? 'after' : ''; else if (a.v > c.v + .1) k = a.dx < -.3 && a.dx > -13 * far ? 'behind' : a.dx >= -.3 && a.dx < 8 * far ? 'front' : ''; else k = a.dx > .6 && a.dx < 14 ? 'front' : a.dx <= .6 && a.dx > -6 ? 'behind' : '';
      if (k && near < score) { best = k; score = near; who = a; }
    } return [best, who];
  }
  const api = {
    S, SETS, live: true, fixed: null, yaw: 0, get shot() { return name; }, get set() { return set; }, cut() { snap = true; }, use(n) { name = n; age = 0; len = 1e9; set = 'held'; },
    step(dt, c) {
      const { cam, world: w, hk, T0 } = c, move = api.live && !calm; t += dt; age += dt; const x = hk.x, d = hk.off * -4.9, z0 = w.T(x), y0 = w.Y(x), slope = Math.atan(w.T(x + 4) - w.T(x - 4)) / 8, tall = cam.aspect < 1;
      const film = c.film && c.away && move && !tall; rolling = film ? rolling + dt : 0; let s = c.key, who = null; if (s === 'walk' || s === 'pair') {
        if (!move || T0.scrub) s = 'still'; else { const [k, a] = cue(c); who = a; if (tall) s = 'tall'; else if (k) s = k; else if (c.sky) s = 'sky'; else if (c.rail != null) s = 'rail'; else if (w.field && w.field(x + 3, 0)) s = 'field'; else if (w.brook && w.brook(x + 2)) s = 'brook'; if (film && (s === 'walk' || s === 'pair' || s === 'brook' || s === 'field')) s = s === 'field' ? 'filmField' : 'film'; }
      } else if (tall && s === 'idle') s = 'tall'; else if (!move && s === 'idle') s = 'still';
      if (set === 'held') s = 'held'; if (s !== set) { if (age > (FAST[s] || FAST[set] ? 1.5 : 5) || snap || s === 'prep' || s === 'door' || s === 'dress' || set === 'dress' || s === 'find' || set === 'still' || s === 'still' || set === 'prep') choose(s); } else if (age > len && s !== 'still') choose(s);
      const B = S[name], T = move ? Math.min(Math.max(age, 0), 45) : 0, wideK = tall ? 1 : cl(1.78 / cam.aspect, .82, 1.35); const V = 1 - 2 * (c.bar || 0); for (let i = 0; i < N; i++) g[i] = B[i]; g[4] *= V; g[0] += B[7] * T; if (set === 'rail') { if (c.rail != null) vale = c.rail; g[0] -= .8 * Math.atan2(cl(vale, -60, 60), 150); } g[1] = Math.max(4.8, (B[1] + B[8] * T) * wideK); g[2] = Math.max(.95, B[2] + B[9] * T);
      uiK += (c.ui - uiK) * (1 - Math.exp(-dt * .8)); sideK += (c.side - sideK) * (1 - Math.exp(-dt * 1.2)); const tv0 = Math.tan(g[5] * Math.PI / 360), foot = 1 / (g[1] * tv0); g[3] -= .17 * sideK; if (tall) g[3] *= .5; g[4] = Math.max(g[4], mix(.14 - V, c.idle ? -.2 : Math.max(-.52, 330 / innerHeight - 1), uiK) + foot);
      const T1 = T0.scrub ? 1 : tau; if (snap) { for (let i = 0; i < N; i++) { p[i] = q[i] = g[i]; v[i] = 0; } } else for (let i = 0; i < N; i++) damp(i, q[i] += (g[i] - q[i]) * (1 - Math.exp(-dt * 1.3)), T1, dt);
      const m = move ? 1 : 0, big = cl(p[1] / 12, .5, 2), a = t; const lead = m * p[1] * (.13 * Math.sin(a * .117 + 1) + .08 * Math.sin(a * .213 + 2.2) + .035 * Math.sin(a * .41)), sx = m * (.3 * Math.sin(a * .31) + .17 * Math.sin(a * .57 + 1.3) + .06 * Math.sin(a * 1.13 + .4)) * big, sy = m * (.17 * Math.sin(a * .37 + 2) + .09 * Math.sin(a * .71 + .6) + .03 * Math.sin(a * 1.31)) * big;
      const e = snap ? 1 : 1 - Math.exp(-1.6 * dt), side = p[6] * d; fx = x; fy += (y0 - fy) * e; if (snap) { p[8] = z0 + side; v[8] = 0; } else damp(8, z0 + side, 1.5, dt); fz = p[8]; const az = p[0] - (snap ? turn = slope * .6 : turn += (slope * .6 - turn) * e);
      eye.set(fx + Math.sin(az) * p[1] + lead + sx, fy + p[2] + sy, fz + Math.cos(az) * p[1]); { const ex = eye.x - x, ez = eye.z - z0 - d, rr = Math.hypot(ex, ez) || 1, k = soft(rr, 4.9, .4) / rr; eye.x = x + ex * k; eye.z = z0 + d + ez * k; } let need = w.h(eye.x, eye.z) + .95; if (w.over) need = Math.max(need, w.over(eye.x, eye.z)); if (snap) { p[7] = need; v[7] = 0; } else damp(7, need, need > p[7] ? 1.1 : 2.6, dt); floor = p[7]; eye.y = soft(eye.y, floor, .35);
      cam.fov = p[5]; cam.updateProjectionMatrix(); const tv = Math.tan(p[5] * Math.PI / 360), th = tv * cam.aspect; at.set(x, fy + .95 + (c.dy || 0), z0 + d); aim.copy(at).sub(eye); const flat = Math.hypot(aim.x, aim.z), D = Math.hypot(flat, aim.y);
      let nx = p[3] - .5 * lead / (p[1] * th) + m * (.03 * Math.sin(a * .23 + .7) + .018 * Math.sin(a * .49)), ny = p[4] + m * (.022 * Math.sin(a * .29 + 1.9) + .012 * Math.sin(a * .63)); nx = cl(nx, -.5, .5);
      const A = nx * th, b = ny * tv, pitch = Math.asin(cl(aim.y / D * Math.sqrt(1 + A * A + b * b) / Math.sqrt(1 + b * b), -.99, .99)) - Math.atan(b), yaw = Math.atan2(aim.x, -aim.z) - Math.atan2(A, Math.cos(pitch) - b * Math.sin(pitch));
      cam.position.copy(eye); cam.rotation.set(pitch, -yaw, m * (.007 * Math.sin(a * .19) + .004 * Math.sin(a * .43 + 1)), 'YXZ'); cam.updateMatrixWorld(); api.yaw = yaw;
      const dep = q => { one.copy(q).applyMatrix4(cam.matrixWorldInverse); return -one.z; }, dh = dep(at); let f = dh, k = 0; if (who && who.p && s !== 'pair') { const dq = dep(who.p); k = dq > 2.5 ? sm(18, 11, Math.abs(who.dx)) : 0; f = 2 * dh * dq / (dh + dq); } focus = snap ? 0 : focus + (k - focus) * (1 - Math.exp(-dt * .9)); ap += (mix(.015, .0062, focus) * (film ? cl(42 / p[5], .9, 2.1) : 1) * (set === 'rail' ? .3 : 1) - ap) * (snap ? 1 : 1 - Math.exp(-dt * .9));
      snap = false; pull = Math.max(0, pull - dt / 2.6); return { foc: mix(dh, f, focus) * (1 + 1.5 * sm(0, 1, pull)), ap, at };
    },
  };
  return api;
})();
