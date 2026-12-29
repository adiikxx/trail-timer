'use strict';
const Body = (() => {
  const { smin, cone, ball } = Sculpt, { abs, hypot, min, max, sin, cos, sqrt, PI, exp } = Math, smax = (a, b, k) => -smin(-a, -b, k);
  const PART = { jacket: 1, pants: 2, skin: 3, hair: 4, hat: 5, pack: 6, boots: 7, gloves: 8, scarf: 9, dark: 10, metal: 11, cuff: 12, sole: 13 };
  const AX = sin(22 / 57.2958), AY = -cos(22 / 57.2958), ARM = { x: .185, y: 1.415, z: -.01 };
  const at = (rows, y, k) => { let i = 1; while (i < rows.length - 1 && y > rows[i][0]) i++; const a = rows[i - 1], b = rows[i], t = cl((y - a[0]) / (b[0] - a[0])); return a[k] + (b[k] - a[k]) * t * t * (3 - 2 * t); };
  const TORSO = { m: [[.5, .235, .165, -.01], [.7, .22, .155, -.01], [.84, .203, .145, -.008], [.95, .19, .135, -.004], [1.07, .176, .125, -.002], [1.2, .173, .13, 0], [1.31, .177, .134, .002], [1.385, .172, .114, -.006], [1.44, .146, .092, -.014], [1.485, .088, .078, -.014], [1.54, .078, .076, -.006]],
    f: [[.5, .24, .165, -.01], [.7, .225, .158, -.01], [.84, .208, .15, -.01], [.95, .192, .14, -.006], [1.07, .158, .116, 0], [1.2, .158, .122, .004], [1.29, .165, .13, .01], [1.385, .158, .106, -.006], [1.44, .132, .086, -.014], [1.485, .082, .074, -.014], [1.54, .073, .072, -.006]] };

  function fields(L) {
    const F = L.sex === 'f', wide = { slim: .93, normal: 1, broad: 1.09 }[L.build], K = L.jacketKind, puff = { shell: 0, down: .017, fleece: .004, coat: .008 }[K], hem = K === 'coat' ? .52 : K === 'down' ? .87 : .835, rows = TORSO[F ? 'f' : 'm'], limb = (F ? .92 : 1) * mix(1, wide, .6);
    const armAt = (X, y) => (X - ARM.x) * AX + (y - ARM.y) * AY;
    const torso = (x, y, z) => { const w = at(rows, y, 1) * wide + puff, d = at(rows, y, 2) * mix(1, wide, .7) + puff, c = at(rows, y, 3), X = abs(x) / w, Z = abs(z - c) / d, k = (X ** 2.5 + Z ** 2.5) ** .4; return k < .05 ? -d : (k - 1) * min(w, d) * mix(1, hypot(x, z - c) / (k * min(w, d)), .55); };
    const armR = s => mix(.053, mix(.064, .057, sm(.1, .28, s)), sm(-.01, .1, s)) * limb + mix(0, -.012, sm(.3, .52, s)) + puff * .9;
    const arm = (x, y, z) => { const X = abs(x), s = armAt(X, y), t = cl(s, -.01, .515), px = X - ARM.x - AX * t, py = y - ARM.y - AY * t, pz = z - ARM.z - mix(-.002, .014, sm(.28, .53, t)) + .004 * sm(.1, .28, t); return hypot(px, py, pz) - armR(t); };
    const legR = y => mix(.056, .092, sm(.12, .9, y)) * mix(1, wide, .6) + .006;
    const legX = y => mix(.105, .097, sm(.1, .9, y)), legZ = y => y > .5 ? mix(.012, -.006, (y - .5) / .43) : mix(-.018, .012, (y - .09) / .41);
    const trouser = (x, y, z) => { const X = abs(x), t = cl(y, .11, .93); let d = hypot(X - legX(t), z - legZ(t), max(0, abs(y - t) - .02)) - legR(t); if (y > .7) { d = smin(d, ball(X, y, z, [0, .94, -.008], [.168 * wide * (F ? 1.05 : 1), .13, .122]), .05); d = smin(d, ball(X, y, z, [.075, .885, -.07], [.085, .09, .072]), .05); } return d; };
    const jacket = (x, y, z) => {
      const X = abs(x), A = arm(x, y, z), T0 = torso(x, y, z); let T = T0; if (F) T = smin(T, ball(X, y, z, [.072, 1.268, .098], [.066, .066, .052 + puff]), .07); let d = smin(T, A, mix(.022, .085, sm(1.33, 1.42, y))); if (y < 1.01) d = smin(d, trouser(x, y, z) - .013 - puff * .6 + 3 * max(0, .815 - y), .03);
      if (d < .06) {
        const s = armAt(X, y), on = A < T0 ? 1 : 0, sd = x < 0 ? 5 : 0, H = on ? s : 1.2 - y;
        if (K === 'down') { const v = on ? s / .083 + .2 : (y + .012 * noise(x * 7, y * 5)) / .078, b = abs(sin(PI * v)); d += .017 * (1 - Math.pow(b, .55)); }
        else {
          const soft = K === 'fleece' ? .55 : 1, e = exp(-(((s - .28) / .1) ** 2)), wrist = sm(.36, .5, s); if (on) d -= soft * ((.007 * e + .0055 * wrist) * noise(z * 7 + x * 5 + sd, s * 46 + z * 14) + .004 * noise(s * 9 + sd, z * 12 + y * 5));
          else { const waist = sm(1.22, 1.05, y) * sm(hem - .02, 1, y), pit = exp(-(hypot(X - .15, y - 1.33) ** 2) / .008); d -= soft * (.0065 * waist * noise(x * 6 + z * 5, y * 34 + abs(x) * 12) + .007 * pit * noise((X * .8 + y) * 30, z * 9) + .004 * noise(x * 8 + 3, y * 7 + z * 8)); if (K === 'coat' && y < 1) d -= .012 * sm(1, .6, y) * sin(Math.atan2(x, z) * 9 + 1.2); }
        }
        if (K !== 'coat') d -= .005 * exp(-(((y - hem - .018) / .014) ** 2)) * (on ? 0 : 1); d -= .006 * exp(-(((s - .5) / .013) ** 2)) * on;
      }
      const low = T0 < A + .03 ? hem - y : -1, neck = y - (K === 'fleece' ? 1.51 : 1.535); d = smax(d, low, .012); d = smax(d, neck, .012); const sl = armAt(X, y) - .522; return X > .24 ? smax(d, sl, .01) : d;
    };
    const pants = (x, y, z) => {
      const k = exp(-(((y - .49) / .09) ** 2)), low = sm(.34, .13, y); let d = trouser(x, y, z);
      if (d < .05) d -= (.0065 * k + .008 * low) * noise(z * 8 + x * 9, y * 40 + z * 10) + .0045 * noise(x * 11 + (x < 0 ? 4 : 0), y * 8 + z * 9) + .004 * exp(-(((y - .125) / .012) ** 2)); return smax(smax(d, y - 1.0, .02), .098 - y, .008);
    };
    const boot = (x, y, z) => { const X = abs(x); let d = cone(X, y, z, [.105, .19, -.022], [.105, .07, -.022], .054, .047); d = smin(d, cone(X, y, z, [.105, .052, -.034], [.111, .046, .112], .046, .043), .035); d = smin(d, ball(X, y, z, [.112, .04, .128], [.047, .046, .062]), .03); d -= .006 * exp(-(((y - .185) / .013) ** 2)); if (y < .03) d -= .006 * sm(.034, .026, y); return smax(smax(d, .002 - y, .008), y - .205, .012); };
    const glove = L.gloves ? .0035 : 0, hand = (x, y, z) => {
      const X = abs(x), dx = X - ARM.x, dy = y - ARM.y, s = dx * AX + dy * AY, u = dx * -AY + dy * AX, w = z - .01; let d = cone(s, u, w, [.49, 0, .0], [.56, 0, .002], .026, .03); const px = s - .578, a = hypot(max(abs(px) - .034, 0), max(abs(u) - .003, 0), max(abs(w - .003) - .024, 0)) - .0145; d = smin(d, a, .02);
      for (let i = 0; i < 4; i++) { const c = (i - 1.5) * .0195 + .004, l = [.046, .054, .051, .04][i]; d = smin(d, cone(s, u, w, [.6, .002, c], [.648, -.006, c * .96], .0105, .0096), .006); d = smin(d, cone(s, u, w, [.648, -.006, c * .96], [.648 + l * .74, -.006 - l * .67, c * .9], .0096, .0082), .004); } d = smin(d, cone(s, u, w, [.552, -.004, .026], [.612, -.018, .052], .0135, .0095), .012); return d - glove;
    };
    const skull = (x, y, z) => {
      const X = abs(x); let d = ball(X, y, z, [0, 1.668, .002], [.0755, .087, .097]); d = smin(d, ball(X, y, z, [0, 1.597, .043], [F ? .05 : .056, .066, .06]), .045); d = smin(d, ball(X, y, z, [.036, 1.622, .064], [.03, .026, .03]), .03); d = smin(d, ball(X, y, z, [0, 1.545, .088], [F ? .017 : .023, .017, .017]), .03);
      d = smin(d, ball(X, y, z, [0, 1.677, .083], [.052, .013, .018]), .022); d = smax(d, -ball(X, y, z, [.031, 1.655, .113], [.021, .013, .018]), .02); d = smin(d, cone(X, y, z, [0, 1.658, .095], [0, 1.619, .119], .0075, F ? .0105 : .0125), .012); d = smin(d, ball(X, y, z, [.011, 1.614, .106], [.0085, .007, .01]), .008);
      d = smin(d, ball(X, y, z, [0, 1.588, .099], [.024, .0065, .01]), .008); d = smin(d, ball(X, y, z, [0, 1.576, .098], [.019, .007, .01]), .008); d = smax(d, -ball(X, y, z, [0, 1.582, .115], [.026, .0018, .012]), .004);
      const ex = X - .079, ey = y - 1.644, ez = z + .004, e = hypot(ex / .55, ey, ez * 1.45 + ey * .3) - .029; d = smin(d, max(e * .6, -(hypot(ex - .011, ey - .002, ez - .006) - .016)), .008); return smin(d, cone(X, y, z, [0, 1.44, -.016], [0, 1.575, .0], F ? .05 : .058, F ? .046 : .054), .03);
    };
    const dome = (x, y, z, o) => ball(abs(x), y, z, [0, 1.67, .0], [.077 + o, .089 + o, .099 + o]);
    const H = L.hatKind, rim = (z, f, b) => mix(b, f, sm(-.08, .09, z));
    const hat = {
      beanie: (x, y, z) => { const e = rim(z, 1.69, 1.628); let d = smax(dome(x, y - .004, z, .011) - .004 * sm(1.72, 1.77, y), e - y, .01); d = smin(d, smax(abs(dome(x, y, z, .015)) - .0075, abs(y - e - .024) - .023, .008), .006); return L.sex === 'f' || L.build === 'normal' ? smin(d, ball(x, y, z, [0, 1.79, -.006], [.03, .028, .03]) - .003 * noise(x * 90, y * 90 + z * 70), .004) : d; },
      cap: (x, y, z) => { const e = rim(z, 1.698, 1.665); let d = smax(dome(x, y - .003, z, .009), e - y, .006); return smin(d, ball(x, y, z, [0, 1.7705, 0], [.009, .005, .009]), .004); },
      brim: (x, y, z) => { const e = rim(z, 1.695, 1.66); let d = smax(dome(x, y - .014, z, .009), e - y, .006); return smax(d, -ball(x, y, z, [0, 1.805, 0], [.016, .022, .07]), .025); },
      hood: (x, y, z) => { const b = smin(dome(x, y, z + .008, .026), cone(x, y, z, [0, 1.5, -.02], [0, 1.6, -.03], .095, .1), .05), open = hypot(x / .084, (y - 1.648) / .112) - 1; return smax(max(abs(b) - .008, 1.49 - y), z > .03 ? -open * .07 : -9, .012) - .004 * noise(x * 14, y * 16 + z * 9); },
      helmet: (x, y, z) => { const e = rim(z, 1.7, 1.63); return smin(smax(dome(x, y - .006, z, .021), e - y, .01), ball(x, y, z, [0, 1.7875, 0], [.011, .006, .011]), .006); },
    }[H];
    const HK = L.hairKind, edge = (z, x) => { const X = abs(x); return z > .055 ? 1.722 - .12 * max(0, X - .04) : z > .012 ? mix(1.625, 1.722, sm(.015, .06, z)) : z > -.03 ? mix(1.6, 1.625, sm(-.03, .01, z)) : 1.545; };
    const hair = (x, y, z) => {
      const X = abs(x), o = H !== 'none' && H !== 'hood' ? .004 : HK === 'short' ? .012 : .013; let d = smax(ball(X, y, z, [0, 1.668, -.001], [.077 + o, .088 + o, .099 + o]), edge(z, x) - y, .008); d -= .0035 * noise(x * 60, z * 18 + y * 12); const under = smin(d, smax(cone(X, y, z, [0, 1.6, -.045], [0, 1.545, -.04], .068, .055), 1.54 - y, .01), .03); d = under;
      if (HK === 'bun') d = smin(d, ball(X, y, z, [0, 1.67, -.122], [.038, .036, .032]) - .003 * noise(x * 40, y * 50), .012); if (HK === 'tail') { d = smin(d, ball(X, y, z, [0, 1.665, -.108], [.02, .02, .02]), .012); d = smin(d, min(cone(x, y, z, [0, 1.665, -.125], [.0, 1.57, -.15], .021, .029), cone(x, y, z, [0, 1.57, -.15], [.004, 1.43, -.142], .029, .009)) - .004 * noise(x * 55, y * 9), .01); }
      if (HK === 'long') { const c = max(hypot(x / .098, (z + .03) / .082) - 1, 0), v = smax(smax((hypot(x / .1, (z + .025) / .088) - 1) * .08, y - 1.68, .03), 1.41 + .03 * sin(x * 30) - y, .02); d = smin(d, smax(v, z - .028 + .3 * max(0, 1.6 - y), .015) - .005 * noise(x * 45, z * 40 + y * 4), .02); } return d;
    };
    const beard = L.beard ? (x, y, z) => { const X = abs(x), d = skull(x, y, z) - .0085 - .003 * noise(x * 70, y * 60), top = z > .085 ? (X < .032 && y > 1.6 ? 1.607 : 1.602 - .0) : mix(1.64, 1.605, sm(.0, .07, z)); return smax(smax(smax(d, y - top, .006), -.004 - z, .01), smax(-(hypot(x / .025, (y - 1.582) / .0085) - 1) * .007 * (z > .06 ? 1 : 0) - (z > .06 ? 0 : 9), 1.515 - y, .01), .003); } : null;
    const seat = K === 'down' ? .02 : 0, pack = L.pack ? (x, y, z) => {
      const X = abs(x), zz = z + .225 + seat, sx = mix(.135, .152, sm(.95, 1.35, y)) * mix(1, wide, .5), cy = 1.215, hy = .255, sz = mix(.092, .075, sm(1.25, 1.45, y)), r = .055; let d = hypot(max(X - sx + r, 0), max(abs(y - cy) - hy + r, 0), max(abs(zz) - sz + r, 0)) - r + min(max(X - sx + r, abs(y - cy) - hy + r, abs(zz) - sz + r), 0);
      d = smin(d, hypot(max(X - .115, 0), max(abs(y - 1.475) - .014, 0), max(abs(zz + .004) - .05, 0)) - .036, .018); d = smin(d, hypot(max(X - .07, 0), max(abs(y - 1.09) - .07, 0), max(abs(zz + .092) - .008, 0)) - .026, .012); d = smin(d, hypot(X - .165 * mix(1, wide, .5), max(abs(y - 1.07) - .06, 0), max(abs(zz - .01) - .02, 0)) - .034, .012); d = smin(d, hypot(max(X - .165, 0), y - .925 + seat, zz - .005) - .052, .008);
      if (d < .03) { d -= .005 * noise(x * 9, y * 12) + .003 * noise(x * 20, y * 26 + z * 14); for (const q of [-.085, .085]) d += .004 * exp(-(((x - q) / .009) ** 2)) * (y > .97 ? -1 : 0); } return d;
    } : null;
    const scarf = L.scarf ? (x, y, z) => { const a = Math.atan2(x, z), c = 1.515 - .022 * cos(a), r = hypot(x, (z + .004) * .93), k = hypot((r - .083) * .8, y - c + .012 * sin(a * 2)) - .031; return smin(k, hypot((r - .088) * .85, y - c + .035 + .01 * cos(a + 1)) - .025, .012) - .005 * noise(a * 3.2 + y * 20, y * 60 + a * 2); } : null;
    return { F, K, H, HK, hem, wide, armAt, arm, torso, trouser, jacket, pants, boot, hand, skull, hat, hair, beard, pack, scarf, rim };
  }

  const shapes = {}, jobs = {};
  const keyOf = L => [L.detail, L.sex, L.build, L.jacketKind, L.hatKind, L.hairKind, !!L.beard, !!L.pack, !!L.gloves, !!L.scarf, !!L.lamp].join();
  const shape = L => { const key = keyOf(L); return shapes[key] || (delete jobs[key], shapes[key] = Sculpt.finish(sculpt(L))); };
  function* sculpt(L) {
    const f = fields(L), hero = L.detail === 'hero', q = hero ? 1 : 1.72, ID = Object.fromEntries(Rig.names.map((n, i) => [n, i])), P = [], N = [], I = [], A = [], SI = [], SW = [], W = new Float32Array(Rig.names.length);
    const big = [f.jacket, f.pants, f.pack].filter(Boolean), open = (x, y, z, n, own) => { let a = .05, b = .15; for (const g of big) { a = min(a, max(0, g(x + n[0] * .05, y + n[1] * .05, z + n[2] * .05))); b = min(b, max(0, g(x + n[0] * .15, y + n[1] * .15, z + n[2] * .15))); } return .4 + a * 6.4 + b * 1.9; };
    const put = (n, w) => { if (w > 0) W[ID[n]] += w; };
    const chain = (x, y, z, k = 1) => { const h = sm(1.1, .985, y), c = sm(1.1, 1.29, y), nk = sm(1.47, 1.545, y) * .55, s = x < 0 ? 'R' : 'L', X = abs(x), cv = sm(.05, .16, X) * sm(1.27, 1.42, y) * .55; put('hips', k * h); put('spine', k * (1 - h) * (1 - c)); put('neck', k * c * nk); put('clav' + s, k * c * (1 - nk) * cv); put('chest', k * c * (1 - nk) * (1 - cv)); };
    const limb = (x, y, z) => { const s = f.armAt(abs(x), y), e = sm(.225, .345, s), h = sm(.505, .575, s), g = x < 0 ? 'R' : 'L'; return [g, e, h, s]; };
    const WEIGH = {
      jacket(x, y, z) { const X = abs(x), a = sm(-.012, .042, f.torso(x, y, z) - f.arm(x, y, z)) * sm(.11, .17, X), [g, e, h] = limb(x, y, z), t = 1 - sm(.83, .985, y), k = 1 - a; put('arm' + g, a * (1 - e)); put('fore' + g, a * e * (1 - h * .6)); put('hand' + g, a * e * h * .6); if (y > .985) chain(x, y, z, k); else put('hips', k * (1 - t)); const l = sm(-.05, .05, x); put('thighL', k * t * l); put('thighR', k * t * (1 - l)); },
      pants(x, y, z) { const g = x < 0 ? 'R' : 'L', o = x < 0 ? 'L' : 'R', h = sm(.83, .985, y), k = sm(.57, .43, y), b = sm(.14, .09, y) * .5, m = .5 * sm(.025, 0, abs(x)); put('hips', h); put('thigh' + g, (1 - h) * (1 - k) * (1 - m)); put('thigh' + o, (1 - h) * (1 - k) * m); put('shin' + g, (1 - h) * k * (1 - b)); put('foot' + g, (1 - h) * k * b); },
      boot(x, y, z) { const g = x < 0 ? 'R' : 'L', s = sm(.1, .19, y) * .8, t = sm(.075, .13, z) * (1 - s); put('shin' + g, s); put('toe' + g, t); put('foot' + g, 1 - s - t); },
      hand(x, y, z) { const [g, , , s] = limb(x, y, z), d = abs(x) - ARM.x, w = z - .01, thumb = w > .036 && s < .622 ? 1 : 0, r = sm(.612, .632, s) * (1 - thumb), k = sm(.5, .55, s); put('fore' + g, 1 - k); put('hand' + g, k * (1 - r)); put('fing' + g, k * r); },
      head(x, y, z) { const h = sm(1.5, 1.575, y - z * .12), c = sm(1.5, 1.45, y); put('head', h); put('neck', (1 - h) * (1 - c)); put('chest', (1 - h) * c); },
      hat() { put('head', 1); },
      hair(x, y, z) { const h = sm(1.45, 1.56, y); put('head', .35 + .65 * h); put('chest', .65 * (1 - h)); },
      pack(x, y, z) { const c = sm(.95, 1.25, y); put('chest', .55 + .45 * c); put('spine', .45 * (1 - c)); },
      straps(x, y, z) { if (y < 1.09) chain(x, y, z); else WEIGH.jacket(abs(x) > .15 ? Math.sign(x) * .15 : x, y, z); },
      scarf(x, y) { put('neck', .55); put('chest', .45); },
    };
    const grd = [0, 0, 0], add = (x, y, z, n, part, ao, free) => { let s = 0; for (let j = 0; j < 4; j++) { let m = 0; for (let i = 1; i < W.length; i++) if (W[i] > W[m]) m = i; SI.push(m); SW.push(W[m]); s += W[m]; W[m] = 0; } for (let j = SW.length - 4; j < SW.length; j++) SW[j] /= s || 1; W.fill(0); P.push(x, y, z); N.push(n[0], n[1], n[2]); A.push(ao, part, free); return P.length / 3 - 1; };
    const piece = function* (g, lo, hi, s, part, weigh, free, mirror, shade = 1, under = []) {
      const m = yield* Sculpt.carve(g, lo, hi, s * q, 1.5), n = m.P.length / 3; for (const sd of mirror ? [1, -1] : [1]) {
        const b = P.length / 3; for (let i = 0; i < n; i++) { if (i % 96 === 0) yield; const x = m.P[i * 3] * sd, y = m.P[i * 3 + 1], z = m.P[i * 3 + 2]; grd[0] = m.N[i * 3] * sd; grd[1] = m.N[i * 3 + 1]; grd[2] = m.N[i * 3 + 2]; WEIGH[weigh](x, y, z); add(x, y, z, grd, typeof part === 'function' ? part(x, y, z, grd) : part, shade ? min(1, open(x, y, z, grd)) : 1, free ? free(x, y, z) : 0); }
        const gone = under.length ? Array.from({ length: n }, (_, i) => under.some(h => h(m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]) < -.02)) : null;
        for (let i = 0; i < m.I.length; i += 3) if (gone && gone[m.I[i]] && gone[m.I[i + 1]] && gone[m.I[i + 2]]) continue; else sd > 0 ? I.push(b + m.I[i], b + m.I[i + 1], b + m.I[i + 2]) : I.push(b + m.I[i], b + m.I[i + 2], b + m.I[i + 1]);
      }
    };
    yield; const hit = (g, o, d, r0) => { let r = r0, p = r0; while (r > 0 && g(o[0] + d[0] * r, o[1] + d[1] * r, o[2] + d[2] * r) > 0) { p = r; r -= .008; } for (let i = 0; i < 6; i++) { const m = (r + p) / 2; g(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) > 0 ? p = m : r = m; } return p; };
    const strip = (rays, half, thick, part, weigh, loop = false) => {
      const n = rays.length, at = i => loop ? (i + n) % n : cl(i, 0, n - 1), R = rays.map(q => q.r), pts = rays.map((q, i) => { const m = (R[at(i - 2)] + 2 * R[at(i - 1)] + 3 * R[i] + 2 * R[at(i + 1)] + R[at(i + 2)]) / 9, e = max(m, R[i] - .003); return new Vector3(q.o[0] + q.d[0] * e, q.o[1] + q.d[1] * e, q.o[2] + q.d[2] * e); }), b = P.length / 3, t = new Vector3(), o = new Vector3(), l = new Vector3(), e = new Vector3(), v = new Vector3();
      for (let i = 0; i < n; i++) { t.copy(pts[at(i + 1)]).sub(pts[at(i - 1)]).normalize(); o.set(...rays[i].d); l.crossVectors(o, t).normalize(); o.crossVectors(t, l).normalize(); const w = half(i / (n - 1)); for (const [a, h, u, k] of [[-1, -.5, -1, .1], [-.86, 1, -.45, 1], [.86, 1, .45, 1], [1, -.5, 1, .1]]) { v.copy(pts[i]).addScaledVector(l, a * w).addScaledVector(o, h * thick); e.copy(l).multiplyScalar(u).addScaledVector(o, k).normalize(); WEIGH[weigh](v.x, v.y, v.z); add(v.x, v.y, v.z, [e.x, e.y, e.z], part, .55 + .45 * k, 0); } }
      for (let i = 0; i < (loop ? n : n - 1); i++) for (let k = 0; k < 3; k++) { const a = b + i * 4 + k, c = b + (i + 1) % n * 4 + k; I.push(a, c + 1, a + 1, a, c, c + 1); }
    };
    const ring = (g, y, n = 0, lift = 0) => { const N = n || (hero ? 36 : 22); return Array.from({ length: N }, (_, i) => { const a = -i / N * PI * 2, d = [sin(a), 0, cos(a)], o = [0, y(cos(a)), 0]; return { o, d, r: hit(g, o, d, .32) + lift }; }); };
    const harness = () => {
      const J = (x, y, z) => min(f.jacket(x - .018, y, z), f.jacket(x, y, z), f.jacket(x + .018, y, z)), k = hero ? 1 : 2;
      for (const s of [-1, 1]) {
        const rays = [], ray = (x, y, a) => { const o = [s * x, y, 0], d = [0, sin(a), cos(a)]; rays.push({ o, d, r: hit(J, o, d, .3) }); }; for (let i = 0; i <= 12; i += k) { const y = 1.13 + i * .02; ray(mix(.146, .102, sm(1.13, 1.34, y)), y, 0); } for (let i = 1; i <= 12; i += k) ray(mix(.102, .088, i / 12), 1.37, i / 12 * 2.5); strip(rays, t => mix(.017, .03, sm(0, .3, t)), .011, PART.dark, 'straps');
        const web = []; for (let i = 0; i <= 8; i += k) { const a = mix(.72, 2.2, i / 8), o = [0, mix(1.14, 1.03, i / 8), 0], d = [s * sin(a), 0, cos(a)]; web.push({ o, d, r: hit(f.torso, o, d, .32) + .012 }); } strip(web, () => .009, .004, PART.dark, 'straps');
      }
      const ch = []; for (let i = 0; i <= 8; i += k) { const o = [mix(-.105, .105, i / 8), 1.31, 0], d = [0, 0, 1]; ch.push({ o, d, r: hit(J, o, d, .3) + .006 }); } strip(ch, () => .008, .004, PART.dark, 'straps'); if (f.K === 'coat') return;
      const y0 = f.hem > .85 ? 1.0 : .995; strip(ring((x, y, z) => min(f.torso(x, y, z) - (f.K === 'down' ? .012 : .008), f.trouser(x, y, z) - (f.K === 'down' ? .03 : .021)), () => y0), t => mix(.017, .036, sm(.55, 1.1, min(t, 1 - t) * PI * 2)), .008, PART.dark, 'straps', true); own(rbox(.062, .036, .014, 4), mtx([0, y0, hit(f.jacket, [0, y0, 0], [0, 0, 1], .3) + .006]).clone(), PART.metal, 'spine');
    };
    const flap = (A, nu, nv, len, drop, dip, arch) => {
      const g = f.hat, q = (i, j) => { const a = i / nu * A, d = [sin(a), 0, cos(a)], y0 = f.rim(cos(a) * .1, ...{ cap: [1.704, 1.672], helmet: [1.708, 1.655], brim: [1.699, 1.666] }[f.H]), r = hit(g, [0, y0 + .008, 0], d, .3) - .006, l = len(a), t = j / nv, w = A > 3 ? .012 * sin(a * 2 + .6) + .018 * abs(sin(a)) - .008 * max(0, cos(a)) : 0; return [d[0] * (r + l * t), y0 - drop * t - dip * l * t * t - arch * sin(a) ** 2 * (1 - .3 * t) * 1.4 + w * t * t * 1.6, d[2] * (r + l * t)]; }, b = P.length / 3, W2 = 2 * nu + 1, u = new Vector3(), v = new Vector3(), m = new Vector3();
      for (const s of [1, -1]) for (let i = -nu; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = q(i, j), a = q(i + .3, j), c = q(i - .3, j), e = q(i, j + .3), h = q(i, j - .3); u.set(a[0] - c[0], a[1] - c[1], a[2] - c[2]); v.set(e[0] - h[0], e[1] - h[1], e[2] - h[2]); m.crossVectors(v, u); if (m.lengthSq() < 1e-14) m.set(0, 1, 0); m.normalize(); if (m.y < 0) m.negate(); m.multiplyScalar(s); WEIGH.hat(); add(p[0], p[1] + s * .0022 * (j < nv ? 1 : .2), p[2], [m.x, m.y, m.z], PART.hat, s > 0 ? 1 : .62, 0); }
      for (let s = 0; s < 2; s++) for (let i = 0; i < W2 - 1; i++) for (let j = 0; j < nv; j++) { const a = b + s * W2 * (nv + 1) + i * (nv + 1) + j, c = a + nv + 1; s ? I.push(a, c, c + 1, a, c + 1, a + 1) : I.push(a, c + 1, c, a, a + 1, c + 1); }
    };
    const own = (g, m, part, bone) => { const a = g.attributes, b = P.length / 3; for (let i = 0; i < a.position.count; i++) { _v.fromBufferAttribute(a.position, i).applyMatrix4(m); _s.fromBufferAttribute(a.normal, i).transformDirection(m); put(bone, 1); add(_v.x, _v.y, _v.z, [_s.x, _s.y, _s.z], part, 1, 0); } for (const i of g.index.array) I.push(b + i); };
    const coat = f.K === 'coat', G = L.gloves ? PART.gloves : PART.skin;
    yield* piece(f.jacket, [-.45, f.hem - .03, -.23], [.45, 1.56, .23], .0152, PART.jacket, 'jacket', (x, y, z) => { const a = f.torso(x, y, z) - f.arm(x, y, z); return a > .01 ? .22 : sm(coat ? 1 : 1.02, f.hem, y) * (coat ? 1.5 : .75) + .06; }, false, 1, f.pack ? [f.pack] : []);
    yield* piece(f.pants, [-.23, .085, -.18], [.23, coat ? .8 : 1.02, .16], .0158, PART.pants, 'pants', (x, y) => .12 + .3 * sm(.5, .12, y) * (1 - sm(.16, .1, y) * .3), false, 1, [f.jacket]);
    yield* piece(f.boot, [.03, -.01, -.1], [.19, .215, .215], .0115, (x, y, z) => y < .026 ? PART.sole : y > .172 ? PART.cuff : PART.boots, 'boot', null, true);
    yield* piece(f.hand, [.33, .72, -.05], [.48, .98, .1], hero ? .0068 : .0062, G, 'hand', null, true);
    yield* piece(f.skull, [-.105, 1.44, -.13], [.105, 1.775, .15], hero ? .0078 : .0072, PART.skin, 'head', null, false, 1, [f.jacket, f.hat || f.hair]);
    if (f.hat) yield* piece(f.hat, [-.18, 1.47, -.19], [.18, 1.84, .2], .0092, (x, y, z) => f.H === 'hood' ? PART.jacket : PART.hat, 'hat', null, false, .001);
    if (f.H !== 'hood' && f.H !== 'helmet' || f.HK !== 'short') yield* piece((x, y, z) => { const h = f.hair(x, y, z); return f.hat ? max(h, -f.hat(x, y, z) - .012, y > 1.71 ? .01 : -9) : h; }, [-.12, 1.37, -.19], [.12, 1.79, .12], .0098, PART.hair, 'hair', (x, y, z) => z < -.02 && y < 1.6 ? sm(1.6, 1.42, y) * 1.1 : 0, false);
    if (f.beard) yield* piece(f.beard, [-.09, 1.49, -.01], [.09, 1.65, .15], .0088, PART.hair, 'hat');
    if (f.pack) { yield* piece(f.pack, [-.26, .82, -.46], [.24, 1.54, -.08], .0172, (x, y) => y < .975 ? PART.cuff : PART.pack, 'pack', () => .05); harness(); }
    if (f.scarf) yield* piece(f.scarf, [-.14, 1.42, -.14], [.14, 1.58, .14], .0112, PART.scarf, 'scarf');
    if (L.lamp) strip(ring(f.hat || f.hair, c => mix(1.672, 1.698, .5 + .5 * c) + lampAt(f) - 1.697, 0, .002), () => .0115, .0035, PART.dark, 'hat', true);
    if (f.H === 'cap') flap(1.12, 7, 4, a => .078 * Math.pow(max(0, cos(a * 1.38)), .55), .012, .16, .028);
    if (f.H === 'helmet') flap(.95, 7, 3, a => .042 * Math.pow(max(0, cos(a * 1.62)), .6), .004, .3, .02);
    if (f.H === 'brim') flap(PI, 28, 4, () => .074, -.004, 0, 0);
    if (L.lamp) { const z = lampZ(f), y = lampAt(f); own(rbox(.052, .034, .026, 4), mtx([0, y, z]).clone(), PART.dark, 'head'); own(new THREE.CylinderGeometry(.0165, .0165, .012, 14).rotateX(PI / 2), mtx([0, y, z + .015]).clone(), PART.metal, 'head'); }
    if (L.pack) { for (const s of [-1, 1]) { own(cyl(.03, .03, .16, 10), mtx([s * .208, 1.13, -.225]).clone(), PART.metal, 'chest'); own(cyl(.02, .024, .03, 10), mtx([s * .208, 1.225, -.225]).clone(), PART.dark, 'chest'); } }
    const g = geo(P, N, null, I); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.lampZ = lampZ(f); g.lampY = lampAt(f); return g;
  }
  const lampAt = f => f.H === 'brim' ? 1.737 : 1.697;
  function lampZ(f) { const b = f.hat || f.hair, y = lampAt(f); let z = .19; while (b(0, y, z) > .002 && z > .08) z -= .002; return z + .009; }

  const CLOTH = {
    key: 'person', vd: 'attribute vec3 aP;varying vec3 vR,vC;varying vec2 vP;flat varying int vK;uniform vec3 uPal[14];uniform vec3 uLag;uniform float uGust;',
    vm: `vR=position;vP=aP.xz;vK=int(aP.y+.5);vC=uPal[vK];{float f=aP.z,t=uT*(3.2+1.6*uGust);vec3 o=uLag*f;float w=sin(t+vW.y*9.+vW.x*6.)+.6*sin(t*1.7-vW.y*17.+vW.z*8.);o+=vec3(.0085,.003,.006)*f*w*uGust;transformed+=(vec4(o,0.)*modelMatrix).xyz;}`,
    fd: `varying vec3 vR,vC;varying vec2 vP;flat varying int vK;uniform vec3 uAmb;uniform vec4 uBend;uniform vec4 uStyle;uniform float uFlush;float kR,kH,kF;vec3 dent(vec3 n,float h){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r=cross(b,n),q=cross(n,a);float d=dot(a,r);return normalize((abs(d)+1e-12)*n-(dFdx(h)*r+dFdy(h)*q)*sign(d));}
float ln(float d,float w,float px){return (1.-smoothstep(w,w+px,abs(d)))*min(1.,2.*w/px);}`,
    fc: `{int k=vK;vec3 c=vC,p=vR;float X=abs(p.x),ao=vP.x,px=max(length(fwidth(p)),1e-5),s=(X-.185)*${AX.toFixed(4)}+(p.y-1.415)*(${AY.toFixed(4)}),n=vn(p*7.),fine=1.-smoothstep(.002,.007,px);kR=.8;kH=0.;kF=.35;
float slv=smoothstep(.02,.08,s)*smoothstep(.16,.21,X);float eb=p.x>0.?uBend.x:uBend.y,kb=p.x>0.?uBend.z:uBend.w;
if(k==1){kR=uStyle.x>1.5&&uStyle.x<2.5?.97:.62;
 if(uStyle.x<.5){float l=p.y-1.335-.018*sin(X*20.)*(1.-slv),yoke=smoothstep(-px,px,l);c=mix(c,c*vec3(.56,.58,.64),yoke*.85);c*=1.-.45*fine*ln(l,.0016,px);
  float w=exp(-pow(abs(s-.285)/.085,2.))*slv*(.3+eb);kH=.010*w*vn(vec3(s*52.+p.z*20.,p.z*9.,p.x*7.));kH+=.006*vn(vec3(p.x*9.+p.z*8.,p.y*30.+X*14.,p.z*7.))*mix(smoothstep(1.3,1.,p.y),.4,slv);}
 else if(uStyle.x<1.5){float q=mix(abs(sin(3.14159*p.y/.078)),abs(sin(3.14159*(s/.083+.2))),step(.5,slv));c*=mix(.62,1.05,smoothstep(0.,.35,q));kH=.006*vn(p*vec3(34.,60.,34.))*(1.-q)+.002*vn(p*24.);kH*=abs(slv*2.-1.);kR=.6;}
 else if(uStyle.x<2.5){float f=vn(p*150.)*.6+vn(p*70.)*.4;c*=.84+.3*mix(.5,f,fine);kH=.0016*f*fine;kF=1.;}
 else{float t=vn(p*vec3(120.,120.,120.));c*=.88+.22*mix(.5,t,fine);kH=.0012*t*fine+.004*vn(vec3(p.x*12.,p.y*14.,p.z*12.));kF=.7;kR=.92;}
 if(slv<.5&&p.z>0.){float z=ln(p.x,.0032,px);c=mix(c,vec3(.03,.032,.036),z*.9);c*=1.-.35*ln(X-.012,.0014,px)*fine;if(uStyle.x>2.5){vec2 b=vec2(X-.045,fract(p.y/.11)*.11-.055);float r=length(b);c=mix(c,vec3(.55,.38,.14),1.-smoothstep(.009,.012+px,r));}else{float q=ln((p.y-1.06)-(X-.12)*1.6,.0024,px)*step(.085,X)*step(X,.155);c=mix(c,c*.25,q);}}}
else if(k==2){float t=vn(p*vec3(160.,60.,160.));c*=.9+.18*mix(.5,t,fine);float w=exp(-pow(abs(p.y-.5)/.075,2.))*(.35+kb);kH=.011*w*vn(vec3(p.y*48.+p.z*18.,p.x*9.,p.z*9.))+.006*smoothstep(.36,.13,p.y)*vn(vec3(p.y*52.,p.x*14.+p.z*10.,2.));float pan=exp(-pow(abs(p.y-.5)/.09,4.))*step(.035,p.z);c=mix(c,c*.72,pan*.8);c=mix(c,c*1.18,smoothstep(.95,.3,p.y)*.35);float sd=ln(p.z+.004,.0014,px)*step(.12,X)*fine;c*=1.-.4*sd;kR=.86;c=mix(c,c*.8+vec3(.03,.022,.014),smoothstep(.2,.1,p.y)*.35);}
else if(k==3){float face=step(1.5,p.y)*step(.03,p.z);c*=.96+.08*n;c=mix(c,c*vec3(1.10,.80,.74),(exp(-dot((vec2(X,p.y)-vec2(.043,1.62))/vec2(.021,.017),(vec2(X,p.y)-vec2(.043,1.62))/vec2(.021,.017)))*.55+exp(-pow(length(vec2(X,p.y-1.618))/.014,2.))*.4)*face*(1.+uFlush));
 float lip=exp(-pow(abs(p.y-1.582)/.0075,2.)-pow(abs(X)/.021,4.))*face;c=mix(c,c*vec3(.86,.52,.50),lip*.85);float br=smoothstep(1.,.6,length((vec2(X,p.y)-vec2(.032,1.6745-max(0.,X-.034)*.3))/vec2(.0175,.0042)))*face;c=mix(c,uPal4()*.75,br*.85);
 vec2 e=(vec2(X,p.y)-vec2(.0315,1.6545))/vec2(.0125,.0056);float ey=smoothstep(1.12,.92,length(e))*face;vec3 ec=mix(vec3(.62,.60,.57),vec3(.045,.028,.018),smoothstep(.62,.5,length(e*vec2(1.,.5))));c=mix(c,ec,ey);c=mix(c,vec3(.03,.02,.018),smoothstep(.0021,.0008,abs(p.y-1.6545-.0052*sqrt(max(0.,1.-e.x*e.x))))*step(abs(e.x),1.08)*face*.8);kR=mix(.55,.2,ey);kF=.6;}
else if(k==4){float t=vn(vec3(p.x*170.,p.y*26.,p.z*60.));c*=.55+.95*mix(.5,t,fine)*(.8+.3*n);kH=.0016*t*fine;kR=.5;kF=.55;}
else if(k==5){if(uStyle.y<.5){float a=atan(p.x,p.z),r=abs(sin(a*34.)),v=abs(sin(p.y*210.));c*=.70+.36*r*mix(1.,.75+.25*v,fine);kH=.0022*r*(.6+.4*v)*fine;float b=smoothstep(.006,.0,abs(p.y-1.748)-.008);c=mix(c,vec3(.86,.83,.77),b*.85);kF=1.;kR=.97;if(p.y>1.772)c=mix(c,vec3(.88,.85,.80),.9);}
 else if(uStyle.y>3.5){c*=.75+.2*step(.02,X);kR=.3;}else{float t=vn(p*110.);c*=.9+.16*t*fine;c*=1.-.3*fine*ln(sin(atan(p.x,p.z)*3.),.03,.05);if(uStyle.y>1.5)c=mix(c,vec3(.05,.035,.03),smoothstep(.004,.0,abs(p.y-1.706)-.007)*step(length(p.xz),.125));kR=.85;kF=.6;}}
else if(k==6){float t=vn(p*vec3(130.,130.,130.));c*=.9+.14*mix(.5,t,fine);float l=max(ln(p.y-1.418,.003,px),ln(p.y-1.02,.0022,px));c*=1.-.55*l;float b=step(abs(X-.085),.010)*step(p.z,-.2);c=mix(c,vec3(.04,.042,.046),b);c=mix(c,vec3(.75,.78,.80),smoothstep(.012,.009,length(vec2(X-.085,p.y-1.30)))*step(p.z,-.29));kH=.005*vn(vec3(p.x*18.,p.y*20.,p.z*14.));kR=.7;}
else if(k==7){c*=.72+.45*vn(p*26.);float la=step(X-.111,.022)*step(.089,X)*step(.02,p.z+p.y*.55-.02);float z=fract((p.z-p.y*.9)*42.);if(p.y>.062&&X<.13&&X>.085&&p.z<.115&&p.z>.0)c=mix(c,vec3(.72,.16,.08),step(z,.32));kH=.002*vn(p*60.);kR=.62;}
else if(k==8){c*=.85+.3*mix(.5,vn(p*120.),fine);kH=.0015*vn(p*70.);kF=.7;}
else if(k==9){float a=atan(p.x,p.z);float r=abs(sin(a*30.+p.y*90.));c*=.66+.42*r;kH=.0026*r*fine;kR=.98;kF=1.1;if(p.y<1.4)c=vC*.9;}
else if(k==10){c*=.85+.25*vn(p*90.);kR=.75;}else if(k==11){kR=.35;}else if(k==12){c*=.8+.3*vn(p*vec3(60.,160.,60.));kR=.95;}else if(k==13){c*=.8+.3*step(.5,fract(p.z*34.))*step(p.y,.02);}
c*=mix(.34,1.,ao);float snow=smoothstep(.72,1.,gN.y+(vn(p*20.)-.5)*.6)*uSnow*(k==3?.0:.6);diffuseColor.rgb=mix(c*(1.-.22*uWet),vec3(.82,.91,.97),snow);}`,
    fn: 'normal=dent(normal,kH);roughnessFactor=kR;',
    fe: '{vec3 v=normalize(cameraPosition-vW);vec3 wn=inverseTransformDirection(normal,viewMatrix);float r=1.-clamp(dot(wn,v),0.,1.);r*=r*r;gl_FragColor.rgb+=(diffuseColor.rgb*1.1+.025)*(uAmb*.75+uSunC*(.35+.65*max(0.,dot(wn,uSun)+.4)))*r*kF*vP.x;if(vK==3)gl_FragColor.rgb+=diffuseColor.rgb*vec3(.9,.32,.2)*uSunC*.12*max(0.,.5-abs(dot(wn,uSun)));}',
  };
  CLOTH.fd = CLOTH.fd.replace('uniform vec3 uAmb;', 'uniform vec3 uAmb;uniform vec3 uHair;vec3 uPal4(){return uHair;}');
  const STYLE = { shell: 0, down: 1, fleece: 2, coat: 3 }, HATS = { beanie: 0, cap: 1, brim: 2, hood: 3, helmet: 4, none: 0 };
  const DEFAULT = { detail: 'near', sex: 'm', build: 'normal', size: 1, jacket: '#d2452f', jacketKind: 'shell', pants: '#59606b', hat: '#e9b44c', hatKind: 'beanie', hair: '#3a261a', hairKind: 'short', skin: '#e7b48e', beard: false, pack: '#3f5a4a', gloves: null, scarf: null, boots: '#6b442c', lamp: false, lantern: false };

  const T1 = new Vector3(), T2 = new Vector3(), T3 = new Vector3(), QA = new Quaternion();
  const NS = 7;
  function tails(bones, color, root) {
    const chains = [0, 1].map(j => ({ p: Array.from({ length: NS }, () => new Vector3()), o: Array.from({ length: NS }, () => new Vector3()), len: j ? .042 : .052, off: new Vector3(j ? .04 : .012, 1.475, .092 - j * .012) })), V = NS * 2 * 2, g = new THREE.BufferGeometry(), pos = new Float32Array(V * 3), I = [], C = new Float32Array(V * 3), col = new Color(color);
    for (let j = 0; j < 2; j++) for (let i = 0; i < NS; i++) { const k = j * NS * 2 + i * 2, l = i % 2 ? .82 : 1, e = i === NS - 1 ? 1.5 : l; for (let s = 0; s < 2; s++) C.set([col.r * e, col.g * e, col.b * e], (k + s) * 3); if (i) I.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(V * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I);
    const m = new THREE.Mesh(g, wool || (wool = mat('bare', { side: THREE.DoubleSide, roughness: 1 }))); m.castShadow = true; m.frustumCulled = false; root.add(m); let fresh = true, t = 0;
    const base = new Vector3(0, 1.25, -.012);
    return { mesh: m, g, reset() { fresh = true; }, step(dt, wind) {
      bones.chest.updateWorldMatrix(true, false); const M = bones.chest.matrixWorld, n = Math.min(12, Math.ceil(dt / .012)), h = dt / n; T3.set(0, 0, 1).transformDirection(M); const cx = T1.set(0, 1.27, .01).sub(base).applyMatrix4(M).x, cy = T1.y, cz = T1.z, k = root.scale.y;
      for (const c of chains) {
        T2.copy(c.off).sub(base).applyMatrix4(M); if (fresh || c.p[0].distanceTo(T2) > 1) c.p.forEach((p, i) => { p.copy(T2); p.y -= i * c.len * k; c.o[i].copy(p); });
        const sx = T2.x, sy = T2.y, sz = T2.z, ox = c.p[0].x, oy = c.p[0].y, oz = c.p[0].z;
        for (let q = 1; q <= n; q++) {
          t += h; c.p[0].set(mix(ox, sx, q / n), mix(oy, sy, q / n), mix(oz, sz, q / n));
          for (let i = 1; i < NS; i++) { const p = c.p[i], o = c.o[i], f = Math.exp(-2.6 * h), g1 = wind * (1.2 + sin(t * 2.3 + i * .5) * .8 + sin(t * 7.1 + i) * .55), vx = (p.x - o.x) * f, vy = (p.y - o.y) * f, vz = (p.z - o.z) * f; o.copy(p); p.x += vx + g1 * 3.2 * h * h; p.y += vy + (-9 + wind * 1.3 * (1 + sin(t * 5.3 + i * .9))) * h * h; p.z += vz + g1 * (.8 + sin(t * 3.7 + i * .8)) * h * h; }
          for (let r = 0; r < 3; r++) for (let i = 1; i < NS; i++) { const a = c.p[i - 1], p = c.p[i], dx = p.x - a.x, dy = p.y - a.y, dz = p.z - a.z, l = hypot(dx, dy, dz) || 1, e = c.len * k / l; if (i === 1) p.set(a.x + dx * e, a.y + dy * e, a.z + dz * e); else { const w = (1 - e) * .5; a.x += dx * w; a.y += dy * w; a.z += dz * w; p.x -= dx * w; p.y -= dy * w; p.z -= dz * w; } T1.set(p.x - cx, (p.y - cy) * .35, p.z - cz); const R = .152 * k, L = T1.length(); if (L < R && L > 1e-4) { p.x += T1.x / L * (R - L); p.z += T1.z / L * (R - L); } }
        }
      } fresh = false; root.updateWorldMatrix(true, false); const A = g.attributes, N = A.normal; QA.setFromRotationMatrix(root.matrixWorld).invert(); T3.applyQuaternion(QA); chains.forEach((c, j) => { for (let i = 0; i < NS; i++) { T1.copy(c.p[i]); root.worldToLocal(T1); T2.copy(c.p[min(NS - 1, i + 1)]).sub(c.p[max(0, i - 1)]).applyQuaternion(QA).normalize(); _s.crossVectors(T2, T3).normalize().multiplyScalar(.03); const q = j * NS * 2 + i * 2; A.position.setXYZ(q, T1.x - _s.x, T1.y - _s.y, T1.z - _s.z); A.position.setXYZ(q + 1, T1.x + _s.x, T1.y + _s.y, T1.z + _s.z); _q.identity(); _v.crossVectors(_s, T2).normalize(); N.setXYZ(q, _v.x, _v.y, _v.z); N.setXYZ(q + 1, _v.x, _v.y, _v.z); } }); A.position.needsUpdate = N.needsUpdate = true;
    } };
  }
  let wool = null, bare = null, lensG = null, lanternG = null, cage = null;
  const full = look => { const L = { ...DEFAULT }; for (const k in look) if (look[k] !== undefined) L[k] = look[k]; return L; }, col = c => new Color(c || '#333333');
  const palette = L => [col('#000'), col(L.jacket), col(L.pants), col(L.skin), col(L.hair), col(L.hat), col(L.pack), col(L.boots), col(L.gloves), col(L.scarf || '#b8433a'), col('#23272c'), col('#b9c0c6'), col('#3b3f45'), col('#1b1a1a')];
  function make(look = {}) {
    let L = full(look), g = shape(L); const fig = Rig.make(), B = fig.bones;
    const u = { uPal: uni(palette(L)), uLag: uni(new Vector3()), uGust: uni(.3), uBend: uni(new Vector4()), uStyle: uni(new Vector4(STYLE[L.jacketKind], HATS[L.hatKind], 0, 0)), uFlush: uni(0), uHair: uni(col(L.hair)) };
    const material = mat('bare', { vertexColors: false }, { ...CLOTH, u }), mesh = new THREE.SkinnedMesh(g, material); fig.root.updateMatrixWorld(true); mesh.bind(fig.skeleton, new Matrix4()); mesh.boundingSphere = new THREE.Sphere(new Vector3(0, .9, 0), 1.5); mesh.castShadow = mesh.receiveShadow = true; fig.root.add(mesh); fig.root.scale.setScalar(L.size);
    lensG = lensG || new THREE.CircleGeometry(.0145, 14); lanternG = lanternG || build([[sph(.02, 8), '#ffffff', [0, 0, 0], [0, 0, 0], [1, 1.5, 1]]]); cage = cage || build([[cyl(.034, .038, .014, 8), '#2b2d30', [0, -.045, 0]], [cyl(.012, .038, .026, 8), '#2b2d30', [0, .05, 0]], ...[0, 1, 2, 3].map(i => [cyl(.003, .003, .09, 4), '#2b2d30', [cos(i * PI / 2) * .03, 0, sin(i * PI / 2) * .03]]), [new THREE.TorusGeometry(.024, .003, 5, 12), '#8d959c', [0, .08, 0]]]);
    const lens = new THREE.Mesh(lensG, new THREE.MeshBasicMaterial({ color: 0x222222 })), lantern = new THREE.Mesh(lanternG, new THREE.MeshBasicMaterial({ color: 0x332211 })); lens.position.set(0, g.lampY - 1.685, g.lampZ + .022 - .125); lens.visible = !!L.lamp; B.lamp.add(lens); lantern.visible = !!L.lantern; B.lantern.add(lantern); if (L.lantern) { const c = new THREE.Mesh(cage, bare || (bare = mat('bare'))); c.castShadow = true; lantern.add(c); }
    let tail = L.scarf ? tails(B, L.scarf, fig.root) : null; const vel = new Vector3(), was = new Vector3(), lag = new Vector3(), lv = new Vector3(); let fresh = true; const bend = b => 2 * Math.acos(min(1, abs(b.quaternion.w))) / 1.6;
    const loose = () => { if (!tail) return; tail.mesh.removeFromParent(); tail.g.dispose(); tail = null; };
    return { ...fig, get look() { return L; }, lens, lantern, mesh,
      dress(next) {
        const old = L; L = full(next); g = shape(L); mesh.geometry = g; const P = palette(L); u.uPal.value.forEach((c, i) => c.copy(P[i])); u.uHair.value.set(L.hair); u.uStyle.value.set(STYLE[L.jacketKind], HATS[L.hatKind], 0, 0); fig.root.scale.setScalar(L.size); lens.position.z = g.lampZ + .022 - .125; lens.position.y = g.lampY - 1.685; lens.visible = !!L.lamp; lantern.visible = !!L.lantern;
        if (L.scarf !== old.scarf) { loose(); if (L.scarf) tail = tails(B, L.scarf, fig.root); }
      },
      step(dt, s = {}) {
        const w = s.wind || 0; T1.setFromMatrixPosition(fig.root.matrixWorld); if (fresh || T1.distanceTo(was) > 1.5) { was.copy(T1); vel.set(0, 0, 0); lag.set(0, 0, 0); lv.set(0, 0, 0); } const h = max(dt, .001); T2.copy(T1).sub(was).multiplyScalar(1 / h); vel.lerp(T2, 1 - exp(-8 * dt)); was.copy(T1); fresh = false;
        T3.set(w * .018, w * .004, w * .005).addScaledVector(vel, -.007); const n = min(10, Math.ceil(dt / .03)); for (let i = 0; i < n; i++) { const e = min(dt / n, .05); lv.addScaledVector(T2.copy(T3).sub(lag), 60 * e).multiplyScalar(exp(-6 * e)); lag.addScaledVector(lv, e); } lag.clampLength(0, .07); u.uLag.value.copy(lag); u.uGust.value = min(2.2, .12 + w);
        u.uBend.value.set(bend(B.foreL), bend(B.foreR), bend(B.shinL), bend(B.shinR)); u.uFlush.value = U.uBase.value; if (tail) tail.step(min(dt, .2), w);
      },
      reset() { fresh = true; if (tail) tail.reset(); }, dispose() { fig.skeleton.dispose(); material.dispose(); lens.material.dispose(); lantern.material.dispose(); loose(); fig.root.removeFromParent(); } };
  }
  const props = {}, mug = fill => build([[cyl(.041, .035, .088, 20), '#cfd6da', [0, 0, 0]], ...fill, [new THREE.TorusGeometry(.024, .0045, 6, 14, PI), '#b9c0c5', [.036, 0, 0], [0, 0, -PI / 2]]]);
  const PROPS = {
    pole: () => build([[cyl(.0085, .006, 1.02, 7), '#c3c9ce', [0, -.49, 0]], [cyl(.0095, .0085, .4, 7), '#c8452f', [0, -.3, 0]], [cyl(.0165, .0145, .15, 9), '#24272b', [0, .015, 0]], [sph(.02, 9), '#24272b', [0, .092, 0]], [cyl(.035, .042, .008, 12), '#24272b', [0, -.93, 0]], [new THREE.TorusGeometry(.045, .0035, 4, 12), '#24272b', [0, .03, .02], [0, 1.57, 0]]]),
    cup: () => mug([[cyl(.036, .036, .002, 14), '#7d3f16', [0, .0445, 0]]]),
    cupcocoa: () => mug([[cyl(.0365, .036, .004, 18), '#6a3d27', [0, .0445, 0]], [rbox(.015, .012, .015, 4), '#fbf3e6', [.008, .05, .012], [.2, .5, .1]], [rbox(.014, .012, .014, 4), '#f7dfe0', [-.012, .049, .002], [0, 1.1, -.15]], [rbox(.013, .011, .013, 4), '#fbf3e6', [.009, .049, -.013], [-.1, .2, .1]]]),
    cupcoffee: () => mug([[cyl(.0365, .036, .003, 18), '#8a5a33', [0, .0444, 0]], [cyl(.0315, .0315, .003, 18), '#22120b', [0, .0451, 0]]]),
    pot: () => {
      const c = '#3f6f86', w = '#e9e2d2', body = new THREE.LatheGeometry([[0, -.075], [.062, -.075], [.074, -.062], [.082, -.02], [.078, .025], [.06, .06], [.046, .07]].map(q => new Vector2(...q)), 28);
      return build([[body, c, [.135, 0, 0]], [cyl(.047, .05, .014, 22), w, [.135, .072, 0]], [new THREE.SphereGeometry(.046, 20, 8, 0, 6.2832, 0, 1.5708), c, [.135, .076, 0], [0, 0, 0], [1, .42, 1]], [sph(.013, 10), '#2b2320', [.135, .104, 0]], [cyl(.011, .021, .115, 12), c, [.232, .022, 0], [0, 0, -.82]], [cyl(.0125, .0125, .012, 12), w, [.273, .06, 0], [0, 0, -.82]], [new THREE.TorusGeometry(.046, .0095, 8, 18, PI), '#2b2320', [.05, .008, 0], [0, 0, PI / 2], [1.15, 1.05, 1]]]);
    },
    potcoffee: () => {
      const c = '#b23a2c', w = '#ece4d2', body = new THREE.LatheGeometry([[0, -.075], [.074, -.075], [.076, -.068], [.07, -.02], [.056, .05], [.047, .092], [.049, .096]].map(q => new Vector2(...q)), 28), P = [[body, c, [.135, 0, 0]], [cyl(.0505, .0505, .006, 26), '#2b2320', [.135, .096, 0]], [cyl(.0765, .0765, .007, 28), '#2b2320', [.135, -.071, 0]], [new THREE.SphereGeometry(.046, 20, 8, 0, 6.2832, 0, 1.5708), c, [.135, .098, 0], [0, 0, 0], [1, .5, 1]], [sph(.012, 10), '#2b2320', [.135, .127, 0]], [cyl(.0105, .024, .13, 14), c, [.234, .018, 0], [0, 0, -.72]], [cyl(.0125, .012, .008, 14), '#2b2320', [.2765, .0665, 0], [0, 0, -.72]], [new THREE.TorusGeometry(.052, .0085, 8, 20, PI), '#2b2320', [.062, .012, 0], [0, 0, PI / 2], [1.2, 1.2, 1]]], r = rng(8);
      for (let i = 0; i < 44; i++) { const a = r() * 6.283, y = -.06 + r() * .14, R = mix(.0752, .0492, (y + .068) / .16); P.push([sph(.0014 + r() * .0016, 5), w, [.135 + Math.cos(a) * R, y, Math.sin(a) * R]]); } return build(P);
    },
    potcocoa: () => {
      const c = '#b96a3c', body = new THREE.LatheGeometry([[0, -.073], [.07, -.075], [.077, -.068], [.08, .04], [.0825, .046], [.0795, .046], [.076, .038], [.073, -.062], [0, -.066]].map(q => new Vector2(...q)), 34);
      return build([[body, c, [.198, 0, 0]], [cyl(.0755, .0755, .003, 30), '#5d3422', [.198, .022, 0]], [cyl(.014, .009, .006, 14), c, [.275, .046, 0], [0, 0, -.5], [1.1, 1, 1.7]], [cyl(.0085, .0105, .15, 12), '#4a2f22', [.046, .022, 0], [0, 0, PI / 2 - .1]], [cyl(.0065, .0065, .03, 8), '#c9c2b4', [.118, .028, 0], [0, 0, PI / 2 - .1]], ...[-1, 1].map(s => [sph(.0045, 8), '#d8b27a', [.121, .024 + s * .01, 0]])]);
    },
    fork: () => build([[cyl(.0085, .0095, .98, 8), '#7d5638', [0, .37, 0]], [cyl(.0125, .0115, .15, 10), '#4f3423', [0, -.03, 0]], [cyl(.0035, .0035, .1, 5), '#4a4d50', [.02, .9, 0]], [cyl(.0035, .0035, .1, 5), '#4a4d50', [-.02, .9, 0]], [cyl(.0035, .0035, .046, 5), '#4a4d50', [0, .855, 0], [0, 0, PI / 2]]]),
    toast: () => { const g = rbox(.105, .115, .026, 4), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); if (y > .02) a.setX(i, x * (1 + .16 * sin((y - .02) / .038 * 2.2))); } g.computeVertexNormals(); return build([[g, '#ffffff', [0, .955, 0]]]); },
  };
  const mold = k => props[k] ||= PROPS[k]();
  function prop(k) { props[k] = props[k] || PROPS[k](); const m = new THREE.Mesh(props[k], bare || (bare = mat('bare'))); m.castShadow = true; return m; }
  function prepare(look, ms) {
    const L = full(look), key = keyOf(L); if (shapes[key]) return true; const g = jobs[key] = jobs[key] || sculpt(L), t = performance.now(); while (performance.now() - t < ms) { const q = g.next(); if (q.done) { shapes[key] = q.value; delete jobs[key]; return true; } } return false;
  }
  return { make, prop, mold, prepare };
})();
