'use strict';
Load.begin(() => {
  const $ = id => document.getElementById(id), body = document.body, KEY = 'trail-timer', now = () => Date.now();
  const ic = d => `<svg class="i">${d}</svg>`, PLAY = $('go').querySelector('path').getAttribute('d'), PAUSE = 'M7 4.5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM14 4.5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z';
  const TABS = [['Journey', '<path d="M3 19 10 6l4 7 2-3 5 9zM8 10l2 1.6L12 10"/>'], ['Hiker', '<path d="M8 8.800C8 5.600 9.300 4 12 4s4 1.600 4 4.800M4.800 8.800h14.400M8.600 9v1.200a3.400 3.400 0 0 0 6.800 0V9M5 20c.5-3.400 3.300-5.200 7-5.200s6.500 1.800 7 5.200"/>'], ['Journal', '<rect x="4" y="5" width="16" height="14" rx="2.2"/><path d="M4.5 16l4.5-4.5 3.5 3.5 2.5-2.2 4.5 3.7"/><circle cx="15.5" cy="9" r="1.3"/>'], ['Sound', '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3"/>'], ['Session', '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.800h5"/>']], SHEETS = ['sWay', 'sMe', 'sCards', 'sSound', 'sTime'];
  const LIM = { focus: [5, 120], brk: [1, 60], rounds: [1, 8] }, PRE = [['25 / 5', 25, 5, 4], ['50 / 10', 50, 10, 3], ['90 / 20', 90, 20, 2]], RIT = 8600, HUSH = 60000, FULL = .6;
  let saved = {}, awakeUntil = performance.now() + 6000, touched = performance.now(), cued = false, sayT, scrub = null, gfx = 'auto', goal = '', lastGoal = '', plan = [], spent = [], lastT = 0, ritual = 0, chosen = 0, sky = false, was = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const num = (v, [a, b], d) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d;
  if (saved.cfg) for (const k in LIM) Timer.cfg[k] = num(saved.cfg[k], LIM[k], Timer.cfg[k]);
  if (saved.gfx in TIERS) gfx = saved.gfx;
  if (saved.way) Journey.load(saved.way); else if (saved.env >= 0 && saved.env < 3) Journey.S.r = saved.env | 0;
  goal = typeof saved.goal === 'string' ? saved.goal.slice(0, 80) : ''; lastGoal = typeof saved.lastGoal === 'string' ? saved.lastGoal.slice(0, 80) : ''; sky = saved.sky === true; Director.live = saved.live !== false; Kit.load(saved.me); Room.drink = saved.drink; Shelf.seen = REGIONS.map((_, i) => !!(saved.shelf && saved.shelf[i]));
  { const v = saved.vol || {}, old = Number.isFinite(v.nature) ? cl(v.nature) : null; for (const k in Snd.vol) if (Number.isFinite(v[k])) Snd.vol[k] = cl(v[k]); else if (old !== null && ['rain', 'wind', 'fire', 'water', 'steps', 'life'].includes(k)) Snd.vol[k] = old; for (const k in Snd.keep) Snd.keep[k] = !!(saved.keep && saved.keep[k]); }
  const sane = p => Array.isArray(p) && p.length && p.every((s, i) => s && REGIONS[s.r] && ['x', 'L', 'need', 'n', 'k'].every(k => Number.isFinite(s[k])) && s.L > 0 && s.need > 0 && s.n > 0 && s.k === (i ? p[i - 1].k + p[i - 1].n : 0));
  if (saved.run && ['focus', 'break'].includes(saved.run.phase)) {
    const r = saved.run; Object.assign(Timer, { phase: r.phase, round: num(r.round, [0, Timer.cfg.rounds - 1], 0), end: +r.end || 0, rest: cl(+r.rest || 0, 0, Timer.dur(r.phase)) }); plan = sane(r.plan) ? r.plan : []; spent = Array.isArray(r.spent) ? r.spent.map(v => +v || 0) : [];
    if (Timer.end && Timer.end <= now()) { Timer.end = 0; Timer.rest = 0; Timer.next(now()); }
    if (Timer.end > now() + Timer.dur()) Timer.end = now() + Timer.dur();
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ cfg: Timer.cfg, gfx, sky, live: Director.live, film: Scene.film, goal, lastGoal, vol: Snd.vol, keep: Snd.keep, way: Journey.S, me: Kit.S, drink: Room.drink, shelf: Shelf.seen, week: weekly, run: { phase: Timer.phase, round: Timer.round, end: Timer.end, rest: Timer.rest, plan, spent } })); } catch (e) { } };
  const lay = () => { plan = Journey.plan(Timer.cfg); spent = []; }, seg = (round = Timer.round) => Journey.find(plan, round), region = () => REGIONS[seg().r], low = t => t.replace(/^The /, 'the '), stopAt = round => { const s = seg(round); return Journey.stop(s.r, Journey.camp(s, round) / Journey.end(s)); };
  if (!plan.length || Timer.phase === 'idle') lay();

  const prof = u => 47 - 39 * Math.pow(u, 1.25) - 4.5 * Math.sin(u * 17 + plan[0].r * 2) * (1 - u) * Math.min(1, u * 6) - 2.2 * Math.sin(u * 41 + plan[0].r) * (1 - u) * Math.min(1, u * 6);
  const barX = s => s * 350 + 5, barY = s => prof(Timer.place(s * Timer.total).walked / Timer.cfg.rounds);
  const bends = () => { const R = Timer.cfg.rounds, f = Timer.dur('focus') / Timer.total; return Array.from({ length: R }, (_, k) => [k / R + f, (k + 1) / R]).flat(); };
  const pathTo = s => { const p = [0, ...bends(), ...Array.from({ length: 140 }, (_, i) => i / 140)].filter(q => q < s).sort((a, b) => a - b); p.push(s); return p.map((q, i) => (i ? 'L' : 'M') + barX(q).toFixed(1) + ' ' + barY(q - (q === s ? 1e-7 : 0)).toFixed(1)).join(''); };
  function drawMap() { const m = $('map'); $('mline').setAttribute('d', pathTo(1)); m.querySelectorAll('circle').forEach(c => c.remove()); for (const s of [0, ...bends().filter((_, i) => i % 2 === 0)]) dot(s, 3.2).setAttribute('fill', 'rgb(255 255 255/.9)'); dotEl = dot(0, 5); dotEl.id = 'mdot'; $('bar').setAttribute('aria-valuemax', Timer.total / 60000); }
  let dotEl; function dot(s, r) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', barX(s)); c.setAttribute('cy', barY(s)); c.setAttribute('r', r); $('map').append(c); return c; }
  const set0 = (e, t) => { if (e.textContent !== t) e.textContent = t; }, set = (id, t) => set0($(id), t), fmt = ms => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const calmly = ms => { const s = Math.ceil(ms / 1000); return s < 60 ? [String(s), 'sec'] : [String(Math.floor(s / 60)), 'min']; };
  const dur = m => { m = Math.round(m); return [m >= 60 ? `${Math.floor(m / 60)} h` : '', m % 60 || !m ? `${m % 60} min` : ''].filter(Boolean).join(' '); }, many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, metres = v => `${v.toLocaleString('en').replace(/,/g, ' ')} m`;
  let holdSay = 0; const say = (t, strong) => { const n = performance.now(); if (!strong && n < holdSay) return; if (strong) holdSay = n + 9000; set('say', t); set('caption', t); const show = on => { $('say').classList.toggle('on', on); $('caption').classList.toggle('on', on); }; show(true); clearTimeout(sayT); sayT = setTimeout(() => show(false), strong ? 9000 : 8000); };

  function feed(t) {
    const T0 = Scene.T0, w = Timer.walked(t), left = Timer.left(t), idle = Timer.phase === 'idle', round = idle ? 0 : Timer.round, s = seg(round), top = Journey.summit(s, round), end = round === Timer.cfg.rounds - 1;
    T0.idle = idle; T0.focus = Timer.phase === 'focus'; T0.brk = Timer.phase === 'break'; T0.run = Timer.running; T0.left = left / 1000; T0.round = round; T0.last = top; T0.frac = idle ? 0 : 1 - left / Timer.dur(); T0.scrub = !!scrub; T0.seg = s; T0.tx = s.x + (idle ? 0 : w - s.k) * s.L; T0.camp = Journey.camp(s, round);
    T0.kind = top ? 'summit' : end && Timer.cfg.rounds > 1 ? 'stars' : 'hut'; T0.stay = T0.kind !== 'hut'; T0.real = sky ? Sun.hour(new Date(t)) : null; T0.lamps = Math.min(10, Journal.today(t)[0]); T0.lit = !idle || !!ritual; return w;
  }
  const phaseName = p => { const R = Timer.cfg.rounds; if (p.phase === 'break') { const s = seg(p.round); return Journey.summit(s, p.round) ? 'You reached the top' : p.round === R - 1 && R > 1 ? sky ? 'Break by the fire' : 'Evening by the fire' : 'Break in the hut'; } return R > 1 ? `Focus ${p.round + 1} of ${R}` : 'Focus'; };
  function paint() {
    const t = now(), w = feed(t), left = Timer.left(t), R = Timer.cfg.rounds, idle = Timer.phase === 'idle', s = Timer.at(t) / Timer.total, g = seg(), u = Scene.T0.tx / Journey.end(g), name = phaseName(Timer);
    set('cfull', fmt(left)); $('cfull').style.setProperty('--p', idle ? 0 : (1 - left / Timer.dur()).toFixed(3)); const [num, unit] = calmly(left); set('cnum', num); set('cunit', unit); set('mini', `${num} ${unit}`); set('phase', ritual ? 'Lacing the boots' : idle ? 'Ready when you are' : !Timer.running && !scrub ? 'Paused' : name);
    set('where', `${REGIONS[g.r].name}, ${metres(Journey.height(g.r, u))}`); set('next', Timer.phase === 'break' ? `Resting at ${low(stopAt(Timer.round))}` : `Next stop: ${low(stopAt(Timer.round))}`);
    $('mgold').setAttribute('d', pathTo(Math.max(.0001, s))); dotEl.setAttribute('cx', barX(s)); dotEl.setAttribute('cy', barY(s - 1e-7)); if (scrub) tip(s);
    const b = $('bar'), m = String(Math.round(s * Timer.total / 60000)); if (b.getAttribute('aria-valuenow') !== m) { b.setAttribute('aria-valuenow', m); b.setAttribute('aria-valuetext', `${name}, ${Math.ceil(left / 60000)} minutes left`); }
    document.title = idle ? 'Trail timer' : `${fmt(left)} ${Timer.phase === 'break' ? 'Break' : goal || 'Focus'}`;
  }
  function tip(s) { const p = Timer.place(Math.min(s * Timer.total, Timer.total - 1000)), e = $('tip'), W = $('bar').clientWidth; set('tip', `${p.phase === 'break' ? 'Break' : Timer.cfg.rounds > 1 ? 'Focus ' + (p.round + 1) : 'Focus'}, ${fmt(p.rest)} left`); e.style.transform = `translateX(${cl(barX(s) / 360 * W - e.offsetWidth / 2, -8, W - e.offsetWidth + 8)}px)`; const l = $('mpin'); l.setAttribute('x1', barX(s)); l.setAttribute('x2', barX(s)); l.setAttribute('y1', barY(s) - 9); l.setAttribute('y2', barY(s) + 9); }
  function controls() {
    const idle = Timer.phase === 'idle' && !ritual, run = Timer.running, R = Timer.cfg.rounds, e = region(), brk = Timer.phase === 'break'; body.classList.toggle('run', !idle); $('go').querySelector('path').setAttribute('d', run ? PAUSE : PLAY); set0($('go').querySelector('span'), ritual ? 'Set off now' : run ? 'Pause' : idle ? 'Start' : 'Resume'); $('reset').style.display = $('skip').style.display = idle || ritual ? 'none' : '';
    for (const b of $('moments').children) { const k = b.id.slice(2); b.hidden = (e.ice ? ['rain', 'fireflies'] : []).includes(k) || ['aurora', 'star', 'visitor'].includes(k) !== brk; } set('m-coach', e.ice ? 'Sleigh' : 'Carriage'); set('name', e.name); set('sub', e.sub);
    const s = plan[0], u = s.x / Journey.end(s); set('meta', `${u > .01 ? `From ${low(Journey.stop(s.r, u))}, ` : ''}${R} × ${Timer.cfg.focus} min focus, ${Timer.cfg.brk} min breaks`); inside = null; tint(); body.style.setProperty('--tint', e.tint); Notes.place(e); for (const [k, u] of [['focus', ' min'], ['brk', ' min'], ['rounds', '']]) set('o' + k[0].toUpperCase() + k.slice(1), Timer.cfg[k] + u);
    [...$('gfx').children].forEach(b => b.setAttribute('aria-pressed', b.id === 'g-' + gfx)); [...$('presets').children].forEach((b, i) => b.setAttribute('aria-pressed', PRE[i].slice(1).join() === [Timer.cfg.focus, Timer.cfg.brk, R].join())); set('tnote', idle ? `This hike takes ${dur((Timer.cfg.focus + Timer.cfg.brk) * R)}.${sky ? '' : ' One focus block is one day of hiking.'}` : 'Changing this starts a new hike.');
    $('live').setAttribute('aria-checked', Director.live); $('cine').setAttribute('aria-checked', Scene.film); $('film').setAttribute('aria-pressed', Scene.film); body.classList.toggle('film', Scene.film); frame(); $('stick').setAttribute('aria-checked', Notes.S.on); for (const b of $('drinks').children) b.setAttribute('aria-pressed', b.id === 'd-' + Room.drink); $('real').setAttribute('aria-checked', sky); const t = Sun.times(new Date()), at = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); set('rnote', sky ? `Light, stars and lit windows follow your clock and season. The sun sets at ${at(t.set)} today.` : 'Off: every focus block runs from morning to night.');
    for (const f of [$('ask'), $('aim')]) if (f !== document.activeElement && f.value !== goal) f.value = goal; $('ask').placeholder = lastGoal ? `Last time: ${lastGoal}` : 'What is this hike for?';
  }

  const an = f => `${/^[aeiou]/i.test(f.name) ? 'an' : 'a'} ${f.name[0].toLowerCase()}${f.name.slice(1)}`, tones = `linear-gradient(90deg,${[0, .2, .4, .6, .8, 1].map(t => Kit.tone(t)).join()})`; let brought = null, about = '';
  const spots = () => { $('tabs').children[1].classList.toggle('new', !Kit.S.met || !!Kit.S.fresh); };
  function drawMe() {
    const S = Kit.S, n = Object.keys(S.found).length; for (const k of ['f', 'm']) $('s-' + k).setAttribute('aria-pressed', S.sex === k); $('tone').value = Math.round(S.tone * 100); $('sMe').style.setProperty('--tones', tones); $('sMe').style.setProperty('--tone', Kit.tone(S.tone)); [...$('hairs').children].forEach((b, i) => b.setAttribute('aria-pressed', i === S.hair));
    if (!$('finds').children.length) for (const f of Kit.FINDS) { const b = document.createElement('button'), i = new Image(); i.alt = ''; i.src = Kit.icon(f.id); b.id = 'f-' + f.id; b.append(i); b.onclick = () => { about = f.id; if (Kit.S.found[f.id]) Kit.toggle(f.id); drawMe(); save(); }; b.onpointerenter = b.onfocus = () => { about = f.id; note(); }; b.onpointerleave = () => { about = ''; note(); }; $('finds').append(b); }
    for (const f of Kit.FINDS) { const b = $('f-' + f.id), got = !!S.found[f.id]; b.classList.toggle('shut', !got); b.setAttribute('aria-pressed', got && !!S.worn[f.id]); b.setAttribute('aria-label', got ? f.name : `Not found yet, ${REGIONS[f.r].name}`); } note(n);
  }
  function note(n = Object.keys(Kit.S.found).length) { const f = Kit.FINDS.find(f => f.id === about), at = f && Kit.S.found[f.id]; set('fnote', !f ? n ? `${n} of ${Kit.FINDS.length} found. Tap one to wear it or to take it off.` : 'Each region hides one small thing. Your hiker picks it up on the way.' : at ? `${f.name}, found on ${REGIONS[f.r].name} on ${new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.` : `Still lying somewhere on ${REGIONS[f.r].name}.`); }
  const pct = v => `${Math.round(v * 100)}%`;
  function drawWay() {
    const S = Journey.S; $('mapbox').innerHTML = Views.map(S, Journey.open, Journey.share, chosen); const e = REGIONS[chosen], here = chosen === plan[0].r, ok = Journey.open(chosen), sh = Journey.share(chosen), busy = Timer.phase !== 'idle';
    set('wname', e.name); set('wsub', e.sub); set('wshare', ok ? sh > .004 ? `${pct(sh)} walked, near ${low(Journey.stop(chosen, sh))}` : S.done[chosen] ? `Walked ${many(S.done[chosen], 'time')}` : 'A new trail' : 'Opens when your journey gets there'); set('wkeep', Shelf.own(chosen) ? `On the hut shelf: ${Shelf.ITEMS[chosen].name}${S.done[chosen] ? ' with a golden plaque' : ''}.` : ''); const b = $('wgo'); b.disabled = !ok || here || busy; set('wgo', !ok ? 'Not open yet' : here ? 'You are here' : busy ? 'After this hike' : 'Walk here');
    set('wall', `${dur(Journal.total)} of focus so far. Each region takes about ${Journey.LEN / 3600} hours, and tomorrow goes on where today stops.`);
  }
  const when = t => { const d = new Date(t), k = Journal.day(t), a = Journal.day(), y = Journal.day(now() - 864e5); return k === a ? 'Today' : k === y ? 'Yesterday' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }); };
  const front = async (c, host) => { const u = await Journal.picture(c.id); if (u) { const i = new Image(); i.alt = `View near ${low(c.place)}`; i.src = u; host.prepend(i); } else host.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 90 60" role="img" aria-label="View near ${low(c.place)}">${Views.scenery(c.r % REGIONS.length, 90, 60, 'c' + c.id.replace(/\W/g, ''))}</svg>`); };
  const words = (c, host, long) => { const b = document.createElement('b'), s = document.createElement('span'); b.textContent = c.goal || 'A quiet walk'; s.textContent = long ? `${c.place}, ${REGIONS[c.r % REGIONS.length].name}, ${metres(c.alt)}. ${when(c.t)} at ${new Date(c.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}, after ${c.min} min of focus.` : `${c.place}, ${when(c.t).replace('Today', 'today').replace('Yesterday', 'yesterday')}`; host.append(b, s); };
  let shown = 24; function drawCards() {
    $('jweek').hidden = !Journal.list.length && !Journal.total;
    const L = Journal.list, [n, m] = Journal.today(), box = $('cards'); box.textContent = ''; set('jday', n ? `Today: ${many(n, 'lantern')} lit, ${dur(m)} of focus.` : L.length ? 'No lantern lit yet today.' : 'Finish a focus session and a postcard of the view you reached lands here, with your goal and the date. It also lights a lantern along the trail.');
    L.slice(0, shown).forEach((c, i) => { const b = document.createElement('button'); b.className = 'card'; b.style.setProperty('--tilt', `${[-1.3, 1, .7, -.8, 1.4, -.5][i % 6]}deg`); words(c, b); front(c, b); b.onclick = () => openCard(c); box.append(b); });
    if (L.length > shown) { const b = document.createElement('button'); b.className = 'pill'; b.textContent = 'Show more'; b.onclick = () => { shown += 24; drawCards(); }; box.append(b); }
  }
  function openCard(c, back) {
    const d = $('big'), leave = () => back ? back() : d.close(), f = document.createElement('div'), row = document.createElement('div'); d.textContent = ''; d.className = ''; d.setAttribute('aria-label', 'Postcard'); f.className = 'card'; f.style.display = 'block'; words(c, f, true); front(c, f); for (const [t, k, go] of [[back ? 'Back' : 'Close', 'pill', leave], ['Remove', 'pill soft', e => { if (e.target.textContent === 'Remove') { e.target.textContent = 'Really remove?'; return; } Journal.remove(c.id); leave(); drawCards(); }]]) { const b = document.createElement('button'); b.className = k; b.textContent = t; b.onclick = go; row.append(b); } d.append(f, row); if (!d.open) d.showModal();
  }
  let weekly = typeof saved.week === 'string' ? saved.week.slice(0, 10) : ''; const lookBack = () => { const past = Week.read(-1), due = past.lit > 0 && (weekly !== Week.key() || !Week.read(0).lit); weekly = Week.key(); $('tabs').children[2].classList.remove('new'); save(); Week.draw($('big'), due ? -1 : 0, { front, words, low, open: openCard, close: () => $('big').close() }); };
  function hint() { if (weekly === Week.key() || !Week.read(-1).lit) return; $('tabs').children[2].classList.add('new'); setTimeout(() => { if (Timer.phase === 'idle') say('Your look back on last week is in the journal.', true); }, 3500); }
  const PNOTE = 'Journey, postcards, hiker and notes in one file, for another computer. Loading adds to what is here and removes nothing.'; let busyFile = false;
  async function savePack() { if (busyFile) return; busyFile = true; set('pnote', 'Packing the postcards.'); try { await Pack.save({ cfg: Timer.cfg, goal, lastGoal, drink: Room.drink, shelf: Shelf.seen }); set('pnote', 'Saved. Open Trail timer on the other computer, choose Journey and load the file there.'); } catch (e) { set('pnote', e && e.code === 'declined' ? PNOTE : 'The file could not be saved here.'); } busyFile = false; }
  async function loadPack(f) {
    if (busyFile || !f) return; if (Timer.phase !== 'idle' || ritual) return set('pnote', 'Finish this hike first, then load the file.'); busyFile = true; set('pnote', 'Unpacking.');
    try { const v = await Pack.load(f); for (const k in LIM) Timer.cfg[k] = num(v.cfg[k], LIM[k], Timer.cfg[k]); if (!goal && typeof v.goal === 'string') goal = v.goal.slice(0, 80); if (!lastGoal && typeof v.lastGoal === 'string') lastGoal = v.lastGoal.slice(0, 80); Shelf.seen = Shelf.seen.map((s, i) => s || v.shelf[i] === true); if (v.drink) Room.brew(v.drink); Timer.reset(); lay(); feed(now()); drawMap(); Scene.jump(); changed(); chosen = plan[0].r; drawWay(); spots(); const c = Journal.list[0]; if (c) hangUp(c.id); const got = [v.cards ? many(v.cards, 'postcard') : '', v.notes ? many(v.notes, 'note') : ''].filter(Boolean).join(' and '); set('pnote', got ? `Welcome back. ${got[0].toUpperCase()}${got.slice(1)} came along.` : 'Welcome back. Everything in this file is here.'); } catch (e) { console.warn(e); set('pnote', e.message && e.message.startsWith('This file') ? e.message : 'This file could not be read.'); } busyFile = false;
  }
  const hangUp = id => Journal.picture(id).then(u => { if (!u) return; const i = new Image(); i.onload = () => Room.hang(i); i.src = u; }).catch(() => { });
  $('big').onclick = e => { if (e.target === $('big')) $('big').close(); };

  const uncue = () => { Snd.cancel(); cued = false; };
  function changed() { uncue(); paint(); controls(); save(); }
  function rebuild() { if (Timer.phase === 'idle') lay(); drawMap(); feed(now()); const ready = Scene.set(Scene.T0.seg); was = Scene.T0.seg; Snd.env(region().id); changed(); return ready; }
  function follow() { const s = Scene.T0.seg; if (s === was) return; was = s; Snd.env(region().id); controls(); drawMap(); if ($('sWay').classList.contains('open')) { chosen = plan[0].r; drawWay(); } }
  const audio = () => { if (!Snd.on) Snd.start(); Snd.quiet(false); };
  function depart() { clearTimeout(ritual); ritual = 0; Scene.ritual(false); Timer.start(now()); lastT = now(); Snd.cue('go'); wake(3200); changed(); }
  function toggle() {
    if (ritual) return depart(); const idle = Timer.phase === 'idle'; if (Timer.running) { Timer.pause(now()); Snd.quiet(true); } else { audio(); if (idle) { document.activeElement?.blur?.(); sheet(null); spent = []; lastGoal = goal || lastGoal; if (!calm) { ritual = setTimeout(depart, RIT); Scene.ritual(true); wake(4200); return changed(); } } Timer.start(now()); lastT = now(); } wake(3200); changed();
  }
  const hush = () => setTimeout(() => Timer.running || Snd.quiet(true), 9000);
  function skip() { if (Timer.phase === 'idle') return; audio(); const from = Timer.phase, k = Timer.round; Timer.next(now()); Snd.chime(Timer.phase === 'break'); hush(); Scene.jump(); if (from === 'focus') setTimeout(() => arrived(k), 1500); if (Timer.phase === 'idle') finish(); changed(); }
  function finish() { lastGoal = goal || lastGoal; goal = ''; lay(); drawMap(); }
  function reset() { Timer.reset(); Snd.quiet(true); lay(); drawMap(); Scene.jump(); changed(); }
  function arrived(k) {
    const s = seg(k), min = (spent[k] || 0) / 60000; if (min * 60000 < Timer.dur('focus') * FULL) { if (min > 0) say('Skipped ahead, so there is no postcard for this one.', true); return; } if (spent[k] === -1) return; spent[k] = -1;
    const u = Journey.camp(s, k) / Journey.end(s), n = Journal.list.length, top = Journey.arrive(s, k); Journal.log(Math.round(min)); let pic = null; try { if (!Scene.lv.inside) { pic = Scene.photo(sky ? Sun.hour() : [.5, .3, .6, .8, .42, .55][n % 6]); Room.hang(pic); } } catch (e) { console.warn('No picture', e); }
    Journal.add({ goal, r: s.r, place: Journey.stop(s.r, u), alt: Journey.height(s.r, u), min: Math.round(min) }, pic).then(() => { if ($('sCards').classList.contains('open')) drawCards(); }); setTimeout(() => Snd.cue('glow'), 5200);
    say(top ? `You reached ${low(Journey.stop(s.r, 1))}. Next: ${REGIONS[Journey.S.r].name}.` : `A lantern is lit, and a postcard is in your journal.${brought ? ` On the way you found ${an(brought)}.` : ''}`, true); brought = null; if ($('sWay').classList.contains('open')) drawWay(); save();
  }
  function sheet(id) { SHEETS.forEach((s, i) => { const open = s === id && !$(s).classList.contains('open'); $(s).classList.toggle('open', open); $('tabs').children[i].setAttribute('aria-expanded', open); if (open && s === 'sWay') { chosen = seg().r; set('pnote', PNOTE); drawWay(); } if (open && s === 'sMe') { drawMe(); Kit.S.met = true; Kit.S.fresh = ''; spots(); save(); } if (open && s === 'sCards') { shown = 24; drawCards(); } if (open && s === 'sTime') controls(); }); body.classList.toggle('sheeted', !!document.querySelector('.sheet.open')); }
  const spot = e => { const b = $('map').getBoundingClientRect(); return cl(((e.clientX - b.left) / b.width * 360 - 5) / 350); };
  function scrubTo(s) { Timer.seek(s * Timer.total, now()); clearTimeout(scrub.t); scrub.t = setTimeout(Scene.jump, 350); paint(); wake(); }
  function scrubEnd(keep) { if (!scrub) return; const { t, run, was } = scrub; clearTimeout(t); scrub = null; body.classList.remove('scrub'); if (!keep) Object.assign(Timer, was); if (run) Timer.start(now()); lastT = now(); Scene.jump(); changed(); }
  const go = ms => { Timer.seek(ms, now()); Scene.jump(); changed(); };
  const full = () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => say('Full screen is blocked here. Open the page in its own window.')); };
  const frame = () => body.style.setProperty('--bar', `${(Scene.film ? Scene.bar() * innerHeight : 0).toFixed(1)}px`), cinema = () => { Scene.film = !Scene.film; say(Scene.film ? 'Cinematic mode is on. It starts when the mouse rests.' : 'Cinematic mode is off.', true); changed(); };
  const wake = (ms = 3800) => { awakeUntil = Math.max(awakeUntil, performance.now() + ms); body.classList.remove('away', 'quiet'); };

  $('tabs').innerHTML = TABS.map(([n, d], i) => `<button id="tab${i}" aria-expanded="false">${ic(d)}<span>${n}</span></button>`).join('');
  $('presets').innerHTML = PRE.map(p => `<button id="pre${p[1]}">${p[0]}</button>`).join('');
  const MOM = [['snow', 'Snow'], ['rain', 'Rain'], ['wind', 'Wind'], ['mist', 'Mist'], ['birds', 'Birds'], ['hikers', 'Hikers'], ['friend', 'Walker ahead'], ['group', 'Walking group'], ['rider', 'Rider'], ['lift', 'A lift'], ['coach', 'Sleigh'], ['train', 'Train'], ['campfire', 'Campfire'], ['company', 'Company'], ['night', 'Night'], ['fireflies', 'Fireflies'], ['visitor', 'Animal'], ['aurora', 'Northern lights'], ['star', 'Shooting star']]; $('moments').innerHTML = MOM.map(m => `<button id="m-${m[0]}">${m[1]}</button>`).join('');
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) sheet(SHEETS[[...$('tabs').children].indexOf(b)]); };
  const nextTrain = () => { const q = Scene.world.rail.ahead(Scene.hk.x), m = q && Math.max(1, Math.round((q.x - 100 - Scene.hk.x) / PACE / 60)); return q && q.x - 100 > Scene.hk.x ? `The next viaduct is about ${m} ${m === 1 ? 'minute' : 'minutes'} further along the path.` : q ? 'The next train is on its way. Look across the valley.' : 'No more viaducts before the summit.'; };
  const ROUTE = { hikers: 1, friend: 1, group: 1, rider: 1, lift: 1, coach: 1, birds: 1, campfire: 1, company: 1, train: 1 };
  $('moments').onclick = e => { const b = e.target.closest('button'); if (!b) return; audio(); const k = b.id.slice(2); if (Scene.lv.inside && ROUTE[k]) return say('You are inside the hut. Outside again after the break.'); if (!Scene.force(k)) say(k === 'train' ? nextTrain() : k === 'lift' ? Timer.phase === 'focus' && Timer.running ? 'No rider can stop here right now. Try again in a moment, earlier on the way.' : 'A rider can only pick you up while you are walking.' : k === 'company' ? Timer.phase === 'idle' ? 'Start the timer first, then you can meet someone at a fire.' : Traffic.camp || Scene.ahead ? 'Someone is already at the fire.' : 'No good spot for a shared fire here. Try again in a moment.' : Traffic.kinds.includes(k) ? 'The trail is busy here right now. Try again in a moment.' : Timer.phase === 'idle' ? 'Start the timer first, then the hiker can stop for a fire.' : Timer.phase === 'break' || Scene.hk.act ? 'There is already a fire for this rest.' : 'No good spot for a fire here. Try again in a moment.'); };
  const pickStop = e => { const g = e.target.closest('.stop'); if (!g) return; const i = +g.dataset.r; chosen = i; drawWay(); $('mapbox').querySelector(`[data-r="${i}"]`)?.focus({ focusVisible: e.type === 'keydown' }); };
  $('mapbox').onclick = pickStop; $('mapbox').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pickStop(e); } };
  $('wgo').onclick = () => { if (Timer.phase !== 'idle' || ritual) return; Journey.go(chosen); lay(); feed(now()); drawMap(); Scene.jump(); changed(); drawWay(); };
  const reconf = c => { clearTimeout(ritual); ritual = 0; Scene.ritual(false); Object.assign(Timer.cfg, c); Timer.reset(); Snd.quiet(true); lay(); drawMap(); Scene.jump(); changed(); };
  const GFX = ['auto', ...Object.keys(TIERS)]; $('gfx').innerHTML = GFX.map(g => `<button id="g-${g}">${g[0].toUpperCase() + g.slice(1)}</button>`).join('');
  let soon = 0;
  $('gfx').onclick = e => { const b = e.target.closest('button'); if (!b) return; gfx = b.id.slice(2); changed(); clearTimeout(soon); soon = setTimeout(() => say('Getting the new picture ready. The walk goes on.'), 700); Scene.change(gfx, () => { clearTimeout(soon); rebuild(); }); };
  $('presets').onclick = e => { const b = e.target.closest('button'), p = b && PRE[[...$('presets').children].indexOf(b)]; if (p) reconf({ focus: p[1], brk: p[2], rounds: p[3] }); };
  $('sTime').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { const k = b.dataset.k; reconf({ [k]: num(Timer.cfg[k] + +b.dataset.d, LIM[k], Timer.cfg[k]) }); } });
  $('hairs').innerHTML = Kit.HAIR.map(([n, c], i) => `<button id="h-${i}" style="--c:${c}" aria-label="${n}" title="${n}"></button>`).join('');
  $('sexes').onclick = e => { const b = e.target.closest('button'); if (!b) return; Kit.S.sex = b.id.slice(2); Kit.refresh(); drawMe(); save(); };
  $('hairs').onclick = e => { const b = e.target.closest('button'); if (!b) return; Kit.S.hair = +b.id.slice(2); Kit.refresh(); drawMe(); save(); };
  $('tone').oninput = () => { Kit.S.tone = $('tone').value / 100; Kit.refresh(); drawMe(); }; $('tone').onchange = save;
  Kit.onFind = f => { brought = f; say(`You found ${an(f)}`, true); Snd.cue('find'); spots(); if ($('sMe').classList.contains('open')) drawMe(); save(); };
  $('drinks').onclick = e => { const b = e.target.closest('button'); if (!b) return; Room.brew(b.id.slice(2)); controls(); save(); };
  Room.onShelf = l => { const n = Shelf.ITEMS[l[0]].name; say(l.length > 1 ? `Keepsakes from ${l.length} regions now stand on the shelf.` : `${n[0].toUpperCase()}${n.slice(1)} from ${low(REGIONS[l[0]].name)} now stands on the shelf.`, true); save(); };
  const jot = () => { if (innerWidth < 1226) sheet(null); Notes.jot(); }, still = e => e.type !== 'wheel' && !/^pointer/.test(e.type) && (Notes.typing || e.type === 'keydown' && /^n$/i.test(e.key) && !/^(text|)$/.test(e.target.type ?? 'x') && !e.ctrlKey && !e.metaKey && !e.altKey);
  $('stick').onclick = () => Notes.toggle();
  $('jweek').onclick = lookBack; $('psave').onclick = savePack; $('pload').onclick = () => $('pfile').click(); $('pfile').onchange = () => { const f = $('pfile').files[0]; $('pfile').value = ''; loadPack(f); }; Pack.init();
  $('film').onclick = $('cine').onclick = cinema; addEventListener('resize', frame);
  $('live').onclick = () => { Director.live = !Director.live; changed(); };
  $('real').onclick = () => { sky = !sky; feed(now()); changed(); };
  const ROWS = [['rain', 'Rain', 1], ['wind', 'Wind'], ['fire', 'Fire', 1], ['water', 'Stream', 1], ['steps', 'Footsteps'], ['life', 'Wildlife'], ['music', 'Music'], ['noise', 'Brown noise'], ['bell', 'Bells']];
  $('mixer').innerHTML = ROWS.map(([k, n, a]) => `<div class="mix"><label for="v-${k}">${n}</label><input type="range" id="v-${k}" min="0" max="100">${a ? `<button id="k-${k}" aria-pressed="false" aria-label="${n} always on" title="Play it all the time, not only when it happens on the trail">Always</button>` : ''}</div>`).join('');
  for (const [k, , a] of ROWS) {
    const r = $('v-' + k), b = $('k-' + k), show = () => { r.style.setProperty('--v', r.value + '%'); if (b) b.setAttribute('aria-pressed', Snd.keep[k]); }; r.value = Math.round(Snd.vol[k] * 100); show();
    r.oninput = () => { audio(); Snd.setVol(k, r.value / 100); if (a && +r.value && Scene.lv[k === 'water' ? 'stream' : k] < .15) Snd.keep[k] = true; if (a && !+r.value) Snd.keep[k] = false; show(); save(); }; if (k === 'bell') r.onchange = () => Snd.ring(); if (b) b.onclick = () => { audio(); Snd.keep[k] = !Snd.keep[k]; if (Snd.keep[k] && r.value < 5) { r.value = 60; Snd.setVol(k, .6); } show(); save(); };
  }
  for (const f of [$('ask'), $('aim')]) { f.oninput = () => { goal = f.value.slice(0, 80); const o = f === $('ask') ? $('aim') : $('ask'); o.value = goal; paint(); }; f.onchange = save; f.onkeydown = e => { e.stopPropagation(); wake(); if (e.key === 'Enter') { f.blur(); if (f === $('ask')) toggle(); } if (e.key === 'Escape') f.blur(); }; }
  const bar = $('bar'), STEP = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
  bar.onpointerdown = e => { if (e.button || ritual) return; e.preventDefault(); bar.focus({ focusVisible: false }); bar.setPointerCapture(e.pointerId); uncue(); const t = now(), run = Timer.running; Timer.pause(t); scrub = { run, was: { phase: Timer.phase, round: Timer.round, end: 0, rest: Timer.rest } }; body.classList.add('scrub'); scrubTo(spot(e)); };
  bar.onpointermove = e => scrub ? scrubTo(spot(e)) : tip(spot(e));
  bar.onpointerup = () => scrubEnd(true); bar.onpointercancel = bar.onlostpointercapture = () => scrubEnd(false);
  bar.onfocus = () => tip(Timer.at(now()) / Timer.total);
  bar.onkeydown = e => { if (ritual) return; const T = Timer.total, at = Timer.at(now()), to = e.key in STEP ? at + STEP[e.key] * 60000 : e.key === 'Home' ? 0 : e.key === 'End' ? T : null; if (to === null || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!scrub) { go(to); tip(Timer.at(now()) / T); } };
  $('go').onclick = toggle; $('skip').onclick = skip; $('reset').onclick = reset; $('full').onclick = full;
  for (const ev of ['pointermove', 'pointerdown', 'keydown', 'focusin', 'wheel']) addEventListener(ev, e => { if (still(e)) return; touched = performance.now(); wake(); }, { passive: true });
  addEventListener('pointerdown', () => { if ((Timer.running || ritual) && !Snd.on) audio(); });
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('big').open) return; if (e.code === 'Space' && !/BUTTON|INPUT/.test(e.target.tagName)) { e.preventDefault(); toggle(); } if (/^f$/i.test(e.key) && e.target.tagName !== 'INPUT') full(); if (/^c$/i.test(e.key) && !/^(text|)$/.test(e.target.type ?? 'x')) cinema(); if (/^n$/i.test(e.key) && !/^(text|)$/.test(e.target.type ?? 'x')) { e.preventDefault(); jot(); } if (e.key === 'Escape') scrub ? scrubEnd(false) : sheet(null); });
  addEventListener('pagehide', () => { Notes.store(); save(); });

  let inside = null; const tint = () => { const v = Scene.lv.inside ? 1 : 0; if (v === inside) return; inside = v; body.style.setProperty('--deep', v ? Room.deep : region().deep); };
  let resting = false; function rest() { const on = Timer.phase === 'break' && !scrub; if (on === resting) return; resting = on; const k = Notes.rest(on); if (k) setTimeout(() => say(k === 1 ? 'The thought you saved is on the note at the bottom left.' : `The ${k} thoughts you saved are on the note at the bottom left.`, true), 9200); }
  let breathing = false; const BREATH = 10000;
  function breathe(t) {
    const T0 = Scene.T0, on = T0.brk && T0.run && !scrub && T0.left > 18 && (1 - T0.frac) * Timer.dur() < Timer.dur() - 7000 && Scene.hk.act && (Scene.lv.inside > 0 || Scene.hk.act.st === 2); if (on && !breathing) $('breath').style.setProperty('--at', `${-(t % BREATH)}ms`); if (!!on !== breathing) { breathing = !!on; $('breath').classList.toggle('on', breathing); }
    const u = (t % BREATH) / BREATH; Room.breath = on ? u < .4 ? sm(0, .4, u) : 1 - sm(.4, 1, u) : 0;
  }
  function tick() {
    const t = now(), left = Timer.left(t) / 1000, k = Timer.round, focus = Timer.phase === 'focus'; if (focus && Timer.running && !scrub) { const d = cl(t - lastT, 0, Math.min(90000, Timer.dur())); if (spent[k] !== -1) spent[k] = (spent[k] || 0) + d; Journey.walk(seg(k), k, d / 1000); Kit.walk(seg(k).r, d / 1000); } lastT = t;
    const moved = Timer.tick(t);
    if (Timer.running && left < 6 && left > .3 && !cued && !moved && Timer.dur() > 20000) { cued = true; Snd.countdown(left, focus); }
    if (moved) { if (!cued) Snd.chime(moved === 'break'); cued = false; feed(t); if (moved === 'break') arrived(k); if (moved === 'idle') { finish(); Scene.jump(); setTimeout(() => say('That was a good day on the trail.', true), k === undefined ? 0 : 400); hush(); } controls(); save(); wake(5000); }
    paint(); follow(); tint(); rest(); $('notes').style.setProperty('--dim', (Scene.lv.inside ? .84 : 1 - .3 * (Scene.lv.night || 0)).toFixed(2)); const pn = performance.now(); if (pn - Scene.drawn > 500) Scene.sim(pn); if (Math.floor(t / 20000) !== Math.floor((t - 250) / 20000)) save();
    Snd.tick(Scene.lv, Scene.lv.inside ? .22 : U.uWind.value, region().id, 1 - Scene.lv.night); const open = document.querySelector('.sheet.open'), typing = /^(ask|aim)$/.test(document.activeElement?.id || '');
    body.classList.toggle('away', pn > awakeUntil && (Timer.running || Scene.film && !ritual) && !open && !typing && !$('big').open); body.classList.toggle('quiet', pn - touched > HUSH && Timer.running && !open && !typing); Scene.hx.away = body.classList.contains('away'); Scene.hx.ui = body.classList.contains('quiet') || Scene.film && Scene.hx.away ? 0 : 1; Scene.hx.side = open && innerWidth > 1023 ? 1 : 0; Scene.hx.dress = !!open && open.id === 'sMe';
  }
  function loop(t) { requestAnimationFrame(loop); feed(now()); breathe(t); Scene.frame(t, t < awakeUntil + 800); }
  let able = true; try { if (!document.createElement('canvas').getContext('webgl2')) throw 0; Scene.init($('view'), gfx); if (saved.film === true) Scene.film = true; } catch (e) { console.error(e); able = false; Load.late('This scene needs WebGL 2, which is switched off or missing in this browser. Turn on hardware acceleration, or open it in a current Chrome, Edge, Safari or Firefox.'); }
  if (able) { Scene.on_({ say, step: Snd.step, cue: Snd.cue, trail: Snd.trail, warm: k => Load.step(.8 + .16 * k, .5) }); const start = () => { if (start.done) return; start.done = true; requestAnimationFrame(loop); wake(); Load.done(); spots(); if (!Kit.S.met && innerWidth > 1023 && innerHeight > 620 && Timer.phase === 'idle') sheet('sMe'); }; lastT = now(); rebuild().then(start, start); setTimeout(start, 15000); setInterval(tick, 250); }
  Notes.init({ change: () => $('stick').setAttribute('aria-checked', Notes.S.on), jotted: (n, quick) => { if (quick) say(Timer.phase === 'break' ? 'Saved on your thoughts note.' : 'Saved for the break.', true); } });
  { const c = Journal.list[0]; if (c) hangUp(c.id); } hint();
  window.trail = { say, Notes, Pack, Week, lookBack, loadPack, Scene, Snd, Timer, Journey, Journal, rebuild, changed, lay, arrived, sheet, feed: () => feed(now()), tick };
});
