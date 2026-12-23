'use strict';
const { Color, Vector2, Vector3, Vector4, Matrix4, Quaternion, Euler } = THREE;
const PACE = .7;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PERM = new Uint8Array(512); { const r = rng(5); for (let i = 0; i < 256; i++) PERM[i] = i; for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0;[PERM[i], PERM[j]] = [PERM[j], PERM[i]]; } PERM.copyWithin(256, 0, 256); }
const grad = (h, x, y) => { const a = (h & 7) * .7853981; return Math.cos(a) * x + Math.sin(a) * y; };
function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y); x -= X; y -= Y; const a = X & 255, b = Y & 255;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), A = PERM[a] + b, B = PERM[a + 1] + b;
  return 1.45 * mix(mix(grad(PERM[A], x, y), grad(PERM[B], x - 1, y), u), mix(grad(PERM[A + 1], x, y - 1), grad(PERM[B + 1], x - 1, y - 1), u), v);
}
const fbm = (x, y) => noise(x, y) * .6 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .12;
const ridge = (x, y) => { let s = 0, a = .55, w = 1; for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(noise(x, y)); n *= n * w; w = cl(n * 1.6); s += n * a; a *= .5; x = x * 2.03 + 11; y = y * 2.03 + 5; } return s; };

const ENVS = [
  {
    id: 'winter', name: 'Silent Valley', sub: 'Village lanterns to the white summit', seed: 11, alt: [820, 2480], jacket: '#d2452f', hat: '#e9b44c', deep: '#04303a', tint: '#7fd4ff',
    stops: ['The village', 'Frozen lake camp', 'Lantern pass', 'Cloud ridge', 'The high hut', 'The white summit'], hero: .6,
    pal: [['#f6cdb6', '#a3ced6', '#4f93a9', '#ffd0a0', 3.0, '#7fc3d4', '#4d8698', 1.25, .0092, .8],
    ['#c3e8ec', '#88c6d2', '#4895ab', '#ffedd2', 2.55, '#77c3d5', '#4f8d9e', 1.2, .0098, .6],
    ['#ffc79c', '#9dc2c4', '#437f95', '#ffb07a', 3.4, '#74b6c8', '#477d8e', 1.1, .0092, .95],
    ['#93cfd6', '#4a98a8', '#1c5a6e', '#b4e6ee', 1.6, '#5cabbd', '#34707f', 1.2, .0100, 1.05],
    ['#2f7080', '#174e5f', '#062430', '#a9dcee', 1.5, '#2f7d90', '#174753', .9, .0092, 1.1]],
    hill: 15, roll: 5, tree: ['#2c6660', '#24544f', '#3a7a6f'], pines: p => mix(.62, .3, p), leafy: () => 0, tuft: () => .05,
    snowBase: () => 1, pois: p => p < .75 ? ['cabins', 'cabins', 'lake', 'lanterns', 'river'] : ['lanterns', 'cabins'],
    water: ['#6fb0bf', '#2b6a7c'], ice: 1, base: ['#5b6d70', '#4b5a5e', '#6b7a7d'], path: '#a9c4cf', rock: '#4a5a62',
    weather: { snow: 5, wind: 2, mist: 1.5, birds: 1.5, visitor: 1.5, campfire: 1.6, aurora: 5, star: 2 },
  }, {
    id: 'coast', name: 'Sea to Summit', sub: 'River mouth to the snowy peak', seed: 47, alt: [0, 2960], jacket: '#f0b13c', hat: '#c8503c', deep: '#10193f', tint: '#a5c6ff', sea: true,
    idle: [-3, 13, 34, 2.5, .2, -15], flower: ['#ffffff', '#f4b3cf', '#c7a8ff', '#ffe28c'], stops: ['River mouth', 'The lower lake', 'Pine shelf', 'The west ridge', 'Glacier step', 'The summit'], hero: .54,
    pal: [['#ffc9a0', '#cba6c8', '#5a7cb8', '#ffc79a', 3.2, '#94a9dc', '#66795f', 1.0, .0064, .6],
    ['#d5e9e4', '#97c7da', '#4a8fc0', '#fff3dc', 3.7, '#9fcbea', '#738a5c', 1.1, .0050, 0],
    ['#ffb683', '#d592a0', '#5b63a6', '#ffa468', 4.2, '#8283cf', '#56605a', 1.25, .0054, .8],
    ['#c69ab0', '#6269a8', '#25336e', '#b9a6dc', 1.5, '#6272bf', '#363f5e', 1.0, .0070, 1],
    ['#36507f', '#1a2d5a', '#0a1230', '#a9c0f0', 1.5, '#3a549a', '#1b2743', .85, .0064, 1.1]],
    hill: 17, roll: 6, tree: ['#3f6b45', '#335a40', '#557c48'], pines: p => .62 * sm(.03, .2, p) * (1 - sm(.62, .9, p)), leafy: p => .16 * sm(.02, .12, p) * (1 - sm(.3, .5, p)), leaf: ['#7c9a4c', '#93a853', '#668a4a'], tuft: p => .95 * (1 - sm(.6, .82, p)),
    snowBase: p => sm(.66, .9, p), pois: p => p < .13 ? ['cabins', null] : p < .72 ? ['lake', 'river', 'river', 'cabins', null] : ['cabins', null],
    water: ['#58b7ae', '#1d4f86'], ice: 0, base: ['#7c9450', '#637f46', '#a2a45c'], path: '#c9a877', rock: '#8a7c80',
    weather: { rain: 3, wind: 2.5, mist: 1.5, birds: 4, visitor: 1.5, campfire: 1.8, fireflies: 3, star: 3, snow: p => p > .6 ? 5 : 0 },
  }, {
    id: 'autumn', name: 'Ember Lakes', sub: 'Copper woods to the lookout', seed: 83, alt: [410, 1730], jacket: '#2f8f8c', hat: '#f1e3c6', deep: '#33150f', tint: '#ffc88a',
    idle: [-5.5, 11.5, 31, -1.5, .4, -12], flower: ['#f7e3b0', '#e9a24a', '#ffffff'], stops: ['Boathouse', 'Birch landing', 'The long lake', 'Larch saddle', 'The old quarry', 'The lookout'], hero: .5,
    pal: [['#ffd3a2', '#dcb0b0', '#7f93b8', '#ffd0a0', 3.2, '#b4b4c4', '#7c6144', 1.0, .0080, .7],
    ['#f7e6c4', '#c9d4c8', '#83aebb', '#fff0cf', 3.7, '#bccfd2', '#8c6f48', 1.08, .0070, .1],
    ['#ffc583', '#dd9484', '#6f659c', '#ffa257', 4.2, '#9089bd', '#6a4f58', 1.2, .0070, .8],
    ['#c98a76', '#6e5f86', '#2e3160', '#d9a2a0', 1.5, '#776a9e', '#463540', 1.0, .0084, 1],
    ['#3a4668', '#202c50', '#0c1330', '#b0c2ee', 1.5, '#3f5592', '#232334', .85, .0076, 1.1]],
    hill: 14, roll: 5, tree: ['#5e6b35', '#6f6a30', '#46583a'], pines: p => .2 + .2 * p, leafy: p => mix(.62, .4, p), leaf: ['#d9662a', '#c8452b', '#e8a23a', '#b9552a', '#e0852f'], tuft: () => .95,
    snowBase: p => .55 * sm(.86, 1, p), pois: p => p < .8 ? ['lake', 'lake', 'cabins', 'river', null] : ['cabins', null],
    water: ['#8a9a86', '#2f4a58'], ice: 0, base: ['#a87c3c', '#8c6a38', '#bb8b45'], path: '#8a6242', rock: '#7d746c',
    weather: { rain: 3, wind: 3, mist: 2.5, birds: 3, visitor: 2.5, campfire: 1.8, fireflies: 4, star: 2 },
  }];

