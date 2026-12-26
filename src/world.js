'use strict';
const ENVS = [
  {
    id: 'winter', home: 'winter', name: 'Silent Valley', sub: 'Village lanterns to the white summit', seed: 11, alt: [820, 2480], jacket: '#d2452f', hat: '#e9b44c', deep: '#04303a', tint: '#7fd4ff',
    stops: ['The village', 'Frozen lake camp', 'Lantern pass', 'Cloud ridge', 'The high hut', 'The white summit'], hero: .6,
    pal: [['#f6cdb6', '#a3ced6', '#4f93a9', '#ffd0a0', 3.0, '#7fc3d4', '#4d8698', 1.25, .0092, .8],
    ['#c3e8ec', '#88c6d2', '#4895ab', '#ffedd2', 2.55, '#77c3d5', '#4f8d9e', 1.2, .0098, .6],
    ['#ffc79c', '#9dc2c4', '#437f95', '#ffb07a', 3.4, '#74b6c8', '#477d8e', 1.1, .0092, .95],
    ['#93cfd6', '#4a98a8', '#1c5a6e', '#b4e6ee', 1.6, '#5cabbd', '#34707f', 1.2, .0100, 1.05],
    ['#2f7080', '#174e5f', '#062430', '#a9dcee', 1.5, '#2f7d90', '#174753', .9, .0092, 1.1]],
    hill: 15, roll: 5, tree: ['#2c6660', '#24544f', '#3a7a6f'], pines: p => mix(.62, .3, p), leafy: () => 0, tuft: () => 0,
    grow: {
      laden: [1.1, -1, 0, .8, .95, ['#2f6a5c', '#28584f', '#3c7466']], juniper: [1, -1, 0, .95, 1.1, ['#2f655c', '#3a7266']], fir: [1.2, -1, 0, .9, 1, ['#2c6660', '#24544f', '#3a7a6f']], dogwood: [1.1, -1, 0, .7, .88, ['#ffffff'], ['#a8262c', '#b8332f', '#8f2430']],
      rosehip: [.6, -1, 0, .6, .8, ['#ffffff'], ['#c8242a', '#d2432c']], dry: [2.2, -1, 0, .9, 1.05, ['#ffffff']], husk: [.9, -1, 0, .7, .9, ['#ffffff']], reed: [1, -1, 0, .9, 1, ['#b9935a', '#a8824c']],
    }, meadow: [],
    snowBase: () => 1, pois: p => p < .75 ? ['cabins', 'cabins', 'lake', 'lanterns', 'river', 'brook', 'brook'] : ['lanterns', 'cabins'],
    water: ['#6fb0bf', '#2b6a7c'], ice: 1, base: ['#5b6d70', '#4b5a5e', '#6b7a7d'], path: '#a9c4cf', rock: '#4a5a62',
    weather: { snow: 5, wind: 2, mist: 1.5, birds: 1.5, visitor: 1.5, campfire: 1.6, aurora: 5, star: 2 },
  }, {
    id: 'coast', home: 'coast', name: 'Sea to Summit', sub: 'River mouth to the snowy peak', seed: 47, alt: [0, 2960], jacket: '#f0b13c', hat: '#c8503c', deep: '#10193f', tint: '#a5c6ff', sea: true,
    idle: [-3, 13, 34, 2.5, .2, -15], stops: ['River mouth', 'The lower lake', 'Pine shelf', 'The west ridge', 'Glacier step', 'The summit'], hero: .54,
    pal: [['#ffc9a0', '#cba6c8', '#5a7cb8', '#ffc79a', 3.2, '#94a9dc', '#66795f', 1.0, .0064, .6],
    ['#d5e9e4', '#97c7da', '#4a8fc0', '#fff3dc', 3.7, '#9fcbea', '#738a5c', 1.1, .0050, 0],
    ['#ffb683', '#d592a0', '#5b63a6', '#ffa468', 4.2, '#8283cf', '#56605a', 1.25, .0054, .8],
    ['#c69ab0', '#6269a8', '#25336e', '#b9a6dc', 1.5, '#6272bf', '#363f5e', 1.0, .0070, 1],
    ['#36507f', '#1a2d5a', '#0a1230', '#a9c0f0', 1.5, '#3a549a', '#1b2743', .85, .0064, 1.1]],
    hill: 17, roll: 6, tree: ['#3f6b45', '#335a40', '#557c48'], pines: p => .62 * sm(.03, .2, p) * (1 - sm(.62, .9, p)), leafy: p => .16 * sm(.02, .12, p) * (1 - sm(.3, .5, p)), leaf: ['#7c9a4c', '#93a853', '#668a4a'], tuft: p => 1 - sm(.6, .84, p),
    grow: {
      bush: [1, .015, .1, .5, .68, ['#5f8a3e', '#6d9a48', '#4f7d3a', '#7fa24a']], tall: [.8, .03, .12, .42, .6, ['#6d9448', '#7da04c', '#5d8a42']], low: [.9, -1, 0, .62, .78, ['#4f7a3c', '#5b8742', '#6f8f4c']], bloom: [1, -1, 0, .5, .66, ['#4c7a3e', '#557f42'], ['#f2a3c2', '#ffffff', '#c79cf0', '#f6c9d8']],
      fern: [1.2, .05, .14, .5, .66, ['#5e9440', '#6da347', '#548a3e']], juniper: [.9, .25, .55, .84, .94, ['#3f6f58', '#4a7a60', '#567f5c']], berry: [.7, .03, .12, .55, .7, ['#648a42', '#73984a'], ['#c8262b', '#d8402c', '#3c4a90']], sapling: [.6, .03, .12, .45, .6, ['#8fae4e', '#7fa048', '#a3b856']], fir: [.8, .1, .25, .76, .88, ['#3f6b45', '#335a40', '#557c48']],
      spire: [1.1, -1, 0, .5, .66, ['#55803f', '#5f8a44'], ['#8f62d8', '#e077ac', '#6a6fe0', '#f3e3ff']], umbel: [1, -1, 0, .52, .68, ['#5f8f48', '#6b9a4c'], ['#fbf6e6']], reed: [1.2, -1, 0, .6, .75, ['#6f8f4a', '#80994e']], sedge: [1.4, -1, 0, .76, .9, ['#5c8248', '#74904e', '#8a9a58']],
      heath: [2, .4, .6, .86, .95, ['#5a6f42', '#6a7348'], ['#b45fa8', '#c878b4', '#9a4f9a']], cushion: [1.5, .46, .66, .86, .96, ['#6d8f48', '#7d9450'], ['#f07fb0', '#ffffff', '#8f8ff0']], dry: [.7, .7, .82, .94, 1.02, ['#ffffff']],
    }, meadow: [['daisy', '#ffffff', 0, .72], ['cup', '#f4c83a', 0, .62], ['bell', '#8a7be6', 0, .66], ['daisy', '#f4a9ca', 0, .5], ['cup', '#e2553a', 0, .34], ['bell', '#4d63e0', .5, .8], ['daisy', '#fff3c4', .45, .8]], stalk: '#55803f',
    crop: ['#dba645', '#c98d38'], cut: .15, poppy: [['cup', '#e63a24'], ['cup', '#e63a24'], ['daisy', '#5b7bea']], snowBase: p => sm(.66, .9, p), pois: p => p < .13 ? ['cabins', null] : p < .5 ? ['field', 'field', 'field', 'river', 'brook', 'brook', 'cabins', 'lake'] : p < .74 ? ['lake', 'river', 'brook', 'brook', 'cabins', null] : ['cabins', null],
    water: ['#58b7ae', '#1d4f86'], ice: 0, base: ['#7c9450', '#637f46', '#a2a45c'], path: '#c9a877', rock: '#8a7c80',
    weather: { rain: 3, wind: 2.5, mist: 1.5, birds: 4, visitor: 1.5, campfire: 1.8, fireflies: 3, star: 3, snow: p => p > .6 ? 5 : 0 },
  }, {
    id: 'autumn', home: 'autumn', name: 'Ember Lakes', sub: 'Copper woods to the lookout', seed: 83, alt: [410, 1730], jacket: '#2f8f8c', hat: '#f1e3c6', deep: '#33150f', tint: '#ffc88a',
    idle: [-5.5, 11.5, 31, -1.5, .4, -12], stops: ['Boathouse', 'Birch landing', 'The long lake', 'Larch saddle', 'The old quarry', 'The lookout'], hero: .5,
    pal: [['#ffd3a2', '#dcb0b0', '#7f93b8', '#ffd0a0', 3.2, '#b4b4c4', '#7c6144', 1.0, .0080, .7],
    ['#f7e6c4', '#c9d4c8', '#83aebb', '#fff0cf', 3.7, '#bccfd2', '#8c6f48', 1.08, .0070, .1],
    ['#ffc583', '#dd9484', '#6f659c', '#ffa257', 4.2, '#9089bd', '#6a4f58', 1.2, .0070, .8],
    ['#c98a76', '#6e5f86', '#2e3160', '#d9a2a0', 1.5, '#776a9e', '#463540', 1.0, .0084, 1],
    ['#3a4668', '#202c50', '#0c1330', '#b0c2ee', 1.5, '#3f5592', '#232334', .85, .0076, 1.1]],
    hill: 14, roll: 5, tree: ['#5e6b35', '#6f6a30', '#46583a'], pines: p => .2 + .2 * p, leafy: p => mix(.62, .4, p), leaf: ['#d9662a', '#c8452b', '#e8a23a', '#b9552a', '#e0852f'], tuft: () => 1, litter: true,
    grow: {
      bush: [1.2, -1, 0, .9, 1.02, ['#c8452b', '#d9662a', '#e0852f', '#b23a26', '#e3a13a']], tall: [.7, -1, 0, .84, .97, ['#d9782e', '#e8a23a', '#c2502b']], low: [1, -1, 0, .92, 1.05, ['#a8322a', '#c25a2c', '#8f6a34']], fern: [1.2, -1, 0, .85, .97, ['#c98a34', '#b5702c', '#a89a44']], berry: [1, -1, 0, .88, 1, ['#b5472a', '#c9742e', '#97622f'], ['#d02a24', '#e2502a', '#e8882c']],
      juniper: [.6, -1, 0, .94, 1.05, ['#4c6242', '#5a6b46']], sapling: [.9, -1, 0, .84, .97, ['#eab03c', '#e58f30', '#d5602a']], fir: [.5, -1, 0, .95, 1.05, ['#5e6b35', '#46583a']], heath: [1.1, .3, .55, .95, 1.05, ['#6f6a3c'], ['#a8557e', '#b8688c']], dogwood: [.35, -1, 0, .7, .9, ['#ffffff'], ['#9c2a2a']],
      umbel: [.3, -1, 0, .6, .8, ['#8f8a48'], ['#f3e8c8']], husk: [.8, -1, 0, .9, 1, ['#ffffff']], reed: [1.2, -1, 0, .9, 1, ['#b8934a', '#a8853f', '#c9a252']], sedge: [1.3, -1, 0, .95, 1.05, ['#a8803c', '#bf934a', '#94743a']], dry: [.8, -1, 0, 1, 1.1, ['#ffffff']],
    }, meadow: [['daisy', '#ffffff', 0, .9], ['cup', '#e9a24a', 0, .8], ['bell', '#a87ac8', 0, .7], ['daisy', '#f7dfa0', 0, 1]], stalk: '#7f8a3e',
    crop: ['#d3a04c', '#b98338'], cut: .6, snowBase: p => .55 * sm(.86, 1, p), pois: p => p < .8 ? ['lake', 'lake', 'cabins', 'river', 'field', 'field', 'brook', 'brook'] : ['cabins', null],
    water: ['#8a9a86', '#2f4a58'], ice: 0, base: ['#a87c3c', '#8c6a38', '#bb8b45'], path: '#8a6242', rock: '#7d746c',
    weather: { rain: 3, wind: 3, mist: 2.5, birds: 3, visitor: 2.5, campfire: 1.8, fireflies: 4, star: 2 },
  }];

