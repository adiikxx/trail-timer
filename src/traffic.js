'use strict';
const Traffic = (() => {
  const kinds = ['hikers', 'friend', 'group', 'rider', 'coach', 'lift'], RIDE = 1.28, SEATS = [.08, -.96, -2.06], FILE = -1, OUTER = -1.85, TOP = PACE * 1.45, AWAY = .16 * 4.9;
  const ease = (k, dt) => 1 - Math.exp(-k * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), toward = (a, b, m) => a + cl(b - a, -m, m), some = (a, b) => a + Math.random() * (b - a);
  let scene, cam, sun, say, snd, W, hk, T0, lv, R = rng(1), seed = Math.random() * 1e6 | 0, rivers = [], glow = 0;
  const list = [], feet = [], asked = [], H = { x: 0, d: 0, v: 0, dir: 1, k: 0, head: new Vector3() };
  const pick = a => a[R() * a.length | 0], range = (a, b) => a + R() * (b - a);

  const SHAPE = {
    walk: [
      { sex: 'f', build: 'slim', size: .98, jacketKind: 'shell', hatKind: 'beanie', hairKind: 'tail' }, { sex: 'm', build: 'broad', size: 1.03, jacketKind: 'shell', hatKind: 'cap', hairKind: 'short', beard: true },
      { sex: 'f', build: 'normal', size: .94, jacketKind: 'fleece', hatKind: 'brim', hairKind: 'long' }, { sex: 'm', build: 'slim', size: 1.05, jacketKind: 'fleece', hatKind: 'none', hairKind: 'short' },
      { sex: 'm', build: 'normal', size: .98, jacketKind: 'down', hatKind: 'beanie', hairKind: 'short', beard: true }, { sex: 'f', build: 'broad', size: .95, jacketKind: 'down', hatKind: 'none', hairKind: 'bun' },
      { sex: 'm', build: 'normal', size: 1.02, jacketKind: 'shell', hatKind: 'hood', hairKind: 'short' }, { sex: 'f', build: 'normal', size: 1, jacketKind: 'shell', hatKind: 'cap', hairKind: 'tail' }],
    rider: [{ sex: 'f', build: 'slim', size: .97, jacketKind: 'coat', hatKind: 'helmet', hairKind: 'tail' }, { sex: 'm', build: 'normal', size: 1.01, jacketKind: 'coat', hatKind: 'brim', hairKind: 'short' }],
    driver: [{ sex: 'm', build: 'broad', size: 1.02, jacketKind: 'coat', hatKind: 'brim', hairKind: 'short', beard: true }],
    seat: [{ sex: 'f', build: 'normal', size: .95, jacketKind: 'down', hatKind: 'beanie', hairKind: 'long' }, { sex: 'm', build: 'normal', size: 1, jacketKind: 'coat', hatKind: 'cap', hairKind: 'short' }, { sex: 'f', build: 'slim', size: .93, jacketKind: 'fleece', hatKind: 'none', hairKind: 'bun' }],
  };
  const WEAR = {
    winter: [['#2f55a4', '#2b2f3b', '#efe6d4', '#c9792c', '#d2603f'], ['#e3a637', '#3b4252', '#7a2b3a', '#355a52', null], ['#3d7d58', '#33302f', '#e27a3a', '#34435e', '#efe2c6'], ['#8c3f72', '#2b3242', '#f1e8d8', '#51606f', null], ['#f0e7d5', '#54443a', '#2c607e', '#a9462f', '#2c607e'], ['#e0763a', '#28323f', '#2e4060', '#2e4060', null], ['#5b4a93', '#3a3a44', '#e9b44c', '#7b4a34', '#e8dcc6'], ['#3a4756', '#4b4139', '#d9573f', '#d9a03a', '#d9573f']],
    coast: [['#d8573f', '#39455a', '#f0e6d2', '#3a4f63', null], ['#2f6bb0', '#5b4b3b', '#f3ead8', '#d98a3a', null], ['#f3ecdc', '#48586a', '#3f7f86', '#b9503a', '#3f7f86'], ['#1f8a83', '#4a4038', '#f0c25a', '#5a4a78', null], ['#7d5cad', '#36404e', '#efe4d0', '#4b6a55', null], ['#dd7f93', '#2f3b4c', '#ffffff', '#3b6a8a', '#ffffff'], ['#2c4a70', '#6a5a48', '#d8573f', '#c9a14a', '#d8573f'], ['#8fae4a', '#3f3a36', '#33485c', '#7a4632', null]],
    autumn: [['#2f5c9c', '#4b3f35', '#e8d9b8', '#a9502f', null], ['#8b2c40', '#33363f', '#d9a441', '#4a5a4a', '#e8d9b8'], ['#efe3c8', '#574334', '#8b2c40', '#33507a', '#8b2c40'], ['#5d4d92', '#3b352f', '#efe3c8', '#a87a3a', null], ['#3f6f4a', '#4a3c30', '#e3823a', '#5a3b2a', '#e3823a'], ['#22384f', '#6a5543', '#f1e3c6', '#c9792c', null], ['#c84f6a', '#35404c', '#f6ead2', '#40584f', null], ['#7fa3bf', '#43372e', '#33475c', '#7a3f2c', '#f1e3c6']],
  };
  const COAT = ['#3a2f2a', '#26384a', '#4a2430', '#2f4436', '#5a4632'], SKIN = ['#f1cba8', '#e7b48e', '#f3d6bd', '#c98d63', '#a5683f', '#7a4c30'], HAIR = ['#2a1d15', '#4d3220', '#7b5130', '#b98a4e', '#1c1816', '#9b9791', '#99502c'];
  const HORSE = ['bay', 'chestnut', 'grey', 'black', 'palomino'];
  const fresh = (all, key, kind) => { const a = all.filter(s => !stock[kind].concat(out).some(f => f[key] === s)); return pick(a.length ? a : all); };

  const stock = { walk: [], horse: [], car: [], rider: [], draft: [], driver: [], seat: [] }, out = [], cost = { horse: 120, draft: 60 };
  const ORDER = ['walk', 'horse', 'car', 'rider', 'draft', 'driver', 'walk', 'seat', 'walk', 'walk', 'seat', 'horse', 'rider', 'walk', 'seat', 'walk', 'walk'];
  let env = '', tier = '';
  function design(kind) {
    const t = performance.now(), f = { kind, used: false, ready: 0, glow: [0, 0, 0, 0], look: new Vector3(), head: new Vector3(), eyes: false }; R = rng(++seed);
    if (kind === 'horse' || kind === 'draft') { f.coat = fresh(kind === 'draft' ? HORSE.slice(0, 4) : HORSE, 'coat', kind); f.o = Horse.make({ coat: f.coat, build: kind === 'draft' ? 'draft' : 'riding', tack: kind === 'draft' ? 'harness' : 'saddle', bells: kind === 'draft' && !!W.e.ice }); }
    else if (kind === 'car') { f.o = Vehicles[W.e.ice ? 'sleigh' : 'carriage']({}); f.flames = f.o.lamps.map(n => { const m = new THREE.Mesh(sph(.045, 8), flame); n.add(m); return m; }); f.glow2 = [0, 0, 0, 0]; }
    else {
      const s = f.shape = fresh(SHAPE[kind], 'shape', kind), w = f.wear = fresh(WEAR[env], 'wear', kind), walk = kind === 'walk', coat = s.jacketKind === 'coat', cold = W.e.ice, r = R(), hat = cold ? { none: 'beanie', brim: coat ? 'brim' : 'beanie', cap: 'beanie' }[s.hatKind] || s.hatKind : s.hatKind;
      f.lamp = kind === 'rider' ? s.hatKind === 'helmet' : walk && r < .5; f.lantern = walk && r >= .5 && r < .8; f.poles = walk ? [0, 0, 1, 1, 2][R() * 5 | 0] : 0;
      f.body = { detail: 'near', ...s, hatKind: hat, jacket: coat ? pick(COAT) : w[0], pants: w[1], hat: coat ? shade(w[2], .55) : w[2], pack: walk ? w[3] : null, scarf: cold || coat || R() < .4 ? w[4] || (coat ? w[2] : null) : null, gloves: cold || !walk ? '#2d2a2b' : null, skin: pick(SKIN), hair: pick(HAIR), boots: pick(['#5a3b2a', '#3a2c24', '#6b4a30']), lamp: f.lamp, lantern: f.lantern };
      f.wearing = w;
    }
    f.spent = performance.now() - t; return f;
  }
  function finish(f) { const t = performance.now(); f.o = f.o || Motion.make(Body.make(f.body), { poles: f.poles, cup: f.kind === 'walk' }); f.root = f.o.root; f.root.removeFromParent(); stock[f.kind].push(f); cost[f.kind] = f.spent + performance.now() - t; return f; }
  let plan = null; const make = kind => finish(design(kind)), plot = kind => { plan = design(kind); if (plan.o) { finish(plan); plan = null; } };
  const flame = new THREE.MeshBasicMaterial({ color: 0x1a1410 });
  const drop = f => { if (f.flames) f.flames.forEach(m => { m.removeFromParent(); m.geometry.dispose(); }); f.o.dispose(); };
  function missing() { const n = {}; for (const k of ORDER) { n[k] = (n[k] || 0) + 1; if (k === 'walk' && n[k] > Q.people) continue; if (stock[k].length + out.filter(f => f.kind === k).length < n[k]) return k; } return ''; }
  function build() { if (plan) { if (Body.prepare(plan.body, 2.5)) { finish(plan); plan = null; } return true; } const k = missing(); if (k) { plot(k); return true; } for (const q in stock) { const i = q === 'car' ? -1 : stock[q].findIndex(f => f.used); if (i >= 0) { drop(stock[q].splice(i, 1)[0]); plot(q); return true; } } return false; }
  const have = k => stock[k].length;
  function take(kind) { const a = stock[kind], i = Math.max(0, a.findIndex(f => !f.used)), f = a.splice(i, 1)[0]; out.push(f); f.used = true; f.ready = 9; return f; }
  function put(f) { f.root.removeFromParent(); f.glow[3] = 0; if (f.glow2) f.glow2[3] = 0; out.splice(out.indexOf(f), 1); stock[f.kind].push(f); }
  function dip() { for (const k in stock) for (const f of stock[k]) if (f.ready >= 0 && f.ready < 4) { if (!f.ready) { f.ready = -1; const go = () => { if (f.ready < 0) f.ready = 1; }; api.ahead(f.root).then(go, go); continue; } if (f.ready === 1) { f.root.position.set(H.x + 2, W.Y(H.x) - 5, W.T(H.x) - 2); scene.add(f.root); } if (++f.ready === 4) f.root.removeFromParent(); } }

  const fr = new THREE.Frustum(), pm = new Matrix4(), ball = new THREE.Sphere();
  const seen = (x, d, r) => { ball.center.set(x, W.Y(x) + 1, W.T(x) + d); ball.radius = r; return fr.intersectsSphere(ball); };
  const edge = (side, r) => { let q = Math.min(80, Math.max(5, Math.round(25 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect + 2 * side + r))); while (q < 88 && (seen(H.x + side * q, -1, r) || seen(H.x + side * (q + 4), -1, r))) q++; return q; };

  const rest = () => { const a = hk.act; return a.dur === Infinity ? T0.brk ? T0.left - (T0.stay ? 0 : 15) : 0 : T0.focus ? Math.min(a.dur - a.t, T0.run ? T0.left : 1e9) : 0; };
  const sits = () => !!hk.act && hk.act.st > 0 && hk.act.st < 3;
  const steady = () => hk.act ? sits() ? rest() : 0 : T0.idle ? 1e9 : T0.brk ? T0.left > 25 ? 0 : 1e9 : (T0.camp - hk.x) / TOP;
  const X = { on: false, x: 0, out: false, wait: 0 };
  function crossing() {
    const a = hk.act, camp = T0.camp + (T0.kind === 'stars' && T0.brk ? 3.8 : 0); X.on = false;
    if (a) { X.x = a.x; X.out = a.st === 0; X.wait = a.st === 0 || a.st === 9 ? 0 : a.st === 3 ? Math.max(0, 1.6 - a.k) : rest() + 1.6; X.on = X.wait < 9; }
    else if (camp - hk.x < 6 && (T0.brk ? T0.left > 25 : T0.focus && T0.run)) { X.on = X.out = true; X.x = camp; X.wait = Math.max(0, camp - hk.x) / PACE; }
  }
  function letHim(f, u) {
    f.hurry = false; if (!X.on || X.out && f.d > -.2) return u; const a = (X.x - f.x) * f.dir, m = Math.abs(f.d), hd = Math.abs(H.d), t0 = X.wait + (X.out ? m - hd : hd - m) / AWAY - 1.1, t1 = t0 + 2.2, v = Math.max(f.v, .5); if (t1 < 0) return u;
    if (Math.abs(a) < 1) { if (t0 > 2.5) return u; f.hurry = true; return Math.max(u, 1.35); }
    return a > 0 && (a - 1) / v < t1 + .4 && (a + 1) / v > t0 - .4 ? Math.min(u, Math.sqrt(2 * Math.max(0, a - 1.25))) : u;
  }

  const keep = (d, x) => { const b = 1 - sm(7.6, 7.6 + 5 * Math.max(1, -d), W.river(x)); return b ? mix(d, cl(d, -.75, .75), b) : d; };
  const narrow = (a, b, r) => { for (const x of rivers) if (x > a - r && x < b + r) return true; return false; };
  function inWay(f, r, half, t, g, v) { const s = (g.x - f.x) * f.dir, q = (g.x - r) * f.dir, to = g.dir * f.dir < 0; return s > -f.len - 1 && (Math.abs(q) <= half || (q < 0 ? !to : to && (q - half) / v < t)); }
  function isFree(f, r, half, t) { if (!(f.E.lift && hk.ride) && inWay(f, r, half, t, H, TOP)) return false; for (const g of feet) if (g.E !== f.E && inWay(f, r, half, t, g, Math.max(g.v, .5) * 1.1)) return false; return true; }
  function line(f, u, at, half, v) {
    for (const r of rivers) { const a = (r - f.x) * f.dir - at; if (a < -.7 || a > 9 || f.over === r) continue; if (isFree(f, r, half, (a + at * 2 + f.len) / v)) { if (a < .4) f.over = r; } else u = Math.min(u, Math.sqrt(1.3 * Math.max(0, a - .1))); }
    if (f.over !== null && (f.x - f.over) * f.dir > at + f.len) f.over = null; return u;
  }
  function yieldHorse(f, u) { for (const E of list) if (E.ride) for (const g of E.who) if (g.over !== null) { const a = (g.over - f.x) * f.dir - 21.5; if (a > -.7 && a < 8 && !(g.dir === f.dir && (g.x - f.x) * f.dir > 0)) u = Math.min(u, Math.sqrt(1.3 * Math.max(0, a))); } return u; }

  let go = 0, to = 0;
  function mind(f, g) {
    const a = (g.x - f.x) * f.dir, b = g.d - f.d; if (a > 3 || a < -.9) return;
    if (a > .1 && Math.abs(b) < .66) go = Math.min(go, Math.max(0, g.v * g.dir * f.dir + (a - 1) * 1.1));
    if (a < .95) to = b > 0 || b === 0 && f.k > g.k ? Math.min(to, g.d - .72) : Math.max(to, g.d + .72);
  }
  function room(f, g, far, most) { const a = f.x - g.x, b = f.d - g.d, r = Math.hypot(a, b); if (r < .02 || r >= far) return; const m = Math.min(far - r, most) / r; f.x += a * m; f.d = cl(f.d + b * m, Math.min(f.d, -1.05), Math.max(f.d, .5)); }
  function walk(f, u, d, h) {
    go = letHim(f, u); to = d; mind(f, H); for (const g of feet) if (g !== f) mind(f, g); go = yieldHorse(f, go); to = keep(to, f.x);
    const heads = go > .25 || f.v > .08 ? Math.atan2(f.dir, f.dir * (W.T(f.x + .5) - W.T(f.x - .5))) : null, lost = heads === null ? 0 : Math.abs(bend(f.yaw, heads)); if (lost > .3) go *= cl(1.3 - lost, .06, 1);
    f.v = toward(f.v, go, h * (go > f.v ? f.hurry ? 2.6 : cl(.4 + f.v * .8, .4, .75) : 1.8)); if (f.v < .05 && go < .05) f.v = 0;
    f.s += (cl((to - f.d) * 1.1, -.42, .42) * Math.min(f.v, 1.1) - f.s) * ease(3.5, h); const k = W.T(f.x + .5) - W.T(f.x - .5);
    f.x += f.dir * f.v * h / Math.hypot(1, k); f.d += f.s * h; room(f, H, .64, .4 * h); for (const g of feet) if (g !== f) room(f, g, .58, (f.v ? .3 : .1) * h); const y = f.v > .25 ? Math.atan2(f.dir * f.v, f.dir * f.v * k + f.s) : heads ?? f.face; f.to = y; if (y !== null) { let q = bend(f.yaw, y, f.yr); f.wind = (f.wind || 0) * Math.exp(-h / 30); if (Math.abs(q) > 2.7 && q * f.wind > 0 && Math.abs(f.wind) > 1.2) q -= Math.sign(q) * 2 * Math.PI; f.yr = cl(q * ease(4.5, h) / h, -2.4, 2.4); f.yaw += f.yr * h; f.wind += f.yr * h; } else f.yr = 0;
  }
  const WAYS = [() => [[1.5, 3.1], [1.15, 1.6], [.9, .7]], () => [[2.35, 3], [2.35, .9], [1.95, -.4], [1.13, -.57]], d => d < 0 ? [[2.7, 3], [2.6, .5], [2.2, -1.3], [1, -2.15], [.12, -1.95], [.07, -1.25]] : [[-2.7, 3], [-2.5, .5], [-2.1, -.6], [-1.05, -.68]]];
  const seatOf = i => { const a = SEATS[i]; return [Math.cos(a) * HEARTH, Math.sin(a) * HEARTH]; }, camp = () => list.find(E => E.kind === 'camp') || null, settled = f => f.st === 2 && f.sat > 1.5;
  function gathers(E, x, z) { E.kind = 'camp'; E.move = campers; E.at = [x, z]; E.met = E.bye = E.up = false; E.stay = some(150, 320); E.stand = 0; E.slow = false; E.pace = E.pace || E.v; E.who.forEach((f, i) => { const s = seatOf(i); f.st = 0; f.leg = 0; f.sat = 0; f.low = 0; f.cup = false; f.wait = 0; f.back = .4; f.loop = some(30, 44); f.way = [...WAYS[i](E.dir), s]; f.turn = Math.atan2(-s[0], -s[1]); }); }
  function stroll(f, h) {
    const E = f.E, p = f.way[f.leg], last = f.leg === f.way.length - 1, z = W.T(f.x) + f.d, a = E.at[0] + p[0] - f.x, b = E.at[1] + p[1] - z, r = Math.hypot(a, b); if (last ? r < .02 : r < .42) { if (last) return true; f.leg++; return false; }
    const to2 = Math.atan2(a, b), q = wrap(to2 - f.yaw), dir = last && r < .5 ? to2 : f.yaw + cl(q * ease(4.5, h), -2.6 * h, 2.6 * h); f.yaw += cl(q * ease(4.5, h), -2.6 * h, 2.6 * h); let left = r; for (let i = f.leg + 1; i < f.way.length; i++) left += Math.hypot(f.way[i][0] - f.way[i - 1][0], f.way[i][1] - f.way[i - 1][1]); if (f.st === 4) left = 9;
    const u = Math.min(E.pace, Math.sqrt(1.5 * left) + .03) * cl(1.2 - Math.abs(q) * .8, .15, 1); f.v = toward(f.v, u, h * (u > f.v ? 1 : 2.4)); const s = Math.min(f.v * h, last ? r : 9); f.x += Math.sin(dir) * s; f.d = z + Math.cos(dir) * s - W.T(f.x); return false;
  }
  function campers(E, h) {
    const w = E.who; for (let i = 0; i < w.length; i++) {
      const f = w[i]; if (f.st === 0) { const a = (E.at[0] + f.way[0][0] - f.x) * f.dir; if (a > .5) { let u = E.pace; if (i && w[i - 1].st === 0) u = cl(w[i - 1].v + ((w[i - 1].x - f.x) * E.dir - f.gap) * .6, 0, E.pace * 1.35); walk(f, Math.min(u, Math.sqrt(2 * a) + .5), FILE + f.j, h); continue; } f.st = 1; f.leg = 1; const k = feet.indexOf(f); if (k >= 0) feet.splice(k, 1); }
      if (f.st === 1 && stroll(f, h)) { f.st = 2; f.v = 0; } else if (f.st === 2) { f.v = 0; f.to = f.turn; f.yr = cl(bend(f.yaw, f.turn, f.yr) * ease(3.2, h) / h, -2.4, 2.4); f.yaw += f.yr * h; } else if (f.st === 3) { f.v = 0; f.to = null; if ((f.wait -= h) < 0) { f.st = 4; f.leg = 0; } } else if (f.st === 4 && stroll(f, h)) f.st = 5; else if (f.st === 5) f.v = toward(f.v, 0, h);
    }
    if (w.every(f => f.st === 5)) { E.kind = 'hikers'; E.move = party; for (const f of w) { f.dir = E.dir; f.face = null; f.st = 0; f.low = 0; f.cup = false; f.loose = -.3 + f.j; f.s = 0; feet.push(f); } }
  }
  function gather(E, dt) {
    const w = E.who, a = hk.act, here = !!a && a.kind !== 'hut' && a.st > 0 && a.st < 4 && Math.abs(a.x + HEARTH - E.at[0]) < 1; if (here && a.st === 2) E.met = true;
    if (!here && w.every(f => f.st === 0) && hk.act === null) { E.kind = 'hikers'; E.move = party; return; }
    for (const f of w) {
      if (f.hi === 1 || !(f.st === 2 && (f.hi === 2 || !here && E.met))) greet(f, f, dt); else f.eyes = false; if (f.st !== 2) { f.pose = 'stand'; f.low += (0 - f.low) * ease(3, dt); continue; }
      if (Math.abs(wrap(f.turn - f.yaw)) < .3 || f.sat > 0) f.sat += dt; f.low += ((f.sat > .7 ? 1 : 0) - f.low) * ease(2.2, dt); const u = (f.sat + f.k * 5) % f.loop; f.cup = f.sat > 11 && u > 7; f.pose = f.sat <= 0 ? 'stand' : f.sat < 9 || u < 6.4 ? 'warm' : f.cup && (u > 14 && u < 19 || u > 26 && u < 31) ? 'sip' : 'sit';
    }
    if (E.hosts && !E.told && Math.abs(H.x - E.at[0]) < 14) { E.told = true; say(w.length > 1 ? `${['', 'Two', 'Three'][w.length - 1]} hikers are resting by a fire` : 'Someone is resting by a fire'); }
    if (E.met && here && a.st === 3 && !E.bye) { E.bye = true; w.forEach((f, i) => { if (f.st === 2) hello(f, f, true), f.hiT += i * .35; }); }
    if (E.met && here && a.dur === Infinity && (E.stay -= dt) < 0 && !E.up && rest() > 45 && w.every(settled)) { E.up = true; w.forEach((f, i) => { f.st = 3; f.wait = 2.2 + i * 1.1; f.cup = false; hello(f, f, true); f.way = [...WAYS[i](E.dir).slice().reverse(), [WAYS[i](E.dir)[0][0] + E.dir * .7, 3.75]]; if (E.dir > 0 !== WAYS[i](E.dir)[0][0] > 0) f.way = [...WAYS[i](E.dir).slice().reverse(), [WAYS[i](E.dir)[0][0] + .8, 3.8]]; }); }
  }
  const company = E => { const a = E.who[0]; for (const g of feet) if (g.E !== E && Math.abs(g.x - a.x) < 13) return true; return false; };
  function party(E, h) {
    const w = E.who, crowd = company(E), v = E.dir > 0 && !E.slow ? Math.max(E.v, H.v + .35) : E.away ? .95 : E.v, still = E.stand > 0;
    for (let i = 0; i < w.length; i++) {
      const f = w[i], k = crowd ? 1 : 1 - sm(8, 14, Math.abs(f.x - H.x)); let u = still ? 0 : v * (1 + .04 * Math.sin(E.t * .45 + f.k));
      if (i) u = cl(w[i - 1].v + ((w[i - 1].x - f.x) * E.dir - mix(f.gap, f.file, k)) * .6, still ? 0 : v * .5, v * 1.35);
      if (E.outer && crowd) u = line(f, u, 17.5, 15, v); walk(f, u, mix(f.loose, (E.outer && crowd ? OUTER : FILE) + f.j, k), h);
    }
  }
  const FORM = {
    1: [[[1.05, -.86]], [[.1, -1.02]], [[-1.25, -.5]], [[1.6, -.5]]],
    2: [[[.7, -1], [-1.5, -.45]], [[1.5, -.75], [.15, -1.03]], [[1.8, .35], [.4, -1]], [[.5, -1], [-1.65, .2]]],
    3: [[[2, -.2], [.6, -1], [-1.5, -.45]], [[1.5, -.75], [.15, -1.03], [-1.65, .2]], [[2.1, .35], [.85, -.98], [-1.5, -.6]], [[.6, -1], [-1.45, -.7], [-2.4, .25]]],
    4: [[[2.2, -.1], [.75, -1], [-1.5, -.7], [-2.4, .25]], [[2.7, -.75], [1.8, .3], [.4, -1], [-1.55, -.35]], [[1.6, -.75], [.2, -1.03], [-1.5, -.75], [-2.3, .3]]],
  };
  function group(E, h) {
    const F = FORM[E.n][E.form];
    for (let i = 0; i < E.who.length; i++) {
      const f = E.who[i], s = f.x - H.x; let u, d;
      if (E.going && (f.delay -= h) < 0) { u = E.back && H.v > .3 ? .37 * f.pace : Math.max(E.v, H.v + .4) * f.pace; d = E.back ? s < -1.8 ? f.loose : -.98 : s > 1.8 ? f.loose : -.98; }
      else {
        const p = F[i], sT = p[0] + .16 * Math.sin(E.t * .23 + f.k), e = sT - s; f.hv += (H.v - f.hv) * ease(f.keen, h); u = Math.max(0, f.hv + cl(e * .55, E.ahead && !E.joined ? -.26 : -.4, e > 2.5 ? Math.max(.45, E.v - H.v) : .42)); if (H.v < .06 && e < .7) u = 0;
        d = Math.min(s, sT) < .95 && Math.max(s, sT) > -.95 ? Math.min(p[1], -.98) : s < -6 ? f.loose : p[1] + .06 * Math.sin(E.t * .31 + f.k * 2);
      }
      walk(f, u, E.tight ? Math.max(d, -.78) : d, h);
    }
  }

  const road = (E, x) => W.lane(x) * (E.fire === null ? 1 : sm(5, 13, Math.abs(x - E.fire)));
  const lifted = () => list.find(E => E.lift && E.lift !== 'bye') || null, clear = x => W.lane(x) < -1.84;
  const fit = () => T0.focus && T0.run && !T0.scrub && !hk.act && !hk.ride && !Kit.item && !Scene.ahead, suits = () => fit() && T0.left > 330 && T0.camp - H.x > 150 && W.total * .82 - H.x > 135;
  function ferry(E, f) {
    const a = H.x - f.x; if (E.lift === 'come') { if (!fit() || a < 2.5 || E.late && E.t - E.late > 50) { E.lift = 'bye'; return E.v; } if (a < 8.5 && clear(H.x) && clear(H.x + 1.6)) { E.lift = 'call'; E.at = H.x + 1; say(W.e.ice ? 'The rider stops and offers you a lift through the snow' : 'The rider stops and offers you a lift'); hello(f.men[0], f, true); } else if (a < 9) { E.late ||= E.t; return Math.min(E.v, Math.max(0, H.v + (a - 7.5) * .5)); } }
    if (E.lift === 'come' || E.lift === 'bye') return E.v; if (E.lift === 'call') return Math.min(E.v, Math.sqrt(1.7 * Math.max(0, E.at - f.x - .02)) + .02); return E.lift === 'go' && T0.run ? RIDE : 0;
  }
  function ride(E, h) {
    for (let i = 0; i < E.who.length; i++) {
      const f = E.who[i]; let u = E.v * (1 + .03 * Math.sin(E.t * .3 + f.k)); if (i) { const l = E.who[i - 1]; u = cl(l.v + ((l.x - f.x) * f.dir - f.gap) * .5, 0, E.v * 1.15); }
      for (const o of list) if (o !== E && o.ride) for (const g of o.who) { const a = (g.x - f.x) * f.dir - g.len - 3; if (a > -4 && a < 12) u = Math.min(u, Math.max(0, g.v + a * .4)); }
      u = line(f, u, 24, 21, E.v); if (E.lift) u = Math.min(u, ferry(E, f)); f.v = toward(f.v, u, h * (u > f.v ? .5 : 1)); if (f.v < .06 && u < .06) f.v = 0; if (!f.v) continue;
      const x = f.x, z = f.z; f.x += f.dir * f.v * h / Math.hypot(1, W.T(x + .5) - W.T(x - .5)); f.d = road(E, f.x); f.z = W.T(f.x) + f.d; f.yaw += wrap(Math.atan2(f.x - x, f.z - z) - f.yaw) * ease(7, h);
      if (f.car) { const a = f.x - f.cx, b = f.z - f.cz, l = Math.hypot(a, b) || 1, k = 1 - f.car.o.reach / l; f.cx += a * k; f.cz += b * k; f.cyaw = Math.atan2(f.x - f.cx, f.z - f.cz); }
    }
  }

  const NEAR = { p: new Vector3(), greet: false }, gaze = { f: null, t: 0, rest: 0 }; let reply = -9;
  function hello(p, f, wave) { p.hi = 1; p.how = wave ? 'wave' : 'nod'; p.hiT = wave ? some(1.7, 2.4) : .9; if (wave && reply < -4) reply = 2.3; emit('hello', f.x, f.z, f.v, p.how); }
  function greet(p, f, dt) {
    const dx = f.x - H.x, r = Math.hypot(dx, f.d - H.d), a = -dx * f.dir, far = H.d < -3 ? 1.7 : 0, meets = f.dir < 0 || H.v < .1; p.eyes = r < p.sight + far && a > -1.3 && (p.hi < 2 || a > .4);
    if (!p.hi && p.polite && (meets ? r < p.at + far && a > .6 : Math.abs(dx) < 1.3 - p.late)) hello(p, f, p.waves); if (p.hi === 1) { p.eyes = true; if ((p.hiT -= dt) < 0) p.hi = 2; }
    if (p.eyes) p.look.copy(H.head);
  }
  function talk(E, dt) {
    const w = E.who, n = w.length, all = E.kind === 'group' || E.kind === 'camp' && E.met && sits() ? n + 1 : n; if (all < 2) return; if ((E.turn -= dt) < 0) { E.turn = some(2.5, 6.5); E.speaker = Math.random() * all | 0; }
    for (let i = 0; i < n; i++) {
      const f = w[i]; if ((f.glance -= dt) < 0) { f.glance = some(1.1, 3.4); f.at2 = Math.random() < .58 ? E.speaker !== i ? E.speaker : (i + 1 + (Math.random() * (all - 1) | 0)) % all : -1; }
      if (f.eyes || f.at2 < 0 || E.kind === 'camp' && f.st !== 2) continue; const g = f.at2 < n ? w[f.at2] && w[f.at2].head : H.head; if (g && g !== f.head && Math.abs(wrap(Math.atan2(g.x - f.x, g.z - f.z) - f.yaw)) < 1.8) { f.look.copy(g); f.eyes = true; }
    }
  }
  function attention(dt) {
    reply -= dt; gaze.t -= dt; let best = null, score = 9;
    for (const E of list) for (let i = 0; i < E.who.length; i++) { const f = E.who[i], along = E.kind === 'group' && E.joined && !E.going || E.kind === 'camp' && E.who[i].st === 2; if (E.lift && hk.ride && hk.ride.up) continue; for (const p of f.men) {
      const a = p.head.x - H.head.x, b = p.head.z - H.head.z, r = Math.hypot(a, b); if (r > (H.d < -3 ? 8 : 6.4) || Math.abs(wrap(Math.atan2(a, b) - hk.yaw)) > 1.9 || along && i !== E.speaker) continue;
      const s = r - (p.hi === 1 ? 9 : 0) - (p === gaze.f ? 2 : 0); if (s < score) { score = s; best = p; }
    } }
    if (best && best.hi !== 1 && reply < 0) { if (gaze.f && gaze.t < 0) { gaze.f = null; gaze.rest = some(2.5, 6); } if ((gaze.rest -= dt) > 0) best = null; }
    if (best && best !== gaze.f) { gaze.f = best; gaze.t = some(2.6, 4.6); } if (!best) gaze.f = null;
    if (best) { NEAR.p.copy(best.head); NEAR.p.y -= 1.6; NEAR.greet = reply > 0 && reply < 1.8; } api.near = best ? NEAR : null;
  }
  const P = { dx: 0, dz: 0, v: 0, kind: '' };
  function emit(n, x, z, v, kind) { P.dx = x - H.x; if (Math.abs(P.dx) > 34) return; P.dz = z - W.T(H.x) - H.d; P.v = v; P.kind = kind; snd(n, P); }

  const S = { v: 0, pose: 'stand', ground: null, look: null, wave: false, wind: 0, hold: '' }, SH = { v: 0, ground: null, wind: 0, look: null, wait: false }, SV = { v: 0, ground: null };
  function pose(p, f, what, dt) { const lit = glow;
    S.v = f.v; S.pose = what; S.look = p.eyes ? p.look : null; if (p.hi === 1 && p.how === 'nod') p.look.y -= 1.3 * Math.sin(Math.PI * cl(p.hiT / .9)); S.wave = p.hi === 1 && p.how === 'wave'; S.hold = p.cup ? 'cup' : p.st === 2 && p.low > .02 ? '' : p.poles ? 'poles' : ''; S.back = p.st === 2 || p.st === 3 ? .4 : 0; S.offer = !!p.offer; S.to = p === f && f.v < .12 && f.to != null && Math.abs(bend(f.yaw, f.to)) > .3 ? f.to : undefined; p.o.step(dt, S);
    if (p.lamp) { const glow = lit * (1 - (p.low || 0)); p.o.body.lens.material.color.setRGB(.1 + 8.9 * glow, .1 + 7.5 * glow, .1 + 4.9 * glow); if (glow > .01) { p.o.body.bones.lamp.getWorldPosition(_v); p.glow[0] = _v.x + Math.sin(f.yaw) * .9; p.glow[1] = _v.y - .5; p.glow[2] = _v.z + Math.cos(f.yaw) * .9; } p.glow[3] = 1.15 * glow; }
    if (p.lantern) { const k = .06 + .94 * glow; p.o.body.lantern.material.color.setRGB(5.5 * k, 2.7 * k, .8 * k); if (glow > .01) { p.o.body.lantern.getWorldPosition(_v); p.glow[0] = _v.x; p.glow[1] = _v.y + .1; p.glow[2] = _v.z + .4; } p.glow[3] = 1.1 * glow; }
  }
  function show(E, f, dt) {
    if (!E.ride) { const r = f.root; f.z = W.T(f.x) + f.d; r.position.set(f.x, W.walk(f.x, f.z), f.z); r.rotation.y = f.yaw; { const q = f.low || 0; f.head.set(f.x - .4 * q * Math.sin(f.yaw), r.position.y + mix(1.6, 1.08, q) * f.shape.size, f.z - .4 * q * Math.cos(f.yaw)); } return pose(f, f, f.v ? 'stand' : f.pose, dt); }
    const r = f.horse.root; r.position.set(f.x, W.walk(f.x, f.z), f.z); r.rotation.y = f.yaw;
    if (f.car) { const c = f.car.root; c.position.set(f.cx, W.walk(f.cx, f.cz), f.cz); c.rotation.y = f.cyaw; SV.v = f.v; f.car.o.step(dt, SV); }
    for (const p of f.men) { p.o.body.bones.head.getWorldPosition(p.head); pose(p, f, p.pose, dt); }
    SH.v = f.v; SH.wait = !f.v; f.peek -= dt; if (f.peek < -9) f.peek = some(1.5, 3); SH.look = f.peek > 0 && Math.abs(f.x - H.x) < 7 ? H.head : null; f.horse.o.step(dt, SH);
    if ((f.snort -= dt) < 0) { f.snort = f.v ? some(9, 26) : some(4, 10); emit('snort', f.x + f.dir * 1.4, f.z, f.v, ''); }
    if (f.car) { if ((f.roll += dt) > .1) { f.roll = 0; emit('coach', f.cx, f.cz, f.v, f.car.o.kind); } if (glow > .01) f.car.o.lamps.forEach((n, i) => { n.getWorldPosition(_v); const g = i ? f.car.glow2 : f.car.glow; g[0] = _v.x; g[1] = _v.y; g[2] = _v.z; }); f.car.glow[3] = f.car.glow2[3] = 1.7 * glow; }
  }
  function live(E, dt) {
    E.t += dt; const w = E.who; if (E.kind === 'camp') { gather(E, dt); return talk(E, dt); }
    for (const f of w) for (const p of f.men) { if (E.kind !== 'group' || !E.joined || p.hi === 1) greet(p, f, dt); else p.eyes = false; }
    if (E.lift && E.lift !== 'come' && E.lift !== 'bye') { const p = w[0].men[0], up = hk.ride && hk.ride.up; p.eyes = !up || E.t % 13 < 2.2; if (p.eyes) p.look.copy(H.head); }
    if (!E.ride) talk(E, dt);
    if (E.slow) { E.idle = H.v < .05 ? E.idle + dt : 0; E.away = E.idle > 22 && w[0].x > H.x; if (E.away) E.stand = 0; if (E.stand > 0) { E.stand -= dt; for (const f of w) { f.face = Math.PI - .3 * f.dir + f.j * 3; f.pose = f.k > 3 && E.stand > 1 ? 'look' : 'stand'; } } else if (!E.away && (E.stroll -= dt) < 0) { E.stroll = some(14, 26); if (Math.abs(w[0].x - H.x) > 4 && W.river(w[0].x) > 9) E.stand = some(7, 13); } }
    if (E.kind !== 'group') return;
    const still = H.v < .05 && w.every(f => !f.v); if (!E.joined) E.joined = E.t > 8 && w.every((f, i) => Math.abs(f.x - H.x - FORM[E.n][E.form][i][0]) < .9) || E.t > (E.ahead ? 210 : 70), E.joined && E.ahead && say(`${E.n > 1 ? 'They walk' : 'The hiker walks'} along with you for a while`);
    else if (!E.going) { E.left -= dt; if ((E.shift -= dt) < 0 && !still) { E.shift = some(18, 38); E.form = (E.form + 1 + (Math.random() * (FORM[E.n].length - 1) | 0)) % FORM[E.n].length; } }
    E.tight = false; for (const o of list) if (o !== E && (o.ride || o.outer)) for (const f of o.who) if (Math.abs(f.x - H.x) < 11 + f.len) E.tight = true;
    E.still = still ? E.still + dt : 0; for (const f of w) { f.pose = 'stand'; if (E.still > f.keen * .6) { const chat = f.k > 4.4; f.face = chat ? Math.atan2(H.x - f.x, W.T(H.x) + H.d - f.z) : Math.PI - .5 + (f.k - 2.2) * .25; if (!chat && f.k > 1.6 && E.still > f.keen + 1) f.pose = 'look'; } }
    E.idle = T0.run ? 0 : E.idle + dt; const off = hk.act || T0.brk || T0.idle, camp = T0.focus && T0.run && T0.left < 6;
    if (E.ahead && E.left < 0 && narrow(H.x - 4, H.x + 24, 9)) E.left = 3;
    if (!E.going && (off || camp || E.idle > E.patience || E.joined && E.left < 0 && !list.some(o => o.ride))) { E.going = true; E.back = E.ahead && !off && !camp && T0.run && Math.random() < .75; w.forEach((f, i) => { f.delay = off ? 0 : .9 + i * .35 + some(0, .3); f.hi = 0; f.polite = true; f.late = 0; f.waves = f.poles < 2; f.face = null; if (f.x > H.x || E.back) hello(f, f, f.waves); }); }
  }
  const gone = (f, dt) => { if (f.E.lift && f.E.lift !== 'bye') return false; const s = f.x - H.x, tail = f.x - f.dir * f.len, r = s > 0 ? f.shadow : 3; if (seen(f.x, f.d, r) || f.len && seen(tail, f.d, r)) { f.away = 0; return false; } f.away += dt; const E = f.E, nearing = (E.slow || E.ahead) && f.dir > 0 ? s > 0 && !E.going : s * f.dir < 0; return nearing ? f.away > 150 || f.away > 5 && Math.abs(s) > 75 : Math.abs(s) > 26 + f.len || f.away > 70; };
  function leave(E, f) { if (E.ride) { for (const p of f.men) { p.offer = false; put(p); } if (f.car) put(f.car); put(f.horse); } else { put(f); f.low = 0; f.cup = false; f.st = 0; const i = feet.indexOf(f); if (i >= 0) feet.splice(i, 1); } }

  const count = () => { let n = 0; for (const f of out) if (f.kind !== 'car') n++; return n; };
  function abreast(x1, v1, l1, x2, v2, l2) { const g = x2 - x1, w = v2 - v1, e = l1 + l2 + 3; if (Math.abs(w) < .12) return Math.abs(g) < e ? [-1e9, 1e9] : null; const a = (-g - e) / w, b = (-g + e) / w, t1 = Math.max(0, Math.min(a, b)), t2 = Math.max(a, b); return t2 < 0 ? null : [Math.min(x1 + v1 * t1, x1 + v1 * t2) - 3, Math.max(x1 + v1 * t1, x1 + v1 * t2) + 3]; }
  function sketch(kind, tries) {
    const lift = kind === 'lift'; if (lift) { if (list.length || !suits()) return null; kind = 'rider'; } const walks = T0.focus && T0.run && !hk.act, left = Q.people - count(), ahead = kind === 'friend' && walks && T0.left > 240 && !list.some(E => E.kind === 'group'), along = kind === 'group' && walks && T0.left > 45 || ahead, c = { kind: along ? 'group' : kind === 'group' || kind === 'friend' ? 'hikers' : kind, ahead, ride: kind === 'rider' || kind === 'coach', dir: R() < .5 ? -1 : 1, slow: false, outer: false, fire: null, n: 1, len: 0, shadow: 5.5 };
    const one = ['A', 'Two', 'Three'], be = n => n > 1 ? 'are' : 'is'; c.side = -c.dir;
    if (c.kind === 'hikers') {
      const r = R(); c.n = kind === 'group' ? 3 : r < .4 ? 1 : r < .8 ? 2 : 3; c.v = walks ? range(.85, 1.28) : range(.85, 1.1); const q = R(); let how = 'passing by';
      if (walks) { if (q < .5 && kind !== 'friend') { c.dir = -1; how = 'coming your way'; } else if (q < .72 && kind !== 'friend') { c.dir = 1; c.v = range(1.12, 1.4); how = 'catching up with you'; } else { c.dir = 1; c.slow = true; c.v = range(.42, .5); c.n = Math.min(c.n, 2); how = 'strolling ahead of you'; } }
      c.side = c.slow ? 1 : -c.dir; c.n = Math.min(c.n, left, have('walk')); c.len = (c.n - 1) * 1.7; c.text = kind === 'group' && c.n > 2 ? 'A group is passing by' : `${one[c.n - 1]} ${c.n > 1 ? 'hikers' : 'hiker'} ${be(c.n)} ${how}`; if (c.n < 1) return null;
    } else if (ahead) { c.dir = 1; c.side = 1; c.v = range(1.1, 1.3); c.n = Math.min(R() < .55 ? 1 : 2, left, have('walk')); c.len = (c.n - 1) * 1.05; c.text = c.n > 1 ? 'You are catching up with two hikers' : 'You are catching up with a hiker'; if (c.n < 1) return null; }
    else if (along) { c.dir = 1; c.side = -1; c.v = range(1.25, 1.42); c.n = Math.min(2 + (R() * 3 | 0), left, have('walk')); c.len = (c.n - 1) * 1.05; c.text = 'A group joins you for a while'; if (c.n < 2) return null; }
    else {
      const trot = R() < (walks ? .55 : .2) || walks && c.dir > 0, coach = kind === 'coach', how = !walks || c.dir > 0 ? 'passing by' : 'coming your way'; c.shadow = 7.5;
      if (coach) { c.n = Math.min(1 + (R() * 3 | 0), left - 2, have('seat')); c.v = trot ? range(2.15, 2.4) : range(1.6, 1.7); c.len = 4.6; if (c.n < 1 || !have('draft') || !have('car') || !have('driver')) return null; c.text = `A ${W.e.ice ? 'sleigh' : 'carriage'} is ${how}`; }
      else { c.n = Math.min(R() < .68 ? 1 : 2, left >> 1, have('rider'), have('horse')); c.v = trot ? range(2.3, 2.9) : range(1.45, 1.65); c.len = 1.2 + (c.n - 1) * 4; if (c.n < 1) return null; if (lift) { c.n = 1; c.len = 1.2; c.dir = 1; c.side = -1; c.v = range(2.2, 2.5); c.lift = 'come'; c.text = 'A rider is catching up with you'; } else c.text = `${one[c.n - 1]} ${c.n > 1 ? 'riders' : 'rider'} ${be(c.n)} ${how}`; }
    }
    const far = edge(c.side, c.side > 0 ? c.shadow : 4.5), right = c.side > 0 ? far : edge(1, c.shadow), x = c.x = H.x + c.side * (far + (c.slow || ahead ? c.len : 0)), sit = sits(), v = sit || T0.idle ? 0 : TOP; if (far > 86) return null;
    if (H.x + right + (c.dir > 0 ? 8 : c.len) > W.total + 2 || c.ride && H.x + right + (c.dir > 0 ? 36 : c.len + 2) > W.total * .82) return null;
    const together = list.some(E => E.kind === 'group'), till = c.dir < 0 ? H.x + v * (far + c.len + 3) / (c.v + v) : H.x + (c.v > v ? v * (far + c.len + 3) / (c.v - v) : 0);
    if (c.ride) { if (narrow(H.x - (together ? 7 : 4), till + (together ? 7 : 4), together ? 21 : 17.5) || steady() < (far + c.len + 15) / (c.dir < 0 ? c.v : c.v - v) + 3) return null; if (sit) c.fire = hk.act.x; }
    else if (tries < 6 && !c.slow && !along && narrow(H.x, till, 9)) return null;
    for (const E of list) {
      const l = E.who[E.who.length - 1], m = abreast(E.who[0].x, E.dir * (E.kind === 'group' ? PACE : E.kind === 'camp' ? 0 : E.v), E.len, x, c.dir * c.v, c.len);
      if (c.ride && E.ride) { if (E.dir !== c.dir || (l.x - x) * c.dir < l.len + 9) return null; c.v = Math.min(c.v, E.v); }
      else if (E.kind === 'group' && (!E.joined || E.going) || along && E.ride) return null;
      else if (c.ride || E.ride) { if (m && (narrow(m[0], m[1], 23) || c.fire !== null && m[0] < c.fire + 16 && m[1] > c.fire - 16)) return null; }
      else { if (m && narrow(m[0], m[1], 18)) return null; if (along) E.outer = true; else c.outer = true; }
    }
    return c;
  }
  function begin(c) {
    const E = Object.assign(c, { who: [], t: 0, turn: some(1, 4), speaker: 0, stand: 0, stroll: some(4, 16), joined: false, going: false, form: 0, shift: some(18, 34), left: c.ahead ? some(90, 240) : some(150, 300), patience: some(13, 22), idle: 0, still: 0, tight: false, move: c.ride ? ride : c.kind === 'group' ? group : party });
    const man = (p, i) => Object.assign(p, { eyes: false, hi: 0, hiT: 0, how: '', polite: !i || R() < .75, waves: p.poles < 2 && R() < .65, at: range(3.6, 5.4) + (c.ride ? 1.2 : 0), sight: range(5.6, 6.8) + (c.ride ? 1 : 0), late: i * .5, k: R() * 6.28, glance: some(0, 2), at2: -1 });
    for (let i = 0; i < c.n; i++) {
      if (c.kind === 'coach' && i) break; const b = c.dir * (c.ride ? i * 4 : i * (along(c) ? 1.05 : 1.7)), base = { E, x: c.x - b, d: 0, v: c.v, dir: c.dir, yaw: c.dir * Math.PI / 2, len: 0, over: null, away: 0, shadow: c.shadow };
      if (c.ride) {
        const coach = c.kind === 'coach', f = Object.assign(base, { k: R() * 6.28, horse: take(coach ? 'draft' : 'horse'), car: coach ? take('car') : null, men: [], len: 1.2, gap: range(3.6, 4.4), peek: some(-8, 2), snort: some(3, 12), roll: 0 }); f.d = road(E, f.x); f.z = W.T(f.x) + f.d; f.horse.o.reset(); scene.add(f.horse.root);
        const sitDown = (kind, pose, node, j) => { const p = man(take(kind), j); p.pose = pose; node.add(p.root); p.root.position.set(0, 0, 0); p.root.rotation.set(0, 0, 0); p.o.reset(); f.men.push(p); return p; };
        if (coach) { const o = f.car.o; f.len = o.reach + 1.7; f.cx = f.x - c.dir * o.reach; f.cz = W.T(f.cx) + road(E, f.cx); f.cyaw = Math.atan2(f.x - f.cx, f.z - f.cz); scene.add(f.car.root); o.reset(); sitDown('driver', 'drive', o.seats[0], 9).waves = false; for (let j = 0; j < c.n; j++) { const p = sitDown('seat', 'passenger', o.seats[[2, 3, 1][j]], j); p.polite = p.waves = true; } o.connect(f.horse.o); }
        else sitDown('rider', 'ride', f.horse.o.saddle, 0);
        const B = f.men[0].o.body.bones; if (f.horse.o.reins) f.horse.o.reins(B.gripL, B.gripR); let n = 0; f.horse.o.onHoof = (q, x, z, yaw) => { Tracks.add(Tracks.HOOF, 1, x, z, yaw); emit('hoof', x, z, f.v, coach ? 'harness' : 'saddle'); if (coach && W.e.ice && ++n % 2) emit('bells', f.x, f.z, f.v, ''); }; E.who.push(f); if (coach) E.len = f.len; S.wind = SH.wind = U.uWind.value; show(E, f, .016);
      } else {
        const f = man(take('walk'), i), pair = i % 2; Object.assign(f, base, { s: 0, hurry: false, face: null, pose: 'stand', men: [f], j: range(-.08, .08), loose: pair ? -1 : range(-.32, -.18), gap: pair ? range(.15, .5) : 1.5, file: range(1.45, 1.8), hv: PACE, keen: range(1.3, 2.6), pace: 1 - i * .02, delay: 0 }); if (c.n === 1) f.loose = range(-.5, -.25); f.d = keep(f.loose, f.x);
        f.o.onStep = (side, x, z, yaw) => { Tracks.add(Tracks.BOOT, side === 'L' ? 1 : -1, x, z, yaw); emit('step', x, z, f.v, ''); }; scene.add(f.root); feet.push(f); E.who.push(f); f.o.reset(); const n = R() * 9 | 0, x = f.x; for (let q = n; q >= 0; q--) { f.x = x - f.dir * f.v * q * .1; S.wind = U.uWind.value; show(E, f, .1); }
      }
    }
    const a = hk.act, joins = !c.join && c.kind === 'hikers' && sits() && a.kind !== 'hut' && !camp() && rest() > 55 && Math.random() < .6; list.push(E); if (joins) { c.join = [a.x + HEARTH, W.T(a.x) - 4.9]; c.text = c.n > 1 ? `${['', 'Two', 'Three'][c.n - 1]} hikers come over to your fire` : 'A hiker comes over to your fire'; } if (c.join) gathers(E, ...c.join); if (c.text) say(c.text); return E;
  }
  const free = n => Math.min(n, Q.people - count(), have('walk')), crowd = () => { const r = Math.random(); return r < .45 ? 1 : r < .82 ? 2 : 3; }, plain = c => Object.assign({ kind: 'hikers', ride: false, ahead: false, slow: false, outer: false, fire: null, len: (c.n - 1) * 1.7, shadow: 5.5, side: -c.dir, v: c.pace, text: '' }, c);
  function invite(x, z) {
    if (!W || camp() || list.length > 1) return false; const n = free(crowd()), dir = W.total - x < 45 || Math.random() < .5 ? 1 : -1, far = edge(-dir, dir < 0 ? 5.5 : 4.5); if (n < 1 || far > 86) return false; R = rng(++seed);
    begin(plain({ n, dir, pace: range(1.08, 1.24), x: H.x - dir * (far + 1), join: [x, z], text: n > 1 ? `${['', 'Two', 'Three'][n - 1]} hikers come over to your fire` : 'A hiker comes over to your fire' })); return true;
  }
  function host(x, z, far) {
    if (!W || camp() || list.length > 1) return false; H.x = hk.x; const n = free(crowd()), side = x > H.x ? 1 : -1; if (n < 1 || far && (seen(x, -4.9, 4) || Math.abs(x - H.x) < 12)) return false; R = rng(++seed);
    const E = begin(plain({ n, dir: Math.random() < .5 ? 1 : -1, pace: range(1.05, 1.2), x, join: [x, z] })); E.hosts = true; E.who.forEach((f, i) => { const s = seatOf(i), k = feet.indexOf(f); if (k >= 0) feet.splice(k, 1); f.dir = -side; f.x = x + s[0]; f.d = z + s[1] - W.T(f.x); f.yaw = f.turn; f.st = 2; f.sat = some(12, 40); f.low = 1; f.v = 0; f.pose = 'sit'; f.o.reset(); for (let q = 0; q < 3; q++) show(E, f, .1); }); return true;
  }
  const along = c => c.kind === 'group';

  let wait = 50, calm = 40, was = false, last = '', tryT = 0, extra = 1e9, tries = 0, given = '';
  const kindly = k => { const key = T0.round + ':' + W.e.id; if (k !== 'rider' && !(k && T0.tx - H.x > 26) || given === key || !suits() || !(Math.random() < (T0.tx - H.x > 26 ? .75 : .45))) return k; given = key; return 'lift'; };
  function choose(quiet) {
    const p = H.x / W.total, dark = lv.night, bad = Math.max(lv.rain, lv.snow, lv.mist * .5, lv.wind * .4), high = sm(.84, .96, p), id = W.e.id, low = p < .8 ? 1 : 0, w = {
      hikers: 5 * (1 - .6 * bad) * (1 - .55 * dark) * (1 - .8 * high), friend: quiet || T0.left < 300 ? 0 : 2.6 * (1 - .7 * bad) * (1 - .7 * dark) * (1 - sm(.75, .92, p)), group: quiet || T0.left < 260 ? 0 : 2 * (1 - .8 * bad) * (1 - .75 * dark) * (1 - sm(.7, .88, p)),
      rider: low * (id === 'winter' ? 1.3 : id === 'coast' ? 1.8 : 2.2) * (1 - .6 * bad) * (1 - .5 * dark), coach: low * (id === 'winter' ? 2.4 : id === 'coast' ? 1.2 : 1.8) * (1 - .4 * bad) * (1 + .9 * dark), '': 1.6 * dark + 2.4 * bad + 3 * high };
    w[last] *= last === 'hikers' ? .8 : .3; let r = Math.random() * Object.values(w).reduce((a, b) => a + b); for (const k in w) if ((r -= w[k]) <= 0) return k; return '';
  }
  function schedule(dt) {
    if (api.hold || lifted()) return; const walks = T0.focus && T0.run, awake = walks || T0.brk; if (walks && !was) { if (was === null) wait = some(24, 50); was = true; } if (T0.idle) was = null;
    if (!list.length && !asked.length) { if (awake) { if ((wait -= dt) < 0) { const k = kindly(choose(false)); wait = some(38, 95); if (k) { asked.push(k); last = k === 'lift' ? 'rider' : k; } } } else if ((calm -= dt) < 0) { calm = some(80, 190); const k = choose(true); if (k) asked.push(last = k); } }
    if (list.length === 1 && list[0].kind === 'group' && list[0].joined && !list[0].going && !asked.length) { if (extra > 1e8) extra = Math.random() < .65 ? some(16, 70) : 1e8; if ((extra -= dt) < 0) { extra = 1e8; asked.push(Math.random() < .6 || H.x / W.total > .75 ? 'hikers' : 'rider'); } } else extra = 1e9;
    if (asked[0] === 'lift' && !list.length && (tries += dt) > 10) { tries = 0; asked[0] = 'rider'; } if (asked.length && (tryT -= dt) < 0) { tryT = .4; R = rng(++seed); for (let i = 0; i < 9; i++) { const c = list.length < 2 && sketch(asked[0], i); if (c) { begin(c); asked.shift(); tries = 0; break; } } }
  }

  const cast = [], lamps = [], api = {
    ahead: () => Promise.resolve(), spares: () => Object.values(stock).flatMap(a => a.map(f => f.root)),
    kinds, SEATS, invite, host, edge, get lift() { return lifted(); }, farewell(E) { const f = E.who[0]; f.men[0].hi = 0; reply = -9; hello(f.men[0], f, true); }, near: null, get camp() { return camp(); }, get hearth() { const E = camp(); return E && E.who.some(f => f.st > 0 && f.st < 4) ? E.at : null; }, hold: false, get alone() { return !list.length && !asked.length; },
    init(o) { ({ scene, cam, say, snd } = o); },
    world(w, h, t0, l) {
      api.clear(); W = w; hk = h; T0 = t0; lv = l; rivers = []; for (let x = w.start - 90; x < Math.min(w.total, w.start + w.R * w.L) + 90; x += 20) { const a = w.river(x), r = w.river(x + 1) < a ? x + a : x - a; if (a < 80 && !rivers.some(q => Math.abs(q - r) < 1)) rivers.push(r); }
      S.ground = SH.ground = SV.ground = w.walk; was = null; calm = some(25, 60); H.x = 0;
      if (env !== w.e.id || tier !== Q.tier) { for (const k in stock) { stock[k].forEach(drop); stock[k].length = 0; } env = w.e.id; tier = Q.tier; plan = null; }
      const t = performance.now(); for (let k = missing(); k && performance.now() - t + (cost[k] || 45) < 230; k = missing()) make(k);
    },
    clear() { for (const E of list) for (const f of E.who) leave(E, f); list.length = asked.length = feet.length = 0; api.near = null; gaze.f = null; gaze.rest = 0; reply = -9; wait = some(35, 70); },
    force(kind, h, t) {
      if (!W || asked.includes(kind)) return !!W; hk = h; T0 = t; const far = W.total - hk.x, ride = kind === 'rider' || kind === 'coach'; if (kind === 'lift') { if (list.length || asked.length || !suits()) return false; } else if (lifted()) return false; if (list.length > 1 || far < 45 || ride && hk.x + 60 > W.total * .82 || (kind === 'group' || kind === 'friend') && list.some(E => E.kind === 'group')) return false; asked.push(kind); tryT = 0; return true;
    },
    get busy() { return list.some(E => E.kind !== 'group' && E.kind !== 'camp' && E.who.some(f => { const a = (H.x - f.x) * f.dir; return a > -f.len - 2 && a < (E.ride ? 34 : 5); })); },
    step(dt, h, t, l) {
      if (!W) return; hk = h; T0 = t; lv = l; fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const n = Math.ceil(dt / .1), q = dt / n, x0 = list.length ? H.x : hk.x, d0 = H.d, d1 = hk.off * -4.9; H.v = hk.act ? 0 : hk.v; crossing(); S.wind = SH.wind = U.uWind.value;
      glow += (Math.max(sm(.25, .6, lv.night), sm(.35, .75, Math.max(lv.rain, lv.snow, lv.mist * .8))) - glow) * ease(.9, dt); flame.color.setRGB(.1 + 8 * glow, .07 + 4.2 * glow, .05 + 1.4 * glow);
      for (let i = 1; i <= n; i++) { H.x = mix(x0, hk.x, i / n); H.d = mix(d0, d1, i / n); for (const E of list) E.move(E, q); }
      H.x = hk.x; H.d = d1; const z = W.T(H.x) + H.d; H.head.set(H.x, W.walk(H.x, z) + (sits() ? 1.1 : hk.ride && hk.ride.up ? 1.6 + .85 * hk.ride.e : 1.6), z);
      for (let i = list.length - 1; i >= 0; i--) { const E = list[i]; live(E, dt); for (let j = E.who.length - 1; j >= 0; j--) { const f = E.who[j]; show(E, f, dt); if (gone(f, dt)) { leave(E, f); E.who.splice(j, 1); } } if (!E.who.length) list.splice(i, 1); }
      attention(dt); dip(); schedule(dt); if (!list.length || asked.length && !have('walk')) build();
    },
    get beside() { return list.some(E => E.who.some(f => Math.abs(f.x - H.x) < .85 + f.len && f.d < H.d - .1 && f.d > -2.6)); },
    cast() { cast.length = 0; if (W) for (const E of list) if (E.kind !== 'camp') { const f = E.who[0]; if (f) cast.push({ dx: f.x - H.x, dir: f.dir, v: f.v, ride: E.ride, along: E.kind === 'group' && E.joined && !E.going || !!E.lift && E.lift !== 'come' && E.lift !== 'bye', p: f.men[0].head, kind: E.kind }); } return cast; },
    lights() { lamps.length = 0; if (glow > .01) for (const f of out) { if (lamps.length < 4 && f.glow[3] > .01) lamps.push(f.glow); if (f.glow2) lamps.push(f.glow2); } return lamps; },
  };
  return api;
})();
