'use strict';
const uni = v => ({ value: v }), NG = 12;
const U = {
  uT: uni(0), uWind: uni(.3), uSnow: uni(0), uBase: uni(0), uWet: uni(0), uFog: uni(.01), uMist: uni(0), uGround: uni(0), uHor: uni(new Color()), uMid: uni(new Color()), uZen: uni(new Color()),
  uSunC: uni(new Color()), uSun: uni(new Vector3(0, 1, 0)), uHx: uni(0), uGold: uni(1), uLit: uni(1), uTk: uni(null), uTw: uni(new THREE.Vector4(0, 0, 0, .02)), uPath: uni(new Color()), uRock: uni(new Color()),
  uGl: uni(Array.from({ length: NG }, () => new Vector4(0, -99, 0, 0))), uGc: uni(Array.from({ length: NG }, () => new Color('#ffa24d'))),
  uLp: uni(new Vector3()), uLd: uni(new Vector3(1, 0, 0)), uLi: uni(0), uAmb: uni(new Color()), uAurora: uni(0), uStar: uni(new Vector4(0, 0, 0, 0)), uNight: uni(0), uShal: uni(new Color()), uDeep: uni(new Color()), uIce: uni(0),
  uRain: uni(0), uPud: uni(0), uLamps: uni(0), uGust: uni(0), uBare: uni(new Vector4(0, 0, 0, 0)), uMa: uni(new Vector4(0, -999, 0, 0)), uMb: uni(new Vector4(0, -999, 0, 0)),
  tN3: uni(null), tG0: uni(null), tG1: uni(null), tG2: uni(null), uPom: uni(0), tRip: uni(null), tPla: uni(null), uRip: uni(new Vector4()), uPlaM: uni(new Matrix4()), uPla: uni(new Vector2()),
  uPen: uni(0), uMir: uni(0), tMir: uni(null), uMirM: uni(new Matrix4()), uMirS: uni(new Vector2(1, 1)),
};
const G_NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const G_SKY = `
uniform vec3 uHor,uMid,uZen,uSunC,uSun; uniform float uFog,uMist,uGround; uniform vec4 uMa,uMb; float mthK=1.;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.13,h));c=mix(c,uZen,smoothstep(.07,.45,h));float s=max(dot(d,uSun),0.);return c+uSunC*(pow(s,5.)*.13+pow(s,40.)*.22);}
vec3 fogit(vec3 c,vec3 w){vec3 v=w-cameraPosition;float D=length(v);float f=1.-exp(-pow(D*uFog,1.5));
 f=max(f,(1.-exp(-max(D-14.,0.)*.035))*uMist*(.35+.65*exp(-max(w.y-uGround,0.)*.16)));
 f*=1.-mthK*max(uMa.w*smoothstep(50.,12.,length(w-uMa.xyz)),uMb.w*smoothstep(50.,12.,length(w-uMb.xyz)));
 vec3 d=v/D;return mix(c,skyc(normalize(vec3(d.x,abs(d.y)*.35+.02,d.z))),clamp(f,0.,1.));}
`;
const G_GLOW = `
uniform vec4 uGl[${NG}];uniform vec3 uGc[${NG}];uniform vec3 uLp,uLd;uniform float uLi;
vec3 glow(vec3 w,vec3 n){vec3 s=vec3(0.);for(int i=0;i<${NG};i++){vec3 l=uGl[i].xyz-w;float d2=dot(l,l);float nl=max(0.,dot(n,l)*inversesqrt(d2+.02)*.7+.3);s+=uGc[i]*uGl[i].w*nl/(1.+d2*.42);}
 vec3 l=w-uLp;float d=length(l);l/=d;float lc=smoothstep(.915,1.,dot(l,uLd));s+=vec3(1.,.70,.36)*uLi*lc*lc*max(0.,dot(n,-l)*.6+.4)/(1.+d*d*.035);return s;}
`;
const G_RING = `
uniform float uRain;
vec2 rings(vec2 p){vec2 s=vec2(0.);for(int i=0;i<3;i++){float fi=float(i);vec2 q=p*(2.3+fi*.8)+fi*17.3,c=floor(q),f=fract(q)-.5;float h=h31(vec3(c,fi)),k=uT*(.9+.6*h)+h*7.,t=fract(k),n=mod(floor(k),97.);vec2 d=f-(vec2(h31(vec3(c,n)),h31(vec3(c,n+.5)))-.5)*.44;float r=length(d),w=r-t*.42;s+=d/max(r,.02)*sin(w*46.)*exp(-w*w*620.)*(1.-t)*(1.-t)*step(h31(vec3(c,n+9.)),uRain*.85)*smoothstep(.5,.4,r);}return s;}
`;
const G_MIRROR = `
uniform sampler2D tMir;uniform float uMir;uniform mat4 uMirM;uniform vec2 uMirS;
vec4 mirror(vec3 w,vec3 r){if(uMir<1.||r.z>.6)return vec4(0.);
 float t=.10+.22*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),st=.2,a=0.;vec2 u=vec2(0.);bool hit=false;
 for(int i=0;i<40;i++){if(float(i)>=uMir)break;vec4 c=uMirM*vec4(w+r*t,1.);if(c.w<1.5)break;u=c.xy/c.w*.5+.5;if(u.x<=0.||u.x>=1.||u.y<=0.||u.y>=1.)break;
  float e=c.w-texelFetch(tMir,ivec2(u*uMirS),0).a;if(e>0.&&e<st*1.5+.3){hit=true;break;}a=t;t+=st;st*=1.19;}
 if(!hit)return vec4(0.);
 for(int i=0;i<5;i++){float m=(a+t)*.5;vec4 c=uMirM*vec4(w+r*m,1.);vec2 q=c.xy/c.w*.5+.5;if(c.w>texelFetch(tMir,ivec2(q*uMirS),0).a){t=m;u=q;}else a=m;}
 vec2 k=smoothstep(vec2(0.),vec2(.09,.05),u)*smoothstep(vec2(1.),vec2(.91,.9),u);return vec4(textureLod(tMir,u,0.).rgb,k.x*k.y*smoothstep(.6,.2,r.z));}
vec3 still(vec3 n,float k){return normalize(vec3(n.x*k,1.,n.z*k));}
`;
{
  const S = THREE.ShaderChunk, k = 'shadowmap_pars_fragment'; S[k] = S[k].replace('float getShadow(', `uniform float uPen;
float softly(sampler2D m,vec3 c){vec3 dx=dFdx(c),dy=dFdy(c);float q=dx.x*dy.y-dx.y*dy.x;vec2 g=abs(q)<1e-14?vec2(0.):vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/q;
 float a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),z=0.,n=0.,s=0.;
 for(int i=0;i<12;i++){float f=a+float(i)*2.39996;vec2 o=vec2(cos(f),sin(f))*sqrt((float(i)+.5)/12.)*.0056;float d=unpackRGBAToDepth(textureLod(m,c.xy+o,0.)),b=c.z+clamp(dot(o,g),-.006,.006)-.0004;if(d<b){z+=b-d;n+=1.;}}
 if(n<.5)return 1.;float r=clamp(z/n*.105,.00034,.0056);
 for(int i=0;i<22;i++){float f=a+1.3+float(i)*2.39996;vec2 o=vec2(cos(f),sin(f))*sqrt((float(i)+.5)/22.)*r;s+=step(c.z+clamp(dot(o,g),-.006,.006),unpackRGBAToDepth(textureLod(m,c.xy+o,0.)));}return s/22.;}
float getShadow(`).replace('if ( frustumTest ) {', 'if ( frustumTest && uPen > .5 ) shadow = softly( shadowMap, shadowCoord.xyz ); else if ( frustumTest ) {');
}
const G_SWAY = `attribute vec4 aW;uniform float uGust;
float gust(vec2 p){p=vec2(dot(p,vec2(.97,.24))-uGust,dot(p,vec2(-.24,.97)));
 return smoothstep(-.25,1.45,sin(p.x*.21+1.6*sin(p.y*.12)+.8*sin(p.x*.057+p.y*.043))+.55*sin(p.x*.5-p.y*.17+1.4*sin(p.y*.21+p.x*.08)));}
vec3 sway(vec3 p,vec3 k){float g=gust(p.xz);
 vec3 o=vec3(.7+sin(uT*1.4-p.x*.35-p.z*.21)+.45*sin(uT*3.7-p.x*1.9+k.z)+1.7*g,0.,.6*cos(uT*1.15-p.x*.31)+.4*g)*k.x*uWind+sin(uT*vec3(5.3,4.1,6.1)+p.yzx*vec3(9.,8.,11.))*k.y*uWind*(.5+g);
 float h=max(k.z,.02),q=inversesqrt(1.+dot(o.xz,o.xz)/(h*h));return vec3(o.x*q,o.y+h*(q-1.),o.z*q);}
`;
function mat(kind = '', o = {}, x = {}) {
  const has = k => kind.includes(k), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, ...o });
  m.customProgramCacheKey = () => kind + '|' + (x.key || '') + (Rich.on ? '|fine' : ''); Rich.keep(m);
  m.onBeforeCompile = s => {
    const ground = has('ground'), fine = Rich.on && !x.plain, F = fine && !ground && FINE[x.key || (has('leaf') ? 'leaf' : has('sway') ? 'tree' : has('far') ? 'far' : has('bare') ? 'bare' : '')] || {}, own = fine && !ground;
    Object.assign(s.uniforms, U, x.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float uT,uWind;${has('ground') ? 'attribute float aD,aSn;attribute vec2 aLn;varying float vD,vSn;varying vec2 vLn;' : ''}${has('sway') ? G_SWAY : ''}${has('leaf') ? 'varying vec3 vGl;varying vec4 vFg;' + G_SKY + G_GLOW : ''}${own ? 'varying vec3 vRq;' : ''}${x.vd || ''}`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
vec4 w0=vec4(transformed,1.);
#ifdef USE_INSTANCING
w0=instanceMatrix*w0;
#endif
w0=modelMatrix*w0;
${has('sway') ? `vec4 wR=w0;float ks=1.;
#ifdef USE_INSTANCING
mat3 iM=mat3(instanceMatrix);ks=length(iM[1]);
#endif
vec3 sw=sway(w0.xyz,aW.xyz*vec3(.6,.12,4.)*ks);w0.xyz+=sw;
#ifdef USE_INSTANCING
sw=sw*iM/vec3(dot(iM[0],iM[0]),dot(iM[1],iM[1]),dot(iM[2],iM[2]));
#endif
transformed+=sw;` : ''}
vW=w0.xyz;${has('ground') ? 'vD=aD;vSn=aSn;vLn=aLn;' : ''}${has('leaf') ? 'vGl=glow(vW,inverseTransformDirection(vNormal,viewMatrix));vFg.rgb=fogit(vec3(0.),vW);vFg.a=fogit(vec3(1.),vW).g-vFg.g;' : ''}${own ? `vRq=position;
#ifdef USE_INSTANCING
vRq=position*length(instanceMatrix[1].xyz)+instanceMatrix[3].xyz*.37;
#endif
` : ''}${x.vm || ''}`);
    if (has('sway')) s.vertexShader = s.vertexShader.replace('#include <worldpos_vertex>', 'vec4 worldPosition=wR;');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform float uT,uSnow,uBase,uWet,uHx,uGold;uniform vec3 uPath,uRock;${has('ground') ? 'uniform sampler2D uTk;uniform vec4 uTw;' : ''}${has('ground') ? 'varying float vD,vSn;varying vec2 vLn;' : ''}${has('leaf') ? 'varying vec3 vGl;varying vec4 vFg;' : ''}${G_NOISE}${G_SKY}${G_GLOW}vec3 gN;vec3 gold;${has('ground') ? 'vec2 tn;' : ''}${fine ? G_FINE : ''}${fine && ground ? G_LAND : ''}${own ? 'varying vec3 vRq;' : ''}${x.fd || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
gN=inverseTransformDirection(normalize(vNormal)${has('leaf') || has('ground') ? '' : '*(gl_FrontFacing?1.:-1.)'},viewMatrix);gold=vec3(0.);
${fine && ground ? LAND_TOP : ''}${ground ? `float nz=vn(vW*.9),n2=vn(${fine ? 'gq' : 'vW'}*5.),ad=abs(vD+(nz-.5)*.35);
float pathM=1.-smoothstep(.5,.95,ad),stp=smoothstep(.80,.62,gN.y+(nz-.5)*.16);
vec3 bare=mix(diffuseColor.rgb*(.82+.36*n2),uRock*(.6+.7*vn(vW*vec3(.7,2.6,.7))),stp);
float sa=max(0.,-vSn),v0=max(0.,vSn),sn=clamp(v0+uSnow*1.3-stp*.85-(nz-.5)*.7*(1.-v0)*(1.-uSnow),0.,1.);sn=smoothstep(.25,.75,sn);
vec3 snowC=vec3(.80,.90,.96)*(.93+.1*nz);
float ld=vLn.x+(nz-.5)*.14,ru=abs(ld)-.5,wr=vLn.y*(1.-pathM),rut=smoothstep(.23,.09,abs(ru)+(n2-.5)*.12)*wr,gro=exp(-ru*ru*62.)*wr,dg=ru*gro*sign(ld)*mix(2.6,5.5,sn);
bare=mix(bare,uPath*(.55+.4*n2),max(rut*.9,smoothstep(1.05,.3,abs(ld))*.28*wr));bare=mix(bare,mix(uPath,vec3(.40,.265,.14),min(1.,sa*2.2))*(.75+.4*n2)*(1.-.22*sa),pathM*(1.-.35*min(1.,sa*2.2)));
snowC=mix(snowC,vec3(.62,.76,.85),gro*.62+smoothstep(.36,.16,abs(ld))*wr*.22*smoothstep(.35,.7,n2));snowC=mix(snowC,vec3(.60,.74,.82)*(.9+.2*n2),pathM*.75);
float walked=smoothstep(.0,-.5,vW.x-uHx+.35);
vec4 tk=vec4(0.);if(abs(vD)<5.5&&vW.x>uTw.x&&vW.x<uTw.y){vec2 tu=vec2(vW.x/40.96,vW.z/20.48);vec2 t0=texture2D(uTk,tu).rg;float w=smoothstep(0.,4.,vW.x-uTw.x)*smoothstep(0.,3.,uTw.y-vW.x)*(1.-.85*uTw.z*smoothstep(16.,0.,vW.x-uTw.x));tk=vec4(t0,texture2D(uTk,tu+vec2(uTw.w/40.96,0.)).r-t0.r,texture2D(uTk,tu+vec2(0.,uTw.w/20.48)).r-t0.r)*w;}
snowC=mix(snowC,vec3(.27,.43,.60),tk.x*.86)+tk.y*.05;float damp=max(sa,uWet*.7);bare*=1.-tk.x*(.2+.42*damp)*(1.-stp);bare*=1.+tk.y*.12*damp;tn=tk.zw*mix(.35+1.5*damp,2.3,sn)*(1.-stp);
diffuseColor.rgb=mix(bare*(1.-.42*uWet),snowC,sn);
float sp=step(.988,h31(floor(vW*26.)))*sn*smoothstep(30.,8.,distance(vW,cameraPosition));gold+=uSunC*sp*.55*step(.3,fract(uT*.21+h31(floor(vW*26.)+3.)));
float line=exp(-vD*vD*330.)*1.5+exp(-vD*vD*5.7)*.24;
float fade=exp((vW.x-uHx)*.012);float ln=line*walked*(.4+.6*fade)*(.86+.14*sin(vW.x*.8-uT*1.6));diffuseColor.rgb*=1.-.8*min(1.,ln);gold+=vec3(1.,.56,.11)*ln*uGold;` : has('bare') ? '' : `float sn=smoothstep(${has('sway') ? '.60,.98' : '.34,.72'},gN.y+(vn(vW*${has('sway') ? '2.3' : '3.1'})-.5)*${has('sway') ? '.55' : '.42'})*clamp(max(uBase,uSnow),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.25*uWet),vec3(.82,.91,.97),sn);`}${fine && ground ? LAND_TONE : ''}${x.fc || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${has('ground') ? 'normal=normalize(normal-(viewMatrix*vec4(0.,0.,dg,0.)).xyz+(viewMatrix*vec4(tn.x,0.,tn.y,0.)).xyz);' : ''}${fine && ground ? LAND_FORM + '{vec3 a=dFdx(normal),b=dFdy(normal);roughnessFactor=sqrt(min(1.,rgh*rgh+min(.5*(dot(a,a)+dot(b,b)),.35)));}' : ''}${x.fn || ''}${F.fn || ''}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
gl_FragColor.rgb+=diffuseColor.rgb*${has('leaf') ? 'vGl' : 'glow(vW,gN)'}+gold;${fine && ground ? LAND_GLOW : ''}${x.fe || ''}${F.fe || ''}
${has('leaf') ? 'gl_FragColor.rgb+=diffuseColor.rgb*uSunC*pow(max(dot(normalize(vW-cameraPosition),uSun),0.),3.)*.5;' : ''}
${has('far') ? `vec3 fd=normalize(vW-cameraPosition);gl_FragColor.rgb=mix(gl_FragColor.rgb,skyc(normalize(vec3(fd.x,abs(fd.y)*.5+.02,fd.z))),clamp(mix(.97,.24,smoothstep(-6.,58.,vW.y-uGround))+uMist*.45,0.,1.));` : has('leaf') ? 'gl_FragColor.rgb=gl_FragColor.rgb*vFg.a+vFg.rgb;' : 'gl_FragColor.rgb=fogit(gl_FragColor.rgb,vW);'}`);
    if (fine) f = f.replace('#include <lights_fragment_begin>', SUNNY(THREE.ShaderChunk.lights_fragment_begin)).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=cav;');
    if (has('leaf')) f = f.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    s.fragmentShader = f;
  };
  return m;
}
const plantMat = new THREE.ShaderMaterial({ lights: true, side: THREE.DoubleSide, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...U },
  vertexShader: `#include <common>
#include <packing>
attribute vec4 aC;varying vec3 vC;uniform float uT,uWind,uSnow,uBase,uWet;uniform vec4 uBare;
struct DirL{vec3 direction;vec3 color;};struct HemL{vec3 direction;vec3 skyColor;vec3 groundColor;};
uniform DirL directionalLights[1];uniform HemL hemisphereLights[1];uniform mat4 directionalShadowMatrix[1];uniform sampler2D directionalShadowMap[1];
${G_NOISE}${G_SKY}${G_GLOW}${G_SWAY}
float lit(vec2 p,float z){return step(z,unpackRGBAToDepth(texture2D(directionalShadowMap[0],p)));}
void main(){vec4 w=vec4(position,1.);vec3 n=normal,c=aC.rgb*aC.rgb*2.,k=aW.xyz*vec3(.6,.12,4.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;n=mat3(instanceMatrix)*n;k*=length(instanceMatrix[1].xyz);
#endif
#ifdef USE_INSTANCING_COLOR
c*=instanceColor;
#endif
w=modelMatrix*w;n=normalize(n);
vec3 s=(directionalShadowMatrix[0]*vec4(w.xyz+n*.07,1.)).xyz;s.z-=.0008;vec2 e=vec2(.0006,.00025),in2=step(abs(s.xy-.5),vec2(.499));
float sh=mix(1.,(lit(s.xy+e,s.z)+lit(s.xy-e,s.z)+lit(s.xy+e.yx*vec2(1.,-1.),s.z)+lit(s.xy-e.yx*vec2(1.,-1.),s.z))*.25,in2.x*in2.y*step(s.z,1.));
float sn=max(uBase,uSnow)*max(aC.a*smoothstep(.55,.95,n.y+(vn(w.xyz*2.3)-.5)*.6),smoothstep(.24,.03,k.z));
c=mix(c*(1.-.25*uWet),vec3(.82,.91,.97),sn);
vec2 bq=w.xz-uBare.xy;w.y-=k.z*.86*uBare.z*smoothstep(3.6,1.2,dot(bq,bq));
vec3 o=sway(w.xyz,k);w.xyz+=o;n=normalize(n-vec3(o.x,0.,o.z)*.9);
vec3 L=inverseTransformDirection(directionalLights[0].direction,viewMatrix),v=normalize(w.xyz-cameraPosition);
vec3 r=c*RECIPROCAL_PI*(mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,n.y*.5+.5)+directionalLights[0].color*sh*max(dot(n,L),0.));
r+=c*(glow(w.xyz,n)+uSunC*pow(max(dot(v,uSun),0.),3.)*aW.w*(.25+.75*sh));
vC=fogit(r,w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}` });
const V_WORLD = `varying vec3 vW;varying vec2 vUv;varying vec3 vL;void main(){vUv=uv;vL=position;vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const glassMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: V_WORLD, side: THREE.DoubleSide,
  fragmentShader: `varying vec3 vW;varying vec2 vUv;varying vec3 vL;uniform float uLit,uT;${G_NOISE}${G_SKY}
void main(){float n=vn(vec3(vL.xy*2.,floor(vW.x*.2)))*.5+.75;vec3 c=mix(vec3(1.,.42,.10),vec3(1.,.80,.42),smoothstep(-.1,.75,1.-abs(vUv.x-.5)*1.1-abs(vUv.y-.45)*.6))*n;
if(vUv.x>3.)c=vec3(1.,.24,.05)*.3*(.8+.2*sin(uT*3.7+vW.x));else if(abs(vL.z+.12)<.004){float g=exp(-dot(vUv-vec2(.62,.42),vUv-vec2(.62,.42))*5.);c=mix(vec3(.34,.12,.035),vec3(.95,.52,.2),g)*(.5+.5*smoothstep(0.,.12,vUv.y))*(1.-.35*smoothstep(.8,1.,vUv.y));}
gl_FragColor=vec4(fogit(c*(.10+uLit*2.9*(.96+.04*sin(uT*2.+vW.x))),vW),1.);}` });
const stakeMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: `attribute float aI;varying float vOn;` + V_WORLD.replace('vW=w.xyz;', 'vW=w.xyz;vOn=clamp(uLamps-aI,0.,1.);').replace('void main', 'uniform float uLamps;void main'),
  fragmentShader: `varying vec3 vW;varying vec2 vUv;varying vec3 vL;varying float vOn;uniform float uLit,uT;uniform vec3 uAmb;${G_NOISE}${G_SKY}
void main(){float a=.93+.07*sin(uT*3.1+vW.x*2.);vec3 c=mix(vec3(.42,.50,.52)*uAmb*.7,vec3(3.6,1.75,.52)*(.45+.75*uLit)*a,vOn);gl_FragColor=vec4(fogit(c,vW),1.);}` });
const waterMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
  vertexShader: `attribute float aDp;varying float vDp;varying vec3 vW;void main(){vDp=aDp;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying float vDp;varying vec3 vW;uniform float uT,uWind,uIce;uniform vec3 uAmb,uShal,uDeep;${G_NOISE}${G_SKY}${G_GLOW}${G_RING}${G_MIRROR}
#ifdef RICH
${G_WAVE}
#endif
void main(){vec3 v=normalize(cameraPosition-vW);float far=clamp(length(cameraPosition-vW)/90.,0.,1.);
vec2 q=vW.xz;float t=uT*.55;
float a=vn(vec3(q*.55+vec2(t,.3*t),t*.7)),b=vn(vec3(q*1.6-vec2(.5*t,t),t)),c=vn(vec3(q*vec2(.12,.3)+t*.12,1.));
float amp=(uIce>.5?.02:.16+.14*uWind)*(1.-.6*far);vec3 n=normalize(vec3((a-.5)*amp*2.+(b-.5)*amp,1.,(b-.5)*amp*2.+(c-.5)*amp));
#ifdef RICH
vec3 wv=uIce<.5?waves(q):vec3(0.);if(uRain>.02&&uIce<.5&&far<.5)wv.xy+=rings(q)*.5*(1.-2.*far)*(1.-wv.z);n=normalize(n-vec3(wv.x,0.,wv.y));
#else
if(uRain>.02&&uIce<.5&&far<.5){vec2 rg=rings(q)*.5*(1.-2.*far);n=normalize(n+vec3(rg.x,0.,rg.y));}
#endif

float fr=.05+.95*pow(max(1.-max(dot(n,v),0.),0.),4.);vec3 r=reflect(-v,n);r.y=abs(r.y);
vec3 body=mix(uShal,uDeep,1.-exp(-max(vDp,0.)*.55))*uAmb;
if(uIce>.5){float cr=smoothstep(.035,.0,abs(vn(vec3(q*.35,4.))-.5))+smoothstep(.02,.0,abs(vn(vec3(q*.9,9.))-.5))*.6;body=mix(body,vec3(.85,.95,1.)*uAmb,clamp(cr*.45+smoothstep(.45,.8,vn(vec3(q*.25,2.)))*.75,0.,1.));fr*=.55;}
vec4 mr=vec4(0.),db=vec4(0.);
#ifdef RICH
db=twin(vW,still(n,uIce>.5?.5:.30),.5);
#endif
if(uMir>=1.){vec3 nm=still(n,uIce>.5?.8:.20);if(db.a<.99){mr=mirror(vW,reflect(-v,nm));mr.a*=1.-db.a;}r=reflect(-v,still(n,.6));r.y=abs(r.y);fr=(uIce>.5?.6:1.)*(.09+.91*pow(max(1.-max(dot(nm,v),0.),0.),3.2));}vec3 sk=skyc(r);
#ifdef RICH
{sk=mix(sk,db.rgb,db.a);if(db.a>0.)fr=max(fr,(uIce>.5?.6:1.)*(.09+.91*pow(max(1.-max(dot(still(n,.2),v),0.),0.),3.2)));}
#endif
vec3 col=mix(body,mix(sk,mr.rgb,mr.a),fr);
col+=uSunC*pow(max(dot(r,uSun),0.),uIce>.5?90.:160.)*2.2;
#ifdef RICH
{float g=dot(wv.xy,vec2(.45,.9))*wv.z;col*=1.+clamp(g*2.,-.35,.7);}
#endif

for(int i=0;i<${NG};i++){vec3 l=normalize(uGl[i].xyz-vW);col+=uGc[i]*uGl[i].w*pow(max(dot(r,l),0.),70.)*.35;}
float w1=sin(vDp*2.6+uT*.55+a*3.);float foam=(1.-uIce)*(smoothstep(.42,.0,vDp+(b-.5)*.35)+smoothstep(.93,1.,w1)*smoothstep(1.9,.2,vDp)*.55);
col=mix(col,vec3(.95,.98,1.)*(uAmb*.9+.05),clamp(foam,0.,.85));
gl_FragColor=vec4(fogit(col,vW),smoothstep(-.02,.16,vDp));}` });
const brookMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
  vertexShader: `attribute float aDp;attribute vec4 aFl;attribute vec2 aTg;varying float vDp;varying vec4 vF;varying vec2 vT;varying vec3 vW;void main(){vDp=aDp;vF=aFl;vT=aTg;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying float vDp;varying vec4 vF;varying vec2 vT;varying vec3 vW;uniform float uT,uIce;uniform vec3 uAmb,uShal,uDeep;${G_NOISE}${G_SKY}${G_GLOW}${G_RING}${G_MIRROR}
#ifdef RICH
${G_WAVE}
#endif
void main(){vec3 v=normalize(cameraPosition-vW);float far=clamp(length(cameraPosition-vW)/60.,0.,1.),t=uT,s=vF.x,k=clamp(vF.z*2.4,0.,1.),fo=vF.w;vec2 T=normalize(vT),N=vec2(-T.y,T.x);
float w=vF.y+.16*sin(s*.7),a=vn(vec3(s*1.15-t*1.15,w*2.6,t*.3)),b=vn(vec3(s*2.6-t*2.5,w*5.2,t*.5)),c=vn(vec3(s*4.2-t*6.4,w*7.,t*.9)),e=vn(vec3(s*1.7-t*1.7+9.,w*3.7,t*.35));
float am=(.34+.5*k)*(1.-.7*far),da=(a-.5)*1.1+(b-.5)*.8+(c-.5)*k*1.6,dc=(e-.5)*1.3+(b-.5)*.5;vec3 n=normalize(vec3(T.x*da*am+N.x*dc*am,1.,T.y*da*am+N.y*dc*am));
#ifdef RICH
{vec3 wv=waves(vW.xz);if(uRain>.02&&far<.5)wv.xy+=rings(vW.xz)*.45*(1.-2.*far)*(1.-wv.z);n=normalize(n-vec3(wv.x,0.,wv.y));}
#else
if(uRain>.02&&far<.5){vec2 rg=rings(vW.xz)*.45*(1.-2.*far);n=normalize(n+vec3(rg.x,0.,rg.y));}
#endif

float fr=.04+.9*pow(max(1.-max(dot(n,v),0.),0.),4.);vec3 r=reflect(-v,n);r.y=abs(r.y);vec4 mr=mirror(vW,reflect(-v,still(n,.4)));vec3 col=mix(mix(uShal,uDeep,1.-exp(-max(vDp,0.)*2.1))*uAmb*.8,mix(skyc(r),mr.rgb,mr.a),fr);col+=uSunC*pow(max(dot(r,uSun),0.),120.)*2.4;
for(int i=0;i<${NG};i++){vec3 l=normalize(uGl[i].xyz-vW);col+=uGc[i]*uGl[i].w*pow(max(dot(r,l),0.),60.)*.35;}
float st=smoothstep(.5,.85,a*.55+b*.45+c*.3*k),f=clamp(fo*1.3*smoothstep(.34,.72,b*.6+c*.5)+k*.6*st+smoothstep(.12,.0,vDp+(b-.5)*.12)*.55,0.,.92);
col=mix(col,vec3(.93,.97,1.)*(uAmb*.92+.04)+uSunC*.05,f);float rim=uIce*smoothstep(.2,.12,vDp+(vn(vec3(vW.xz*2.4,3.))-.5)*.16);col=mix(col,vec3(.86,.94,1.)*uAmb,rim*.92);
gl_FragColor=vec4(fogit(col,vW),smoothstep(-.015,.07,vDp)*clamp(.62+fr+f+rim+vDp*.9,0.,1.));}` });
const puddleMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: `attribute vec4 aPd;varying vec4 vP;varying vec3 vW;void main(){vP=aPd;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec4 vP;varying vec3 vW;uniform float uT,uWind,uPud,uSnow;uniform vec3 uAmb,uPath;${G_NOISE}${G_SKY}${G_GLOW}${G_RING}${G_MIRROR}
#ifdef RICH
${G_WAVE}
#endif
void main(){float D=length(cameraPosition-vW),n=(vn(vec3(vW.xz*vec2(2.2,3.4),vP.w))-.5)*.62+(vn(vec3(vW.xz*7.,vP.w))-.5)*.2,q=length(vP.xy)+n,lv=smoothstep(vP.z*.55,vP.z*.55+.45,uPud)*.86*(1.-smoothstep(.1,.35,uSnow));
if(lv<.03||q>lv+.22)discard;float in0=smoothstep(lv+.012,lv-.028,q),rim=smoothstep(lv+.22,lv,q);vec3 v=(cameraPosition-vW)/D;vec2 w=vec2(vn(vec3(vW.xz*5.-uT*vec2(1.6,.5),uT*.8)),vn(vec3(vW.zx*5.+uT*.7,uT*.8)))-.5;w*=.05+.1*uWind;
#ifdef RICH
vec3 wv=waves(vW.xz);w-=wv.xy*1.15/(1.+1.6*length(wv.xy));if(uRain>.02&&D<34.)w+=rings(vW.xz*1.25)*.5*smoothstep(34.,14.,D)*(1.-wv.z);
#else
if(uRain>.02&&D<34.)w+=rings(vW.xz*1.25)*.5*smoothstep(34.,14.,D);
#endif

vec3 nn=normalize(vec3(w.x,1.,w.y)),r=reflect(-v,nn);r.y=abs(r.y);vec4 mr=in0>.02?mirror(vW,reflect(-v,still(nn,.6))):vec4(0.);float dp=smoothstep(lv,lv-.5,q),fr=.12+.88*pow(max(1.-max(dot(nn,v),0.),0.),3.2);vec3 sk=skyc(r)*.92;
#ifdef RICH
{vec4 db=twin(vW,still(nn,.5),.9);sk=mix(sk,db.rgb,db.a);}
#endif
vec3 mud=uPath*uAmb*mix(.42,.2,dp),c=mix(mud,mix(sk,mr.rgb,mr.a),fr)+uSunC*pow(max(dot(r,uSun),0.),220.)*2.6;
for(int i=0;i<${NG};i++){vec3 l=normalize(uGl[i].xyz-vW);c+=uGc[i]*uGl[i].w*pow(max(dot(r,l),0.),60.)*.3;}

#ifdef RICH
{float g=dot(wv.xy,vec2(.45,.9));g/=1.+2.2*abs(g);c*=1.+clamp(g*1.7,-.26,.5);c+=skyc(vec3(0.,.5,-1.))*max(g-.07,0.)*.75;}
#endif
c+=skyc(vec3(0.,.4,-1.))*.35*smoothstep(.03,.0,abs(q-lv+.045));c=mix(uPath*uAmb*.3,c,in0);gl_FragColor=vec4(fogit(c,vW),max(in0*.96,rim*.5));}` });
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
const flagMat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `varying vec3 vW;varying float s;uniform float uT,uWind;void main(){vec3 p=position;float k=p.x*(.12+.1*uWind);p.z+=sin(p.x*5.-uT*5.)*k;p.y+=sin(p.x*3.-uT*3.4)*k*.5;s=cos(p.x*5.-uT*5.)*.2;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 vW;varying float s;uniform vec3 uAmb;${G_NOISE}${G_SKY}${G_GLOW}void main(){vec3 b=vec3(.85,.16,.08);gl_FragColor=vec4(fogit(b*(uAmb*(1.+s)+glow(vW,vec3(0.,.3,1.))),vW),1.);}` });
[plantMat, waterMat, brookMat, puddleMat].forEach(Rich.keep);