function rock(seed) {
  const g = new THREE.IcosahedronGeometry(1, 4), a = g.attributes.position; g.deleteAttribute('normal'); g.deleteAttribute('uv');
  for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i); const k = .8 + .3 * noise(_v.x * 1.1 + seed, _v.y * 1.1 + _v.z * .9) + .1 * noise(_v.x * 3 + seed, _v.z * 3 + _v.y * 2); a.setXYZ(i, _v.x * k * 1.15, _v.y * k * .72, _v.z * k); }
  const m = new Map(), key = i => a.getX(i).toFixed(3) + a.getY(i).toFixed(3) + a.getZ(i).toFixed(3); g.computeVertexNormals(); const n = g.attributes.normal;
  for (let i = 0; i < a.count; i++) { const k = key(i), v = m.get(k) || new Vector3(); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); m.set(k, v); }
  for (let i = 0; i < a.count; i++) { _v.copy(m.get(key(i))).normalize(); n.setXYZ(i, _v.x, _v.y, _v.z); }
  return build([[g, '#ffffff']]);
}
const HUT = -8.6;
function cabin(puff, hut) {
  const W = 5.4, H = 4.9, D = 7, parts = [], r = rng(3), wood = '#7a4630';
  for (let i = -6; i <= 6; i++) { const x = i * .4, h = Math.min(H * (1 - Math.abs(x) / (W / 2)) - .12, puff ? H * .86 : H); const y0 = hut && Math.abs(i) < 2 ? 2.08 : 0; if (h > .3) parts.push([new THREE.BoxGeometry(.385, h - y0, .16), shade(wood, .72 + r() * .5), [x, (h + y0) / 2, r() * .05]]); }
  const L = Math.hypot(W / 2, H), an = Math.atan2(W / 2, H);
  for (const s of [-1, 1]) parts.push([rbox(.24, L * (puff ? .86 : 1), .34), '#5a3222', [s * W / 4 * (puff ? 1.14 : 1), H / 2 * (puff ? .86 : 1) - .02, .16], [0, 0, s * an]]);
  const dark = '#4a2a1d', frame = (x, y, w, h) => { for (const s of [-1, 1]) parts.push([rbox(.1, h + .1, .15), dark, [x + s * w / 2, y, .15]], [rbox(w + .2, .1, .16), dark, [x, y + s * h / 2, .16]]); parts.push([rbox(.05, h, .1), dark, [x, y, .14]], [rbox(w, .05, .1), dark, [x, y, .14]], [rbox(w + .34, .07, .24), '#5a3222', [x, y - h / 2 - .06, .22]]); };
  if (hut) {
    frame(-1.16, 1.32, .62, .74); frame(1.16, 1.32, .62, .74); frame(0, 3.02, .56, .5);
    for (const s of [-1, 1]) parts.push([rbox(.13, 2.12, .22), dark, [s * .62, 1.06, .13]], [rbox(.28, .9, .06), s > 0 ? '#8c3b2c' : '#8c3b2c', [s * 1.62, 1.32, .16]]);
    parts.push([rbox(1.46, .15, .24), dark, [0, 2.13, .14]], [rbox(.62, .3, .05), '#c99a63', [0, 2.42, .2]], [rbox(.44, .035, .06), '#5a3222', [0, 2.46, .225]], [rbox(.3, .03, .06), '#5a3222', [0, 2.38, .225]]);
    for (let i = 0; i < 9; i++) parts.push([rbox(.42, .07, 1.5), shade('#8a6243', .8 + r() * .35), [(i - 4) * .435, .12, .85]]);
    parts.push([rbox(3.9, .12, .1), '#5a3f2c', [0, .06, 1.56]], [rbox(1.3, .06, .34), '#7a5539', [0, .06, 1.78]]);
    parts.push([rbox(.95, .06, .3), '#a06f45', [-1.3, .52, .62]], [rbox(.07, .4, .26), '#6e4a35', [-1.68, .32, .62]], [rbox(.07, .4, .26), '#6e4a35', [-.92, .32, .62]]);
    for (let i = 0; i < 22; i++) { const row = i / 6 | 0; parts.push([cyl(.075, .075, .42, 9), shade(i % 3 ? '#8a5c3c' : '#6f4830', .85 + r() * .3), [1.16 + (i % 6) * .15 + (row % 2) * .07, .24 + row * .13, .55], [Math.PI / 2, 0, 0]], [cyl(.066, .066, .43, 9), '#d2a878', [1.16 + (i % 6) * .15 + (row % 2) * .07, .24 + row * .13, .55], [Math.PI / 2, 0, 0]]); }
    parts.push([rbox(.04, .04, .34), '#26343a', [.8, 2.02, .3]], [cyl(.07, .1, .05, 8), '#26343a', [.8, 1.98, .44]], [cyl(.1, .1, .03, 8), '#26343a', [.8, 1.72, .44]]);
    if (puff) for (const [x, c, a] of [[-2.02, '#d8a23a', .1], [-2.14, '#d8a23a', .15]]) parts.push([rbox(.09, 1.75, .03), c, [x, .95, .3], [-.12, 0, a]]);
  } else {
    for (const x of [-.72, 0, .72]) parts.push([rbox(.12, 1.7, .16), dark, [x, 1.75, .17]]);
    for (const y of [.95, 1.75, 2.55]) parts.push([rbox(1.56, y === 1.75 ? .07 : .13, .17), dark, [0, y, .17]]);
    parts.push([rbox(1.8, .1, .3), '#5a3222', [0, .86, .24]]);
  }
  const S = 26, V = puff ? [[.1, -.08], [.44, .0], [.74, .18], [.84, .45], [.76, .74], [.48, .96], [.05, 1.08], [-.6, 1.12], [-D * .25, 1.12], [-D * .42, 1.12], [-D * .6, 1.1], [-D * .8, 1.05], [-D, .9]] : [[.1, .0], [.5, .42], [.52, .78], [.3, 1.02], [-.2, 1.1], [-D * .2, 1.12], [-D * .4, 1.12], [-D * .6, 1.1], [-D * .8, 1.05], [-D, .9]], th = puff ? .95 : .24, P = [], C = [], I = [];
  V.forEach(([z, k], j) => { for (let i = 0; i <= S; i++) {
    const s = i / S * 2 - 1, rr = Math.sqrt(s * s + (puff ? .02 : .001)), x = s * (W / 2 + .12), y = H * (1 - rr) + .06, nx = s / rr * H / L, ny = W / 2 / L, b = puff ? 1 + .28 * noise(s * 2.3 + 5, z * .55) : 1 + .1 * ((j + (i >> 1)) % 2), t = th * k * b;
    P.push(x + nx * t, y + ny * t - (puff ? Math.max(0, -z - 3) * .16 : 0), z * (puff ? 1 : k > .9 && j < 4 ? .8 : 1)); _c.set(puff ? '#dfeef5' : shade('#6b4434', .8 + .35 * r())); C.push(_c.r, _c.g, _c.b); if (i && j) { const a = j * (S + 1) + i; I.push(a - S - 2, a - 1, a, a - S - 2, a, a - S - 1); }
  } });
  const roof = geo(P, null, C, I); { const n = roof.attributes.normal; if (n.getY(4 * (S + 1) + 8) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; roof.setIndex(I); roof.computeVertexNormals(); } }
  parts.push([roof, null]);
  const cx = 1.35, cy = H * .62; parts.push([rbox(.85, 1.9, .85), '#7b6a63', [cx, cy + .5, -2.6]], [rbox(1.02, .22, 1.02), '#5f524d', [cx, cy + 1.45, -2.6]]);
  if (puff) parts.push([rbox(1.08, .3, .5), '#e6f2f8', [cx, cy + 1.66, -2.95]]);
  const pane = (w, h, x, y, z) => new THREE.PlaneGeometry(w, h).translate(x, y, z), body = build(parts), glass = hut ? sheets([pane(.62, .74, -1.16, 1.32, .13), pane(.62, .74, 1.16, 1.32, .13), pane(.56, .5, 0, 3.02, .13), pane(1.24, 2.1, 0, 1.05, -.12), new THREE.CylinderGeometry(.065, .08, .22, 8).translate(.8, 1.85, .44)]) : pane(1.44, 1.6, 0, 1.75, .13), ember = new THREE.PlaneGeometry(.6, .6).rotateX(-Math.PI / 2).translate(cx, cy + 1.58, -2.6); ember.attributes.uv.array.fill(5);
  const door = hut && build([...[-2, -1, 0, 1, 2].map(i => [rbox(.225, 2.02, .06), shade('#8a5636', .82 + r() * .3), [.56 + i * .222, 1.04, 0]]), [rbox(1.02, .11, .05), dark, [.56, .5, .045]], [rbox(1.02, .11, .05), dark, [.56, 1.6, .045]], [rbox(.1, 1.18, .045), dark, [.56, 1.05, .045], [0, 0, -.72]], [sph(.035, 10), '#c9a04e', [.99, 1.02, .08]]]);
  return { body, glass, ember, door, chimney: [cx, cy + 1.7, -2.6] };
}
function sheets(list) {
  const P = [], N = [], T = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes; P.push(...a.position.array); N.push(...a.normal.array); T.push(...a.uv.array); }
  const g = geo(P, N, null); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); return g;
}
function stake() {
  const m = '#2b2f33', p = [[cyl(.028, .036, .66, 7), '#6e4a35', [0, .3, 0]], [cyl(.085, .075, .03, 10), m, [0, .62, 0]], [cyl(.02, .1, .07, 10), m, [0, .845, 0]], [tor(.035, .008), m, [0, .905, 0]]];
  for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .78; p.push([cyl(.007, .007, .19, 4), m, [Math.cos(a) * .072, .72, Math.sin(a) * .072]]); }
  return { body: build(p), glass: new THREE.CylinderGeometry(.052, .052, .16, 10).translate(0, .715, 0) };
}
function lantern(puff) {
  const p = [[cyl(.05, .08, 2.7, 8), '#26343a', [0, 1.35, 0]], [cyl(.14, .1, .14, 8), '#26343a', [0, 2.72, 0]], [cyl(.03, .32, .24, 6), '#1f2b30', [0, 3.42, 0]], [cyl(.16, .2, .3, 8), '#26343a', [0, .12, 0]]];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.push([cyl(.014, .014, .56, 4), '#26343a', [Math.cos(a) * .2, 3.05, Math.sin(a) * .2]]); }
  if (puff) p.push([sph(.36, 16), '#e4f1f7', [0, 3.5, 0], [0, 0, 0], [1, .5, 1]]);
  return { body: build(p), glass: new THREE.CylinderGeometry(.18, .13, .5, 8).translate(0, 3.05, 0) };
}
function tent() {
  const g = new THREE.SphereGeometry(1.7, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), a = g.attributes.position, c = [];
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), an = Math.atan2(z, x), k = 1 + .045 * Math.abs(Math.sin(an * 3)); a.setXYZ(i, x * k * 1.2, y * .92, z * k); _c.set(Math.abs(Math.sin(an * 3)) < .14 ? '#c8662f' : '#e98b3e'); c.push(_c.r, _c.g, _c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const door = new THREE.SphereGeometry(1.7 * 1.055, 10, 10, Math.PI / 2 - .36, .72, .55, Math.PI / 2 - .55).scale(1.2, .92, 1); { const q = door.attributes.position; for (let i = 0; i < q.count; i++) { const t = cl(q.getY(i) / 1.35); q.setX(i, q.getX(i) * (1 - .75 * t * t)); } }
  return { body: build([[g, null], [cyl(.02, .02, 1, 4), '#ddd', [1.9, .2, 1.3], [.5, 0, -.6]], [cyl(.02, .02, 1, 4), '#ddd', [-1.9, .2, 1.3], [.5, 0, .6]]]), glass: door };
}