const uni = v => ({ value: v }), NG = 12;
const U = {
  uT: uni(0), uWind: uni(.3), uSnow: uni(0), uBase: uni(0), uWet: uni(0), uFog: uni(.01), uMist: uni(0), uGround: uni(0), uHor: uni(new Color()), uMid: uni(new Color()), uZen: uni(new Color()),
  uSunC: uni(new Color()), uSun: uni(new Vector3(0, 1, 0)), uHx: uni(0), uGold: uni(1), uLit: uni(1), uPrint: uni(0), uPath: uni(new Color()), uRock: uni(new Color()),
  uGl: uni(Array.from({ length: NG }, () => new Vector4(0, -99, 0, 0))), uGc: uni(Array.from({ length: NG }, () => new Color('#ffa24d'))),
  uLp: uni(new Vector3()), uLd: uni(new Vector3(1, 0, 0)), uLi: uni(0), uAmb: uni(new Color()), uAurora: uni(0), uStar: uni(new Vector4(0, 0, 0, 0)), uNight: uni(0), uShal: uni(new Color()), uDeep: uni(new Color()), uIce: uni(0),
};
const G_NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const G_SKY = `
uniform vec3 uHor,uMid,uZen,uSunC,uSun; uniform float uFog,uMist,uGround;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.13,h));c=mix(c,uZen,smoothstep(.07,.45,h));float s=max(dot(d,uSun),0.);return c+uSunC*(pow(s,5.)*.13+pow(s,40.)*.22);}
vec3 fogit(vec3 c,vec3 w){vec3 v=w-cameraPosition;float D=length(v);float f=1.-exp(-pow(D*uFog,1.5));
 f=max(f,(1.-exp(-max(D-14.,0.)*.035))*uMist*(.35+.65*exp(-max(w.y-uGround,0.)*.16)));
 vec3 d=v/D;return mix(c,skyc(normalize(vec3(d.x,abs(d.y)*.35+.02,d.z))),clamp(f,0.,1.));}
`;
const G_GLOW = `
uniform vec4 uGl[${NG}];uniform vec3 uGc[${NG}];uniform vec3 uLp,uLd;uniform float uLi;
vec3 glow(vec3 w,vec3 n){vec3 s=vec3(0.);for(int i=0;i<${NG};i++){vec3 l=uGl[i].xyz-w;float d2=dot(l,l);float nl=max(0.,dot(n,l)*inversesqrt(d2+.02)*.7+.3);s+=uGc[i]*uGl[i].w*nl/(1.+d2*.42);}
 vec3 l=w-uLp;float d=length(l);l/=d;float lc=smoothstep(.915,1.,dot(l,uLd));s+=vec3(1.,.70,.36)*uLi*lc*lc*max(0.,dot(n,-l)*.6+.4)/(1.+d*d*.035);return s;}
`;
function mat(kind = '', o = {}) {
  const has = k => kind.includes(k), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, ...o });
  m.customProgramCacheKey = () => kind;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float uT,uWind;${has('ground') ? 'attribute float aD,aSn;varying float vD,vSn;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 w0=vec4(transformed,1.);
#ifdef USE_INSTANCING
w0=instanceMatrix*w0;
#endif
w0=modelMatrix*w0;
${has('sway') ? `float sk=${has('leaf') ? '.030' : has('grass') ? '.42' : '.012'}*pow(max(position.y,0.),1.35)*uWind;vec2 sw=vec2(.7+sin(uT*1.4+w0.x*.35+w0.z*.21)+.45*sin(uT*3.7+w0.x*1.9+position.y),.6*cos(uT*1.15+w0.x*.31))*sk;transformed.xz+=sw;w0.xz+=sw;` : ''}
vW=w0.xyz;${has('ground') ? 'vD=aD;vSn=aSn;' : ''}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float uT,uSnow,uBase,uWet,uHx,uGold,uPrint;uniform vec3 uPath,uRock;${has('ground') ? 'varying float vD,vSn;' : ''}${G_NOISE}${G_SKY}${G_GLOW}vec3 gN;vec3 gold;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
gN=inverseTransformDirection(normalize(vNormal)${has('leaf') || has('ground') ? '' : '*(gl_FrontFacing?1.:-1.)'},viewMatrix);gold=vec3(0.);
${has('ground') ? `float nz=vn(vW*.9),n2=vn(vW*5.),ad=abs(vD+(nz-.5)*.35);
float pathM=1.-smoothstep(.5,.95,ad),stp=smoothstep(.80,.62,gN.y+(nz-.5)*.16);
vec3 bare=mix(diffuseColor.rgb*(.82+.36*n2),uRock*(.6+.7*vn(vW*vec3(.7,2.6,.7))),stp);
float sn=clamp(vSn+uSnow*1.3-stp*.85-(nz-.5)*.7*(1.-vSn)*(1.-uSnow),0.,1.);sn=smoothstep(.25,.75,sn);
vec3 snowC=vec3(.80,.90,.96)*(.93+.1*nz);
bare=mix(bare,uPath*(.75+.4*n2),pathM);snowC=mix(snowC,vec3(.60,.74,.82)*(.9+.2*n2),pathM*.75);
float walked=smoothstep(.0,-.5,vW.x-uHx+.35);
vec2 fp=vec2(fract(vW.x/1.24)-.25,vD-.13);vec2 fq=vec2(fract(vW.x/1.24+.5)-.25,vD+.13);
float foot=max(smoothstep(1.,.55,length(fp*vec2(8.,11.))),smoothstep(1.,.55,length(fq*vec2(8.,11.))))*walked;
snowC*=1.-foot*.38;bare*=1.-foot*.22*(1.-stp);
diffuseColor.rgb=mix(bare*(1.-.42*uWet),snowC,sn);
float sp=step(.988,h31(floor(vW*26.)))*sn*smoothstep(30.,8.,distance(vW,cameraPosition));gold+=uSunC*sp*.55*step(.3,fract(uT*.21+h31(floor(vW*26.)+3.)));
float line=exp(-vD*vD*330.)*1.5+exp(-vD*vD*5.7)*.24;
float fade=exp((vW.x-uHx)*.012);float ln=line*walked*(.4+.6*fade)*(.86+.14*sin(vW.x*.8-uT*1.6));diffuseColor.rgb*=1.-.8*min(1.,ln);gold+=vec3(1.,.56,.11)*ln*uGold;` : has('bare') ? '' : `float sn=smoothstep(${has('sway') ? '.60,.98' : '.34,.72'},gN.y+(vn(vW*${has('sway') ? '2.3' : '3.1'})-.5)*${has('sway') ? '.55' : '.42'})*clamp(max(uBase,uSnow),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.25*uWet),vec3(.82,.91,.97),sn);`}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
gl_FragColor.rgb+=diffuseColor.rgb*glow(vW,gN)+gold;
${has('leaf') ? 'gl_FragColor.rgb+=diffuseColor.rgb*uSunC*pow(max(dot(normalize(vW-cameraPosition),uSun),0.),3.)*.5;' : ''}
${has('far') ? `vec3 fd=normalize(vW-cameraPosition);gl_FragColor.rgb=mix(gl_FragColor.rgb,skyc(normalize(vec3(fd.x,abs(fd.y)*.5+.02,fd.z))),clamp(mix(.97,.24,smoothstep(-6.,58.,vW.y-uGround))+uMist*.45,0.,1.));` : 'gl_FragColor.rgb=fogit(gl_FragColor.rgb,vW);'}`);
    if (has('leaf')) f = f.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    s.fragmentShader = f;
  };
  return m;
}
const V_WORLD = `varying vec3 vW;varying vec2 vUv;varying vec3 vL;void main(){vUv=uv;vL=position;vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const glassMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: V_WORLD, side: THREE.DoubleSide,
  fragmentShader: `varying vec3 vW;varying vec2 vUv;varying vec3 vL;uniform float uLit,uT;${G_NOISE}${G_SKY}
void main(){float n=vn(vec3(vL.xy*2.,floor(vW.x*.2)))*.5+.75;vec3 c=mix(vec3(1.,.42,.10),vec3(1.,.80,.42),smoothstep(-.1,.75,1.-abs(vUv.x-.5)*1.1-abs(vUv.y-.45)*.6))*n;
gl_FragColor=vec4(fogit(c*(.10+uLit*2.9*(.96+.04*sin(uT*2.+vW.x))),vW),1.);}` });
const waterMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
  vertexShader: `attribute float aDp;varying float vDp;varying vec3 vW;void main(){vDp=aDp;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying float vDp;varying vec3 vW;uniform float uT,uWind,uIce;uniform vec3 uAmb,uShal,uDeep;${G_NOISE}${G_SKY}${G_GLOW}
void main(){vec3 v=normalize(cameraPosition-vW);float far=clamp(length(cameraPosition-vW)/90.,0.,1.);
vec2 q=vW.xz;float t=uT*.55;
float a=vn(vec3(q*.55+vec2(t,.3*t),t*.7)),b=vn(vec3(q*1.6-vec2(.5*t,t),t)),c=vn(vec3(q*vec2(.12,.3)+t*.12,1.));
float amp=(uIce>.5?.02:.16+.14*uWind)*(1.-.6*far);vec3 n=normalize(vec3((a-.5)*amp*2.+(b-.5)*amp,1.,(b-.5)*amp*2.+(c-.5)*amp));
float fr=.05+.95*pow(1.-max(dot(n,v),0.),4.);vec3 r=reflect(-v,n);r.y=abs(r.y);
vec3 body=mix(uShal,uDeep,1.-exp(-max(vDp,0.)*.55))*uAmb;
if(uIce>.5){float cr=smoothstep(.035,.0,abs(vn(vec3(q*.35,4.))-.5))+smoothstep(.02,.0,abs(vn(vec3(q*.9,9.))-.5))*.6;body=mix(body,vec3(.85,.95,1.)*uAmb,clamp(cr*.45+smoothstep(.45,.8,vn(vec3(q*.25,2.)))*.75,0.,1.));fr*=.55;}
vec3 col=mix(body,skyc(r),fr);
col+=uSunC*pow(max(dot(r,uSun),0.),uIce>.5?90.:160.)*2.2;
for(int i=0;i<${NG};i++){vec3 l=normalize(uGl[i].xyz-vW);col+=uGc[i]*uGl[i].w*pow(max(dot(r,l),0.),70.)*.35;}
float w1=sin(vDp*2.6+uT*.55+a*3.);float foam=(1.-uIce)*(smoothstep(.42,.0,vDp+(b-.5)*.35)+smoothstep(.93,1.,w1)*smoothstep(1.9,.2,vDp)*.55);
col=mix(col,vec3(.95,.98,1.)*(uAmb*.9+.05),clamp(foam,0.,.85));
gl_FragColor=vec4(fogit(col,vW),smoothstep(-.02,.16,vDp));}` });
const skyMat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: V_WORLD,
  fragmentShader: `varying vec3 vW;varying vec2 vUv;varying vec3 vL;uniform float uT,uAurora,uNight;uniform vec4 uStar;${G_NOISE}${G_SKY}
void main(){vec3 d=normalize(vL);vec3 c=skyc(d);vec3 p=vec3(d.x/(d.y+.22)*1.5+uT*.006,d.z/(d.y+.22)*2.4,uT*.008);
float cl=vn(p*1.3)*.5+vn(p*2.9)*.3+vn(p*6.1)*.2;cl=smoothstep(.44,.78,cl)*smoothstep(.0,.05,d.y);c=mix(c,mix(uHor,uSunC*.55+uMid*.6,.4)*1.08,cl*.5*(1.-.6*uNight));
float m=dot(d,normalize(vec3(.40,.105,-.90)));c+=vec3(.86,.93,1.)*uNight*(smoothstep(.99952,.99972,m)*1.9+pow(max(m,0.),420.)*.26);
if(uAurora>.01){float s=0.;for(int i=0;i<3;i++){float fi=float(i);float y=.13+.05*fi+.05*sin(d.x*4.+uT*.09+fi*2.)+.035*sin(d.x*9.-uT*.13+fi);float e=d.y-y;s+=(e>0.?exp(-e*13.):exp(e*70.))*(.55+.45*vn(vec3(d.x*22.+uT*.25,fi,uT*.12)));}
c+=mix(vec3(.12,.95,.62),vec3(.45,.35,.95),smoothstep(.12,.36,d.y))*s*.34*uAurora;}
gl_FragColor=vec4(c,1.);}` });

