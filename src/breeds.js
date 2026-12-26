'use strict';
const Breeds = (() => {
  const c1 = new Color(), c2 = new Color(), hyp = Math.hypot, abs = Math.abs, max = Math.max, min = Math.min;
  const soft = (x, y, z) => { const n = .5 + .5 * noise(x * 26 + 3, y * 24 + z * 21); return (a, b, v) => sm(a, b, v + (n - .5) * (b - a) * 1.2); };
  const dye = (l, base, ...mix) => { c1.set(base); for (const [c, k] of mix) if (k > 0) c1.lerp(c2.set(c), min(1, k)); return [c1.r, c1.g, c1.b, l]; };
  const isHead = (x, y, z) => z > .36 && y > .66, isTail = (x, y, z) => z < -.4, isLeg = (x, y, z) => y < .33 && (z > .1 || z < -.1), isEar = (x, y, z) => abs(x) > .082 && z < .475 && y > .7 || y > .872;

  const BASE = {
    size: 1, rough: 1, torso: [.148, .125], chest: [.13, .165, .15], hip: [.122, .14, .135], breast: [.105, .14, .085], neck: [.118, .088], skull: [.088, .078, .094], muzzle: [.053, .037, .606], chin: [.03, .018, .055], cheek: [.042, .042, .05], shoulder: [.058, .11, .08], fore: [.056, .042, .034], thigh: [.062, .125, .098], hind: [.07, .058, .033, .031], paw: 1,
    tail: [.036, .05, .052, .056, .056, .026], end: [.31, -.655], eye: [.04, .815, .513, '#2a150a'], nose: [.772, .637, 1], up: 0, roll: 0,
  };
  const plate = (cone, x, y, z, a, b, ra, rb, n, k) => { const d = ((x - a[0]) * n[0] + (y - a[1]) * n[1] + (z - a[2]) * n[2]) * (k - 1); return cone(x + n[0] * d, y + n[1] * d, z + n[2] * d, a, b, ra, rb) / (1 + (k - 1) * .55); }, Z = [0, 0, 1];
  const EARS = {
    hang: ({ smin, cone, ball }) => ({ lo: [.045, .69, .345], hi: [.135, .885, .5], f: (x, y, z) => smin(plate(cone, x, y, z, [.09, .81, .407], [.106, .736, .449], .047, .018, [.98, .2, 0], 3.1), ball(x, y, z, [.074, .838, .408], [.027, .017, .04]), .02) }),
    round: ({ smin, ball }) => ({ lo: [.045, .7, .345], hi: [.135, .885, .495], f: (x, y, z) => smin(smin(ball(x, y, z, [.091, .81, .412], [.016, .034, .042]), ball(x, y, z, [.1, .768, .424], [.013, .043, .034]), .02), ball(x, y, z, [.074, .834, .41], [.024, .017, .034]), .02) }),
    tipped: ({ smin, cone }) => ({ lo: [.012, .8, .34], hi: [.135, .955, .49], f: (x, y, z) => smin(plate(cone, x, y, z, [.054, .84, .404], [.08, .908, .41], .038, .019, Z, 2.5), plate(cone, x, y, z, [.081, .912, .416], [.093, .874, .452], .021, .005, [0, .7, .71], 2.6), .006) }),
    prick: ({ cone, ball }) => ({ lo: [.004, .79, .34], hi: [.12, .965, .47], f: (x, y, z) => max(plate(cone, x, y, z, [.051, .838, .4], [.069, .938, .402], .041, .004, Z, 2.1), -ball(x, y, z, [.058, .874, .4265], [.022, .044, .019])) }),
    button: ({ smin, cone }) => ({ lo: [.02, .81, .36], hi: [.14, .935, .51], f: (x, y, z) => smin(plate(cone, x, y, z, [.056, .85, .408], [.079, .889, .416], .032, .024, Z, 2), plate(cone, x, y, z, [.081, .89, .424], [.101, .846, .47], .025, .004, [.3, .66, .69], 2.1), .009) }),
  };

  const bernese = c => (x, y, z) => {
    const X = abs(x), m = soft(x, y, z); let w = 0, r = 0, l = .75;
    if (isHead(x, y, z)) {
      l = .3; const f = m(.022 + .03 * sm(.53, .6, z), .012 + .02 * sm(.53, .6, z), X) * sm(.44, .48, z); w = max(f * sm(.72, .74, y), sm(.565, .59, z) * sm(.05, .03, X)); r = max(sm(.018, .012, hyp(X - .036, y - .842, (z - .5) * .8)), m(.775, .762, y) * sm(.028, .045, X) * sm(.44, .47, z)); if (X > .075 && z < .47) { r = 0; l = .55; }
    } else if (isTail(x, y, z)) { l = 1.25; w = m(.4, .345, y); }
    else if (isLeg(x, y, z)) { l = mix(.25, .8, sm(.12, .33, y)); w = m(.12, .085, y); r = m(.31, .25, y); }
    else { w = m(.085, .05, X) * m(.29, .33, z) * sm(.7, .62, y); if (z > .1 && z < .3) w = max(w, m(.05, .03, X) * sm(.36, .33, y)); l = z > .24 ? 1.15 : z < -.2 && y < .45 ? 1.1 : .85; r = m(.36, .32, y) * (z < -.18 ? 1 : 0) * .8; }
    return dye(l, c.main, [c.tan, cl(r)], [c.white, cl(w)]);
  };
  const labrador = c => (x, y, z) => {
    const X = abs(x), m = soft(x, y, z), fleck = .5 + .5 * noise(x * 90 + 7, y * 95 + z * 80); let l = .26, g = 0, a = 0, e = 0;
    if (isEar(x, y, z)) { l = .16; e = 1; }
    else if (isHead(x, y, z)) { l = z > .52 ? .07 : .16; if (c.grey) g = max(sm(.52, .575, z) * sm(.785, .735, y) * (.3 + .7 * sm(.3, .75, fleck)), .26 * sm(.02, .012, hyp(X - .034, y - .84, (z - .5) * .8)) * fleck) * .78; a = sm(.75, .72, y) * .5; }
    else if (isTail(x, y, z)) { l = .34; a = sm(.42, .36, y) * .4; }
    else if (isLeg(x, y, z)) { l = mix(.1, .24, sm(.12, .33, y)); a = .35 * sm(.3, .16, y); if (c.grey) g = sm(.06, .03, y) * fleck * .3; }
    else { a = max(m(.4, .34, y) * .7, sm(.3, .37, z) * sm(.62, .5, y) * .5); l = y < .38 ? .2 : .28; if (c.grey) g = sm(.31, .36, z) * sm(.5, .42, y) * sm(.45, .85, fleck) * .3; }
    return dye(l, c.main, [c.light, a], [c.ear, e], [c.grey || c.main, g]);
  };
  const golden = c => (x, y, z) => {
    const X = abs(x), m = soft(x, y, z); let l = .72, a = 0, e = 0;
    if (isEar(x, y, z)) { l = .5; e = .8; }
    else if (isHead(x, y, z)) { l = z > .52 ? .07 : .19; a = max(sm(.52, .59, z) * .55, sm(.77, .72, y) * .6, .5 * sm(.022, .012, hyp(X - .036, y - .842, (z - .5) * .8))); if (z < .43 && y < .76) l = .75; }
    else if (isTail(x, y, z)) { a = m(.47, .36, y - (z + .4) * .3) * .9; l = 1.1 + .75 * a; }
    else if (isLeg(x, y, z)) { const back = z > 0 ? sm(.19, .15, z) : sm(-.3, -.36, z) * sm(.1, .16, y); l = mix(.2, .6, sm(.12, .33, y)) + .85 * back * sm(.07, .15, y); a = .35 + .55 * back; }
    else { a = max(m(.41, .33, y), sm(.3, .37, z) * sm(.7, .56, y) * .8, sm(-.26, -.36, z) * sm(.5, .4, y) * .9); l = .7 + .75 * a; }
    return dye(l, c.main, [c.light, a], [c.ear, e]);
  };
  const collie = c => (x, y, z) => {
    const X = abs(x), m = soft(x, y, z), blot = c.blot ? sm(.5, .6, .5 + .5 * noise(x * 13 + z * 9 + 2, y * 12 - z * 7)) : 0; let w = 0, t = 0, l = .85;
    if (isEar(x, y, z)) { l = .15; }
    else if (isHead(x, y, z)) { l = z > .52 ? .1 : .32; const f = m(.024 + .02 * sm(.53, .6, z), .012 + .014 * sm(.53, .6, z), X) * sm(.4, .45, z); w = max(f, sm(.55, .575, z), m(.752, .735, y) * sm(.45, .49, z), m(.71, .68, y)); if (c.tan) t = max(sm(.018, .012, hyp(X - .036, y - .842, (z - .5) * .8)), sm(.78, .765, y) * sm(.03, .045, X) * sm(.44, .47, z)) * (1 - w); if (z < .43 && y < .77) l = .8; }
    else if (isTail(x, y, z)) { l = 1.45; w = m(.4, .345, y); }
    else if (isLeg(x, y, z)) { const back = z > 0 ? sm(.19, .15, z) : sm(-.3, -.36, z) * sm(.1, .16, y); l = mix(.22, .6, sm(.12, .33, y)) + .55 * back * sm(.07, .15, y); w = z > 0 ? m(.36, .3, y) : m(.17, .12, y); if (c.tan) t = z < 0 ? m(.24, .19, y) : m(.38, .34, y); }
    else { w = max(m(.225, .265, z + (y - .5) * .28), m(.4, .36, y) * sm(-.16, .02, z)); l = z > .22 ? 1.35 : z < -.2 && y < .45 ? 1.3 : .85; }
    return dye(l, c.main, [c.blot || c.main, blot], [c.tan || c.main, cl(t)], [c.white, cl(w)]);
  };
  const husky = c => (x, y, z) => {
    const X = abs(x), m = soft(x, y, z); let w = 0, l = .8, d = 0;
    if (isEar(x, y, z)) { l = .3; w = z > .407 && y < .925 && hyp(X - .06, (y - .872) * .5) < .024 ? .8 : 0; d = .6; }
    else if (isHead(x, y, z)) { l = z > .52 ? .1 : .34; const mask = max(m(.803, .782, y) * sm(.4, .45, z), sm(.0165, .01, hyp(X - .036, y - .845, (z - .505) * .7)), m(.775, .735, y)), stripe = sm(.013, .007, X) * sm(.545, .5, z) * sm(.8, .83, y); w = max(mask, sm(.52, .545, z) * sm(.018, .03, X + (.8 - y) * .5)); w *= 1 - stripe; d = (1 - w) * .5; if (z < .43 && y < .78) l = .95; }
    else if (isTail(x, y, z)) { l = 1.5; const s = (z + .4) * -.35; w = m(.45 - s, .37 - s, y) * .95; d = .25; }
    else if (isLeg(x, y, z)) { l = mix(.25, .7, sm(.12, .33, y)); w = z > 0 ? 1 : max(m(.27, .21, y), sm(-.24, -.18, z)); }
    else { w = max(m(.47, .39, y - z * .12), sm(.3, .35, z) * sm(.68, .58, y)); l = z > .24 ? 1.15 : .85; d = sm(.52, .6, y) * .6; }
    return dye(l, c.main, [c.dark, d], [c.white, cl(w)]);
  };
  const terrier = c => (x, y, z) => {
    const X = abs(x), m = soft(x, y, z); let p = 0, q = 0, l = .34;
    if (isEar(x, y, z)) { l = .14; p = 1; q = .35; }
    else if (isHead(x, y, z)) { l = z > .52 ? .12 : .18; p = m(.014, .026, X) * m(.56, .53, z) * sm(.73, .755, y) * sm(.36, .4, z + (y - .7) * .3); }
    else if (isTail(x, y, z)) { l = .34; p = sm(-.47, -.44, z); }
    else if (isLeg(x, y, z)) l = mix(.14, .3, sm(.12, .33, y));
    else { p = max(m(.115, .085, hyp(x - .03, (y - .6) * .8, z + .3)), m(.1, .075, hyp(x - .12, y - .5, (z + .02) * .8)), m(.075, .055, hyp(x + .13, y - .54, (z - .02) * .9))); l = .36; }
    return dye(l, c.main, [c.patch, cl(p)], [c.dark || c.patch, p * q]);
  };

  const LIST = [
    { id: 'bernese', name: 'Bernese', paint: bernese, coats: [['Black, tan and white', '#211d1b', { main: '#211d1b', white: '#f3ede2', tan: '#b0602f' }], ['Brown, tan and white', '#5a3521', { main: '#4a2b1b', white: '#f3ede2', tan: '#b8743f' }]] },
    { id: 'labrador', name: 'Labrador', paint: labrador, ear: 'hang', size: .97, rough: .72, torso: [.156, .137], chest: [.14, .17, .158], hip: [.129, .142, .14], breast: [.112, .142, .088], neck: [.124, .102], skull: [.094, .081, .097], muzzle: [.059, .046, .604], chin: [.036, .022, .056], cheek: [.049, .046, .052], fore: [.059, .045, .037], hind: [.074, .06, .036, .034], paw: 1.06, tail: [.046, .045, .045, .038, .038, .017], end: [.325, -.665], eye: [.042, .816, .518, '#6a3a17'], nose: [.772, .643, 1.12],
      coats: [['Black', '#1c1918', { main: '#1b1817', light: '#241f1c', ear: '#171413' }], ['Black with a grey muzzle', '#1c1918', { main: '#1b1817', light: '#241f1c', ear: '#171413', grey: '#a39c94' }], ['Brown', '#5b3522', { main: '#4b2a1a', light: '#5f3a26', ear: '#3f2215' }], ['Yellow', '#dfc08c', { main: '#d1b284', light: '#eedfc4', ear: '#b88f5c' }]] },
    { id: 'golden', name: 'Golden', paint: golden, ear: 'round', muzzle: [.055, .041, .605], skull: [.09, .08, .095], chin: [.032, .02, .055], end: [.3, -.67], eye: [.04, .815, .514, '#3a1d0c'], nose: [.772, .639, 1.02],
      coats: [['Gold', '#cfa066', { main: '#bf935c', light: '#ecd3a8', ear: '#a3733f' }], ['Cream', '#ecdcbf', { main: '#e0cba6', light: '#f6eedd', ear: '#cbab7b' }], ['Red gold', '#a4683d', { main: '#8a5f43', light: '#c99f75', ear: '#6e4932' }]] },
    { id: 'collie', name: 'Collie', paint: collie, ear: 'tipped', size: .9, torso: [.136, .115], chest: [.118, .154, .143], hip: [.11, .13, .128], breast: [.095, .134, .08], neck: [.108, .08], skull: [.08, .071, .092], muzzle: [.047, .031, .61], chin: [.026, .016, .054], cheek: [.036, .037, .05], fore: [.05, .037, .03], hind: [.062, .051, .03, .028], paw: .92, eye: [.037, .811, .512, '#4a2610'], nose: [.77, .637, .9],
      coats: [['Black and white', '#22201f', { main: '#201d1d', white: '#f5f1e9' }], ['Black, tan and white', '#6d4326', { main: '#201d1d', white: '#f5f1e9', tan: '#ae6632' }], ['Red and white', '#8b4a24', { main: '#70442d', white: '#f7f1e6' }], ['Blue merle', '#7d8894', { main: '#7f8b98', white: '#f3f1ec', blot: '#2b2d32', tan: '#b0713f' }]] },
    { id: 'husky', name: 'Husky', paint: husky, ear: 'prick', size: .97, up: 1.12, roll: 1.02, torso: [.144, .122], chest: [.126, .162, .147], neck: [.12, .092], skull: [.088, .076, .092], muzzle: [.05, .035, .6], chin: [.029, .018, .053], tail: [.036, .048, .052, .054, .054, .028], eye: [.039, .813, .511, '#4a8cb8'], nose: [.77, .631, .98],
      coats: [['Grey and white', '#747b84', { main: '#6b727b', dark: '#33373d', white: '#f4f3ef' }], ['Black and white', '#26282c', { main: '#2b2d32', dark: '#17181b', white: '#f4f3ef' }], ['Red and white', '#a9683c', { main: '#93644a', dark: '#6a4431', white: '#f7f1e7' }]] },
    { id: 'terrier', name: 'Terrier', paint: terrier, ear: 'button', size: .66, rough: .9, up: 1.15, roll: -.12, torso: [.142, .122], chest: [.122, .155, .145], hip: [.114, .132, .13], breast: [.1, .136, .082], neck: [.106, .086], skull: [.1, .088, .103], muzzle: [.055, .041, .61], chin: [.034, .021, .056], cheek: [.044, .044, .05], fore: [.054, .041, .035], hind: [.068, .055, .034, .033], paw: 1.08, tail: [.036, .032, .032, .024, .024, .012], end: [.37, -.6], eye: [.045, .823, .522, '#24120a'], nose: [.775, .644, 1.05],
      coats: [['White and brown', '#a5622f', { main: '#f3eee4', patch: '#8c5530', dark: '#68391d' }], ['White and black', '#2a2625', { main: '#f3eee4', patch: '#262221', dark: '#1a1716' }], ['Sandy', '#cfa46a', { main: '#d5ad74', patch: '#b98347', dark: '#9a6732' }]] },
  ].map(b => ({ ...BASE, ...b })), byId = Object.fromEntries(LIST.map(b => [b.id, b]));
  const DYES = [['Red', '#b9302a'], ['Orange', '#f0761c'], ['Blue', '#2f62b0'], ['Green', '#3c7d4a'], ['Violet', '#76479c'], ['White', '#e9e2d4']], WEARS = [['scarf', 'Scarf'], ['harness', 'Harness'], ['collar', 'Collar'], ['none', 'Nothing']];
  const clean = v => { v = v && typeof v === 'object' ? v : {}; const b = Object.hasOwn(byId, v.breed) ? v.breed : 'bernese', whole = (x, n) => Number.isInteger(x) && x >= 0 && x < n ? x : 0; return { breed: b, coat: whole(v.coat, byId[b].coats.length), wear: WEARS.some(w => w[0] === v.wear) ? v.wear : 'scarf', dye: whole(v.dye, DYES.length), name: typeof v.name === 'string' ? [...v.name.replace(/[\u202a-\u202e\u2066-\u2069]/g, '').replace(/[\s\x00-\x1f\x7f]+/g, ' ').trim()].slice(0, 20).join('').trim() : '' }; };
  return { LIST, byId, EARS, DYES, WEARS, clean };
})();
