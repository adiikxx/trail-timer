'use strict';
const Tracks = (() => {
  const W = 40.96, H = 20.48, BACK = 23, FRONT = 17, MOST = 900, BOOT = 0, PAW = 1, HOOF = 2, SIZE = [[.075, .175], [.062, .066], [.085, .085]];
  const queue = []; let rt = null, mesh = null, scene, cam, a0, a1, at = NaN, head = 0, wipe = true, luck = rng(77);
  function make(R3) {
    const n = Q.tier !== 'low' ? [3072, 1536] : [2048, 1024]; rt = new THREE.WebGLRenderTarget(n[0], n[1], { format: THREE.RGFormat, type: THREE.UnsignedByteType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); rt.scissorTest = true; U.uTk.value = rt.texture; U.uTw.value.w = W / n[0];
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); a0 = new THREE.InstancedBufferAttribute(new Float32Array(1024 * 4), 4); a1 = new THREE.InstancedBufferAttribute(new Float32Array(1024 * 4), 4); g.setAttribute('a0', a0); g.setAttribute('a1', a1);
    mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: `attribute vec4 a0,a1;varying vec2 q;varying vec2 k;void main(){vec2 r=a1.xy;q=position.xy*r;r*=1.16;k=vec2(a0.w,a1.z);float s=sin(a0.z),c=cos(a0.z);vec2 p=a0.xy+vec2(c,-s)*position.x*r.x+vec2(s,c)*position.y*r.y;gl_Position=vec4(p/vec2(${W},${H})*2.-1.,0.,1.);}`,
      fragmentShader: `varying vec2 q;varying vec2 k;float el(vec2 p,vec2 c,vec2 r){vec2 e=(p-c)/r;return (length(e)-1.)*min(r.x,r.y);}
void main(){vec2 p=q;float d,a=1.;
if(k.x<.5){p.x-=k.y*.007*smoothstep(-.05,.1,p.y);d=min(min(el(p,vec2(0.,.062),vec2(.05,.082)),el(p,vec2(0.,-.098),vec2(.037,.048))),el(p,vec2(.004*k.y,-.028),vec2(.03,.075)));a=.93+.07*sin(p.y*150.)*smoothstep(0.,-.012,d);}
else if(k.x<1.5){d=el(p,vec2(0.,-.013),vec2(.025,.019));d=min(d,min(el(vec2(abs(p.x),p.y),vec2(.0125,.024),vec2(.0095,.0135)),el(vec2(abs(p.x),p.y),vec2(.029,.008),vec2(.0088,.012))));}
else{d=el(p,vec2(0.),vec2(.055,.06));float f=el(p,vec2(0.,-.045),vec2(.013,.05));d=max(d,-f);}
float in1=smoothstep(.006,-.009,d),rim=exp(-pow(abs(d-.012)/.011,2.));gl_FragColor=vec4(in1*a,rim*(1.-in1)*.8,0.,1.);}` })); mesh.frustumCulled = false; scene = new THREE.Scene(); scene.add(mesh); cam = new THREE.Camera();
  }
  const frac = v => v - Math.floor(v), add = (kind, side, x, z, yaw) => { if (queue.length > MOST) queue.splice(0, 200); queue.push([kind, side, x, z, yaw]); };
  function band(R3, a, b) { const n = rt.width, p = Math.floor(frac(a / W) * n), w = Math.min(n, Math.ceil((b - a) / W * n) + 1), first = Math.min(w, n - p); for (const [x, l] of [[p, first], [0, w - first]]) if (l > 0) { rt.scissor.set(x, 0, l, rt.height); R3.setRenderTarget(rt); R3.clear(true, false, false); } rt.scissor.set(0, 0, n, rt.height); }
  return {
    BOOT, PAW, HOOF, add(kind, side, x, z, yaw) { add(kind, side, x, z, yaw); if (Q.rip && Scene.world.pool(x, z)) Water.drop(x, z, kind === PAW ? .07 : .1, kind === PAW ? .018 : .028); },
    reset(x, w, dog) {
      queue.length = 0; wipe = true; luck = rng(Math.round(x * 7) + 5); const T = w.T, yaw = q => Math.PI / 2 - Math.atan((T(q + .3) - T(q - .3)) / .6);
      for (let q = Math.floor((x - BACK) / STRIDE) * STRIDE, i = 0; q < x - .4; q += STRIDE / 2, i++) { const s = i % 2 ? 1 : -1, a = yaw(q); add(BOOT, s, q + (luck() - .5) * .05, T(q) - s * .085 + (luck() - .5) * .02, a + s * .1); }
      if (dog) for (let q = x - BACK; q < x - .5; q += .72) for (const [o, s] of [[0, 1], [.36, -1], [.1, 1], [.46, -1]]) add(PAW, s, q + o + (luck() - .5) * .04, T(q + o) + .62 - s * .062, yaw(q) + (luck() - .5) * .2);
    },
    flush(R3, x, snow) {
      const w = U.uTw.value, hi = x + FRONT; if (rt && at === x && !queue.length && !wipe) return; if (!rt) { make(R3); wipe = true; } const old = R3.getRenderTarget(), auto = R3.autoClear, a = R3.getClearAlpha(), c = R3.getClearColor(new Color()); R3.setClearColor(0, 0); R3.autoClear = false;
      if (wipe || !(x - at < 23) || x < at - 12) { band(R3, 0, W); head = hi; wipe = false; } else if (hi > head) { band(R3, head, hi); head = hi; } at = x; w.x = Math.max(x - BACK, head - W + .1); w.y = Math.min(hi, head);
      let n = 0; const put = (u, v, q) => { const s = SIZE[q[0]]; a0.setXYZW(n, u, v, q[4], q[0]); a1.setXYZW(n++, s[0], s[1], q[1], 0); }, go = () => { if (!n) return; a0.needsUpdate = a1.needsUpdate = true; mesh.geometry.instanceCount = n; R3.setRenderTarget(rt); R3.render(scene, cam); n = 0; };
      for (const q of queue) { if (q[2] < w.x || q[2] > w.y) continue; const u = frac(q[2] / W) * W, v = frac(q[3] / H) * H, us = u < .2 ? [u, u + W] : u > W - .2 ? [u, u - W] : [u], vs = v < .2 ? [v, v + H] : v > H - .2 ? [v, v - H] : [v]; for (const e of us) for (const f of vs) put(e, f, q); if (n > 1000) go(); }
      go(); queue.length = 0; w.z += (cl(snow * 1.2) - w.z) * .02; R3.setRenderTarget(old); R3.setClearColor(c, a); R3.autoClear = auto;
    },
  };
})();
