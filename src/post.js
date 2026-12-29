'use strict';
const NEAR = 1.5, FAR = 760;
const PU = { tS: uni(null), tD: uni(null), tH: uni(null), tB: uni(null), tF: uni(null), tL: uni(null), uRes: uni(new Vector2()), uPx: uni(new Vector2()), uFoc: uni(28), uAp: uni(.0150), uMx: uni(.0155), uC: uni(new Vector2(.5, .4)), uFade: uni(1), uTint: uni(new Color()), uT: U.uT, uExp: uni(1), uPxH: uni(1), uCam: uni(new Vector3()), uAsp: uni(1.7), tA: uni(null), tR: uni(null), uTan: uni(.3), uSunAt: uni(new Vector2()), uRay: uni(new Color()), uReach: uni(.5), uBig: uni(0), uWin: uni(new Vector2(1, 1)), uDeep: uni(new Color()), uShade: uni(new Vector3()), uFilm: uni(0), uBar: uni(0), uOld: uni(0), uGi: uni(0), tO: uni(null), tMo: uni(null), tK: uni(null), tV: uni(null), tM: uni(null), uSh: uni(new Matrix4()), uCw: uni(new Matrix4()), uVol: uni(0), uCut: uni(0), uSunC: U.uSunC, uSun: U.uSun, uMist: U.uMist, uGround: U.uGround, uRain: U.uRain, uGl: U.uGl, uGc: U.uGc, tN3: U.tN3, tVel: uni(null), tNear: uni(null), tGlow: uni(null), uPV: uni(new Matrix4()), uShut: uni(0), uTaps: uni(0), uHot: uni(Array.from({ length: 6 }, () => new Vector4())), uHotD: uni([0, 0, 0, 0, 0, 0]), uShim: uni(0), uBank: uni(0), uWind: U.uWind, uAmb: U.uAmb, uHor: U.uHor, uMid: U.uMid, uEmit: uni(0) };
const G_COC = `uniform float uFoc,uAp,uMx;float cocD(float d){float x=(d-uFoc)/d;x=sign(x)*max(abs(x)-.05,0.);return clamp(x*uAp,-uMx,uMx);}`;
const G_LOOK = `uniform sampler2D tF,tL,tR;uniform float uFade,uExp,uAsp,uFilm;uniform vec3 uTint,uDeep,uShade,uRay;uniform vec2 uWin;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 grade(vec3 c,vec3 b,vec2 uv){c=mix(c,b*.42,.07+.05*uFilm)+max(b*.42-.95,0.)*.2+uFilm*max(b*.42-.6,0.)*vec3(.17,.05,.01)+textureLod(tR,uv,0.).rgb*uRay;c*=uExp*(1.+uFilm*(.12-.45*max(uExp-1.06,0.)));
vec2 q=(uv-.5)*vec2(min(uAsp,1.8)*.62,1.);c*=1.-(.62+.14*uFilm)*smoothstep(.25,1.,length(q)*1.18);{float m=max(c.r,max(c.g,c.b));c=mix(c,vec3(m*.8),uFilm*.16*smoothstep(3.,12.,m))/(1.+uFilm*.22*max(m-.75,0.));}
c=aces(c*.82);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.2);c=mix(c,c*c*(3.-2.*c),.45+.18*uFilm);c+=uTint*.05*(1.-l)*(1.-l);c+=uFilm*((1.-l)*(1.-l)*(1.-l)*vec3(-.002,.003,.007)+l*(1.-l)*vec3(.034,.008,-.024));c=pow(max(c,0.),vec3(1./2.2));return mix(c,uTint*.55,uFade);}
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
  const G_AMB = `uniform sampler2D tA;uniform float uGi;vec3 amb(vec3 c,vec2 uv){vec4 a=texture2D(tA,uv);return c*a.a+uGi*a.rgb*(c/(max(c.r,max(c.g,c.b))+.12)*.75+.05);}\n`;
  const ao = (n, gi) => fs(`uniform vec2 uPx;uniform sampler2D tS;${G_VIEW}void main(){vec3 p=at(vUv);float d=-p.z;if(d>110.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
vec3 a=at(vUv+vec2(uPx.x,0.))-p,b=p-at(vUv-vec2(uPx.x,0.)),dx=abs(a.z)<abs(b.z)?a:b;a=at(vUv+vec2(0.,uPx.y))-p;b=p-at(vUv-vec2(0.,uPx.y));vec3 dy=abs(a.z)<abs(b.z)?a:b,n=cross(dx,dy);n/=max(length(n),1e-9);
float t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;vec3 b0=vec3(0.);
for(int i=0;i<${n};i++){float f=(float(i)+.5)/${n}.,g=t+float(i)*2.39996,R=i<${Math.round(n * .6)}?.55:${gi ? '3.' : '2.4'};vec2 u=vUv+vec2(cos(g)/uAsp,sin(g))*sqrt(f)*R/(d*uTan*2.);vec3 q=at(u)-p;float l=dot(q,q),k=max(0.,dot(q,n)-.012*sqrt(d)),e=max(0.,1.-l/(R*R*1.6));s+=k/(l/R+.06)*e;${gi ? 'b0+=clamp(textureLod(tS,u,0.).rgb,0.,2.5)*k*inversesqrt(l+.02)*e;' : ''}}
float z=smoothstep(110.,45.,d);gl_FragColor=vec4(b0*z/${n}.,mix(1.,max(0.,1.-s*${(.27 * 18 / n).toFixed(3)}),z));}`), mAo = ao(18, false), mAo2 = ao(32, true);
  const mAoBlur = fs(`uniform sampler2D tA;uniform vec2 uPx;${G_VIEW}void main(){float d=dist(vUv),w=1e-3;vec4 s=textureLod(tA,vUv,0.)*w;for(int i=0;i<16;i++){vec2 o=vec2(float(i-(i/4)*4)-1.5,float(i/4)-1.5)*uPx;float k=exp(-abs(dist(vUv+o)-d)*3./(1.+d*.06));s+=textureLod(tA,vUv+o,0.)*k;w+=k;}gl_FragColor=s/w;}`);
  const mKeep = fs(`uniform sampler2D tS;${G_VIEW}void main(){gl_FragColor=vec4(clamp(texture2D(tS,vUv).rgb,0.,12.),dist(vUv));}`);
  const mFog = fs(`#include <packing>
uniform highp sampler3D tN3;uniform sampler2D tM;uniform mat4 uSh,uCw;uniform float uVol,uMist,uGround,uRain,uBank,uT,uWind;uniform vec3 uSunC,uSun,uAmb,uHor,uMid;uniform vec4 uGl[${NG}];uniform vec3 uGc[${NG}];${G_VIEW}
void main(){vec3 o=uCw[3].xyz,d=(uCw*vec4(at(vUv),1.)).xyz-o;float L=length(d),T=min(L,120.)-1.5,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,k=0.,tr=1.;d/=L;float m=max(dot(d,uSun),0.);vec3 c=vec3(0.),sc=uSunC*(.10+.42*m*m+1.9*pow(m,9.)),ac=mix(uHor,uMid,.35)*.62+uAmb*.16;
for(int i=0;i<30;i++){if(float(i)>=uVol)break;float f=(float(i)+j)/uVol,t=1.5+T*f*(.3+.7*f),w=T*(.3+1.4*f)/uVol;vec3 q=o+d*t;float y=q.y-uGround,h=exp(-max(y,0.)*.09);vec4 e=uSh*vec4(q,1.);float l=e.x<0.||e.x>1.||e.y<0.||e.y>1.?1.:step(e.z-.0012,unpackRGBAToDepth(textureLod(tM,e.xy,0.)));
float n=textureLod(tN3,q*vec3(.019,.05,.019)+vec3(-uT*.0032*(1.+2.*uWind),0.,uT*.0012),0.).a*.62+textureLod(tN3,q*vec3(.07,.13,.07)+vec3(-uT*.009*(1.+2.*uWind),uT*.002,0.),0.).a*.38;
float b=uBank*(exp(-max(y-.2,0.)*.34)*smoothstep(-15.,-5.,y)*smoothstep(.40,.70,n)*2.1*smoothstep(12.,34.,t)+.10*exp(-max(y,0.)*.06)*(.5+n)*smoothstep(8.,30.,t)),a=1.-exp(-b*w);c+=tr*a*(sc*1.5*l+ac);tr*=1.-a;w*=h*(.72+.56*n)*tr*step(t,72.);s+=l*w;k+=w;}
c+=uSunC*(.13+.40*m*m+1.8*pow(m,9.))*(s-.68*k)*(.0095+.010*uMist);
for(int i=0;i<${NG};i++){vec3 a=uGl[i].xyz-o;float b=dot(a,d),A=1.+1.5*max(dot(a,a)-b*b,0.),q=sqrt(1.5/A);c+=uGc[i]*1.15*uGl[i].w/(1.+1.3*uGl[i].w)*max(0.,atan((L-b)*q)+atan(b*q))/(A*q)*(.016+.030*uMist+.014*uRain+.35*uBank);}
gl_FragColor=vec4(c,tr);}`);
  const mMelt = fs(`uniform sampler2D tV;uniform vec2 uPx;${G_VIEW}void main(){vec2 g=vUv/uPx-.5,b=floor(g),f=g-b;float d=dist(vUv),w=2e-3;vec4 s=textureLod(tV,vUv,0.)*w;for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2),float(i/2)),u=(b+o+.5)*uPx,q=mix(1.-f,f,o);float k=(q.x*q.y+.02)*exp(-abs(dist(u)-d)*4./(1.+d*.07));s+=textureLod(tV,u,0.)*k;w+=k;}gl_FragColor=s/w;}`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, transparent: true });
  const mVelo = fs(`uniform sampler2D tMo;uniform mat4 uCw,uPV;uniform vec2 uPx;uniform float uShut;${G_VIEW}void main(){vec3 p=at(vUv);float d=-p.z;vec4 q=uPV*(uCw*vec4(p,1.));vec2 v=vUv-(q.xy/q.w*.5+.5);float b=9.;for(int i=0;i<9;i++){vec2 o=vec2(float(i-(i/3)*3)-1.,float(i/3)-1.);vec4 m=textureLod(tMo,vUv+o*uPx,0.);float e=abs(m.w-d)+.05*dot(o,o);if(m.z>.5&&e<b&&e<.6){b=e;v=m.xy;}}
v*=uShut;float l=length(v*vec2(uAsp,1.));v*=min(1.,.020/max(l,1e-5));gl_FragColor=vec4(v,d,1.);}`);
  const mTile = fs(`uniform sampler2D tVel;uniform vec2 uPx;uniform float uAsp;void main(){vec2 b=vec2(0.);float m=-1.;for(int i=0;i<64;i++){vec2 v=textureLod(tVel,vUv+(vec2(float(i-(i/8)*8),float(i/8))-3.5)*uPx,0.).xy;float l=dot(v*vec2(uAsp,1.),v*vec2(uAsp,1.));if(l>m){m=l;b=v;}}gl_FragColor=vec4(b,0.,1.);}`);
  const mNear = fs(`uniform sampler2D tVel;uniform vec2 uPx;uniform float uAsp;void main(){vec2 b=vec2(0.);float m=-1.;for(int i=0;i<9;i++){vec2 o=vec2(float(i-(i/3)*3)-1.,float(i/3)-1.),v=textureLod(tVel,vUv+o*uPx,0.).xy;float l=dot(v*vec2(uAsp,1.),v*vec2(uAsp,1.));if(l>m){m=l;b=v;}}gl_FragColor=vec4(b,0.,1.);}`);
  const mLens = fs(`uniform sampler2D tF,tVel,tNear;uniform highp sampler3D tN3;uniform vec4 uHot[6];uniform float uHotD[6];uniform float uShim,uT,uTaps,uGround;uniform vec2 uRes;uniform mat4 uCw;${G_VIEW}
