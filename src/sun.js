'use strict';
const Sun = (() => {
  const CITY = { Zurich: [47, 9], Berlin: [52, 13], Vienna: [48, 16], Paris: [49, 2], London: [52, 0], Madrid: [40, -4], Lisbon: [39, -9], Rome: [42, 12], Amsterdam: [52, 5], Brussels: [51, 4], Copenhagen: [56, 13], Oslo: [60, 11], Stockholm: [59, 18], Helsinki: [60, 25], Warsaw: [52, 21], Prague: [50, 14], Budapest: [47, 19], Athens: [38, 24], Istanbul: [41, 29], Moscow: [56, 38], Dublin: [53, -6], New_York: [41, -74], Toronto: [44, -79], Chicago: [42, -88], Denver: [40, -105], Phoenix: [33, -112], Los_Angeles: [34, -118], Vancouver: [49, -123], Mexico_City: [19, -99], Sao_Paulo: [-24, -47], Buenos_Aires: [-35, -58], Santiago: [-33, -71], Johannesburg: [-26, 28], Cairo: [30, 31], Dubai: [25, 55], Kolkata: [23, 80], Calcutta: [23, 80], Bangkok: [14, 100], Singapore: [1, 104], Hong_Kong: [22, 114], Shanghai: [31, 121], Tokyo: [36, 140], Seoul: [38, 127], Sydney: [-34, 151], Melbourne: [-38, 145], Brisbane: [-27, 153], Perth: [-32, 116], Auckland: [-37, 175] };
  function place(d = new Date()) { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { } const c = CITY[z.split('/').pop()]; if (c) return c; const y = d.getFullYear(), off = Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()); return [/^(Australia|Antarctica|America\/(Argentina|Montevideo|Asuncion))/.test(z) ? -34 : 46, -off / 4]; }
  function times(d, [lat, lon] = place(d)) {
    const n = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, b = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b), dec = -.4091 * Math.cos(2 * Math.PI * (n + 10) / 365.25), p = lat * Math.PI / 180;
    const H = Math.acos(Math.min(1, Math.max(-1, (Math.sin(-.01454) - Math.sin(p) * Math.sin(dec)) / (Math.cos(p) * Math.cos(dec))))) * 12 / Math.PI, utc = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600, s = (utc + lon / 15 + eot / 60 - 12 + 48) % 24, at = s >= 12 ? s - 24 : s; return { H, at, rise: new Date(+d + (-H - at) * 36e5), set: new Date(+d + (H - at) * 36e5) };
  }
  const seg = (a, b, u, v, x) => u + (v - u) * Math.min(1, Math.max(0, (x - a) / (b - a)));
  function hour(d = new Date(), where) {
    const { H, at } = times(d, where); if (at < 0) return at < -H - .7 ? .82 : at < -H + .5 ? seg(-H - .7, -H + .5, .91, 1.02, at) : at < -H + 1.8 ? seg(-H + .5, -H + 1.8, 1.02, 1.13, at) : 1.2;
    return at < H - 1.6 ? .3 : at < H - .15 ? seg(H - 1.6, H - .15, .42, .52, at) : at < H + .35 ? seg(H - .15, H + .35, .52, .6, at) : at < H + 1 ? seg(H + .35, H + 1, .6, .73, at) : .8;
  }
  return { times, hour, place };
})();
if (typeof module !== 'undefined') module.exports = Sun;
