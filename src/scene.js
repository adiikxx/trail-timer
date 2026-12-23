'use strict';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Scene = (() => {
  let R3, world, scene, fx, cam, sun, hemi, W = 1, H = 1, scale = 1, fade = 1, fadeTo = 0, pendingJump = true;
  const FOV = 33, NEAR = 1.5, FAR = 760, ease = (k, dt) => 1 - Math.exp(-k * dt), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

  const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsq.frustumCulled = false; fsScene.add(fsq);
  const PU = { tS: uni(null), tD: uni(null), tH: uni(null), tB: uni(null), tF: uni(null), tL: uni(null), uRes: uni(new Vector2()), uPx: uni(new Vector2()), uFoc: uni(28), uAp: uni(.0150), uMx: uni(.0155), uC: uni(new Vector2(.5, .4)), uFade: uni(1), uTint: uni(new Color()), uT: U.uT, uExp: uni(1), uPxH: uni(1), uCam: uni(new Vector3()), uAsp: uni(1.7) };
  const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const G_COC = `uniform float uFoc,uAp,uMx;float cocD(float d){float x=(d-uFoc)/d;x=sign(x)*max(abs(x)-.05,0.);return clamp(x*uAp,-uMx,uMx);}`;
  const fs = (f, o = {}) => new THREE.ShaderMaterial({ uniforms: PU, vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + f, depthTest: false, depthWrite: false, ...o });
  const mHalf = fs(`uniform sampler2D tS,tD;uniform vec2 uC,uPx;uniform float uAsp;${G_COC}
void main(){float z=texture2D(tD,vUv).x;float d=${(NEAR * FAR).toFixed(1)}/(${FAR.toFixed(1)}-${(FAR - NEAR).toFixed(1)}*z);float c=cocD(d);
vec2 q=(vUv-uC)*vec2(min(uAsp,1.9)/1.6,.92);float e=smoothstep(.30,.72,length(q))*uMx*.85;c=c<0.?-max(-c,e):max(c,e);
vec3 s=(texture2D(tS,vUv+uPx*.5).rgb+texture2D(tS,vUv-uPx*.5).rgb+texture2D(tS,vUv+uPx*vec2(.5,-.5)).rgb+texture2D(tS,vUv+uPx*vec2(-.5,.5)).rgb)*.25;gl_FragColor=vec4(min(s,vec3(24.)),c);}`);
  const mBokeh = fs(`uniform sampler2D tH;uniform float uAsp,uMx;void main(){vec4 c=texture2D(tH,vUv);float r0=abs(c.a);vec3 s=c.rgb;float w=1.;
for(int i=1;i<=40;i++){float f=sqrt(float(i)/40.),a=float(i)*2.39996;vec2 o=vec2(cos(a)/uAsp,sin(a))*f*uMx;vec4 q=texture2D(tH,vUv+o);float r=abs(q.a);if(q.a>c.a)r=min(r,r0*1.6);
float m=smoothstep(f*uMx-.0016,f*uMx+.0004,r);s+=mix(s/w,q.rgb,m);w+=1.;}gl_FragColor=vec4(s/w,r0);}`);
  const mMix = fs(`uniform sampler2D tS,tH,tB;void main(){vec4 b=texture2D(tB,vUv);float k=smoothstep(.0006,.0026,max(b.a,abs(texture2D(tH,vUv).a)));gl_FragColor=vec4(mix(texture2D(tS,vUv).rgb,b.rgb,k),1.);}`);
  const mDown = fs(`uniform sampler2D tL;uniform vec2 uPx;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=min(texture2D(tL,vUv+o*uPx).rgb,vec3(18.));}gl_FragColor=vec4(s*.25,1.);}`);
  const mUp = fs(`uniform sampler2D tL;uniform vec2 uPx;void main(){vec3 s=texture2D(tL,vUv).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=texture2D(tL,vUv+o*uPx*1.2).rgb*2.;}gl_FragColor=vec4(s/12.*.62,1.);}`, { blending: THREE.AdditiveBlending, transparent: true });
  const mOut = fs(`uniform sampler2D tF,tL;uniform float uFade,uT,uExp,uAsp;uniform vec3 uTint;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(tF,vUv).rgb;vec3 b=texture2D(tL,vUv).rgb;c=mix(c,b*.42,.07)+max(b*.42-.95,0.)*.2;c*=uExp;
vec2 q=(vUv-.5)*vec2(min(uAsp,1.8)*.62,1.);c*=1.-.62*smoothstep(.25,1.,length(q)*1.18);
c=aces(c*.82);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.2);c=mix(c,c*c*(3.-2.*c),.45);c+=uTint*.05*(1.-l)*(1.-l);c=pow(max(c,0.),vec3(1./2.2));
c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
gl_FragColor=vec4(mix(c,uTint*.55,uFade),1.);}`);
  let rt = {};
  const pass = (m, to) => { fsq.material = m; R3.setRenderTarget(to); R3.render(fsScene, fsCam); };
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.9e6 / (innerWidth * innerHeight))) * scale; W = Math.max(2, innerWidth * dpr | 0); H = Math.max(2, innerHeight * dpr | 0);
    R3.setSize(W, H, false); Object.values(rt).flat().forEach(t => t.dispose());
    const mk = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    rt = { s: mk(W, H, { depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }), h: mk(W / 2, H / 2), b: mk(W / 2, H / 2), f: mk(W, H), l: [4, 8, 16, 32, 64].map(k => mk(W / k, H / k)) };
    cam.aspect = W / H; cam.fov = cam.aspect < 1 ? 46 : FOV; cam.updateProjectionMatrix(); PU.uAsp.value = W / H; PU.uRes.value.set(W, H); PU.uPxH.value = H / 2 / Math.tan(cam.fov * Math.PI / 360);
  }
  let odd = 0;
  function draw() {
    R3.shadowMap.needsUpdate = !(odd ^= 1);
    PU.tS.value = rt.s.texture; PU.tD.value = rt.s.depthTexture; PU.tH.value = rt.h.texture; PU.tB.value = rt.b.texture; PU.tF.value = rt.f.texture;
    R3.setRenderTarget(rt.s); R3.render(scene, cam);
    PU.uPx.value.set(1 / W, 1 / H); pass(mHalf, rt.h); pass(mBokeh, rt.b); pass(mMix, rt.f);
    R3.autoClear = false; R3.setRenderTarget(rt.f); R3.render(fx, cam); R3.autoClear = true;
    let src = rt.f; for (const t of rt.l) { PU.tL.value = src.texture; PU.uPx.value.set(1 / src.width, 1 / src.height); pass(mDown, t); src = t; }
    R3.autoClear = false; for (let i = rt.l.length - 2; i >= 0; i--) { const s = rt.l[i + 1]; PU.tL.value = s.texture; PU.uPx.value.set(1 / s.width, 1 / s.height); pass(mUp, rt.l[i]); } R3.autoClear = true;
    PU.tL.value = rt.l[0].texture; pass(mOut, null);
  }

  const PRE = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false, transparent: true };
  const FXU = { ...U, ...PU, uAmt: uni(0) };
  const G_PT = `${G_COC}uniform float uPxH;uniform vec2 uRes;varying float vA;void pt(vec4 mv,float size){float d=max(-mv.z,.6),s=size*uPxH/d,b=abs(cocD(d))*uRes.y*2.;float t=max(s+b,1.4);gl_PointSize=t;vA=min(1.,s*s/(t*t)*1.0+.012*step(.5,b));vA*=smoothstep(2.,7.5,d);}`;
  const G_HID = `uniform sampler2D tD;uniform vec2 uRes;void hid(){if(gl_FragCoord.z>texture2D(tD,gl_FragCoord.xy/uRes).x)discard;}`;
  const fields = {};
  function field(key, kind, n, box, size) {
    const p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = Math.random(); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random(); s[i] = i / n; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
    const u = { ...FXU, uAmt: uni(0), uBox: uni(new Vector3(...box)), uCt: uni(new Vector3()), uDr: uni(new Vector3()) };
    const m = new THREE.ShaderMaterial({ ...PRE, uniforms: u, vertexShader: `attribute float aS;uniform float uT,uAmt;uniform vec3 uBox,uCt,uDr;varying float vS;${G_PT}
void main(){float h=fract(aS*917.13),g=fract(aS*331.7);vS=h;vec3 p=position*uBox+uDr*(${kind === 2 ? '1.' : '.65+.35*floor(h*3.)'});
${kind === 2 ? 'p+=vec3(sin(uT*.31+h*40.),sin(uT*.43+g*30.)*.4,cos(uT*.27+h*20.))*1.6;' : `p.x+=sin(uT*(.5+g)+h*40.)*${kind ? '.9' : '.45'};p.z+=cos(uT*(.4+h)+g*40.)*.4;`}
p=mod(p-uCt+uBox*.5,uBox)-uBox*.5+uCt;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;pt(mv,${size}*(.45+g*g*1.5));if(aS>uAmt)gl_Position=vec4(9.);}`,
      fragmentShader: `varying float vA,vS;uniform float uT;uniform vec3 uAmb,uSunC,uHor;${G_HID}
void main(){hid();vec2 q=gl_PointCoord*2.-1.;float a;vec3 c;
${kind === 0 ? 'a=smoothstep(1.,.55,length(q))*vA;c=uAmb*.9+uSunC*.28+uHor*.25;' : ''}
${kind === 1 ? 'float r=uT*(1.+vS)+vS*30.;q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;q.y*=1.15+1.5*abs(sin(r*1.7));a=smoothstep(1.,.7,length(q))*min(1.,vA*1.4);c=mix(vec3(.85,.28,.06),vec3(.95,.62,.16),vS)*(uAmb+uSunC*.4);' : ''}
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
vec3 vv=(viewMatrix*vec4(v,0.)).xyz;a.xyz+=vv*position.y*(.75+aS*.5);vec2 sd=normalize(vec2(-vv.y,vv.x));float w=.0085+b;a.xy+=sd*position.x*w;vA=.0085/w*smoothstep(2.,7.,d);gl_Position=projectionMatrix*a;if(aS>uAmt)gl_Position=vec4(9.);}`,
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
    puffs = new THREE.Points(g, new THREE.ShaderMaterial({ ...PRE, uniforms: FXU, vertexShader: `attribute vec4 aC;attribute float aZ;varying vec4 vC;${G_PT}void main(){vC=aC;vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;pt(mv,aZ);if(aZ<=0.)gl_Position=vec4(9.);}`,
      fragmentShader: `varying vec4 vC;varying float vA;uniform vec3 uAmb,uHor;${G_HID}void main(){hid();float a=smoothstep(1.,.0,length(gl_PointCoord*2.-1.))*vA;gl_FragColor=vC.a<0.?vec4(vC.rgb*a*-vC.a,0.):vec4(vC.rgb*(uAmb*.7+uHor*.45)*a*vC.a,a*vC.a);}` })); puffs.frustumCulled = false; fx.add(puffs);
  }
  function puff(x, y, z, vx, vy, vz, life, z0, z1, c, a) { Object.assign(pool[pi = (pi + 1) % PN], { x, y, z, vx, vy, vz, l: life, L: life, z0, z1, c, a }); }
  function stepPuffs(dt) {
    const A = puffs.geometry.attributes, w = U.uWind.value; pool.forEach((p, i) => {
      if (p.l <= 0) { A.aZ.array[i] = 0; return; } p.l -= dt; const t = 1 - p.l / p.L, q = p.a < 0 ? 1.4 : 1; p.x += (p.vx + w * .55 * t * q) * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g) p.vy -= p.g * dt;
      A.position.setXYZ(i, p.x, p.y, p.z); A.aZ.array[i] = mix(p.z0, p.z1, t); A.aC.setXYZW(i, ...p.c, p.a * Math.min(1, t * 7) * (1 - t));
    }); A.position.needsUpdate = A.aC.needsUpdate = A.aZ.needsUpdate = true;
  }

  const POSE = {
    stand: { hy: .9, hl: 0, kl: .04, hr: 0, kr: .04, sl: .08, el: -.25, sr: -.25, er: -.5, ln: .03, hp: 0 },
    sit: { hy: .5, hl: -1.5, kl: 1.45, hr: -1.42, kr: 1.3, sl: -.72, el: -.75, sr: -.62, er: -.85, ln: .16, hp: .08 },
    sip: { hy: .5, hl: -1.5, kl: 1.45, hr: -1.42, kr: 1.3, sl: -.72, el: -.75, sr: -.95, er: -2.0, ln: .02, hp: -.16 },
    kneel: { hy: .5, hl: -1.4, kl: 1.42, hr: .12, kr: 1.5, sl: -.85, el: -.35, sr: -.95, er: -.4, ln: .55, hp: .2 },
    look: { hy: .9, hl: .04, kl: .03, hr: -.08, kr: .1, sl: .05, el: -.2, sr: -1.95, er: -1.75, ln: -.04, hp: -.12 },
  };
  function makeHiker(e) {
    const root = new THREE.Group(), hips = new THREE.Group(), tor = new THREE.Group(), head = new THREE.Group(), M = A.m.bare, j = e.jacket, dk = '#2b3440', skin = '#e7b48e';
    const me = (parts, p) => { const m = new THREE.Mesh(build(parts), M); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    root.add(hips); hips.add(tor); tor.add(head); head.position.y = .7; head.scale.setScalar(1.18); me([[rbox(.38, .24, .27, 3.4), dk, [0, .02, 0]]], hips);
    me([[rbox(.42, .58, .29, 3.2), j, [0, .33, 0]], [rbox(.4, .1, .28, 4), shade(j, .62), [0, .07, 0]], [rbox(.05, .5, .3, 4), shade(j, .5), [0, .34, .01]], [rbox(.38, .5, .24, 4), '#3f5a4a', [0, .4, -.24]], [rbox(.3, .2, .12, 4), '#4d6d59', [0, .3, -.38]], [new THREE.CapsuleGeometry(.085, .34, 5, 12), '#d8b06a', [0, .72, -.24], [0, 0, Math.PI / 2]], [rbox(.05, .46, .04), '#2f4438', [-.13, .4, .145]], [rbox(.05, .46, .04), '#2f4438', [.13, .4, .145]], [new THREE.TorusGeometry(.11, .055, 8, 16), e.hat, [0, .6, .01], [Math.PI / 2, 0, 0]], [rbox(.08, .24, .05), e.hat, [.08, .5, .15], [0, 0, .15]]], tor);
    me([[sph(.145, 18), skin, [0, .09, .01], [0, 0, 0], [1, 1.08, 1]], [new THREE.SphereGeometry(.163, 18, 10, 0, 6.3, 0, 1.55), e.hat, [0, .12, -.01], [-.12, 0, 0]], [new THREE.TorusGeometry(.15, .036, 8, 20), shade(e.hat, .8), [0, .13, 0], [Math.PI / 2 - .12, 0, 0]], [sph(.058), '#f4ede0', [0, .32, -.03]], [sph(.024, 8), '#d99a78', [0, .07, .155]], [rbox(.085, .055, .05), '#22282e', [0, .165, .165]]], head);
    const lens = new THREE.Mesh(sph(.026, 8), new THREE.MeshBasicMaterial({ color: 0x222222 })); lens.position.set(0, .165, .195); head.add(lens);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.75, 6.5, 28, 1, true).translate(0, -3.25, 0).rotateX(-Math.PI / 2 + .29), new THREE.ShaderMaterial({ uniforms: { uLi: U.uLi }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float d;varying vec3 n,v;void main(){d=length(position)/6.7;vec4 mv=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}', fragmentShader: 'varying float d;varying vec3 n,v;uniform float uLi;void main(){float a=pow(abs(dot(normalize(n),v)),1.6)*pow(max(0.,1.-d),1.7)*.16*uLi/3.;gl_FragColor=vec4(vec3(1.,.86,.6)*a,1.);}' })); cone.position.copy(lens.position); head.add(cone);
    const limb = (x, y, len, r, c1, c2, end, par) => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(x, y, 0); b.position.y = -len; me([[cap(r, len - r * .6), c1, [0, -len / 2, 0]]], a); me([[cap(r * .88, len - r), c2, [0, -len / 2, 0]], [sph(r * .99, 12), c2, [0, 0, 0]], ...end(len)], b); a.add(b); par.add(a); return [a, b]; };
    const boot = l => [[rbox(.135, .13, .27, 3.4), '#5a3b2a', [0, -l - .01, .045]], [rbox(.14, .035, .28, 4), '#2a2320', [0, -l - .065, .045]], [cyl(.085, .08, .09), '#d9cbb4', [0, -l + .08, 0]]], hand = l => [[sph(.062, 10), shade(e.hat, .85), [0, -l - .02, 0]]];
    const [hl, kl] = limb(-.105, 0, .42, .104, dk, shade(dk, .9), boot, hips), [hr, kr] = limb(.105, 0, .42, .104, dk, shade(dk, .9), boot, hips), [sl, el] = limb(-.255, .54, .27, .072, j, j, hand, tor), [sr, er] = limb(.255, .54, .27, .072, j, j, hand, tor);
    sl.rotation.z = -.12; sr.rotation.z = .12;
    const pole = me([[cyl(.011, .011, 1.12, 6), '#c9ced2', [0, -.42, 0]], [cyl(.02, .02, .13, 8), '#222', [0, .1, 0]], [cyl(.045, .045, .012, 10), '#222', [0, -.9, 0]]], er); pole.position.set(0, -.29, .03);
    const cup = me([[cyl(.045, .04, .1, 12), '#d9dee2', [0, 0, 0]]], er); cup.position.set(0, -.33, .06); cup.visible = false;
    const packLamp = new THREE.Mesh(sph(.05, 10), new THREE.MeshBasicMaterial({ color: 0x332211 })); packLamp.position.set(.2, .22, -.3); tor.add(packLamp);
    const cur = { ...POSE.stand };
    return { root, head, lens, packLamp, cur, pole, cup, apply(ph, amt) {
      const s = Math.sin(ph), c = Math.cos(ph), g = cur, w = amt; hips.position.y = g.hy + w * (.022 * Math.cos(2 * ph) - .035); hips.rotation.z = w * .03 * s;
      hl.rotation.x = g.hl - w * .46 * s; hr.rotation.x = g.hr + w * .46 * s; kl.rotation.x = g.kl + w * (.1 + .8 * Math.pow(Math.max(0, c), 1.4)); kr.rotation.x = g.kr + w * (.1 + .8 * Math.pow(Math.max(0, -c), 1.4));
      sl.rotation.x = g.sl + w * .42 * s; sr.rotation.x = g.sr - w * .3 * s; el.rotation.x = g.el - w * .2; er.rotation.x = g.er - w * .15; pole.rotation.x = -(g.sr + g.er + g.ln) + w * .28 * s + .1; tor.rotation.x = g.ln + w * .1; tor.rotation.y = w * .07 * s; head.rotation.x = g.hp - w * .08;
    } };
  }
  const flameU = { ...U, uF: uni(0) };
  function makeFire() {
    const g = new THREE.Group(), st = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; st.push([A.rock[i & 1], '#7d7d82', [Math.cos(a) * .42, .04, Math.sin(a) * .42], [0, a * 3, 0], .12 + .03 * (i % 3)]); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; st.push([cyl(.035, .045, .62, 7), i % 2 ? '#4a2f22' : '#5c3b29', [Math.cos(a) * .12, .2, Math.sin(a) * .12], [Math.sin(a) * .75, 0, -Math.cos(a) * -.75]]); }
    st.push([cyl(.2, .21, 1.35, 12), '#6b4a38', [-1.12, .2, -.05], [Math.PI / 2, 0, .0]], [cyl(.17, .17, 1.37, 12), '#c79f73', [-1.12, .2, -.05], [Math.PI / 2, 0, 0]]);
    const m = new THREE.Mesh(build(st), A.m.bare); m.castShadow = m.receiveShadow = true; g.add(m);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.6).translate(0, .72, 0), new THREE.ShaderMaterial({ uniforms: flameU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);gl_Position=projectionMatrix*(c+vec4(position.xy,.25,0.));}',
      fragmentShader: `varying vec2 vUv;uniform float uT,uF;${G_NOISE}void main(){vec2 p=vec2(vUv.x-.5,vUv.y);float n=vn(vec3(p.x*5.,p.y*3.4-uT*2.6,uT*.7))*.65+vn(vec3(p.x*11.,p.y*7.-uT*4.4,uT))*.35;p.x+=(n-.5)*.34*p.y*1.6;float w=.25*uF*(1.-p.y*.9)*smoothstep(-.05,.18,p.y)+.001;float b=smoothstep(1.,.0,abs(p.x)/w);float t=b*smoothstep(uF*.98,.08,p.y+(1.-n)*.42);vec3 c=mix(vec3(1.4,.16,.02),vec3(2.6,1.0,.18),smoothstep(.1,.6,t));c=mix(c,vec3(3.4,2.5,1.2),smoothstep(.62,1.,t));gl_FragColor=vec4(c*t*uF*1.7,1.);}` })); fl.renderOrder = 3; g.add(fl); return g;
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
  const on = {}, lv = { rain: 0, snow: 0, wind: 0, mist: 0, fireflies: 0, aurora: 0, fire: 0, night: 0, sea: 0, stream: 0, lamp: 0 }; let nextEv = 14, onSay = () => { }, onStep = () => { }, onCue = () => { };
  function force(k) {
    if (k === 'rain' && U.uBase.value > .5) k = 'snow';
    if (k === 'campfire') { if (!hk.act && T0.focus && !world.blocked(hk.x, world.T(hk.x) - 5, 1.1)) beginRest(rnd(...EV.campfire.d)); else return false; }
    else { for (const n of EV[k].not || []) delete on[n]; on[k] = rnd(...EV[k].d); if (k === 'birds') bird.t = 0; if (k === 'visitor') startVisitor(); if (EV[k].night && lv.night < .5) on.night = Math.max(on.night || 0, on[k] + 6); }
    onSay(k === 'visitor' && world.e.id === 'winter' ? 'A fox stops by' : EV[k].say); onCue(k); return true;
  }
  function schedule(dt) {
    for (const k in on) if ((on[k] -= dt) <= 0) delete on[k];
    if ((nextEv -= dt) > 0) return; nextEv = rnd(45, 105); const w = world.e.weather, p = hk.x / world.total, list = [];
    for (const k in w) { const v = typeof w[k] === 'function' ? w[k](p) : w[k], E = EV[k]; if (!v || on[k] || (E.night && lv.night < .6) || (E.not || []).some(n => on[n]) || (k === 'birds' && lv.night > .5)) continue; if (k === 'campfire' && (!T0.focus || !T0.run || hk.act || T0.left < 480 || world.blocked(hk.x, world.T(hk.x) - 5, 1.1))) continue; list.push([k, v]); }
    let r = Math.random() * list.reduce((a, b) => a + b[1], 0); for (const [k, v] of list) if ((r -= v) <= 0) { force(k); break; }
  }

  const T0 = { focus: false, brk: false, run: false, idle: true, left: 0, frac: 0, round: 0, last: false, tx: 0 };
  const hk = { x: 0, off: 0, ph: 0, yaw: 1.57, act: null, idleT: 6, walkAmt: 0, halt: 0 }; let hiker, fire, visitor, bird = { t: -1 }, birdMesh, vis = { t: -1 }, far = new Vector3();
  const sunLit = new Color(), P0 = { a: [new Color(), new Color(), new Color(), new Color(), new Color(), new Color()], n: [1, 1, .01, 0], dir: new Vector3(0, 1, 0), ld: new Vector3(0, 1, 0), first: true };
  const vs = a => a.map(q => new Vector3(...q).normalize()), DIRS = vs([[.72, .16, -.62], [-.55, .74, .22], [.40, .13, -.80], [-.45, .5, -.25], [.42, .52, -.55]]), LDIR = vs([[.82, .34, -.22], [-.55, .74, .22], [.86, .36, -.08], [-.45, .6, .05], [.5, .6, -.35]]);
  const KEYS = [[0, 0], [.13, 1], [.42, 1], [.52, 2], [.63, 3], [.73, 4], [.91, 4], [1, 0], [1.13, 1], [1.4, 1]];
  const curve = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], cl((x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]))); return pts[pts.length - 1][1]; };
  function hour() {
    if (on.night) return .8; if (T0.idle) return world.e.hero; const f = T0.frac;
    if (T0.brk) return T0.last ? mix(.985, 1.035, f) : mix(.8, 1.02, f * f);
    return T0.last ? curve([[0, .03], [.3, .45], [.5, .68], [.86, .9], [1, 1]], f) : curve([[0, .03], [.42, .46], [.68, .66], [1, .8]], f);
  }
  function light(dt) {
    const h = hour(); let i = 1; while (h > KEYS[i][0]) i++; const [a, b] = [KEYS[i - 1], KEYS[i]], k = sm(0, 1, (h - a[0]) / (b[0] - a[0])), A1 = world.e.pal[a[1]], B = world.e.pal[b[1]], e = P0.first ? 1 : ease(.55, dt); P0.first = false;
    [0, 1, 2, 3, 5, 6].forEach((c, q) => P0.a[q].lerp(_c.set(A1[c]).lerp(sunLit.set(B[c]), k), e)); [4, 7, 8, 9].forEach((c, q) => P0.n[q] += (mix(A1[c], B[c], k) - P0.n[q]) * e);
    P0.dir.lerp(_v.copy(DIRS[a[1]]).lerp(DIRS[b[1]], k), e).normalize(); P0.ld.lerp(_v.copy(LDIR[a[1]]).lerp(LDIR[b[1]], k), e).normalize();
    const nk = r => r === 4 ? 1 : r === 3 ? .45 : 0, nt = mix(nk(a[1]), nk(b[1]), k); lv.night += (nt - lv.night) * e;
    const [hor, mid, zen, sc, hs, hg] = P0.a, dull = Math.max(lv.rain * .75, lv.snow * .45, lv.mist * .5);
    U.uHor.value.copy(hor).lerp(hs, dull * .5).multiplyScalar(1 - .16 * lv.rain); U.uMid.value.copy(mid).lerp(hs, dull * .35).multiplyScalar(1 - .2 * lv.rain); U.uZen.value.copy(zen).multiplyScalar(1 - .15 * lv.rain);
    sun.color.copy(sc); sun.intensity = P0.n[0] * (1 - .72 * dull); U.uSunC.value.copy(sc).multiplyScalar(P0.n[0] * .3 * (1 - .85 * dull) * (1 - .75 * lv.night)); U.uSun.value.copy(P0.dir);
    hemi.color.copy(hs); hemi.groundColor.copy(hg); hemi.intensity = P0.n[1] * (1 + .5 * dull); U.uAmb.value.copy(hs).multiplyScalar(P0.n[1] * .5);
    U.uFog.value = P0.n[2] * (1 + .55 * dull); U.uLit.value = Math.max(P0.n[3], dull * .7); U.uNight.value = lv.night * (1 - dull); U.uMist.value = lv.mist * .72; U.uAurora.value = lv.aurora * lv.night; U.uGold.value = mix(.62, 1.5, sm(0, 1, lv.night)) * (T0.idle ? .4 : 1);
    PU.uExp.value = mix(1.04, 1.32, lv.night);
  }
  function beginRest(dur) { const x = hk.x; hk.act = { x, dur, t: 0, st: 0 }; }
  function walkTo(tx, dt) { const d = tx - hk.x, m = Math.min(Math.abs(d), PACE * 1.45 * dt); hk.x += Math.sign(d) * m; return m; }
  function stepHiker(dt) {
    const w = world, act = hk.act, campX = (T0.round + 1) * w.L, prev = [hk.x, w.T(hk.x) + hk.off * -4.9]; let pose = 'stand', face = null, hy = null;
    if (act) {
      act.t += dt; const camp = act.dur === Infinity, over = camp ? !T0.brk || (T0.left < 15 && !T0.last) : act.t > act.dur || !T0.focus; fire.position.set(act.x + 1.05, w.h(act.x + 1.05, w.T(act.x) - 4.9) + .02, w.T(act.x) - 4.9); fire.visible = true;
      fire.scale.setScalar(camp ? 1 : act.st === 9 ? Math.max(.001, fire.scale.x - (act.st === 9 && hk.off < .6 ? dt * .8 : 0)) : Math.min(1, fire.scale.x + dt * .7));
      if (act.st === 0) { hk.off = Math.min(1, hk.off + dt * .16); if (hk.off >= 1) { act.st = 1; act.k = 0; } }
      else if (act.st === 1) { act.k += dt; pose = act.k > .4 && act.k < 7 ? 'kneel' : 'sit'; face = [1, .12]; if (act.k > 3.4 && !act.lit) { act.lit = true; onCue('match'); } if (act.k > 7.6) act.st = 2; if (over) act.st = 3; }
      else if (act.st === 2) { pose = Math.sin(act.t * .19) > .82 ? 'sip' : 'sit'; face = [1, .12]; if (over) { act.st = 3; act.k = 0; act.lit = false; for (let i = 0; i < 9; i++) puff(fire.position.x, fire.position.y + .3, fire.position.z, rnd(-.15, .15), rnd(.4, .9), 0, 4, .4, 1.8, [.8, .85, .9], .3); } }
      else if (act.st === 3) { act.k += dt; if (act.k > 1.6) act.st = 9; }
      else { hk.off = Math.max(0, hk.off - dt * .16); if (hk.off <= 0) { hk.act = null; } }
    } else {
      if (T0.brk) { walkTo(campX, dt); if (Math.abs(campX - hk.x) < .05 && T0.left > 25) beginRest(Infinity); }
      else if (T0.focus && T0.run && !hk.halt) walkTo(Math.max(T0.tx, hk.x), dt);
      hk.idleT -= dt; if (hk.idleT < 0) { if (hk.halt) { hk.halt = 0; hk.idleT = rnd(50, 130); } else if (!T0.focus || !T0.run || T0.left > 120) { hk.halt = 1; hk.idleT = rnd(5, 9); } } if (on.star && lv.night > .5) hk.halt = 1; if (hk.halt) { pose = 'look'; face = [.55, -1]; }
      const near = w.camps.find(c => c.k && Math.abs(c.x - hk.x) < 70); if (near) { fire.visible = true; fire.scale.setScalar(1); fire.position.set(near.x + 1.05, w.h(near.x + 1.05, w.T(near.x) - 4.9) + .02, w.T(near.x) - 4.9); } else { fire.visible = false; fire.scale.setScalar(.001); }
    }
    const z = w.T(hk.x) + hk.off * -4.9, dx = hk.x - prev[0], dz = z - prev[1], ds = Math.hypot(dx, dz), v = ds / Math.max(dt, .001), moving = v > .06;
    hk.walkAmt += ((moving ? 1 : 0) - hk.walkAmt) * ease(6, dt); if (moving) { const b = Math.floor(hk.ph / Math.PI); hk.ph += ds * Math.PI * 2 / 1.24; if (Math.floor(hk.ph / Math.PI) !== b) onStep(U.uBase.value > .5 || U.uSnow.value > .4, U.uWet.value); }
    if (moving) pose = 'stand'; const tp = POSE[pose], e = ease(pose === 'sit' ? 2.6 : 3.4, dt); for (const k in tp) hiker.cur[k] += (tp[k] - hiker.cur[k]) * e; hiker.cup.visible = pose === 'sip' || (act && act.st === 2); hiker.pole.visible = !act || act.st === 0 || act.st === 9;
    const yawT = face && !moving ? Math.atan2(face[0], face[1]) : moving ? Math.atan2(dx, dz) : hk.yaw; let q = yawT - hk.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); hk.yaw += q * ease(3.2, dt);
    hiker.apply(hk.ph, hk.walkAmt); const gy = mix(w.Y(hk.x), w.h(hk.x, z), sm(.12, .5, hk.off)); hiker.root.position.set(hk.x, gy, z); hiker.root.rotation.y = hk.yaw;
    hiker.head.rotation.y = vis.t > 0 && vis.t < 40 ? cl(Math.atan2(visitor.g.position.x - hk.x, visitor.g.position.z - z) - hk.yaw, -1.1, 1.1) * .8 : Math.sin(U.uT.value * .23) * .28 * (moving ? .8 : .4);
    const fireOn = act && act.lit && act.st < 3 ? 1 : 0; lv.fire += (fireOn - lv.fire) * ease(fireOn ? .5 : 1.3, dt); flameU.uF.value = lv.fire;
    const lampOn = lv.night > .62 && !(act && act.st > 0 && act.st < 9) ? 1 : 0; if (lampOn !== hk.lamp) { if (hk.lamp !== undefined) onCue('lamp'); hk.lamp = lampOn; } lv.lamp += (lampOn - lv.lamp) * ease(5, dt);
    hiker.root.updateMatrixWorld(true); hiker.lens.getWorldPosition(U.uLp.value); hiker.lens.getWorldDirection(U.uLd.value); U.uLd.value.y -= .3; U.uLd.value.normalize(); U.uLi.value = lv.lamp * 2.6; hiker.lens.material.color.setRGB(.1 + 9 * lv.lamp, .1 + 7.6 * lv.lamp, .1 + 5 * lv.lamp);
    const pl = .06 + .94 * Math.max(sm(.15, .6, lv.night), world.e.ice ? .55 : 0); hiker.packLamp.material.color.setRGB(5.5 * pl, 2.7 * pl, .8 * pl); hiker.packLamp.getWorldPosition(_v); U.uGl.value[NG - 1].set(_v.x, _v.y + .15, _v.z + .75, 1.15 * pl * (1 - .6 * lv.fire));
    if ((U.uBase.value > .5 || lv.night > .5) && Math.random() < dt * 1.1) { const p = U.uLp.value, d = U.uLd.value; puff(p.x + d.x * .08, p.y - .1, p.z + d.z * .08, d.x * .22, .1, d.z * .22, 1.7, .07, .42, [1, 1, 1], .22); }
    U.uHx.value = act && hk.off > 0 ? act.x : hk.x;
  }
  function startVisitor() { vis = { t: 0, x: hk.x + 7.5, d: -5 - Math.random() }; let n = 0; while (world.blocked(vis.x, world.T(vis.x) + vis.d, 1) && n++ < 12) vis.x += 2; }
  function stepAnimals(dt) {
    if (bird.t >= 0) { bird.t += dt; const u = bird.t / 24, c = cam.position; birdMesh.visible = u < 1; if (u >= 1) bird.t = -1; const a = mix(-46, 62, u); birdMesh.position.set(c.x + a, U.uGround.value + 6 + Math.sin(u * 3.1) * 3.2, c.z - 42 - u * 24); birdMesh.rotation.set(-.05, Math.PI / 2 + .24, 0); }
    const v = visitor; if (vis.t < 0) { v.g.visible = false; return; } vis.t += dt; const t = vis.t, go = t > 34 ? t - 34 : 0; const inn = Math.min(1, t / 7), sp = go ? 1.5 : t < 7 ? .85 : 0; const x = vis.x + (1 - inn) * 5 + go * 1.1, z = world.T(vis.x) + vis.d - (1 - inn) * 3 - go * 1.2; v.g.visible = t < 48; if (t >= 48) vis.t = -1;
    v.g.position.set(x, world.h(x, z) - .02, z); const yw = go ? 2.3 : t < 7 ? -1 : -.75; vis.yaw = vis.yaw === undefined ? yw : vis.yaw + (yw - vis.yaw) * ease(2, dt); v.g.rotation.y = vis.yaw; v.legs.forEach((l, i) => l.rotation.x = sp ? Math.sin(t * 7 * sp + (i % 3 ? 3.14 : 0)) * .42 : l.rotation.x * .9);
    const up = go || (t > 15 && t < 25) || t < 7; v.neck.rotation.x += ((up ? 0 : 1.75) - v.neck.rotation.x) * ease(2.2, dt);
  }
  const lights = []; let lightT = 0;
  function stepLights(dt) {
    if ((lightT -= dt) < 0) { lightT = .4; lights.length = 0; for (const l of world.lights()) { const d = Math.hypot(l[0] - hk.x - 3, (l[2] - world.T(hk.x)) * .8); if (d < 62) lights.push([d, l]); } lights.sort((a, b) => a[0] - b[0]); }
    const g = U.uGl.value, lit = U.uLit.value, t = U.uT.value, f = fire.position, fl = .86 + .1 * Math.sin(t * 11) + .08 * Math.sin(t * 17.3) + .06 * Math.sin(t * 29); g[0].set(f.x + .05 * Math.sin(t * 13), f.y + .75, f.z + .1, lv.fire * 8.5 * fl);
    const mx = lights.length >= NG - 1 ? lights[NG - 2][0] : 62; for (let i = 1; i < NG - 1; i++) { const l = lights[i - 1]; if (l) g[i].set(l[1][0], l[1][1], l[1][2], l[1][3] * lit * (.95 + .05 * Math.sin(t * 3 + i * 9)) * (1 - sm(mx * .75, mx, l[0]))); else g[i].w = 0; }
  }
  let smokeT = 0, sparkT = 0;
  function stepWeather(dt) {
    for (const k of ['rain', 'snow', 'wind', 'mist', 'fireflies', 'aurora']) lv[k] += ((on[k] ? 1 : 0) - lv[k]) * ease(on[k] ? .28 : .2, dt);
    const base = { winter: .34, coast: .26, autumn: .34 }[world.e.id], gust = .5 + .5 * noise(U.uT.value * .11, 3); U.uWind.value = base * (.6 + .8 * gust) + lv.wind * (1.1 + 1.3 * gust) + lv.rain * .3;
    const sn = U.uSnow; sn.value = cl(sn.value + (lv.snow > .3 ? lv.snow / 75 : -1 / 260) * dt); U.uWet.value += (lv.rain - U.uWet.value) * ease(lv.rain > U.uWet.value ? .06 : .02, dt);
    const c = cam.position, set = (k, amt, vy, dx, cx = 0, cy = 1, cz = -17) => { const f = fields[k]; f.o.visible = amt > .004; f.u.uAmt.value = amt; if (f.u.uCt) f.u.uCt.value.set(c.x + cx, c.y + cy, c.z + cz); if (f.u.uDr) { const d = f.u.uDr.value; d.y -= vy * dt; d.x += dx * dt; } }, wi = U.uWind.value;
    set('snow', Math.max(world.e.ice ? .24 : U.uBase.value * .12, lv.snow), .95 + lv.snow * .35, wi * 1.5); set('rain', lv.rain, 0, 0, 2, 0, -20);
    set('leaf', world.e.id === 'autumn' ? cl(.22 + lv.wind * .78) : world.e.id === 'coast' ? lv.wind * .16 : 0, .55, wi * 1.9); const ff = fields.fly; ff.o.visible = lv.fireflies * lv.night > .02; ff.u.uAmt.value = lv.fireflies * lv.night; ff.u.uCt.value.set(hk.x + 3, U.uGround.value + 1.9, world.T(hk.x) - 6);
    if ((smokeT -= dt) < 0) { smokeT = .16; for (const s of world.smokes()) if (Math.abs(s[0] - hk.x) < 55 && Math.random() < .34) puff(s[0] + rnd(-.1, .1), s[1], s[2] + rnd(-.1, .1), rnd(-.05, .05), rnd(.75, 1.05), 0, rnd(5, 8), .55, 3.2, [.95, .98, 1], .17); if (lv.fire > .3 && Math.random() < .5) { const f = fire.position; puff(f.x, f.y + 1.1, f.z, rnd(-.08, .08), rnd(.6, .9), 0, rnd(3, 5), .3, 1.7, [.7, .72, .76], .13); } }
    if (lv.fire > .3 && (sparkT -= dt) < 0) { sparkT = rnd(.05, .3); const f = fire.position; puff(f.x + rnd(-.12, .12), f.y + .45, f.z, rnd(-.3, .3), rnd(.9, 2), rnd(-.2, .2), rnd(.8, 2), .035, .012, [3.4, 1.3, .3], -1.6); }
    if (lv.rain > .3) for (let i = 0; i < 3; i++) if (Math.random() < lv.rain * dt * 40) { const x = hk.x + rnd(-13, 17), z = world.T(x) + rnd(-9, 6), y = world.h(x, z); puff(x, y + .05, z, 0, .5, 0, .28, .05, .16, [1, 1, 1], .35); }
    U.uStar.value.x = cl(1 - ((on.star || 0) - 1.5) / 2.2); U.uStar.value.y = on.star > 1.5 && on.star < 3.7 ? Math.sin(U.uStar.value.x * Math.PI) * lv.night : 0;
    lv.sea = world.e.sea ? 1 - sm(world.L * .3, world.L * .8, hk.x) : 0; lv.stream = 1 - sm(3, 34, world.near('rivers', hk.x)); lv.lake = 1 - sm(4, 26, world.near('lakes', hk.x));
  }
  const VIEW = { walk: [-3.6, 10.2, 27.5, 4.4, 2.9, -9], idle: [-2.2, 8.2, 28.5, 1.6, .2, -8], camp: [2.6, 4.3, 16.5, 1.7, 1.1, -10], top: [.6, 6.6, 20, 1.9, 2.9, -10], sky: [-3, 6.2, 28, 4.5, 7.0, -9], tall: [-1, 9.5, 33, .8, 3.4, -8] };
  const cv = [...VIEW.idle], eye = new Vector3(), look = new Vector3(); let camSnap = true;
  function stepCam(dt) {
    const near = hk.act && hk.act.st > 0 && hk.act.st < 9, key = near ? T0.brk && T0.last ? 'top' : 'camp' : (on.aurora > 6 || on.star) && lv.night > .5 ? 'sky' : T0.idle ? 'idle' : 'walk', V = cam.aspect < 1 && !near ? VIEW.tall : key === 'idle' && world.e.idle || VIEW[key], k = camSnap ? 1 : ease(near ? .4 : .5, dt); V.forEach((v, i) => cv[i] += (v - cv[i]) * k);
    const x = hk.x, z = world.T(x), y = world.Y(x), t = U.uT.value, s = calm ? 0 : 1, f = camSnap ? 1 : ease(1.6, dt); far.lerp(_v.set(x, y, z * .85 + world.T(x + 6) * .15), f); camSnap = false;
    eye.set(far.x + cv[0] + s * Math.sin(t * .05) * 1.4, far.y + cv[1] + s * Math.sin(t * .071) * .35, far.z + cv[2]); eye.y = Math.max(eye.y, world.h(eye.x, eye.z) + 2.4); look.set(far.x + cv[3], far.y + cv[4], far.z + cv[5]); cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld();
    _v.copy(hiker.root.position); _v.y += 1; _v.applyMatrix4(cam.matrixWorldInverse); PU.uFoc.value = -_v.z; _v.applyMatrix4(cam.projectionMatrix); PU.uC.value.set(cl(_v.x * .5 + .5, .3, .7), cl(_v.y * .5 + .56, .3, .62));
    const q = 84 / 2048; sun.target.position.set(Math.round((far.x + 6) / q) * q, y, Math.round((far.z - 9) / q) * q); sun.position.copy(sun.target.position).addScaledVector(P0.ld, 90);
    sky.position.copy(cam.position);
  }
  let sky, last = 0, acc = 0, slow = 0, warm = 0;
  function sim(now) {
    let dt = (now - last) / 1000; if (dt < .012 || !world) return 0; last = now; dt = Math.min(dt, 1);
    const ts = api.speed; U.uT.value += dt * ts;
    if (Math.abs(T0.tx - hk.x) > 160 && !hk.act && T0.focus) pendingJump = true;
    if (pendingJump) { fadeTo = 1; if (fade > .97) { pendingJump = false; hk.x = T0.tx; hk.off = 0; hk.act = null; lv.fire = 0; camSnap = true; fadeTo = 0; if (T0.brk && T0.left > 25) { hk.off = 1; hk.act = { x: hk.x, dur: Infinity, t: 8, st: 2, lit: true }; } } }
    fade += (fadeTo - fade) * ease(fadeTo ? 5 : 1.6, dt); PU.uFade.value = fade;
    schedule(dt * ts); light(dt); stepWeather(dt); stepHiker(dt); stepAnimals(dt); stepCam(dt); world.update(hk.x, cam.position); stepLights(dt); stepPuffs(dt); return dt;
  }
  const api = {
    speed: 1, VIEW, draw, T0, hk, lv, on, force, ENVS, EV, U, PU, get world() { return world; }, get fps() { return api._f; }, get gl() { return R3; }, get drawn() { return acc; },
    init(canvas) {
      R3 = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); R3.toneMapping = THREE.NoToneMapping; R3.shadowMap.enabled = true; R3.shadowMap.autoUpdate = false; R3.shadowMap.type = THREE.PCFSoftShadowMap; R3.info.autoReset = true;
      scene = new THREE.Scene(); fx = new THREE.Scene(); cam = new THREE.PerspectiveCamera(FOV, 1.7, NEAR, FAR); hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; const s = sun.shadow; s.mapSize.set(2048, 2048); Object.assign(s.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 5, far: 190 }); s.bias = -.0006; s.normalBias = .06; s.radius = 3; scene.add(hemi, sun, sun.target);
      assets(); sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -5; scene.add(sky); starField(); field('snow', 0, 2600, [54, 26, 50], '.105'); field('leaf', 1, 170, [46, 18, 40], '.17'); field('fly', 2, 80, [34, 4.6, 22], '.16'); rainField(); initPuffs();
      fire = makeFire(); fire.visible = false; birdMesh = makeBirds(); scene.add(fire, birdMesh); resize(); addEventListener('resize', resize);
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
    },
    set(i, L, R) {
      const e = ENVS[i]; if (world) world.dispose(); for (const o of [hiker?.root, visitor?.g]) if (o) { scene.remove(o); o.traverse(m => { m.geometry?.dispose(); if (m.material && m.material !== A.m.bare) m.material.dispose(); }); } world = World(e, L, R); scene.add(world.group); hiker = makeHiker(e); visitor = makeVisitor(e); scene.add(hiker.root, visitor.g); PU.uTint.value.set(e.deep);
      for (const k in on) delete on[k]; for (const k in lv) if (k !== 'night') lv[k] = 0; bird.t = vis.t = -1; U.uSnow.value = 0; P0.first = true; fade = 1; fadeTo = 0; pendingJump = false; hk.act = null; hk.off = 0; hk.halt = 0; hk.x = T0.tx; camSnap = true; nextEv = 14; far.set(hk.x, world.Y(hk.x), world.T(hk.x)); cam.position.set(hk.x, 9, 27);
      if (T0.brk && T0.left > 25) { hk.off = 1; hk.act = { x: hk.x, dur: Infinity, t: 8, st: 2, lit: true }; }
    },
    jump() { pendingJump = true; }, sim, on_(o) { onSay = o.say || onSay; onStep = o.step || onStep; onCue = o.cue || onCue; },
    frame(now, full) {
      const need = full ? 13 : 29; if (now - acc < need) return false; const gap = now - acc; acc = now; const dt = sim(now); if (!dt) return false; draw();
      api._f = mix(api._f || 30, 1000 / gap, .05); warm++;
      if (warm > 60 && gap < 400) { slow = gap > 46 ? slow + gap / 46 : Math.max(0, slow - .5); if (slow > 45 && scale > .5) { scale *= .82; slow = 0; warm = 45; resize(); } } return true;
    }, get scale() { return scale; },
  };
  return api;
})();
