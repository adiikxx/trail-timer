'use strict';
const studio = (() => {
  const R3 = new THREE.WebGLRenderer({ canvas: document.getElementById('view'), antialias: false }); R3.toneMapping = THREE.NoToneMapping; R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap; R3.info.autoReset = false; Post.init(R3);
  const scene = new THREE.Scene(), fx = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33, innerWidth / innerHeight, NEAR, FAR), hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), box = new THREE.Group(), tgt = new Vector3(0, .9, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -5; scene.add(hemi, sun, sun.target, box, sky); assets(); PU.uFade.value = 0;
  const ROW = { dawn: 0, day: 1, sunset: 2, dusk: 3, night: 4 }, LD = [[.82, .34, -.22], [-.55, .74, .22], [.86, .36, -.08], [-.45, .6, .05], [.5, .6, -.35]]; let ground, slope = 0, t = 0, onstep = null, E = ENVS[0];
  const heightAt = (x, z) => slope * x;
  function floor(snow) {
    if (ground) { scene.remove(ground); ground.geometry.dispose(); } const g = new THREE.PlaneGeometry(60, 60, 60, 120).rotateX(-Math.PI / 2), p = g.attributes.position, n = p.count, C = new Float32Array(n * 3), D = new Float32Array(n), S = new Float32Array(n).fill(snow); _c.set(E.base[0]);
    for (let i = 0; i < n; i++) { D[i] = p.getZ(i); p.setY(i, heightAt(p.getX(i), p.getZ(i))); C.set([_c.r, _c.g, _c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aD', new THREE.BufferAttribute(D, 1)); g.setAttribute('aSn', new THREE.BufferAttribute(S, 1)); g.computeVertexNormals(); ground = new THREE.Mesh(g, A.m.ground); ground.receiveShadow = true; scene.add(ground);
  }
  function env(id = 'coast', time = 'day', sl = 0) {
    E = ENVS.find(e => e.id === id); slope = sl; const i = ROW[time], p = E.pal[i], nt = i === 4 ? 1 : i === 3 ? .45 : 0; U.uHor.value.set(p[0]); U.uMid.value.set(p[1]); U.uZen.value.set(p[2]); sun.color.set(p[3]); sun.intensity = p[4]; U.uSunC.value.set(p[3]).multiplyScalar(p[4] * .3 * (1 - .75 * nt)); hemi.color.set(p[5]); hemi.groundColor.set(p[6]); hemi.intensity = p[7]; U.uAmb.value.set(p[5]).multiplyScalar(p[7] * .5); U.uFog.value = p[8]; U.uLit.value = p[9]; U.uNight.value = nt; PU.uExp.value = mix(1.04, 1.32, nt); PU.uTint.value.set(E.deep);
    U.uSun.value.set(...LD[i]).normalize(); sun.position.copy(U.uSun.value).multiplyScalar(90); U.uPath.value.set(E.path); U.uRock.value.set(E.rock); U.uBase.value = E.ice; U.uHx.value = -99; U.uWind.value = .45; floor(E.ice ? 1.15 : 0);
  }
  function view(from, to = [0, .9, 0], fov = 33, blur = 1) { cam.fov = fov; cam.position.set(...from); tgt.set(...to); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); PU.uFoc.value = cam.position.distanceTo(tgt); PU.uAp.value = .015 * blur; PU.uMx.value = .0155 * blur; sky.position.copy(cam.position); }
  const VIEWS = { front: [[0, 1.3, 4.6]], back: [[0, 1.3, -4.6]], left: [[4.6, 1.3, 0]], right: [[-4.6, 1.3, 0]], quarter: [[2.9, 1.7, 3.4]], face: [[.35, 1.68, 1.25], [0, 1.6, 0]], camp: [[2.6, 4.3, 16.5], [1.7, 1.1, -10]], game: [[-3.6, 10.2, 27.5], [4.4, 2.9, -9]] };
  const fit = () => { cam.aspect = innerWidth / innerHeight; Post.resize(innerWidth, innerHeight, devicePixelRatio, cam); view(...(VIEWS.quarter)); };
  function step(dt) { t += dt; U.uT.value = t; if (onstep) onstep(dt, t); }
  function run(sec, hz = 60) { for (let i = 0; i < Math.round(sec * hz); i++) step(1 / hz); }
  function draw() { sun.target.position.set(tgt.x, 0, tgt.z); sun.position.copy(U.uSun.value).multiplyScalar(90).add(sun.target.position); R3.info.reset(); Post.draw(scene, fx, cam); }
  let sheetC; const clear = () => { onstep = null; while (box.children.length) box.remove(box.children[0]); };
  function sheet(cells, cols = 3) {
    const src = R3.domElement, rows = Math.ceil(cells.length / cols), k = devicePixelRatio, cw = innerWidth / cols, ch = innerHeight / rows; sheetC = sheetC || document.body.appendChild(document.createElement('canvas')); sheetC.width = innerWidth * k; sheetC.height = innerHeight * k; const g = sheetC.getContext('2d'); g.scale(k, k);
    cam.aspect = cw / ch; Post.resize(cw, ch, Math.max(k, 1.5), cam);
    cells.forEach((c, i) => { if (c.go) c.go(); const v = typeof c.v === 'string' ? VIEWS[c.v] : c.v || VIEWS.quarter; view(...v); draw(); const x = i % cols * cw, y = (i / cols | 0) * ch; g.drawImage(src, x + 1, y + 1, cw - 2, ch - 2); g.font = '13px sans-serif'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 3; g.fillText(c.t || '', x + 8, y + 18); g.shadowBlur = 0; }); fit(); return 'sheet of ' + cells.length;
  }
  fit(); env('coast', 'day');
  return { R3, scene, cam, sun, box, VIEWS, env, view, run, step, draw, sheet, clear, ground: heightAt, get t() { return t; }, add: o => (box.add(o.root || o), o), set onstep(f) { onstep = f; }, get info() { return { calls: R3.info.render.calls, tris: R3.info.render.triangles, geometries: R3.info.memory.geometries, textures: R3.info.memory.textures, programs: R3.info.programs.length }; } };
})();
