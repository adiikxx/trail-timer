'use strict';
const G_FINE = `uniform highp sampler3D tN3;vec3 sunRaw=vec3(0.),sunLit=vec3(0.),sunTo=vec3(0.,1.,0.);float relS=1.,cav=1.,rgh=-1.;
const mat3 GR=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
vec4 turned(vec3 q){vec4 s=texture(tN3,GR*q);s.xyz=((s.xyz*2.-1.)*GR)*.5+.5;return s;}
vec3 dents(vec3 n,vec3 g,float k){g=(viewMatrix*vec4(g*2.-1.,0.)).xyz;return normalize(n-k*(g-n*dot(g,n)));}
vec3 seep(float d,vec3 w){return max(vec3(0.),(d+w)/(1.+w))-max(0.,d);}
`;
const G_LAND = `uniform sampler2D tG0,tG1,tG2;uniform float uPom;float wP=0.,wS=0.,gA=0.;vec4 gm=vec4(.5,.5,1.,.95);vec2 gd=vec2(0.);const vec3 GK=vec3(.2439,.1923,.1351);
float gh(vec2 x,vec3 l){float h=0.;if(wS<.99){if(wP<.99)h=textureLod(tG1,x*GK.y,l.y).b;if(wP>.01)h=mix(h,textureLod(tG0,x*GK.x,l.x).b,wP);}if(wS>.01)h=mix(h,textureLod(tG2,x*GK.z,l.z).b,wS);return h;}
vec4 gt(sampler2D t,vec2 x,vec2 a,vec2 b,float k){return textureGrad(t,x*k,a*k,b*k);}
`;
const LAND_TOP = `vec3 gq=vW;{float rz=vn(vW*.9),st=smoothstep(.80,.62,gN.y+(rz-.5)*.16),s0=max(0.,vSn);wP=1.-smoothstep(.5,.95,abs(vD+(rz-.5)*.35));wS=smoothstep(.25,.75,clamp(s0+uSnow*1.3-st*.85-(rz-.5)*.7*(1.-s0)*(1.-uSnow),0.,1.));
vec3 V=vW-cameraPosition;float D=length(V);V/=D;vec2 x=vW.xz,ax=dFdx(x),ay=dFdy(x);float near=smoothstep(54.,20.,D);
vec3 L=inverseTransformDirection(directionalLights[0].direction,viewMatrix);gA=mix(mix(.085,.055,wP),mix(.24,.045,smoothstep(2.1,.8,abs(vD))),wS)*(1.-st);
vec3 l=log2(max(1.,1024.*sqrt(length(ax)*length(ay)))*GK*vec3(1.,1.,.5));float s=0.;
if(uPom>.5&&gA*near>.004){float A=gA*near,c=max(-dot(V,gN),.14);vec2 d=(V.xz+gN.xz*c)*A/c;float n=floor(mix(uPom,uPom*.5,smoothstep(.2,.7,c))),k=1./n,h0=0.,h=0.;
for(int i=0;i<40;i++){if(float(i)>n)break;h0=h;h=1.-gh(x+d*s,l)-s;if(h<=0.)break;s+=k;}
float b=h0/max(h0-h,1e-4);s=clamp(s-k+k*b,0.,1.);x+=d*s;
float up=dot(L,gN);if(up>.05){vec2 e=(L.xz-gN.xz*up)*A/max(up,.16);float top=1.-s,o=0.;for(int i=1;i<=7;i++){float q=float(i)/7.;q*=q;o=max(o,(gh(x+e*q*s,l)-top-q*s)/(.06+q*.42));}relS=1.-clamp(o,0.,1.)*smoothstep(.004,.02,A)*mix(.92,.6,wS);}}
gq=vec3(x.x,vW.y,x.y);gm=vec4(0.);if(wS<.99){if(wP<.99)gm=gt(tG1,x,ax,ay,GK.y);if(wP>.01)gm=mix(gm,gt(tG0,x,ax,ay,GK.x),wP);}if(wS>.01)gm=mix(gm,gt(tG2,x,ax,ay,GK.z),wS);
float far=smoothstep(140.,40.,D);gd=-(gm.xy*2.-1.)*24.*gA*mix(mix(GK.y,GK.x,wP),GK.z,wS)*1.35*far*(1.-st);cav=mix(1.,smoothstep(-.12,.62,gm.b),far*.62*(1.-st));}
`;
const LAND_TONE = `{float a=(1.-smoothstep(.66,.80,gm.a))*wP*(1.-wS)*(1.-stp),t=vn(gq*vec3(5.,1.,5.)+4.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(uRock,diffuseColor.rgb,.32)*(.72+.62*t)*(1.-.3*uWet),a*.72);
diffuseColor.rgb*=mix(1.,mix(.66,1.14,smoothstep(.05,.8,gm.b)),(1.-wS)*(1.-stp)*.85);rgh=mix(gm.a,.92,stp)*mix(1.,mix(.60,.40,wP),uWet*(1.-wS));rgh=max(mix(rgh,rgh*.8,tk.x*(1.-wS)*uWet),.43);}
`;
const LAND_FORM = `normal=normalize(normal+(viewMatrix*vec4(gd.x,0.,gd.y,0.)).xyz);if(stp>.02){vec3 q=vW*vec3(.35,.95,.35);vec4 a=texture(tN3,q*.55),b=texture(tN3,q*2.1);normal=normalize(mix(normal,dents(dents(normal,a.xyz,.55),b.xyz,.4),stp));cav*=mix(1.,.5+.7*a.a,stp*.8);}
`;
const LAND_GLOW = `{float d=dot(inverseTransformDirection(normal,viewMatrix),sunTo),s=wS*(1.-stp*.6);gl_FragColor.rgb+=diffuseColor.rgb*.3183*s*(sunLit*seep(d,vec3(.18,.34,.52))+sunLit*(1.-relS)*vec3(.10,.20,.34)*max(0.,d+.3));
vec3 v=normalize(vW-cameraPosition);float w=uWet*(1.-sn)*(1.-stp);if(w>.02){vec3 r=reflect(v,inverseTransformDirection(normal,viewMatrix));r.y=abs(r.y);float f=pow(max(1.-max(-dot(v,gN),0.),0.),4.);gl_FragColor.rgb+=skyc(r)*f*w*(1.-rgh)*.34*cav;}}
`;
const SUNNY = c => c.replace(/(directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;\s*#endif)/, (_, a) => `sunRaw=directLight.color;sunTo=inverseTransformDirection(directLight.direction,viewMatrix);\n#ifdef USE_SHADOWMAP\n${a.replace(/\s*#endif$/, '')}\n#endif\nsunLit=directLight.color;directLight.color*=relS;\n#endif`).replace('#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )', '#if 1');
const RIM = (k, s = '1.') => `{vec3 v=normalize(vW-cameraPosition),wn=inverseTransformDirection(normal,viewMatrix);float f=pow(1.-clamp(-dot(wn,v),0.,1.),3.4),b=max(dot(v,sunTo),0.);gl_FragColor.rgb+=f*${s}*${k}*((diffuseColor.rgb*.55+.06)*sunLit*(.05+.62*b*b)*smoothstep(-.35,.3,dot(wn,sunTo)+b*.6)+(diffuseColor.rgb*.5+.04)*skyc(normalize(vec3(wn.x,abs(wn.y)*.6+.05,wn.z)))*.34);}`;
const GRIT = (q, a, b, x = '') => `{vec3 q=${q};vec4 a=turned(q*.9),b=turned(q*4.3+.37);float k=smoothstep(60.,14.,distance(vW,cameraPosition));normal=dents(normal,a.xyz,${a});normal=dents(normal,b.xyz,${b}*k);roughnessFactor=clamp(roughnessFactor+(a.a-.5)*.35+(b.a-.5)*.5*k,.22,1.)*mix(1.,.62,uWet*.8);cav=mix(1.,.62+.62*a.a*.6+.62*b.a*.4,.7);diffuseColor.rgb*=mix(1.,.80+.4*(a.a*.5+b.a*.5),.8);${x}}`;
const FINE = {
  '': { fn: GRIT('vRq*mix(vec3(1.),vec3(.34,1.5,.9),smoothstep(.1,.32,(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))+.01)))', '.34', '.42'), fe: 'gl_FragColor.rgb+=diffuseColor.rgb*.3183*sn*sunLit*seep(dot(gN,sunTo),vec3(.18,.34,.52));' },
  bare: { fn: GRIT('vRq*2.', '.2', '.26') },
  tree: { fn: GRIT('vRq*vec3(2.6,.62,2.6)', '.62', '.5'), fe: 'gl_FragColor.rgb+=diffuseColor.rgb*.3183*sn*sunLit*seep(dot(gN,sunTo),vec3(.18,.34,.52));' },
  far: { fn: `{vec4 a=texture(tN3,vRq*vec3(.011,.017,.011)),b=texture(tN3,vRq*vec3(.045,.06,.045));normal=dents(normal,a.xyz,.42);normal=dents(normal,b.xyz,.36);cav=.7+.45*b.a;}` },
  leaf: { fe: `{vec3 v=normalize(vW-cameraPosition),wn=inverseTransformDirection(normal,viewMatrix);float b=max(dot(v,sunTo),0.),t=max(0.,.35-dot(wn,sunTo))*.74;vec3 c=diffuseColor.rgb,k=c/(max(c.r,max(c.g,c.b))+.02);gl_FragColor.rgb+=(1.-sn)*(sunLit*.75+sunRaw*.25)*c*mix(vec3(1.),k*vec3(1.25,1.2,.55),.75)*(.24*t+.62*b*b*b*(.35+t));gl_FragColor.rgb+=sn*c*.3183*sunLit*seep(dot(wn,sunTo),vec3(.18,.34,.52));}` },
  person: { fe: RIM('(.55+.5*kF)', 'vP.x') + `if(vK==3){vec3 wn=inverseTransformDirection(normal,viewMatrix),v=normalize(vW-cameraPosition);float d=dot(wn,sunTo),b=max(dot(v,sunTo),0.);gl_FragColor.rgb+=diffuseColor.rgb*.3183*sunLit*(seep(d,vec3(.58,.24,.13))*1.25+vec3(1.,.26,.12)*b*b*max(0.,.55-abs(d))*.9);gl_FragColor.rgb+=diffuseColor.rgb*vec3(.55,.13,.05)*glow(vW,-wn)*.45;}` },
  fur: { fe: RIM('(.45+.75*vS)') }, hide: { fe: RIM('.8', 'vK.r') }, lock: { fe: RIM('.7') }, coach: { fe: RIM('.5') },
  grain: { fn: GRIT('gp*vec3(.35,3.4,3.4)', '.26', '.42') }, stone: { fn: GRIT('vW*2.2', '.62', '.55') }, paint: { fn: GRIT('vW*vec3(1.2,5.,1.2)', '.12', '.18') }, plaster: { fn: GRIT('vW*1.3', '.34', '.2') }, wool: { fn: GRIT('vW*5.', '.5', '.6') }, art: {}, rail: null, ember1: {}, ember2: {},
};
const G_WAVE = `uniform sampler2D tRip,tPla;uniform vec4 uRip;uniform mat4 uPlaM;uniform vec2 uPla;
vec3 waves(vec2 p){if(uRip.w<=0.)return vec3(0.);vec2 u=(p-uRip.xy)*uRip.z+.5,k=smoothstep(vec2(0.),vec2(.07),u)*smoothstep(vec2(1.),vec2(.93),u);float m=k.x*k.y*uRip.w;if(m<=0.)return vec3(0.);
 float e=1./768.,c=uRip.z/(2.*e)*(uRip.z>.04?2.6:4.5);return vec3((textureLod(tRip,u+vec2(e,0.),0.).r-textureLod(tRip,u-vec2(e,0.),0.).r)*c,(textureLod(tRip,u+vec2(0.,e),0.).r-textureLod(tRip,u-vec2(0.,e),0.).r)*c,1.)*m;}
vec4 twin(vec3 w,vec3 n,float tol){float k=uPla.y*smoothstep(tol,tol*.4,abs(w.y-uPla.x));if(k<=0.)return vec4(0.);vec4 c=uPlaM*vec4(w,1.);vec2 u=c.xy/c.w+n.xz*vec2(.10,.16);
 vec2 e=smoothstep(vec2(-.01),vec2(.02),u)*smoothstep(vec2(1.01),vec2(.98),u);return vec4(min(textureLod(tPla,clamp(u,.001,.999),0.).rgb,vec3(6.)),k*e.x*e.y);}
`;
const Rich = (() => {
  const all = new Set(), ShaderNoise = `float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float pn(vec2 p,vec2 n,float s){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,n)+s,b=mod(i+1.,n)+s;return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y);}
float fb(vec2 p,vec2 n,float s){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*pn(p*n,n,s);n*=2.;a*=.5;s+=13.;}return r/.97;}
vec2 pebble(vec2 p,float n,float want,float s,float big){p*=n;vec2 c=floor(p),r=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=c+vec2(x,y),m=mod(g,n)+s;float a=h21(m);if(a>want)continue;a/=want;vec2 o=p-g-.5-(vec2(h21(m+7.),h21(m+19.))-.5)*(1.-big);float t=h21(m+43.)*6.2832,k=big*(.55+.45*h21(m+31.));o=mat2(cos(t),-sin(t),sin(t),cos(t))*o;o.y*=1.15+.6*h21(m+53.);float u=atan(o.y,o.x),d=length(o)/k*(1.+.09*sin(u*3.+a*40.)+.06*sin(u*5.+a*90.)),h=sqrt(max(0.,1.-d*d*d))*(.55+.45*a)*(1.+(o.x/k)*.28*(h21(m+61.)-.5));if(h>r.x)r=vec2(h,a+.001);}return r;}`;
  const LAYERS = [
    `vec2 f(vec2 p){float s=fb(p,vec2(7.),1.),l=pn(p*vec2(17.),vec2(17.),5.);vec2 a=pebble(p,9.,.42,3.,.40),b=pebble(p+.013,21.,.46,71.,.42),c=pebble(p+.031,53.,.55,131.,.44);float soil=.06+.36*s+.08*l;float h=max(soil,max(a.x*.86+.10*s,max(.10+b.x*.46+.1*s,.12+c.x*.24+.14*s)));float k=smoothstep(.0,.05,h-soil);return vec2(min(h,1.),mix(.93,.56+.10*pn(p*90.,vec2(90.),2.),k));}`,
    `vec2 f(vec2 p){vec2 w=vec2(pn(p*6.,vec2(6.),3.),pn(p*6.,vec2(6.),9.))*.06;float b=1.-abs(fb(p+w,vec2(5.),21.)*2.-1.),s=fb(p+w*2.,vec2(13.),33.),t=pn((p+w)*vec2(67.,41.),vec2(67.,41.),4.),u=pn((p+w)*vec2(37.,89.),vec2(37.,89.),8.);vec2 a=pebble(p,15.,.10,3.,.38);float h=.12+.42*b*b+.30*s+.12*max(t,u);h=max(h,a.x*.62*step(.001,a.y)+.12);return vec2(min(h,1.),mix(.96,.62,smoothstep(.02,.1,a.x*.62+.12-.12-.42*b*b-.30*s)));}`,
    `vec2 f(vec2 p){vec2 w=vec2(pn(p*3.,vec2(3.),2.),pn(p*3.,vec2(3.),51.))*.34;vec2 q=p+w;float r=.62*pn(q*vec2(3.,8.),vec2(3.,8.),7.)+.26*pn(q*vec2(7.,17.),vec2(7.,17.),17.)+.12*pn(q*vec2(13.,31.),vec2(13.,31.),29.),u=.5+.5*sin(6.2832*(q.y*26.+1.6*pn(q*vec2(9.),vec2(9.),41.))),k=smoothstep(.45,.75,pn(p*4.,vec2(4.),61.)),g=pn(p*vec2(120.),vec2(120.),3.);float h=.16+.80*smoothstep(.2,.78,r)-.05*k*u;return vec2(clamp(h+.012*g,0.,1.),.80-.18*g);}`];
  let R3, ready = false;
  function* volume() {
    const N = 64, H = new Float32Array(N * N * N), D = new Uint8Array(N * N * N * 4), r = rng(77);
    for (const [p, a] of [[5, .52], [11, .30], [23, .18]]) {
      const L = Float32Array.from({ length: p * p * p }, () => r()), at = new Int32Array(N), nx = new Int32Array(N), w = new Float32Array(N); for (let i = 0; i < N; i++) { const q = i / N * p, k = q | 0, f = q - k; at[i] = k; nx[i] = (k + 1) % p; w[i] = f * f * (3 - 2 * f); }
      for (let z = 0, i = 0; z < N; z++, yield) for (let y = 0; y < N; y++) { const a0 = (at[z] * p + at[y]) * p, a1 = (at[z] * p + nx[y]) * p, b0 = (nx[z] * p + at[y]) * p, b1 = (nx[z] * p + nx[y]) * p, wy = w[y], wz = w[z]; for (let x = 0; x < N; x++, i++) { const k = at[x], n = nx[x], c = w[x], u = L[a0 + k] + (L[a0 + n] - L[a0 + k]) * c, v = L[a1 + k] + (L[a1 + n] - L[a1 + k]) * c, s = L[b0 + k] + (L[b0 + n] - L[b0 + k]) * c, t = L[b1 + k] + (L[b1 + n] - L[b1 + k]) * c, e = u + (v - u) * wy; H[i] += a * (e + (s + (t - s) * wy - e) * wz); } }
    }
    const M = N - 1, g = v => cl(128 + v * 620, 0, 255);
    for (let z = 0, i = 0; z < N; z++, yield) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const q = (X, Y, Z) => H[((Z & M) * N + (Y & M)) * N + (X & M)], o = i * 4; D[o] = g(q(x + 1, y, z) - q(x - 1, y, z)); D[o + 1] = g(q(x, y + 1, z) - q(x, y - 1, z)); D[o + 2] = g(q(x, y, z + 1) - q(x, y, z - 1)); D[o + 3] = cl((H[i] - .5) * 1.55 + .5) * 255; }
    const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
  }
  function* maps() {
    const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
    for (const [i, f] of LAYERS.entries()) { const old = R3.getRenderTarget(), auto = R3.shadowMap.autoUpdate, n = i === 2 ? 512 : 1024, t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8 }), m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 vUv;${ShaderNoise}\n${f}\nvoid main(){float e=${(1 / n).toFixed(7)};vec2 c=f(vUv),d=vec2(f(vUv+vec2(e,0.)).x-f(vUv-vec2(e,0.)).x,f(vUv+vec2(0.,e)).x-f(vUv-vec2(0.,e)).x)/(2.*e);gl_FragColor=vec4(clamp(d/24.,-1.,1.)*.5+.5,c);}` }); q.material = m; R3.shadowMap.autoUpdate = false; R3.setRenderTarget(t); R3.render(sc, cam); m.dispose(); U['tG' + i].value = t.texture; R3.setRenderTarget(old); R3.shadowMap.autoUpdate = auto; yield; }
    q.geometry.dispose();
  }
  let crew = null;
  function* work() { U.tN3.value = yield* volume(); yield; yield* maps(); ready = true; }
  const api = {
    all, on: false, init(r) { R3 = r; },
    make() { if (ready) return; crew = crew || work(); while (!crew.next().done); },
    ahead() { return new Promise(done => { const go = () => { if (ready) return done(); crew = crew || work(); const t = performance.now(); while (!crew.next().done && performance.now() - t < 6); setTimeout(go, 14); }; go(); }); },
    keep(m) { all.add(m); return m; },
    flip(m, on) { api.on = on; if (m.isShaderMaterial) { if (on) m.defines.RICH = 1; else delete m.defines.RICH; } m.needsUpdate = true; },
    turn(on) { if (api.on === on) return; if (on) api.make(); for (const m of all) api.flip(m, on); api.on = on; },
  };
  return api;
})();