const G_CLOUD = `mat2 rt(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float ch(vec2 q){return vn(vec3(rt(.6)*q*.021+uT*.004,uT*.01))*9.+vn(vec3(rt(1.9)*q*.052-uT*.006,3.+uT*.014))*4.6+vn(vec3(rt(2.7)*q*.12,7.+uT*.02))*2.+vn(vec3(rt(.3)*q*.27,1.+uT*.02))*.8;}`;
const cloudMat = new THREE.ShaderMaterial({ uniforms: { ...U, uA: uni(0) }, transparent: true, depthWrite: false,
  vertexShader: `varying vec3 vW;uniform float uT;${G_NOISE}${G_CLOUD}void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=ch(w.xz)-7.5;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vW;uniform float uT,uA;uniform vec3 uAmb;${G_NOISE}${G_SKY}${G_CLOUD}
void main(){vec2 q=vW.xz;float D=distance(vW,cameraPosition),e=.7+D*.012,h=ch(q);vec3 n=normalize(vec3(ch(q-vec2(e,0.))-ch(q+vec2(e,0.)),2.*e,ch(q-vec2(0.,e))-ch(q+vec2(0.,e))));
float l=clamp(dot(n,normalize(uSun+vec3(0.,.3,0.)))*.62+.42,0.,1.);vec3 c=mix(uAmb*.62+uMid*.10,uAmb*.5+uSunC*1.5+uHor*.42,smoothstep(.4,.95,l)*smoothstep(3.,12.,h));
c=mix(c,skyc(normalize(vec3(vW.x-cameraPosition.x,6.,vW.z-cameraPosition.z))),smoothstep(130.,430.,D)*.7);gl_FragColor=vec4(c,uA*smoothstep(22.,60.,D)*smoothstep(2.,7.,h+D*.02));}` });

const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _v = new Vector3(), _s = new Vector3(), _c = new Color();
const mtx = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => _m.compose(_v.set(...p), _q.setFromEuler(_e.set(...r)), Array.isArray(s) ? _s.set(...s) : _s.setScalar(s));
function build(parts) {
  const P = [], N = [], C = [];
  for (const [g0, col, p, r, s] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(mtx(p, r, s));
    const a = g.attributes, n = a.position.count; if (col) _c.set(col);
    for (let i = 0; i < n; i++) { P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); col ? C.push(_c.r, _c.g, _c.b) : C.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); }
  }
  return geo(P, N, C);
}
function geo(P, N, C, idx) {
  const g = new THREE.BufferGeometry(), f = (k, a) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
  f('position', P); if (C) f('color', C); if (idx) g.setIndex(idx); N ? f('normal', N) : g.computeVertexNormals(); return g;
}
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), sph = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.ceil(n * .7)), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12), tor = (R, r) => new THREE.TorusGeometry(R, r, 8, 18);
function rbox(w, h, d, k = 5) {
  const g = new THREE.BoxGeometry(2, 2, 2, 5, 5, 5), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), l = Math.pow(Math.abs(x) ** k + Math.abs(y) ** k + Math.abs(z) ** k, 1 / k); a.setXYZ(i, x / l * w / 2, y / l * h / 2, z / l * d / 2); }
  const n = g.attributes.normal; for (let i = 0; i < a.count; i++) { const x = a.getX(i) * 2 / w, y = a.getY(i) * 2 / h, z = a.getZ(i) * 2 / d, e = k - 1; _v.set(Math.sign(x) * Math.abs(x) ** e / w, Math.sign(y) * Math.abs(y) ** e / h, Math.sign(z) * Math.abs(z) ** e / d).normalize(); n.setXYZ(i, _v.x, _v.y, _v.z); }
  return g;
}
const shade = (hex, k) => '#' + _c.set(hex).multiplyScalar(k).getHexString();

