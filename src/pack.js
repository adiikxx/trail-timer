'use strict';
const Pack = (() => {
  const APP = 'trail-timer', MOST = 260e6, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), plain = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const url = b => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = fail; r.readAsDataURL(b); });
  const blob = t => { const m = typeof t === 'string' && t.length < 4e6 && /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(t); if (!m) return null; try { const s = atob(m[2]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: 'image/' + m[1] }); } catch (e) { return null; } };
  let saver = null;
  return {
    init() { if (window.claude?.use) Promise.resolve(window.claude.use('downloads')).then(d => { saver = d; }).catch(() => { }); },
    async save(state) {
      Notes.store(); const parts = [JSON.stringify({ app: APP, version: 1, saved: new Date().toISOString(), ...state, journey: Journey.S, hiker: Kit.S, journal: { list: Journal.list, days: Journal.days }, notes: Notes.S.list, hues: 1 }).slice(0, -1), ',"pictures":{']; let n = 0;
      for (const c of Journal.list.slice()) { const b = await Journal.blob(c.id); if (b) parts.push(`${n++ ? ',' : ''}${JSON.stringify(c.id)}:${JSON.stringify(await url(b))}`); }
      parts.push('}}'); const file = new Blob(parts, { type: 'application/json' }), name = `trail-timer-${Journal.day()}.json`; if (saver) { await saver.save({ filename: name, data: file }); return file; }
      const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return file;
    },
    async load(file) {
      if (!file || file.size > MOST) throw Error('This file is too big for a journey.'); let v; try { v = JSON.parse(await file.text()); } catch (e) { throw Error('This file could not be read.'); } if (plain(v).app !== APP) throw Error('This file does not come from Trail timer.'); if (!(v.version <= 1)) throw Error('This file comes from a newer version of Trail timer.');
      const raw = plain(v.pictures), pics = {}; for (const c of Array.isArray(plain(v.journal).list) ? v.journal.list : []) if (c && typeof c.id === 'string' && has(raw, c.id)) { const b = blob(raw[c.id]); if (b) pics[c.id] = b; }
      Journey.merge(plain(v.journey)); Kit.merge(plain(v.hiker)); const cards = await Journal.merge(plain(v.journal), pics), notes = Notes.merge(v.notes, v.hues); return { cards, notes, cfg: plain(v.cfg), drink: v.drink, goal: v.goal, lastGoal: v.lastGoal, shelf: Array.isArray(v.shelf) ? v.shelf : [] };
    },
  };
})();
