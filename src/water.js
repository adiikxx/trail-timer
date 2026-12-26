'use strict';
const Water = (() => {
  const N = 768, STEP = 1 / 60, MAX = 8, queue = [], at = { x: 0, z: 0, fresh: true, acc: 0, n: 0, awake: 0, size: 40 };
  let R3, rt = null, plane = null, mat = null, quad, sc, cam0;
  const u = { tW: uni(null), uGo: uni(new Vector2()), uDrop: uni(Array.from({ length: MAX }, () => new Vector4())), uSeed: uni(0), uRate: uni(0), uAt: uni(new Vector2()), uSize: uni(40), uDamp: uni(.9885), uTip: uni(150) };
  function init(r) {
    R3 = r; sc = new THREE.Scene(); cam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    mat = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 vUv;uniform sampler2D tW;uniform vec2 uGo,uAt;uniform vec4 uDrop[${MAX}];uniform float uSeed,uRate,uSize,uDamp,uTip;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec2 p=vUv+uGo,e=vec2(1./${N}.,0.);vec2 c=textureLod(tW,p,0.).rg;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)c=vec2(0.);
float a=(textureLod(tW,p+e,0.).r+textureLod(tW,p-e,0.).r+textureLod(tW,p+e.yx,0.).r+textureLod(tW,p-e.yx,0.).r)*.2+(textureLod(tW,p+e.xx,0.).r+textureLod(tW,p-e.xx,0.).r+textureLod(tW,p+vec2(e.x,-e.x),0.).r+textureLod(tW,p-vec2(e.x,-e.x),0.).r)*.05;
float v=(c.g+(a-c.r)*.42)*uDamp,y=(c.r+v)*.9985;vec2 w=vUv*uSize,q=w+uAt,g=floor(q/.7),f=q/.7-g;
if(uRate>0.&&h(vec3(g,uSeed))<uRate){vec2 o=.25+.5*vec2(h(vec3(g,uSeed+3.)),h(vec3(g,uSeed+7.)))-f;float s=.4+.6*h(vec3(g,uSeed+11.));v-=.042*s*exp(-dot(o,o)*uTip);}
for(int i=0;i<${MAX};i++){vec4 d=uDrop[i];if(d.w==0.)continue;vec2 o=(w-d.xy)/d.z;float r=dot(o,o);if(r<9.)v-=d.w*(1.-r)*exp(-r);}
vec2 b=smoothstep(vec2(0.),vec2(.03),vUv)*smoothstep(vec2(1.),vec2(.97),vUv);float k=mix(.9,1.,b.x*b.y);gl_FragColor=vec4(y*k,v*k,0.,1.);}` });
    quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; sc.add(quad); watch();
  }
  function drop(x, z, r = .1, k = .02) { if (!Q.rip) return; at.awake = 7; if (queue.length < 40) queue.push([x, z, r, k]); }
  function ripples(dt, hx, hz, rain, near) {
    U.uRip.value.w = 0; if (!Q.rip) { if (rt) { rt.forEach(t => t.dispose()); rt = null; } return; }
    at.awake = rain > .02 && near ? 7 : Math.max(0, at.awake - dt); if (!at.awake) { at.fresh = true; queue.length = 0; return; }
    if (!rt) { rt = [0, 1].map(() => new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, depthBuffer: false })); at.fresh = true; }
    const wet = rain > .05 || U.uPud.value > .12, SIZE = wet ? 16 : 40; if (SIZE !== at.size) { at.size = SIZE; at.fresh = true; } u.uSize.value = SIZE; u.uDamp.value = wet ? .984 : .9885; u.uTip.value = wet ? 900 : 150; const px = SIZE / N, x = Math.round((hx + (wet ? 2 : 4)) / px) * px, z = Math.round((hz - (wet ? 1 : 9)) / px) * px, old = R3.getRenderTarget(), auto = R3.shadowMap.autoUpdate; if (at.fresh || Math.abs(x - at.x) + Math.abs(z - at.z) > SIZE * .6) { at.fresh = false; at.x = x; at.z = z; for (const t of rt) { R3.setRenderTarget(t); R3.setClearColor(0, 1); R3.clear(); } }
    at.acc = Math.min(at.acc + dt, STEP * 4); let n = Math.floor(at.acc / STEP); at.acc -= n * STEP; R3.shadowMap.autoUpdate = false;
    while (n-- > 0) {
      u.uGo.value.set((x - at.x) / SIZE, (z - at.z) / SIZE); at.x = x; at.z = z; u.uAt.value.set(x - SIZE / 2, z - SIZE / 2); u.uSeed.value = at.n = (at.n + 1) % 4093; u.uRate.value = rain * .016;
      for (let i = 0; i < MAX; i++) { const q = queue.shift(), d = u.uDrop.value[i]; q ? d.set(q[0] - x + SIZE / 2, q[1] - z + SIZE / 2, q[2], q[3]) : d.set(0, 0, 1, 0); }
      u.tW.value = rt[0].texture; R3.setRenderTarget(rt[1]); R3.render(sc, cam0); rt.reverse();
    }
    R3.setRenderTarget(old); R3.shadowMap.autoUpdate = auto; U.tRip.value = rt[0].texture; U.uRip.value.set(at.x, at.z, 1 / SIZE, Math.min(1, at.awake * .5));
  }
  const eye = new THREE.PerspectiveCamera(), view = new Vector3(), aim = new Vector3(), up = new Vector3(), rot = new Matrix4(), flat = new THREE.Plane(), clip = new Vector4(), corner = new Vector4(), UP = new Vector3(0, 1, 0), bias = new Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  let level = null, seen = 0, open = null, age = 0; const asked = [], spare = [];
  function watch() {
    const gl = R3.getContext(), kind = gl.ANY_SAMPLES_PASSED_CONSERVATIVE, end = () => { if (open) { gl.endQuery(kind); asked.push(open); open = null; } };
    waterMat.onBeforeRender = (r, s, c, g, o) => { if (!Q.pla || open || asked.length > 11) return; gl.beginQuery(kind, open = spare.pop() || gl.createQuery()); o.onAfterRender = end; };
  }
  function inView(dt) {
    const gl = R3.getContext(); age += dt; while (asked.length && gl.getQueryParameter(asked[0], gl.QUERY_RESULT_AVAILABLE)) { const q = asked.shift(); if (gl.getQueryParameter(q, gl.QUERY_RESULT)) age = 0; spare.push(q); } return age < 4;
  }
  function mirror(scene, cam, y, dt, w, h) {
    if (Q.pla && !inView(dt)) y = null;
    if (y !== null && level !== null && Math.abs(y - level) > .02 || y === null) { seen = Math.max(0, seen - dt * 2.5); if (!seen) level = y; } else { level = y; seen = Math.min(1, seen + dt * 4); }
    U.uPla.value.set(level || 0, Q.pla ? seen : 0); if (!Q.pla) { plane?.dispose(); plane = null; return; } if (level === null || !seen || cam.position.y < level + .1) return U.uPla.value.set(0, 0);
    w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); if (!plane || plane.width !== w || plane.height !== h) { plane?.dispose(); plane = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }); }
    cam.matrixWorld.decompose(view, _q, _s); rot.extractRotation(cam.matrixWorld); aim.set(0, 0, -1).applyMatrix4(rot).add(view); view.y = 2 * level - view.y; aim.y = 2 * level - aim.y; up.set(0, 1, 0).applyMatrix4(rot); up.y = -up.y;
    eye.position.copy(view); eye.up.copy(up); eye.lookAt(aim); eye.near = cam.near; eye.far = cam.far; eye.updateMatrixWorld(); eye.projectionMatrix.copy(cam.projectionMatrix); U.uPlaM.value.multiplyMatrices(bias, eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    flat.setFromNormalAndCoplanarPoint(UP, aim.set(0, level - .02, 0)).applyMatrix4(eye.matrixWorldInverse); clip.set(flat.normal.x, flat.normal.y, flat.normal.z, flat.constant); const P = eye.projectionMatrix, e = P.elements; corner.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(corner)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w; eye.projectionMatrixInverse.copy(P).invert();
    const hide = [waterMat, brookMat, puddleMat, plantMat], keep = [U.uPom.value, U.uPen.value, U.uMir.value, R3.shadowMap.autoUpdate]; hide.forEach(m => { m.visible = false; }); U.uPom.value = U.uPen.value = U.uMir.value = 0; R3.shadowMap.autoUpdate = false;
    R3.setRenderTarget(plane); R3.render(scene, eye); hide.forEach(m => { m.visible = true; }); [U.uPom.value, U.uPen.value, U.uMir.value, R3.shadowMap.autoUpdate] = keep; U.tPla.value = plane.texture;
  }
  return { get seen() { return seen; }, init, drop, ripples, mirror, reset() { at.fresh = true; level = null; seen = 0; } };
})();
