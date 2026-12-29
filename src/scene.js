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
      fragmentShader: `varying vec2 q;uniform vec4 uStar;uniform sampler2D tD;uniform vec2 uRes;void main(){if(texture2D(tD,gl_FragCoord.xy/uRes).x<.99999)discard;float a=pow(max(q.x,0.),3.)*smoothstep(.5,.0,abs(q.y-.5))*uStar.y;gl_FragColor=vec4(vec3(2.6,2.9,3.2)*a,0.);}` });
    const so = new THREE.Mesh(sg, sm2); so.frustumCulled = false; fx.add(so);
  }
  const PN = 340, pool = Array.from({ length: PN }, () => ({ l: 0 })); let pi = 0, puffs;
  function initPuffs() {
    const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['aC', 4], ['aZ', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(PN * n), n).setUsage(THREE.DynamicDrawUsage));
    puffs = new THREE.Points(g, Rich.keep(new THREE.ShaderMaterial({ ...PRE, uniforms: FXU, vertexShader: `attribute vec4 aC;attribute float aZ;varying vec4 vC;varying vec4 vB;${G_PT}void main(){vC=aC;vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;pt(mv,aZ);vB=vec4(position,gl_PointSize*max(-mv.z,.6)/uPxH*.5);
#ifdef RICH
if(aC.a>0.&&aZ>.3){float d=max(-mv.z,.6);vA=smoothstep(2.,7.5,d)*min(1.,aZ*aZ*.25/(vB.w*vB.w));}
#endif
if(aZ<=0.)gl_Position=vec4(9.,9.,9.,1.);}`,
      fragmentShader: `varying vec4 vC;varying float vA;varying vec4 vB;uniform vec3 uAmb,uHor,uSunC,uSun;uniform float uT,uTan,uAsp;${G_HID}
#ifdef RICH
uniform highp sampler3D tN3;uniform vec4 uGl[${NG}];uniform vec3 uGc[${NG}];
float wisp(vec3 p){vec3 q=p*.17+vec3(vB.z*.013,-uT*.021,uT*.009);return textureLod(tN3,q,0.).a*.62+textureLod(tN3,q*3.1+vec3(0.,-uT*.03,.3),0.).a*.38;}
float thick(vec3 p){float r=length(p-vB.xyz)/vB.w;return smoothstep(.95,.30,r+(wisp(p)-.42)*1.5)*smoothstep(1.,.62,r);}
#endif
void main(){
#ifdef RICH
if(vC.a>0.&&vB.w>.15){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float r=dot(q,q);if(r>1.)discard;vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),d=normalize(vB.xyz-cameraPosition),o=vB.xyz+(X*q.x+Y*q.y)*vB.w;
float h=sqrt(1.-r)*vB.w,z=1140./(760.-758.5*texture2D(tD,gl_FragCoord.xy/uRes).x)-1140./(760.-758.5*gl_FragCoord.z),b=min(h,z);if(b<=-h)discard;float n=6.,w=(b+h)/n,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),tr=1.;vec3 c=vec3(0.),L=normalize(uSun+vec3(0.,.25,0.));
vec3 amb=uAmb*.72+uHor*.42,sun=uSunC*(.8+1.9*pow(max(dot(d,uSun),0.),5.)),near=vec3(0.);for(int i=0;i<${NG};i++){vec3 l=uGl[i].xyz-vB.xyz;near+=uGc[i]*uGl[i].w/(1.+dot(l,l)*.5);}
for(int i=0;i<6;i++){vec3 p=o+d*(-h+w*(float(i)+j));float k=thick(p);if(k<.01)continue;float s=thick(p+L*vB.w*.42),a=1.-exp(-k*w/vB.w*1.5);c+=tr*a*(amb*(.92-.42*k)+sun*exp(-s*2.8)*.62+near*.22);tr*=1.-a;}
float a=(1.-tr)*vA*min(1.,vC.a*1.25);gl_FragColor=vec4(vC.rgb*c/max(1.-tr,.001)*a,a);return;}
#endif
hid();float a=smoothstep(1.,.0,length(gl_PointCoord*2.-1.))*vA;gl_FragColor=vC.a<0.?vec4(vC.rgb*a*-vC.a,0.):vec4(vC.rgb*(uAmb*.7+uHor*.45)*a*vC.a,a*vC.a);}` }))); puffs.frustumCulled = false; fx.add(puffs);
  }
  function puff(x, y, z, vx, vy, vz, life, z0, z1, c, a) { Object.assign(pool[pi = (pi + 1) % PN], { x, y, z, vx, vy, vz, l: life, L: life, z0, z1, c, a }); }
  function stepPuffs(dt, w = U.uWind.value) {
    const A = puffs.geometry.attributes; pool.forEach((p, i) => {
      if (p.l <= 0) { A.aZ.array[i] = 0; return; } p.l -= dt; const t = 1 - p.l / p.L, q = p.a < 0 ? 1.4 : 1; p.x += (p.vx + w * .55 * t * q) * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g) p.vy -= p.g * dt;
      A.position.setXYZ(i, p.x, p.y, p.z); A.aZ.array[i] = mix(p.z0, p.z1, t); A.aC.setXYZW(i, ...p.c, p.a * Math.min(1, t * 7) * (1 - t));
    }); A.position.needsUpdate = A.aC.needsUpdate = A.aZ.needsUpdate = true;
  }

  const splash = (x, z, k) => { const y = world.h(x, z) + .03; for (let i = 0; i < 7; i++) { const a = i * .9 + Math.random(); puff(x, y, z, Math.cos(a) * rnd(.3, .9) * k, rnd(.7, 1.5) * k, Math.sin(a) * rnd(.3, .9) * k, rnd(.22, .4), .022, .012, [.9, .95, 1], .75); } };
  function makeHiker(e) {
    const h = Motion.make(Body.make(Kit.hero(e)), { poles: 1, cup: true });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.75, 6.5, 28, 1, true).translate(0, -3.25, 0).rotateX(-Math.PI / 2 + .29), new THREE.ShaderMaterial({ uniforms: { uLi: U.uLi }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float d;varying vec3 n,v;void main(){d=length(position)/6.7;vec4 mv=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}', fragmentShader: 'varying float d;varying vec3 n,v;uniform float uLi;void main(){float a=pow(abs(dot(normalize(n),v)),1.6)*pow(max(0.,1.-d),1.7)*.16*uLi/3.;gl_FragColor=vec4(vec3(1.,.86,.6)*a,1.);}' })); h.body.bones.lamp.add(cone); h.cone = cone;
    h.onStep = (n, x, z, yaw) => { const p = world.pool(x, z); if (!p && !lv.inside) Tracks.add(Tracks.BOOT, n === 'L' ? 1 : -1, x, z, yaw); if (p) { splash(x, z, 1); Water.drop(x, z, .11, .03); } onStep(U.uBase.value > .5 || U.uSnow.value > .4, U.uWet.value, p); }; Kit.wear(h); return h;
  }
  const flameU = { ...U, uF: uni(0) };
  function makeFlame(u, w = 1.15, h = 1.6, near = .25) {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h * .45, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);gl_Position=projectionMatrix*(c+vec4(position.xy,' + near.toFixed(2) + ',0.));}',
      fragmentShader: `varying vec2 vUv;uniform float uT,uF;${G_NOISE}void main(){vec2 p=vec2(vUv.x-.5,vUv.y);float n=vn(vec3(p.x*5.,p.y*3.4-uT*2.6,uT*.7))*.65+vn(vec3(p.x*11.,p.y*7.-uT*4.4,uT))*.35;p.x+=(n-.5)*.34*p.y*1.6;float w=.25*uF*(1.-p.y*.9)*smoothstep(-.05,.18,p.y)+.001;float b=smoothstep(1.,.0,abs(p.x)/w);float t=b*smoothstep(uF*.98,.08,p.y+(1.-n)*.42);vec3 c=mix(vec3(1.4,.16,.02),vec3(2.6,1.0,.18),smoothstep(.1,.6,t));c=mix(c,vec3(3.4,2.5,1.2),smoothstep(.62,1.,t));gl_FragColor=vec4(c*t*uF*1.7,1.);}` })); fl.renderOrder = 3; return fl;
  }
  function makeBlaze(u, R = .46, H = 1.75) {
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vW,vC;varying float vS;void main(){vec4 o=modelMatrix*vec4(0.,0.,0.,1.);vS=length(modelMatrix[1].xyz);vec3 f=normalize(cameraPosition-o.xyz),r=normalize(vec3(f.z,0.,-f.x)),up=cross(f,r);vC=o.xyz;vec3 w=o.xyz+(r*position.x+up*position.y+f*${(R * .7).toFixed(2)})*vS;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `varying vec3 vW,vC;varying float vS;uniform float uT,uF,uWind;${G_NOISE}
float lick(vec3 p,float a,float r,float k,float s){float t=uT*s+k*7.;float hh=uF*(.62+.38*vn(vec3(t*1.15,k,1.)))*${H.toFixed(2)}*(k<.5?1.:.68),h=p.y/hh;if(h>1.)return 1.;vec2 c=vec2(cos(a),sin(a))*r*(1.-.75*h);c+=(vec2(vn(vec3(p.y*2.6-t*2.3,k*3.,t*.6)),vn(vec3(p.y*2.6-t*2.3,k*3.+9.,t*.6)))-.5)*.62*h;c.x+=uWind*.22*h*h;
return length(p.xz-c)-(k<.5?.25:.16)*pow(max(1.-h,0.),.72)*smoothstep(-.12,.16,h);}
void main(){vec3 rd=normalize(vW-cameraPosition),q0=(cameraPosition-vC)/vS;float tc=-dot(q0,rd),R=${R.toFixed(2)};vec3 c=vec3(0.);float al=0.,j=h31(vec3(gl_FragCoord.xy,floor(uT*24.)));
for(int i=0;i<16;i++){float t=tc+((float(i)+j)/16.*2.-1.)*R*1.35;vec3 p=q0+rd*t;if(p.y<0.)continue;float n=vn(vec3(p.x*6.,p.y*3.6-uT*4.6,p.z*6.))*.6+vn(vec3(p.x*13.,p.y*8.-uT*7.6,p.z*13.))*.4,h=p.y/${H.toFixed(2)};
float d=min(min(lick(p,0.,.02,0.,1.),lick(p,.7,.17,1.,1.2)),min(lick(p,2.9,.18,2.,.95),lick(p,4.8,.17,3.,1.35)));d+=(n-.5)*(.2+.42*h);float e=smoothstep(.03,-.15,d)*smoothstep(-.02,.1,p.y);if(e<.004)continue;
float T=e*(1.12-h*.72)*(.72+.5*n);vec3 k=mix(vec3(1.25,.1,.006),vec3(2.1,.5,.035),smoothstep(.12,.48,T));k=mix(k,vec3(3.3,1.6,.36),smoothstep(.48,.9,T));k*=mix(.55,1.,smoothstep(.0,.16,p.y));float w=e*.3*(1.-al*.92);c+=k*w;al+=w*.85;}
gl_FragColor=vec4(c*min(1.,uF*1.4),clamp(al,0.,1.)*.75*min(1.,uF*1.4));}` });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(R * 4.2, H * 1.25).translate(0, H * .56, 0), m); b.renderOrder = 3; b.frustumCulled = false; return b;
  }
  function makeFire() {
    const g = new THREE.Group(), r = rng(31), st = [], lg = [], co = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + (r() - .5) * .2, s = .1 + .04 * r(); st.push([A.rock[i & 1], shade('#77757a', .75 + r() * .5), [Math.cos(a) * .47, .03, Math.sin(a) * .47], [r(), a * 3, r()], [s * 1.15, s, s]]); }
    st.push([new THREE.SphereGeometry(.43, 18, 6, 0, 6.2832, 0, Math.PI / 2), '#3b3836', [0, -.015, 0], [0, 0, 0], [1, .12, 1]]);
    for (let i = 0; i < 3; i++) st.push([cyl(.05, .055, .62, 8), ['#6e4c38', '#7d5740', '#5f412f'][i], [1.92 + .06 * r(), .05 + (i === 2 ? .09 : 0), .42 + i * .12 - (i === 2 ? .18 : 0)], [Math.PI / 2, 0, .25 * (r() - .5)]]);
    const tube = (a, b, R0, R1) => { const p = new Vector3(...a), q = new Vector3(...b), l = p.distanceTo(q), c = new THREE.CylinderGeometry(R1, R0, l, 10, 7), P = c.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + .14 * noise(P.getX(i) * 14 + a[0] * 9, P.getY(i) * 6 + a[2] * 9); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } c.computeVertexNormals(); c.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), q.clone().sub(p).normalize())); c.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); return c; };
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3 + (r() - .5) * .35, c = Math.cos(a), s = Math.sin(a), k = .07 + .05 * r(); lg.push([tube([c * .4, .04, s * .4], [-c * k, .47 + .12 * r(), -s * k], .05 + .012 * r(), .034), i % 2 ? '#5a3f2f' : '#6b4b38']); }
    lg.push([tube([-.44, .075, .1], [.42, .09, -.08], .072, .066), '#5a3f2f'], [tube([-.2, .08, -.36], [.18, .1, .38], .064, .06), '#644634']);
    for (let i = 0; i < 26; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * .33, s = .028 + .035 * r(); co.push([A.rock[i & 1], '#3a302c', [Math.cos(a) * q, .045 + .03 * r(), Math.sin(a) * q], [r() * 3, r() * 6, r() * 3], s]); }
    const hot = (k, body) => mat('bare', {}, { key: 'ember' + k, u: { uF: flameU.uF }, vd: 'varying vec3 vO;', vm: 'vO=position;', fd: 'uniform float uF;varying vec3 vO;', fc: body[0], fe: body[1] });
    const logs = new THREE.Mesh(build(lg), hot(1, ['float ch=smoothstep(.36,.12,length(vO.xz))*smoothstep(-.05,.1,vO.y+.1);float cr=vn(vO*vec3(52.,24.,52.))*.7+vn(vO*vec3(110.,60.,110.))*.3;diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.4*cr),vec3(.035,.03,.028)*(.6+.9*cr),clamp(ch*1.25,0.,1.));', 'float em=smoothstep(.055,.0,abs(cr-.5))*smoothstep(.35,.75,vn(vO*8.+vec3(0.,uT*.1,3.)))*1.1+smoothstep(.62,.95,vn(vO*9.-vec3(0.,uT*.12,0.)))*.3;gl_FragColor.rgb+=vec3(3.2,.55,.05)*em*ch*(.55+.6*vn(vec3(vO.xz*5.,uT*.9)))*uF;']));
    const coals = new THREE.Mesh(build(co), hot(2, ['float cr=vn(vO*38.);diffuseColor.rgb*=.5+.8*cr;', 'gl_FragColor.rgb+=mix(vec3(1.9,.2,.015),vec3(4.2,1.25,.2),cr)*smoothstep(.36,.05,length(vO.xz))*(.35+.95*smoothstep(.25,.8,vn(vec3(vO.xz*7.,uT*.55))))*uF;']));
    const m = new THREE.Mesh(build(st), A.m.bare); for (const q of [m, logs]) q.castShadow = q.receiveShadow = true; g.add(m, logs, coals, makeBlaze(flameU));
    g.seats = [Math.PI, ...Traffic.SEATS].map((a, i) => { const l = i ? .68 : .92, q = .165 + .02 * r(), b = new THREE.Mesh(build([[cyl(q, q * 1.04, l, 14), ['#6b4a38', '#7a5540', '#5f4333', '#70503c'][i]], [cyl(q * .86, q * .86, l + .015, 14), '#c79f73'], [cyl(q * .5, q * .5, l + .02, 12), '#b0875c'], [cyl(.03, .045, .12, 7), '#5f4333', [q * .8, l * .2, .05], [0, 0, -1.1]]]), A.m.bare); b.castShadow = b.receiveShadow = true; b.rotation.set(Math.PI / 2, -a, 0, 'YXZ'); b.position.set(Math.cos(a) * LOG, q * .93, Math.sin(a) * LOG); b.low = q * .93; g.add(b); return b; }); return g;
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
  const covey = { t: -1, f: null, list: [], mesh: null };
  function makeCovey() {
    const parts = [[sph(.055, 10), '#7a624a', [0, 0, 0], [0, 0, 0], [.8, .78, 1.7]], [sph(.05, 9), '#d9c7a6', [0, -.014, .012], [0, 0, 0], [.74, .7, 1.45]], [sph(.036, 9), '#6b543e', [0, .026, .098]], [new THREE.ConeGeometry(.011, .035, 6), '#3a2f28', [0, .022, .142], [Math.PI / 2, 0, 0]], [rbox(.045, .008, .11, 6), '#5a4736', [0, .008, -.125], [.1, 0, 0]]];
    for (const q of [-1, 1]) { const w = geo([q * .03, .015, .05, q * .03, .015, -.045, q * .15, .015, -.05, q * .03, .015, .05, q * .15, .015, -.05, q * .14, .015, .035, q * .14, .015, .035, q * .15, .015, -.05, q * .27, .015, -.045], null, null); parts.push([w, '#54412f']); }
    const g = build(parts), a = g.attributes.position, W = new Float32Array(a.count); for (let i = 0; i < a.count; i++) W[i] = Math.max(0, Math.abs(a.getX(i)) - .05) * (Math.abs(a.getY(i) - .015) < .004 ? 1 : 0); g.setAttribute('aW', new THREE.BufferAttribute(W, 1));
    const im = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'attribute float aW;varying vec3 vW,vC,vN;uniform float uT;void main(){vC=color;vec3 p=position;float ph=float(gl_InstanceID)*2.3,k=smoothstep(-.75,-.2,sin(uT*2.6+ph)),f=mix(-.5,sin(uT*34.+ph)*1.25+.2,k);p.y+=aW*f;p.x*=1.-.35*step(.0001,aW)*(1.-k);vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}'.replace('varying vec3 vW,vC,vN;', 'attribute vec3 color;varying vec3 vW,vC,vN;'), fragmentShader: `varying vec3 vW,vC,vN;uniform vec3 uAmb;${G_NOISE}${G_SKY}void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(fogit(vC*(uAmb*(.7+.5*n.y)+uSunC*2.2*max(0.,dot(n,uSun))+.02),vW),1.);}` }), 16);
    im.frustumCulled = false; im.visible = false; return covey.mesh = im;
  }
  function flush(x) {
    covey.t = 0; covey.list = Array.from({ length: 16 }, (_, i) => { const u = rnd(-3.2, 3.2), px = x + u, d = -rnd(4.2, 9.5), z = world.T(px) + d; return { x: px, z, y: world.h(px, z) + .35, w: rnd(.95) + Math.abs(u) * .1, a: rnd(-.2, .95) + u * .1, v: rnd(3.2, 4.9), up: rnd(1.3, 2.3), ph: rnd(6), s: rnd(1.9, 2.4) }; }); covey.mesh.visible = true; onCue('covey');
  }
  function stepCovey(dt) {
    const f = T0.focus && T0.run && !lv.inside && hk.v > .1 && lv.night < .35 && lv.rain < .4 && !world.e.ice ? world.field(hk.x + 7, -7) : null; if (f && f !== covey.f && !f.cut) { covey.f = f; if (Math.random() < .75) flush(hk.x + rnd(6.5, 9)); }
    if (covey.t < 0) return; covey.t += dt; let live = 0; covey.list.forEach((b, i) => { const t = Math.max(0, covey.t - b.w), k = t * t / (t + .5), turn = b.a + .16 * Math.sin(t * .9 + b.ph), out = 1 - sm(7, 9.5, t), vx = Math.cos(turn), vz = -Math.sin(turn); if (out > 0) live = 1; const hop = .24 * Math.sin(t * 2.6 + b.ph) * sm(.6, 2, t), y = b.y + b.up * 2.6 * (1 - Math.exp(-t * .62)) + .22 * t + hop; covey.mesh.setMatrixAt(i, mtx([b.x + vx * b.v * k, y, b.z + vz * b.v * k], [-.75 * Math.exp(-t * .9) - .12 * Math.cos(t * 2.6 + b.ph), Math.atan2(vx, vz), .3 * Math.sin(t * .9 + b.ph)], t > 0 ? b.s * out + .0001 : .0001)); }); covey.mesh.instanceMatrix.needsUpdate = true; if (!live) { covey.t = -1; covey.mesh.visible = false; }
  }

  const EV = {
    rain: { d: [90, 170], say: 'Rain is passing through', not: ['snow'] }, snow: { d: [110, 200], say: 'It started to snow', not: ['rain'] }, wind: { d: [30, 60], say: 'The wind is picking up' }, mist: { d: [80, 140], say: 'Mist is rolling in' },
    birds: { d: [24, 24], say: 'A flock flies over' }, visitor: { d: [48, 48], say: 'A deer stops by' }, campfire: { d: [65, 95], say: 'A short rest by the fire' },
    fireflies: { d: [110, 190], night: 1, say: 'Fireflies are out' }, aurora: { d: [110, 200], night: 1, say: 'Northern lights' }, star: { d: [9, 9], night: 1, say: 'A shooting star' }, night: { d: [240, 240], say: 'Night is falling' },
  };
  const on = {}, lv = { warm: 0, inside: 0, rain: 0, snow: 0, wind: 0, mist: 0, fireflies: 0, aurora: 0, fire: 0, night: 0, sea: 0, stream: 0, lamp: 0 }; let nextEv = 14, onSay = () => { }, onWarm = () => { }, onStep = () => { }, onCue = () => { }, onTrail = () => { };
  const RARE = new Set(['aurora', 'star', 'visitor']); let rare = { t: 0, k: '' }, hold = 0;
  function chance() { const night = lv.night > .6 || T0.real === null, list = [...(night ? ['star', 'star', 'aurora'] : []), 'visitor']; rare = { t: rnd(18, 26 + Math.min(150, T0.left * .5)), k: Math.random() < (T0.kind === 'stars' ? .62 : .3) ? list[Math.random() * list.length | 0] : '' }; }
  function force(k, own) {
    if (k === 'company') { const a = hk.act; if (a) return a.kind !== 'hut' && a.st > 0 && a.st < 3 && !Traffic.camp && Traffic.invite(a.x + HEARTH, world.T(a.x) - 4.9); return T0.run && company(); }
    if (k === 'campfire' && own) return Math.random() < .45 && company() || company(true);
    if (k === 'train') return world.rail.go();
    if (Traffic.kinds.includes(k)) return Traffic.force(k, hk, T0);
    if (k === 'rain' && U.uBase.value > .5) k = 'snow';
    if (RARE.has(k) && !T0.brk) return false; if (k === 'campfire') { if (!hk.act && !hk.ride && !Traffic.lift && !Kit.still && T0.focus && T0.tx - hk.x < 90 && world.free(hk.x + .3, world.T(hk.x) - 4.9, 2)) { if (Traffic.busy) { hold ||= 40; return true; } hold = 0; beginRest(rnd(...EV.campfire.d)); } else return hold = 0, false; }
    else { for (const n of EV[k].not || []) delete on[n]; on[k] = rnd(...EV[k].d); if (k === 'birds') bird.t = 0; if (k === 'visitor') startVisitor(); if (EV[k].night && lv.night < .5) on.night = Math.max(on.night || 0, on[k] + 6); }
    onSay(k === 'visitor' && world.e.id === 'winter' ? 'A fox stops by' : EV[k].say); onCue(k); return true;
  }
  function schedule(dt) {
    for (const k in on) if ((on[k] -= dt) <= 0) delete on[k];
    if (hold && (hold = Math.max(0, hold - dt)) && !Traffic.busy) force('campfire'); if (T0.brk && rare.k && T0.run && (rare.t -= dt) < 0 && T0.left > 30) { force(rare.k); rare.k = ''; } if ((nextEv -= dt) > 0 || lv.inside) return; nextEv = rnd(45, 105); const w = world.e.weather, p = hk.x / world.total, list = [];
    for (const k in w) { const v = typeof w[k] === 'function' ? w[k](p) : w[k], E = EV[k]; if (!v || on[k] || RARE.has(k) || (E.night && lv.night < .6) || (E.not || []).some(n => on[n]) || (k === 'birds' && lv.night > .5)) continue; if (k === 'campfire' && (!T0.focus || !T0.run || hk.act || hk.ride || Traffic.lift || ahead || Traffic.camp || T0.left < 480 || T0.tx - hk.x > 15 || !world.free(hk.x + .3, world.T(hk.x) - 4.9, 2))) continue; list.push([k, v]); }
    let r = Math.random() * list.reduce((a, b) => a + b[1], 0); for (const [k, v] of list) if ((r -= v) <= 0) { force(k, true); break; }
  }

  const T0 = { focus: false, brk: false, run: false, idle: true, left: 0, frac: 0, round: 0, last: false, tx: 0, scrub: false, kind: 'hut', stay: false, camp: 0, real: null, lamps: 0, seg: null };
  const hk = { x: 0, off: 0, ph: 0, yaw: 1.57, act: null, idleT: 6, halt: 0, v: 0, ov: 0, ride: null, dy: 0 }, gaze = new Vector3(), END = new Vector3(); let hiker, fire, visitor, bird = { t: -1 }, birdMesh, vis = { t: -1 }, far = new Vector3();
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
    if (T0.kind === 'hut') { hk.off = HOFF; enter(); } else { lv.fire = burn = 1; hk.act.come = greetings(hk.x) ? 0 : rnd(20, 60); }
  }
  function enter() { lv.inside = 1; lv.fire = burn = 0; hk.act.st = 2; hk.yaw = Math.PI; Traffic.clear(); Room.enter(world.e, T0); }
  function leave() { lv.inside = 0; lv.fire = burn = 0; hk.act.st = 9; hk.act.open = true; hk.off = HOFF; hk.ov = 0; hk.yaw = 0; hiker.reset(); camSnap = true; Room.leave(); if (Dog.on) Dog.home(hk); }
  function beginRest(dur, kind = 'fire') { const x = hk.x + (dur === Infinity ? 0 : hk.v * .4); hk.ov = 0; hk.act = { x, dur, t: 0, st: 0, kind, come: Math.random() < .6 ? dur === Infinity ? rnd(12, 50) : rnd(2, 7) : 0 }; if (dur === Infinity) chance(); }
  let met = '', ahead = null, ash = null; const greetings = (x, far) => { const k = T0.round + ':' + (T0.seg && T0.seg.r); if (met === k || !(Math.random() < .45)) return met = k, false; met = k; return Traffic.host(x + HEARTH, world.T(x) - 4.9, far); };
  function company(cold) { if (ahead || hk.act || hk.ride || Traffic.lift || Traffic.camp || !T0.focus || T0.camp - hk.x < 130 || world.camps.some(c => (c.k || world.start) && Math.abs(c.x - hk.x) < 50)) return false; const from = Traffic.edge(1, 4) + 5; for (let d = from; d < from + 34; d += 1.5) { const x = hk.x + d, z = world.T(x) - 4.9; if (world.river(x) < 13 || world.brook(x, 4) || Math.abs(world.h(x + HEARTH + 1.2, z) - world.h(x - .4, z)) > .32 || !world.free(x + HEARTH, z, 2.7)) continue; if (!cold && !Traffic.host(x + HEARTH, z, true)) return false; ahead = { x, cold }; return true; } return false; }
  function walk(dt, go, tx) {
    if (go) { const gap = tx - hk.x, want = gap < -1.2 && T0.focus && T0.camp > tx + 4 ? cl(PACE * (T0.camp - hk.x) / (T0.camp - tx), 0, PACE) : cl(PACE + gap * (gap < 0 && gap > -1.2 ? .15 : .5), 0, PACE * 1.45); hk.end = null; hk.v += (want - hk.v) * ease(want > hk.v ? 2.9 * cl(1.3 - (hk.turn || 0), .3, 1) : 3.4, dt); }
    else { if (hk.end == null) hk.end = hk.off || hk.v < .35 ? hk.x + hk.v / 3.4 : hiker.halt(hk.x, hk.v); hk.v = Math.max(0, Math.min(hk.v, (hk.end - hk.x) * 3.4)); if (hk.v < .004) hk.v = 0; }
    hk.x += hk.v * dt;
  }
  function drift(dt, to) { hk.v += cl(((to - hk.x) * 2.5 - hk.v) * ease(12, dt), -2.2 * dt, 2.2 * dt); hk.x += hk.v * dt; }
  function aside(dt, to) { const gap = to - hk.off, lost = Math.abs(bend(hk.yaw, gap > 0 ? Math.PI : 0)), aim = Math.sign(gap) * Math.min(.17, Math.abs(gap) * 1.6 + .012), want = aim * cl(1.3 - lost, .06, 1); hk.aw = aim; hk.ov += (want - hk.ov) * ease(Math.abs(want) > Math.abs(hk.ov) ? 2.2 : 5, dt); hk.off += hk.ov * dt; if ((to - hk.off) * gap <= 0 || Math.abs(to - hk.off) < .002) { hk.off = to; hk.ov = 0; } }
  function lay(x, z, k) { const w = world, f = fire.position, y = w.h(x, z) + .02; fire.visible = true; fire.scale.setScalar(k); if (Math.abs(f.x - x) + Math.abs(f.z - z) + Math.abs(f.y - y) < .001) return; f.set(x, y, z); for (const b of fire.seats) b.position.y = b.low + w.h(x + b.position.x, z + b.position.z) - f.y; }
  function embers() { const w = world, held = Traffic.hearth; if (held) return lay(held[0], held[1], 1); if (ahead) return lay(ahead.x + HEARTH, w.T(ahead.x) - 4.9, 1); if (ash && Math.abs(ash.x + HEARTH - hk.x) < 48) return lay(ash.x + HEARTH, w.T(ash.x) - 4.9, 1); ash = null; const c = w.camps.find(c => (c.k || w.start) && Math.abs(c.x - hk.x) < 70); if (!c) { fire.visible = false; fire.scale.setScalar(.001); return; } lay(c.fire, w.T(c.fire - HEARTH) - 4.9, 1); }
  let prep = -1, glowUp = 1, burn = 0;
  const BEATS = [[1.5, 'lace'], [2.7, 'lace'], [3.9, 'lace'], [6.3, 'match']];
  function ready(dt) {
    const t0 = prep; prep += dt; hk.halt = 0; hk.idleT = 20; for (const [t, c] of BEATS) if (t0 < t && prep >= t) onCue(c); glowUp += ((prep > 6.5 ? 1 : 0) - glowUp) * ease(prep > 6.5 ? 1.6 : 6, dt);
    return { pose: prep < .5 ? 'stand' : prep < 4.9 ? 'lace' : 'stand', face: prep < 7.6 ? [1, .55] : [1, .1] };
  }
  function doors(dt) { const c = world.camps.find(c => c.door && Math.abs(c.x - hk.x) < 9); if (!c) return; const to = hk.act && hk.act.open ? 1 : 0; c.swing = (c.swing || 0) + (to - (c.swing || 0)) * ease(2.6, dt); if (to !== c.was && c.was !== undefined) onCue(to ? 'open' : 'close'); c.was = to; c.door.rotation.y = -1.75 * sm(0, 1, c.swing); }
  const PILLION = new Matrix4().makeTranslation(0, 0, -.46), seatAt = new Matrix4(), seatS = new Vector3(); let stepped = false;
  function hop(dt) {
    const R = hk.ride, L = R.L, f = L.who[0], w = world, still = f && f.v < .02; let pose = 'stand', face = null; if (!f) { hk.ride = null; return { pose, face }; }
    const p = f.men[0], by = x => -(W2(f) + .8) / 4.9, W2 = g => g.z - w.T(g.x); R.k += dt; hk.idleT = Math.max(hk.idleT, 25); const next = n => { R.st = n; R.k = 0; };
    if (R.st === 0) {
      walk(dt, false); L.at = (hk.end ?? hk.x) + .33; face = [cl(f.x - hk.x, -2.2, 2.2), f.z - w.T(hk.x)]; if (!T0.focus) { L.lift = 'bye'; next(6); } else if (still && Math.abs(L.at - f.x) < .2) { L.lift = 'wait'; R.t += dt; p.offer = R.t > .3; if (R.t > 1.2) { hk.v = 0; hk.end = null; next(1); } }
    } else if (R.st === 1) { drift(dt, f.x - .33); aside(dt, by()); face = [0, -1]; if (hk.off >= by() && hk.turn < .2 && R.k > .3) { hk.off = by(); hk.ov = 0; hiker.fade(.5); R.up = true; R.u = 0; next(2); } }
    else if (R.st === 2) { R.u = Math.min(1, R.u + dt / 2.9); p.offer = R.u < .5; if (R.u >= 1 && R.k > 3.5) { const gap = T0.tx - hk.x; L.lift = 'go'; L.left = gap > 26 ? rnd(88, 120) : rnd(60, 84); next(3); } }
    else if (R.st === 3) { if (T0.run) L.left -= dt; const must = !T0.focus || T0.camp - hk.x < 42 || hk.x > w.total * .82 - 8, good = w.lane(hk.x + 1) < -1.84; if (L.lift === 'go' && (must || L.left < 0 && good)) L.lift = 'halt'; if (L.lift === 'halt' && still) { R.t += dt; if (R.t > 2.9) { R.t = 0; next(4); } } else R.t = 0; }
    else if (R.st === 4) { R.u = Math.max(0, R.u - dt / 2.6); p.offer = R.u < .62; if (!R.u) { R.up = false; hk.x = f.x - .33; hk.off = by(); hk.yaw = Math.PI; hk.v = hk.ov = 0; hiker.fade(.5); hiker.root.rotation.set(0, hk.yaw, 0); next(5); } }
    else if (R.st === 5) { p.offer = false; face = [cl(f.x - hk.x, -.4, 3), f.z - w.T(hk.x) + hk.off * 4.9]; if (R.k > .5 && !R.bye) { R.bye = true; Traffic.farewell(L); } if (R.k > 2) L.lift = 'bye'; if (R.k > 3.4) next(6); }
    else { aside(dt, 0); if (hk.off < .1) walk(dt, T0.focus && T0.run, T0.tx); if (hk.off <= 0) hk.ride = null; }
    return { pose, face };
  }
  function perch(dt) {
    const R = hk.ride, f = R.L.who[0]; Traffic.step(dt, hk, T0, lv); stepped = true; if (!f || !hk.ride) return 0; const e = R.e = sm(0, 1, R.u), r = hiker.root; seatAt.multiplyMatrices(f.horse.o.saddle.matrixWorld, PILLION).decompose(r.position, r.quaternion, seatS); r.updateMatrixWorld(true);
    hk.x = f.x - mix(.33, .49, e); hk.off = (.8 * e - .8 - (f.z - world.T(f.x))) / 4.9; hk.yaw = mix(Math.PI, f.yaw, e); hk.v = f.v; hk.turn = 0;
    gaze.set(hk.x + 9, r.position.y + .9 + .5 * Math.sin(U.uT.value * .21), r.position.z + 5 * Math.sin(U.uT.value * .17)); if (R.u < 1) f.men[0].o.body.bones.head.getWorldPosition(gaze);
    hiker.step(dt, { v: f.v, pose: 'pillion', climb: R.u < 1 ? R.u : undefined, stow: true, ground: world.walk, look: gaze, wind: U.uWind.value, hold: '' }); return f.v;
  }
  function stepHiker(dt) {
    const w = world, act = hk.act, campX = T0.camp + (T0.kind === 'stars' && T0.brk ? STARS : 0), hut = act && act.kind === 'hut', prev = [hk.x, w.T(hk.x) + hk.off * -4.9]; hk.aw = 0; let pose = 'stand', face = null, hy = null;
    if (act) {
      hk.end = null; act.t += dt; if (act.st && act.st !== 9) hk.v *= 1 - ease(2.5, dt); const camp = act.dur === Infinity, over = T0.scrub ? false : camp ? !T0.brk || (T0.left < (hut ? 17 : 15) && !T0.stay) : act.t > act.dur || !T0.focus; if (hut) embers(); else { const held = Traffic.hearth, s = act.size = held || camp || act.laid ? 1 : Math.min(1, (act.size || .001) + dt * .7); ash = act; held ? lay(held[0], held[1], s) : lay(act.x + HEARTH, w.T(act.x) - 4.9, s); if (held && act.st < 2) act.lit = true; if (camp && act.had && !Traffic.camp && !(act.come > 0) && T0.left > 200 && Math.random() < .5) act.come = rnd(50, 130); act.had = !!Traffic.camp; if (act.come > 0 && act.st > 0 && act.st < 3 && !over && (act.come -= dt) <= 0) { if (held || Traffic.camp) act.come = 0; else if (Traffic.invite(act.x + HEARTH, w.T(act.x) - 4.9)) { if (!camp) act.dur += 34; } else act.come = 6; } }
      if (hut) {
        if (act.st === 0) { drift(dt, act.x); if (hk.off < .3 && Traffic.beside && (act.hold = (act.hold || 0) + dt) < 2.5) act.t = 0; else aside(dt, HOFF); act.open = hk.off > HOFF - .55; if (over) act.st = 9; else if (hk.off > HOFF - .08 && !veil) veil = 'in'; }
        else if (act.st === 2) { if (over && !veil) veil = 'out'; }
        else { act.open = hk.off > HOFF - .5; aside(dt, 0); if (hk.off < .1) walk(dt, T0.focus && T0.run, T0.tx); if (hk.off <= 0) hk.act = null; }
      }
      else if (act.st === 0) { drift(dt, act.x); if (hk.off < .3 && Traffic.beside && (act.hold = (act.hold || 0) + dt) < 5) act.t = 0; else aside(dt, act.lit ? 1 : KNEEL); if (hk.off >= (act.lit ? 1 : KNEEL)) { act.st = act.lit ? 2 : 1; act.k = 0; } if (over && hk.off < .5) act.st = 9; }
      else if (act.st === 1) { act.k += dt; pose = act.k > .4 && act.k < 7 ? 'kneel' : 'stand'; face = act.k > 7.4 ? [1, .12] : [.8, -.75]; if (act.k > 3.4 && !act.struck) { act.struck = true; if (!act.lit) onCue('match'); act.lit = true; } if (act.k > 8) aside(dt, 1); if (hk.off >= 1) act.st = 2; if (over) { act.st = 3; act.k = 0; } }
      else if (act.st === 2) { pose = act.kind === 'stars' && act.t % 40 > 16 ? 'stars' : Math.sin(act.t * .19) > .82 ? 'sip' : 'sit'; face = [1, .12]; if (over) { act.st = 3; act.k = 0; act.lit = false; if (!Traffic.hearth) for (let i = 0; i < 9; i++) puff(fire.position.x, fire.position.y + .3, fire.position.z, rnd(-.15, .15), rnd(.4, .9), 0, 4, .4, 1.8, [.8, .85, .9], .3); } }
      else if (act.st === 3) { act.k += dt; if (act.k > 1.6) act.st = 9; }
      else { aside(dt, 0); if (hk.off < .3) walk(dt, T0.focus && T0.run, T0.tx); if (hk.off <= 0) hk.act = null; }
    } else if (hk.ride || Traffic.lift && Traffic.lift.lift === 'call') { hk.ride ||= { L: Traffic.lift, st: 0, k: 0, t: 0, u: 0, e: 0 }; HX.find = false; ({ pose, face } = hop(dt)); embers(); }
    else {
      const near0 = campX - hk.x; if (T0.focus && T0.run && T0.left < 70 && T0.kind !== 'hut' && !T0.scrub) greetings(T0.camp + (T0.kind === 'stars' ? STARS : 0), true);
      if (ahead) { if (!ahead.cold && !Traffic.hearth || !T0.focus || T0.left < 40 || T0.scrub) ahead = null; else if (T0.run && hk.x >= ahead.x - hk.v * .4 - .02) { beginRest(rnd(...EV.campfire.d) + 25); hk.act.x = ahead.x; hk.act.laid = true; if (!ahead.cold) hk.act.come = 0; else onSay(EV.campfire.say); ahead = null; } }
      if (T0.scrub) hk.v = 0; else if (T0.brk) { if (near0 > hk.v * .4 + .02) walk(dt, true, campX); else { drift(dt, campX); if (T0.left > 25) { beginRest(Infinity, T0.kind); hk.act.x = campX; if (Traffic.camp) hk.act.come = 0; } } }
      else walk(dt, T0.focus && T0.run && !hk.halt && !Kit.still, T0.tx - (T0.focus ? .3 * sm(9, 1, T0.left) : 0));
      hk.idleT -= dt; if (hk.idleT < 0) { if (hk.halt) { hk.halt = 0; hk.idleT = rnd(50, 130); } else if (!T0.focus || !T0.run || T0.left > 120 && T0.tx - hk.x < 40) { hk.halt = 1; hk.idleT = rnd(5, 9); } } if (on.star && lv.night > .5) hk.halt = 1; if (HX.dress && hk.v < .1) { hk.halt = 0; face = [.5, 1]; } else if (hk.halt) { pose = 'look'; face = [.55, -1]; }
      const got = Kit.stage(dt, hk, w, T0, hiker); if (got && got.pose) { pose = got.pose; face = got.face; } HX.find = got ? got.shot : false;
      embers(); if (prep >= 0) ({ pose, face } = ready(dt));
    }
    const R = hk.ride, seat = R && R.up; let v = 0; if (seat) v = perch(dt); else {
    const z = w.T(hk.x) + hk.off * -4.9, dx = hk.x - prev[0], dz = z - prev[1], ds = Math.hypot(dx, dz), moving = (v = ds / Math.max(dt, .001)) > .06 || Math.abs(hk.aw) > .03, fx = Math.max(dx, 0), fz = hk.aw ? -4.9 * hk.aw * dt : dz;
    const left = hk.end != null && !act ? hk.end - hk.x : 9, faced = face ? Math.atan2(face[0], face[1]) : null, yawT = face && (!moving || left < .14) ? faced : moving && Math.hypot(fx, fz) > ds * .4 ? Math.atan2(fx, fz) : hk.yaw, q = bend(hk.yaw, yawT, hk.yr); hk.yr = cl(q * ease(3.6, dt), -2.6 * dt, 2.6 * dt) / Math.max(dt, .001); hk.yaw = bend(0, hk.yaw + hk.yr * dt); hk.turn = Math.abs(q);
    const seen = vis.t > 0 && vis.t < 40 ? visitor.g.position : Traffic.near && Traffic.near.p; gaze.copy(seen || _v.set(hk.x + 9 * Math.sin(hk.yaw + Math.sin(U.uT.value * .23) * .3), hiker.root.position.y, z + 9 * Math.cos(hk.yaw + Math.sin(U.uT.value * .23) * .3))); gaze.y += seen ? (vis.t > 0 ? .7 : 1.6) : pose === 'stars' ? 9 : 1.5; if (Kit.eye) gaze.copy(Kit.eye); if (prep >= .5 && prep < 4.9) gaze.set(hk.x + .6 * Math.sin(hk.yaw), hiker.root.position.y, z + .6 * Math.cos(hk.yaw));
    const jumped = Math.hypot(hk.x - hiker.root.position.x, z - hiker.root.position.z) > 2; hiker.root.position.set(hk.x, w.walk(hk.x, z), z); hiker.root.rotation.y = hk.yaw; if (jumped) hiker.reset();
    if (left < 9) END.set(hk.end, 0, w.T(hk.end) + hk.off * -4.9); hiker.step(dt, { v, stop: left < 9 && moving ? END : null, to: face && (!moving || left < 9) ? faced : v < .12 && hk.turn > .3 ? yawT : undefined, back: act && !hut ? .4 : 0, pose: moving ? 'stand' : pose, ground: w.walk, look: gaze, wave: Traffic.near && Traffic.near.greet, path: hk.off ? undefined : hk.x, wind: U.uWind.value, stow: R && R.st > 0 && R.st < 6, hold: prep >= 0 && prep < 7.4 || R && R.st > 0 && R.st < 6 ? '' : !act || act.st === 0 || act.st === 9 ? 'poles' : pose === 'stars' ? '' : pose === 'sip' || act.st === 2 ? 'cup' : '' });
    }
    const fireOn = act && act.lit && act.st < 3 && !hut || lv.inside || Traffic.hearth ? 1 : 0; burn += (fireOn - burn) * ease(fireOn ? Traffic.hearth ? 9 : .5 : 1.3, dt); lv.fire = burn * (lv.inside ? 1 : 1 - sm(5, 24, Math.abs(fire.position.x - hk.x))); flameU.uF.value = lv.inside ? 0 : burn;
    const lampOn = lv.night > .62 && !lv.inside && (prep < 0 || prep > 7.2) && !(act && act.st > 0 && act.st < 9) ? 1 : 0; if (lampOn !== hk.lamp) { if (hk.lamp !== undefined) onCue('lamp'); hk.lamp = lampOn; } lv.lamp += (lampOn - lv.lamp) * ease(5, dt);
    const B = hiker.body; hiker.root.updateMatrixWorld(true); B.lens.getWorldPosition(U.uLp.value); B.bones.lamp.getWorldDirection(U.uLd.value); U.uLd.value.y -= .3; U.uLd.value.normalize(); U.uLi.value = lv.lamp * 2.6; B.lens.material.color.setRGB(.1 + 9 * lv.lamp, .1 + 7.6 * lv.lamp, .1 + 5 * lv.lamp);
    const pl = .06 + .94 * Math.max(sm(.15, .6, lv.night), world.e.ice || T0.lit ? .55 : 0, lv.warm) * glowUp; const north = Kit.S.worn.glow; B.lantern.material.color.setRGB((north ? .9 : 5.5) * pl, (north ? 4.6 : 2.7) * pl, (north ? 2.9 : .8) * pl); U.uGc.value[NG - 1].set(north ? '#7fe6c4' : '#ffa24d'); Kit.swing(dt, hiker, v); B.lantern.getWorldPosition(_v); U.uGl.value[NG - 1].set(_v.x, _v.y + .15, _v.z + .75, (north ? mix(.38, .95, sm(.3, .9, lv.night)) : 1.15) * pl * (1 - .6 * lv.fire) * (1 + 1.2 * lv.warm + (prep > 6 ? 1.4 * glowUp : 0)));
    if ((U.uBase.value > .5 || lv.night > .5) && Math.random() < dt * 1.1) { const p = U.uLp.value, d = U.uLd.value; puff(p.x + d.x * .08, p.y - .1, p.z + d.z * .08, d.x * .22, .1, d.z * .22, 1.7, .07, .42, [1, 1, 1], .22); }
    U.uHx.value = act && hk.off > 0 ? act.x : hk.x;
  }
  function startVisitor() { vis = { t: 0, x: hk.x + 7.5, d: -5 - Math.random() }; let n = 0; while (!world.free(vis.x, world.T(vis.x) + vis.d, 1) && n++ < 12) vis.x += 2; }
  function stepAnimals(dt) {
    stepCovey(dt); if (bird.t >= 0) { bird.t += dt; const u = bird.t / 24, c = cam.position; birdMesh.visible = u < 1; if (u >= 1) bird.t = -1; if (bird.t <= dt || bird.y === undefined) { bird.y = Director.yaw; bird.p = c.clone(); } const a = mix(-46, 62, u), b = -42 - u * 24, cy = Math.cos(bird.y), sy = Math.sin(bird.y), o = bird.p; birdMesh.position.set(o.x + a * cy - b * sy, U.uGround.value + 6 + Math.sin(u * 3.1) * 3.2, o.z + a * sy + b * cy); birdMesh.rotation.set(-.05, Math.PI / 2 + .24 - bird.y, 0); }
    const v = visitor; if (vis.t < 0) { v.g.visible = false; return; } vis.t += dt; const t = vis.t, go = t > 34 ? t - 34 : 0; const inn = Math.min(1, t / 7), sp = go ? 1.5 : t < 7 ? .85 : 0; const x = vis.x + (1 - inn) * 5 + go * 1.1, z = world.T(vis.x) + vis.d - (1 - inn) * 3 - go * 1.2; v.g.visible = t < 48; if (t >= 48) vis.t = -1;
    v.g.position.set(x, world.h(x, z) - .02, z); const yw = go ? 2.3 : t < 7 ? -1 : -.75; vis.yaw = vis.yaw === undefined ? yw : vis.yaw + (yw - vis.yaw) * ease(2, dt); v.g.rotation.y = vis.yaw; v.legs.forEach((l, i) => l.rotation.x = sp ? Math.sin(t * 7 * sp + (i % 3 ? 3.14 : 0)) * .42 : l.rotation.x * .9);
    const up = go || (t > 15 && t < 25) || t < 7; v.neck.rotation.x += ((up ? 0 : 1.75) - v.neck.rotation.x) * ease(2.2, dt);
  }
  const lights = []; let lightT = 0;
  function stepLights(dt) {
    if ((lightT -= dt) < 0) { lightT = .4; lights.length = 0; for (const l of [...world.lights(), ...Traffic.lights()]) { if (l[4] >= U.uLamps.value - .5) continue; const d = Math.hypot(l[0] - hk.x - 3, (l[2] - world.T(hk.x)) * .8); if (d < 62) lights.push([d, l]); } lights.sort((a, b) => a[0] - b[0]); }
    const g = U.uGl.value, lit = U.uLit.value, t = U.uT.value, f = fire.position, fl = .84 + .2 * noise(t * 2.3, 5) + .16 * noise(t * 6.1, 9) + .07 * noise(t * 13, 2); g[0].set(f.x + .05 * Math.sin(t * 13), f.y + .75, f.z + .1, burn * (lv.inside ? 0 : 8.5) * fl);
    const mx = lights.length >= NG - 1 ? lights[NG - 2][0] : 62; for (let i = 1; i < NG - 1; i++) { const l = lights[i - 1]; if (l) g[i].set(l[1][0], l[1][1], l[1][2], l[1][3] * lit * (.95 + .05 * Math.sin(t * 3 + i * 9)) * (1 - sm(mx * .75, mx, l[0]))); else g[i].w = 0; }
  }
  let smokeT = 0, sparkT = 0;
  function stepWeather(dt) {
    const wt = T0.focus && T0.run && T0.left < 120 ? 1 - T0.left / 120 : 0; lv.warm += (wt - lv.warm) * ease(wt ? .8 : .35, dt); U.uLamps.value += cl(T0.lamps - U.uLamps.value, -9, .45 * dt);
    for (const k of ['rain', 'snow', 'wind', 'mist', 'fireflies', 'aurora']) lv[k] += ((on[k] ? 1 : 0) - lv[k]) * ease(on[k] ? .28 : .2, dt);
    const base = { winter: .34, coast: .26, autumn: .34 }[world.e.id], gust = .5 + .5 * noise(U.uT.value * .11, 3); U.uWind.value = base * (.6 + .8 * gust) + lv.wind * (1.1 + 1.3 * gust) + lv.rain * .3;
    const sn = U.uSnow; sn.value = cl(sn.value + (lv.snow > .3 ? lv.snow / 75 : -1 / 260) * dt); U.uRain.value = lv.rain; U.uPud.value = cl(U.uPud.value + (lv.rain > .25 ? lv.rain / 42 : -1 / 210) * dt); U.uWet.value += (lv.rain - U.uWet.value) * ease(lv.rain > U.uWet.value ? .06 : .02, dt);
    const c = cam.position, set = (k, amt, vy, dx, cx = 0, cy = 1, cz = -17) => { const f = fields[k]; f.o.visible = amt > .004; f.u.uAmt.value = amt; if (f.u.uCt) f.u.uCt.value.set(c.x + cx, c.y + cy, c.z + cz); if (f.u.uDr) { const d = f.u.uDr.value; d.y -= vy * dt; d.x += dx * dt; } }, wi = U.uWind.value;
    set('snow', Math.max(world.e.ice ? .24 : U.uBase.value * .12, lv.snow), .95 + lv.snow * .35, wi * 1.5); set('rain', lv.rain, 0, 0, 2, 0, -20);
    set('leaf', world.e.fall ? cl(world.e.fall[2] + lv.wind * .78) : world.e.ice ? 0 : lv.wind * .16, .55, wi * 1.9); const ff = fields.fly; ff.o.visible = lv.fireflies * lv.night > .02; ff.u.uAmt.value = lv.fireflies * lv.night; ff.u.uCt.value.set(hk.x + 3, U.uGround.value + 1.9, world.T(hk.x) - 6);
    if ((smokeT -= dt) < 0) { smokeT = .16; const e = world.rail.funnel(); if (e) puff(e[0], e[1], e[2], e[3] * .34, rnd(1.5, 2.2), rnd(-.2, .2), rnd(3.6, 5.4), 1.2, 5.6, [1.42, 1.4, 1.36], .9); for (const s of world.smokes()) if (Math.abs(s[0] - hk.x) < 55 && Math.random() < .34) puff(s[0] + rnd(-.1, .1), s[1], s[2] + rnd(-.1, .1), rnd(-.05, .05), rnd(.75, 1.05), 0, rnd(5, 8), .55, 3.2, [.95, .98, 1], .17); if (lv.fire > .3 && Math.random() < .5) { const f = fire.position; puff(f.x, f.y + 1.1, f.z, rnd(-.08, .08), rnd(.6, .9), 0, rnd(3, 5), .3, 1.7, [.7, .72, .76], .13); } }
    if (lv.fire > .3 && (sparkT -= dt) < 0) { const pop = Math.random() < .035; sparkT = rnd(.05, .22); for (let i = pop ? 12 : 1; i--;) { const f = fire.position; puff(f.x + rnd(-.14, .14), f.y + rnd(.3, .7), f.z + rnd(-.1, .1), rnd(-.25, .25) * (pop ? 2.2 : 1), rnd(.9, 2.1), rnd(-.2, .2) * (pop ? 2 : 1), rnd(.9, 2.6), rnd(.018, .034), .006, [3.6, 1.35, .28], -1.7); } }
    if (lv.rain > .3) for (let i = 0; i < 3; i++) if (Math.random() < lv.rain * dt * 40) { const x = hk.x + rnd(-13, 17), z = world.T(x) + rnd(-9, 6), y = world.h(x, z); puff(x, y + .05, z, 0, .5, 0, .28, .05, .16, [1, 1, 1], .35); }
    U.uStar.value.x = cl(1 - ((on.star || 0) - 1.5) / 2.2); U.uStar.value.y = on.star > 1.5 && on.star < 3.7 ? Math.sin(U.uStar.value.x * Math.PI) * lv.night : 0;
    lv.sea = world.e.sea ? 1 - sm(world.S * .3, world.S * .8, hk.x) : 0; lv.stream = Math.max(1 - sm(3, 34, world.near('rivers', hk.x)), .72 * world.murmur(hk.x)); lv.lake = 1 - sm(4, 26, world.near('lakes', hk.x));
  }
  const CARD = [-2.4, 6.2, 19.5, 2.2, 2.5, -9], look = new Vector3(), HX = { cast: [], rail: null, ui: 1, side: 0, dress: false, find: false, away: false, film: false, bar: 0 }; let camSnap = true;
  function still(V) {
    const x = hk.x; far.set(x, world.Y(x), world.T(x)); cam.fov = cam.aspect < 1 ? 46 : FOV; cam.updateProjectionMatrix(); cam.position.set(far.x + V[0], far.y + V[1], far.z + V[2]); cam.position.y = Math.max(cam.position.y, world.h(cam.position.x, cam.position.z) + 2.4); look.set(far.x + V[3], far.y + V[4], far.z + V[5]); cam.rotation.order = 'XYZ'; cam.lookAt(look); cam.updateMatrixWorld(); PU.uAp.value = .015;
    _v.copy(hiker.root.position); _v.y += .95; PU.uFoc.value = -_v.applyMatrix4(cam.matrixWorldInverse).z; frame(0);
  }
  function frame(yaw) {
    Post.lens(cam); _v.copy(hiker.root.position); _v.y += .95; _v.project(cam); PU.uC.value.set(cl(_v.x * .5 + .5, .24, .76), cl(_v.y * .5 + .56, .26, .66));
    const q = 84 / Q.shadow, x = hk.x; sun.target.position.set(Math.round((x + 6 + 13 * Math.sin(yaw)) / q) * q, world.Y(x), Math.round((world.T(x) - 9) / q) * q); sun.position.copy(sun.target.position).addScaledVector(P0.ld, 90); sky.position.copy(cam.position);
  }
  let seen = null, rumble = 0; function stepTrain(dt) {
    const r = world.rail, n = r.run; if (!n) return; const p = { dx: r.u(hk.x), v: n.v }; if (!n.told) { n.told = true; onTrail('whistle', p); if (seen !== n.q) { seen = n.q; onSay('A train crosses the valley'); } } if ((rumble -= dt) < 0) { rumble = .12; onTrail('train', p); }
  }
  function stepCam(dt) {
    if (shot !== null || Director.fixed) return still(shot !== null ? CARD : Director.fixed); if (camSnap) Director.cut(); HX.cut = camSnap; camSnap = false; const a = hk.act, near = a && a.st > 0 && a.st < 3;
    Object.assign(HX, { cam, world, hk, T0, v: hk.act ? 0 : hk.v, idle: T0.idle && prep < 0, cast: Traffic.cast(), rail: world.rail.run && Math.abs(world.rail.u(hk.x)) < 105 && lv.mist < .6 ? world.rail.u(hk.x) : null, sky: (on.aurora > 6 || on.star) && lv.night > .5, dy: hk.dy += ((hk.ride && hk.ride.up ? .8 * hk.ride.e : near && a.kind !== 'hut' ? -.25 : 0) - hk.dy) * (HX.cut ? 1 : ease(1.6, dt)), key: prep >= 0 && prep < 8 ? 'prep' : HX.dress ? 'dress' : HX.find && !a ? 'find' : a && a.kind === 'hut' && (hk.off > .2 || a.st === 0) ? 'door' : near ? T0.brk && T0.last ? 'top' : a.kind === 'stars' || on.aurora || on.star ? 'stars' : 'camp' : T0.idle ? 'idle' : 'walk' });
    const r = Director.step(dt, HX); PU.uFoc.value = r.foc; PU.uAp.value = r.ap; frame(Director.yaw);
  }
  function guess() {
    const gl = R3.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), n = gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    return /NVIDIA|GeForce|RTX|GTX|Quadro|Radeon (RX|Pro|VII)|Arc\(TM\) [AB]\d|Apple M\d+ (Pro|Max|Ultra)/i.test(n) ? 'high' : /SwiftShader|llvmpipe|Basic Render|Intel.*HD/i.test(n) ? 'low' : 'medium';
  }
  let turning = 0, asked = null, after = null;
  function change(name, then) {
    asked = name; if (then) after = then; const id = ++turning, rich = film || name === 'ultra', go = () => { if (id !== turning) return; const f = after; asked = after = null; quality(name); f?.(); }; if (!world || Rich.on === rich) return go();
    const tier = name in TIERS ? name : guess(), taps = rich ? [...new Set(LEVEL.slice(Math.max(0, LEVEL.indexOf(tier))).map(l => FILM[l].taps || TIERS[tier].taps))] : [TIERS[tier].taps];
    (rich ? Rich.ahead() : Promise.resolve()).then(() => id === turning && Post.warm(scene, fx, cam, { film: rich, next: rich, gentle: true, taps, also: [...Traffic.spares().map(r => [r, scene]), ...Room.spares()] })).then(go, go);
  }
  function quality(name) {
    if (name !== want) { less = 0; pace.back = 150000; } pace.slow(pace.last, 6000); want = name; Q.tier = name in TIERS ? name : guess(); const rich = film || Q.tier === 'ultra'; Object.assign(Q, FILM.none, TIERS[Q.tier], rich ? FILM[LEVEL[Math.min(2, rank() + less)]] : {}, { film: rich }); Rich.turn(rich); U.uPom.value = Q.pom; scale = 1; top = rank() ? 1 : 1.6; meter.reset();
    sun.shadow.map?.dispose(); sun.shadow.map = null; sun.shadow.mapSize.set(Q.shadow, Q.shadow); resize();
  }
  function resize() {
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    const r = R3.domElement.getBoundingClientRect(), d = devicePixelRatio || 1, most = Math.sqrt(Q.px * 1e6 / (r.width * r.height)); sharpest = d * Q.ss / most;
    Post.resize(r.width, r.height, Math.min(d * Q.ss, most * scale), cam, Math.min(d, 2));
  }
  const meter = {
    gl: null, ext: null, q: null, ms: 0, n: 0,
    reset() { this.ms = 0; this.n = 0; },
    around(f) { const { gl, ext } = this; if (!ext || this.q) return f(); this.q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, this.q); f(); gl.endQuery(ext.TIME_ELAPSED_EXT); },
    add(ms) { if (this.n++ > 40) this.ms += (ms - (this.ms || ms)) * .06 + (this.ms ? 0 : ms); },
    read(gap) { const { gl, ext, q } = this; if (!ext) return this.add(gap - 4); if (!q || !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return; if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) this.add(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); this.q = null; },
  };
  const pace = {
    r: 1000 / 60, last: 0, sum: 0, n: 0, best: 99, next: 99, windows: 0, fast: false, after: 9000, back: 150000, seen: 0, late: 0, bad: 0,
    tick(now) {
      const d = now - this.last; this.last = now; if (d < 3 || d > 50) return; this.sum += d; if (++this.n < 48) return; const m = this.sum / this.n; this.sum = this.n = 0; this.best = Math.min(this.best, m); this.next = Math.min(this.next, m); this.r = Math.max(4, Math.min(17.2, this.best)); if (++this.windows % 40 === 0) { this.best = this.next; this.next = 99; }
    },
    every(ms) { return Math.max(1, Math.ceil(ms / this.r - .03)) * this.r; },
    step(full) { return this.every(full ? this.fast ? 6.7 : 13 : 29); },
    slow(now, wait) { this.fast = false; this.after = now + wait; },
    try(gap, now, fits) {
      if (!this.fast) { if (now < this.after || !fits || this.every(6.7) > this.every(13) - 1) return false; this.fast = true; this.seen = this.late = this.bad = 0; return true; }
      if (!fits) { this.slow(now, 20000); return false; } if (gap > this.step(true) + this.r * .5) this.late++; if (++this.seen < 40) return true; this.bad = this.late > 7 ? this.bad + 1 : 0; this.seen = this.late = 0; if (this.bad < 2) return true;
      this.slow(now, this.back); this.back = Math.min(this.back * 2, 1.8e6); return false;
    },
  };
  const even = { sum: 0, n: 0, rose: -1e9, after: 0, rest: 20000,
    look(gap, step, now, room) {
      this.sum += gap; if (++this.n < 90) return 1; const g = this.sum / this.n; this.sum = this.n = 0;
      if (g > Math.min(step * 1.2, 24)) { if (now - this.rose < 25000) this.rest = Math.min(this.rest * 2, 1.2e6); this.after = now + this.rest; return Math.max(.6, Math.min(.92, Math.sqrt(step * .9 / g))); }
      if (!room || now < this.after) return 1; this.rose = now; this.after = now + this.rest; return 1.12;
    },
  };
  let top = 1, sharpest = 1, film = false, less = 0, want = 'auto'; const LEVEL = ['high', 'medium', 'low'], rank = () => Math.max(0, LEVEL.indexOf(Q.tier));
  function adapt(gap, now, step) {
    if (gap > 400) return; meter.read(gap); const m = meter.ms, best = meter.ext ? top : Math.min(top, 1), full = Math.min(best, sharpest) * .97; if (pace.try(gap, now, Q.film && !less && scale >= full && !(meter.ext && (pace.fast ? m > pace.every(6.7) * 1.05 : meter.n < 60 || m > pace.every(6.7) * .85)))) return;
    const k = !meter.ext ? even.look(gap, step, now, scale < full) : m > 16.8 ? Math.max(.6, Math.min(.92, Math.sqrt(13.5 / m))) : meter.ext && m && m < 9.5 && meter.n > 420 ? Math.min(1.25, Math.sqrt(12.5 / m)) : 1;
    if (meter.ext && meter.n < 90 || k === 1) return; const to = cl(scale * k, .42, best); if (Q.film && to < .52 && rank() + less < 2) { less++; quality(want); } else if (Math.abs(to / scale - 1) > .03) { scale = to; resize(); } meter.reset();
  }
  const movers = () => { const list = scene.children.filter(o => o !== world.group && o !== sky && !o.isLight && o !== birdMesh && o !== covey.mesh && o !== sun.target && o !== fire), t = world.rail.train; if (t) list.push(t); return list; }, HOT = [0, 1, 2, 3, 4, 5].map(() => [0, 0, 0, 1, 0]);
  function air(dt) {
    Post.span += dt; const f = fire.position, low = sm(.42, .14, U.uSun.value.y) * (1 - lv.night), H = Post.heat; H.length = 0; if (!Q.lens && !Q.fog) return; const put = (x, y, z, r, k) => { const h = HOT[H.length]; if (!h || calm) return; h[0] = x; h[1] = y; h[2] = z; h[3] = r; h[4] = k; H.push(h); };
    if (lv.inside) return Room.heat(put); if (burn > .02) put(f.x, f.y + 1.1, f.z, .62, burn); const e = world.rail.funnel(); if (e) put(e[0], e[1] + .5, e[2], 2.2, 1.3); for (const s of world.smokes()) if (Math.abs(s[0] - hk.x) < 40) put(s[0], s[1] + .1, s[2], .7, .8);
    Post.bank = (.0035 + .009 * low + .007 * lv.night + .034 * lv.mist + .008 * lv.rain) * (1 - .7 * world.above); Post.shim = (calm ? 0 : world.e.id === 'canyon' ? .95 : .16) * sm(.45, .8, U.uSun.value.y) * (1 - lv.night) * (1 - Math.max(lv.rain, lv.mist, lv.snow)) * (1 - U.uBase.value); Post.level = world.level(hk.x);
    if ((ringT -= dt) < 0) { ringT = rnd(2.5, 9); const p = !world.e.ice && world.ring(hk.x); if (p) Water.drop(p[0], p[1], rnd(.16, .3), rnd(.03, .06)); }
  }
  let ringT = 3;
  const draw = () => { if (!lv.inside) { Tracks.flush(R3, hk.x, lv.snow); Water.ripples(Post.span, hk.x, world.T(hk.x), lv.rain, true); } Glass.step(cam); if (lv.inside) Room.draw(cam); else { if (HX.cut) Post.fresh(); Post.draw(scene, fx, cam, sun); } Post.span = 0; Glass.draw(R3); };
  function photo(h) {
    const keep = [cam.position.clone(), cam.quaternion.clone(), PU.uShade.value.clone(), fade, cam.fov, PU.uAp.value, camSnap, PU.uFoc.value], open = Post.shutter; shot = h; Post.shutter = 0; P0.first = true; light(0); stepCam(1 / 60); world.update(hk.x, cam.position, Director.yaw); PU.uShade.value.set(0, 0, 0); PU.uFade.value = 0; const look = [PU.uFilm.value, PU.uBar.value]; PU.uFilm.value = PU.uBar.value = PU.uOld.value = 0; if (Q.mir) Post.draw(scene, fx, cam, sun); Post.draw(scene, fx, cam, sun); [PU.uFilm.value, PU.uBar.value] = look;
    const src = R3.domElement, c = document.createElement('canvas'), k = Math.min(src.width / 3, src.height / 2), w = k * 3, hh = k * 2; c.width = 900; c.height = 600; c.getContext('2d').drawImage(src, (src.width - w) / 2, (src.height - hh) / 2, w, hh, 0, 0, 900, 600);
    shot = null; P0.first = true; cam.position.copy(keep[0]); cam.rotation.order = 'YXZ'; cam.quaternion.copy(keep[1]); cam.fov = keep[4]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); Post.lens(cam); PU.uAp.value = keep[5]; PU.uShade.value.copy(keep[2]); PU.uFade.value = fade; camSnap = keep[6]; PU.uFoc.value = keep[7]; light(0); draw(); Post.shutter = open; return c;
  }
  let wait = null, sky, last = 0, acc = 0, seg = null, held = false;
  const reveal = () => { if (held) { held = false; fadeTo = 0; } };
  function place() { hold = 0; ahead = ash = null; burn = 0; Kit.clear(); Traffic.clear(); if (lv.inside) Room.leave(); lv.inside = 0; if (hk.ride) { hk.ride = null; hiker.root.rotation.set(0, hk.yaw, 0); hiker.reset(); } hk.x = T0.tx; hk.v = 0; hk.ov = 0; hk.off = 0; hk.act = null; hk.halt = 0; lv.fire = 0; camSnap = true; settle(); if (Dog.on) Dog.home(hk); Tracks.reset(hk.x, world, Dog.on); }
  function set(s) {
    const e = REGIONS[s.r], same = world && world.e.id === e.id; seg = s; if (world) world.dispose(); if (!same || !hiker) { if (hiker) { hiker.cone.geometry.dispose(); hiker.cone.material.dispose(); hiker.dispose(); } if (visitor) { scene.remove(visitor.g); visitor.g.traverse(m => m.geometry?.dispose()); } hiker = makeHiker(e); Room.brew(); Dog.prepare(1e9); visitor = makeVisitor(e); scene.add(hiker.root, visitor.g); }
    world = World(e, s.L, s.need, s.x); scene.add(world.group); PU.uTint.value.set(e.deep); Traffic.world(world, hk, T0, lv); Traffic.ahead = r => Post.ahead(r, cam, scene); if (e.fall) { fields.leaf.u.uFa.value.set(e.fall[0]); fields.leaf.u.uFb.value.set(e.fall[1]); } else { fields.leaf.u.uFa.value.set('#8fa04a'); fields.leaf.u.uFb.value.set('#c9b25a'); }
    for (const k in on) delete on[k]; for (const k in lv) if (k !== 'night' && k !== 'inside') lv[k] = 0; bird.t = vis.t = covey.t = -1; covey.f = null; covey.mesh.visible = false; U.uSnow.value = 0; P0.first = true; fade = 1; fadeTo = 0; brisk = false; pendingJump = false; veil = ''; if (prep >= 0) { prep = 0; glowUp = 0; } else glowUp = 1; nextEv = 14; place(); far.set(hk.x, world.Y(hk.x), world.T(hk.x)); cam.position.set(hk.x, 9, 27);
    const w = wait = Promise.race([Post.warm(scene, fx, cam, { tell: onWarm }), new Promise(r => setTimeout(r, 12000))]).then(() => { if (wait === w) wait = null; }); return w;
  }
  function sim(now) {
    let dt = (now - last) / 1000; if (dt < .002 || !world) return 0; last = now; dt = Math.min(dt, 1);
    const ts = api.speed; U.uT.value += dt * ts;
    if (T0.seg !== seg && !T0.scrub) pendingJump = true;
    if (!hk.act && !T0.scrub && Math.abs(T0.tx - hk.x) > (T0.focus ? 240 : 14 + STARS)) pendingJump = true;
    if (pendingJump && !fadeTo && T0.seg === seg && Math.abs(T0.tx - hk.x) < 3 + STARS && hk.off > 0 === T0.brk && !lv.inside === !(T0.brk && T0.kind === 'hut' && T0.left > 25)) pendingJump = false;
    if (pendingJump) { fadeTo = 1; brisk = true; if (fade > .97) { pendingJump = false; veil = ''; P0.first = true; delete on.night; if (T0.seg !== seg) { set(T0.seg).then(reveal, reveal); setTimeout(reveal, 6000); fade = fadeTo = 1; held = true; } else { place(); if (!held) fadeTo = 0; } } }
    else if (veil) { fadeTo = 1; brisk = true; if (fade > .97) { veil === 'in' ? enter() : leave(); veil = ''; fadeTo = 0; } }
    PU.uFilm.value += ((Q.film ? 1 : 0) - PU.uFilm.value) * ease(2.2, dt); PU.uMx.value = .0155 + .0045 * PU.uFilm.value; HX.film = film; HX.bar = PU.uBar.value = Math.max(0, PU.uBar.value + ((film && HX.away ? api.bar() : -.004) - PU.uBar.value) * ease(1.9, dt));
    fade += (fadeTo - fade) * ease(fadeTo ? 12 : brisk ? 3.4 : 1.6, dt); PU.uFade.value = fade;
    schedule(dt * ts); light(dt); stepWeather(dt); stepHiker(dt); doors(dt); if (lv.inside) { hiker.root.visible = false; Room.step(dt, T0, lv, on, cam); air(dt); return dt; } hiker.root.visible = true; Room.prepare(world.e, 2.5); if (Dog.on) Dog.follow(dt, hk, world, lv, T0, vis.t > 0 ? visitor.g.position : null); stepAnimals(dt); stepCam(dt); if (!stepped) Traffic.step(dt, hk, T0, lv); stepped = false; world.update(hk.x, cam.position, Director.yaw); stepTrain(dt); stepLights(dt); stepPuffs(dt); air(dt); return dt;
  }
  const api = {
    speed: 1, get ahead() { return !!ahead; }, hx: HX, covey, puff, get puffs() { return puffs; }, get fx() { return fx; }, stepPuffs, clearPuffs() { pool.forEach(p => { p.l = 0; }); }, cue: k => onCue(k), FXU, field, G_HID, makeFlame, draw, T0, hk, lv, on, force, ENVS, EV, U, PU, get world() { return world; }, get fps() { return api._f; }, get gl() { return R3; }, get scene() { return scene; }, get cam() { return cam; }, get hiker() { return hiker; }, get drawn() { return acc; },
    init(canvas, level) {
      R3 = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); R3.toneMapping = THREE.NoToneMapping; R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap; Post.init(R3); Rich.init(R3); Water.init(R3); Post.movers = movers; if (calm) Post.shutter = 0; meter.gl = R3.getContext(); meter.ext = meter.gl.getExtension('EXT_disjoint_timer_query_webgl2');
      scene = new THREE.Scene(); fx = new THREE.Scene(); cam = new THREE.PerspectiveCamera(FOV, 1.7, NEAR, FAR); hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; const s = sun.shadow; Object.assign(s.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 5, far: 190 }); s.bias = -.0006; s.normalBias = .06; s.radius = 3; scene.add(hemi, sun, sun.target); for (const l of [hemi, sun]) l.layers.enable(Post.LAYER);
      assets(); sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -5; scene.add(sky); starField(); field('snow', 0, 2600, [54, 26, 50], '.105'); field('leaf', 1, 170, [46, 18, 40], '.17'); field('fly', 2, 80, [34, 4.6, 22], '.16'); rainField(); initPuffs();
      Traffic.init({ scene, cam, say: t => onSay(t), snd: (n, p) => onTrail(n, p) }); fire = makeFire(); fire.visible = false; birdMesh = makeBirds(); scene.add(fire, birdMesh, makeCovey()); quality(level); addEventListener('resize', resize);
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
    },
    dress() { if (hiker) { hiker.body.dress(Kit.hero(world.e)); Kit.wear(hiker); } },
    set, photo, get prep() { return prep; }, ritual(on) { prep = on ? 0 : -1; if (on) { glowUp = 0; hk.halt = 0; } else glowUp = Math.max(glowUp, .6); },
    jump() { pendingJump = true; }, sim, on_(o) { onSay = o.say || onSay; onStep = o.step || onStep; onCue = o.cue || onCue; onTrail = o.trail || onTrail; onWarm = o.warm || onWarm; },
    frame(now, full) {
      full = full || Q.still > 30; pace.tick(now); const step = pace.step(full); if (wait || now - acc < step - pace.r * .5) return false; const gap = now - acc; acc = now; const dt = sim(now); if (!dt) return false;
      meter.around(draw); api._f = mix(api._f || 30, 1000 / gap, .05); if (full) adapt(gap, now, step); return true;
    }, quality, change, bar() { const a = cam.aspect; return a < 1 ? .07 : cl((1 - a / 2.39) / 2, 0, .135); }, get film() { return film; }, set film(on) { if (film === !!on) return; film = !!on; if (Q.tier === 'ultra') return; less = 0; change(asked || want); }, get scale() { return scale; }, get ms() { return meter.ms; },
  };
  return api;
})();
