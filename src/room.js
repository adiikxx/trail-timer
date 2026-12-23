'use strict';
const Room = (() => {
  const MAN = [.5, -1.25], YAW = 1.72, FIRE = [2.36, -2.36], DOG = [1.98, -.72], POT = [-.44, .42], CUP = [-.3, .42], TABLE = [-.39, .47], sy = Math.sin(YAW), cy = Math.cos(YAW);
  const spot = ([x, z]) => [MAN[0] + x * cy + z * sy, MAN[1] - x * sy + z * cy], ease = (k, dt) => 1 - Math.exp(-k * dt), TOP = .515;
  let scene, fx, key, hemi, man = null, look = '', built = false, t = 0, since = 0, act = null, brown = 0, cold = null, warmT = 0, steamT = 0, sparkT = 0, season = null, holder, E;
  const win = new Color(), parts = {}, flame = { ...U, uF: uni(1) }, eye = new Vector3(), aim = new Vector3(), sky = { uW: uni(new Vector4()), uTint: uni(new Color()) }, GL = Array.from({ length: NG }, () => new Vector4(0, -99, 0, 0)), GC = ['#ffbd8e', '#ffa468', '#ffd2a4', '#ffc997', '#ffc997', '#ffffff', '#ffcba4', '#ffd0ac', '#000000', '#000000', '#000000', '#000000'].map(c => new Color(c)), keep = {};
  const S = { v: 0, pose: 'sit', ground: () => 0, look: null, wave: false, wind: .04, hold: '', snap: true };
  const GRAIN = { key: 'grain', fc: 'float gx=abs(gN.x),gq=gx>.75?1.:0.;vec3 gp=gq>.5?vW.zyx:vW;float gr=vn(gp*vec3(1.6,46.,46.))*.6+vn(gp*vec3(5.,120.,120.))*.4,kn=smoothstep(.79,.86,vn(gp*vec3(2.1,7.,7.)+3.));diffuseColor.rgb*=.66+.5*gr-.22*kn;' };
  const STONE = { key: 'stone', fc: 'float s1=vn(vW*9.),s2=vn(vW*34.),s3=vn(vW*110.);diffuseColor.rgb*=.62+.34*s1+.26*s2+.16*s3;' };
  const WOOL = { key: 'wool', fc: 'float w1=vn(vW*vec3(150.,150.,150.)),w2=vn(vW*28.);diffuseColor.rgb*=.72+.3*w1+.18*w2;', fe: '{vec3 v=normalize(cameraPosition-vW);float r=1.-clamp(dot(gN,v),0.,1.);gl_FragColor.rgb+=diffuseColor.rgb*glow(vW,-v*.2+gN)*r*r*.55;}' };

  function windowPane(w, h) {
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { ...U, ...sky, uAmb: uni(win) }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vUv;uniform float uT,uNight,uAurora,uIce;uniform vec4 uStar,uW;uniform vec3 uHor,uMid,uZen,uAmb,uTint;${G_NOISE}
float rg(float x,float s){float a=0.,k=.5;for(int i=0;i<4;i++){a+=k*(1.-abs(vn(vec3(x,s,2.))*2.-1.));x=x*2.1+3.;k*=.5;}return a;}
void main(){vec2 p=vUv*vec2(1.35,1.);vec3 c=mix(uHor,uMid,smoothstep(.22,.5,p.y));c=mix(c,uZen,smoothstep(.42,1.15,p.y));
vec2 q=floor(p*46.),f=fract(p*46.)-.5;float h=h31(vec3(q,1.));c+=vec3(.9,.95,1.)*step(.94,h)*smoothstep(.16,.0,length(f+vec2(h31(vec3(q,2.)),h31(vec3(q,3.)))*.6-.3))*uNight*(.6+.4*sin(uT*2.+h*90.))*smoothstep(.35,.7,p.y);
float m=length(p-vec2(1.02,.79));c+=vec3(1.,.95,.8)*uNight*(smoothstep(.052,.046,m)*1.2+exp(-m*9.)*.18);
if(uAurora>.01){float s=0.;for(int i=0;i<3;i++){float fi=float(i),y=.5+.09*fi+.07*sin(p.x*4.+uT*.12+fi*2.)+.03*sin(p.x*11.-uT*.2);float e=p.y-y;s+=(e>0.?exp(-e*6.5):exp(e*42.))*(.5+.5*vn(vec3(p.x*26.+uT*.3,fi,uT*.14)));}c+=mix(vec3(.10,.95,.60),vec3(.5,.35,.95),smoothstep(.5,1.,p.y))*s*.42*uAurora;}
{vec2 a=vec2(.2+uStar.x*.75,.93-uStar.x*.3),d=normalize(vec2(.75,-.3)),r=p-a;float l=dot(r,-d),k=abs(dot(r,vec2(d.y,-d.x)));c+=vec3(1.6,1.8,2.)*uStar.y*step(0.,l)*exp(-l*8.)*smoothstep(.007,.0,k);}
float r1=.20+.34*rg(p.x*1.5+4.,1.),r2=.14+.2*rg(p.x*2.3+9.,5.);vec3 rock=mix(uAmb*.42,uHor,.42);float sn=smoothstep(.0,.07,p.y-r1+.13+.05*vn(vec3(p*30.,1.)));
if(p.y<r1)c=mix(rock,mix(vec3(.86,.93,1.),uHor,.3)*uAmb*1.25,max(sn,uIce*.7));if(p.y<r2)c=mix(uAmb*.32,uHor,.2)*mix(vec3(.8,1.,.9),vec3(1.7,1.8,1.9),uIce);
for(int i=0;i<2;i++){float fi=float(i),sc=mix(9.,5.,fi),x=p.x*sc+fi*3.7,n=floor(x),u=fract(x)-.5,hh=.13+.17*h31(vec3(n,fi,7.))+fi*.1,y=(p.y-.02)/hh,tw=max(0.,1.-y);float w=.42*tw*(.55+.45*fract(y*6.));if(y<1.&&abs(u)<w)c=mix(uAmb*(.20-.09*fi)*uTint*2.4,uHor,.12-.09*fi)*(1.+uIce*1.6*step(.72,fract(y*6.)));}
float gnd=.08+.03*sin(p.x*5.);if(p.y<gnd)c=mix(uAmb*.5,uHor,.1)*mix(vec3(.55,.62,.4),vec3(1.4,1.5,1.6),uIce);
if(uW.x>.02)for(int i=0;i<3;i++){float fi=float(i),k=7.+fi*5.;vec2 g=p*k+vec2(uT*(.16+.1*fi)+sin(uT*.4+fi)*.3,uT*(.85+.25*fi)),n=floor(g),o=vec2(h31(vec3(n,fi)),h31(vec3(n,fi+9.)))*.6-.3;c=mix(c,uAmb*1.3+.12,smoothstep(.16,.03,length(fract(g)-.5-o))*step(h31(vec3(n,fi+4.)),uW.x*.62)*(1.-.2*fi));}
if(uW.y>.02){vec2 g=p*vec2(16.,1.8)+vec2(p.y*2.,uT*3.4);float n=h31(vec3(floor(g),3.));c+=uAmb*.35*step(n,uW.y*.3)*smoothstep(.5,.1,abs(fract(g.x)-.5))*smoothstep(0.,.5,fract(g.y));vec2 d=p*13.,di=floor(d),df=fract(d)-.5;float a=h31(vec3(di,5.)),run=fract(uT*.045*(1.+a)+a);df.y+=run*.8-.4;c+=(uHor*.7+.06)*step(a,uW.y*.5)*smoothstep(.17,.05,length(df*vec2(1.3,1.)))*(1.-run)*1.2;}
vec2 e=min(vUv,1.-vUv);float fr=smoothstep(.17,.0,min(e.x,e.y)*1.4+length(max(.22-e,0.))*-.6+.1*vn(vec3(p*17.,2.)))*uW.z;c=mix(c,vec3(.75,.88,1.)*(uAmb*.9+.1),fr*(.35+.65*vn(vec3(p*44.,6.))));
c+=vec3(1.,.5,.18)*.035*(1.+exp(-dot(vUv-vec2(.75,.35),vUv-vec2(.75,.35))*9.)*2.);gl_FragColor=vec4(c,1.);}` }));
  }

  function shell() {
    const r = rng(17), P = [], wood = '#8f7966', win = [-2.24, -.68, .98, 2.06], dx = [-4.35, -3.2];
    for (let i = 0; i < 13; i++) {
      const y = .13 + i * .245, c = shade(wood, .72 + r() * .34), cut = [[-6, 6]], hole = (a, b) => { const q = cut.pop(); cut.push([q[0], a], [b, q[1]]); };
      if (y < 2.1) hole(...dx); if (y > win[2] - .08 && y < win[3] + .08) hole(win[0], win[1]);
      for (const [a, b] of cut) if (b > a) P.push([new THREE.CylinderGeometry(.138, .138, b - a, 12), c, [(a + b) / 2, y, -2.86], [0, 0, Math.PI / 2]], [rbox(b - a, .05, .06), '#3a2618', [(a + b) / 2, y + .123, -2.8]]);
      for (const x of [-6, 6]) P.push([new THREE.CylinderGeometry(.138, .138, 7, 12), shade(wood, .7 + r() * .3), [x, y, .4], [Math.PI / 2, 0, 0]]);
    }
    for (let i = 0; i < 30; i++) for (let x = -6 - r() * 2; x < 6;) { const l = 1.7 + r() * 2.2; P.push([new THREE.BoxGeometry(l - .008, .05, .228), shade('#84654b', .74 + r() * .42), [x + l / 2, -.026, -2.8 + i * .236]]); x += l; }
    for (let i = 0; i < 18; i++) P.push([new THREE.BoxGeometry(12, .04, .33), shade('#7a5c44', .7 + r() * .3), [0, 3.16, -2.8 + i * .34]]);
    for (const x of [-4.7, -2.75, -.72, 1.32, 3.62]) P.push([rbox(.2, .22, 7, 9), '#674a35', [x, 3.0, .5]]); P.push([rbox(12, .24, .22, 9), '#674a35', [0, 2.98, -2.62]]);
    const fr = (a, b, y0, y1) => { const w = b - a, m = (a + b) / 2, h = y1 - y0, c = '#64462f'; P.push([rbox(.11, h + .2, .24, 9), c, [a, (y0 + y1) / 2, -2.76]], [rbox(.11, h + .2, .24, 9), c, [b, (y0 + y1) / 2, -2.76]], [rbox(w + .24, .12, .26, 9), c, [m, y1 + .05, -2.76]]); return [w, m, h]; };
    { const [w, m, h] = fr(...win); P.push([rbox(w + .34, .07, .36, 9), '#6d462d', [m, win[2] - .03, -2.66]], [rbox(.045, h, .06), '#64462f', [m, win[2] + h / 2, -2.82]], [rbox(w, .045, .06), '#64462f', [m, win[2] + h * .56, -2.82]]); }
    { const [w, m] = fr(...dx, 0, 2.06); for (let i = 0; i < 5; i++) P.push([rbox(w / 5 - .008, 2.02, .07, 9), shade('#80512f', .8 + r() * .3), [dx[0] + (i + .5) * w / 5, 1.02, -2.86]]); for (const y of [.42, 1.6]) P.push([rbox(w - .1, .13, .05, 9), '#6a4a32', [m, y, -2.8]]); P.push([rbox(.12, 1.32, .045, 9), '#6a4a32', [m, 1.02, -2.8], [0, 0, -.62]], [sph(.034, 12), '#b98d45', [dx[1] - .14, 1.0, -2.76]]); }
    P.push([rbox(1.15, .05, .05, 9), '#64462f', [-2.72, 1.72, -2.68]], [rbox(1.1, .045, .24, 9), '#7a5033', [.42, 1.98, -2.6]], [rbox(.05, .16, .2), '#64462f', [.02, 1.89, -2.62]], [rbox(.05, .16, .2), '#64462f', [.82, 1.89, -2.62]]);
    for (let i = 0; i < 34; i++) { const row = i / 7 | 0, x = 4.05 + (i % 7) * .165 + (row % 2) * .08, y = .085 + row * .145; P.push([cyl(.078, .082, .46, 9), shade(i % 3 ? '#6b4630' : '#54382a', .8 + r() * .4), [x, y, -2.42 + r() * .04], [Math.PI / 2, r() * 3, 0]], [cyl(.069, .069, .47, 9), shade('#cfa172', .85 + r() * .25), [x, y, -2.42 + r() * .03], [Math.PI / 2, 0, 0]]); }
    return P;
  }
  function hearth() {
    const r = rng(29), P = [], x0 = FIRE[0], cols = ['#8a827c', '#7a716b', '#9a8f84', '#6d6763', '#a0917f', '#83766b'];
    P.push([rbox(.56, 1.1, .56, 12), '#5c544f', [x0 - .82, .5, -2.52]], [rbox(.56, 1.1, .56, 12), '#5c544f', [x0 + .82, .5, -2.52]], [rbox(2.2, 2.2, .56, 12), '#5c544f', [x0, 2.12, -2.52]]);
    const block = [0, 1, 2, 3].map(q => { const g = new THREE.SphereGeometry(1, 26, 18), a = g.attributes.position; for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i); const e = 4.4, l = Math.pow(Math.abs(_v.x) ** e + Math.abs(_v.y) ** e + Math.abs(_v.z) ** 2.6, -1 / e), n = .93 + .13 * noise(_v.x * 1.7 + q * 7, _v.y * 1.9 + _v.z) + .035 * noise(_v.x * 6 + q, _v.y * 6 + _v.z * 4); a.setXYZ(i, _v.x * l * n, _v.y * l * n, _v.z * l * n); } g.computeVertexNormals(); return g; });
    const stone = (x, y, w, h, z = -2.25) => P.push([block[r() * 4 | 0], shade(cols[r() * 6 | 0], .72 + r() * .5), [x, y, z], [r() * .16 - .08, r() * .24 - .12, r() * .1 - .05], [w * .485, h * .49, .075 + r() * .035]]);
    for (let y = .1, row = 0; y < 3.2; row++) { const h = .15 + r() * .1, m0 = y + h / 2; for (let x = x0 - 1.12; x < x0 + 1.02;) { const w = Math.min(.19 + r() * .26, x0 + 1.12 - x), m = x + w / 2; if (m0 < 1.0) { if (Math.abs(m - x0) > .72) stone(m, m0, w, h); } else if ((m0 > 1.24 || Math.abs(m - x0) > .8 || m0 > 1.12 && Math.abs(m - x0) > .5) && !(m0 > 2.12 && m0 < 2.64 && Math.abs(m - x0) < .38)) stone(m, m0, w, h); x += w; } if (m0 < 1.0) for (const q of [-1, 1]) stone(x0 + q * (.62 + r() * .02), m0, .22, h, -2.23); for (const q of [-1, 1]) P.push([block[row % 4], shade(cols[r() * 6 | 0], .7 + r() * .35), [x0 + q * 1.09, m0, -2.5], [0, 0, 0], [.07, h * .49, .24]]); y += h; }
    for (let i = 0; i < 11; i++) { const a = Math.PI * (i + .5) / 11; P.push([block[i % 4], shade('#9a8d80', .8 + r() * .3), [x0 + Math.cos(a) * .62, .97 + Math.sin(a) * .19, -2.2], [0, 0, a - 1.57], [.088, .125, .12]]); }
    P.push([rbox(2.5, .1, .95, 12), '#7d746d', [x0, .05, -1.98]]); for (let i = 0; i < 7; i++) P.push([rbox(.34, .05, .3 + r() * .12, 7), shade('#8d837a', .8 + r() * .35), [x0 - 1.05 + i * .35, .1, -1.7 - r() * .05]]);
    return P;
  }
  function props() {
    const x0 = FIRE[0], P = [], z = -2.42;
    P.push([rbox(1.4, 1.3, .05, 12), '#1a110c', [x0, .65, -2.66]], [rbox(1.3, .04, .5), '#1a120d', [x0, .11, -2.55]], [rbox(.04, 1.2, .5), '#1c130e', [x0 - .56, .6, -2.5]], [rbox(.04, 1.2, .5), '#1c130e', [x0 + .56, .6, -2.5]], [rbox(1.3, .05, .5), '#0d0907', [x0, 1.14, -2.5]]);
    for (const [a, b, c, d] of [[-.17, .22, 0, .12], [.16, .23, .06, -.14], [0, .33, -.02, .5], [-.03, .2, .13, -.05]]) P.push([cyl(.062, .07, .66, 10), '#2e1c13', [x0 + a, b, z + c], [0, d, Math.PI / 2 + d * .5]]);
    P.push([cyl(.058, .066, .8, 12), '#35221a', [x0 - .01, .25, -2.27], [.3, 0, Math.PI / 2 + .05]], [cyl(.05, .05, .81, 12), '#7a5a40', [x0 - .01, .25, -2.27], [.3, 0, Math.PI / 2 + .05]]);
    for (const s of [-1, 1]) P.push([rbox(.035, .22, .4), '#24211f', [x0 + s * .32, .2, z]], [sph(.032, 10), '#3a3532', [x0 + s * .32, .33, z + .2]]);
    P.push([cyl(.008, .008, .5, 6), '#24211f', [x0 - .3, 1.0, z + .18]], [new THREE.SphereGeometry(.105, 20, 14), '#26211f', [x0 - .3, .66, z + .18], [0, 0, 0], [1, .84, 1]], [new THREE.TorusGeometry(.085, .007, 6, 18, Math.PI), '#3b3532', [x0 - .3, .7, z + .18]], [cyl(.012, .022, .1, 8), '#26211f', [x0 - .43, .68, z + .18], [0, 0, 1.0]]);
    P.push([cyl(.03, .034, .13, 12), '#efe6cf', [x0 - .82, 1.655, -2.06]], [cyl(.055, .06, .016, 14), '#8d6b35', [x0 - .82, 1.585, -2.06]], [cyl(.026, .03, .19, 12), '#efe6cf', [x0 - .68, 1.685, -2.1]], [cyl(.05, .055, .016, 14), '#8d6b35', [x0 - .68, 1.585, -2.1]]);
    P.push([rbox(.27, .34, .11, 7), '#7a4a2a', [x0 + .08, 1.75, -2.1]], [cyl(.1, .1, .02, 24), '#f2ead6', [x0 + .08, 1.79, -2.04], [Math.PI / 2, 0, 0]], [rbox(.008, .066, .006), '#1d1a18', [x0 + .08, 1.815, -2.027], [0, 0, 0]], [rbox(.007, .05, .006), '#1d1a18', [x0 + .1, 1.8, -2.027], [0, 0, -1.15]]);
    P.push([cyl(.052, .044, .09, 14), '#a8432f', [x0 + .56, 1.625, -2.08]], [cyl(.045, .04, .11, 14), '#3f6a68', [x0 + .74, 1.635, -2.1]], [rbox(.9, .64, .1, 12), '#53331f', [x0, 2.38, -2.17], [-.05, 0, 0]], [rbox(.79, .53, .02, 12), '#e9dfc9', [x0, 2.38, -2.122], [-.05, 0, 0]]);
    const books = ['#8c3b2c', '#c9a04a', '#3f5f6b', '#e4d8bf', '#5a6f45', '#7a3f55', '#b9794a']; let bx = -.02; books.forEach((c, i) => { const h = .19 + (i * 7 % 5) * .016, w = .032 + (i * 3 % 4) * .008; P.push([rbox(w, h, .15, 12), c, [bx + w / 2, 2.005 + h / 2, -2.6], [0, 0, i === 6 ? -.16 : 0]]); bx += w + .003; });
    P.push([cyl(.052, .042, .1, 14), '#b0633c', [.52, 2.055, -2.58]], ...[0, 1, 2, 3, 4, 5, 6].map(i => [sph(.05, 8), i % 2 ? '#5f8a45' : '#4f7a3c', [.52 + Math.cos(i * 2.4) * .055, 2.15 + (i % 3) * .03, -2.58 + Math.sin(i * 2.4) * .05], [0, 0, 0], [1, .7, 1]]), [cyl(.038, .038, .12, 12), '#c98f3c', [.74, 2.06, -2.58]], [cyl(.04, .04, .02, 12), '#6a4428', [.74, 2.13, -2.58]]);
    P.push([cyl(.032, .036, .12, 12), '#efe6cf', [-1.05, 1.045, -2.6]], [cyl(.056, .06, .014, 14), '#8d6b35', [-1.05, .985, -2.6]], [cyl(.06, .048, .11, 14), '#c2b39a', [-1.92, 1.035, -2.6]]); for (let i = 0; i < 9; i++) P.push([new THREE.ConeGeometry(.02, .18, 5), i % 3 ? '#4f7a4a' : '#6a9455', [-1.92 + Math.cos(i * 2.4) * .035, 1.15, -2.6 + Math.sin(i * 2.4) * .035], [Math.sin(i * 2.4) * .5, 0, -Math.cos(i * 2.4) * .5]]);
    for (const [x, c] of [[-3.0, '#c6492f'], [-2.72, '#6b5238']]) P.push([cyl(.012, .012, .09, 6), '#8d6b35', [x, 1.71, -2.62], [Math.PI / 2, 0, 0]]);
    P.push([rbox(.6, .02, .4, 6), '#5d5345', [-2.74, .012, -2.35]]);
    return P;
  }
  function cloth() {
    const P = [], x0 = FIRE[0], w = 1.56, m = -1.46, r = rng(5);
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(.42, 1.36, 22, 14), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), k = 1 - .42 * Math.exp(-Math.pow((y + .22) / .16, 2)) * 1; a.setXYZ(i, x * k + s * .075 * (1 - k) * 2.4, y, .035 * Math.sin(x * 44) + .012 * Math.sin(y * 7 + x * 20)); } g.computeVertexNormals(); const c = g.toNonIndexed(), n = c.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i += 3) { const x = c.attributes.position.getX(i), y = c.attributes.position.getY(i), q = (Math.floor((x + 9) * 15) + Math.floor((y + 9) * 15)) % 2, u = (Math.floor((x + 9) * 15) % 2) + (Math.floor((y + 9) * 15) % 2); _c.set(['#e4d8c2', '#b06a5a', '#84392f'][u]); for (let k = 0; k < 3; k++) C.set([_c.r, _c.g, _c.b], (i + k) * 3); } c.setAttribute('color', new THREE.BufferAttribute(C, 3)); P.push([c, null, [m + s * (w / 2 + .02), 1.55, -2.56]]); }
    P.push([cyl(.014, .014, w + .7, 8), '#6b4a2e', [m, 2.24, -2.56], [0, 0, Math.PI / 2]]);
    const ring = ['#efe4cd', '#8f4a3c', '#d8c3a2', '#5d3a34', '#b98a5e', '#e6d9c0', '#7a4438', '#b7a07e']; for (let i = 0; i < 15; i++) P.push([new THREE.TorusGeometry(.05 + i * .078, .043, 6, 28 + i * 5).rotateX(Math.PI / 2), shade(ring[(i * 3 + (i >> 2)) % 8], .9 + r() * .15), [DOG[0] - .12, .012, DOG[1] - .1], [0, i, 0], [1, .42, 1]]);
    return P;
  }
  function chair() {
    const wood = '#6d4429', P = [], g = new THREE.SphereGeometry(1, 40, 26), a = g.attributes.position; for (let i = 0; i < a.count; i++) { _v.fromBufferAttribute(a, i); const e = 5, l = Math.pow(Math.abs(_v.x) ** e + Math.abs(_v.y) ** e + Math.abs(_v.z) ** e, -1 / e), n = 1 + .1 * noise(_v.x * 6 + 2, _v.z * 6 + _v.y * 5) + .05 * noise(_v.x * 15, _v.z * 15 + _v.y * 12); a.setXYZ(i, _v.x * l * n, _v.y * l * n, _v.z * l * n); } g.computeVertexNormals();
    for (const s of [-1, 1]) P.push([cyl(.026, .021, .62, 10), wood, [s * .35, .31, .27], [-.06, 0, 0]], [cyl(.027, .021, 1.2, 10), wood, [s * .34, .59, -.33], [-.17, 0, 0]], [rbox(.075, .036, .68, 6), wood, [s * .35, .635, -.02], [-.045, 0, 0]], [cyl(.016, .016, .6, 8), wood, [s * .345, .2, -.02], [Math.PI / 2, 0, 0]]);
    for (let i = 0; i < 4; i++) P.push([rbox(.66, .085, .026, 6), wood, [0, .62 + i * .16, -.325 - i * .027], [-.17, 0, 0]]); P.push([rbox(.68, .05, .62, 8), wood, [0, .3, -.02]], [cyl(.016, .016, .68, 8), wood, [0, .22, .26], [0, 0, Math.PI / 2]]);
    return [P, [[g, '#efe6d6', [0, .352, .0], [0, 0, 0], [.315, .058, .3]], [g, '#efe6d6', [0, .8, -.292], [-.17, 0, 0], [.29, .37, .045]], [rbox(.4, .3, .13, 4), '#8f3a30', [0, .55, -.215], [-.22, 0, 0]]]];
  }
  function gear(e) {
    const P = [], jac = e.jacket; P.push([new THREE.CapsuleGeometry(.13, .42, 6, 16), jac, [-3.0, 1.36, -2.58], [0, 0, 0], [1.15, 1, .62]], [new THREE.CapsuleGeometry(.062, .42, 5, 12), shade(jac, .9), [-3.17, 1.32, -2.54], [0, 0, -.1]], [new THREE.CapsuleGeometry(.062, .42, 5, 12), shade(jac, .9), [-2.83, 1.32, -2.54], [0, 0, .1]], [sph(.1, 14), e.hat, [-2.72, 1.66, -2.55], [0, 0, 0], [1, .9, .8]], [tor(.088, .022), shade(e.hat, .85), [-2.72, 1.6, -2.55], [Math.PI / 2, 0, 0], [1, .82, 1]]);
    P.push([rbox(.34, .56, .24, 4), '#3f5a4a', [-2.42, .32, -2.42], [-.14, .2, 0]], [rbox(.3, .15, .25, 3), '#4d6b58', [-2.42, .62, -2.44], [-.14, .2, 0]], [rbox(.22, .18, .09, 4), '#37503f', [-2.38, .26, -2.27], [-.14, .2, 0]], [cyl(.045, .045, .34, 12), '#a8633a', [-2.42, .05, -2.36], [0, .2, Math.PI / 2]], [cyl(.0085, .006, 1.05, 7), '#c3c9ce', [-2.1, .55, -2.6], [-.12, 0, .12]], [cyl(.0165, .0145, .15, 9), '#24272b', [-2.165, 1.1, -2.665], [-.12, 0, .12]]);
    for (const x of [-2.92, -2.75]) P.push([cyl(.05, .055, .17, 12), '#6b442c', [x, .11, -2.4]], [rbox(.095, .085, .25, 4), '#6b442c', [x, .055, -2.32]], [rbox(.1, .022, .27, 5), '#1b1a1a', [x, .022, -2.32]]);
    return P;
  }

  function build3() {
    built = true; const add = (list, x, cast = true, m) => { const q = new THREE.Mesh(build(list), m || (x ? mat('bare', {}, x) : A.m.bare)); q.castShadow = cast; q.receiveShadow = true; holder.add(q); return q; };
    add(shell(), GRAIN, false); add(hearth(), STONE, false); add(props(), null, false); add(cloth(), WOOL, false);
    add([[rbox(2.42, .13, .42, 9), '#74553d', [FIRE[0], 1.5, -2.1]], ...[-1, 1].map(s => [rbox(.14, .2, .24, 6), '#604530', [FIRE[0] + s * .92, 1.34, -2.16]])], GRAIN, false);
    const [frame, fur] = chair(), c = new THREE.Group(); c.position.set(MAN[0], 0, MAN[1]); c.rotation.y = YAW; for (const [l, x] of [[frame, GRAIN], [fur, WOOL]]) { const q = new THREE.Mesh(build(l), mat('bare', {}, x)); q.castShadow = q.receiveShadow = true; c.add(q); } holder.add(c);
    const [tx, tz] = spot(TABLE), leg = []; for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; leg.push([cyl(.015, .02, TOP - .02, 8), '#5e3b25', [Math.cos(a) * .12, TOP / 2 - .01, Math.sin(a) * .12], [Math.sin(a) * .12, 0, -Math.cos(a) * .12]]); } const tb = add([[cyl(.225, .22, .032, 34), '#8a5a38', [0, TOP - .016, 0]], ...leg], GRAIN); tb.position.set(tx, 0, tz);
    parts.pot = Body.prop('pot'); parts.cup = Body.prop('cup'); const put = (m, q, y) => { const [x, z] = spot(q); m.position.set(x, y, z); m.rotation.y = YAW; m.receiveShadow = true; holder.add(m); }; put(parts.pot, POT, TOP + .076); put(parts.cup, CUP, TOP + .044);
    const [bx, bz] = spot([-.46, .6]); add([[cyl(.075, .06, .016, 20), '#e4dccb', [bx, TOP + .008, bz]], [rbox(.07, .05, .05, 4), '#c98a48', [bx - .015, TOP + .04, bz]], [rbox(.05, .035, .045, 4), '#e8c23f', [bx + .035, TOP + .03, bz + .02]]]);
    parts.fork = Body.prop('fork'); parts.fork.visible = false; holder.add(parts.fork); parts.bread = [0, 1].map(() => new THREE.Mesh(build(breadParts()), mat('bare', { vertexColors: true }))); parts.fork.add(parts.bread[0]);
    const pane = windowPane(1.56, 1.08); pane.position.set(-1.46, 1.52, -2.9); holder.add(pane); for (const [x, y, z, w, h] of [[-.2, .23, -.07, .95, .8], [.21, .24, -.05, .9, .72], [.02, .2, 0, 1.5, 1.24]]) { const fl = Scene.makeFlame(flame, w, h, .01); fl.position.set(FIRE[0] + x, y, FIRE[1] + z); holder.add(fl); } parts.art = new THREE.Mesh(new THREE.PlaneGeometry(.7, .467), mat('bare', { vertexColors: false, map: art() }, { key: 'art' })); parts.art.position.set(FIRE[0], 2.38, -2.108); parts.art.rotation.x = -.05; parts.art.receiveShadow = true; holder.add(parts.art);
    parts.wick = [[FIRE[0] - .82, 1.74, -2.06], [FIRE[0] - .68, 1.8, -2.1], [-1.05, 1.125, -2.6]].map(q => { const m = new THREE.Mesh(new THREE.SphereGeometry(.0125, 10, 8).scale(1, 2.1, 1), new THREE.MeshBasicMaterial()); m.position.set(...q); holder.add(m); return m; });
    const lamp = new THREE.Group(); lamp.position.set(-.72, 2.9, -1.35); const lg = [[cyl(.005, .005, .42, 5), '#24211f', [0, -.21, 0]], [cyl(.03, .1, .07, 14), '#2c3a3c', [0, -.45, 0]], [cyl(.1, .1, .02, 14), '#2c3a3c', [0, -.77, 0]], [cyl(.085, .1, .05, 14), '#2c3a3c', [0, -.735, 0]]]; for (let i = 0; i < 4; i++) lg.push([cyl(.005, .005, .26, 4), '#2c3a3c', [Math.cos(i * 1.57) * .088, -.6, Math.sin(i * 1.57) * .088]]); const lb = new THREE.Mesh(build(lg), A.m.bare), core = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 10).scale(1, 1.8, 1), new THREE.MeshBasicMaterial()); core.position.y = -.62; lamp.add(lb, core); holder.add(lamp); parts.lamp = lamp; parts.core = core;
    const n = 90, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([Math.random() * 6 - 2.6, Math.random() * 2.6 + .2, Math.random() * 4 - 2.4], i * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const dust = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: Scene.FXU, vertexShader: `uniform float uT,uPxH;varying float a;void main(){vec3 p=position;p+=vec3(sin(uT*.13+p.y*9.),sin(uT*.09+p.x*7.),cos(uT*.11+p.z*5.))*.28;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float s=.012*uPxH/-v.z;gl_PointSize=max(2.,s);a=.16*smoothstep(4.2,.8,distance(p,vec3(${FIRE[0]},.8,-1.4)))*(.5+.5*sin(uT*.6+p.x*30.));}`, fragmentShader: `varying float a;${Scene.G_HID}void main(){hid();gl_FragColor=vec4(vec3(1.,.62,.28)*a*smoothstep(1.,.1,length(gl_PointCoord*2.-1.)),1.);}` })); dust.frustumCulled = false; fx.add(dust);
  }
  let hung = null;
  function art() {
    if (hung) return hung; const c = document.createElement('canvas'), g = c.getContext('2d'), r = rng(77); c.width = 480; c.height = 320; const s = g.createLinearGradient(0, 0, 0, 220); s.addColorStop(0, '#8fb3c4'); s.addColorStop(1, '#f1d9b8'); g.fillStyle = s; g.fillRect(0, 0, 480, 320);
    for (const [y, a, f, c1, k] of [[190, 120, 1.7, '#8d9fb4', 3], [222, 74, 2.6, '#647f8c', 8], [262, 30, 2.2, '#4c6a4a', 5]]) { g.fillStyle = c1; g.beginPath(); g.moveTo(0, 320); for (let x = 0; x <= 480; x += 6) g.lineTo(x, y - a * (ridge(x / 480 * f + k, 1.3) * 1.4 - .4)); g.lineTo(480, 320); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = r() * 480, h = 24 + r() * 34, y = 268 + r() * 34; g.fillStyle = r() < .5 ? '#2f4c3a' : '#3d5c40'; g.beginPath(); g.moveTo(x - h * .24, y); g.lineTo(x, y - h); g.lineTo(x + h * .24, y); g.fill(); } return hung = tex(c);
  }
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const breadParts = () => { const g = rbox(.105, .115, .026, 4); return [[g, '#ffffff', [0, .955, 0]], [rbox(.092, .1, .029, 4), '#ffffff', [0, .955, 0]]]; };
  const wear = e => ({ detail: 'hero', jacket: { winter: '#d8cfbb', coast: '#5d7f8c', autumn: '#c9b48c' }[e.id], jacketKind: 'fleece', hatKind: 'none', pants: '#4d5560', ...pick(e), lamp: false, lantern: false, pack: null, gloves: null, scarf: null }), pick = e => { const { jacket, jacketKind, hat, hatKind, pack, scarf, gloves, ...o } = e.look || {}; return o; };
  function dress(e) { const k = e.id; if (look === k) return; if (man) man.dispose(); look = k; man = Motion.make(Body.make(wear(e)), { cup: true, pot: true, fork: true }); man.root.position.set(MAN[0], 0, MAN[1]); man.root.rotation.y = YAW; parts.bread[1].removeFromParent(); man.held.fork.add(parts.bread[1]); scene.add(man.root); if (season) { holder.remove(season); season.geometry.dispose(); } season = new THREE.Mesh(build(gear(e)), mat('bare', {}, WOOL)); season.castShadow = false; season.receiveShadow = true; holder.add(season); }

  const PLAN = { tea: [['warm', 3.5], ['pour', 7.4], ['take', 1.1], ['cup', 230], ['put', 1.1], ['warm', 14]], toast: [['toast', 74], ['stow', 1.5], ['warm', 3], ['pour', 7.4], ['take', 1.1], ['cup', 230], ['put', 1.1], ['warm', 14]] };
  let steps, at, left, held = false, stowed = false; const next = () => { at++; if (at >= steps.length) { steps = PLAN.tea; at = 0; } left = steps[at][1]; };
  function doing(dt) {
    left -= dt; const [k] = steps[at]; S.look = null; S.hold = held ? 'cup' : k === 'toast' || k === 'stow' ? 'fork' : ''; S.pose = k === 'cup' ? Math.sin(since * .21) > .8 ? 'sip' : 'sit' : k === 'put' ? 'take' : k;
    if (k === 'toast') { brown = Math.min(1, brown + dt / 74); } if (left < 0) { if (k === 'take') held = true; if (k === 'put') held = false; if (k === 'stow') { stowed = true; const f = man.held.fork; f.updateWorldMatrix(true, false); f.matrixWorld.decompose(parts.fork.position, parts.fork.quaternion, parts.fork.scale); } next(); if (steps[at][0] === 'pour') Scene.cue('pour'); }
  }

  const api = {
    get man() { return man; }, get scene() { return scene; }, S, spot: { DOG, FIRE, YAW },
    prepare(e, ms) { if (!Body.prepare(wear(e), ms)) return false; if (!built) init(); if (look !== e.id && !api.busy) { dress(e); if (!warmed) { warmed = true; Post.warm(scene, fx, Scene.cam); } } return true; },
    enter(e, T0) {
      init(); dress(e); E = e; since = 0; PU.uTint.value.set(api.deep); held = stowed = false; brown = .05; steps = PLAN[T0.round % 2 ? 'tea' : 'toast']; if (T0.left < 150) steps = PLAN.tea; at = -1; next(); parts.fork.visible = false; api.busy = true; snap = true;
      S.pose = 'warm'; S.hold = ''; man.reset(); if (Dog.on) Dog.settle(scene, DOG, FIRE); scene.add(Scene.puffs); fx.add(Scene.puffs);
    },
    hang(c) { const m = parts.art, t = tex(c); if (hung) hung.dispose(); hung = t; if (m) { m.material.map = t; m.material.needsUpdate = true; } },
    leave() { api.busy = false; PU.uTint.value.set(Scene.world.e.deep); Scene.fx.add(Scene.puffs); Scene.clearPuffs(); if (Dog.on) Dog.out(); },
    step(dt, T0, lv, on, cam) {
      t += dt; since += dt; doing(dt); const k = .86 + .1 * Math.sin(t * 11) + .07 * Math.sin(t * 17.3) + .05 * Math.sin(t * 29), slow = .93 + .07 * Math.sin(t * .9), low = T0.stay ? 1 : cl((T0.left - 10) / 25, .55, 1), br = api.breath || 0;
      flame.uF.value = low * (.93 + .05 * Math.sin(t * 1.7)); if (S.pose !== 'sip') { S.look = steps[at][0] === 'pour' || steps[at][0] === 'take' || steps[at][0] === 'put' ? aim2(CUP, TOP) : Math.sin(since * .23) > .55 && Dog.on ? _v.set(DOG[0], .3, DOG[1]) : Math.sin(since * .13 + 2) > .8 ? _v.set(-.4, 1.5, 1.2) : _v.set(FIRE[0], .5, FIRE[1]); }
      man.step(dt, S); if (Dog.on) Dog.rest(dt, since); parts.pot.visible = !man.held.pot.visible; parts.cup.visible = !held; parts.fork.visible = stowed; const c = _c.setRGB(.86, .68, .42).lerp(warm2, sm(.1, 1, brown)); for (const b of parts.bread) b.material.color.copy(c);
      const f = GL; f[0].set(FIRE[0] - .15 + .04 * Math.sin(t * 13), .72, FIRE[1] + .62, 4.3 * k * low); f[1].set(FIRE[0], .42, FIRE[1] + .12, 2.6 * k * low); f[2].set(-.72, 2.26, -1.35, 1.5 * (.96 + .04 * Math.sin(t * 3.1)) * (1 + .5 * br)); f[3].set(parts.wick[0].position.x + .07, 1.85, -1.95, .75 * (.93 + .07 * Math.sin(t * 7.7))); f[4].set(-1.05, 1.2, -2.42, .75 * (.93 + .07 * Math.sin(t * 6.3 + 2)));
      f[5].set(-1.46, 1.5, -1.9, 1.15 * (1 - .55 * lv.night)); GC[5].copy(U.uMid.value).lerp(U.uHor.value, .5).multiplyScalar(1.2); f[6].set(MAN[0] + .1, 1.9, MAN[1] + 2.4, .5 + .5 * br); f[7].set(DOG[0] - .5, 1.15, DOG[1] + 1.5, .62); 
      parts.wick.forEach((w, i) => w.material.color.setRGB(9, 4.6, 1.3).multiplyScalar(.85 + .15 * Math.sin(t * 8 + i * 2))); parts.core.material.color.setRGB(10, 5.4, 1.7).multiplyScalar(.8 + .5 * br);
      key.intensity = 2.3 * k * low; key.position.set(FIRE[0] + .02 * Math.sin(t * 12), 1.05, FIRE[1] + .35).sub(aim3).normalize().multiplyScalar(9).add(aim3); hemi.color.copy(roomSky).lerp(U.uMid.value, .18 * (1 - lv.night));
      sky.uW.value.set(Math.max(lv.snow, E.ice ? .3 : 0), lv.rain, E.ice ? 1 : E.snowBase(cl(Scene.world.total ? T0.camp / Scene.world.total : 0)), 0); sky.uTint.value.set(E.tree[1]);
      if ((steamT -= dt) < 0) { steamT = .22; if (held) { const q = man.held.cup[0].getWorldPosition(_v); if (S.pose === 'sit') Scene.puff(q.x, q.y + .06, q.z, Math.sin(t) * .015, .13, 0, 1.9, .035, .15, [.55, .52, .5], .2); } else { const [x, z] = spot([POT[0] + .27, POT[1]]); Scene.puff(x, TOP + .15, z, .01, .11, 0, 1.6, .025, .12, [.5, .47, .45], .13); } Scene.puff(FIRE[0] - .44, .74, FIRE[1] + .14, -.02, .16, .02, 1.7, .03, .16, [.5, .45, .42], .13); if (man.poured > 2.4 && man.poured < 5.2) { const [x, z] = spot(CUP); Scene.puff(x, TOP + .1, z, 0, .14, 0, 1.4, .03, .13, [.6, .56, .52], .22); } }
      if ((sparkT -= dt) < 0) { sparkT = .08 + Math.random() * .5; Scene.puff(FIRE[0] + Math.random() * .5 - .25, .35, FIRE[1] + .05, Math.random() * .3 - .15, .5 + Math.random() * .7, Math.random() * .15, .6 + Math.random() * .8, .016, .006, [3.4, 1.3, .3], -1.4); } Scene.stepPuffs(dt, .02);
      pour(); const nar = cam.aspect < 1, wide = cl(cam.aspect / 1.75, .5, 1), s = calm ? 0 : 1; eye.set((nar ? 1.15 : .52) + s * Math.sin(t * .05) * .22, 1.58 + s * Math.sin(t * .037) * .06, nar ? 5.6 : mix(6.2, 4.55, wide)); aim.set(nar ? 1.1 : .66 + (cam.aspect > 1.4 ? -.12 : .1), nar ? 1.0 : 1.02, -1.6); cam.position.copy(eye); cam.lookAt(aim); cam.updateMatrixWorld(); _v.set(MAN[0], .9, MAN[1]).applyMatrix4(cam.matrixWorldInverse); PU.uFoc.value = -_v.z; PU.uC.value.set(.5, .5); snap = false;
    },
    draw(cam) {
      const K = ['uFog', 'uMist', 'uSnow', 'uWet', 'uBase', 'uLit', 'uLi'], old = K.map(k => U[k].value); keep.a = U.uAmb.value.clone(); keep.s = U.uSunC.value.clone(); keep.gl = U.uGl.value; keep.gc = U.uGc.value; keep.e = PU.uExp.value; keep.ap = PU.uAp.value; keep.mx = PU.uMx.value;
      K.forEach(k => { U[k].value = 0; }); U.uSunC.value.setRGB(.34, .17, .07); U.uAmb.value.setRGB(.15, .13, .13); U.uGl.value = GL; U.uGc.value = GC; PU.uExp.value = .95; PU.uAp.value = .0062; PU.uMx.value = .009; win.copy(keep.a);
      Post.draw(scene, fx, cam); K.forEach((k, i) => { U[k].value = old[i]; }); U.uAmb.value.copy(keep.a); U.uSunC.value.copy(keep.s); U.uGl.value = keep.gl; U.uGc.value = keep.gc; PU.uExp.value = keep.e; PU.uAp.value = keep.ap; PU.uMx.value = keep.mx;
    },
    busy: false, breath: 0, deep: '#1b100b',
  };
  let snap = true, stream = null, warmed = false; const aim3 = new Vector3(.2, .55, -.9), roomSky = new Color('#6f6660'), warm2 = new Color(.42, .19, .06), V9 = new Vector3(), aim2 = (q, y) => { const [x, z] = spot(q); return V9.set(x, y, z); };
  function pour() { const a = man.held.pot, on = a.visible && man.tilt > .72; stream.visible = on; if (!on) return; const p = V9.set(.281, .066, 0); a.localToWorld(p); const h = Math.max(.02, p.y - TOP - .05); stream.position.set(p.x, p.y - h / 2, p.z); stream.scale.set(1, h, 1); }
  function init() {
    if (scene) return; scene = new THREE.Scene(); fx = new THREE.Scene(); holder = new THREE.Group(); scene.add(holder); hemi = new THREE.HemisphereLight('#6f6660', '#4a3a30', .95); key = new THREE.DirectionalLight('#ffc292', 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 2.6, bottom: -2.6, near: .5, far: 18 }); key.shadow.bias = -.0008; key.shadow.normalBias = .02; key.shadow.radius = 5; key.target.position.copy(aim3); scene.add(hemi, key, key.target);
    build3(); stream = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .003, 1, 7), new THREE.MeshBasicMaterial({ color: '#8a4a1e' })); stream.visible = false; scene.add(stream);
  }
  return api;
})();