vec2 haze(vec2 uv){vec2 o=vec2(0.);float d=dist(uv);for(int i=0;i<6;i++){vec4 h=uHot[i];if(h.w<=0.)continue;vec2 q=(uv-h.xy)*vec2(uAsp,1.)/h.z;if(abs(q.x)>2.2||q.y<-.5||q.y>4.)continue;float m=exp(-q.x*q.x*1.6/(1.+.35*max(q.y,0.)))*smoothstep(-.35,.45,q.y)*smoothstep(4.,1.2,q.y)*smoothstep(uHotD[i]-.25,uHotD[i]+.5,d);if(m<.004)continue;
vec2 g=textureLod(tN3,vec3(q*vec2(.21,.13)-vec2(0.,uT*.19),uT*.05+float(i)*.31),0.).xy+textureLod(tN3,vec3(q*vec2(.5,.3)-vec2(0.,uT*.37),uT*.09+float(i)*.17),0.).xy*.6-.8;o+=g*m*h.w*h.z*.11;}
if(uShim>.001&&d>16.){vec3 p=(uCw*vec4(at(uv),1.)).xyz;float m=smoothstep(16.,70.,d)*smoothstep(700.,300.,d)*exp(-max(p.y-uGround-.5,0.)*.22)*uShim;if(m>.004){vec2 s=uv*vec2(uAsp,1.);o+=(textureLod(tN3,vec3(s.x*1.7,s.y*7.-uT*.10,uT*.045),0.).xy-.5)*vec2(.0036,.0052)*m;}}return o/vec2(uAsp,1.);}
void main(){vec2 u=vUv+haze(vUv);vec3 c=textureLod(tF,u,0.).rgb;gl_FragColor=vec4(c,1.);if(uTaps<1.)return;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec2 vn=textureLod(tNear,u+(vec2(j,fract(j*7.31))-.5)*8./uRes,0.).xy;float R=length(vn*uRes);if(R<.75)return;
vec4 a=textureLod(tVel,u,0.);float l0=max(length(a.xy*uRes),.5),w=1./l0;vec3 s=c*w;for(int i=0;i<16;i++){if(float(i)>=uTaps)break;float t=mix(-1.,1.,(float(i)+j)/uTaps),r=abs(t)*R;vec2 y=u+vn*t;vec4 b=textureLod(tVel,y,0.);float l=max(length(b.xy*uRes),.5),f=clamp(1.-(b.z-a.z)*.9/(1.+a.z*.03),0.,1.),g=clamp(1.-(a.z-b.z)*.9/(1.+a.z*.03),0.,1.);
float k=f*clamp(1.-r/l,0.,1.)+g*clamp(1.-r/l0,0.,1.)+2.*(1.-smoothstep(.95*l,1.05*l,r))*(1.-smoothstep(.95*l0,1.05*l0,r));k*=6./(uTaps*max(1.,.5*l));s+=textureLod(tF,y,0.).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`);
  const mGlow = fs(`uniform sampler2D tL;uniform float uCut;void main(){vec3 c=textureLod(tL,vUv,0.).rgb;float m=max(c.r,max(c.g,c.b)),k=max(m-uCut,0.);k*=k/(k+.15);k/=1.+.45*k;gl_FragColor=vec4(c/(m+.001)*k,1.);}`);
  const mStreak = fs(`uniform sampler2D tL;uniform vec2 uPx;uniform float uCut;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)*.032);s+=max(textureLod(tL,vUv+vec2(float(i)*uPx.x,0.),0.).rgb-uCut,0.)*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`);
  const mCopy = fs(`uniform sampler2D tF;void main(){gl_FragColor=textureLod(tF,vUv,0.);}`), mFade = fs(`uniform sampler2D tO;uniform float uOld;void main(){gl_FragColor=vec4(textureLod(tO,vUv,0.).rgb,uOld);}`, { transparent: true });
  const mSky = fs(`uniform sampler2D tS,tD;uniform vec2 uSunAt;uniform float uAsp;void main(){vec3 c=clamp(texture2D(tS,vUv).rgb,0.,3.);float k=step(.99995,texture2D(tD,vUv).x),r=length((vUv-uSunAt)*vec2(uAsp,1.));gl_FragColor=vec4(c*c*k*exp(-r*1.1),1.);}`);
  const mRay = fs(`uniform sampler2D tR;uniform vec2 uSunAt;uniform float uReach;void main(){vec3 s=vec3(0.);vec2 v=(uSunAt-vUv)*uReach/12.;for(int i=0;i<12;i++)s+=textureLod(tR,vUv+v*float(i),0.).rgb;gl_FragColor=vec4(s/12.,1.);}`);
  const mHalf = fs(`${G_AMB}uniform sampler2D tS,tD;uniform vec2 uC,uPx;uniform float uAsp;${G_COC}