const A = {};
function assets() {
  if (A.pine) return;
  A.pine = [conifer(1), conifer(2, 14, 10), conifer(3, 11, 12)]; A.leafy = [leafTree(4), leafTree(9, { n: 520 }), leafTree(5, { bark: '#e8e2d6', n: 460, blobs: [[0, 5.3, 0, 1.15], [.5, 4.3, .2, .95], [-.5, 4.5, -.1, .95], [.1, 6.3, 0, .8]], y: 4.8 })];
  A.pineLo = [conifer(1, 7, 7), conifer(2, 8, 6), conifer(3, 6, 8)]; A.leafyLo = [leafTree(4, { n: 230, size: .54 }), leafTree(9, { n: 190, size: .54 }), leafTree(5, { bark: '#e8e2d6', n: 170, size: .5, blobs: [[0, 5.3, 0, 1.15], [.5, 4.3, .2, .95], [-.5, 4.5, -.1, .95], [.1, 6.3, 0, .8]], y: 4.8 })];
  A.grow = {}; for (const k in RECIPE) A.grow[k] = [[3, 20, 37].map(i => RECIPE[k](i, 0)), [54, 71].map(i => RECIPE[k](i, 1))];
  A.patch = {}; for (const k in PATCH) A.patch[k] = merge([[plant(7, PATCH[k]), 0, 0, 0, 0, 1, 1, WHITE, WHITE, 0, 0]]);
  A.rock = [rock(1), rock(8.3)];
  A.cabin = { 1: cabin(true), 0: cabin(false) }; A.lantern = { 1: lantern(true), 0: lantern(false) }; A.tent = tent(); A.hut = { 1: cabin(true, true), 0: cabin(false, true) }; A.stake = stake();
  A.cairn = build([[rock(3), '#9aa0a6', [0, .3, 0], [0, 0, 0], .75], [rock(5), '#8b9096', [.05, .95, 0], [0, 1, 0], .55], [rock(6), '#a4a9ae', [-.03, 1.45, 0], [0, 2, 0], .4], [rock(7), '#90959b', [0, 1.85, 0], [0, 3, 0], .26], [cyl(.03, .035, 3.4, 6), '#6a4a38', [.75, 1.7, -.2]]]);
  { const q = [], r = rng(9); q.push([cyl(.72, .72, 1.15, 28), '#d7b25a', [0, .7, 0], [Math.PI / 2, 0, 0]]); for (const z of [-.585, .585]) for (let i = 0; i < 5; i++) q.push([tor(.12 + i * .125, .036), shade('#d9b765', .72 + .1 * (i % 2) + .1 * r()), [0, .7, z], [0, 0, i]]); for (let i = 0; i < 44; i++) { const a = r() * 6.28, z = (r() - .5) * 1.1; q.push([new THREE.BoxGeometry(.012, .012, .2 + r() * .25), shade('#e6c983', .7 + r() * .5), [Math.cos(a) * .725, .7 + Math.sin(a) * .725, z], [r() * .5, r() * .7, 0]]); } A.bale = build(q);
    const w = '#7a5a3c', c = []; c.push([cyl(.03, .04, 1.75, 7), w, [0, .87, 0]], [cyl(.025, .025, 1.5, 6), w, [0, 1.28, 0], [0, 0, Math.PI / 2]], [rbox(.42, .5, .24), '#4f6f8c', [0, 1.12, 0]], [rbox(.44, .12, .25), '#3f5a74', [0, .86, 0]], [sph(.13, 14), '#d9bd84', [0, 1.55, 0], [0, 0, .1]], [cyl(.24, .26, .025, 18), '#b98c4a', [0, 1.62, 0], [.06, 0, .12]], [cyl(.1, .14, .14, 14), '#a87a3c', [.01, 1.7, 0], [.06, 0, .12]], [rbox(.24, .07, .24), '#b8432f', [0, 1.4, 0]]); for (const s of [-1, 1]) { c.push([cyl(.075, .1, .55, 10), '#4f6f8c', [s * .42, 1.27, 0], [0, 0, s * 1.5]]); for (let i = 0; i < 9; i++) c.push([new THREE.BoxGeometry(.012, .2, .012), '#dcc07a', [s * (.74 + r() * .04), 1.2 + r() * .1, (r() - .5) * .1], [(r() - .5) * .9, 0, s * (.6 + r())]]); } for (let i = 0; i < 12; i++) c.push([new THREE.BoxGeometry(.013, .2, .013), '#dcc07a', [(r() - .5) * .36, .74, (r() - .5) * .2], [(r() - .5) * .4, 0, (r() - .5) * .5]]); A.crow = build(c); }
  { const q = [], r = rng(21), tone = () => shade('#8d8578', .72 + r() * .5); for (let j = 0; j < 6; j++) { const y = -1.42 + j * .27, w = 1.95 - .12 * j; for (let x = -w; x < w;) { const l = .3 + r() * .28, c = x + l / 2; if (!(y < -.28 && Math.abs(c) < .54 + l / 2 && Math.hypot(c, y + .78) < .6 + l * .4)) q.push([rbox(l - .02, .262, .4 + r() * .1, 4, 2), tone(), [c, y, (r() - .5) * .06], [(r() - .5) * .05, (r() - .5) * .08, (r() - .5) * .05]]); x += l; } } for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; q.push([rbox(.2, .25, .5, 4, 2), tone(), [Math.cos(a) * .64, -.8 + Math.sin(a) * .64, .05], [0, 0, a - Math.PI / 2]]); } for (let x = -1.35; x < 1.3; x += .54) q.push([rbox(.53, .13, .52, 4, 2), shade('#a39a8a', .8 + r() * .3), [x + .27, .17, 0], [0, (r() - .5) * .06, (r() - .5) * .03]]);
    q.push([new THREE.CylinderGeometry(.6, .6, 1.6, 14, 1, true), '#14120f', [0, -.8, -.85], [Math.PI / 2, 0, 0], [-1, 1, 1]], [new THREE.CircleGeometry(.6, 14), '#050505', [0, -.8, -1.3]]); A.arch = build(q); }
  A.flag = new THREE.PlaneGeometry(1.3, .75, 14, 6).translate(.65, 0, 0);
  A.plank = rbox(.44, .12, 2.5); A.rail = build([[cyl(.05, .06, 1.1, 6), '#6e4a35', [0, .5, 0]]]);
  A.m = { ground: mat('ground'), prop: mat(''), bare: mat('bare'), tree: mat('sway', { side: THREE.DoubleSide }), leaf: mat('sway leaf', { side: THREE.DoubleSide }), plant: plantMat, far: mat('far'), glass: glassMat, water: waterMat };
}
const LIKES = {
  bush: [1, .5, .5, .35, 1], tall: [.9, .1, .4, .1, .6], low: [.6, .7, .4, 1, .7], bloom: [.4, .3, .3, .7, .8], laden: [1, .5, .5, .7, .8], fern: [1.4, .9, .7, .25, .1], juniper: [.3, 1.1, .1, .5, .7], berry: [.6, .5, .3, .6, .4], rosehip: [.6, .4, .3, .7, .5],
  dogwood: [.4, .3, 1.2, .7, .5], sapling: [.8, .1, .3, .2, .6], fir: [.9, .3, .1, .2, .7], heath: [.1, 1, 0, .9, 1], cushion: [0, 1.2, 0, .7, .5], spire: [.3, .4, .4, 1, .6], umbel: [.3, .2, .6, .9, .5], husk: [.4, .4, .6, 1, .7], sedge: [.1, .5, 1.5, .4, .4], dry: [.6, 1, .7, 1.4, 1], reed: [0, 0, 0, 0, 0],
}, SMALL = new Set(['heath', 'cushion', 'sedge', 'dry', 'husk', 'umbel', 'spire', 'fern']);
function World(e, L, R, start = 0) {
  assets();
  const total = start + L * R, S = total / 3, CW = 48, group = new THREE.Group(), chunks = new Map(), s = e.seed; let clock = 0;
  const T = x => 9 * Math.sin(x * .0125 + s) + 4.2 * Math.sin(x * .029 + s * 2) - (9 * Math.sin(s) + 4.2 * Math.sin(s * 2));
  const Y = x => { const b = sm(15, 120, x) * (1 - sm(total - 160, total - 60, x)); return 2.4 + (e.sea ? Math.max(0, x) * .045 * sm(0, S * .7, x) : x * .045) + b * (2.1 * Math.sin(x * .021 + s) + .9 * Math.sin(x * .047)) + 6 * sm(total - 70, total, x) - Math.pow(Math.max(0, x - total - 5), 1.2) * .3; };
  const cells = new Map(), camps = []; let rail = null;
  const put = (o, k, x, d, ry = 0, sc = 1) => o.items.push({ k, x, z: T(x) + d, ry, sc });
  const flat = (o, x, d, r, dy = 0) => o.flats.push({ x, z: T(x) + d, r, y: Y(x) + dy });
  const mark = (o, v, x, d, ry = 0, sc = 1, dy = 0) => { flat(o, x, d - 2.4 * sc, 4.6 * sc, dy); put(o, 'cabin', x, d, ry, sc); o.items[o.items.length - 1].v = v; }, MK = Homes.MARK[e.home] || {};
  function house(o, x, d, ry, sc, kind = 'cabin') { flat(o, x - Math.sin(ry) * 3 * sc, d - Math.cos(ry) * 3 * sc, 4.3 * sc, d < -14 ? -d * .05 : 0); put(o, kind, x, d, ry, sc); if (e.ice && e.home !== 'aurora') o.mounds.push({ x: x - Math.sin(ry) * 5 * sc, z: T(x) + d - Math.cos(ry) * 5 * sc, fx: x, fz: T(x) + d, nx: Math.sin(ry), nz: Math.cos(ry), h: 3.5 * sc, r: 4.6 * sc }); }
  for (let k = 0; k <= R; k++) {
    const o = { x: start + k * L, k, camp: true, top: k === R, fire: start + k * L + (k === R ? 0 : 3.8) + HEARTH, items: [], flats: [], mounds: [], lakes: [], rivers: [] }, x = o.x; camps.push(o);
    if (k === 0 && !start) {
      house(o, x + 6.5, -11, -.12, 1.25);
      if (e.id === 'winter') { house(o, x - 5.5, -23, .22, 1.2); house(o, x + 25, -21, -.35, 1.1); put(o, 'lantern', x - 7.2, -5.6); put(o, 'lantern', x + 16, -3.4); put(o, 'lantern', x + 31, -3.2); }
      if (e.id === 'coast') { put(o, 'lantern', x + 11.5, -6); if (e.sea) { put(o, 'boat', x - 5.5, -9.5, .7); mark(o, 'beacon', x + 25, -25, -.3, 1.15, -1.9); } }
      if (e.id === 'autumn') { o.lakes.push({ x: x - 15, z: T(x) - 25, rx: 21, rz: 11, y: Y(x) - 1.5 }); put(o, 'boat', x - 11, -14.2, 2.6); put(o, 'lantern', x - 2.4, -4.4); }
    } else {
      if (o.top) { flat(o, x, -5, 5); put(o, 'tent', x - 4.4, -7.4, .5); put(o, 'cairn', x + 5.6, -5.2); }
      else {
        o.hut = [x, HUT]; flat(o, x + 3, -5, 5.6, .05); house(o, x, HUT, 0, 1.15, 'hut'); put(o, 'lantern', x + 9.2, -3.6);
        const v = MK[cl(Math.round(10 * x / total), 1, 9)]; if (v) mark(o, v, x + 17.5, -13.5, -.22, 1.15); else if (k % 2) o.lakes.push({ x: x + 21, z: T(x) - 30, rx: 27, rz: 13, y: Y(x) - 1.5 }); else house(o, x + 17, -14, -.3, 1.1);
      }
    }
    if (!o.top) for (let i = 0; i < 10; i++) put(o, 'stake', x + (k ? -12.5 : -4) + i * 2.6, 2.3 + .25 * Math.sin(i * 2.3), i * 1.7, .95 + .1 * Math.sin(i * 4.1));
  }
  const HM = Homes.of(e), lodge = Homes.get(HM[1], true, e.ice), homeAt = x => { const q = Math.sin(x * 12.9898) * 43758.5453, L = HM[0], k = e.home === 'coast' && x > total * .5 ? 'log' : L[(q - Math.floor(q)) * L.length | 0]; return k; };
  for (const k of new Set([...HM[0], ...HM.slice(2), ...Object.values(MK), ...(e.home === 'coast' ? ['mill', 'log'] : [])])) Homes.get(k, false, e.ice);
  const pick = (a, r) => a[Math.min(a.length - 1, r * a.length | 0)];
  const near = x => rail && rail.find(x);
  function poi(i) {
    if (cells.has(i)) return cells.get(i);
    const r = rng(i * 7919 + s), at = r(), x0 = i * 105 + 52.5, p = x0 / total; let o = null;
    let kind = x0 > 45 && x0 < total - 90 ? pick(e.pois(p), r()) : null; const wide = kind === 'field' || kind === 'brook', x = x0 + (at - .5) * (wide ? 9 : 55); if (camps.some(c => Math.abs(c.x - x) < (wide ? 82 : 74))) kind = null; if (wide && e.sea && x < S * .8 + 34) kind = 'cabins'; if (kind === 'brook') { const f = Y(x + 36) >= Y(x - 36) ? 1 : -1; let m = 1e9, gap = 0; for (let a = 40; a >= -40; a -= 4) { const y = Y(x + f * a); m = Math.min(m, y); gap = Math.max(gap, y - m); } if (gap > .9) kind = 'cabins'; }
    if (kind && near(x) && Math.abs(near(x).x - x) < 120 && kind !== 'field' && kind !== 'lanterns') kind = e.crop || e.pois(p).includes('field') ? 'field' : r() < .6 ? 'lanterns' : null;
    if (kind) {
      o = { x, items: [], flats: [], mounds: [], lakes: [], rivers: [], kind };
      if (kind === 'cabins') { const n = e.ice ? 2 + (r() * 3 | 0) : 1 + (r() * 2 | 0); const lone = HM[2] && r() < .3; if (lone) mark(o, HM[2], x + 4 + r() * 8, -15 - r() * 4, (r() - .5) * .5, 1.05); else for (let j = 0; j < n; j++) house(o, x + (j - n / 2) * 15 + r() * 5, -11 - (j % 2) * 12 - r() * 6, (r() - .5) * .7, 1 + r() * .35); put(o, 'lantern', x - 9, -3.3); put(o, 'lantern', x + 7, -3.3); }
      if (kind === 'lanterns') for (let j = -2; j <= 2; j++) put(o, 'lantern', x + j * 12, j % 2 ? 2.6 : -3);
      if (kind === 'lake') { o.lakes.push({ x, z: T(x) - 26 - r() * 5, rx: 20 + r() * 9, rz: 11 + r() * 4, y: Y(x) - 1.6 }); if (r() < .6) house(o, x - 30, -14, .5, 1); }
      if (kind === 'field') { const cut = r() < (e.cut || 0), hl = 27 + r() * 13, back = 13 + r() * 10; o.field = { x, hl, back, cut, ph: r() * 9 }; o.zone = hl; const g = r(), hx = x + (r() - .5) * hl, hd = -back - 6 - r() * 4; if (near(x)); else if (MK[2] === 'mill' ? g < .6 : e.id === 'coast' && g < .22) mark(o, 'mill', hx, hd, (r() - .5) * .5, 1.1); else if (g < .72 && !near(x)) house(o, hx, hd, (r() - .5) * .6, 1.1); if (cut) for (let j = 0; j < 7; j++) { const f = r() < .3; put(o, 'bale', x + (r() * 2 - 1) * hl * .85, f ? 5.4 + r() * 3.6 : -5 - r() * (back - 6), r() * 3.1, .85 + r() * .25); } else if (r() < .65) put(o, 'crow', x + (r() - .5) * hl, -6 - r() * 4, (r() - .5) * .9, 1); }
      if (kind === 'brook') { const hl = 30 + r() * 10; o.brook = { x, hl, s: r() * 99, seed: r() * 1e6 | 0 }; o.zone = hl; if (r() < .45) house(o, x + (r() - .5) * hl, -15 - r() * 4, (r() - .5) * .6, 1); }
      if (kind === 'river') o.rivers.push({ x, y: Y(x) - 1.55, zt: T(x), ph: r() * 6 });
    }
    cells.set(i, o); return o;
  }
  const plot = (f, x, d) => { const w = .9 * noise(x * .35 + f.ph, d * .3), k = Math.abs(x - f.x) + w * 1.6 + .035 * d * d * .3; return k < f.hl && (d > 1.62 + w * .16 && d < 10.6 + w || d < -3.12 + w * .14 && d > -f.back + w * 1.5); };
  const field = (x, m = 0) => { for (const o of around(x)) if (o.field && Math.abs(x - o.field.x) < o.field.hl + m) return o.field; return null; };
  const nearCache = new Map();
  function around(x) {
    const b = Math.floor(x / 12); let a = nearCache.get(b); if (a) return a; a = [];
    for (let i = Math.floor((x - 80) / 105) - 1; i <= Math.floor((x + 80) / 105); i++) { const o = poi(i); if (o && Math.abs(o.x - x) < 80) a.push(o); }
    for (const c of camps) if (Math.abs(c.x - x) < 80) a.push(c);
    if (nearCache.size > 400) nearCache.clear(); nearCache.set(b, a); return a;
  }
  const riverX = (r, z) => r.x + 6 * Math.sin((z - r.zt) * .055 + r.ph) * sm(2, 18, Math.abs(z - r.zt)) + Math.min(0, z - r.zt) * -.12;
  const lakeE = (l, x, z) => Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz) + .13 * noise(x * .07 + 3, z * .07);
  const seaM = (x, d, z) => e.sea ? (1 - sm(S * .42, S * .74, x)) * sm(12 + 4 * noise(x * .04, 2), 21 + 5 * noise(x * .04, 2), -d) : 0;
  function h0(x, z) {
    const d = z - T(x), a = Math.abs(d), p = cl(x / total), y0 = Y(x), back = Math.max(0, -d - 7), open = sm(.955, 1, p);
    let y = y0 + fbm(x * .018, z * .018 + s) * e.roll * sm(5, 28, a) + noise(x * .062 + 9, z * .062) * 1.25 * sm(2.5, 10, a) + noise(x * .31, z * .31) * .13 * sm(.7, 2.4, a);
    const hill = e.hill * Math.max(.05, .46 + .85 * noise(x * .0105 + 40, 3.3)) * sm(6, 92, back) * (1 - open), via = back && near(x); if (via && via.b === undefined) Rail.open(via, h0, T); y += (via ? Rail.shape(via, x, d, back, hill, y0) : hill) - open * (34 * sm(9, 44, back) + 10 * sm(40, 110, back)) - Math.max(0, d - 6) * .2 - .13 * Math.exp(-a * a * 2.2);
    for (const o of around(x)) if (o.brook) { const b = o.brook, k = sm(b.hl + 12, b.hl, Math.abs(x - b.x)) * sm(14, 8.5, -d) * sm(2.2, 4, -d); if (k) y = mix(y, y0 - .12 + .05 * Math.max(0, -d - 5) + noise(x * .12, z * .12) * .22, .9 * k); }
    for (const o of around(x)) if (o.field) { const f = o.field, k = sm(f.hl + 9, f.hl - 1, Math.abs(x - f.x)) * sm(f.back + 9, f.back - 2, -d) * sm(18, 11, d) * sm(1.2, 2.6, a); if (k) y = mix(y, y0 + (d < 0 ? .055 * Math.max(0, -d - 4) : -.05 * Math.max(0, d - 7)) + noise(x * .09, z * .09) * .2, .92 * k); }
    const sea = seaM(x, d, z); if (sea) y = mix(y, -1.2 - back * .06, sea);
    for (const o of around(x)) {
      for (const f of o.flats) { const q = Math.hypot(x - f.x, z - f.z); if (q < f.r * 2.3) y = mix(y, f.y, (1 - sm(f.r, f.r * 2.3, q)) * sm(1.2, 3, a)); }
      for (const m of o.mounds) { const bx = (m.fx - x) * m.nx + (m.fz - z) * m.nz; if (bx > -2) y += m.h * Math.exp(-((x - m.x) ** 2 + (z - m.z) ** 2) / (m.r * m.r)) * sm(-.6, 3.4, bx); }
      for (const l of o.lakes) { const q = lakeE(l, x, z); if (q < 2.2) { const k = sm(3, 7, a); y = mix(y, q < 1.5 ? mix(l.y - 2.4, Math.max(y, l.y + .55), sm(.74, 1.32, q)) : mix(Math.max(y, l.y + .55), y, sm(1.5, 2.2, q)), k); } }
      for (const r of o.rivers) { const q = Math.abs(x - riverX(r, z)); if (q < 11) y = mix(r.y - .9 + Math.max(0, -d) * .045 - Math.max(0, d) * .1, y, sm(1.7, mix(6.2, 9, sm(1.4, 6, a)), q)); }
    }
    return via && via.b ? Rail.cut(via, x, d, y) : y;
  }
  const spring = b => {
    if (b.pts) return b; const r = rng(b.seed), f = Y(b.x + b.hl) >= Y(b.x - b.hl) ? 1 : -1, H = b.hl, C = [[H + 17, -50], [H + 13, -32], [H + 6, -15], [H - 5, -6.9]], along = 2 * H - 14, m = Math.round(along / 9); for (let i = 1; i < m; i++) C.push([H - 5 - along * i / m, -5.7 + (i % 2 ? .75 : -.75) * (.5 + r() * .7)]);
    C.push([9 - H, -5.5], [2.5 - H, -4.9], [-H, -3.1], [-H, 0], [-H, 2.6], [-H - 1.6, 6.5], [-H - 1, 12], [-H - 4, 20], [-H - 3, 34]);
    const line = new THREE.CatmullRomCurve3(C.map(([a, d]) => { const x = b.x + f * a; return new Vector3(x, d, T(x) + d); }), false, 'centripetal'), n = Math.ceil(line.getLength() / .55), pts = line.getSpacedPoints(n), L = new Float64Array(n + 1), cap = new Float64Array(n + 1), cut = b.x - f * H; let hit = 0; for (let i = 0; i <= n; i++) if (Math.abs(pts[i].z - T(pts[i].x)) < .5) { hit = i; break; }
    let y = 1e9; for (let i = 0; i <= n; i++) { const p = pts[i], q = pts[Math.min(n, i + 1)], o = pts[Math.max(0, i - 1)], l = Math.hypot(q.x - o.x, q.z - o.z) || 1; p.tx = (q.x - o.x) / l; p.tz = (q.z - o.z) / l; let g = 1e9; for (let k = -2.2; k < 2.3; k += 1.1) g = Math.min(g, h0(p.x - p.tz * k, p.z + p.tx * k)); cap[i] = g - .26; }
    let top = 0; while (top < n && pts[top].z - T(pts[top].x) < -8.2) top++; for (let i = top; i >= 0; i--) if (i < top) cap[i] = Math.max(cap[i], cap[i + 1] + .012);
    for (let i = 0; i <= n; i++) { y = Math.min(y - .003, cap[i], i <= hit + 6 ? Y(cut) - 1.06 + Math.max(0, hit - 5 - i) * .06 + Math.max(0, hit - 5 - i) ** 2 * .02 : 1e9); L[i] = y; }
    for (let k = 0; k < 6; k++) { let a = L[0]; for (let i = 1; i < n; i++) { const c = L[i]; L[i] = (a + 2 * c + L[i + 1]) / 4; a = c; } }
    const grid = new Map(), foam = new Float32Array(n + 1), stones = []; pts.forEach((p, i) => { p.y = L[i]; p.w = .78 + .3 * noise(i * .07 + b.s, 4) + .25 * sm(12, 40, Math.abs(p.z - T(p.x))); const X = Math.floor(p.x / 3), Z = Math.floor(p.z / 3); for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) { const k = (X + a) * 8192 + Z + c; grid.has(k) ? grid.get(k).push(i) : grid.set(k, [i]); } });
    for (let i = 3; i < n - 3; i++) { const p = pts[i], d = p.z - T(p.x), slope = (L[i - 1] - L[i + 1]) / 1.1; foam[i] = Math.max(foam[i], sm(.1, .45, slope)); if (Math.abs(d) < 3.6) continue; if (r() < .13 + slope * .5) { const v = (r() - .5) * 1.1 * p.w, s = .13 + .2 * r(); stones.push([p.x - p.tz * v, p.z + p.tx * v, L[i] - .1 * s, s, r() * 6.3, r() < .5 ? 0 : 1, 1]); for (let j = 0; j < 4; j++) foam[Math.min(n, i + j)] = Math.max(foam[Math.min(n, i + j)], .75 - .2 * j); } for (const k of [-1, 1]) if (r() < .62) { const v = k * (p.w + .2 + r() * r() * .9); stones.push([p.x - p.tz * v, p.z + p.tx * v, null, .1 + .3 * r() * r(), r() * 6.3, r() < .5 ? 0 : 1, 0]); } }
    return Object.assign(b, { f, cut, n, L, grid, foam, stones, pts });
  };
  const BQ = { q: 9, y: 0, w: 1, i: 0 }, wade = (b, x, z) => {
    BQ.q = 9; if (Math.abs(x - b.x) > b.hl + 24) return BQ; spring(b); const a = b.grid.get(Math.floor(x / 3) * 8192 + Math.floor(z / 3)); if (!a) return BQ; let m = 81, j = 0; for (const i of a) { const p = b.pts[i], q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < m) { m = q; j = i; } }
    const p = b.pts[j], t = cl(((x - p.x) * p.tx + (z - p.z) * p.tz) / .55, -1, 1), o = b.pts[cl(j + Math.sign(t), 0, b.n)], k = Math.abs(t); BQ.q = Math.abs((z - p.z) * p.tx - (x - p.x) * p.tz); if (j === 0 || j === b.n) BQ.q = Math.sqrt(m); BQ.y = mix(p.y, o.y, k); BQ.w = mix(p.w, o.w, k); BQ.i = j; return BQ;
  };
  const h = (x, z) => {
    let y = h0(x, z); for (const o of around(x)) if (o.brook) { const c = wade(o.brook, x, z); if (c.q > 5) continue; const d = z - T(x), g = d < 0 ? sm(2.75, 3.5, -d) : sm(2, 2.7, d), dep = y - c.y; if (g) y = mix(y, mix(c.y - .34, Math.max(y, c.y + .16), sm(c.w * .55, c.w + .5 + Math.max(.25, dep) * 1.15, c.q)), g * sm(5, 4, c.q)); }
    return y;
  };
  const brook = (x, m = 0) => { for (const o of around(x)) if (o.brook && Math.abs(x - o.brook.x) < o.brook.hl + 7 + m) return o.brook; return null; };
  const blocked = (x, z, m = 1.5) => { const d = z - T(x); if (seaM(x, d, z) > .25) return true; for (const o of around(x)) { if (o.field && plot(o.field, x, d)) return true; if (o.brook) { const c = wade(o.brook, x, z); if (c.q < c.w + .28 + .32 * m) return true; } for (const f of o.flats) if (Math.hypot(x - f.x, z - f.z) < f.r * m) return true; for (const n of o.mounds) if (Math.hypot(x - n.x, z - n.z) < n.r * 1.05) return true; for (const l of o.lakes) if (lakeE(l, x, z) < 1.12) return true; for (const r of o.rivers) if (Math.abs(x - riverX(r, z)) < 4) return true; } return false; };

  const river = x => { let d = 1e9; for (const o of around(x)) for (const v of o.rivers) d = Math.min(d, Math.abs(v.x - x)); return d; };
  const porch = (x, z) => { for (const c of camps) if (c.hut && Math.abs(x - c.x) < 2.2) { const d = z - T(c.x) - HUT; return d < 2.6 && d > -.6 ? .17 * sm(2.42, 2.02, d) : 0; } return 0; };
  const walk = (x, z) => river(x) < 6.75 && Math.abs(z - T(x)) < 1.3 ? Y(x) - .04 : h(x, z) + porch(x, z);
  const free = (x, z, r) => {
    for (let i = 0; i < 9; i++) { const a = i * .7854, m = i < 8 ? r * 1.09 : 0; if (blocked(x + Math.cos(a) * m, z + Math.sin(a) * m, 1.1)) return false; }
    for (let k = Math.floor((x - r - 3) / CW); k <= Math.floor((x + r + 3) / CW); k++) { const c = chunks.get(k); if (c) for (const o of c.ob) if (Math.hypot(x - o[0], z - o[1]) < r + o[2]) return false; }
    return true;
  };
  const over = (x, z) => {
    let m = -99; for (let k = Math.floor((x - 9) / CW); k <= Math.floor((x + 9) / CW); k++) { const c = chunks.get(k); if (c) for (const o of c.tall) { const q = Math.hypot((x - o[0]) * .8, z - o[1]) - o[2]; if (q < 3.4) m = Math.max(m, o[3] + .7 - 14 * sm(.5, 3.4, q)); } } return m;
  };
  const lane = x => -1.9 * sm(8, 22, river(x));

  const D = []; for (let d = 32; d > -118;) { D.push(d); const a = Math.abs(d); d -= a < 1.8 ? .3 : a < 9 ? .45 : a < 14 ? .75 : .75 + (a - 14) * .055; }
  const NX = CW, NZ = D.length, Dz = [D[0] + 1.6, ...D, D[NZ - 1] - 6], ROW = new Uint8Array(620); for (let q = 0, j = 0; q < 620; q++) { while (j < NZ && Dz[j + 1] > Dz[0] - q * .25) j++; ROW[q] = j; }
  const C1 = e.base.map(c => new Color(c)), sand = new Color('#dcc39a'), wetSand = new Color('#a98e6c'), straw = new Color('#c9b060'), dune = new Color('#a3a65c');
  const beach = (x, z) => { if (!e.sea || x > S * .56) return 0; const d = z - T(x), n = noise(x * .031 + 11, d * .11); return (1 - sm(S * .34, S * .5, x + n * 30)) * sm(5.4 + n * 1.6, 3 + n, d) * mix(1, sm(-.35, .2, n), sm(4, 6.5, -d) * (1 - sm(9, 13, -d))); }, damp = (x, z) => .4 + .6 * sm(-.25, .3, noise(x * .043 + 4, (z - T(x)) * .15 + 2));
  const kinds = Object.keys(e.grow).map(k => { const [w, a, b, c, d, leaf, flower = ['#ffffff']] = e.grow[k]; return { k, at: p => w * sm(a, b, p) * (1 - sm(c, d, p)), leaf: leaf.map(q => new Color(q)), flower: flower.map(q => new Color(q)), likes: LIKES[k] }; }), herbs = e.meadow.map(m => [m[0], new Color(m[1]), m[2], m[3]]), stalk = new Color(e.stalk);
  const crop = (e.crop || ['#d9a441', '#c98f35']).map(c => new Color(c)), silt = new Color(e.rock).lerp(new Color('#6b5842'), .55).multiplyScalar(.62), dirt = new Color(e.base[0]).lerp(new Color('#8a6a3c'), .6);
  const soil = (x, z, y, c) => {
    const g = fbm(x * .05, z * .05 + 8) * .5 + .5; c.copy(C1[0]).lerp(C1[1], sm(.35, .75, g)).lerp(C1[2], sm(.6, .95, noise(x * .021, z * .03 + 20) * .5 + .5));
    if (e.sea) { c.lerp(sand, 1 - sm(1.7, 2.9, y + g * .6)); const b = beach(x, z); if (b) c.lerp(sand, b * .94).lerp(wetSand, b * .8 * damp(x, z)); c.lerp(wetSand, 1 - sm(.1, .7, y)); } const f = field(x, 3); if (f && plot(f, x, z - T(x))) c.lerp(dirt, .75).lerp(crop[0], f.cut ? .4 : .22); for (const o of around(x)) if (o.brook) { const w = wade(o.brook, x, z); if (w.q < 2.4) c.lerp(silt, .85 * (1 - sm(w.w * .8, w.w + .9, w.q)) * sm(2.4, 3.2, Math.abs(z - T(x)))); } return g;
  };
  const wear = x => 1 - sm(total - 170, total - 90, x);
  function inst(G, g, m, list, cast = true) {
    if (!list.length) return; const im = new THREE.InstancedMesh(g, m, list.length);
    list.forEach((o, i) => { im.setMatrixAt(i, _m.compose(_v.set(o.x, o.y, o.z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(o.s, o.s * (o.sy || 1), o.s))); if (o.c) im.setColorAt(i, _c.set(o.c).multiplyScalar(o.k || 1)); });
    im.castShadow = cast; im.receiveShadow = true; im.computeBoundingSphere(); G.add(im);
  }
  function* chunk(ci, c) {
    const x0 = ci * CW, G = c.G, own = c.own, ob = c.ob, r = rng(ci * 131 + s), q = rng(ci * 977 + s * 3 + 1); G.position.x = x0;
    const W = NX + 3, NJ = NZ + 2, Hh = new Float32Array(W * NJ), tx = Array.from({ length: W }, (_, i) => T(x0 + (i - 1) * CW / NX)), st = CW / NX;
    for (let i = 0; i < W; i++) { for (let j = 0; j < NJ; j++) Hh[i * NJ + j] = h(x0 + (i - 1) * st, tx[i] + Dz[j]); if (i % 4 === 3) yield; }
    let gX = 0, gZ = 0;
    const at = (x, z) => {
      const u0 = cl((x - x0) / st + 1, 0, W - 1.001), i = u0 | 0, u = u0 - i, d = z - mix(tx[i], tx[i + 1], u), j = ROW[cl((Dz[0] - d) * 4 | 0, 0, 619)], j1 = d < Dz[j + 1] && j < NZ ? j + 1 : j, w = Dz[j1] - Dz[j1 + 1], v = cl((Dz[j1] - d) / w), a = i * NJ + j1, A = Hh[a], B = Hh[a + 1], C = Hh[a + NJ], E = Hh[a + NJ + 1], du = u > v ? C - A : E - B, dv = u > v ? E - C : B - A;
      gZ = cl(-dv / w, -1.2, 1.2); gX = cl(du / st - (tx[i + 1] - tx[i]) / st * gZ, -1.2, 1.2); return A + u * du + v * dv;
    };
    const trees = [], pn = [[], [], [], [], [], []], lf = [[], [], [], [], [], []], lo = d => d < -30 ? 3 : 0, rk = [[], []], pMid = cl((x0 + CW / 2) / total);
    for (let i = 0; i < 280; i++) {
      if (i % 50 === 49) yield;
      const x = x0 + r() * CW, front = r() < (e.ice ? .2 : .1), d = front ? 11 + r() * 17 : -7 - Math.pow(r(), 1.5) * 105, z = T(x) + d, q = r(), kind = r(), sz = r(), ry = r() * 6.3, p = cl(x / total);
      const bareTop = 1 - sm(.965, .985, p), clump = noise(x * .035 + 5, z * .035) * .5 + .5, pines = e.pines(p) * bareTop + 1e-6, leafy = e.leafy(p) * bareTop; if (q > (pines + leafy) * (.35 + 1.3 * clump) || blocked(x, z)) continue;
      const v = d < 0 && near(x); if (v && Math.abs(x - v.x) < 84 && ry < (d < -34 ? 5.7 : 5.2) - 3.4 * sm(48, 84, Math.abs(x - v.x))) continue; const y = h(x, z), o = { x: x - x0, z, y: y - .12, ry, k: .8 + r() * .4 }; if (e.sea && y < 1.6) continue;
      let sc = .62 + sz * .62; if (front) sc = Math.min(sc, .34 + (d - 11) * .012);
      const pine = kind < pines / (pines + leafy); if (pine) { o.s = sc * (1 - .3 * sm(.5, .85, p) * (e.ice ? 0 : 1)); o.sy = .9 + r() * .4; o.c = pick(e.tree, r()); } else { o.s = sc * 1.02; o.c = pick(e.leaf, clump * .6 + r() * .4); }
      const to = (pine ? pn : lf)[(r() * 3 | 0) + lo(d)]; if (front && camps.some(k => k.k && Math.abs(k.x + 2.6 - x) < 7 && d < 18)) continue;
      to.push(o); trees.push([x, z, 1.9 * o.s, d]); ob.push([x, z, (pine ? .8 : .3) * o.s]); if (d > 4 || d > -16) c.tall.push([x, z, 1.9 * o.s, y + 7.4 * o.s * (o.sy || 1)]);
    }
    for (let i = 0; i < 26; i++) {
      const x = x0 + r() * CW; let d = (r() < .3 ? 5 + r() * 12 : -3.2 - r() * 26), z = T(x) + d; if (blocked(x, z, 1.25) || r() > (e.sea ? .5 + .5 * cl(x0 / total) : .5)) continue; const sc = .18 + Math.pow(r(), 3) * (d < -8 ? 1.7 : .55); if (d < 0) { d = Math.min(d, -3.05 - sc * 1.15); z = T(x) + d; }
      rk[i & 1].push({ x: x - x0, y: h(x, z) - .1 * sc, z, ry: r() * 6, s: sc, c: e.rock, k: 1 + r() * .5 }); trees.push([x, z, sc * 1.1, d]); ob.push([x, z, sc * 1.15]);
    }
    yield; pn.forEach((a, i) => inst(G, (i < 3 ? A.pine : A.pineLo)[i % 3], A.m.tree, a, i < 3)); lf.forEach((a, i) => inst(G, (i < 3 ? A.leafy : A.leafyLo)[i % 3], A.m.leaf, a, i < 3)); rk.forEach((a, i) => inst(G, A.rock[i], A.m.prop, a)); yield;
    for (const o of around(x0 + CW / 2)) for (const i of o.items) if (i.k !== 'cabin' && i.k !== 'hut') ob.push([i.x, i.z, { tent: 2.2, boat: 1.9, cairn: 1.3, stake: .16, bale: .8, crow: .25 }[i.k] * i.sc || .3]);

    const cells = [0, 1, 2].map(() => [[], []]), camp = (x, d, m) => d > -9.5 - m && d < -1.5 && camps.some(k => (k.k || start) && Math.abs(k.x + 1.5 - x) < 7.2 + m);
    const sow = (k, x, z, sc, tight = .8) => {
      const d = z - T(x), g = pick(A.grow[k.k][d < -17 || d > 12 ? 1 : 0], q()), R = g.R * .75; if (x < x0 || x >= x0 + CW) return; if (d > 0 && d < 9.5) sc = Math.min(sc, .86 / g.H); const Rs = R * sc;
      if (d > lane(x) - 1.1 - Rs && d < 1.05 + Rs || camp(x, d, Rs) || k.k !== 'reed' && blocked(x, z, 1.12)) return; for (const o of ob) { const a = x - o[0], b = z - o[1], m = Rs * tight + o[2]; if (a * a + b * b < m * m) return; }
      const y = at(x, z); if (e.sea && (y < 1.9 && k.k !== 'reed' || beach(x, z) > .15 + .85 * q())) return; const v = .84 + .3 * q(), small = SMALL.has(k.k) ? 1 : 0;
      cells[(x - x0) / 16 | 0][small].push([g, x - x0, y - .03 - .03 * sc, z, q() * 6.28, sc, .9 + .25 * q(), pick(k.leaf, q()).clone().multiplyScalar(v), pick(k.flower, q()), cl(gX, -.6, .6), cl(gZ, -.6, .6)]);
      if (g.H * sc > .3) { ob.push([x, z, Rs]); if (!small) trees.push([x, z, Rs * 1.1, d]); }
    };
    const choose = (site, p) => { let w = 0; for (const k of kinds) w += k.at(p) * k.likes[site]; w *= q(); for (const k of kinds) if ((w -= k.at(p) * k.likes[site]) < 0) return k; };
    const group = (x, d, site, n, big = 1) => { const p = cl(x / total), k = choose(site, p); if (!k) return; const z = T(x) + d; sow(k, x, z, big * (.85 + .35 * q())); for (let i = 1; i < n; i++) { const [a, b] = turn(q() * 6.28), R = .5 + .85 * Math.sqrt(q() * n / 3); sow(q() < .5 ? k : choose(site, p), x + a * R * 1.3, z + b * R, big * (.5 + .45 * q()), .5); } };
    let nT = trees.length; for (let i = 0; i < nT; i++) {
      const [x, z, R, d] = trees[i], stone = i >= nT - rk[0].length - rk[1].length; if (d < -46 || (stone ? R < .3 : q() > .62)) continue;
      const a = stone ? q() * 6.28 : 1.57 + (q() - .5) * 3.4, m = stone ? R + .25 : R * .62 + .5 * q(); group(x + Math.cos(a) * m, d + Math.sin(a) * m, stone ? 1 : 0, 1 + q() * 3 | 0, stone ? .75 : .95); if (i % 12 === 0) yield;
    }
    for (const f of [-1, 1]) for (let x = x0; x < x0 + CW; x += 2) if (noise(x * .055 + 17 * f, f * 5 + s) > .1) group(x + q() * 2, f > 0 ? 1.7 + q() * 6 : -3.7 - q() * 3.6, 3, 1 + q() * 3.6 | 0, .9);
    yield; for (let i = 0; i < 15; i++) { const x = x0 + q() * CW; group(x, q() < .2 ? 10 + q() * 9 : -8 - Math.pow(q(), 1.4) * 38, 4, 2 + q() * 4 | 0, 1.1); }
    yield; for (const o of around(x0 + CW / 2)) {
      const reed = kinds.find(k => k.k === 'reed'), bank = (x, z, level) => { const y = at(x, z) - level, d = z - T(x); if (x < x0 || x >= x0 + CW || Math.abs(d + .8) < 3.4 || y < -.4 || y > .9) return; if (y < .16) { if (noise(x * .16, z * .16 + 60) > -.15) sow(reed, x, z, .7 + .45 * q(), .3); } else if (q() < .5) group(x, d, 2, 1 + q() * 3 | 0, .85); };
      for (const l of o.lakes) for (let a = 0; a < 6.28; a += .055) { const m = .92 + .3 * q(), k = m / (lakeE(l, l.x + Math.cos(a) * l.rx, l.z + Math.sin(a) * l.rz) || 1); bank(l.x + Math.cos(a) * l.rx * k, l.z + Math.sin(a) * l.rz * k, l.y); if (a % .5 < .055) yield; }
      if (o.brook) { const b = spring(o.brook); for (let i = 0; i < b.n; i++) { const p = b.pts[i]; if (p.x < x0 - 3 || p.x > x0 + CW + 3) continue; if (i % 40 === 39) yield; for (const f of [-1, 1]) { const v = f * (p.w + .35 + q() * 1.5), x = p.x - p.tz * v, z = p.z + p.tx * v, d = z - T(x), y = at(x, z) - p.y; if (x < x0 || x >= x0 + CW || Math.abs(d + .8) < 3 || y < -.1 || y > 1.4) continue; if (y < .22 && reed && noise(i * .06 + 5 * f, b.s) > .12) sow(reed, x, z, .42 + .3 * q(), .3); else if (q() < .42) group(x, d, 2, 1 + q() * 2 | 0, .7); } } }
      for (const v of o.rivers) for (let d = -46; d < 13; d += .55) { const z = v.zt + d; for (const f of [-1, 1]) bank(riverX(v, z) + f * (2.2 + q() * 3.4), z, v.y - .1 + Math.max(0, -d) * .045 - Math.max(0, d) * .1); }
    }
    yield; for (let i = 0; herbs.length && i < 330 * Math.sqrt(Q.grass); i++) {
      if (i % 60 === 59) yield; const x = x0 + q() * CW, a = 1.1 + Math.pow(q(), 1.4) * 14, d = q() < .5 ? a : -2 - a, z = T(x) + d, p = cl(x / total); if (noise(x * .1 + 40, z * .15) < .06 && q() > .13) continue;
      const m = herbs[(noise(x * .04, z * .05 + 9) * .5 + .5) * herbs.length * 2.999 % herbs.length | 0]; if (p < m[2] || p > m[3] || camp(x, d, 0) || blocked(x, z, 1.1)) continue; const y = at(x, z); if (e.sea && (y < 2.1 || beach(x, z) > .3)) continue;
      cells[Math.min(2, (x - x0) / 16 | 0)][1].push([pick(A.grow[m[0]][0], q()), x - x0, y - .02, z, q() * 6.28, .8 + .5 * q(), 1, stalk, m[1], gX, gZ]);
    }
    if (e.litter) for (let i = 0; i < nT * 4 + 90; i++) {
      if (i % 60 === 59) yield; const t = i < nT * 4 && trees[i >> 2]; if (t && (t[3] < -30 || t[2] < .7)) continue; const x = t ? t[0] + (q() + q() - 1) * 3.2 : x0 + q() * CW, z = t ? t[1] + (q() + q() - 1) * 3.2 : T(x) + (q() + q() - 1) * 8; if (x < x0 || x >= x0 + CW || blocked(x, z, .9) || river(x) < 6) continue;
      cells[Math.min(2, (x - x0) / 16 | 0)][1].push([pick(A.grow.litter[0], q()), x - x0, at(x, z) + .005, z, q() * 6.28, .8 + .5 * q(), 1, WHITE, WHITE, gX, gZ]);
    }
    const F = field(x0 + CW / 2, CW), crops = {}; if (F) {
      const put1 = (kind, x, d, s, sy, k) => { const z = T(x) + d; if (x < x0 || x >= x0 + CW || !plot(F, x, d)) return; const y = at(x, z); if (e.sea && y < 1.8) return; for (const o of ob) if (o[2] > .3 && Math.hypot(x - o[0], z - o[1]) < o[2]) return; const n = noise(x * .13 + F.ph, z * .16), a = (q() - .5) * .9, c = Math.cos(a) * s, w = Math.sin(a) * s, l = s * sy, L = crops[kind] ||= { kind, m: [], c: [] }; _c.copy(crop[0]).lerp(crop[1], cl(.5 + n * .8 + (q() - .5) * .35)).multiplyScalar(k * (.94 + .16 * q())); L.m.push(c, c * gX - w * gZ, -w, 0, -gX * .5 * l, l, -gZ * .5 * l, 0, w, w * gX + c * gZ, c, 0, x - x0, y - .02, z, 1); L.c.push(_c.r, _c.g, _c.b); };
      const tight = 1 / Math.sqrt(cl(Q.grass, .5, 1.5)), rows = (d0, d1, st, kind, s, k = 1) => { let i = 0; for (let d = d0; d > d1; d -= st) for (let x = x0; x < x0 + CW; x += st) if (i++, 1) put1(kind, x + (q() - .5) * st * .7, d + (q() - .5) * st * .7, s * (.94 + .12 * q()), .9 + .16 * q() + .1 * noise(x * .2, d * .25), k); };
      if (F.cut) { rows(10.8, 1.4, .62 * tight, 'stubble', 1); rows(-3, -F.back - 1, .72 * tight, 'stubble', 1.1); } else { rows(10.8, 5.6, .66 * tight, 'wheatLo', 1.04); yield; rows(5.6, 1.4, .5 * tight, 'wheat', 1); yield; rows(-2.9, -7.2, .5 * tight, 'wheat', 1); yield; rows(-7.2, -F.back - 1, .72 * tight, 'wheatLo', 1.12); }
      yield; if (e.poppy) for (let i = 0; i < 70; i++) { const x = x0 + q() * CW, front = q() < .5, d = front ? 1.5 + Math.pow(q(), 2) * 6 : -3 - Math.pow(q(), 2) * 8, z = T(x) + d; if (Math.abs(x - F.x) > F.hl || noise(x * .2 + 7, z * .3) < -.05) continue; const [k, c] = pick(e.poppy, q()); cells[Math.min(2, (x - x0) / 16 | 0)][1].push([pick(A.grow[k][0], q()), x - x0, at(x, z) - .02, z, q() * 6.28, F.cut ? 1 : 1.75 + .5 * q(), 1, stalk, new Color(c), gX, gZ]); }
    }
    for (const cell of cells) for (const i of [0, 1]) if (cell[i].length) { yield; const g = merge(cell[i]); g.computeBoundingSphere(); own.push(g); const m = new THREE.Mesh(g, A.m.plant); m.castShadow = !i; G.add(m); }

    const n = (NX + 1) * NZ, occl = new Float32Array(n).fill(1);
    yield; for (const [x, z, rad] of trees) { const ic = Math.round((x - x0) / st); for (let i = Math.max(0, ic - 3); i <= Math.min(NX, ic + 3); i++) for (let j = 0; j < NZ; j++) { const dz = tx[i + 1] + D[j] - z; if (Math.abs(dz) < rad * 1.6) { const q = Math.hypot(x0 + i * st - x, dz) / (rad * 1.5); if (q < 1) occl[i * NZ + j] *= mix(.56, 1, q * q); } } }

    const sets = {}, col = new Color(), stone = ob.filter(o => o[2] > .3);
    const lay = (kind, cell, x, z, s, sy, k = 1) => {
      const p = cl(x / total), y = at(x, z), b = e.sea ? beach(x, z) : 0; if (e.sea && y < 1.8 || b > .05 && q() < b * (.86 + .13 * sm(.2, -.35, noise(x * .21, z * .3)))) return; const g = soil(x, z, y, col); if (b) col.lerp(dune, .8 * b); col.lerp(q() < .5 ? C1[2] : straw, .3 * q() * q() + .16 * sm(.1, .7, noise(x * .16 + 3, z * .2))).multiplyScalar((1.02 + g * .3) * k * occl[cl(Math.round((x - x0) / st), 0, NX) * NZ + cl(ROW[cl((Dz[0] - z + T(x)) * 4 | 0, 0, 619)], 0, NZ - 1)]);
      const a = (q() < .5 ? 0 : 3.1416) + (q() - .5) * 1.3, c = Math.cos(a) * s, d = Math.sin(a) * s, l = s * sy / Math.hypot(gX * .7, 1, gZ * .7), L = sets[kind + cell] ||= { kind, m: [], c: [] };
      L.m.push(c, c * gX - d * gZ, -d, 0, -gX * .7 * l, l, -gZ * .7 * l, 0, d, d * gX + c * gZ, c, 0, x - x0, y - .015, z, 1); L.c.push(col.r, col.g, col.b);
    };
    for (const k in crops) { yield; const { kind, m, c: tint } = crops[k], im = new THREE.InstancedMesh(A.patch[kind], A.m.plant, 0); im.count = tint.length / 3; im.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(m), 16); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(tint), 3); im.computeBoundingSphere(); G.add(im); }
    if (e.tuft(pMid) > 0) {
      const step = .56 / Math.sqrt(Q.grass); let row = 0;
      for (let d0 = 19; d0 > -19; d0 -= step) { if (row++ % 4 === 3) yield; for (let x1 = 0; x1 < CW; x1 += step) {
        const x = x0 + x1 + q() * step, d = d0 - q() * step, a = d > 0 ? d : -d - 1.9, thin = d > 0 ? sm(8, 19, d) : sm(7, 17.5, a), p = cl(x / total), z = T(x) + d; if (q() < thin || d < 1 && d > lane(x) - 1.05) continue;
        const g = noise(x * .12, z * .12) * .5 + .5; if (q() > e.tuft(p) * (.5 + g) || blocked(x, z, 1.04) || stone.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] * .8)) continue;
        const edge = sm(d > 0 ? .7 : .3, 2.6, a), hi = noise(x * .07 + 9, z * .09 + 30) + .5 * noise(x * .3, z * .3), size = (.75 + .5 * q()) * (1 - .35 * thin);
        if (edge < .3 + .3 * q()) lay('lawn', x1 / 16 | 0, x, z, .8, 1 + edge); else lay(hi + q() * .5 > .52 && edge > .7 ? 'tall' : 'meadow', Math.min(2, x1 / 16 | 0), x, z, .85 + .25 * q(), size * (.6 + .4 * edge) * (.85 + .4 * sm(-.5, .6, hi)));
      } }
      for (let x = x0; x < x0 + CW; x += .3 / Math.sqrt(Q.grass)) {
        const l = lane(x), p = cl(x / total); if (l > -1.75 || q() > e.tuft(p) * .85 || camp(x, l, 0)) continue; const mid = q() < .6, d = mid ? l + (q() - .5) * .4 : -1 + (q() - .5) * .1; if (!blocked(x, T(x) + d, 1.04)) lay('lawn', Math.min(2, (x - x0) / 16 | 0), x, T(x) + d, mid ? .42 : .3, 1.1 + .7 * q(), .95);
      }
      yield; const far = 1.3 / Math.sqrt(Q.grass); row = 0;
      for (let d0 = -9; d0 > -62; d0 -= far) { if (row++ % 6 === 5) yield; for (let x1 = 0; x1 < CW; x1 += far) {
        const x = x0 + x1 + q() * far, d = d0 - q() * far, z = T(x) + d, t = sm(9, 17, -d) * (1 - sm(22, 62, -d)); if (q() > t * e.tuft(cl(x / total)) * (.7 + .5 * noise(x * .09, z * .09)) || blocked(x, z, 1.04)) continue; lay('far', '', x, z, .9 + .4 * q(), (.8 + .5 * q()) * (.55 + .45 * t));
      } }
      for (const k in sets) { yield; const { kind, m, c: tint } = sets[k], im = new THREE.InstancedMesh(A.patch[kind], A.m.plant, 0); im.count = tint.length / 3; im.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(m), 16); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(tint), 3); im.computeBoundingSphere(); G.add(im); }
    }
    yield;

    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), aD = new Float32Array(n), aS = new Float32Array(n), aL = new Float32Array(n * 2), I = [];
    for (let i = 0; i <= NX; i++) {
      const x = x0 + i * st, p = cl(x / total), ln = lane(x), wr = wear(x); if (i % 6 === 5) yield;
      for (let j = 0; j < NZ; j++) {
        const k = i * NZ + j, z = tx[i + 1] + D[j], a = (i + 1) * NJ + j + 1, y = Hh[a];
        P[k * 3] = i * st; P[k * 3 + 1] = y; P[k * 3 + 2] = z; aD[k] = D[j]; aL[k * 2] = D[j] - ln; aL[k * 2 + 1] = wr;
        const ax = 2 * st, ay = Hh[a + NJ] - Hh[a - NJ], az = tx[i + 2] - tx[i], by = Hh[a + 1] - Hh[a - 1], bz = Dz[j + 2] - Dz[j];
        _v.set(-(ay * bz - az * by), ax * bz, -ax * by); if (_v.y < 0) _v.negate(); _v.normalize(); N[k * 3] = _v.x; N[k * 3 + 1] = _v.y; N[k * 3 + 2] = _v.z;
        soil(x, z, y, col); col.multiplyScalar(occl[k]); C[k * 3] = col.r; C[k * 3 + 1] = col.g; C[k * 3 + 2] = col.b;
        aS[k] = cl(e.snowBase(p) * 1.15 + (e.sea ? sm(.5, .8, p) * .4 * sm(10, 60, -D[j]) : 0)); if (e.sea && !aS[k]) aS[k] = -beach(x, z) * damp(x, z);
        if (i && j) I.push(k - NZ - 1, k - 1, k, k - NZ - 1, k, k - NZ);
      }
    }
    for (let k = 0; k < n; k++) if (aS[k] > .5) aS[k] *= mix(.8, 1, occl[k]);
    const tg = new THREE.BufferGeometry(), set = (k, a, q) => tg.setAttribute(k, new THREE.BufferAttribute(a, q)); set('position', P, 3); set('normal', N, 3); set('color', C, 3); set('aD', aD, 1); set('aSn', aS, 1); set('aLn', aL, 2); tg.setIndex(I); tg.computeBoundingSphere(); own.push(tg);
    const tm = new THREE.Mesh(tg, A.m.ground); tm.receiveShadow = true; G.add(tm); yield;
    const m = A.m, surf = (P, dp, I) => { const g = geo(P, null, null, I); g.setAttribute('aDp', new THREE.Float32BufferAttribute(dp, 1)); g.computeBoundingSphere(); own.push(g); const w = new THREE.Mesh(g, m.water); w.renderOrder = 1; G.add(w); };
    if (e.sea && x0 < S * .78) {
      const zs = []; D.forEach((d, j) => d < -6 && zs.push(j)); const P2 = [], dp = [], I2 = [], K = zs.length + 3;
      for (let i = 0; i <= NX; i += 2) for (let q = 0; q < K; q++) { const j = zs[q], ex = q >= zs.length, z = tx[i + 1] + (ex ? [-150, -260, -640][q - zs.length] : D[j]); P2.push(i * st, 0, z); dp.push(ex ? 9 : -Hh[(i + 1) * NJ + j + 1]); const a = i / 2 * K + q; if (i && q) I2.push(a - K - 1, a - 1, a, a - K - 1, a, a - K); }
      surf(P2, dp, I2);
    }
    if (e.wet !== 0 && e.snowBase(pMid) < .5) {
      const P2 = [], PD = [], I2 = [], N2 = []; for (let i = 0; i < 26 * (e.wet || 1); i++) {
        const x = x0 + .8 + q() * (CW - 1.6), k = q(), d = k < .5 ? (q() - .5) * .8 : k < .88 ? lane(x) + (q() < .5 ? -.5 : .5) + (q() - .5) * .12 : (q() < .5 ? 1.5 + q() * 2.4 : -3.1 - q() * 1.4), rut = k >= .5 && k < .88, big = q(), rx = (rut ? .5 : .32) + big * (rut ? .85 : .6), rz = rut ? .13 + .1 * q() : rx * (.42 + .3 * q()), rank = q(), sd = q() * 50, z = T(x) + d;
        if (river(x) < 8 || camps.some(c => Math.abs(c.x + 1.5 - x) < 8 && d < 0) || e.sea && h(x, z) < 1.9) continue; if (k >= .88 && blocked(x, z, 1.1)) continue; if (Math.abs(at(x + .6, z + T(x + .6) - T(x)) - at(x - .6, z + T(x - .6) - T(x))) > .16) continue;
        const a0 = P2.length / 3, nu = 8, nv = 5, R = 1.32; for (let u = 0; u <= nu; u++) for (let v = 0; v <= nv; v++) { const a = (u / nu * 2 - 1) * R, b = (v / nv * 2 - 1) * R, px = cl(x + a * rx, x0, x0 + CW), pz = T(px) + d + b * rz; P2.push(px - x0, at(px, pz) + .012, pz); PD.push((px - x) / rx, b, rank, sd); if (u && v) { const c = a0 + u * (nv + 1) + v; I2.push(c - nv - 2, c - nv - 1, c, c - nv - 2, c, c - 1); } } c.pools.push([x, d, rx, rz, rank]);
      }
      if (I2.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g.setAttribute('aPd', new THREE.Float32BufferAttribute(PD, 4)); g.setIndex(I2); g.computeBoundingSphere(); own.push(g); const w = new THREE.Mesh(g, puddleMat); w.renderOrder = 1; w.onBeforeRender = () => { }; c.wetMesh = w; w.visible = U.uPud.value > .02; G.add(w); } yield;
    }
    const it = { homes: {}, cabin: [], lantern: [], tent: [], hut: [], stake: [], bale: [], crow: [] };
    for (const o of around(x0 + CW / 2)) {
      for (const q of o.items) if (q.x >= x0 && q.x < x0 + CW) {
        const y = h(q.x, q.z), w = { x: q.x - x0, y: y - .1, z: q.z, ry: q.ry, s: q.sc }, sn = Math.sin(q.ry), cs = Math.cos(q.ry), loc = (a, b, c1) => [q.x + (a * cs + c1 * sn) * q.sc, y + b * q.sc, q.z + (-a * sn + c1 * cs) * q.sc];
        if (it[q.k]) it[q.k].push(w);
        if (q.k === 'cabin') { const l = loc(0, .95, 2.3), v = q.v || homeAt(q.x), H = Homes.get(v, false, e.ice); if (H.sails) { const m0 = new THREE.Mesh(H.sails, A.m.prop); m0.position.set(...loc(...H.hub)); m0.position.x -= x0; m0.rotation.y = q.ry; m0.rotation.order = 'YXZ'; m0.scale.setScalar(q.sc); m0.castShadow = true; G.add(m0); c.spin.push(m0); } if (H.beam) { const m0 = new THREE.Mesh(H.beam, Homes.beamMat); m0.position.set(...loc(...H.hub)); m0.position.x -= x0; m0.renderOrder = 3; m0.frustumCulled = false; G.add(m0); c.turn.push(m0); } (it.homes[v] ||= []).push(w); if (H.chimney && (H.ember || v === 'dome')) { c.smokes.push(loc(...H.chimney)); c.lights.push([...l, v === 'dome' ? 5.5 : 4.2]); } else c.lights.push([...l, 2.2]); }
        if (q.k === 'lantern') c.lights.push([q.x, y + 2.7, q.z + .1, 3.4]);
        if (q.k === 'stake') { w.i = o.items.filter(v => v.k === 'stake').indexOf(q); c.lights.push([q.x, y + .72 * q.sc, q.z + .1, 1.05, w.i]); }
        if (q.k === 'hut') { c.lights.push([...loc(.8, 1.95, .9), 3], [...loc(-1.1, 1.3, 1.5), 1.6]); c.smokes.push(loc(...lodge.chimney)); const d = new THREE.Mesh(lodge.door, A.m.prop); d.position.set(w.x - .56 * q.sc, w.y, w.z - .02); d.scale.setScalar(q.sc); d.castShadow = d.receiveShadow = true; G.add(d); o.door = d; }
        if (q.k === 'tent') c.lights.push([...loc(.2, .7, 2.2), 1.3]);
        if (q.k === 'cairn') { inst(G, A.cairn, m.prop, [w]); const f = new THREE.Mesh(A.flag, flagMat); f.position.set(w.x + .75, y + 2.95, w.z - .2); G.add(f); }
        if (q.k === 'boat') { if (!A.boat) { const g = new THREE.SphereGeometry(1, 26, 10, 0, 6.2832, Math.PI / 2, Math.PI / 2); g.scale(1.7, .62, .66); A.boat = build([[g, '#a8553a'], [rbox(.3, .07, 1.2), '#d8b98a', [.4, -.12, 0]], [rbox(.3, .07, 1.1), '#d8b98a', [-.6, -.12, 0]], [tor(1, .04), '#e8d8b8', [0, 0, 0], [Math.PI / 2, 0, 0], [1.72, .68, 1]]]); } const b = new THREE.Mesh(A.boat, A.boatM || (A.boatM = mat('', { side: THREE.DoubleSide }))); b.position.set(w.x, y + .5, w.z); b.rotation.set(.12, q.ry, .1); b.castShadow = true; G.add(b); }
      }
      for (const l of o.lakes) if (l.x >= x0 && l.x < x0 + CW) {
        const P2 = [], dp = [], I2 = [], nx = 52, nz = 30; for (let i = 0; i <= nx; i++) { if (i % 9 === 8) yield; for (let j = 0; j <= nz; j++) { const x = l.x + (i / nx * 2 - 1) * l.rx * 1.45, z = l.z + (j / nz * 2 - 1) * l.rz * 1.45; P2.push(x - x0, l.y, z); dp.push(Math.min(l.y - h(x, z), 9 * (1.42 - lakeE(l, x, z)))); if (i && j) { const a = i * (nz + 1) + j; I2.push(a - nz - 2, a - 1, a, a - nz - 2, a, a - nz - 1); } } }
        surf(P2, dp, I2);
      }
      if (o.brook) {
        yield; const b = spring(o.brook), P2 = [], dp = [], fl = [], tg = [], I2 = [], nw = 6; let row = -1; for (let i = 0; i <= b.n; i++) {
          const p = b.pts[i], prev = b.pts[i - 1]; if (p.x < x0 && !(prev && prev.x >= x0) && !(i < b.n && b.pts[i + 1].x >= x0) || p.x >= x0 + CW && !(prev && prev.x < x0 + CW) && !(i < b.n && b.pts[i + 1].x < x0 + CW)) { row = -1; continue; } if (i % 50 === 49) yield; const sl = cl((b.L[Math.max(0, i - 1)] - b.L[Math.min(b.n, i + 1)]) / 1.1, 0, 1);
          for (let j = 0; j <= nw; j++) { const v = (j / nw - .5) * 2 * (p.w + .75), x = p.x - p.tz * v, z = p.z + p.tx * v, d = z - T(x), under = d > -3.3 && d < 2.45; P2.push(x - x0, p.y, z); dp.push(under ? .3 : p.y - h(x, z)); fl.push(i * .55, v, sl, b.foam[i]); tg.push(p.tx, p.tz); }
          const mid = prev ? (p.x + prev.x) / 2 : 0; if (row >= 0 && mid >= x0 && mid < x0 + CW) for (let j = 1; j <= nw; j++) { const a = (row + 1) * (nw + 1) + j; I2.push(a - nw - 2, a, a - 1, a - nw - 2, a - nw - 1, a); } row = P2.length / 3 / (nw + 1) - 1;
        }
        if (I2.length) { const g = geo(P2, null, null, I2); g.setAttribute('aDp', new THREE.Float32BufferAttribute(dp, 1)); g.setAttribute('aFl', new THREE.Float32BufferAttribute(fl, 4)); g.setAttribute('aTg', new THREE.Float32BufferAttribute(tg, 2)); g.computeBoundingSphere(); own.push(g); const w = new THREE.Mesh(g, brookMat); w.renderOrder = 1; G.add(w); }
        const st2 = [[], []]; for (const [x, z, y, s, ry, k, wet] of b.stones) if (x >= x0 && x < x0 + CW) st2[k].push({ x: x - x0, y: y === null ? h(x, z) - .25 * s : y, z, ry, s, sy: wet ? .8 : 1, c: e.rock, k: wet ? .62 : .8 + (ry % 1) * .5 }); st2.forEach((a, i) => inst(G, A.rock[i], m.prop, a));
        if (b.cut >= x0 && b.cut < x0 + CW) { const w = [2.62, -3.32].map(d => ({ x: b.cut - x0, y: Y(b.cut), z: T(b.cut) + d, ry: (d < 0 ? Math.PI : 0) - Math.atan(T(b.cut + .5) - T(b.cut - .5)), s: 1 })); inst(G, A.arch, m.prop, w); }
      }
      for (const v of o.rivers) if (v.x >= x0 && v.x < x0 + CW) {
        yield; const P2 = [], dp = [], I2 = [], nz = 70, nw = 8; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nw; i++) { const z = v.zt + 30 - j * 1.75, d = z - v.zt, x = riverX(v, z) + (i / nw - .5) * 7.5, y = v.y - .1 + Math.max(0, -d) * .045 - Math.max(0, d) * .1; P2.push(x - x0, y, z); dp.push((y - h(x, z)) * .7); if (i && j) { const a = j * (nw + 1) + i; I2.push(a - nw - 2, a, a - 1, a - nw - 2, a - nw - 1, a); } }
        surf(P2, dp, I2);
        const pk = [], rl = []; for (let i = -13; i <= 13; i++) { const x = v.x + i * .5; pk.push({ x: x - x0, y: Y(x) - .1, z: T(x), s: 1, ry: (i * 37 % 7 - 3) * .012, c: '#9a6b48', k: .8 + (i * 53 % 9 + 9) % 9 * .05 }); if (i % 4 === 0) for (const q of [-1.15, 1.15]) rl.push({ x: x - x0, y: Y(x), z: T(x) + q, s: 1 }); }
        inst(G, A.plankW || (A.plankW = build([[A.plank, '#ffffff'], [rbox(.5, .09, .09), '#c9a27c', [0, .98, 1.15]], [rbox(.5, .09, .09), '#c9a27c', [0, .98, -1.15]]])), m.prop, pk); inst(G, A.rail, m.prop, rl);
      }
    }
    const pf = e.ice ? 1 : 0; inst(G, A.lantern[pf].body, m.prop, it.lantern); inst(G, A.lantern[pf].glass, m.glass, it.lantern, false); for (const k in it.homes) { yield; const H = Homes.get(k, false, e.ice); inst(G, H.body, m.prop, it.homes[k]); inst(G, H.glass, m.glass, it.homes[k], false); if (H.ember) inst(G, H.ember, m.glass, it.homes[k], false); } inst(G, A.tent.body, m.prop, it.tent); inst(G, A.bale, m.prop, it.bale); inst(G, A.crow, m.prop, it.crow); inst(G, A.tent.glass, m.glass, it.tent, false);
    inst(G, lodge.body, m.prop, it.hut); inst(G, lodge.glass, m.glass, it.hut, false); if (lodge.ember) inst(G, lodge.ember, m.glass, it.hut, false);
    if (it.stake.length) { inst(G, A.stake.body, m.prop, it.stake); const g = A.stake.glass.clone(); g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(it.stake.map(q => q.i)), 1)); own.push(g); inst(G, g, stakeMat, it.stake, false); }
  }
  const drop = c => { c.gen = null; c.G.removeFromParent(); c.own.forEach(g => g.dispose()); c.G.traverse(o => o.isInstancedMesh && o.dispose()); };
  const grow = (c, until) => { while (c.gen) if (c.gen.next().done) { c.gen = null; group.add(c.G); } else if (performance.now() > until) return; };
  const peaks = new THREE.Group(); {
    const nx = 330, nz = 60, BR = 330, P = [], C = [], I = [], sn = new Color('#dcebf3'), rc = new Color(e.rock), gr = new Color(e.base[1]), c = new Color(), yy = (x, z) => { const m = Math.exp(-Math.pow((x - 78) / 62, 2)) * 60 + Math.exp(-Math.pow((x + 95) / 52, 2)) * 37 + Math.exp(-Math.pow((x - 215) / 60, 2)) * 34 + Math.exp(-Math.pow((x + 235) / 70, 2)) * 28 + Math.exp(-Math.pow((x - 380) / 80, 2)) * 40 + Math.exp(-Math.pow((x + 400) / 90, 2)) * 36 + 7; const f = 1 - Math.abs(z) / 70; return m * f * (.38 + .95 * ridge(x * .0135 + s, z * .02 + s)) - 8; };
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      const x = (i / nx - .5) * 1180, z = (j / nz - .5) * 138, y = yy(x, z), sl = Math.abs(yy(x + 2, z) - y) + Math.abs(yy(x, z + 2) - y) * .6, rr = BR - z; P.push(Math.sin(x / BR) * rr, y, BR - Math.cos(x / BR) * rr);
      c.copy(gr).lerp(rc, sm(6, 22, y)).lerp(sn, (e.ice ? 1 : sm(20, 40, y + 9 * noise(x * .05, z * .05))) * (1 - .8 * sm(2.2, 4.4, sl))); C.push(c.r, c.g, c.b); if (i && j) { const a = i * (nz + 1) + j; I.push(a - nz - 2, a - 1, a, a - nz - 2, a, a - nz - 1); }
    }
    const g = geo(P, null, C, I); if (g.attributes.normal.getY(900) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); }
    const me = new THREE.Mesh(g, A.m.far); peaks.add(me); peaks.geo = g; group.add(peaks); { const sk = new THREE.RingGeometry(90, 330, 48, 1, 0, Math.PI).rotateX(-Math.PI / 2), n = sk.attributes.position.count, q = new Color(e.base[1]); sk.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [q.r, q.g, q.b]).flat(), 3)); const m = new THREE.Mesh(sk, A.m.far); m.position.set(0, -13, BR); peaks.add(m); peaks.skirt = sk; m.visible = !e.sea; }
  }
  const ocean = e.sea ? new THREE.Mesh(new THREE.PlaneGeometry(2600, 900).rotateX(-Math.PI / 2), waterMat) : null; if (ocean) { ocean.geometry.setAttribute('aDp', new THREE.Float32BufferAttribute([9, 9, 9, 9], 1)); ocean.frustumCulled = false; group.add(ocean); }
  const clouds = new THREE.Mesh(new THREE.PlaneGeometry(760, 420, 150, 90).rotateX(-Math.PI / 2), cloudMat); clouds.frustumCulled = false; clouds.renderOrder = 2; clouds.visible = false; group.add(clouds);
  U.uPath.value.set(e.path); U.uRock.value.set(e.rock); U.uShal.value.set(e.water[0]); U.uDeep.value.set(e.water[1]); U.uIce.value = e.ice;
  rail = Rail.Line({ e, T, h, soil, inst, group, total, snow: (x, d) => cl(e.snowBase(cl(x / total)) * 1.15 + (e.sea ? sm(.5, .8, cl(x / total)) * .4 * sm(10, 60, -d) : 0)) }, Rail.sites(total, start, camps, e.sea ? S * .8 + 130 : 250, s, Y));
  const api = {
    rail, e, L, R, S, start, total, group, T, Y, h, walk, lane, river, free, camps, chunks, around, blocked, over, field, plot, brook, spring,
    crops: () => crop, update(hx, cam, yaw = 0) {
      const at = d => Math.floor((hx + d) / CW), a0 = at(-88), a = at(-88 - 64 * sm(.05, -.75, yaw)), b = at(125), far = at(170 + 70 * sm(.15, .8, yaw)), p = cl(hx / total), dt = cl(U.uT.value - clock, 0, 1); clock = U.uT.value;
      for (const [k, c] of chunks) if (k < at(-150) - 1 || k > at(240) + 1) { drop(c); chunks.delete(k); }
      for (let k = a; k <= far; k++) if (!chunks.has(k)) { const c = { G: new THREE.Group(), own: [], ob: [], tall: [], pools: [], lights: [], smokes: [], spin: [], turn: [] }; c.gen = chunk(k, c); chunks.set(k, c); }
      const until = performance.now() + 2; for (let k = a; k <= far; k++) grow(chunks.get(k), k <= b && k >= a0 ? Infinity : until);
      const wet = U.uPud.value > .02; for (const c of chunks.values()) { if (c.wetMesh) c.wetMesh.visible = wet; for (const m of c.spin) m.rotation.z = -U.uGust.value * .13; for (const m of c.turn) { m.visible = Homes.beamMat.opacity > .01; m.rotation.y = U.uT.value * .42; } } Homes.beamMat.opacity = .55 * sm(.2, .8, U.uNight.value) + .1 * U.uRain.value;
      rail.update(dt, hx, cam, until); U.uGust.value += dt * (2.4 + 4.5 * U.uWind.value);
      const f = U.uGl.value[0], q = U.uBare.value, here = Math.hypot(f.x - q.x, f.z - q.y) < .4; q.z = cl(q.z + (here ? .4 : -1) * dt); if (!here && !q.z) q.set(f.x, f.z, 0, 0);
      if (ocean) ocean.position.set(cam.x, -.4, T(hx) - 474);
      peaks.position.set(cam.x + 6 - p * 26, Y(hx) - 4, cam.z - mix(330, 235, p)); peaks.scale.set(1, mix(.95, 1.3, p), 1); clouds.visible = p > .93; clouds.position.set(cam.x, Y(total) - 11, cam.z - 235); cloudMat.uniforms.uA.value = sm(.93, .985, p); U.uBase.value = e.snowBase(p); U.uGround.value = Y(hx);
    },
    level(x) { let y = null, d = 52; for (const o of around(x)) for (const l of o.lakes) { const q = Math.max(0, Math.abs(l.x - x) - l.rx); if (q < d) { d = q; y = l.y; } } if (y === null) for (const o of around(x)) for (const v of o.rivers) { const q = Math.abs(v.x - x); if (q < d && q < 26) { d = q; y = v.y - .1; } } if (ocean && x < S * .8 + 30 && d > 12) y = -.4; return y === null && U.uPud.value > .1 ? Y(x + 2) + .01 : y; },
    ring(x, z0) { const list = []; for (const o of around(x)) for (const l of o.lakes) if (Math.abs(l.x - x - 4) < l.rx + 16) list.push(l); if (!list.length) return null; const l = list[Math.random() * list.length | 0], a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * .85; return [l.x + Math.cos(a) * r * l.rx, l.z + Math.sin(a) * r * l.rz]; },
    get above() { return clouds.visible ? cloudMat.uniforms.uA.value : 0; },
    pool(x, z) { const c = chunks.get(Math.floor(x / CW)), d = z - T(x), w = U.uPud.value; if (!c || w < .15) return 0; for (const p of c.pools) { const lv = sm(p[4] * .55, p[4] * .55 + .45, w) * .86; if (Math.hypot((x - p[0]) / p[2], (d - p[1]) / p[3]) < lv) return lv; } return 0; },
    murmur(x) { let m = 0; for (const o of around(x)) if (o.brook) m = Math.max(m, 1 - sm(-4, 24, Math.abs(x - o.x) - o.brook.hl)); return m; },
    near(kind, x) { let d = 1e9; for (const o of around(x)) if (o[kind].length) for (const q of o[kind]) d = Math.min(d, Math.max(0, Math.abs(q.x - x) - (q.rx || 0))); return d; },
    lights() { const a = []; for (const c of chunks.values()) a.push(...c.lights); return a; }, smokes() { const a = []; for (const c of chunks.values()) a.push(...c.smokes); return a; },
    dispose() { rail.dispose(); for (const c of chunks.values()) drop(c); chunks.clear(); peaks.geo.dispose(); peaks.skirt.dispose(); clouds.geometry.dispose(); ocean?.geometry.dispose(); group.removeFromParent(); },
  };
  return api;
}
