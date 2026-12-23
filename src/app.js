'use strict';
{
  const $ = id => document.getElementById(id), body = document.body, KEY = 'trail-timer', now = () => Date.now();
  const ic = d => `<svg class="i">${d}</svg>`, PLAY = $('go').querySelector('path').getAttribute('d'), PAUSE = 'M7 4.5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM14 4.5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z';
  const TABS = [['Valley', '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>'], ['Summit', '<path d="M3 19 10 6l4 7 2-3 5 9zM8 10l2 1.6L12 10"/>'], ['Lakes', '<path d="M12 21v-7M12 14C6 14 5 9 5.5 5.5 9 5 12 7 12 14zM12 14c5.500 0 6.700-4 6.500-7-3.500-.4-6.500 1.500-6.500 7z"/>'], ['Sound', '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3"/>'], ['Session', '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.800h5"/>']];
  const LIM = { focus: [5, 120], brk: [1, 60], rounds: [1, 8] }, PRE = [['25 / 5', 25, 5, 4], ['50 / 10', 50, 10, 3], ['90 / 20', 90, 20, 2]];
  let env = 0, saved = {}, awakeUntil = performance.now() + 6000, cued = false, sayT, scrub = null, gfx = 'auto';
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const num = (v, [a, b], d) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d;
  if (saved.cfg) for (const k in LIM) Timer.cfg[k] = num(saved.cfg[k], LIM[k], Timer.cfg[k]);
  if (saved.env >= 0 && saved.env < 3) env = saved.env | 0;
  if (saved.gfx in TIERS) gfx = saved.gfx;
  for (const k in Snd.vol) if (saved.vol && Number.isFinite(saved.vol[k])) Snd.vol[k] = cl(saved.vol[k]);
  if (saved.run && ['focus', 'break'].includes(saved.run.phase)) {
    const r = saved.run; Object.assign(Timer, { phase: r.phase, round: num(r.round, [0, Timer.cfg.rounds - 1], 0), end: +r.end || 0, rest: cl(+r.rest || 0, 0, Timer.dur(r.phase)) });
    if (Timer.end && Timer.end <= now()) { Timer.end = 0; Timer.rest = 0; Timer.next(now()); }
    if (Timer.end > now() + Timer.dur()) Timer.end = now() + Timer.dur();
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ cfg: Timer.cfg, env, gfx, vol: Snd.vol, run: { phase: Timer.phase, round: Timer.round, end: Timer.end, rest: Timer.rest } })); } catch (e) { } };
  const L = () => Timer.cfg.focus * 60 * PACE, stopName = k => { const s = ENVS[env].stops, R = Timer.cfg.rounds; return k >= R ? s[5] : s[Math.min(4, R > 5 ? k : Math.round(k * 5 / R))] || s[4]; };

  const prof = u => 47 - 39 * Math.pow(u, 1.25) - 4.5 * Math.sin(u * 17 + env * 2) * (1 - u) * Math.min(1, u * 6) - 2.2 * Math.sin(u * 41 + env) * (1 - u) * Math.min(1, u * 6);
  const barX = s => s * 350 + 5, barY = s => prof(Timer.place(s * Timer.total).walked / Timer.cfg.rounds);
  const bends = () => { const R = Timer.cfg.rounds, f = Timer.dur('focus') / Timer.total; return Array.from({ length: R }, (_, k) => [k / R + f, (k + 1) / R]).flat(); };
  const pathTo = s => { const p = [0, ...bends(), ...Array.from({ length: 140 }, (_, i) => i / 140)].filter(q => q < s).sort((a, b) => a - b); p.push(s); return p.map((q, i) => (i ? 'L' : 'M') + barX(q).toFixed(1) + ' ' + barY(q - (q === s ? 1e-7 : 0)).toFixed(1)).join(''); };
  function drawMap() { const m = $('map'); $('mline').setAttribute('d', pathTo(1)); m.querySelectorAll('circle').forEach(c => c.remove()); for (const s of [0, ...bends().filter((_, i) => i % 2 === 0)]) dot(s, 3.2).setAttribute('fill', 'rgb(255 255 255/.9)'); dotEl = dot(0, 5); dotEl.id = 'mdot'; $('bar').setAttribute('aria-valuemax', Timer.total / 60000); }
  let dotEl; function dot(s, r) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', barX(s)); c.setAttribute('cy', barY(s)); c.setAttribute('r', r); $('map').append(c); return c; }
  const set = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; }, fmt = ms => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const say = t => { set('say', t); $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), 8000); };

  function feed(t) {
    const T0 = Scene.T0, w = Timer.walked(t), left = Timer.left(t); T0.idle = Timer.phase === 'idle'; T0.focus = Timer.phase === 'focus'; T0.brk = Timer.phase === 'break'; T0.run = Timer.running; T0.left = left / 1000; T0.round = Timer.round; T0.last = Timer.round === Timer.cfg.rounds - 1; T0.frac = T0.idle ? 0 : 1 - left / Timer.dur(); T0.scrub = !!scrub; T0.tx = w * L(); return w;
  }
  const phaseName = p => p.phase === 'break' ? (p.round === Timer.cfg.rounds - 1 ? 'You reached the top' : 'Break') : Timer.cfg.rounds > 1 ? `Focus ${p.round + 1} of ${Timer.cfg.rounds}` : 'Focus';
  function paint() {
    const t = now(), w = feed(t), left = Timer.left(t), R = Timer.cfg.rounds, idle = Timer.phase === 'idle', u = w / R, s = Timer.at(t) / Timer.total, k = Math.min(R, Math.floor(w + 1e-9) + (Timer.phase === 'break' ? 0 : 1)), a = ENVS[env].alt, name = phaseName(Timer);
    set('clock', fmt(left)); set('phase', idle ? 'Ready when you are' : !Timer.running && !scrub ? 'Paused' : name);
    set('where', `Altitude ${Math.round(mix(a[0], a[1], cl(1 - (prof(u) - 8) / 39))).toLocaleString('en')} m`); set('next', Timer.phase === 'break' ? `Resting at ${stopName(k).replace(/^The /, 'the ')}` : `Next stop: ${stopName(k).replace(/^The /, 'the ')}`);
    $('mgold').setAttribute('d', pathTo(Math.max(.0001, s))); dotEl.setAttribute('cx', barX(s)); dotEl.setAttribute('cy', barY(s - 1e-7)); if (scrub) tip(s);
    const b = $('bar'), m = String(Math.round(s * Timer.total / 60000)); if (b.getAttribute('aria-valuenow') !== m) { b.setAttribute('aria-valuenow', m); b.setAttribute('aria-valuetext', `${name}, ${Math.ceil(left / 60000)} minutes left`); }
    document.title = idle ? 'Trail timer' : `${fmt(left)} ${Timer.phase === 'break' ? 'Break' : 'Focus'}`;
  }
  function tip(s) { const p = Timer.place(Math.min(s * Timer.total, Timer.total - 1000)), e = $('tip'), W = $('bar').clientWidth; set('tip', `${p.phase === 'break' ? 'Break' : Timer.cfg.rounds > 1 ? 'Focus ' + (p.round + 1) : 'Focus'}, ${fmt(p.rest)} left`); e.style.transform = `translateX(${cl(barX(s) / 360 * W - e.offsetWidth / 2, -8, W - e.offsetWidth + 8)}px)`; const l = $('mpin'); l.setAttribute('x1', barX(s)); l.setAttribute('x2', barX(s)); l.setAttribute('y1', barY(s) - 9); l.setAttribute('y2', barY(s) + 9); }
  function controls() {
    const idle = Timer.phase === 'idle', run = Timer.running, R = Timer.cfg.rounds, e = ENVS[env]; body.classList.toggle('run', !idle); $('go').querySelector('path').setAttribute('d', run ? PAUSE : PLAY); set0($('go').querySelector('span'), run ? 'Pause' : idle ? 'Start' : 'Resume'); $('reset').hidden = $('skip').hidden = false; $('reset').style.display = $('skip').style.display = idle ? 'none' : '';
    for (const b of $('moments').children) b.hidden = (e.ice ? ['rain', 'fireflies'] : ['aurora']).includes(b.id.slice(2)); set('m-coach', e.ice ? 'Sleigh' : 'Carriage'); set('name', e.name); set('sub', e.sub); set('meta', `${R} × ${Timer.cfg.focus} min focus, ${Timer.cfg.brk} min breaks`); body.style.setProperty('--deep', e.deep); body.style.setProperty('--tint', e.tint); for (const [k, u] of [['focus', ' min'], ['brk', ' min'], ['rounds', '']]) set('o' + k[0].toUpperCase() + k.slice(1), Timer.cfg[k] + u);
    [...$('tabs').children].forEach((b, i) => i < 3 && b.setAttribute('aria-pressed', i === env)); [...$('gfx').children].forEach(b => b.setAttribute('aria-pressed', b.id === 'g-' + gfx)); [...$('presets').children].forEach((b, i) => b.setAttribute('aria-pressed', PRE[i].slice(1).join() === [Timer.cfg.focus, Timer.cfg.brk, R].join())); set('tnote', idle ? `The whole trail takes ${trim(dur((Timer.cfg.focus + Timer.cfg.brk) * R))}. One focus block is one day of hiking.` : 'Changing this starts a new trail.');
  }
  const set0 = (e, t) => { if (e.textContent !== t) e.textContent = t; }, dur = m => (m >= 60 ? `${Math.floor(m / 60)} h ` : '') + (m % 60 ? `${m % 60} min` : ''), trim = t => t.trim();
  const uncue = () => { Snd.cancel(); cued = false; };
  function changed() { uncue(); paint(); controls(); save(); }
  function rebuild() { drawMap(); feed(now()); const ready = Scene.set(env, L(), Timer.cfg.rounds); Snd.env(ENVS[env].id); changed(); return ready; }
  const audio = () => { if (!Snd.on) Snd.start(); Snd.quiet(false); };
  function toggle() { const idle = Timer.phase === 'idle'; if (Timer.running) { Timer.pause(now()); Snd.quiet(true); } else { audio(); Timer.start(now()); } if (idle) { sheet(null); Snd.chime(false); } wake(3200); changed(); }
  const hush = () => setTimeout(() => Timer.running || Snd.quiet(true), 9000);
  function skip() { if (Timer.phase === 'idle') return; audio(); Timer.next(now()); Snd.chime(Timer.phase === 'break'); hush(); Scene.jump(); changed(); }
  function reset() { Timer.reset(); Snd.quiet(true); Scene.jump(); changed(); }
  function sheet(id) { for (const s of ['sSound', 'sTime']) { const open = s === id && !$(s).classList.contains('open'); $(s).classList.toggle('open', open); $('tabs').children[s === 'sSound' ? 3 : 4].setAttribute('aria-expanded', open); } body.classList.toggle('sheeted', !!document.querySelector('.sheet.open')); }
  const spot = e => { const b = $('map').getBoundingClientRect(); return cl(((e.clientX - b.left) / b.width * 360 - 5) / 350); };
  function scrubTo(s) { Timer.seek(s * Timer.total, now()); clearTimeout(scrub.t); scrub.t = setTimeout(Scene.jump, 350); paint(); wake(); }
  function scrubEnd(keep) { if (!scrub) return; const { t, run, was } = scrub; clearTimeout(t); scrub = null; body.classList.remove('scrub'); if (!keep) Object.assign(Timer, was); if (run) Timer.start(now()); Scene.jump(); changed(); }
  const go = ms => { Timer.seek(ms, now()); Scene.jump(); changed(); };
  const full = () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => say('Full screen is blocked here. Open the page in its own window.')); };
  const wake = (ms = 3800) => { awakeUntil = performance.now() + ms; body.classList.remove('away'); };

  $('tabs').innerHTML = TABS.map(([n, d], i) => `<button id="tab${i}"${i > 2 ? ' aria-expanded="false"' : ''}>${ic(d)}<span>${n}</span></button>`).join('');
  $('presets').innerHTML = PRE.map(p => `<button id="pre${p[1]}">${p[0]}</button>`).join('');
  const MOM = [['snow', 'Snow'], ['rain', 'Rain'], ['wind', 'Wind'], ['mist', 'Mist'], ['birds', 'Birds'], ['visitor', 'Animal'], ['hikers', 'Hikers'], ['group', 'Walking group'], ['rider', 'Rider'], ['coach', 'Sleigh'], ['campfire', 'Campfire'], ['night', 'Night'], ['fireflies', 'Fireflies'], ['aurora', 'Northern lights'], ['star', 'Shooting star']]; $('moments').innerHTML = MOM.map(m => `<button id="m-${m[0]}">${m[1]}</button>`).join('');
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = [...$('tabs').children].indexOf(b); if (i < 3) { if (i !== env) { env = i; rebuild(); } } else sheet(i === 3 ? 'sSound' : 'sTime'); };
  $('moments').onclick = e => { const b = e.target.closest('button'); if (!b) return; audio(); const k = b.id.slice(2); if (!Scene.force(k)) say(Traffic.kinds.includes(k) ? 'The trail is busy here right now. Try again in a moment.' : Timer.phase === 'idle' ? 'Start the timer first, then the hiker can stop for a fire.' : Timer.phase === 'break' || Scene.hk.act ? 'There is already a fire for this rest.' : 'No good spot for a fire here. Try again in a moment.'); };
  const reconf = c => { Object.assign(Timer.cfg, c); Timer.reset(); Snd.quiet(true); rebuild(); };
  const GFX = ['auto', ...Object.keys(TIERS)]; $('gfx').innerHTML = GFX.map(g => `<button id="g-${g}">${g[0].toUpperCase() + g.slice(1)}</button>`).join('');
  $('gfx').onclick = e => { const b = e.target.closest('button'); if (!b) return; gfx = b.id.slice(2); Scene.quality(gfx); rebuild(); };
  $('presets').onclick = e => { const b = e.target.closest('button'), p = b && PRE[[...$('presets').children].indexOf(b)]; if (p) reconf({ focus: p[1], brk: p[2], rounds: p[3] }); };
  $('sTime').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { const k = b.dataset.k; reconf({ [k]: num(Timer.cfg[k] + +b.dataset.d, LIM[k], Timer.cfg[k]) }); } });
  for (const [id, k] of [['vNature', 'nature'], ['vNoise', 'noise'], ['vMusic', 'music']]) { const r = $(id), show = () => r.style.setProperty('--v', r.value + '%'); r.value = Math.round(Snd.vol[k] * 100); show(); r.oninput = () => { audio(); Snd.setVol(k, r.value / 100); show(); save(); }; }
  const bar = $('bar'), STEP = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
  bar.onpointerdown = e => { if (e.button) return; e.preventDefault(); bar.focus({ focusVisible: false }); bar.setPointerCapture(e.pointerId); uncue(); const t = now(), run = Timer.running; Timer.pause(t); scrub = { run, was: { phase: Timer.phase, round: Timer.round, end: 0, rest: Timer.rest } }; body.classList.add('scrub'); scrubTo(spot(e)); };
  bar.onpointermove = e => scrub ? scrubTo(spot(e)) : tip(spot(e));
  bar.onpointerup = () => scrubEnd(true); bar.onpointercancel = bar.onlostpointercapture = () => scrubEnd(false);
  bar.onfocus = () => tip(Timer.at(now()) / Timer.total);
  bar.onkeydown = e => { const T = Timer.total, at = Timer.at(now()), to = e.key in STEP ? at + STEP[e.key] * 60000 : e.key === 'Home' ? 0 : e.key === 'End' ? T : null; if (to === null || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!scrub) { go(to); tip(Timer.at(now()) / T); } };
  $('go').onclick = toggle; $('skip').onclick = skip; $('reset').onclick = reset; $('full').onclick = full;
  for (const ev of ['pointermove', 'pointerdown', 'keydown', 'focusin']) addEventListener(ev, () => wake());
  addEventListener('pointerdown', () => { if (Timer.running && !Snd.on) audio(); });
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (e.code === 'Space' && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); toggle(); } if (/^f$/i.test(e.key)) full(); if (e.key === 'Escape') scrub ? scrubEnd(false) : sheet(null); });
  addEventListener('pagehide', save);

  function tick() {
    const t = now(), left = Timer.left(t) / 1000, moved = Timer.tick(t);
    if (Timer.running && left < 6 && left > .3 && !cued && !moved && Timer.dur() > 20000) { cued = true; Snd.countdown(left, Timer.phase === 'focus'); }
    if (moved) { if (!cued) Snd.chime(moved === 'break'); cued = false; feed(t); if (moved === 'idle') { Scene.jump(); say('Trail complete. Nicely done.'); hush(); } controls(); save(); wake(5000); }
    paint(); const pn = performance.now(); if (pn - Scene.drawn > 500) Scene.sim(pn);
    Snd.tick(Scene.lv, U.uWind.value, ENVS[env].id, 1 - Scene.lv.night);
    body.classList.toggle('away', pn > awakeUntil && Timer.running && !document.querySelector('.sheet.open'));
  }
  function loop(t) { requestAnimationFrame(loop); feed(now()); Scene.frame(t, t < awakeUntil + 800); }
  try { if (!document.createElement('canvas').getContext('webgl2')) throw 0; Scene.init($('view'), gfx); } catch (e) { console.error(e); $('oops').style.display = 'grid'; }
  if ($('oops').style.display !== 'grid') { Scene.on_({ say, step: Snd.step, cue: Snd.cue, trail: Snd.trail }); const start = () => { if (start.done) return; start.done = true; requestAnimationFrame(loop); }; rebuild().then(start, start); setTimeout(start, 8000); setInterval(tick, 250); }
  window.trail = { Scene, Snd, Timer, rebuild, changed, feed: () => feed(now()) };
}