void main(){float z=texture2D(tD,vUv).x;float d=${(NEAR * FAR).toFixed(1)}/(${FAR.toFixed(1)}-${(FAR - NEAR).toFixed(1)}*z);float c=cocD(d);
vec2 q=(vUv-uC)*vec2(min(uAsp,1.9)/1.6,.92);float e=smoothstep(.30,.72,length(q))*uMx*.85;c=c<0.?-max(-c,e):max(c,e);
vec3 s=(max(texture2D(tS,vUv+uPx*.5).rgb,0.)+max(texture2D(tS,vUv-uPx*.5).rgb,0.)+max(texture2D(tS,vUv+uPx*vec2(.5,-.5)).rgb,0.)+max(texture2D(tS,vUv+uPx*vec2(-.5,.5)).rgb,0.))*.25;gl_FragColor=vec4(min(amb(s,vUv),vec3(24.)),c);}`);
  const mBokeh = fs(`#define TAPS 40
uniform sampler2D tH;uniform float uAsp,uMx,uFilm;void main(){vec4 c=texture2D(tH,vUv);float r0=abs(c.a);vec3 s=c.rgb;float w=1.;
for(int i=1;i<=TAPS;i++){float f=sqrt(float(i)/float(TAPS)),a=float(i)*2.39996;vec2 o=vec2(cos(a)*(1.-.30*uFilm)/uAsp,sin(a)*(1.+.10*uFilm))*f*uMx;vec4 q=textureLod(tH,vUv+o,0.);float r=abs(q.a);if(q.a>c.a)r=min(r,r0*1.6);
float m=smoothstep(f*uMx-.0016,f*uMx+.0004,r);s+=mix(s/w,q.rgb,m);w+=1.;}gl_FragColor=vec4(s/w,r0);}`);
  const mMix = fs(`${G_AMB}uniform sampler2D tS,tH,tB;void main(){vec4 b=texture2D(tB,vUv);float k=smoothstep(.0006,.0026,max(b.a,abs(texture2D(tH,vUv).a)));gl_FragColor=vec4(mix(amb(max(texture2D(tS,vUv).rgb,0.),vUv),b.rgb,k),1.);}`);
  const mDown = fs(`uniform sampler2D tL;uniform vec2 uPx;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=min(texture2D(tL,vUv+o*uPx).rgb,vec3(18.));}gl_FragColor=vec4(s*.25,1.);}`);
  const mUp = fs(`uniform sampler2D tL;uniform vec2 uPx;void main(){vec3 s=texture2D(tL,vUv).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=texture2D(tL,vUv+o*uPx*1.2).rgb*2.;}gl_FragColor=vec4(s/12.*.62,1.);}`, { blending: THREE.AdditiveBlending, transparent: true });
  const mOut = fs(`uniform float uT,uBig,uBar;uniform vec2 uRes;uniform sampler2D tK,tGlow;uniform float uEmit;${G_LOOK}
