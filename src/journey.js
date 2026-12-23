'use strict';
const Journey = (() => {
  const LEN = 4 * 3600, START = 3, M = PACE, S = { r: 0, p: [], done: [] };
  const N = REGIONS.length, at = r => { const x = (S.p[r] || 0) * M; return x < 100 ? 0 : x; };
  const next = (r, done = S.done) => { const low = Math.min(...REGIONS.map((_, i) => done[i] || 0)); for (let i = 1; i <= N; i++) { const q = (r + i) % N; if ((done[q] || 0) === low) return q; } return (r + 1) % N; };
  const api = {
    S, LEN, next,
    load(v) {
      if (!v) return; const ok = (a, hi) => REGIONS.map((_, i) => Number.isFinite(a?.[i]) ? cl(a[i], 0, hi) : 0);
      S.r = cl(v.r | 0, 0, N - 1); S.p = ok(v.p, LEN * 3); S.done = ok(v.done, 999).map(Math.floor);
    },
    merge(v) {
      const far = q => REGIONS.reduce((s, _, i) => s + (q.done[i] || 0) * LEN + (q.p[i] || 0), 0), old = JSON.parse(JSON.stringify(S)), mine = far(S); api.load(v); const more = far(S) > mine;
      REGIONS.forEach((_, i) => { const a = old.done[i] || 0, b = S.done[i]; if (a > b || a === b && (old.p[i] || 0) > S.p[i]) { S.done[i] = a; S.p[i] = old.p[i] || 0; } }); if (!more) S.r = old.r;
    },
    open: r => r < START || r === S.r || !!S.done[r] || (S.p[r] || 0) > 60,
    goal: r => LEN,
    share: r => cl((S.p[r] || 0) / LEN),
    go(r) { if (api.open(r)) S.r = r; },
    plan(cfg) {
      const L = cfg.focus * 60 * M, out = [], done = S.done.slice(); let r = S.r, k = 0, x = at(r);
      while (k < cfg.rounds) {
        const need = Math.max(1, Math.round((LEN * M - x) / L)), n = Math.min(need, cfg.rounds - k); out.push({ r, x, L, need, n, k });
        k += n; if (n < need) break; done[r] = (done[r] || 0) + 1; r = next(r, done); x = at(r);
      }
      return out;
    },
    find(plan, round) { return plan.find(s => round < s.k + s.n) || plan[plan.length - 1]; },
    camp: (s, round) => s.x + (round - s.k + 1) * s.L,
    end: s => s.x + s.need * s.L,
    summit: (s, round) => round - s.k + 1 === s.need,
    walk(s, round, sec) { const r = s.r, top = api.camp(s, round) / M; if ((S.p[r] || 0) < top) S.p[r] = Math.min(top, (S.p[r] || 0) + sec); },
    arrive(s, round) {
      const top = api.camp(s, round) / M; if ((S.p[s.r] || 0) > top - 5) S.p[s.r] = top; if (!api.summit(s, round) || S.p[s.r] < top * .9 - 60) return false;
      S.done[s.r] = (S.done[s.r] || 0) + 1; S.p[s.r] = 0; S.r = next(s.r); return true;
    },
    stop(r, u) { const s = REGIONS[r].stops; return u < .01 ? s[0] : u > .995 ? s[10] : s[cl(Math.round(u * 10), 1, 9)]; },
    height(r, u) { const a = REGIONS[r].alt; return Math.round(mix(a[0], a[1], cl(u))); },
  };
  api.load({}); return api;
})();
if (typeof module !== 'undefined') module.exports = Journey;