function conifer(seed, L = 13, N = 11) {
  const r = rng(seed), P = [], Nn = [], C = [], H = 7.2, ab = new Vector3(), ac = new Vector3();
  const tri = (...v) => { ab.fromArray(v[1][0]).sub(_v.fromArray(v[0][0])); ac.fromArray(v[2][0]).sub(_v); if (ab.cross(ac).y < 0) v.reverse(); for (const [p, n, c] of v) { P.push(...p); _v.set(...n).normalize(); Nn.push(_v.x, _v.y, _v.z); C.push(c, c, c); } };
  for (let i = 0; i < L; i++) {
    const t = i / (L - 1), y = .7 + Math.pow(t, .94) * (H - 1.35), R = mix(2.05, .3, Math.pow(t, .82)), n = Math.max(5, Math.round(N * (1 - .42 * t))), a0 = r() * 6, k = .62 + .5 * t;
    for (let j = 0; j < 8; j++) { const a = j / 8 * 6.2832, b = (j + 1) / 8 * 6.2832, q = R * .5; tri([[0, y + 1.05, 0], [Math.cos(a), .5, Math.sin(a)], .34 * k], [[Math.cos(a) * q, y - .2, Math.sin(a) * q], [Math.cos(a), .15, Math.sin(a)], .26 * k], [[Math.cos(b) * q, y - .2, Math.sin(b) * q], [Math.cos(b), .15, Math.sin(b)], .26 * k]); }
    for (let j = 0; j < n; j++) {
      const a = a0 + (j + r() * .55) / n * 6.2832, c = Math.cos(a), s = Math.sin(a), l = R * (.8 + .38 * r()), dr = l * (.3 + .2 * r()), w = l * .25 + .06, y0 = y + .34 + r() * .16;
      const B = [[c * .1, y0 + .1, s * .1], [c * .3, .9, s * .3], .5 * k], M = [[c * l * .56, y0 - dr * .3 + .07, s * l * .56], [c * .3, 1, s * .3], 1 * k], T = [[c * l, y0 - dr, s * l], [c * .9, .42, s * .9], 1.35 * k];
      const S = [-1, 1].map(o => [[c * l * .5 - s * w * o, y0 - dr * .52 - .05, s * l * .5 + c * w * o], [c * .45 - s * .75 * o, .42, s * .45 + c * .75 * o], .86 * k]);
      for (const q of S) { tri(B, q, M); tri(q, T, M); }
    }
  }
  return build([[geo(P, Nn, C), null], [cyl(.12, .22, 1.6, 7), '#6a4a38', [0, .6, 0]]]);
}
function leafTree(seed, o = {}) {
  const r = rng(seed), P = [], N = [], C = [], n = o.n || 680, sz = o.size || .31, up = new Vector3(), a = new Vector3(), b = new Vector3(), q = new Vector3(), hy = o.y ?? 4.2;
  const blobs = o.blobs || [[0, 4.9, 0, 1.55], [1.05, 4, .3, 1.2], [-1.0, 4.1, -.2, 1.25], [.2, 3.7, 1, 1.05], [-.2, 3.9, -1.05, 1.1], [.35, 5.9, -.1, 1.0]];
  for (let i = 0; i < n; i++) {
    const B = blobs[i % blobs.length]; up.set(r() - .5, r() - .42, r() - .5).normalize(); q.copy(up).multiplyScalar(B[3] * (.72 + .34 * r())); q.x += B[0]; q.y += B[1]; q.z += B[2];
    a.set(r() - .5, r() - .5, r() - .5).cross(up).normalize().multiplyScalar(sz * (.7 + r() * .6)); b.crossVectors(up, a).multiplyScalar(.75);
    const nn = _v.set(q.x, (q.y - hy) * 1.1 + .7, q.z).normalize().lerp(up, .18).normalize(), c = cl(.7 + (q.y - hy) * .17 + r() * .16, .35, 1.3);
    const v = [[q.x + a.x, q.y + a.y, q.z + a.z], [q.x + b.x, q.y + b.y, q.z + b.z], [q.x - a.x, q.y - a.y, q.z - a.z], [q.x - b.x, q.y - b.y, q.z - b.z]];
    for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...v[k]); N.push(nn.x, nn.y, nn.z); C.push(c, c, c); }
  }
  const parts = [[geo(P, N, C), null]], tc = o.bark || '#6b4b3c';
  if (!o.noTrunk) parts.push([cyl(.09, .2, 3.6, 8), tc, [0, 1.7, 0]], [cyl(.04, .09, 1.8, 6), tc, [.5, 3.3, .1], [0, 0, -.7]], [cyl(.04, .09, 1.7, 6), tc, [-.45, 3.4, 0], [.2, 0, .7]]);
  return build(parts);
}
function rock(seed) {
  const g = new THREE.IcosahedronGeometry(1, 4), a = g.attributes.position; g.deleteAttribute('normal'); g.deleteAttribute('uv');
  for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i); const k = .8 + .3 * noise(_v.x * 1.1 + seed, _v.y * 1.1 + _v.z * .9) + .1 * noise(_v.x * 3 + seed, _v.z * 3 + _v.y * 2); a.setXYZ(i, _v.x * k * 1.15, _v.y * k * .72, _v.z * k); }
  const m = new Map(), key = i => a.getX(i).toFixed(3) + a.getY(i).toFixed(3) + a.getZ(i).toFixed(3); g.computeVertexNormals(); const n = g.attributes.normal;
  for (let i = 0; i < a.count; i++) { const k = key(i), v = m.get(k) || new Vector3(); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); m.set(k, v); }
  for (let i = 0; i < a.count; i++) { _v.copy(m.get(key(i))).normalize(); n.setXYZ(i, _v.x, _v.y, _v.z); }
  return build([[g, '#ffffff']]);
}
function tuft(seed, flower) {
  const r = rng(seed), P = [], N = [], C = [];
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.3, x = Math.cos(a) * r() * .22, z = Math.sin(a) * r() * .22, h = .28 + r() * .34, l = (r() - .5) * .34, w = .026, ca = Math.cos(a) * w, sa = Math.sin(a) * w;
    for (const [p, c] of [[[x - ca, 0, z - sa], .55], [[x + ca, 0, z + sa], .55], [[x + l, h, z + l * .4], 1.12]]) { P.push(...p); N.push(0, 1, 0); flower ? C.push(c * .30, c * .42, c * .14) : C.push(c, c, c); }
    if (flower && i < 5) for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i, y = h + .02, f = (q, s) => [x + l + Math.cos(a + q) * s, y + Math.sin(a + q) * s * -.55, z + l * .4 + Math.sin(a + q) * s * .8]; P.push(x + l, y + .012, z + l * .4, ...f(.5, .05), ...f(-.5, .05)); for (let q = 0; q < 3; q++) { N.push(0, 1, 0); C.push(q ? 1.6 : 1.1, q ? 1.6 : .9, q ? 1.6 : .3); } }
  }
  return geo(P, N, C);
}
function cabin(puff) {
  const W = 5.4, H = 4.9, D = 7, parts = [], r = rng(3), wood = '#7a4630';
  for (let i = -6; i <= 6; i++) { const x = i * .4, h = Math.min(H * (1 - Math.abs(x) / (W / 2)) - .12, puff ? H * .86 : H); if (h > .3) parts.push([new THREE.BoxGeometry(.385, h, .16), shade(wood, .72 + r() * .5), [x, h / 2, r() * .05]]); }
  const L = Math.hypot(W / 2, H), an = Math.atan2(W / 2, H);
  for (const s of [-1, 1]) parts.push([rbox(.24, L * (puff ? .86 : 1), .34), '#5a3222', [s * W / 4 * (puff ? 1.14 : 1), H / 2 * (puff ? .86 : 1) - .02, .16], [0, 0, s * an]]);
  for (const x of [-.72, 0, .72]) parts.push([rbox(.12, 1.7, .16), '#4a2a1d', [x, 1.75, .17]]);
  for (const y of [.95, 1.75, 2.55]) parts.push([rbox(1.56, y === 1.75 ? .07 : .13, .17), '#4a2a1d', [0, y, .17]]);
  parts.push([rbox(1.8, .1, .3), '#5a3222', [0, .86, .24]]);
  const S = 26, V = puff ? [[.1, -.08], [.44, .0], [.74, .18], [.84, .45], [.76, .74], [.48, .96], [.05, 1.08], [-.6, 1.12], [-D * .25, 1.12], [-D * .42, 1.12], [-D * .6, 1.1], [-D * .8, 1.05], [-D, .9]] : [[.1, .0], [.5, .42], [.52, .78], [.3, 1.02], [-.2, 1.1], [-D * .2, 1.12], [-D * .4, 1.12], [-D * .6, 1.1], [-D * .8, 1.05], [-D, .9]], th = puff ? .95 : .24, P = [], C = [], I = [];
  V.forEach(([z, k], j) => { for (let i = 0; i <= S; i++) {
    const s = i / S * 2 - 1, rr = Math.sqrt(s * s + (puff ? .02 : .001)), x = s * (W / 2 + .12), y = H * (1 - rr) + .06, nx = s / rr * H / L, ny = W / 2 / L, b = puff ? 1 + .28 * noise(s * 2.3 + 5, z * .55) : 1 + .1 * ((j + (i >> 1)) % 2), t = th * k * b;
    P.push(x + nx * t, y + ny * t - (puff ? Math.max(0, -z - 3) * .16 : 0), z * (puff ? 1 : k > .9 && j < 4 ? .8 : 1)); _c.set(puff ? '#dfeef5' : shade('#6b4434', .8 + .35 * r())); C.push(_c.r, _c.g, _c.b); if (i && j) { const a = j * (S + 1) + i; I.push(a - S - 2, a - 1, a, a - S - 2, a, a - S - 1); }
  } });
  const roof = geo(P, null, C, I); { const n = roof.attributes.normal; if (n.getY(4 * (S + 1) + 8) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; roof.setIndex(I); roof.computeVertexNormals(); } }
  parts.push([roof, null]);
  const cx = 1.35, cy = H * .62; parts.push([rbox(.85, 1.9, .85), '#7b6a63', [cx, cy + .5, -2.6]], [rbox(1.02, .22, 1.02), '#5f524d', [cx, cy + 1.45, -2.6]]);
  if (puff) parts.push([rbox(1.08, .3, .5), '#e6f2f8', [cx, cy + 1.66, -2.95]]);
  const body = build(parts), glass = new THREE.PlaneGeometry(1.44, 1.6).translate(0, 1.75, .13), ember = new THREE.PlaneGeometry(.6, .6).rotateX(-Math.PI / 2).translate(cx, cy + 1.58, -2.6);
  return { body, glass, ember, chimney: [cx, cy + 1.7, -2.6] };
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
  A.bush = leafTree(6, { n: 170, size: .27, noTrunk: true, y: .4, blobs: [[0, .45, 0, .6], [.5, .35, .2, .45], [-.45, .3, .1, .45]] });
  A.rock = [rock(1), rock(8.3)]; A.tuft = tuft(1); A.flower = tuft(4, true);
  A.cabin = { 1: cabin(true), 0: cabin(false) }; A.lantern = { 1: lantern(true), 0: lantern(false) }; A.tent = tent();
  A.cairn = build([[rock(3), '#9aa0a6', [0, .3, 0], [0, 0, 0], .75], [rock(5), '#8b9096', [.05, .95, 0], [0, 1, 0], .55], [rock(6), '#a4a9ae', [-.03, 1.45, 0], [0, 2, 0], .4], [rock(7), '#90959b', [0, 1.85, 0], [0, 3, 0], .26], [cyl(.03, .035, 3.4, 6), '#6a4a38', [.75, 1.7, -.2]]]);
  A.flag = new THREE.PlaneGeometry(1.3, .75, 14, 6).translate(.65, 0, 0);
  A.plank = rbox(.44, .12, 2.5); A.rail = build([[cyl(.05, .06, 1.1, 6), '#6e4a35', [0, .5, 0]]]);
  A.m = { ground: mat('ground'), prop: mat(''), bare: mat('bare'), tree: mat('sway', { side: THREE.DoubleSide }), leaf: mat('sway leaf', { side: THREE.DoubleSide }), grass: mat('sway leaf grass', { side: THREE.DoubleSide }), far: mat('far'), glass: glassMat, water: waterMat };
}
function World(e, L, R) {
  assets();
  const total = L * R, CW = 48, group = new THREE.Group(), chunks = new Map(), s = e.seed;
  const T = x => 9 * Math.sin(x * .0125 + s) + 4.2 * Math.sin(x * .029 + s * 2) - (9 * Math.sin(s) + 4.2 * Math.sin(s * 2));
  const Y = x => { const b = sm(15, 120, x) * (1 - sm(total - 160, total - 60, x)); return 2.4 + (e.sea ? Math.max(0, x) * .045 * sm(0, L * .7, x) : x * .045) + b * (2.1 * Math.sin(x * .021 + s) + .9 * Math.sin(x * .047)) + 6 * sm(total - 70, total, x) - Math.pow(Math.max(0, x - total - 5), 1.2) * .3; };
  const cells = new Map(), camps = [];
  const put = (o, k, x, d, ry = 0, sc = 1) => o.items.push({ k, x, z: T(x) + d, ry, sc });
  const flat = (o, x, d, r, dy = 0) => o.flats.push({ x, z: T(x) + d, r, y: Y(x) + dy });
  function house(o, x, d, ry, sc) { flat(o, x - Math.sin(ry) * 3 * sc, d - Math.cos(ry) * 3 * sc, 4.3 * sc, d < -14 ? -d * .05 : 0); put(o, 'cabin', x, d, ry, sc); if (e.ice) o.mounds.push({ x: x - Math.sin(ry) * 5 * sc, z: T(x) + d - Math.cos(ry) * 5 * sc, fx: x, fz: T(x) + d, nx: Math.sin(ry), nz: Math.cos(ry), h: 3.5 * sc, r: 4.6 * sc }); }
  for (let k = 0; k <= R; k++) {
    const o = { x: k * L, k, camp: true, items: [], flats: [], mounds: [], lakes: [], rivers: [] }, x = o.x; camps.push(o);
    if (k === 0) {
      house(o, x + 6.5, -11, -.12, 1.25);
      if (e.id === 'winter') { house(o, x - 5.5, -23, .22, 1.2); house(o, x + 25, -21, -.35, 1.1); put(o, 'lantern', x - 7.2, -5.6); put(o, 'lantern', x + 16, -3.4); put(o, 'lantern', x + 31, -3.2); }
      if (e.id === 'coast') { put(o, 'lantern', x + 11.5, -6); put(o, 'boat', x - 5.5, -9.5, .7); }
      if (e.id === 'autumn') { o.lakes.push({ x: x - 15, z: T(x) - 25, rx: 21, rz: 11, y: Y(x) - 1.5 }); put(o, 'boat', x - 11, -14.2, 2.6); put(o, 'lantern', x - 2.4, -4.4); }
    } else {
      flat(o, x, -5, 5, k === R ? 0 : .05); put(o, 'tent', x - 4.4, -7.4, .5);
      if (k === R) { put(o, 'cairn', x + 5.6, -5.2); }
      else { put(o, 'lantern', x + 6.5, -3.4); if (k % 2) o.lakes.push({ x: x + 9, z: T(x) - 27, rx: 27, rz: 13, y: Y(x) - 1.5 }); else house(o, x + 13, -13, -.3, 1.1); }
    }
  }
  const pick = (a, r) => a[Math.min(a.length - 1, r * a.length | 0)];
  function poi(i) {
    if (cells.has(i)) return cells.get(i);
    const r = rng(i * 7919 + s), x = i * 105 + 25 + r() * 55, p = x / total; let o = null;
    const kind = x > 45 && x < total - 90 && camps.every(c => Math.abs(c.x - x) > 74) ? pick(e.pois(p), r()) : null;
    if (kind) {
      o = { x, items: [], flats: [], mounds: [], lakes: [], rivers: [], kind };
      if (kind === 'cabins') { const n = e.ice ? 2 + (r() * 3 | 0) : 1 + (r() * 2 | 0); for (let j = 0; j < n; j++) house(o, x + (j - n / 2) * 15 + r() * 5, -11 - (j % 2) * 12 - r() * 6, (r() - .5) * .7, 1 + r() * .35); put(o, 'lantern', x - 9, -3.3); put(o, 'lantern', x + 7, -3.3); }
      if (kind === 'lanterns') for (let j = -2; j <= 2; j++) put(o, 'lantern', x + j * 12, j % 2 ? 2.6 : -3);
      if (kind === 'lake') { o.lakes.push({ x, z: T(x) - 26 - r() * 5, rx: 20 + r() * 9, rz: 11 + r() * 4, y: Y(x) - 1.6 }); if (r() < .6) house(o, x - 30, -14, .5, 1); }
      if (kind === 'river') o.rivers.push({ x, y: Y(x) - 1.55, zt: T(x), ph: r() * 6 });
    }
    cells.set(i, o); return o;
  }
  const nearCache = new Map();
  function around(x) {
    const b = Math.floor(x / 12); let a = nearCache.get(b); if (a) return a; a = [];
    for (let i = Math.floor((x - 80) / 105) - 1; i <= Math.floor((x + 80) / 105); i++) { const o = poi(i); if (o && Math.abs(o.x - x) < 80) a.push(o); }
    for (const c of camps) if (Math.abs(c.x - x) < 80) a.push(c);
    if (nearCache.size > 400) nearCache.clear(); nearCache.set(b, a); return a;
  }
  const riverX = (r, z) => r.x + 6 * Math.sin((z - r.zt) * .055 + r.ph) * sm(2, 18, Math.abs(z - r.zt)) + Math.min(0, z - r.zt) * -.12;
  const lakeE = (l, x, z) => Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz) + .13 * noise(x * .07 + 3, z * .07);
  const seaM = (x, d, z) => e.sea ? (1 - sm(L * .42, L * .74, x)) * sm(12 + 4 * noise(x * .04, 2), 21 + 5 * noise(x * .04, 2), -d) : 0;
  function h(x, z) {
    const d = z - T(x), a = Math.abs(d), p = cl(x / total), y0 = Y(x), back = Math.max(0, -d - 7), open = sm(.955, 1, p);
    let y = y0 + fbm(x * .018, z * .018 + s) * e.roll * sm(5, 28, a) + noise(x * .062 + 9, z * .062) * 1.25 * sm(2.5, 10, a) + noise(x * .31, z * .31) * .13 * sm(.7, 2.4, a);
    y += e.hill * Math.max(.05, .46 + .85 * noise(x * .0105 + 40, 3.3)) * sm(6, 92, back) * (1 - open) - open * (34 * sm(9, 44, back) + 10 * sm(40, 110, back)) - Math.max(0, d - 6) * .2 - .13 * Math.exp(-a * a * 2.2);
    const sea = seaM(x, d, z); if (sea) y = mix(y, -1.2 - back * .06, sea);
    for (const o of around(x)) {
      for (const f of o.flats) { const q = Math.hypot(x - f.x, z - f.z); if (q < f.r * 2.3) y = mix(y, f.y, (1 - sm(f.r, f.r * 2.3, q)) * sm(1.2, 3, a)); }
      for (const m of o.mounds) { const bx = (m.fx - x) * m.nx + (m.fz - z) * m.nz; if (bx > -2) y += m.h * Math.exp(-((x - m.x) ** 2 + (z - m.z) ** 2) / (m.r * m.r)) * sm(-.6, 3.4, bx); }
      for (const l of o.lakes) { const q = lakeE(l, x, z); if (q < 2.2) { const k = sm(3, 7, a); y = mix(y, q < 1.5 ? mix(l.y - 2.4, Math.max(y, l.y + .55), sm(.74, 1.32, q)) : mix(Math.max(y, l.y + .55), y, sm(1.5, 2.2, q)), k); } }
      for (const r of o.rivers) { const q = Math.abs(x - riverX(r, z)); if (q < 11) y = mix(r.y - .9 + Math.max(0, -d) * .045 - Math.max(0, d) * .1, y, sm(1.7, 9, q)); }
    }
    return y;
  }
  const blocked = (x, z, m = 1.5) => { const d = z - T(x); if (seaM(x, d, z) > .25) return true; for (const o of around(x)) { for (const f of o.flats) if (Math.hypot(x - f.x, z - f.z) < f.r * m) return true; for (const n of o.mounds) if (Math.hypot(x - n.x, z - n.z) < n.r * 1.05) return true; for (const l of o.lakes) if (lakeE(l, x, z) < 1.12) return true; for (const r of o.rivers) if (Math.abs(x - riverX(r, z)) < 4) return true; } return false; };

  const D = []; for (let d = 32; d > -118;) { D.push(d); const a = Math.abs(d); d -= a < 1.8 ? .3 : a < 14 ? .75 : .75 + (a - 14) * .055; }
  const NX = CW, NZ = D.length, C1 = e.base.map(c => new Color(c)), sand = new Color('#dcc39a'), wetSand = new Color('#a98e6c');
  function inst(G, g, m, list, cast = true) {
    if (!list.length) return; const im = new THREE.InstancedMesh(g, m, list.length);
    list.forEach((o, i) => { im.setMatrixAt(i, _m.compose(_v.set(o.x, o.y, o.z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(o.s, o.s * (o.sy || 1), o.s))); if (o.c) im.setColorAt(i, _c.set(o.c).multiplyScalar(o.k || 1)); });
    im.castShadow = cast; im.receiveShadow = true; G.add(im);
  }
  function chunk(ci) {
    const x0 = ci * CW, G = new THREE.Group(), r = rng(ci * 131 + s), own = [], c = { G, own, lights: [], smokes: [] }; G.position.x = x0;
    const W = NX + 3, Hh = new Float32Array(W * (NZ + 2)), Dz = [D[0] + 1.6, ...D, D[NZ - 1] - 6], tx = Array.from({ length: W }, (_, i) => T(x0 + (i - 1) * CW / NX));
    for (let i = 0; i < W; i++) for (let j = 0; j < NZ + 2; j++) Hh[i * (NZ + 2) + j] = h(x0 + (i - 1) * CW / NX, tx[i] + Dz[j]);
    const n = (NX + 1) * NZ, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), aD = new Float32Array(n), aS = new Float32Array(n), I = [], st = CW / NX, col = new Color();
    const trees = [];
    const pn = [[], [], [], [], [], []], lf = [[], [], [], [], [], []], lo = d => d < -30 ? 3 : 0, bush = [], rk = [[], []], tf = [], fl = [], p0 = cl(x0 / total);
    for (let i = 0; i < 280; i++) {
      const x = x0 + r() * CW, front = r() < (e.ice ? .2 : .1), d = front ? 11 + r() * 17 : -7 - Math.pow(r(), 1.5) * 105, z = T(x) + d, q = r(), kind = r(), sz = r(), ry = r() * 6.3, p = cl(x / total);
      const bareTop = 1 - sm(.965, .985, p), clump = noise(x * .035 + 5, z * .035) * .5 + .5, pines = e.pines(p) * bareTop + 1e-6, leafy = e.leafy(p) * bareTop; if (q > (pines + leafy) * (.35 + 1.3 * clump) || blocked(x, z)) continue;
      const y = h(x, z), o = { x: x - x0, z, y: y - .12, ry, k: .8 + r() * .4 }; if (e.sea && y < 1.6) continue;
      let sc = .62 + sz * .62; if (front) sc = Math.min(sc, .34 + (d - 11) * .012);
      if (kind < pines / (pines + leafy)) { o.s = sc * (1 - .3 * sm(.5, .85, p) * (e.ice ? 0 : 1)); o.sy = .9 + r() * .4; o.c = pick(e.tree, r()); pn[(r() * 3 | 0) + lo(d)].push(o); } else { o.s = sc * 1.02; o.c = pick(e.leaf, clump * .6 + r() * .4); lf[(r() * 3 | 0) + lo(d)].push(o); }
      trees.push([x, z, 1.9 * o.s]);
    }
    for (let i = 0; i < 26; i++) { const x = x0 + r() * CW, d = (r() < .3 ? 5 + r() * 12 : -3.2 - r() * 26), z = T(x) + d; if (blocked(x, z, 1.25) || r() > (e.sea ? .5 + .5 * p0 : .5)) continue; const sc = .18 + Math.pow(r(), 3) * (d < -8 ? 1.7 : .55); rk[i & 1].push({ x: x - x0, y: h(x, z) - .1 * sc, z, ry: r() * 6, s: sc, c: e.rock, k: 1 + r() * .5 }); trees.push([x, z, sc * 1.1]); }
    const td = e.tuft(p0); for (let i = 0; i < 2600 * td; i++) { const x = x0 + r() * CW, d = (r() < .5 ? -1 : 1) * (.85 + Math.pow(r(), 1.6) * 15), z = T(x) + d; if (blocked(x, z, 1.05)) continue; const y = h(x, z); if (e.sea && y < 1.75) continue; const g = noise(x * .12, z * .12) * .5 + .5; if (r() > .25 + g) continue; const o = { x: x - x0, y: y - .03, z, ry: r() * 6, s: .7 + r() * .8, c: pick(e.base, r()), k: 1.05 + g * .35 }; if (r() < .07) { o.c = pick(e.flower || ['#ffffff'], r()); o.k = 1; fl.push(o); } else tf.push(o); }
    if (!e.ice || td > .5) for (let i = 0; i < 34; i++) { const x = x0 + r() * CW, d = (r() < .35 ? 4.5 + r() * 14 : -3 - r() * 24), z = T(x) + d; if (blocked(x, z, 1.2) || r() > td * .8 || (e.sea && h(x, z) < 1.8)) continue; bush.push({ x: x - x0, y: h(x, z), z, ry: r() * 6, s: .5 + r() * .8, c: pick(e.leaf, r()), k: .9 }); trees.push([x, z, .6]); }
    const m = A.m;
    pn.forEach((a, i) => inst(G, (i < 3 ? A.pine : A.pineLo)[i % 3], m.tree, a, i < 3)); lf.forEach((a, i) => inst(G, (i < 3 ? A.leafy : A.leafyLo)[i % 3], m.leaf, a, i < 3)); inst(G, A.bush, m.leaf, bush); rk.forEach((a, i) => inst(G, A.rock[i], m.prop, a)); inst(G, A.tuft, m.grass, tf, false); inst(G, A.flower, m.grass, fl, false);
    const occl = new Float32Array(n).fill(1);
    for (const [x, z, rad] of trees) { const ic = Math.round((x - x0) / st), t0 = T(x); for (let i = Math.max(0, ic - 3); i <= Math.min(NX, ic + 3); i++) for (let j = 0; j < NZ; j++) { const dz = tx[i + 1] + D[j] - z; if (Math.abs(dz) < rad * 1.6) { const q = Math.hypot(x0 + i * st - x, dz) / (rad * 1.5); if (q < 1) occl[i * NZ + j] *= mix(.56, 1, q * q); } } }
    for (let i = 0; i <= NX; i++) for (let j = 0; j < NZ; j++) {
      const k = i * NZ + j, x = x0 + i * st, z = tx[i + 1] + D[j], a = (i + 1) * (NZ + 2) + j + 1, y = Hh[a], p = cl(x / total);
      P[k * 3] = i * st; P[k * 3 + 1] = y; P[k * 3 + 2] = z; aD[k] = D[j];
      const ax = 2 * st, ay = Hh[a + NZ + 2] - Hh[a - NZ - 2], az = tx[i + 2] - tx[i], by = Hh[a + 1] - Hh[a - 1], bz = Dz[j + 2] - Dz[j];
      _v.set(-(ay * bz - az * by), ax * bz, -ax * by); if (_v.y < 0) _v.negate(); _v.normalize(); N[k * 3] = _v.x; N[k * 3 + 1] = _v.y; N[k * 3 + 2] = _v.z;
      const g = fbm(x * .05, z * .05 + 8) * .5 + .5; col.copy(C1[0]).lerp(C1[1], sm(.35, .75, g)).lerp(C1[2], sm(.6, .95, noise(x * .021, z * .03 + 20) * .5 + .5));
      if (e.sea) { col.lerp(sand, 1 - sm(1.7, 2.9, y + g * .6)); col.lerp(wetSand, 1 - sm(.1, .7, y)); }
      col.multiplyScalar(occl[k]); C[k * 3] = col.r; C[k * 3 + 1] = col.g; C[k * 3 + 2] = col.b;
      aS[k] = cl(e.snowBase(p) * 1.15 + (e.sea ? sm(.5, .8, p) * .4 * sm(10, 60, -D[j]) : 0));
      if (i && j) I.push(k - NZ - 1, k - 1, k, k - NZ - 1, k, k - NZ);
    }
    for (let k = 0; k < n; k++) if (aS[k] > .5) aS[k] *= mix(.8, 1, occl[k]);
    const tg = new THREE.BufferGeometry(), at = (k, a, q) => tg.setAttribute(k, new THREE.BufferAttribute(a, q)); at('position', P, 3); at('normal', N, 3); at('color', C, 3); at('aD', aD, 1); at('aSn', aS, 1); tg.setIndex(I); own.push(tg);
    const tm = new THREE.Mesh(tg, m.ground); tm.receiveShadow = true; tm.castShadow = false; G.add(tm);
    const surf = (P, dp, I) => { const g = geo(P, null, null, I); g.setAttribute('aDp', new THREE.Float32BufferAttribute(dp, 1)); own.push(g); const w = new THREE.Mesh(g, m.water); w.renderOrder = 1; G.add(w); };
    if (e.sea && x0 < L * .78) {
      const zs = []; D.forEach((d, j) => d < -6 && zs.push(j)); const P2 = [], dp = [], I2 = [], K = zs.length + 3;
      for (let i = 0; i <= NX; i += 2) for (let q = 0; q < K; q++) { const j = zs[q], ex = q >= zs.length, z = tx[i + 1] + (ex ? [-150, -260, -640][q - zs.length] : D[j]); P2.push(i * st, 0, z); dp.push(ex ? 9 : -Hh[(i + 1) * (NZ + 2) + j + 1]); const a = i / 2 * K + q; if (i && q) I2.push(a - K - 1, a - 1, a, a - K - 1, a, a - K); }
      surf(P2, dp, I2);
    }
    const it = { cabin: [], lantern: [], tent: [] };
    for (const o of around(x0 + CW / 2)) {
      for (const q of o.items) if (q.x >= x0 && q.x < x0 + CW) {
        const y = h(q.x, q.z), w = { x: q.x - x0, y: y - .1, z: q.z, ry: q.ry, s: q.sc }, sn = Math.sin(q.ry), cs = Math.cos(q.ry), loc = (a, b, c1) => [q.x + (a * cs + c1 * sn) * q.sc, y + b * q.sc, q.z + (-a * sn + c1 * cs) * q.sc];
        if (it[q.k]) it[q.k].push(w);
        if (q.k === 'cabin') { const l = loc(0, .95, 2.3), cp = A.cabin[0].chimney; c.lights.push([...l, 4.2]); c.smokes.push(loc(...cp)); }
        if (q.k === 'lantern') c.lights.push([q.x, y + 2.7, q.z + .1, 3.4]);
        if (q.k === 'tent') c.lights.push([...loc(.2, .7, 2.2), 1.3]);
        if (q.k === 'cairn') { inst(G, A.cairn, m.prop, [w]); const f = new THREE.Mesh(A.flag, flagMat); f.position.set(w.x + .75, y + 2.95, w.z - .2); G.add(f); }
        if (q.k === 'boat') { if (!A.boat) { const g = new THREE.SphereGeometry(1, 26, 10, 0, 6.2832, Math.PI / 2, Math.PI / 2); g.scale(1.7, .62, .66); A.boat = build([[g, '#a8553a'], [rbox(.3, .07, 1.2), '#d8b98a', [.4, -.12, 0]], [rbox(.3, .07, 1.1), '#d8b98a', [-.6, -.12, 0]], [tor(1, .04), '#e8d8b8', [0, 0, 0], [Math.PI / 2, 0, 0], [1.72, .68, 1]]]); } const b = new THREE.Mesh(A.boat, A.boatM || (A.boatM = mat('', { side: THREE.DoubleSide }))); b.position.set(w.x, y + .5, w.z); b.rotation.set(.12, q.ry, .1); b.castShadow = true; G.add(b); }
      }
      for (const l of o.lakes) if (l.x >= x0 && l.x < x0 + CW) {
        const P2 = [], dp = [], I2 = [], nx = 52, nz = 30; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = l.x + (i / nx * 2 - 1) * l.rx * 1.45, z = l.z + (j / nz * 2 - 1) * l.rz * 1.45; P2.push(x - x0, l.y, z); dp.push(Math.min(l.y - h(x, z), 9 * (1.42 - lakeE(l, x, z)))); if (i && j) { const a = i * (nz + 1) + j; I2.push(a - nz - 2, a - 1, a, a - nz - 2, a, a - nz - 1); } }
        surf(P2, dp, I2);
      }
      for (const v of o.rivers) if (v.x >= x0 && v.x < x0 + CW) {
        const P2 = [], dp = [], I2 = [], nz = 70, nw = 8; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nw; i++) { const z = v.zt + 30 - j * 1.75, d = z - v.zt, x = riverX(v, z) + (i / nw - .5) * 7.5, y = v.y - .1 + Math.max(0, -d) * .045 - Math.max(0, d) * .1; P2.push(x - x0, y, z); dp.push((y - h(x, z)) * .7); if (i && j) { const a = j * (nw + 1) + i; I2.push(a - nw - 2, a, a - 1, a - nw - 2, a - nw - 1, a); } }
        surf(P2, dp, I2);
        const pk = [], rl = []; for (let i = -13; i <= 13; i++) { const x = v.x + i * .5; pk.push({ x: x - x0, y: Y(x) - .1, z: T(x), s: 1, ry: (i * 37 % 7 - 3) * .012, c: '#9a6b48', k: .8 + (i * 53 % 9 + 9) % 9 * .05 }); if (i % 4 === 0) for (const q of [-1.15, 1.15]) rl.push({ x: x - x0, y: Y(x), z: T(x) + q, s: 1 }); }
        inst(G, A.plankW || (A.plankW = build([[A.plank, '#ffffff'], [rbox(.5, .09, .09), '#c9a27c', [0, .98, 1.15]], [rbox(.5, .09, .09), '#c9a27c', [0, .98, -1.15]]])), m.prop, pk); inst(G, A.rail, m.prop, rl);
      }
    }
    const pf = e.ice ? 1 : 0; for (const k of ['cabin', 'lantern']) { inst(G, A[k][pf].body, m.prop, it[k]); inst(G, A[k][pf].glass, m.glass, it[k], false); } inst(G, A.cabin[pf].ember, m.glass, it.cabin, false); inst(G, A.tent.body, m.prop, it.tent); inst(G, A.tent.glass, m.glass, it.tent, false);
    group.add(G); return c;
  }
  const drop = c => { group.remove(c.G); c.own.forEach(g => g.dispose()); c.G.traverse(o => o.isInstancedMesh && o.dispose()); };
  const peaks = new THREE.Group(); {
    const nx = 190, nz = 60, P = [], C = [], I = [], sn = new Color('#dcebf3'), rc = new Color(e.rock), gr = new Color(e.base[1]), c = new Color(), yy = (x, z) => { const m = Math.exp(-Math.pow((x - 78) / 62, 2)) * 60 + Math.exp(-Math.pow((x + 95) / 52, 2)) * 37 + Math.exp(-Math.pow((x - 215) / 60, 2)) * 34 + Math.exp(-Math.pow((x + 235) / 70, 2)) * 28 + 7; const f = 1 - Math.abs(z) / 70; return m * f * (.38 + .95 * ridge(x * .0135 + s, z * .02 + s)) - 8; };
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      const x = (i / nx - .5) * 760, z = (j / nz - .5) * 138, y = yy(x, z), sl = Math.abs(yy(x + 2, z) - y) + Math.abs(yy(x, z + 2) - y) * .6; P.push(x, y, z);
      c.copy(gr).lerp(rc, sm(6, 22, y)).lerp(sn, (e.ice ? 1 : sm(20, 40, y + 9 * noise(x * .05, z * .05))) * (1 - .8 * sm(2.2, 4.4, sl))); C.push(c.r, c.g, c.b); if (i && j) { const a = i * (nz + 1) + j; I.push(a - nz - 2, a - 1, a, a - nz - 2, a, a - nz - 1); }
    }
    const g = geo(P, null, C, I); if (g.attributes.normal.getY(900) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); }
    const me = new THREE.Mesh(g, A.m.far); peaks.add(me); peaks.geo = g; group.add(peaks);
  }
  const clouds = new THREE.Mesh(new THREE.PlaneGeometry(760, 420, 150, 90).rotateX(-Math.PI / 2), cloudMat); clouds.frustumCulled = false; clouds.renderOrder = 2; clouds.visible = false; group.add(clouds);
  U.uPath.value.set(e.path); U.uRock.value.set(e.rock); U.uShal.value.set(e.water[0]); U.uDeep.value.set(e.water[1]); U.uIce.value = e.ice;
  const api = {
    e, L, R, total, group, T, Y, h, camps, chunks, blocked,
    update(hx, cam) {
      const a = Math.floor((hx - 88) / CW), b = Math.floor((hx + 100) / CW), p = cl(hx / total);
      for (const [k, c] of chunks) if (k < a - 1 || k > b + 1) { drop(c); chunks.delete(k); }
      let left = chunks.size ? 1 : 99; for (let k = a; k <= b && left; k++) if (!chunks.has(k)) { chunks.set(k, chunk(k)); left--; }
      peaks.position.set(cam.x + 6 - p * 26, Y(hx) - 4, cam.z - mix(330, 235, p)); peaks.scale.set(1, mix(.95, 1.3, p), 1); clouds.visible = p > .93; clouds.position.set(cam.x, Y(total) - 11, cam.z - 235); cloudMat.uniforms.uA.value = sm(.93, .985, p); U.uBase.value = e.snowBase(p); U.uGround.value = Y(hx);
    },
    near(kind, x) { let d = 1e9; for (const o of around(x)) if (o[kind].length) for (const q of o[kind]) d = Math.min(d, Math.max(0, Math.abs(q.x - x) - (q.rx || 0))); return d; },
    lights() { const a = []; for (const c of chunks.values()) a.push(...c.lights); return a; }, smokes() { const a = []; for (const c of chunks.values()) a.push(...c.smokes); return a; },
    dispose() { for (const c of chunks.values()) drop(c); chunks.clear(); peaks.geo.dispose(); clouds.geometry.dispose(); group.removeFromParent(); },
  };
  return api;
}
const flagMat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `varying vec3 vW;varying float s;uniform float uT,uWind;void main(){vec3 p=position;float k=p.x*(.12+.1*uWind);p.z+=sin(p.x*5.-uT*5.)*k;p.y+=sin(p.x*3.-uT*3.4)*k*.5;s=cos(p.x*5.-uT*5.)*.2;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vW;varying float s;uniform vec3 uAmb;${G_NOISE}${G_SKY}${G_GLOW}void main(){vec3 b=vec3(.85,.16,.08);gl_FragColor=vec4(fogit(b*(uAmb*(1.+s)+glow(vW,vec3(0.,.3,1.))),vW),1.);}` });
