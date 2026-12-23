'use strict';
const Journal = (() => {
  const KEY = 'trail-journal', MAX = 300, pics = new Map(); let list = [], days = {}, db = null;
  const day = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const text = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', num = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a;
  const clean = c => c && Number.isFinite(c.t) ? { id: text(c.id, 40) || String(c.t), t: c.t, goal: text(c.goal, 80), r: num(c.r, 0, 99) | 0, place: text(c.place, 60), alt: num(c.alt, 0, 9000) | 0, min: num(c.min, 0, 999) | 0, h: num(c.h, 0, 1) } : null;
  try { const v = JSON.parse(localStorage.getItem(KEY)) || {}; list = (Array.isArray(v.list) ? v.list : []).map(clean).filter(Boolean).slice(0, MAX); for (const k in v.days || {}) if (/^\d{4}-\d\d-\d\d$/.test(k)) days[k] = [num(v.days[k][0], 0, 99) | 0, num(v.days[k][1], 0, 1440)]; } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ list, days })); } catch (e) { } };
  const open = () => db || (db = new Promise(done => { try { const q = indexedDB.open('trail-timer', 1); q.onupgradeneeded = () => q.result.createObjectStore('cards'); q.onsuccess = () => done(q.result); q.onerror = q.onblocked = () => done(null); } catch (e) { done(null); } }));
  const store = (mode, f) => open().then(d => d && new Promise(done => { try { const q = f(d.transaction('cards', mode).objectStore('cards')); q.onsuccess = () => done(q.result); q.onerror = () => done(null); } catch (e) { done(null); } }));
  return {
    get list() { return list; }, get days() { return days; }, day, blob: id => store('readonly', s => s.get(id)).then(b => b instanceof Blob ? b : null),
    async merge(v, pics) {
      const mine = new Set(list.map(c => c.id)), more = (Array.isArray(v.list) ? v.list : []).slice(0, MAX * 2).map(clean).filter(c => c && !mine.has(c.id) && mine.add(c.id)), sum = {}; list = [...list, ...more].sort((a, b) => b.t - a.t); for (const old of list.splice(MAX)) this.drop(old.id);
      for (const c of list) { const s = sum[day(c.t)] ||= [0, 0]; s[0]++; s[1] += c.min; } const past = v.days && typeof v.days === 'object' ? v.days : {}; for (const k of new Set([...Object.keys(past), ...Object.keys(sum)])) if (/^\d{4}-\d\d-\d\d$/.test(k)) { const a = days[k] || [0, 0], b = Array.isArray(past[k]) ? past[k] : [0, 0], c = sum[k] || [0, 0]; days[k] = [Math.max(a[0], num(b[0], 0, 99) | 0, c[0]), Math.max(a[1], num(b[1], 0, 1440), Math.min(1440, c[1]))]; }
      save(); for (const c of list) if (Object.hasOwn(pics, c.id) && !(await this.blob(c.id))) { pics[c.id] && await store('readwrite', s => s.put(pics[c.id], c.id)); } return more.filter(c => list.includes(c)).length;
    },
    today(t) { return days[day(t)] || [0, 0]; }, get total() { let m = 0; for (const k in days) m += days[k][1]; return m; },
    log(min, t = Date.now()) { const k = day(t), d = days[k] || (days[k] = [0, 0]); d[0]++; d[1] += min; save(); },
    add(card, canvas) {
      const c = clean({ t: Date.now(), ...card, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }); list.unshift(c); for (const old of list.splice(MAX)) this.drop(old.id); save(); if (!canvas) return Promise.resolve(c);
      return new Promise(done => canvas.toBlob(b => { if (b) { pics.set(c.id, URL.createObjectURL(b)); store('readwrite', s => s.put(b, c.id)); } done(c); }, 'image/jpeg', .86));
    },
    async picture(id) { if (pics.has(id)) return pics.get(id); const b = await store('readonly', s => s.get(id)); if (!(b instanceof Blob)) return null; const u = URL.createObjectURL(b); pics.set(id, u); return u; },
    drop(id) { const u = pics.get(id); if (u) URL.revokeObjectURL(u); pics.delete(id); store('readwrite', s => s.delete(id)); },
    remove(id) { list = list.filter(c => c.id !== id); this.drop(id); save(); },
  };
})();
