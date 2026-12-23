'use strict';
const NEAR = 1.5, FAR = 760;
const PU = { tS: uni(null), tD: uni(null), tH: uni(null), tB: uni(null), tF: uni(null), tL: uni(null), uRes: uni(new Vector2()), uPx: uni(new Vector2()), uFoc: uni(28), uAp: uni(.0150), uMx: uni(.0155), uC: uni(new Vector2(.5, .4)), uFade: uni(1), uTint: uni(new Color()), uT: U.uT, uExp: uni(1), uPxH: uni(1), uCam: uni(new Vector3()), uAsp: uni(1.7), tA: uni(null), tR: uni(null), uTan: uni(.3), uSunAt: uni(new Vector2()), uRay: uni(new Color()), uReach: uni(.5), uBig: uni(0), uWin: uni(new Vector2(1, 1)), uDeep: uni(new Color()), uShade: uni(new Vector3()) };
const G_COC = `uniform float uFoc,uAp,uMx;float cocD(float d){float x=(d-uFoc)/d;x=sign(x)*max(abs(x)-.05,0.);return clamp(x*uAp,-uMx,uMx);}`;
const G_LOOK = `uniform sampler2D tF,tL,tR;uniform float uFade,uExp,uAsp;uniform vec3 uTint,uDeep,uShade,uRay;uniform vec2 uWin;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 grade(vec3 c,vec3 b,vec2 uv){c=mix(c,b*.42,.07)+max(b*.42-.95,0.)*.2+textureLod(tR,uv,0.).rgb*uRay;c*=uExp;
vec2 q=(uv-.5)*vec2(min(uAsp,1.8)*.62,1.);c*=1.-.62*smoothstep(.25,1.,length(q)*1.18);
c=aces(c*.82);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.2);c=mix(c,c*c*(3.-2.*c),.45);c+=uTint*.05*(1.-l)*(1.-l);c=pow(max(c,0.),vec3(1./2.2));return mix(c,uTint*.55,uFade);}
float ramp(float a,float b,float x){return clamp((x-a)/(b-a),0.,1.);}
float shade(vec2 uv){vec2 p=vec2(uv.x,1.-uv.y);float t=length(p*uWin/max(vec2(620.,560.),uWin*vec2(.56,.82)));
float a=uShade.x*(.84-.32*ramp(0.,.46,t)-.52*ramp(.46,1.,t)),b=uShade.y*mix(.66*ramp(.52,.74,p.y)+.30*ramp(.74,1.,p.y),.78*ramp(.66,1.,p.y),uShade.z);return 1.-(1.-a)*(1.-b);}
`;
const Post = (() => {
  let R3, W = 1, H = 1;
  const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsq.frustumCulled = false; fsScene.add(fsq);
  const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const fs = (f, o = {}) => new THREE.ShaderMaterial({ uniforms: PU, vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + f, depthTest: false, depthWrite: false, ...o });
  const G_VIEW = `uniform sampler2D tD;uniform float uAsp,uTan;float dist(vec2 uv){return ${(NEAR * FAR).toFixed(1)}/(${FAR.toFixed(1)}-${(FAR - NEAR).toFixed(1)}*textureLod(tD,uv,0.).x);}
vec3 at(vec2 uv){float d=dist(uv);return vec3((uv*2.-1.)*vec2(uAsp,1.)*uTan*d,-d);}`;
  const mAo = fs(`uniform vec2 uPx;${G_VIEW}void main(){vec3 p=at(vUv);float d=-p.z;if(d>110.){gl_FragColor=vec4(1.);return;}
vec3 a=at(vUv+vec2(uPx.x,0.))-p,b=p-at(vUv-vec2(uPx.x,0.)),dx=abs(a.z)<abs(b.z)?a:b;a=at(vUv+vec2(0.,uPx.y))-p;b=p-at(vUv-vec2(0.,uPx.y));vec3 dy=abs(a.z)<abs(b.z)?a:b,n=cross(dx,dy);n/=max(length(n),1e-9);
float t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;
for(int i=0;i<18;i++){float f=(float(i)+.5)/18.,g=t+float(i)*2.39996,R=i<11?.55:2.4;vec3 q=at(vUv+vec2(cos(g)/uAsp,sin(g))*sqrt(f)*R/(d*uTan*2.))-p;float l=dot(q,q);s+=max(0.,dot(q,n)-.012*sqrt(d))/(l/R+.06)*max(0.,1.-l/(R*R*1.6));}
gl_FragColor=vec4(vec3(mix(1.,max(0.,1.-s*.27),smoothstep(110.,45.,d))),1.);}`);
  const mAoBlur = fs(`uniform sampler2D tA;uniform vec2 uPx;${G_VIEW}void main(){float d=dist(vUv),s=0.,w=1e-4;for(int i=0;i<16;i++){vec2 o=vec2(float(i-(i/4)*4)-1.5,float(i/4)-1.5)*uPx;float k=exp(-abs(dist(vUv+o)-d)*3./(1.+d*.06));s+=textureLod(tA,vUv+o,0.).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`);
  const mSky = fs(`uniform sampler2D tS,tD;uniform vec2 uSunAt;uniform float uAsp;void main(){vec3 c=min(texture2D(tS,vUv).rgb,vec3(3.));float k=step(.99995,texture2D(tD,vUv).x),r=length((vUv-uSunAt)*vec2(uAsp,1.));gl_FragColor=vec4(c*c*k*exp(-r*1.1),1.);}`);
  const mRay = fs(`uniform sampler2D tR;uniform vec2 uSunAt;uniform float uReach;void main(){vec3 s=vec3(0.);vec2 v=(uSunAt-vUv)*uReach/12.;for(int i=0;i<12;i++)s+=textureLod(tR,vUv+v*float(i),0.).rgb;gl_FragColor=vec4(s/12.,1.);}`);
  const mHalf = fs(`uniform sampler2D tA,tS,tD;uniform vec2 uC,uPx;uniform float uAsp;${G_COC}
void main(){float z=texture2D(tD,vUv).x;float d=${(NEAR * FAR).toFixed(1)}/(${FAR.toFixed(1)}-${(FAR - NEAR).toFixed(1)}*z);float c=cocD(d);
vec2 q=(vUv-uC)*vec2(min(uAsp,1.9)/1.6,.92);float e=smoothstep(.30,.72,length(q))*uMx*.85;c=c<0.?-max(-c,e):max(c,e);
vec3 s=(texture2D(tS,vUv+uPx*.5).rgb+texture2D(tS,vUv-uPx*.5).rgb+texture2D(tS,vUv+uPx*vec2(.5,-.5)).rgb+texture2D(tS,vUv+uPx*vec2(-.5,.5)).rgb)*.25;gl_FragColor=vec4(min(s*texture2D(tA,vUv).r,vec3(24.)),c);}`);
  const mBokeh = fs(`#define TAPS 40
uniform sampler2D tH;uniform float uAsp,uMx;void main(){vec4 c=texture2D(tH,vUv);float r0=abs(c.a);vec3 s=c.rgb;float w=1.;
for(int i=1;i<=TAPS;i++){float f=sqrt(float(i)/float(TAPS)),a=float(i)*2.39996;vec2 o=vec2(cos(a)/uAsp,sin(a))*f*uMx;vec4 q=textureLod(tH,vUv+o,0.);float r=abs(q.a);if(q.a>c.a)r=min(r,r0*1.6);
float m=smoothstep(f*uMx-.0016,f*uMx+.0004,r);s+=mix(s/w,q.rgb,m);w+=1.;}gl_FragColor=vec4(s/w,r0);}`);
  const mMix = fs(`uniform sampler2D tA,tS,tH,tB;void main(){vec4 b=texture2D(tB,vUv);float k=smoothstep(.0006,.0026,max(b.a,abs(texture2D(tH,vUv).a)));gl_FragColor=vec4(mix(texture2D(tS,vUv).rgb*texture2D(tA,vUv).r,b.rgb,k),1.);}`);
  const mDown = fs(`uniform sampler2D tL;uniform vec2 uPx;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=min(texture2D(tL,vUv+o*uPx).rgb,vec3(18.));}gl_FragColor=vec4(s*.25,1.);}`);
  const mUp = fs(`uniform sampler2D tL;uniform vec2 uPx;void main(){vec3 s=texture2D(tL,vUv).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=texture2D(tL,vUv+o*uPx*1.2).rgb*2.;}gl_FragColor=vec4(s/12.*.62,1.);}`, { blending: THREE.AdditiveBlending, transparent: true });
  const mOut = fs(`uniform float uT,uBig;uniform vec2 uRes;${G_LOOK}
vec3 tc(vec2 u){vec3 c=textureLod(tF,u,0.).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}
vec3 big(vec2 uv){vec2 p=uv*uRes,i=floor(p-.5)+.5,f=p-i,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(1.5*f-2.5),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(.5*f-.5),w=w1+w2,a=(i-1.)/uRes,b=(i+w2/w)/uRes,d=(i+2.)/uRes;
vec4 k=vec4(w.x*w0.y,w0.x*w.y,w3.x*w.y,w.x*w3.y);float m=w.x*w.y;
vec3 c=tc(vec2(b.x,a.y))*k.x+tc(vec2(a.x,b.y))*k.y+tc(vec2(d.x,b.y))*k.z+tc(vec2(b.x,d.y))*k.w+tc(b)*m;c=clamp(c/(m+k.x+k.y+k.z+k.w),0.,.98);return c/(1.-max(c.r,max(c.g,c.b)));}
void main(){vec3 c=grade(uBig>.5?big(vUv):textureLod(tF,vUv,0.).rgb,textureLod(tL,vUv,0.).rgb,vUv);
float n=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*.022*(1.-uFade);
gl_FragColor=vec4(mix(c,uDeep,shade(vUv))+n*.004,1.);}`);
  let rt = {}; const one = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); one.needsUpdate = true;
  const pass = (m, to) => { fsq.material = m; R3.setRenderTarget(to); R3.render(fsScene, fsCam); };
  function resize(w, h, res, cam, out = res) {
    W = Math.max(2, Math.round(w * res)); H = Math.max(2, Math.round(h * res)); const w2 = Math.max(2, Math.round(w * out)), h2 = Math.max(2, Math.round(h * out));
    R3.setSize(w2, h2, false); Object.values(rt).flat().forEach(t => t.dispose()); PU.uBig.value = w2 !== W || h2 !== H ? 1 : 0; PU.uWin.value.set(w, h);
    const mk = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    rt = { s: mk(W, H, { depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }), h: mk(W / 2, H / 2), b: mk(W / 2, H / 2), f: mk(W, H), l: [4, 8, 16, 32, 64].map(k => mk(W / k, H / k)), a: Q.ao ? [0, 1].map(() => mk(W / 2, H / 2)) : [], r: Q.rays ? [0, 1].map(() => mk(W / 4, H / 4)) : [] };
    if (mBokeh.taps !== Q.taps) { mBokeh.fragmentShader = mBokeh.fragmentShader.replace(/TAPS \d+/, 'TAPS ' + (mBokeh.taps = Q.taps)); mBokeh.needsUpdate = true; }
    PU.uAsp.value = W / H; PU.uRes.value.set(W, H); lens(cam);
  }
  const lens = cam => { PU.uTan.value = Math.tan(cam.fov * Math.PI / 360); PU.uPxH.value = H / 2 / PU.uTan.value; };
  const away = new Vector3();
  function rays(cam) {
    PU.tR.value = one; PU.uRay.value.setScalar(0); if (!rt.r.length) return; away.copy(cam.position).addScaledVector(U.uSun.value, 400).applyMatrix4(cam.matrixWorldInverse); if (away.z > -20) return;
    away.applyMatrix4(cam.projectionMatrix); const k = 1 - sm(1.1, 2.3, Math.max(Math.abs(away.x), Math.abs(away.y))); if (k <= 0) return; PU.uSunAt.value.set(away.x * .5 + .5, away.y * .5 + .5);
    pass(mSky, rt.r[0]); PU.tR.value = rt.r[0].texture; PU.uReach.value = .62; pass(mRay, rt.r[1]); PU.tR.value = rt.r[1].texture; PU.uReach.value = .11; pass(mRay, rt.r[0]); PU.tR.value = rt.r[0].texture; const c = PU.uRay.value.copy(U.uSunC.value), m = Math.max(c.r, c.g, c.b, .001); c.multiplyScalar(1 / m).lerp(_c.setScalar(1), .35).multiplyScalar(k * Math.min(1, m) * (.34 + .4 * U.uMist.value));
  }
  function draw(scene, fx, cam) {
    PU.tS.value = rt.s.texture; PU.tD.value = rt.s.depthTexture; PU.tH.value = rt.h.texture; PU.tB.value = rt.b.texture; PU.tF.value = rt.f.texture;
    R3.setRenderTarget(rt.s); R3.render(scene, cam);
    PU.tA.value = one; if (rt.a.length) { PU.uPx.value.set(2 / W, 2 / H); pass(mAo, rt.a[0]); PU.tA.value = rt.a[0].texture; pass(mAoBlur, rt.a[1]); PU.tA.value = rt.a[1].texture; }
    PU.uPx.value.set(1 / W, 1 / H); pass(mHalf, rt.h); pass(mBokeh, rt.b); pass(mMix, rt.f);
    R3.autoClear = false; R3.setRenderTarget(rt.f); R3.render(fx, cam); R3.autoClear = true;
    let src = rt.f; for (const t of rt.l) { PU.tL.value = src.texture; PU.uPx.value.set(1 / src.width, 1 / src.height); pass(mDown, t); src = t; }
    R3.autoClear = false; for (let i = rt.l.length - 2; i >= 0; i--) { const s = rt.l[i + 1]; PU.tL.value = s.texture; PU.uPx.value.set(1 / s.width, 1 / s.height); pass(mUp, rt.l[i]); } R3.autoClear = true;
    PU.tL.value = rt.l[0].texture; rays(cam); pass(mOut, null);
  }
  function warm(scene, fx, cam) {
    const passes = new THREE.Scene(), out = new THREE.Scene(), job = (s, c) => new Promise(done => { const all = R3.compile(s, c), poll = () => { all.forEach(m => { const p = R3.properties.get(m).currentProgram; if (!p || p.isReady()) all.delete(m); }); all.size ? setTimeout(poll, 10) : done(); }; setTimeout(poll, 10); }), add = (s, m) => s.add(new THREE.Mesh(fsq.geometry, m)); [mAo, mAoBlur, mSky, mRay, mHalf, mBokeh, mMix, mDown, mUp].forEach(m => add(passes, m)); add(out, mOut);
    R3.setRenderTarget(rt.s); const all = [job(scene, cam), job(fx, cam), job(passes, fsCam)]; R3.setRenderTarget(null); return Promise.all([...all, job(out, fsCam)]);
  }
  return { init(r) { R3 = r; }, resize, lens, draw, warm };
})();
