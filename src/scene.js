'use strict';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Scene = (() => {
  let R3, world, scene, fx, cam, sun, hemi, scale = 1, fade = 1, fadeTo = 0, brisk = false, pendingJump = true;
  const FOV = 33, ease = (k, dt) => 1 - Math.exp(-k * dt), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

  const PRE = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true };
  const FXU = { ...U, ...PU, uAmt: uni(0) };
  const G_PT = `${G_COC}uniform float uPxH;uniform vec2 uRes;varying float vA;void pt(vec4 mv,float size){float d=max(-mv.z,.6),s=size*uPxH/d,b=abs(cocD(d))*uRes.y*2.;float t=max(s+b,1.4);gl_PointSize=t;vA=min(1.,s*s/(t*t)*1.0+.012*step(.5,b));vA*=smoothstep(2.,7.5,d);}`;
  const G_HID = `uniform sampler2D tD;uniform vec2 uRes;void hid(){if(gl_FragCoord.z>texture2D(tD,gl_FragCoord.xy/uRes).x)discard;}`;
  const fields = {};
  function field(key, kind, n, box, size) {
    const p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = Math.random(); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random(); s[i] = i / n; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
    const u = { ...FXU, uAmt: uni(0), uBox: uni(new Vector3(...box)), uCt: uni(new Vector3()), uDr: uni(new Vector3()), uFa: uni(new Color()), uFb: uni(new Color()) };
    const m = new THREE.ShaderMaterial({ ...PRE, uniforms: u, vertexShader: `attribute float aS;uniform float uT,uAmt;uniform vec3 uBox,uCt,uDr;varying float vS;${G_PT}
void main(){float h=fract(aS*917.13),g=fract(aS*331.7);vS=h;vec3 p=position*uBox+uDr*(${kind === 2 ? '1.' : '.65+.35*floor(h*3.)'});
${kind === 2 ? 'p+=vec3(sin(uT*.31+h*40.),sin(uT*.43+g*30.)*.4,cos(uT*.27+h*20.))*1.6;' : `p.x+=sin(uT*(.5+g)+h*40.)*${kind ? '.9' : '.45'};p.z+=cos(uT*(.4+h)+g*40.)*.4;`}
p=mod(p-uCt+uBox*.5,uBox)-uBox*.5+uCt;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;pt(mv,${size}*(.45+g*g*1.5));if(aS>uAmt)gl_Position=vec4(9.,9.,9.,1.);}`,
      fragmentShader: `varying float vA,vS;uniform float uT;uniform vec3 uAmb,uSunC,uHor,uFa,uFb;${G_HID}
void main(){hid();vec2 q=gl_PointCoord*2.-1.;float a;vec3 c;
${kind === 0 ? 'a=smoothstep(1.,.55,length(q))*vA;c=uAmb*.9+uSunC*.28+uHor*.25;' : ''}
${kind === 1 ? 'float r=uT*(1.+vS)+vS*30.;q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;q.y*=1.15+1.5*abs(sin(r*1.7));a=smoothstep(1.,.7,length(q))*min(1.,vA*1.4);c=mix(uFa,uFb,vS)*(uAmb+uSunC*.4);' : ''}
${kind === 2 ? 'float b=pow(max(0.,sin(uT*(.7+vS)+vS*50.)),3.);a=smoothstep(1.,.0,length(q));a*=a*max(vA,.10)*b;c=vec3(1.9,2.6,.55)*2.6;gl_FragColor=vec4(c*a,0.);return;' : ''}
gl_FragColor=vec4(c*a,a*${kind ? '1.' : '.3'});}` });
    const o = new THREE.Points(g, m); o.frustumCulled = false; fx.add(o); return fields[key] = { o, u, box };
  }
  function rainField() {
    const n = 900, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
    const p = new Float32Array(n * 3).map(Math.random), s = new Float32Array(n).map((_, i) => i / n); g.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 3)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 1));
    const u = { ...FXU, uAmt: uni(0), uBox: uni(new Vector3(46, 24, 44)), uCt: uni(new Vector3()) };
    const m = new THREE.ShaderMaterial({ ...PRE, side: THREE.DoubleSide, uniforms: u, vertexShader: `attribute vec3 aP;attribute float aS;uniform float uT,uAmt,uWind;uniform vec3 uBox,uCt;varying float vA,vY;${G_COC}
void main(){vec3 v=normalize(vec3(.05+uWind*.16,-1.,0.));vec3 p=aP*uBox+vec3(v.x/-v.y,-1.,0.)*uT*(15.+5.*floor(aP.x*3.));p=mod(p-uCt+uBox*.5,uBox)-uBox*.5+uCt;vec4 a=viewMatrix*vec4(p,1.);float d=-a.z,b=abs(cocD(d))*d*.55;vY=position.y;
vec3 vv=(viewMatrix*vec4(v,0.)).xyz;a.xyz+=vv*position.y*(.75+aS*.5);vec2 sd=normalize(vec2(-vv.y,vv.x));float w=.0085+b;a.xy+=sd*position.x*w;vA=.0085/w*smoothstep(2.,7.,d);gl_Position=projectionMatrix*a;if(aS>uAmt)gl_Position=vec4(9.,9.,9.,1.);}`,
      fragmentShader: `varying float vA,vY;uniform vec3 uAmb,uHor;${G_HID}void main(){hid();float a=vA*.75*sin(vY*3.14159);gl_FragColor=vec4((uAmb*.6+uHor*.5)*a,a*.5);}` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; fx.add(o); fields.rain = { o, u, box: [46, 24, 44] };
  }
  function starField() {
    const n = 900, p = [], s = []; for (let i = 0; i < n; i++) { const a = rnd(-1.5, 1.5) - Math.PI / 2, y = Math.pow(Math.random(), .8) * .75 + .02, c = Math.sqrt(1 - y * y); p.push(Math.cos(a) * c, y, Math.sin(a) * c); s.push(Math.random()); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({ ...PRE, uniforms: FXU, vertexShader: `attribute float aS;uniform float uT,uNight,uPxH;varying float vA;void main(){vec4 mv=viewMatrix*vec4(position*700.+cameraPosition,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.2+pow(aS,6.)*3.2)*uPxH/1500.+.6;vA=uNight*smoothstep(.0,.16,position.y)*(.25+.75*pow(aS,3.))*(.75+.25*sin(uT*(1.+aS*2.)+aS*90.));}`,
      fragmentShader: `varying float vA;uniform sampler2D tD;uniform vec2 uRes;void main(){if(texture2D(tD,gl_FragCoord.xy/uRes).x<.99999)discard;float a=smoothstep(1.,.1,length(gl_PointCoord*2.-1.))*vA;gl_FragColor=vec4(vec3(.85,.93,1.)*1.6*a,0.);}` });
    const o = new THREE.Points(g, m); o.frustumCulled = false; fx.add(o);
    const sg = new THREE.PlaneGeometry(1, 1), sm2 = new THREE.ShaderMaterial({ ...PRE, uniforms: FXU, side: THREE.DoubleSide, vertexShader: `uniform vec4 uStar;varying vec2 q;void main(){q=uv;vec3 a=normalize(vec3(-.36+uStar.x*.62,.26-uStar.x*.13,-.9))*650.;vec3 v=normalize(vec3(.62,-.13,0.));vec4 mv=viewMatrix*vec4(a+cameraPosition-v*(1.-uv.x)*85.,1.);mv.y+=(uv.y-.5)*2.2;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `varying vec2 q;uniform vec4 uStar;uniform sampler2D tD;uniform vec2 uRes;void main(){if(texture2D(tD,gl_FragCoord.xy/uRes).x<.99999)discard;float a=pow(q.x,3.)*smoothstep(.5,.0,abs(q.y-.5))*uStar.y;gl_FragColor=vec4(vec3(2.6,2.9,3.2)*a,0.);}` });
    const so = new THREE.Mesh(sg, sm2); so.frustumCulled = false; fx.add(so);
  }
  const PN = 340, pool = Array.from({ length: PN }, () => ({ l: 0 })); let pi = 0, puffs;
  function initPuffs() {
    const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['aC', 4], ['aZ', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(PN * n), n).setUsage(THREE.DynamicDrawUsage));
    puffs = new THREE.Points(g, new THREE.ShaderMaterial({ ...PRE, uniforms: FXU, vertexShader: `attribute vec4 aC;attribute float aZ;varying vec4 vC;${G_PT}void main(){vC=aC;vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;pt(mv,aZ);if(aZ<=0.)gl_Position=vec4(9.,9.,9.,1.);}`,
      fragmentShader: `varying vec4 vC;varying float vA;uniform vec3 uAmb,uHor;${G_HID}void main(){hid();float a=smoothstep(1.,.0,length(gl_PointCoord*2.-1.))*vA;gl_FragColor=vC.a<0.?vec4(vC.rgb*a*-vC.a,0.):vec4(vC.rgb*(uAmb*.7+uHor*.45)*a*vC.a,a*vC.a);}` })); puffs.frustumCulled = false; fx.add(puffs);
  }
  function puff(x, y, z, vx, vy, vz, life, z0, z1, c, a) { Object.assign(pool[pi = (pi + 1) % PN], { x, y, z, vx, vy, vz, l: life, L: life, z0, z1, c, a }); }
  function stepPuffs(dt, w = U.uWind.value) {
    const A = puffs.geometry.attributes; pool.forEach((p, i) => {
      if (p.l <= 0) { A.aZ.array[i] = 0; return; } p.l -= dt; const t = 1 - p.l / p.L, q = p.a < 0 ? 1.4 : 1; p.x += (p.vx + w * .55 * t * q) * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g) p.vy -= p.g * dt;
      A.position.setXYZ(i, p.x, p.y, p.z); A.aZ.array[i] = mix(p.z0, p.z1, t); A.aC.setXYZW(i, ...p.c, p.a * Math.min(1, t * 7) * (1 - t));
    }); A.position.needsUpdate = A.aC.needsUpdate = A.aZ.needsUpdate = true;
  }

  function makeHiker(e) {
    const h = Motion.make(Body.make({ detail: 'hero', lamp: true, lantern: true, jacket: e.jacket, hat: e.hat, ...e.look }), { poles: 1, cup: true });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.75, 6.5, 28, 1, true).translate(0, -3.25, 0).rotateX(-Math.PI / 2 + .29), new THREE.ShaderMaterial({ uniforms: { uLi: U.uLi }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float d;varying vec3 n,v;void main(){d=length(position)/6.7;vec4 mv=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}', fragmentShader: 'varying float d;varying vec3 n,v;uniform float uLi;void main(){float a=pow(abs(dot(normalize(n),v)),1.6)*pow(max(0.,1.-d),1.7)*.16*uLi/3.;gl_FragColor=vec4(vec3(1.,.86,.6)*a,1.);}' })); h.body.bones.lamp.add(cone); h.cone = cone;
    h.onStep = () => onStep(U.uBase.value > .5 || U.uSnow.value > .4, U.uWet.value); return h;
  }
  const flameU = { ...U, uF: uni(0) };
  function makeFlame(u, w = 1.15, h = 1.6, near = .25) {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h * .45, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);gl_Position=projectionMatrix*(c+vec4(position.xy,' + near.toFixed(2) + ',0.));}',
      fragmentShader: `varying vec2 vUv;uniform float uT,uF;${G_NOISE}void main(){vec2 p=vec2(vUv.x-.5,vUv.y);float n=vn(vec3(p.x*5.,p.y*3.4-uT*2.6,uT*.7))*.65+vn(vec3(p.x*11.,p.y*7.-uT*4.4,uT))*.35;p.x+=(n-.5)*.34*p.y*1.6;float w=.25*uF*(1.-p.y*.9)*smoothstep(-.05,.18,p.y)+.001;float b=smoothstep(1.,.0,abs(p.x)/w);float t=b*smoothstep(uF*.98,.08,p.y+(1.-n)*.42);vec3 c=mix(vec3(1.4,.16,.02),vec3(2.6,1.0,.18),smoothstep(.1,.6,t));c=mix(c,vec3(3.4,2.5,1.2),smoothstep(.62,1.,t));gl_FragColor=vec4(c*t*uF*1.7,1.);}` })); fl.renderOrder = 3; return fl;
  }
  function makeFire() {
    const g = new THREE.Group(), st = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; st.push([A.rock[i & 1], '#7d7d82', [Math.cos(a) * .42, .04, Math.sin(a) * .42], [0, a * 3, 0], .12 + .03 * (i % 3)]); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; st.push([cyl(.035, .045, .62, 7), i % 2 ? '#4a2f22' : '#5c3b29', [Math.cos(a) * .12, .2, Math.sin(a) * .12], [Math.sin(a) * .75, 0, -Math.cos(a) * -.75]]); }
    st.push([cyl(.2, .21, 1.35, 12), '#6b4a38', [-1.12, .2, -.05], [Math.PI / 2, 0, .0]], [cyl(.17, .17, 1.37, 12), '#c79f73', [-1.12, .2, -.05], [Math.PI / 2, 0, 0]]);
    const m = new THREE.Mesh(build(st), A.m.bare); m.castShadow = m.receiveShadow = true; g.add(m);
g.add(makeFlame(flameU)); return g;
  }
  function makeVisitor(e) {
    const fox = e.id === 'winter', c = fox ? '#d9702e' : '#a5744c', w = '#f3e8da', d = fox ? '#3a2a26' : '#5d4030', g = new THREE.Group(), k = fox ? .62 : 1, M = A.m.bare, mk = p => { const m = new THREE.Mesh(build(p), M); m.castShadow = true; return m; };
    const lg = fox ? .42 : .78, by = lg + .12, body = mk([[cap(fox ? .17 : .2, fox ? .5 : .62), c, [0, by, 0], [Math.PI / 2, 0, 0]], [sph(.15), w, [0, by - .06, .32], [0, 0, 0], [.9, 1, 1]], ...(fox ? [[sph(.15), c, [0, by + .02, -.72], [.35, 0, 0], [.8, .8, 2.5]], [sph(.1), w, [0, by - .1, -1.08], [.35, 0, 0], [.8, .8, 1.3]]] : [[sph(.07), w, [0, by + .1, -.52]]])]); g.add(body);
    const neck = new THREE.Group(); neck.position.set(0, by + .06, .4); const P = fox ? [[cap(.1, .16), c, [0, .09, .06], [.6, 0, 0]], [sph(.14), c, [0, .24, .16], [0, 0, 0], [1, .85, 1]], [new THREE.ConeGeometry(.075, .24, 10), w, [0, .2, .34], [Math.PI / 2, 0, 0]], [sph(.028, 8), '#221a18', [0, .2, .46]]] : [[cap(.085, .42), c, [0, .24, .1], [.38, 0, 0]], [sph(.115), c, [0, .54, .22], [.3, 0, 0], [.85, .85, 1.5]], [sph(.06), w, [0, .5, .38]]];
    for (const s of [-1, 1]) { P.push([new THREE.ConeGeometry(.055, fox ? .16 : .2, 8), fox ? d : c, [s * (fox ? .08 : .13), fox ? .4 : .66, fox ? .12 : .14], [0, 0, s * (fox ? -.15 : -.9)]], [sph(.018, 8), '#111', [s * .08, fox ? .27 : .57, fox ? .27 : .31]]); if (!fox) P.push([cyl(.012, .022, .42, 5), '#cdb38c', [s * .11, .84, .1], [-.2, 0, s * -.35]], [cyl(.01, .015, .2, 5), '#cdb38c', [s * .2, .92, .16], [.6, 0, s * -.5]]); }
    neck.add(mk(P)); g.add(neck); const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x * .1, by - .06, z * .3); l.add(mk([[cap(.042, lg - .06), fox ? d : c, [0, -lg / 2 + .02, 0]], [sph(.045, 8), '#2a1f1b', [0, -lg + .02, .01]]])); g.add(l); return l; }); g.scale.setScalar(fox ? 1 : 1.12); g.visible = false; return { g, neck, legs, k };
  }
  function makeBirds() {
    const P = [], N = [], C = [], W1 = [], t = (a, b, c, w) => { for (const [i, v] of [a, b, c].entries()) { P.push(...v); N.push(0, 1, 0); C.push(1, 1, 1); W1.push(w[i]); } };
    t([.04, 0, .16], [.04, 0, -.12], [.52, 0, .02], [0, 0, 1]); t([.52, 0, .02], [.04, 0, -.12], [.98, 0, -.2], [1, 0, 2.1]); t([-.04, 0, .16], [-.04, 0, -.12], [-.52, 0, .02], [0, 0, 1]); t([-.52, 0, .02], [-.04, 0, -.12], [-.98, 0, -.2], [1, 0, 2.1]); t([-.06, 0, .1], [.06, 0, .1], [0, .01, .42], [0, 0, 0]); t([-.06, 0, .1], [.06, 0, .1], [0, 0, -.45], [0, 0, 0]); t([-.09, 0, -.45], [.09, 0, -.45], [0, 0, -.1], [0, 0, 0]);
    const g = geo(P, N, C); g.setAttribute('aW', new THREE.Float32BufferAttribute(W1, 1)); const n = 13, im = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `attribute float aW;varying vec3 vW;varying float tp;uniform float uT;void main(){tp=abs(position.x);vec3 p=position;float ph=float(gl_InstanceID)*1.7;float gl=smoothstep(-.35,.25,sin(uT*.8+ph));float f=sin(uT*7.5+ph)*.3*gl+.08;p.y+=aW*f;vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `varying vec3 vW;varying float tp;uniform vec3 uAmb;${G_NOISE}${G_SKY}void main(){vec3 c=mix(vec3(.17,.19,.23),vec3(.05,.05,.07),smoothstep(.5,.8,tp));gl_FragColor=vec4(fogit(c*(uAmb*1.1+uSunC*.5+.04),vW),1.);}` }), n);
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, k = Math.ceil(i / 2); im.setMatrixAt(i, mtx([s * k * 1.35 + rnd(-.3, .3), rnd(-.4, .4), -k * 1.25 + rnd(-.4, .4)], [0, 0, 0], 1.15 + rnd(.35))); } im.frustumCulled = false; im.visible = false; return im;
  }

  const EV = {
    rain: { d: [90, 170], say: 'Rain is passing through', not: ['snow'] }, snow: { d: [110, 200], say: 'It started to snow', not: ['rain'] }, wind: { d: [30, 60], say: 'The wind is picking up' }, mist: { d: [80, 140], say: 'Mist is rolling in' },
    birds: { d: [24, 24], say: 'A flock flies over' }, visitor: { d: [48, 48], say: 'A deer stops by' }, campfire: { d: [65, 95], say: 'A short rest by the fire' },
    fireflies: { d: [110, 190], night: 1, say: 'Fireflies are out' }, aurora: { d: [110, 200], night: 1, say: 'Northern lights' }, star: { d: [9, 9], night: 1, say: 'A shooting star' }, night: { d: [240, 240], say: 'Night is falling' },
  };
  const on = {}, lv = { warm: 0, inside: 0, rain: 0, snow: 0, wind: 0, mist: 0, fireflies: 0, aurora: 0, fire: 0, night: 0, sea: 0, stream: 0, lamp: 0 }; let nextEv = 14, onSay = () => { }, onStep = () => { }, onCue = () => { }, onTrail = () => { };
  const RARE = new Set(['aurora', 'star', 'visitor']); let rare = { t: 0, k: '' }, hold = 0;
  function chance() { const night = lv.night > .6 || T0.real === null, list = [...(night ? ['star', 'star', 'aurora'] : []), 'visitor']; rare = { t: rnd(18, 26 + Math.min(150, T0.left * .5)), k: Math.random() < (T0.kind === 'stars' ? .62 : .3) ? list[Math.random() * list.length | 0] : '' }; }
  function force(k) {
    if (Traffic.kinds.includes(k)) return Traffic.force(k, hk, T0);
    if (k === 'rain' && U.uBase.value > .5) k = 'snow';
    if (RARE.has(k) && !T0.brk) return false; if (k === 'campfire') { if (!hk.act && T0.focus && T0.tx - hk.x < 90 && world.free(hk.x + .3, world.T(hk.x) - 4.9, 2)) { if (Traffic.busy) { hold ||= 40; return true; } hold = 0; beginRest(rnd(...EV.campfire.d)); } else return hold = 0, false; }
    else { for (const n of EV[k].not || []) delete on[n]; on[k] = rnd(...EV[k].d); if (k === 'birds') bird.t = 0; if (k === 'visitor') startVisitor(); if (EV[k].night && lv.night < .5) on.night = Math.max(on.night || 0, on[k] + 6); }
    onSay(k === 'visitor' && world.e.id === 'winter' ? 'A fox stops by' : EV[k].say); onCue(k); return true;
  }
  function schedule(dt) {
    for (const k in on) if ((on[k] -= dt) <= 0) delete on[k];
    if (hold && (hold = Math.max(0, hold - dt)) && !Traffic.busy) force('campfire'); if (T0.brk && rare.k && T0.run && (rare.t -= dt) < 0 && T0.left > 30) { force(rare.k); rare.k = ''; } if ((nextEv -= dt) > 0 || lv.inside) return; nextEv = rnd(45, 105); const w = world.e.weather, p = hk.x / world.total, list = [];
    for (const k in w) { const v = typeof w[k] === 'function' ? w[k](p) : w[k], E = EV[k]; if (!v || on[k] || RARE.has(k) || (E.night && lv.night < .6) || (E.not || []).some(n => on[n]) || (k === 'birds' && lv.night > .5)) continue; if (k === 'campfire' && (!T0.focus || !T0.run || hk.act || T0.left < 480 || T0.tx - hk.x > 15 || !world.free(hk.x + .3, world.T(hk.x) - 4.9, 2))) continue; list.push([k, v]); }
    let r = Math.random() * list.reduce((a, b) => a + b[1], 0); for (const [k, v] of list) if ((r -= v) <= 0) { force(k); break; }
  }

  const T0 = { focus: false, brk: false, run: false, idle: true, left: 0, frac: 0, round: 0, last: false, tx: 0, scrub: false, kind: 'hut', stay: false, camp: 0, real: null, lamps: 0, seg: null };
  const hk = { x: 0, off: 0, ph: 0, yaw: 1.57, act: null, idleT: 6, halt: 0, v: 0, ov: 0 }, gaze = new Vector3(); let hiker, fire, visitor, bird = { t: -1 }, birdMesh, vis = { t: -1 }, far = new Vector3();
  const sunLit = new Color(), P0 = { a: [new Color(), new Color(), new Color(), new Color(), new Color(), new Color()], n: [1, 1, .01, 0], dir: new Vector3(0, 1, 0), ld: new Vector3(0, 1, 0), first: true };
  const vs = a => a.map(q => new Vector3(...q).normalize()), DIRS = vs([[.72, .16, -.62], [-.55, .74, .22], [.40, .13, -.80], [-.45, .5, -.25], [.42, .52, -.55]]), LDIR = vs([[.82, .34, -.22], [-.55, .74, .22], [.86, .36, -.08], [-.45, .6, .05], [.5, .6, -.35]]);
  const KEYS = [[0, 0], [.13, 1], [.42, 1], [.52, 2], [.63, 3], [.73, 4], [.91, 4], [1, 0], [1.13, 1], [1.4, 1]];
  let shot = null; const WARM = ['#ffb163', '#ffc48c', '#ffb079'].map(c => new Color(c));
  const curve = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], cl((x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]))); return pts[pts.length - 1][1]; };
  function hour() {
    if (on.night) return .8; if (shot !== null) return shot; if (T0.real !== null) return T0.real; if (T0.idle) return world.e.hero; const f = T0.frac;
    if (T0.brk) return T0.last ? mix(.985, 1.035, f) : T0.kind === 'stars' ? .8 : mix(.8, 1.02, f * f);
    return T0.last ? curve([[0, .03], [.3, .45], [.5, .68], [.86, .9], [1, 1]], f) : curve([[0, .03], [.42, .46], [.68, .66], [1, .8]], f);
  }
  function light(dt) {
    const h = hour(); let i = 1; while (h > KEYS[i][0]) i++; const [a, b] = [KEYS[i - 1], KEYS[i]], k = sm(0, 1, (h - a[0]) / (b[0] - a[0])), A1 = world.e.pal[a[1]], B = world.e.pal[b[1]], e = P0.first ? 1 : ease(T0.scrub ? 9 : .55, dt); P0.first = false;
    [0, 1, 2, 3, 5, 6].forEach((c, q) => P0.a[q].lerp(_c.set(A1[c]).lerp(sunLit.set(B[c]), k), e)); [4, 7, 8, 9].forEach((c, q) => P0.n[q] += (mix(A1[c], B[c], k) - P0.n[q]) * e);
    P0.dir.lerp(_v.copy(DIRS[a[1]]).lerp(DIRS[b[1]], k), e).normalize(); P0.ld.lerp(_v.copy(LDIR[a[1]]).lerp(LDIR[b[1]], k), e).normalize();
    const nk = r => r === 4 ? 1 : r === 3 ? .45 : 0, nt = mix(nk(a[1]), nk(b[1]), k); lv.night += (nt - lv.night) * e;
    const [hor, mid, zen, sc, hs, hg] = P0.a, dull = Math.max(lv.rain * .75, lv.snow * .45, lv.mist * .5);
    U.uHor.value.copy(hor).lerp(hs, dull * .5).multiplyScalar(1 - .16 * lv.rain); U.uMid.value.copy(mid).lerp(hs, dull * .35).multiplyScalar(1 - .2 * lv.rain); U.uZen.value.copy(zen).multiplyScalar(1 - .15 * lv.rain);
    sun.color.copy(sc); sun.intensity = P0.n[0] * (1 - .72 * dull); U.uSunC.value.copy(sc).multiplyScalar(P0.n[0] * .3 * (1 - .85 * dull) * (1 - .75 * lv.night)); U.uSun.value.copy(P0.dir);
    hemi.color.copy(hs); hemi.groundColor.copy(hg); hemi.intensity = P0.n[1] * (1 + .5 * dull); U.uAmb.value.copy(hs).multiplyScalar(P0.n[1] * .5);
    U.uFog.value = P0.n[2] * (1 + .55 * dull); U.uLit.value = Math.max(P0.n[3], dull * .7); U.uNight.value = lv.night * (1 - dull); U.uMist.value = lv.mist * .72; U.uAurora.value = lv.aurora * lv.night; U.uGold.value = mix(.62, 1.5, sm(0, 1, lv.night)) * (T0.idle ? .4 : 1);
    const q = lv.warm; if (q > .001) { sun.color.lerp(WARM[0], .55 * q); hemi.color.lerp(WARM[1], .34 * q); U.uHor.value.lerp(WARM[2], .3 * q); U.uSunC.value.lerp(_c.copy(WARM[0]).multiplyScalar(.5), .4 * q); U.uAmb.value.lerp(_c.copy(WARM[1]).multiplyScalar(.45), .25 * q); U.uGold.value *= 1 + .4 * q; U.uLit.value = Math.max(U.uLit.value, q * .8); }
    PU.uExp.value = mix(1.04, 1.32, lv.night) * (1 + .05 * q);
  }
  const HOFF = 1.66, STARS = 3.8; let veil = '';
  function settle() {
    if (!T0.brk || T0.left <= 25) return; hk.x = T0.camp + (T0.kind === 'stars' ? STARS : 0); hk.act = { x: hk.x, dur: Infinity, t: 8, st: 2, lit: true, kind: T0.kind }; hk.off = 1;
    if (T0.kind === 'hut') { hk.off = HOFF; enter(); } else lv.fire = 1;
  }
  function enter() { lv.inside = 1; lv.fire = 0; hk.act.st = 2; hk.yaw = Math.PI; Traffic.clear(); Room.enter(world.e, T0); }
  function leave() { lv.inside = 0; lv.fire = 0; hk.act.st = 9; hk.act.open = true; hk.off = HOFF; hk.ov = 0; hk.yaw = 0; hiker.reset(); camSnap = true; Room.leave(); if (Dog.on) Dog.home(hk); }
  function beginRest(dur, kind = 'fire') { const x = hk.x + (dur === Infinity ? 0 : hk.v * .4); hk.ov = 0; hk.act = { x, dur, t: 0, st: 0, kind }; if (dur === Infinity) chance(); }
  function walk(dt, go, tx) { const gap = tx - hk.x, want = go ? cl(PACE + gap * .5, 0, PACE * 1.45) : 0; hk.v += (want - hk.v) * ease(want > hk.v ? 2.2 : 3.4, dt); if (hk.v < .004 && !want) hk.v = 0; hk.x += hk.v * dt; }
  function aside(dt, to) { const gap = to - hk.off, want = Math.sign(gap) * Math.min(.17, Math.abs(gap) * 1.6 + .012); hk.ov += (want - hk.ov) * ease(Math.abs(want) > Math.abs(hk.ov) ? 2.2 : 5, dt); hk.off += hk.ov * dt; if ((to - hk.off) * gap <= 0 || Math.abs(to - hk.off) < .002) { hk.off = to; hk.ov = 0; } }
  function embers() { const w = world, c = w.camps.find(c => (c.k || w.start) && Math.abs(c.x - hk.x) < 70); if (!c) { fire.visible = false; fire.scale.setScalar(.001); return; } const z = w.T(c.fire - 1.05) - 4.9; fire.visible = true; fire.scale.setScalar(1); fire.position.set(c.fire, w.h(c.fire, z) + .02, z); }
  let prep = -1, glowUp = 1;
  const BEATS = [[1.5, 'lace'], [2.7, 'lace'], [3.9, 'lace'], [6.3, 'match']];
  function ready(dt) {
    const t0 = prep; prep += dt; hk.halt = 0; hk.idleT = 20; for (const [t, c] of BEATS) if (t0 < t && prep >= t) onCue(c); glowUp += ((prep > 6.5 ? 1 : 0) - glowUp) * ease(prep > 6.5 ? 1.6 : 6, dt);
    return { pose: prep < .5 ? 'stand' : prep < 4.9 ? 'lace' : 'stand', face: prep < 7.6 ? [1, .55] : [1, .1] };
  }
  function doors(dt) { const c = world.camps.find(c => c.door && Math.abs(c.x - hk.x) < 9); if (!c) return; const to = hk.act && hk.act.open ? 1 : 0; c.swing = (c.swing || 0) + (to - (c.swing || 0)) * ease(2.6, dt); if (to !== c.was && c.was !== undefined) onCue(to ? 'open' : 'close'); c.was = to; c.door.rotation.y = -1.75 * sm(0, 1, c.swing); }
  function stepHiker(dt) {
    const w = world, act = hk.act, campX = T0.camp + (T0.kind === 'stars' && T0.brk ? STARS : 0), hut = act && act.kind === 'hut', prev = [hk.x, w.T(hk.x) + hk.off * -4.9]; let pose = 'stand', face = null, hy = null;
    if (act) {
      act.t += dt; if (act.st !== 9) hk.v *= 1 - ease(2.5, dt); const camp = act.dur === Infinity, over = T0.scrub ? false : camp ? !T0.brk || (T0.left < (hut ? 17 : 15) && !T0.stay) : act.t > act.dur || !T0.focus; if (hut) embers(); else { fire.position.set(act.x + 1.05, w.h(act.x + 1.05, w.T(act.x) - 4.9) + .02, w.T(act.x) - 4.9); fire.visible = true; }
      if (!hut) fire.scale.setScalar(camp ? 1 : act.st === 9 ? Math.max(.001, fire.scale.x - (act.st === 9 && hk.off < .6 ? dt * .8 : 0)) : Math.min(1, fire.scale.x + dt * .7));
      if (hut) {
        if (act.st === 0) { hk.x += (act.x - hk.x) * ease(2.5, dt); aside(dt, HOFF); act.open = hk.off > HOFF - .55; if (over) act.st = 9; else if (hk.off > HOFF - .08 && !veil) veil = 'in'; }
        else if (act.st === 2) { if (over && !veil) veil = 'out'; }
        else { act.open = hk.off > HOFF - .5; aside(dt, 0); if (hk.off < .1) walk(dt, T0.focus && T0.run, T0.tx); if (hk.off <= 0) hk.act = null; }
      }
      else if (act.st === 0) { hk.x += (act.x - hk.x) * ease(2.5, dt); aside(dt, 1); if (hk.off >= 1) { act.st = 1; act.k = 0; } }
      else if (act.st === 1) { act.k += dt; pose = act.k > .4 && act.k < 7 ? 'kneel' : 'sit'; face = [1, .12]; if (act.k > 3.4 && !act.lit) { act.lit = true; onCue('match'); } if (act.k > 7.6) act.st = 2; if (over) act.st = 3; }
      else if (act.st === 2) { pose = act.kind === 'stars' && act.t % 40 > 16 ? 'stars' : Math.sin(act.t * .19) > .82 ? 'sip' : 'sit'; face = [1, .12]; if (over) { act.st = 3; act.k = 0; act.lit = false; for (let i = 0; i < 9; i++) puff(fire.position.x, fire.position.y + .3, fire.position.z, rnd(-.15, .15), rnd(.4, .9), 0, 4, .4, 1.8, [.8, .85, .9], .3); } }
      else if (act.st === 3) { act.k += dt; if (act.k > 1.6) act.st = 9; }
      else { aside(dt, 0); if (hk.off < .3) walk(dt, T0.focus && T0.run, T0.tx); if (hk.off <= 0) hk.act = null; }
    } else {
      const near0 = campX - hk.x;
      if (T0.scrub) hk.v = 0; else if (T0.brk) { if (near0 > .04) walk(dt, true, campX - (near0 < 1 ? PACE * 2 * (1 - near0) : 0)); else { hk.x += (campX - hk.x) * ease(2.5, dt); hk.v *= 1 - ease(2.5, dt); if (T0.left > 25) { beginRest(Infinity, T0.kind); hk.act.x = campX; } } }
      else walk(dt, T0.focus && T0.run && !hk.halt, T0.tx);
      hk.idleT -= dt; if (hk.idleT < 0) { if (hk.halt) { hk.halt = 0; hk.idleT = rnd(50, 130); } else if (!T0.focus || !T0.run || T0.left > 120 && T0.tx - hk.x < 40) { hk.halt = 1; hk.idleT = rnd(5, 9); } } if (on.star && lv.night > .5) hk.halt = 1; if (hk.halt) { pose = 'look'; face = [.55, -1]; }
      embers(); if (prep >= 0) ({ pose, face } = ready(dt));
    }
    const z = w.T(hk.x) + hk.off * -4.9, dx = hk.x - prev[0], dz = z - prev[1], ds = Math.hypot(dx, dz), v = ds / Math.max(dt, .001), moving = v > .06;
    const yawT = face && !moving ? Math.atan2(face[0], face[1]) : moving ? Math.atan2(dx, dz) : hk.yaw; let q = yawT - hk.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); hk.yaw += q * ease(3.2, dt);
    const seen = vis.t > 0 && vis.t < 40 ? visitor.g.position : Traffic.near && Traffic.near.p; gaze.copy(seen || _v.set(hk.x + 9 * Math.sin(hk.yaw + Math.sin(U.uT.value * .23) * .3), hiker.root.position.y, z + 9 * Math.cos(hk.yaw + Math.sin(U.uT.value * .23) * .3))); gaze.y += seen ? (vis.t > 0 ? .7 : 1.6) : pose === 'stars' ? 9 : 1.5; if (prep >= .5 && prep < 4.9) gaze.set(hk.x + .6 * Math.sin(hk.yaw), hiker.root.position.y, z + .6 * Math.cos(hk.yaw));
    const jumped = Math.hypot(hk.x - hiker.root.position.x, z - hiker.root.position.z) > 2; hiker.root.position.set(hk.x, w.walk(hk.x, z), z); hiker.root.rotation.y = hk.yaw; if (jumped) hiker.reset();
    hiker.step(dt, { v, pose: moving ? 'stand' : pose, ground: w.walk, look: gaze, wave: Traffic.near && Traffic.near.greet, path: hk.off ? undefined : hk.x, wind: U.uWind.value, hold: prep >= 0 && prep < 7.4 ? '' : !act || act.st === 0 || act.st === 9 ? 'poles' : pose === 'stars' ? '' : pose === 'sip' || act.st === 2 ? 'cup' : '' });
    const fireOn = act && act.lit && act.st < 3 && !hut || lv.inside ? 1 : 0; lv.fire += (fireOn - lv.fire) * ease(fireOn ? .5 : 1.3, dt); flameU.uF.value = lv.inside ? 0 : lv.fire;
    const lampOn = lv.night > .62 && !lv.inside && (prep < 0 || prep > 7.2) && !(act && act.st > 0 && act.st < 9) ? 1 : 0; if (lampOn !== hk.lamp) { if (hk.lamp !== undefined) onCue('lamp'); hk.lamp = lampOn; } lv.lamp += (lampOn - lv.lamp) * ease(5, dt);
    const B = hiker.body; hiker.root.updateMatrixWorld(true); B.lens.getWorldPosition(U.uLp.value); B.bones.lamp.getWorldDirection(U.uLd.value); U.uLd.value.y -= .3; U.uLd.value.normalize(); U.uLi.value = lv.lamp * 2.6; B.lens.material.color.setRGB(.1 + 9 * lv.lamp, .1 + 7.6 * lv.lamp, .1 + 5 * lv.lamp);
    const pl = .06 + .94 * Math.max(sm(.15, .6, lv.night), world.e.ice || T0.lit ? .55 : 0, lv.warm) * glowUp; B.lantern.material.color.setRGB(5.5 * pl, 2.7 * pl, .8 * pl); B.lantern.getWorldPosition(_v); U.uGl.value[NG - 1].set(_v.x, _v.y + .15, _v.z + .75, 1.15 * pl * (1 - .6 * lv.fire) * (1 + 1.2 * lv.warm + (prep > 6 ? 1.4 * glowUp : 0)));
    if ((U.uBase.value > .5 || lv.night > .5) && Math.random() < dt * 1.1) { const p = U.uLp.value, d = U.uLd.value; puff(p.x + d.x * .08, p.y - .1, p.z + d.z * .08, d.x * .22, .1, d.z * .22, 1.7, .07, .42, [1, 1, 1], .22); }
    U.uHx.value = act && hk.off > 0 ? act.x : hk.x;
  }
  function startVisitor() { vis = { t: 0, x: hk.x + 7.5, d: -5 - Math.random() }; let n = 0; while (!world.free(vis.x, world.T(vis.x) + vis.d, 1) && n++ < 12) vis.x += 2; }
  function stepAnimals(dt) {
    if (bird.t >= 0) { bird.t += dt; const u = bird.t / 24, c = cam.position; birdMesh.visible = u < 1; if (u >= 1) bird.t = -1; const a = mix(-46, 62, u); birdMesh.position.set(c.x + a, U.uGround.value + 6 + Math.sin(u * 3.1) * 3.2, c.z - 42 - u * 24); birdMesh.rotation.set(-.05, Math.PI / 2 + .24, 0); }
    const v = visitor; if (vis.t < 0) { v.g.visible = false; return; } vis.t += dt; const t = vis.t, go = t > 34 ? t - 34 : 0; const inn = Math.min(1, t / 7), sp = go ? 1.5 : t < 7 ? .85 : 0; const x = vis.x + (1 - inn) * 5 + go * 1.1, z = world.T(vis.x) + vis.d - (1 - inn) * 3 - go * 1.2; v.g.visible = t < 48; if (t >= 48) vis.t = -1;
    v.g.position.set(x, world.h(x, z) - .02, z); const yw = go ? 2.3 : t < 7 ? -1 : -.75; vis.yaw = vis.yaw === undefined ? yw : vis.yaw + (yw - vis.yaw) * ease(2, dt); v.g.rotation.y = vis.yaw; v.legs.forEach((l, i) => l.rotation.x = sp ? Math.sin(t * 7 * sp + (i % 3 ? 3.14 : 0)) * .42 : l.rotation.x * .9);
    const up = go || (t > 15 && t < 25) || t < 7; v.neck.rotation.x += ((up ? 0 : 1.75) - v.neck.rotation.x) * ease(2.2, dt);
  }
  const lights = []; let lightT = 0;
  function stepLights(dt) {
    if ((lightT -= dt) < 0) { lightT = .4; lights.length = 0; for (const l of [...world.lights(), ...Traffic.lights()]) { if (l[4] >= U.uLamps.value - .5) continue; const d = Math.hypot(l[0] - hk.x - 3, (l[2] - world.T(hk.x)) * .8); if (d < 62) lights.push([d, l]); } lights.sort((a, b) => a[0] - b[0]); }
    const g = U.uGl.value, lit = U.uLit.value, t = U.uT.value, f = fire.position, fl = .86 + .1 * Math.sin(t * 11) + .08 * Math.sin(t * 17.3) + .06 * Math.sin(t * 29); g[0].set(f.x + .05 * Math.sin(t * 13), f.y + .75, f.z + .1, lv.fire * 8.5 * fl);
    const mx = lights.length >= NG - 1 ? lights[NG - 2][0] : 62; for (let i = 1; i < NG - 1; i++) { const l = lights[i - 1]; if (l) g[i].set(l[1][0], l[1][1], l[1][2], l[1][3] * lit * (.95 + .05 * Math.sin(t * 3 + i * 9)) * (1 - sm(mx * .75, mx, l[0]))); else g[i].w = 0; }
  }
  let smokeT = 0, sparkT = 0;
  function stepWeather(dt) {
    const wt = T0.focus && T0.run && T0.left < 120 ? 1 - T0.left / 120 : 0; lv.warm += (wt - lv.warm) * ease(wt ? .8 : .35, dt); U.uLamps.value += cl(T0.lamps - U.uLamps.value, -9, .45 * dt);
    for (const k of ['rain', 'snow', 'wind', 'mist', 'fireflies', 'aurora']) lv[k] += ((on[k] ? 1 : 0) - lv[k]) * ease(on[k] ? .28 : .2, dt);
    const base = { winter: .34, coast: .26, autumn: .34 }[world.e.id], gust = .5 + .5 * noise(U.uT.value * .11, 3); U.uWind.value = base * (.6 + .8 * gust) + lv.wind * (1.1 + 1.3 * gust) + lv.rain * .3;
    const sn = U.uSnow; sn.value = cl(sn.value + (lv.snow > .3 ? lv.snow / 75 : -1 / 260) * dt); U.uWet.value += (lv.rain - U.uWet.value) * ease(lv.rain > U.uWet.value ? .06 : .02, dt);
    const c = cam.position, set = (k, amt, vy, dx, cx = 0, cy = 1, cz = -17) => { const f = fields[k]; f.o.visible = amt > .004; f.u.uAmt.value = amt; if (f.u.uCt) f.u.uCt.value.set(c.x + cx, c.y + cy, c.z + cz); if (f.u.uDr) { const d = f.u.uDr.value; d.y -= vy * dt; d.x += dx * dt; } }, wi = U.uWind.value;
    set('snow', Math.max(world.e.ice ? .24 : U.uBase.value * .12, lv.snow), .95 + lv.snow * .35, wi * 1.5); set('rain', lv.rain, 0, 0, 2, 0, -20);
    set('leaf', world.e.fall ? cl(world.e.fall[2] + lv.wind * .78) : world.e.ice ? 0 : lv.wind * .16, .55, wi * 1.9); const ff = fields.fly; ff.o.visible = lv.fireflies * lv.night > .02; ff.u.uAmt.value = lv.fireflies * lv.night; ff.u.uCt.value.set(hk.x + 3, U.uGround.value + 1.9, world.T(hk.x) - 6);
    if ((smokeT -= dt) < 0) { smokeT = .16; for (const s of world.smokes()) if (Math.abs(s[0] - hk.x) < 55 && Math.random() < .34) puff(s[0] + rnd(-.1, .1), s[1], s[2] + rnd(-.1, .1), rnd(-.05, .05), rnd(.75, 1.05), 0, rnd(5, 8), .55, 3.2, [.95, .98, 1], .17); if (lv.fire > .3 && Math.random() < .5) { const f = fire.position; puff(f.x, f.y + 1.1, f.z, rnd(-.08, .08), rnd(.6, .9), 0, rnd(3, 5), .3, 1.7, [.7, .72, .76], .13); } }
    if (lv.fire > .3 && (sparkT -= dt) < 0) { sparkT = rnd(.05, .3); const f = fire.position; puff(f.x + rnd(-.12, .12), f.y + .45, f.z, rnd(-.3, .3), rnd(.9, 2), rnd(-.2, .2), rnd(.8, 2), .035, .012, [3.4, 1.3, .3], -1.6); }
    if (lv.rain > .3) for (let i = 0; i < 3; i++) if (Math.random() < lv.rain * dt * 40) { const x = hk.x + rnd(-13, 17), z = world.T(x) + rnd(-9, 6), y = world.h(x, z); puff(x, y + .05, z, 0, .5, 0, .28, .05, .16, [1, 1, 1], .35); }
    U.uStar.value.x = cl(1 - ((on.star || 0) - 1.5) / 2.2); U.uStar.value.y = on.star > 1.5 && on.star < 3.7 ? Math.sin(U.uStar.value.x * Math.PI) * lv.night : 0;
    lv.sea = world.e.sea ? 1 - sm(world.S * .3, world.S * .8, hk.x) : 0; lv.stream = 1 - sm(3, 34, world.near('rivers', hk.x)); lv.lake = 1 - sm(4, 26, world.near('lakes', hk.x));
  }
  const VIEW = { walk: [-3.1, 8.9, 23.4, 3.7, 1.75, -8], idle: [-2.2, 8.2, 28.5, 1.6, -.6, -8], camp: [2.6, 4.3, 16.5, 1.7, 1.1, -10], top: [.6, 6.6, 20, 1.9, 2.9, -10], sky: [-3, 6.2, 28, 4.5, 7.0, -9], tall: [-1, 9.5, 33, .8, 3.4, -8], low: [-1, 9.5, 33, .8, -1, -8], stars: [.3, 3.3, 13.2, 1.8, 2.25, -10], door: [.9, 3.5, 11.5, .1, 1.5, -9], prep: [1.6, 2.7, 10.5, .5, 1.25, -5], card: [-2.4, 6.2, 19.5, 2.2, 2.5, -9] };
  const cv = [...VIEW.idle], eye = new Vector3(), look = new Vector3(); let camSnap = true;
  function stepCam(dt) {
    const near = hk.act && hk.act.st > 0 && hk.act.st < 9, key = prep >= 0 && prep < 8 ? 'prep' : hk.act && hk.act.kind === 'hut' && (hk.off > .2 || hk.act.st === 0) ? 'door' : near ? T0.brk && T0.last ? 'top' : hk.act.kind === 'stars' ? 'stars' : 'camp' : (on.aurora > 6 || on.star) && lv.night > .5 ? 'sky' : T0.idle ? 'idle' : 'walk', V = shot !== null ? VIEW.card : cam.aspect < 1 && !near && key !== 'door' && key !== 'prep' ? T0.idle ? VIEW.low : VIEW.tall : key === 'idle' && world.e.idle || VIEW[key], k = camSnap ? 1 : ease(near ? .4 : .5, dt); V.forEach((v, i) => cv[i] += (v - cv[i]) * k);
    const x = hk.x, z = world.T(x), y = world.Y(x), t = U.uT.value, s = calm ? 0 : 1, f = camSnap ? 1 : ease(1.6, dt); far.lerp(_v.set(x, y, z * .85 + world.T(x + 6) * .15), f); camSnap = false;
    eye.set(far.x + cv[0] + s * Math.sin(t * .05) * 1.4, far.y + cv[1] + s * Math.sin(t * .071) * .35, far.z + cv[2]); eye.y = Math.max(eye.y, world.h(eye.x, eye.z) + 2.4); look.set(far.x + cv[3], far.y + cv[4], far.z + cv[5]); cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld();
    _v.copy(hiker.root.position); _v.y += .95; _v.applyMatrix4(cam.matrixWorldInverse); PU.uFoc.value = -_v.z; _v.applyMatrix4(cam.projectionMatrix); PU.uC.value.set(cl(_v.x * .5 + .5, .3, .7), cl(_v.y * .5 + .56, .3, .62));
    const q = 84 / Q.shadow; sun.target.position.set(Math.round((far.x + 6) / q) * q, y, Math.round((far.z - 9) / q) * q); sun.position.copy(sun.target.position).addScaledVector(P0.ld, 90);
    sky.position.copy(cam.position);
  }
  function guess() {
    const gl = R3.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), n = gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    return /NVIDIA|GeForce|RTX|GTX|Quadro|Radeon (RX|Pro|VII)|Arc\(TM\) [AB]\d|Apple M\d+ (Pro|Max|Ultra)/i.test(n) ? 'high' : /SwiftShader|llvmpipe|Basic Render|Intel.*HD/i.test(n) ? 'low' : 'medium';
  }
  function quality(name) {
    Q.tier = name in TIERS ? name : guess(); Object.assign(Q, TIERS[Q.tier]); scale = 1; top = Q.tier === 'high' ? 1.6 : 1; meter.reset();
    sun.shadow.map?.dispose(); sun.shadow.map = null; sun.shadow.mapSize.set(Q.shadow, Q.shadow); resize();
  }
  function resize() {
    cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 46 : FOV; cam.updateProjectionMatrix();
    const r = R3.domElement.getBoundingClientRect(), d = devicePixelRatio || 1;
    Post.resize(r.width, r.height, Math.min(d, Math.sqrt(Q.px * 1e6 / (r.width * r.height)) * scale), cam, Math.min(d, 2));
  }
  const meter = {
    gl: null, ext: null, q: null, ms: 0, n: 0,
    reset() { this.ms = 0; this.n = 0; },
    around(f) { const { gl, ext } = this; if (!ext || this.q) return f(); this.q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, this.q); f(); gl.endQuery(ext.TIME_ELAPSED_EXT); },
    add(ms) { if (this.n++ > 40) this.ms += (ms - (this.ms || ms)) * .06 + (this.ms ? 0 : ms); },
    read(gap) { const { gl, ext, q } = this; if (!ext) return this.add(gap - 4); if (!q || !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return; if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) this.add(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); this.q = null; },
  };
  let top = 1;
  function adapt(gap) {
    if (gap > 400) return; meter.read(gap); const m = meter.ms, k = m > 16.8 ? Math.max(.6, Math.min(.92, Math.sqrt(13.5 / m))) : meter.ext && m && m < 9.5 && meter.n > 420 ? Math.min(1.25, Math.sqrt(12.5 / m)) : 1;
    if (meter.n < 90 || k === 1) return; const to = cl(scale * k, .42, top); if (Math.abs(to / scale - 1) > .03) { scale = to; resize(); } meter.reset();
  }
  const draw = () => { Glass.step(cam); if (lv.inside) Room.draw(cam); else Post.draw(scene, fx, cam); Glass.draw(R3); };
  function photo(h) {
    const keep = [cam.position.clone(), cam.quaternion.clone(), PU.uShade.value.clone(), fade, cv.slice(), far.clone(), camSnap, PU.uFoc.value]; shot = h; P0.first = true; light(0); camSnap = true; stepCam(1 / 60); world.update(hk.x, cam.position); PU.uShade.value.set(0, 0, 0); PU.uFade.value = 0; Post.draw(scene, fx, cam);
    const src = R3.domElement, c = document.createElement('canvas'), k = Math.min(src.width / 3, src.height / 2), w = k * 3, hh = k * 2; c.width = 900; c.height = 600; c.getContext('2d').drawImage(src, (src.width - w) / 2, (src.height - hh) / 2, w, hh, 0, 0, 900, 600);
    shot = null; P0.first = true; cam.position.copy(keep[0]); cam.quaternion.copy(keep[1]); cam.updateMatrixWorld(); PU.uShade.value.copy(keep[2]); PU.uFade.value = fade; keep[4].forEach((v, i) => { cv[i] = v; }); far.copy(keep[5]); camSnap = keep[6]; PU.uFoc.value = keep[7]; light(0); draw(); return c;
  }
  let sky, last = 0, acc = 0, seg = null, held = false;
  const reveal = () => { if (held) { held = false; fadeTo = 0; } };
  function place() { hold = 0; Traffic.clear(); if (lv.inside) Room.leave(); lv.inside = 0; hk.x = T0.tx; hk.v = 0; hk.ov = 0; hk.off = 0; hk.act = null; hk.halt = 0; lv.fire = 0; camSnap = true; settle(); if (Dog.on) Dog.home(hk); }
  function set(s) {
    const e = REGIONS[s.r], same = world && world.e.id === e.id; seg = s; if (world) world.dispose(); if (!same || !hiker) { if (hiker) { hiker.cone.geometry.dispose(); hiker.cone.material.dispose(); hiker.dispose(); } if (visitor) { scene.remove(visitor.g); visitor.g.traverse(m => m.geometry?.dispose()); } hiker = makeHiker(e); Dog.prepare(1e9); visitor = makeVisitor(e); scene.add(hiker.root, visitor.g); }
    world = World(e, s.L, s.need, s.x); scene.add(world.group); PU.uTint.value.set(e.deep); Traffic.world(world); if (e.fall) { fields.leaf.u.uFa.value.set(e.fall[0]); fields.leaf.u.uFb.value.set(e.fall[1]); } else { fields.leaf.u.uFa.value.set('#8fa04a'); fields.leaf.u.uFb.value.set('#c9b25a'); }
    for (const k in on) delete on[k]; for (const k in lv) if (k !== 'night' && k !== 'inside') lv[k] = 0; bird.t = vis.t = -1; U.uSnow.value = 0; P0.first = true; fade = 1; fadeTo = 0; brisk = false; pendingJump = false; veil = ''; if (prep >= 0) { prep = 0; glowUp = 0; } else glowUp = 1; nextEv = 14; place(); far.set(hk.x, world.Y(hk.x), world.T(hk.x)); cam.position.set(hk.x, 9, 27);
    return Post.warm(scene, fx, cam);
  }
  function sim(now) {
    let dt = (now - last) / 1000; if (dt < .012 || !world) return 0; last = now; dt = Math.min(dt, 1);
    const ts = api.speed; U.uT.value += dt * ts;
    if (T0.seg !== seg && !T0.scrub) pendingJump = true;
    if (!hk.act && !T0.scrub && Math.abs(T0.tx - hk.x) > (T0.focus ? 240 : 14 + STARS)) pendingJump = true;
    if (pendingJump && !fadeTo && T0.seg === seg && Math.abs(T0.tx - hk.x) < 3 + STARS && hk.off > 0 === T0.brk && !lv.inside === !(T0.brk && T0.kind === 'hut' && T0.left > 25)) pendingJump = false;
    if (pendingJump) { fadeTo = 1; brisk = true; if (fade > .97) { pendingJump = false; veil = ''; P0.first = true; delete on.night; if (T0.seg !== seg) { set(T0.seg).then(reveal, reveal); setTimeout(reveal, 6000); fade = fadeTo = 1; held = true; } else { place(); if (!held) fadeTo = 0; } } }
    else if (veil) { fadeTo = 1; brisk = true; if (fade > .97) { veil === 'in' ? enter() : leave(); veil = ''; fadeTo = 0; } }
    fade += (fadeTo - fade) * ease(fadeTo ? 12 : brisk ? 3.4 : 1.6, dt); PU.uFade.value = fade;
    schedule(dt * ts); light(dt); stepWeather(dt); stepHiker(dt); doors(dt); if (lv.inside) { hiker.root.visible = false; Room.step(dt, T0, lv, on, cam); return dt; } hiker.root.visible = true; Room.prepare(world.e, 2.5); if (Dog.on) Dog.follow(dt, hk, world, lv, T0, vis.t > 0 ? visitor.g.position : null); stepAnimals(dt); stepCam(dt); Traffic.step(dt, hk, T0, lv); world.update(hk.x, cam.position); stepLights(dt); stepPuffs(dt); return dt;
  }
  const api = {
    speed: 1, VIEW, puff, get puffs() { return puffs; }, get fx() { return fx; }, stepPuffs, clearPuffs() { pool.forEach(p => { p.l = 0; }); }, cue: k => onCue(k), FXU, field, G_HID, makeFlame, draw, T0, hk, lv, on, force, ENVS, EV, U, PU, get world() { return world; }, get fps() { return api._f; }, get gl() { return R3; }, get scene() { return scene; }, get cam() { return cam; }, get hiker() { return hiker; }, get drawn() { return acc; },
    init(canvas, level) {
      R3 = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); R3.toneMapping = THREE.NoToneMapping; R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap; Post.init(R3); meter.gl = R3.getContext(); meter.ext = meter.gl.getExtension('EXT_disjoint_timer_query_webgl2');
      scene = new THREE.Scene(); fx = new THREE.Scene(); cam = new THREE.PerspectiveCamera(FOV, 1.7, NEAR, FAR); hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; const s = sun.shadow; Object.assign(s.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 5, far: 190 }); s.bias = -.0006; s.normalBias = .06; s.radius = 3; scene.add(hemi, sun, sun.target);
      assets(); sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -5; scene.add(sky); starField(); field('snow', 0, 2600, [54, 26, 50], '.105'); field('leaf', 1, 170, [46, 18, 40], '.17'); field('fly', 2, 80, [34, 4.6, 22], '.16'); rainField(); initPuffs();
      Traffic.init({ scene, cam, say: t => onSay(t), snd: (n, p) => onTrail(n, p) }); fire = makeFire(); fire.visible = false; birdMesh = makeBirds(); scene.add(fire, birdMesh); quality(level); addEventListener('resize', resize);
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
    },
    set, photo, get prep() { return prep; }, ritual(on) { prep = on ? 0 : -1; if (on) { glowUp = 0; hk.halt = 0; } else glowUp = Math.max(glowUp, .6); },
    jump() { pendingJump = true; }, sim, on_(o) { onSay = o.say || onSay; onStep = o.step || onStep; onCue = o.cue || onCue; onTrail = o.trail || onTrail; },
    frame(now, full) {
      full = full || Q.still > 30; if (now - acc < (full ? 13 : 29)) return false; const gap = now - acc; acc = now; const dt = sim(now); if (!dt) return false;
      meter.around(draw); api._f = mix(api._f || 30, 1000 / gap, .05); if (full) adapt(gap); return true;
    }, quality, get scale() { return scale; }, get ms() { return meter.ms; },
  };
  return api;
})();
