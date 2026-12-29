'use strict';
const Rail = (() => {
  const OFF = -128, HW = 1.95, OUT = 150, SPEED = 8.4, LOCO = 8, CAR = 11.6, GAP = .7, CARS = 4, DIP = .34;
  const COAT = { winter: ['#a8362a', '#ead9b8'], coast: ['#2c5a80', '#eadfc8'], autumn: ['#3b6142', '#e8d7b2'], blossom: ['#7d3d58', '#efe0cf'], fjord: ['#8f3a2c', '#e6dcc6'] };
  const line = u => OFF + 12 * Math.min(2.2, (u / 60) ** 2), rnd = (a, b) => a + (b - a) * Math.random(), clearer = k => 'mthK=0.;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogit(gl_FragColor.rgb,vW),' + k + ');';
  const M = {}, KIT = {};
  function mats() {
    if (M.body) return; const thin = (roughness, dip) => { const m = mat('', { roughness, side: THREE.DoubleSide }, { key: 'rail', u: { uDip: { value: dip } }, fd: 'uniform float uDip;' }), f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('gl_FragColor.rgb=fogit(gl_FragColor.rgb,vW);', clearer('uDip')); }; return m; };
    M.body = thin(.55, DIP); M.wall = thin(.95, .55); M.mouth = thin(.95, .3); M.hole = new THREE.ShaderMaterial({ uniforms: { ...U, uIn: { value: M.IN = new Vector2() } }, side: THREE.DoubleSide, vertexShader: V_WORLD, fragmentShader: `varying vec3 vW;varying vec2 vUv;varying vec3 vL;uniform vec2 uIn;uniform float uLit;${G_NOISE}${G_SKY}
void main(){vec2 q=vec2(fract(vUv.x)*2.-1.,vUv.y);float g=vUv.x<1.?uIn.x:uIn.y,r=length(q-vec2(0.,.05));gl_FragColor=vec4(vec3(.006,.006,.008)+vec3(1.,.66,.34)*g*g*(.4+.8*uLit)*(.10+.85*smoothstep(.45,1.05,r)),1.);${clearer(DIP)}}` });
    M.pane = new THREE.ShaderMaterial({ uniforms: U, vertexShader: V_WORLD, fragmentShader: `varying vec3 vW;varying vec2 vUv;varying vec3 vL;uniform float uLit;uniform vec3 uAmb;${G_NOISE}${G_SKY}
void main(){float id=floor(vUv.x);vec2 q=vec2(fract(vUv.x),vUv.y);float a=h31(vec3(id,3.,1.)),b=h31(vec3(id,7.,2.));
vec3 c=mix(vec3(1.,.55,.20),vec3(1.,.82,.50),smoothstep(.1,1.,q.y))*(.8+.35*a);c*=1.-.55*smoothstep(.36,.5,abs(q.x-.5));
float s=.32+.36*b,h=min(length((q-vec2(s,.40))*vec2(1.25,1.))-.13,max(abs(q.x-s)-.2+.5*max(0.,q.y-.12),q.y-.27));c*=mix(1.,.16,smoothstep(.03,-.02,h)*step(.38,a));
vec3 day=uAmb*vec3(.16,.20,.23)+c*.12;gl_FragColor=vec4(mix(day,c*3.1,uLit),1.);${clearer(DIP)}}` });
    M.halo = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: V_WORLD, fragmentShader: `varying vec3 vW;varying vec2 vUv;varying vec3 vL;uniform float uLit;
void main(){vec3 c;if(vUv.x>3.){float r=length(vUv-vec2(4.5,.5))*2.;c=vec3(1.,.80,.48)*(exp(-r*r*26.)*5.+exp(-r*r*5.)*.42)*smoothstep(1.,.7,r)*(.3+uLit);}
else if(vUv.x>1.5){vec2 q=vUv-vec2(2.,0.);c=vec3(1.,.76,.44)*.16*uLit*pow(max(1.-q.x,0.),2.)*smoothstep(1.,.0,abs(q.y-.5)*2./(.18+.82*q.x));}
else c=vec3(1.,.62,.27)*.26*uLit*(.62+.38*cos(vUv.x*68.07-34.03))*pow(max(vUv.y,0.),2.2)*smoothstep(0.,.08,vUv.x)*smoothstep(1.,.92,vUv.x);gl_FragColor=vec4(c,1.);}` });
  }
  const pane = (w, h, id) => { const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, id + a.getX(i) * .998); return g; };
  const flat = list => { const P = [], N = [], T = []; for (const [g0, p, r] of list) { const g = g0.toNonIndexed(); g.applyMatrix4(mtx(p, r)); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); T.push(...g.attributes.uv.array); } const g = geo(P, N, null); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); return g; };
  function kit(id) {
    if (KIT[id]) return KIT[id]; const [c1, c2] = COAT[id] || COAT.winter, H = Math.PI / 2, box = (x, y, z) => new THREE.BoxGeometry(x, y, z), dark = '#232428', iron = '#3a3b40', brass = '#c9973f', wheel = (r, x, z, c) => [cyl(r, r, .13, 18), c, [x, r + .1, z], [H, 0, 0]];
    const L = [[box(7.2, .34, 1.9), dark, [0, 1.02, 0]], [cyl(.84, .84, 3.9, 20), c1, [.9, 2.12, 0], [0, 0, H]], [cyl(.88, .88, .95, 20), dark, [3.3, 2.12, 0], [0, 0, H]], [cyl(.62, .62, .06, 18), iron, [3.8, 2.12, 0], [0, 0, H]], [cyl(.2, .27, 1.15, 14), dark, [3.3, 3.35, 0]], [cyl(.31, .25, .2, 14), brass, [3.3, 3.95, 0]], [sph(.44, 14), brass, [1.5, 2.95, 0], [0, 0, 0], [1, .95, 1]], [cyl(.2, .24, .5, 12), iron, [.1, 3.05, 0]],
    [rbox(2.7, 1.15, .56), c1, [.35, 1.85, .98]], [rbox(2.7, 1.15, .56), c1, [.35, 1.85, -.98]], [box(1.9, 1.35, 2.5), c1, [-2.15, 1.85, 0]], [box(.14, 1.1, 2.5), c1, [-1.27, 3.05, 0]], [box(.14, 1.1, 2.5), c1, [-3.03, 3.05, 0]], [box(.3, 1.1, 2.48), c1, [-2.95, 3.05, 0]], [rbox(2.5, .2, 2.85), dark, [-2.15, 3.68, 0]], [rbox(.9, 1.3, 2.3), c1, [-3.55, 1.9, 0]], [rbox(.7, .4, 1.9), '#17181a', [-3.55, 2.65, 0]],
    [box(.2, .46, 2.35), '#a8362a', [3.72, 1.05, 0]], [box(.2, .46, 2.35), '#a8362a', [-3.75, 1.05, 0]], [cyl(.17, .17, .3), iron, [3.92, 1.08, .74], [0, 0, H]], [cyl(.17, .17, .3), iron, [3.92, 1.08, -.74], [0, 0, H]], [cyl(.17, .2, .3, 12), brass, [3.82, 3.12, 0], [0, 0, H]]];
    for (const x of [1.5, -.2]) L.push([cyl(.875, .875, .09, 20), brass, [x, 2.12, 0], [0, 0, H]]); for (const f of [-1, 1]) { for (const x of [-1.6, 0, 1.6]) L.push(wheel(.62, x, f * .86, '#8c2f25')); L.push(wheel(.36, 3, f * .84, '#8c2f25'), wheel(.36, -3.1, f * .84, '#8c2f25'), [rbox(1, .5, .4), iron, [3, 1.1, f * 1.02]]); }
    const C = [[box(CAR, .3, 2.1), dark, [0, .98, 0]], [box(CAR, 1.02, 2.5), c1, [0, 1.62, 0]], [box(CAR + .03, .06, 2.55), brass, [0, 2.12, 0]], [box(CAR, 1.12, 2.44), c2, [0, 2.68, 0]], [box(CAR + .03, .07, 2.52), c1, [0, 3.2, 0]], [cyl(1.34, 1.34, CAR + .3, 22), '#5d6166', [0, 3.2, 0], [0, 0, H], [.4, 1, 1]], [box(CAR + 1.2, 1.9, 1.1), '#1c1d20', [0, 2.2, 0]]];
    for (const f of [-1, 1]) for (const b of [-1, 1]) { C.push([box(2.3, .26, .14), iron, [b * 4, .7, f * .96]]); for (const x of [-.75, .75]) C.push(wheel(.4, b * 4 + x, f * .84, iron)); C.push([box(.05, 1.9, .04), c1, [b * 4.98, 2.15, f * 1.235]], [box(.05, 1.9, .04), c1, [b * 4.18, 2.15, f * 1.235]]); } for (let i = 0; i < 4; i++) C.push([rbox(.5, .16, .4), '#4a4d52', [-4.2 + i * 2.8, 3.76, 0]]);
    const Wn = []; for (const f of [1, -1]) { const r = [0, f > 0 ? 0 : Math.PI, 0]; for (let i = 0; i < 7; i++) Wn.push([pane(.92, .76, i + (f > 0 ? 0 : 9)), [(i - 3) * 1.2, 2.68, f * 1.235], r]); for (const b of [-1, 1]) Wn.push([pane(.46, .76, 8 + b), [b * 4.58, 2.68, f * 1.235], r]); }
    const cab = []; for (const f of [1, -1]) cab.push([pane(1.5, .8, 21 + f), [-2.15, 3.1, f * 1.15], [0, f > 0 ? 0 : Math.PI, 0]]);
    const spill = flat([1, -1].map(f => [new THREE.PlaneGeometry(CAR + 1.4, 2.4), [0, -1.42, f * (HW + .62)], [0, f > 0 ? 0 : Math.PI, 0]]));
    const lamp = new THREE.PlaneGeometry(5, 5); { const a = lamp.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + 4); }
    const beam = new THREE.PlaneGeometry(17, 5).translate(8.5, 0, 0); { const a = beam.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + 2); }
    const rod = build([[box(3.6, .13, .08), '#8d9096']]);
    return KIT[id] = { loco: build(L), car: build(C), win: flat(Wn), cab: flat(cab), spill, lamp, beam, rod };
  }

  function sites(total, start, camps, lo, s, Y) {
    const out = []; for (let j = 0; ; j++) {
      let x = 330 + j * 430 + 55 * Math.sin(j * 2.4 + s); if (x > total - 250) break; if (x < lo || x < start - 200) continue;
      for (const c of camps) if (Math.abs(x - c.x) < 122) x = c.x + (x < c.x ? -122 : 122); if (x > total - 250 || camps.some(c => Math.abs(x - c.x) < 121) || out.length && x - out[out.length - 1].x < 304) continue; out.push({ x, y: Y(x) + 7 });
    } return out;
  }
  function shape(q, x, d, back, hill, y0) {
    const u = x - q.x, a = Math.abs(u), k = sm(OUT, 96, a), n1 = noise(x * .045 + 7, d * .05 + 2), n2 = noise(x * .013, d * .02 + 6), w = d - line(u), E = sm(33, 62, a + 5 * n1 + 5 * n2);
    const ridge = 13 + 3 * n2 + 7 * sm(-8, -60, w) - 15 * sm(5, 58, w), floor = -17 + 2.5 * n1 + 4 * sm(8, 80, w) + 24 * sm(-16, -78, w) * (.3 + .7 * sm(8, 70, a + 8 * n2));
    return mix(hill, (mix(floor, ridge, E) + q.y - y0) * sm(6, 84, back), k) - 18 * sm(108, OUT, a) * sm(-112, -150, d);
  }
  function open(q, h, T) { q.a = q.b = 0; let a = 0, b = 0; for (const f of [-1, 1]) { let i = 36; while (i < 96 && h(q.x + f * i, T(q.x + f * i) + line(f * i)) < q.y + 7.6) i += 3; f < 0 ? a = 3 - i : b = i - 3; } q.a = a; q.b = b; }
  const cut = (q, x, d, y) => { const u = x - q.x, w = d - line(u), o = Math.max(q.a - u, u - q.b); return o > 9 ? y : Math.min(y, q.y - .4 + 3.3 * Math.max(0, o) + (w < 0 ? Math.max(0, -w - 3.2) * 1.5 : 30 * sm(9, 24, w) - .3 * Math.max(0, w - 3))); };

  function* rise(q, w) {
    const { T, h, e } = w, G = q.G = new THREE.Group(), own = q.own = [], r = rng(Math.round(q.x) * 31 + 5); G.position.x = q.x; h(q.x, T(q.x) + OFF);
    const zt = u => T(q.x + u) + line(u), at = (u, o, y) => { const b = zt(u + .5) - zt(u - .5), l = Math.hypot(1, b); return [u - o * b / l, q.y + y, zt(u) + o / l]; };
    { const u0 = q.a - 100, n = Math.ceil(q.b + 100 - u0), S = new Float64Array(n + 1), i0 = -u0; for (let i = 1; i <= n; i++) S[i] = S[i - 1] + Math.hypot(1, zt(u0 + i) - zt(u0 + i - 1)); const to = s => { let a = 0, b = n; while (b - a > 1) { const m = a + b >> 1; S[m] <= s ? a = m : b = m; } return u0 + a + (s - S[a]) / (S[b] - S[a]); }, len = u => { const i = Math.min(n - 1, u - u0 | 0); return mix(S[i], S[i + 1], u - u0 - i); }; q.to = to; q.sa = len(q.a); q.sb = len(q.b); q.at = at; }
    let P = [], C = []; const lay = m => { const g = geo(P, null, C); own.push(g); G.add(new THREE.Mesh(g, m)); P = []; C = []; }, base = new Color(e.rock).lerp(new Color('#c2ad8f'), .72), c = new Color(), quad = (a, b, d, f, k = 1, col = base) => { P.push(...a, ...b, ...d, ...a, ...d, ...f); c.copy(col).multiplyScalar(k); for (let i = 0; i < 6; i++) C.push(c.r, c.g, c.b); }, tint = () => .84 + .26 * r();
    const n = Math.max(5, Math.round((q.b - q.a) / 10.6)), W = (q.b - q.a) / n, pw = 1.75, R = (W - pw) / 2, top = -.4, crown = -1.75, spring = crown - R, K = 14;
    for (let i = 0; i < n; i++) {
      const uc = q.a + (i + .5) * W; for (let j = 0; j < K; j++) {
        const a = Math.PI * j / K, b = Math.PI * (j + 1) / K, p = (t, m) => [uc - (R + m) * Math.cos(t), spring + (R + m) * Math.sin(t)], [u1, y1] = p(a, 0), [u2, y2] = p(b, 0), [u3, y3] = p(b, .5), [u4, y4] = p(a, .5), k = tint(), v = 1.08 + .12 * r();
        for (const o of [HW, -HW]) { quad(at(u1, o, y1), at(u2, o, y2), at(u2, o, top), at(u1, o, top), k); const f = o + Math.sign(o) * .07; quad(at(u1, f, y1), at(u2, f, y2), at(u3, f, y3), at(u4, f, y4), v); } quad(at(u1, HW, y1), at(u2, HW, y2), at(u2, -HW, y2), at(u1, -HW, y1), .58 + .1 * r());
      } yield;
    }
    for (let i = 0; i <= n; i++) {
      const u = q.a + i * W, g = Math.min(-.5, h(q.x + u, zt(u)) - q.y - 1.5), ring = (y1, y2, m1, m2, k) => { const a = pw / 2, co = (m, y) => [[-a - m, HW + m], [a + m, HW + m], [a + m, -HW - m], [-a - m, -HW - m]].map(([x, o]) => at(u + x, o, y)), A = co(m1, y1), B = co(m2, y2); for (let j = 0; j < 4; j++) quad(A[j], A[(j + 1) % 4], B[(j + 1) % 4], B[j], k * (j % 2 ? .86 : 1)); if (m2 - m1 < -.1 || y2 - y1 < .01) quad(...B, k); };
      ring(Math.max(g, spring), top, 0, 0, tint()); if (g < spring) { ring(spring - .22, spring + .16, .16, .16, 1.14); let y = spring - .1; while (y > g) { const y1 = y - 1.7, m = Y0 => .1 + .034 * (spring - Y0); ring(y1, y, m(y1), m(y), tint() * mix(1, .8, sm(-6, -18, y))); y = y1; } } yield;
    }
    const bed = new Color('#6d6257'); for (let u = q.a - 4; u < q.b + 4; u += 2) { const v = Math.min(q.b + 4, u + 2), k = tint(); quad(at(u, HW, 0), at(v, HW, 0), at(v, -HW, 0), at(u, -HW, 0), .8 + .3 * r(), bed); for (const f of [-1, 1]) { const a = f * (HW + .34), b = f * (HW + .2), d = f * (HW - .08); quad(at(u, a, top), at(v, a, top), at(v, a, -.04), at(u, a, -.04), 1.12 * k); quad(at(u, f * HW, top), at(v, f * HW, top), at(v, a, top), at(u, a, top), .5); quad(at(u, a, -.04), at(v, a, -.04), at(v, b, -.04), at(u, b, -.04), 1.16 * k); quad(at(u, b, -.04), at(v, b, -.04), at(v, b, .42), at(u, b, .42), k); quad(at(u, b, .42), at(v, b, .42), at(v, d, .42), at(u, d, .42), 1.18 * k); quad(at(u, d, .42), at(v, d, .42), at(v, d, 0), at(u, d, 0), .8 * k); } }
    lay(M.wall); yield; const HP = [], HT = [], hw = 4.7, hy = 6.3, sy = 2.45, tr = 2.2; for (const f of [-1, 1]) {
      const p = (o, y, s) => at((f < 0 ? q.a : q.b) + f * s, o, y), pt = (t, m) => [-(tr + m) * Math.cos(t), sy + (tr + m) * Math.sin(t)], ed = t => { const k = Math.min(hw / Math.max(1e-6, Math.abs(Math.cos(t))), (hy - sy) / Math.max(1e-6, Math.sin(t))); return [-k * Math.cos(t), sy + k * Math.sin(t)]; }, V = 16, ho = (...a) => a.forEach(([o, y]) => { HP.push(...p(o, y, .04)); HT.push((o / tr * .49 + .5) + (f > 0 ? 1 : 0), (y - sy) / tr); }); ho([-tr, -.6], [tr, -.6], [tr, sy], [-tr, -.6], [tr, sy], [-tr, sy]);
      for (let j = 0; j < V; j++) { const a = Math.PI * j / V, b = Math.PI * (j + 1) / V, i1 = pt(a, 0), i2 = pt(b, 0), m1 = pt(a, .55), m2 = pt(b, .55), o1 = ed(a), o2 = ed(b); quad(p(...i1, -.12), p(...i2, -.12), p(...m2, -.12), p(...m1, -.12), 1.1 + .14 * r()); quad(p(...i1, 0), p(...i2, 0), p(...o2, 0), p(...o1, 0), tint()); ho([0, sy], i1, i2); }
      quad(p(-hw, sy + (hy - sy) * .9, 0), p(-hw + .7, hy, 0), p(-hw, hy, 0), p(-hw, hy, 0)); quad(p(hw, sy + (hy - sy) * .9, 0), p(hw - .7, hy, 0), p(hw, hy, 0), p(hw, hy, 0));
      for (const g of [-1, 1]) { for (let y = -1.2; y < sy - .1; y += 1.22) quad(p(g * tr, y, 0), p(g * hw, y, 0), p(g * hw, y + 1.22, 0), p(g * tr, y + 1.22, 0), tint()); quad(p(g * hw, -2, 0), p(g * hw, -2, 2.6), p(g * hw, hy, 2.6), p(g * hw, hy, 0), .9); quad(p(g * (hw + .25), hy, -.25), p(g * (hw + .25), hy, 2.6), p(g * (hw + .25), hy + .5, 2.6), p(g * (hw + .25), hy + .5, -.25), 1.05); }
      quad(p(-hw - .25, hy, -.25), p(hw + .25, hy, -.25), p(hw + .25, hy + .5, -.25), p(-hw - .25, hy + .5, -.25), 1.14); quad(p(-hw - .25, hy + .5, -.25), p(hw + .25, hy + .5, -.25), p(hw + .25, hy + .5, 2.6), p(-hw - .25, hy + .5, 2.6), 1.1); quad(p(-hw - .25, hy, -.25), p(hw + .25, hy, -.25), p(hw + .25, hy, 0), p(-hw - .25, hy, 0), .5); yield;
      const L = 4.5, F = 2.34, ra = 1.65, ys = 2.15, yt = 4.9, end = -3 * L, tn = () => 1.02 * tint(), snowy = w.snow(q.x, OFF) > .3, roof = snowy ? new Color('#e3ebf0') : new Color('#6f6a64');
      for (let j = 0; j < 3; j++) {
        const sc = -(j + .5) * L, ar = (t, m) => [sc + (ra + m) * Math.cos(t), ys + (ra + m) * Math.sin(t)], J = 12;
        for (let i = 0; i < J; i++) { const a = Math.PI * i / J, b = Math.PI * (i + 1) / J, [s1, y1] = ar(a, 0), [s2, y2] = ar(b, 0), [s3, y3] = ar(b, .36), [s4, y4] = ar(a, .36); quad(p(F, y1, s1), p(F, y2, s2), p(F, yt, s2), p(F, yt, s1), tn()); quad(p(F + .06, y1, s1), p(F + .06, y2, s2), p(F + .06, y3, s3), p(F + .06, y4, s4), 1.1 + .12 * r()); quad(p(F, y1, s1), p(F, y2, s2), p(F - .6, y2, s2), p(F - .6, y1, s1), .55); }
        for (const g of [-1, 1]) { const s0 = sc + g * ra, s1 = sc + g * L / 2; for (let y = -.4; y < yt - .1; y += 1.06) quad(p(F, y, s0), p(F, y + 1.06, s0), p(F, y + 1.06, s1), p(F, y, s1), tn()); quad(p(F, -.4, s0), p(F, ys, s0), p(F - .6, ys, s0), p(F - .6, -.4, s0), .62); }
      }
      for (let x = 0; x > end; x -= 1.5) { const k = tn(); quad(p(F + .05, -.42, x), p(F + .05, .5, x), p(F + .05, .5, x - 1.5), p(F + .05, -.42, x - 1.5), k); quad(p(F + .05, .5, x), p(F - .5, .5, x), p(F - .5, .5, x - 1.5), p(F + .05, .5, x - 1.5), 1.15 * k); }
      quad(p(-F, -.4, 0), p(-F, 6.3, 0), p(-F, 6.3, end), p(-F, -.4, end), .2); quad(p(F, -.4, end), p(F, yt, end), p(F - .6, yt, end), p(F - .6, -.4, end), .95); quad(p(-F, -.4, end), p(-F, 6.2, end), p(-F + .55, 6, end), p(-F + .55, -.4, end), .9); quad(p(-F, 4.3, end), p(F, 4.3, end), p(F, yt, end), p(-F, 6.3, end), .95);
      for (let x = .3; x > end - .4; x -= 1.5) { const x2 = Math.max(end - .45, x - 1.5), k = .95 + .1 * r(); quad(p(F + .42, yt - .08, x), p(F + .42, yt - .08, x2), p(-F - .3, 6.45, x2), p(-F - .3, 6.45, x), k, roof); quad(p(F + .42, yt - .36, x), p(F + .42, yt - .36, x2), p(F + .42, yt - .08, x2), p(F + .42, yt - .08, x), k * .8, roof); quad(p(F + .42, yt - .36, x), p(F + .42, yt - .36, x2), p(F, yt - .36, x2), p(F, yt - .36, x), .45); } quad(p(F + .42, yt - .36, end - .45), p(F + .42, yt - .08, end - .45), p(-F - .3, 6.45, end - .45), p(-F - .3, 6.15, end - .45), .8, roof); yield;
    }
    lay(M.mouth); { const g = geo(HP, null, null); g.setAttribute('uv', new THREE.Float32BufferAttribute(HT, 2)); own.push(g); G.add(new THREE.Mesh(g, M.hole)); } q.ma = at(q.a, 0, 3); q.mb = at(q.b, 0, 3); yield;
    const D = [-112]; for (let d = -114; d > -236;) { D.push(d); d -= d > -146 ? 2.4 : 2.4 + (-146 - d) * .05; } const NU = 100, nz = D.length, NN = (NU + 1) * nz, p3 = new Float32Array(NN * 3), c3 = new Float32Array(NN * 3), aD = new Float32Array(NN).fill(-30), aS = new Float32Array(NN), aL = new Float32Array(NN * 2), I = [];
    for (let i = 0; i <= NU; i++) { const u = (i / NU * 2 - 1) * OUT, x = q.x + u, t = T(x); for (let j = 0; j < nz; j++) { const k = i * nz + j, z = t + D[j], y = h(x, z) - (j ? 0 : .6); p3.set([u, y, z], k * 3); w.soil(x, z, y, c); c3.set([c.r, c.g, c.b], k * 3); aS[k] = w.snow(x, D[j]); aL[k * 2] = 30; if (i && j) I.push(k - nz - 1, k - 1, k, k - nz - 1, k, k - nz); } if (i % 5 === 4) yield; }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p3, 3)); g.setAttribute('color', new THREE.BufferAttribute(c3, 3)); g.setAttribute('aD', new THREE.BufferAttribute(aD, 1)); g.setAttribute('aSn', new THREE.BufferAttribute(aS, 1)); g.setAttribute('aLn', new THREE.BufferAttribute(aL, 2)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(nz * 50 + 9) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); } own.push(g); G.add(new THREE.Mesh(g, A.m.ground)); } yield;
    const pn = [[], [], []], lf = [[], [], []], pick = (a, k) => a[Math.min(a.length - 1, k * a.length | 0)], p = cl(q.x / w.total), wp = e.pines(p) + 1e-6, wl = e.leafy(p); for (let i = 0; i < 420; i++) {
      const u = (r() * 2 - 1) * 138, d = -113 - Math.pow(r(), 1.2) * 100, ww = d - line(u), inn = u > q.a - 4 && u < q.b + 4, a = r(), b = r(), sz = r(), ry = r() * 6.3, x = q.x + u, z = T(x) + d; if (i % 60 === 59) yield; if (Math.abs(ww) < (inn ? 9 : 5) || inn && ww > 0 && a > .1 || a > (wp + wl) * (.5 + .9 * (noise(x * .035 + 5, z * .035) * .5 + .5))) continue;
      const y = h(x, z), pine = b < wp / (wp + wl); (pine ? pn : lf)[i % 3].push({ x: u, z, y: y - .15, ry, k: .8 + sz * .35, s: .62 + sz * .55, sy: pine ? .95 + a * .4 : 1, c: pick(pine ? e.tree : e.leaf, r()) });
    } pn.forEach((a, i) => w.inst(G, A.pineLo[i], A.m.tree, a, false)); lf.forEach((a, i) => w.inst(G, A.leafyLo[i], A.m.leaf, a, false));
  }

  function Line(w, list) {
    mats(); let G = null, loco, cars = [], rods = [], lamp, beam, run = null, wait = 8, near = null, heard = 0;
    const load = () => {
      const k = kit(w.e.id); G = new THREE.Group(); G.visible = false; loco = new THREE.Mesh(k.loco, M.body); loco.add(new THREE.Mesh(k.cab, M.pane)); for (const f of [-1, 1]) { const m = new THREE.Mesh(k.rod, M.body); m.position.set(0, .72, f * .96); loco.add(m); rods.push(m); }
      lamp = new THREE.Mesh(k.lamp, M.halo); lamp.position.set(4.05, 3.12, 0); lamp.renderOrder = 3; loco.add(lamp); beam = new THREE.Mesh(k.beam, M.halo); beam.position.set(4.1, 2.9, 0); beam.renderOrder = 3; loco.add(beam); G.add(loco);
      for (let i = 0; i < CARS; i++) { const m = new THREE.Mesh(k.car, M.body), s = new THREE.Mesh(k.spill, M.halo); m.add(new THREE.Mesh(k.win, M.pane), s); s.renderOrder = 2; cars.push(m); G.add(m); } G.add(new THREE.Mesh(k.rod, M.wall), new THREE.Mesh(k.rod, M.mouth)); G.children.slice(-2).forEach(m => { m.visible = false; }); w.group.add(G);
    }; if (list.length) load();
    const put = (m, q, c, f) => { const on = c > q.sa - 7.2 && c < q.sb + 7.2; m.visible = on; if (!on) return; const a = q.at(q.to(c + f * 3.9), 0, .08), b = q.at(q.to(c - f * 3.9), 0, .08); m.position.set(q.x + (a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2); m.rotation.y = Math.atan2(b[2] - a[2], a[0] - b[0]); };
    const begin = q => { const f = Math.random() < .5 ? -1 : 1; run = { q, f, s: f > 0 ? q.sa - 30 : q.sb + 30, v: SPEED * (.92 + .16 * Math.random()), t: 0 }; };
    return {
      list, get run() { return run; }, get near() { return near; }, ready: q => q.b !== undefined,
      find: x => { for (const q of list) if (Math.abs(x - q.x) < OUT) return q; return null; },
      ahead: x => list.find(q => q.x > x - 40),
      go() { if (!near || run) return !!run; wait = 0; return true; },
      u: hx => run ? run.q.x + run.q.to(run.s) - hx : near ? near.x - hx : 0,
      update(dt, hx, cam, until) {
        for (const q of list) { const a = Math.abs(q.x - hx); if (a < 330 && !q.gen && !q.G) q.gen = rise(q, w); if (q.gen) { const end = a < 175 ? Infinity : until; while (q.gen) if (q.gen.next().done) { q.gen = null; w.group.add(q.G); } else if (performance.now() > end) break; } if (a > 420 && q.G && !q.gen) { drop(q); if (run && run.q === q) { run = null; G.visible = false; } } }
        { let d1 = 1e9, d2 = 1e9, A = null, B = null; for (const q of list) if (q.G && !q.gen) for (const m of [q.ma, q.mb]) { const x = q.x + m[0], d = Math.abs(x - hx - 6); if (d < d1) { d2 = d1; B = A; d1 = d; A = [x, m[1], m[2]]; } else if (d < d2) { d2 = d; B = [x, m[1], m[2]]; } } const set = (u, m, d) => m ? u.value.set(m[0], m[1], m[2], .82 * sm(152, 128, d)) : u.value.set(0, -999, 0, 0); set(U.uMa, A, d1); set(U.uMb, B, d2); }
        const was = near; near = list.find(q => q.G && !q.gen && Math.abs(q.x - hx - 12) < 118) || null; if (near && near !== was) wait = rnd(12, 55); if (!run) { M.IN.set(0, 0); if (near && (wait -= dt) <= 0) begin(near); else return; }
        if (!run) return; const { q, f } = run, beamIn = d => d > 0 ? (.55 + .45 * sm(0, 3, d)) * Math.exp(-d / 9) : .55 * sm(-16, 0, d); run.t += dt; run.s += f * run.v * dt; M.IN.set(beamIn(q.sa - run.s), beamIn(run.s - q.sb)); G.visible = true; let c = run.s - f * LOCO / 2; put(loco, q, c, f); run.c = c; c -= f * (LOCO / 2 + GAP + CAR / 2); for (const m of cars) { put(m, q, c, f); c -= f * (CAR + GAP); }
        const ph = -run.s * f / .62; for (const m of rods) { m.position.x = .28 * Math.cos(ph); m.position.y = .72 + .28 * Math.sin(ph); } if (loco.visible) { lamp.rotation.y = Math.atan2(cam.x - loco.position.x, cam.z - loco.position.z) - loco.rotation.y; }
        const tail = c + f * (CAR / 2 + GAP); if (f > 0 ? tail > q.sb + 9 : tail < q.sa - 9) { run = null; G.visible = false; wait = rnd(120, 220); }
      },
      get train() { return run ? G : null; },
      funnel() { if (!run || !loco.visible || run.c < run.q.sa + 1 || run.c > run.q.sb - 1) return null; const a = loco.rotation.y; return [loco.position.x + 3.3 * Math.cos(a), loco.position.y + 4.1, loco.position.z - 3.3 * Math.sin(a), Math.cos(a) * run.v]; },
      dispose() { for (const q of list) if (q.G) drop(q); G?.removeFromParent(); },
    };
  }
  const drop = q => { q.G.removeFromParent(); q.own.forEach(g => g.dispose()); q.G.traverse(o => o.isInstancedMesh && o.dispose()); q.G = q.gen = null; };
  return { OFF, line, sites, shape, open, cut, Line, M };
})();