float gr(vec2 p,float s){vec3 q=fract(vec3(p.xyx)*.1031+s);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tc(vec2 u){vec3 c=textureLod(tF,u,0.).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}
vec3 big(vec2 uv){vec2 p=uv*uRes,i=floor(p-.5)+.5,f=p-i,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(1.5*f-2.5),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(.5*f-.5),w=w1+w2,a=(i-1.)/uRes,b=(i+w2/w)/uRes,d=(i+2.)/uRes;
vec4 k=vec4(w.x*w0.y,w0.x*w.y,w3.x*w.y,w.x*w3.y);float m=w.x*w.y;
vec3 c=tc(vec2(b.x,a.y))*k.x+tc(vec2(a.x,b.y))*k.y+tc(vec2(d.x,b.y))*k.z+tc(vec2(b.x,d.y))*k.w+tc(b)*m;c=clamp(c/(m+k.x+k.y+k.z+k.w),0.,.98);return c/(1.-max(c.r,max(c.g,c.b)));}
void main(){vec3 c=grade((uBig>.5?big(vUv):textureLod(tF,vUv,0.).rgb)+textureLod(tK,vUv,0.).rgb*vec3(.62,.66,.90)*uFilm*.34+textureLod(tGlow,vUv,0.).rgb*uEmit,textureLod(tL,vUv,0.).rgb,vUv);
float n=(gr(gl_FragCoord.xy,fract(uT*.71)*9.)+gr(gl_FragCoord.xy+37.,fract(uT*.53)*7.))*.5-.5;c+=n*(.030+.014*uFilm)*(1.-uFade)*(1.-.5*dot(c,vec3(.33)));
c=mix(c,uDeep,shade(vUv))+n*.004;float bw=fwidth(vUv.y);c*=smoothstep(uBar-bw,uBar+bw,min(vUv.y,1.-vUv.y)+bw*step(uBar,0.)*2.);gl_FragColor=vec4(c,1.);}`);
  const blurs = new Map([[40, mBokeh]]), bokeh = n => { let m = blurs.get(n); if (!m) { m = fs(''); m.fragmentShader = mBokeh.fragmentShader.replace('TAPS 40', 'TAPS ' + n); blurs.set(n, m); } return m; };
  let rt = {}; const one = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); one.needsUpdate = true; const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true; let kept = false, shown = false, clock = 0;
  const pass = (m, to) => { fsq.material = m; R3.setRenderTarget(to); R3.render(fsScene, fsCam); };
  function resize(w, h, res, cam, out = res) {
    W = Math.max(2, Math.round(w * res)); H = Math.max(2, Math.round(h * res)); const w2 = Math.max(2, Math.round(w * out)), h2 = Math.max(2, Math.round(h * out));
    R3.setSize(w2, h2, false); Object.values(rt).flat().forEach(t => t.dispose()); PU.uBig.value = w2 > W || h2 > H ? 1 : 0; kept = shown = false; PU.uOld.value = 0; PU.uWin.value.set(w, h);
    const mk = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    rt = { s: mk(W, H, { depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }), h: mk(W / 2, H / 2), b: mk(W / 2, H / 2), f: mk(W, H), l: [4, 8, 16, 32, 64].map(k => mk(W / k, H / k)), a: Q.ao ? [0, 1].map(() => mk(W / 2, H / 2)) : [], r: Q.rays ? [0, 1].map(() => mk(W / 4, H / 4)) : [], m: Q.mir ? [mk(W / 2, H / 2)] : [], v: Q.vol ? [0, 1].map(() => mk(W / 2, H / 2)) : [], k: Q.film ? [0, 1].map(() => mk(W / 8, H / 8)) : [], o: Q.film ? [mk(W, H)] : [], g: Q.lens ? [mk(W, H)] : [], w: Q.blur ? [mk(W / 2, H / 2, { depthBuffer: true }), mk(W / 2, H / 2), mk(W / 16, H / 16), mk(W / 16, H / 16)] : [], e: Q.emit ? [8, 16, 32, 64, 128].map(k => mk(W / k, H / k)) : [] }; last = false;
    PU.uAsp.value = W / H; PU.uRes.value.set(W, H); lens(cam);
  }
  const lens = cam => { PU.uTan.value = Math.tan(cam.fov * Math.PI / 360); PU.uPxH.value = H / 2 / PU.uTan.value; };
  const mMove = new THREE.ShaderMaterial({ uniforms: { uPM: uni(new Matrix4()), uPV: PU.uPV, tOld: uni(null), tD: PU.tD, uRes: uni(new Vector2()) }, side: THREE.DoubleSide,
    vertexShader: `#include <common>
#include <skinning_pars_vertex>
uniform mat4 uPM,uPV;varying vec4 a,b;
#ifdef USE_SKINNING
uniform highp sampler2D tOld;mat4 old(float i){int s=textureSize(tOld,0).x,j=int(i)*4,x=j%s,y=j/s;return mat4(texelFetch(tOld,ivec2(x,y),0),texelFetch(tOld,ivec2(x+1,y),0),texelFetch(tOld,ivec2(x+2,y),0),texelFetch(tOld,ivec2(x+3,y),0));}
#endif
void main(){vec3 transformed=position;vec4 p,q=vec4(position,1.);
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinning_vertex>
vec4 v=bindMatrix*vec4(position,1.);q=bindMatrixInverse*(old(skinIndex.x)*v*skinWeight.x+old(skinIndex.y)*v*skinWeight.y+old(skinIndex.z)*v*skinWeight.z+old(skinIndex.w)*v*skinWeight.w);q.w=1.;
#endif
p=vec4(transformed,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;q=instanceMatrix*q;
#endif
a=projectionMatrix*modelViewMatrix*p;b=uPV*uPM*q;gl_Position=a;}`,
    fragmentShader: `varying vec4 a,b;uniform vec2 uRes;${G_VIEW}void main(){float d=a.w;if(d>dist(gl_FragCoord.xy/uRes)+.3)discard;gl_FragColor=vec4((a.xy/a.w-b.xy/b.w)*.5,1.,d);}` });
  const LAYER = 5, seen = new Map(), bones = new Map(); let last = false, turnNo = 0; const tied = new WeakMap();
  function ready(o, n) {
    if (!o.isMesh || !o.visible) return; const m = o.material; if (!m || m.transparent || m.depthWrite === false) return; o.layers.enable(LAYER); let r = seen.get(o);
    if (!r) { r = tied.get(o); if (r) seen.set(o, r); } if (!r) { seen.set(o, r = { m: new Matrix4(), n: -9 }); tied.set(o, r); const f = o.onBeforeRender; o.onBeforeRender = (a, b, c, d, m, e) => { f.call(o, a, b, c, d, m, e); if (m !== mMove) return; const u = mMove.uniforms, s = o.skeleton && bones.get(o.skeleton); u.uPM.value.copy(r.n === turnNo - 1 ? r.m : o.matrixWorld); if (o.isSkinnedMesh) u.tOld.value = s && s.n === turnNo - 1 ? s.t : o.skeleton.boneTexture; mMove.uniformsNeedUpdate = true; }; }
    r.live = n;
  }
  function velocity(scene, cam) {
    const [m, v, t, k] = rt.w, list = api.movers(), fresh = !last; turnNo++; const dt = api.span; PU.uShut.value = fresh || !dt ? 0 : Math.min(2.2, api.shutter / dt) * .5; const PV = _m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); if (fresh) PU.uPV.value.copy(PV);
    const walk = o => { if (!o.visible) return; ready(o, turnNo); for (const c of o.children) walk(c); }; list.forEach(walk); mMove.uniforms.uRes.value.set(m.width, m.height);
    const auto = R3.shadowMap.autoUpdate, back = scene.background, old = scene.overrideMaterial; R3.shadowMap.autoUpdate = false; R3.setClearColor(0, 0); cam.layers.set(LAYER); scene.overrideMaterial = mMove; R3.setRenderTarget(m); R3.render(scene, cam); scene.overrideMaterial = old; cam.layers.set(0); R3.setClearColor(0, 1); R3.shadowMap.autoUpdate = auto; scene.background = back;
    PU.tMo.value = m.texture; PU.uCw.value.copy(cam.matrixWorld); PU.uPx.value.set(1 / m.width, 1 / m.height); pass(mVelo, v); PU.tVel.value = v.texture; pass(mTile, t); PU.tVel.value = t.texture; PU.uPx.value.set(1 / t.width, 1 / t.height); pass(mNear, k); PU.tVel.value = v.texture; PU.tNear.value = k.texture;
    for (const [o, r] of seen) { if (r.live !== turnNo) { if (turnNo - r.live > 600) seen.delete(o); continue; } r.m.copy(o.matrixWorld); r.n = turnNo; const s = o.skeleton; if (!s) continue; let b = bones.get(s); if (!b) { const w = s.boneTexture; if (!w) continue; const a = new Float32Array(w.image.data.length); bones.set(s, b = { t: new THREE.DataTexture(a, w.image.width, w.image.height, THREE.RGBAFormat, THREE.FloatType), n: -9 }); } if (b.n === turnNo) continue; b.t.image.data.set(s.boneTexture.image.data); b.t.needsUpdate = true; b.n = turnNo; }
    if (turnNo % 900 === 0) { const live = new Set([...seen.keys()].map(o => o.skeleton)); for (const [s, b] of bones) if (!live.has(s)) { b.t.dispose(); bones.delete(s); } }
    PU.uPV.value.copy(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); last = true;
  }
  const hot = new Vector3();
  function heat(cam) {
    const H = PU.uHot.value, D = PU.uHotD.value; let n = 0; for (const [x, y, z, r, k] of api.heat) { if (n > 5 || k <= .01) continue; hot.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const d = -hot.z; if (d < 1) continue; hot.applyMatrix4(cam.projectionMatrix); if (Math.abs(hot.x) > 1.4 || Math.abs(hot.y) > 1.8) continue; H[n].set(hot.x * .5 + .5, hot.y * .5 + .5, r / (d * PU.uTan.value * 2), k * sm(60, 25, d)); D[n++] = d; } for (let i = n; i < 6; i++) H[i].w = 0; return n;
  }
  const away = new Vector3();
  function rays(cam) {
    PU.tR.value = one; PU.uRay.value.setScalar(0); if (!rt.r.length) return; away.copy(cam.position).addScaledVector(U.uSun.value, 400).applyMatrix4(cam.matrixWorldInverse); if (away.z > -20) return;
    away.applyMatrix4(cam.projectionMatrix); const k = 1 - sm(1.1, 2.3, Math.max(Math.abs(away.x), Math.abs(away.y))); if (k <= 0) return; PU.uSunAt.value.set(away.x * .5 + .5, away.y * .5 + .5);
    pass(mSky, rt.r[0]); PU.tR.value = rt.r[0].texture; PU.uReach.value = .62; pass(mRay, rt.r[1]); PU.tR.value = rt.r[1].texture; PU.uReach.value = .11; pass(mRay, rt.r[0]); PU.tR.value = rt.r[0].texture; const c = PU.uRay.value.copy(U.uSunC.value), m = Math.max(c.r, c.g, c.b, .001); c.multiplyScalar(1 / m).lerp(_c.setScalar(1), .35).multiplyScalar(k * Math.min(1, m) * (.34 + .4 * U.uMist.value));
  }
  function draw(scene, fx, cam, sun) {
    const dt = Math.min(Math.abs(U.uT.value - clock), .2); clock = U.uT.value; PU.uOld.value = Math.max(0, PU.uOld.value - dt / 1.5); if (api.cut) { api.cut = last = false; if (rt.o.length && shown) { PU.tF.value = rt.f.texture; pass(mCopy, rt.o[0]); PU.tO.value = rt.o[0].texture; PU.uOld.value = 1; } }
    U.uMir.value = sun && kept && rt.m.length ? Q.mir : 0; U.uPen.value = sun ? Q.pen : 0; PU.uGi.value = Q.gi && rt.a.length ? 1 : 0;
    PU.tS.value = rt.s.texture; PU.tD.value = rt.s.depthTexture; PU.tH.value = rt.h.texture; PU.tB.value = rt.b.texture; PU.tF.value = rt.f.texture;
    R3.setRenderTarget(rt.s); R3.render(scene, cam);
    PU.tA.value = one; if (rt.a.length) { PU.uPx.value.set(2 / W, 2 / H); pass(Q.gi ? mAo2 : mAo, rt.a[0]); PU.tA.value = rt.a[0].texture; pass(mAoBlur, rt.a[1]); PU.tA.value = rt.a[1].texture; }
    if (sun) { Water.mirror(scene, cam, api.level, api.span, W, H); if (rt.w.length && api.shutter) velocity(scene, cam); else last = false; }
    if (sun && rt.m.length) { pass(mKeep, rt.m[0]); U.tMir.value = rt.m[0].texture; U.uMirS.value.set(rt.m[0].width, rt.m[0].height); U.uMirM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); kept = true; }
    PU.uPx.value.set(1 / W, 1 / H); pass(mHalf, rt.h); pass(bokeh(Q.taps), rt.b); pass(mMix, rt.f);
    if (sun && rt.v.length && sun.shadow.map) { const keep = PU.tA.value; PU.tM.value = sun.shadow.map.texture; PU.uSh.value.copy(sun.shadow.matrix); PU.uCw.value.copy(cam.matrixWorld); PU.uVol.value = Q.vol; PU.uBank.value = Q.fog ? api.bank : 0; pass(mFog, rt.v[0]); PU.tA.value = rt.v[0].texture; PU.uPx.value.set(2 / W, 2 / H); pass(mAoBlur, rt.v[1]); PU.tA.value = keep; PU.tV.value = rt.v[1].texture; R3.autoClear = false; pass(mMelt, rt.f); R3.autoClear = true; }
    R3.autoClear = false; R3.setRenderTarget(rt.f); R3.render(fx, cam); if (PU.uOld.value > 0) pass(mFade, rt.f); R3.autoClear = true;
    let src = rt.f; if (rt.g.length) { const n = heat(cam), blur = sun && rt.w.length && last; PU.uShim.value = sun ? api.shim : 0; PU.uTaps.value = blur ? Q.blur : 0; if (n || blur || PU.uShim.value > .001) { PU.tF.value = rt.f.texture; PU.uCw.value.copy(cam.matrixWorld); pass(mLens, rt.g[0]); src = rt.g[0]; } }
    const full = src; for (const t of rt.l) { PU.tL.value = src.texture; PU.uPx.value.set(1 / src.width, 1 / src.height); pass(mDown, t); src = t; }
    PU.tGlow.value = none; PU.uEmit.value = 0; if (rt.e.length) { const e = rt.e, k = U.uNight.value; PU.uCut.value = sun ? mix(3.2, .78, k) : 1.2; PU.tL.value = rt.l[0].texture; pass(mGlow, e[0]); let q = e[0]; for (let i = 1; i < e.length; i++) { PU.tL.value = q.texture; PU.uPx.value.set(1 / q.width, 1 / q.height); pass(mDown, e[i]); q = e[i]; } R3.autoClear = false; for (let i = e.length - 2; i >= 0; i--) { PU.tL.value = e[i + 1].texture; PU.uPx.value.set(1 / e[i + 1].width, 1 / e[i + 1].height); pass(mUp, e[i]); } R3.autoClear = true; PU.tGlow.value = e[0].texture; PU.uEmit.value = mix(.26, 1.5, k); }
    R3.autoClear = false; for (let i = rt.l.length - 2; i >= 0; i--) { const s = rt.l[i + 1]; PU.tL.value = s.texture; PU.uPx.value.set(1 / s.width, 1 / s.height); pass(mUp, rt.l[i]); } R3.autoClear = true;
    PU.tK.value = none; if (rt.k.length) { const [a, b] = rt.k; PU.tL.value = rt.l[1].texture; PU.uCut.value = 2.6; PU.uPx.value.set(1 / a.width, 0); pass(mStreak, a); PU.uCut.value = 0; PU.tL.value = a.texture; PU.uPx.value.set(4.5 / a.width, 0); pass(mStreak, b); PU.tK.value = b.texture; }
    PU.tL.value = rt.l[0].texture; rays(cam); PU.tF.value = full.texture; pass(mOut, null); shown = true;
  }
  const lone = o => ({ traverse(f) { f(o); }, traverseVisible() { } });
  function brew(list, next, gentle, tell = () => { }) {
    const quick = R3.extensions.has('KHR_parallel_shader_compile'), open = new Set(), total = list.length || 1; let i = 0;
    const one = ([o, c, s, out]) => { const m = o.material, was = Rich.on, old = R3.getRenderTarget(), turn = next !== null && next !== was && Rich.all.has(m); R3.setRenderTarget(out ? null : rt.s); if (turn) Rich.flip(m, next); R3.compile(lone(o), c, s); const p = R3.properties.get(m).currentProgram; if (turn) Rich.flip(m, was); if (p) quick ? open.add(p) : p.getUniforms(); R3.setRenderTarget(old); };
    return new Promise((done, fail) => {
      const poll = () => { open.forEach(p => { if (p.isReady()) open.delete(p); }); tell(1 - open.size / total); open.size ? setTimeout(poll, 10) : done(); };
      const run = () => { try { const t = performance.now(); while (i < list.length && performance.now() - t < (gentle ? 6 : 30)) one(list[i++]); if (!quick) tell(i / total); i < list.length ? setTimeout(run, gentle ? 14 : 0) : poll(); } catch (e) { fail(e); } }; run();
    });
  }
  function gather(list, had, root, c, s, all = true) { root.traverse(o => { const m = o.material, g = o.geometry; if (!m || !all && !Rich.all.has(m)) return; const k = `${m.uuid}${o.isSkinnedMesh ? 1 : 0}${o.isInstancedMesh ? 1 : 0}${o.instanceColor ? 1 : 0}${g && g.attributes.color ? g.attributes.color.itemSize : 0}`; if (had.has(k)) return; had.add(k); list.push([o, c, s]); }); }
  function warm(scene, fx, cam, { tell, film = Q.film, next = null, gentle = false, taps = [Q.taps], also = [] } = {}) {
    const list = [], had = new Set(), passes = new THREE.Scene(), all = next === null, ms = [...(film ? [mAo, mAo2] : [Q.gi ? mAo2 : mAo]), mAoBlur, mSky, mRay, mHalf, ...taps.map(bokeh), mMix, mDown, mUp, ...(film ? [mKeep, mFog, mMelt, mStreak, mCopy, mFade, mVelo, mTile, mNear, mLens, mGlow] : [])];
    gather(list, had, scene, cam, scene, all); gather(list, had, fx, cam, fx, all); for (const [root, s] of also) gather(list, had, root, cam, s, all); ms.forEach(m => list.push([new THREE.Mesh(fsq.geometry, m), fsCam, passes])); list.push([new THREE.Mesh(fsq.geometry, mOut), fsCam, passes, true]);
    if (film) { const seen = new Set(); [...api.movers(), ...also.map(a => a[0])].forEach(g => g.traverse(o => { if (!o.isMesh || o.material.transparent) return; const k = `${!!o.isSkinnedMesh}${!!o.isInstancedMesh}${!!o.instanceColor}`; if (seen.has(k)) return; seen.add(k); const c = o.clone(false); c.material = mMove; list.push([c, cam, scene]); })); }
    return brew(list, next, gentle, tell);
  }
  function ahead(root, cam, s) { const list = []; gather(list, new Set(), root, cam, s); return brew(list, null, true); }
  const api = { LAYER, cut: false, fresh() { last = false; }, level: null, span: 0, bank: 0, shim: 0, shutter: 1 / 60, heat: [], movers: () => [], init(r) { R3 = r; }, resize, lens, draw, warm, ahead }; return api;
})();
