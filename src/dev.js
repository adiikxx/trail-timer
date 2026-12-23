window.find = (kind, from = 60) => { const w = trail.Scene.world; for (let x = from; x < w.total; x += 4) { if (w.near(kind, x) < 3) return x / w.total; } return null; };
window.shots = async (list, cols = 2) => {
  const { Scene, Timer } = trail, src = document.getElementById('view'); document.getElementById('sheet')?.remove(); const n = list.length, rows = Math.ceil(n / cols), c = document.createElement('canvas'), cw = innerWidth / cols, ch = innerHeight / rows, k = 1.5; c.id = 'sheet'; c.width = innerWidth * k; c.height = innerHeight * k; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99;background:#000'; const g = c.getContext('2d'); document.body.append(c);
  window.__t = window.__t || performance.now() + 1e7; const warp = (n, dt = 400) => { for (let i = 0; i < n; i++) { __t += dt; Scene.sim(__t); } };
  for (let i = 0; i < n; i++) {
    const s = list[i], J = trail.Journey, r = s.r ?? Math.max(0, ['winter', 'coast', 'autumn'].indexOf(s.env)); const key = r + ':' + (s.u || 0); if (key !== window.__e || s.find) { J.S.r = r; J.S.p[r] = (s.u || 0) * J.LEN; Timer.reset(); trail.lay(); await trail.rebuild(); if (s.find) { const p = find(s.find, s.from); J.S.p[r] = Math.max(0, p - .02) * J.LEN; trail.lay(); await trail.rebuild(); s.phase = 'focus'; s.f = .15; } window.__e = key; }
    for (const q in Scene.on) delete Scene.on[q]; if (s.phase) { Timer.phase = s.phase; Timer.round = s.round || 0; Timer.end = Date.now() + Timer.dur() * (1 - (s.f || 0)); } else Timer.reset(); trail.changed(); Scene.jump(); if (s.view) { const V = Scene.VIEW; window.__v = window.__v || JSON.parse(JSON.stringify(V)); for (const q in V) Object.assign(V[q], s.view); REGIONS.forEach(e => { e._idle = e._idle || e.idle; e.idle = s.view; }); } else if (window.__v) { for (const q in __v) Object.assign(Scene.VIEW[q], __v[q]); REGIONS.forEach(e => { if ('_idle' in e) e.idle = e._idle; }); }
    warp(14, 300); for (const e of s.ev || []) Scene.force(e); if (s.pre) s.pre(trail); warp(s.n || 40, s.dt || 400); warp(12, 33); if (s.at) { Scene.hk.x = s.at; } Scene.draw();
    const x = (i % cols) * cw * k, y = (i / cols | 0) * ch * k, a = src.width / src.height, b = cw / ch; let sw = src.width, sh = src.height, sx = 0, sy = 0; if (a > b) { sw = sh * b; sx = (src.width - sw) / 2; } else { sh = sw / b; sy = (src.height - sh) / 2; } g.drawImage(src, sx, sy, sw, sh, x + 2, y + 2, cw * k - 4, ch * k - 4); g.font = '20px sans-serif'; g.fillStyle = '#fff'; g.fillText(s.t || '', x + 12, y + 28); await new Promise(r => setTimeout(r, 30));
  }
  return { hk: Scene.hk.x, lv: Scene.lv };
};

window.pose = async s => { await shots([s], 1); document.getElementById('sheet').remove(); trail.Scene.draw(); };

window.walk = async (n = 8, gap = .16, view = [1.2, 2.0, 5.4, .6, .9, -3], st = { env: 'coast', phase: 'focus', f: .25 }) => {
  await shots([{ ...st, view }], 1); document.getElementById('sheet').remove(); const { Scene, Timer } = trail, step = s => { Timer.end -= s * 1000; trail.changed(); __t += s * 1000; Scene.sim(__t); };
  Scene.hk.halt = 0; Scene.hk.idleT = 99; for (let i = 0; i < 90; i++) step(.05);
  const src = document.getElementById('view'), c = document.createElement('canvas'), cols = Math.ceil(n / 2), g = c.getContext('2d'); c.id = 'sheet'; c.width = 1600; c.height = 900; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99'; document.body.append(c);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) step(gap / 4); Scene.draw(); const w = 1600 / cols, h = 450, sh = src.height, sw = sh * w / h; g.drawImage(src, (src.width - sw) / 2 - src.width * .06, 0, sw, sh, i % cols * w, (i / cols | 0) * h, w - 2, h - 2); }
  return { ph: Scene.hk.ph, amt: Scene.hk.walkAmt, x: Scene.hk.x, tx: Scene.T0.tx };
};
