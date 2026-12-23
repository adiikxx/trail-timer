'use strict';
const Glass = (() => {
  const N = 13, PAD = 48, body = document.body, v4 = n => Array.from({ length: n }, () => new Vector4());
  const GU = { ...PU, uBox: uni(v4(N)), uOpt: uni(v4(N)), uDrop: uni(v4(2)), uLift: uni(0), uSolid: uni(0), uSunD: uni(new Vector2(0, 1)), uGlint: uni(new Color()), uSky: uni(new Color()), uPtr: uni(new Vector3()), uDpx: uni(1) };
  const BUTTON = 0, BAR = 1, MILK = 2, PANEL = 3;
  const G_PIECE = `flat varying vec4 vB,vO;flat varying float vUnder;varying float vDark;varying vec2 vP;uniform vec4 uDrop[2];uniform float uLift,uDpx,uSolid;uniform vec2 uSunD;uniform vec3 uGlint,uSky,uPtr;
float lum(vec3 c){return sqrt(dot(c*c,vec3(.21,.72,.07)));}
const float CLEAR=.65;`;
  const mat = new THREE.ShaderMaterial({
    uniforms: GU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `uniform vec4 uBox[${N}],uOpt[${N}];uniform int uN;${G_LOOK}${G_PIECE}
void main(){int i=gl_InstanceID%uN;vB=uBox[i];vO=uOpt[i];vUnder=gl_InstanceID<uN?1.:0.;vP=position.xy*(vB.zw+(vUnder>.5?${PAD}.:1.));
vec2 c=vec2(vB.x,uWin.y-vB.y);gl_Position=vec4((c+vP)/uWin*2.-1.,0.,1.);
float a=0.,m=0.;for(int k=0;k<14;k++){float f=float(k)*2.39996;vec2 q=clamp(vP+vec2(cos(f),sin(f))*sqrt(float(k)/14.)*80.,-vB.zw,vB.zw),u=(c+q)/uWin;vec3 b=textureLod(tL,u,0.).rgb;float y=lum(mix(grade(b*.42,b,u),uDeep,shade(u)*CLEAR));a+=y;m=max(m,y);}
vDark=mix(a/14.,m,.4);}`,
    fragmentShader: `${G_LOOK}${G_PIECE}
float sq(float x){return x*x;}
vec3 box(vec2 p,vec2 h,float r){vec2 s=vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.),q=abs(p)-h+r;float o=length(max(q,0.));return vec3(min(max(q.x,q.y),0.)+o-r,s*(q.x>0.&&q.y>0.?q/max(o,1e-4):q.x>q.y?vec2(1.,0.):vec2(0.,1.)));}
vec2 edge(float t){float u=1.-t,k=max(1.-u*u*u*u,1e-3);return vec2(pow(k,.25),u*u*u*pow(k,-.75));}
float lit(vec2 p,vec2 n,vec2 l){return pow(max(dot(n,normalize(l-p)),0.),4.);}
vec2 wrap(vec2 u){return 1.-abs(1.-abs(u));}
vec3 look(vec2 u){return mix(grade(textureLod(tF,u,0.).rgb,textureLod(tL,u,0.).rgb,u),uDeep,shade(u));}
void main(){vec2 p=vP,o=vec2(vB.x,uWin.y-vB.y);vec3 e=box(p,vB.zw,vO.x);float d=e.x;bool bar=vO.z==${BAR}.,milk=vO.z==${MILK}.;
vec2 lp=uSunD*(length(vB.zw)+60.);float A=lit(p,e.yz,lp),Z=lit(p,e.yz,-lp);
if(vUnder>.5){vec3 s=box(p+vec2(uSunD.x*6.,9.+uSunD.y*5.),vB.zw-4.,max(vO.x-4.,1.));float a=.34*exp(-sq(max(s.x+8.,0.)/19.));
 if(d<-2.&&vO.y>.99)discard;
 vec3 c=Z>.004?look(wrap((o+p)/uWin))*uGlint*Z*(milk?.3:1.)*(.9*exp(-sq((d-5.)/4.))+.35*exp(-sq((d-13.)/9.))):vec3(0.);gl_FragColor=vec4(c,a)*vO.y;return;}
float cov=clamp(.5-d*uDpx,0.,1.)*vO.y;
float B=min(vO.x,30.),H=26.*vO.y,GAP=42.*vO.y;vec2 g=edge(clamp(-d/B,0.,1.));float h=g.x*H;vec2 sl=e.yz*min(g.y*H/B,5.),off=vec2(0.);
float dr=0.,dd=9.,DA=0.,DZ=0.;vec2 dn=vec2(0.),dq=vec2(0.);
if(bar){vec3 a=box(p-uDrop[0].xy,uDrop[0].zw,min(uDrop[0].z,uDrop[0].w)),b=box(p-uDrop[1].xy,uDrop[1].zw,min(uDrop[1].z,uDrop[1].w));float nk=.5+uLift*16.,k=clamp(.5+.5*(b.x-a.x)/nk,0.,1.);vec3 q=mix(b,a,k);q.x-=nk*k*(1.-k);
 vec4 D=mix(uDrop[1],uDrop[0],k);dd=q.x;dn=q.yz;dr=clamp(.5-dd*uDpx,0.,1.);dq=clamp((p-D.xy)/D.zw,-2.,2.);vec2 f=edge(clamp(-dd/22.,0.,1.));h+=dr*f.x*(10.+8.*uLift);sl+=dr*dn*min(f.y*(.6+.4*uLift),3.);off=-dr*(p-D.xy)*(.13+.10*uLift);
 vec2 l=uSunD*110.;DA=lit(p-D.xy,dn,l);DZ=lit(p-D.xy,dn,-l);}
vec3 n=normalize(vec3(sl,1.)),T=refract(vec3(0.,0.,-1.),n,1./1.5);off+=T.xy/-T.z*(h+GAP);
float disp=smoothstep(1.,8.,length(off)),n1=disp>0.?12.:5.;vec3 s=vec3(0.),w=vec3(0.);
for(int i=0;i<12;i++){if(float(i)>=n1)break;float f=(float(i)+.5)/n1,a=float(i)*2.39996;vec2 u=wrap((o+p+off*(1.+(f-.5)*.26)+vec2(cos(a),sin(a))*sqrt(f)*mix(1.6,1.,disp))/uWin);
 vec3 k=mix(vec3(1.),max(vec3(0.),1.-abs(vec3(f)-vec3(.08,.5,.92))*2.4),disp);s+=textureLod(tF,u,0.).rgb*k;w+=k;}
vec2 u=wrap((o+p+off)/uWin);vec3 c=grade(s/w,textureLod(tL,u,0.).rgb,u);float v=shade(u);c=max(mix(vec3(lum(c)),c,1.07),0.);
float mx=max(c.r,max(c.g,c.b)),pale=1.-smoothstep(.12,.55,(mx-min(c.r,min(c.g,c.b)))/max(mx,.01));
c=mix(mix(c,(.5+.5*uDeep/max(lum(uDeep),.02))*lum(c),v*v*.5),uDeep,v*CLEAR);
float m=.8*exp(-sq(d/7.));
if(m>.01){vec3 q=vec3(0.);float z=5.-d*9.;for(int i=0;i<6;i++)q+=textureLod(tF,wrap((o+p+e.yz*(z+(float(i)-2.5)*1.6))/uWin),0.).rgb/6.;
 vec2 r=wrap((o+p+e.yz*z)/uWin);c=mix(c,mix(grade(q,textureLod(tL,r,0.).rgb,r),uDeep,shade(r))*1.12,m);}
float cap=vO.z==${PANEL}.?.34:.38,tint=min(1.,cap/max(vDark,.01));c=max(mix(vec3(vDark),c,1.2),c*.5)*tint;c=mix(c,uSky*lum(c),min(1.,1.-tint+v*.6)*pale);
c*=1.-.22*exp(-sq((d+7.)/5.))*(.3+A)-.08*exp(d/14.);vec2 g2=(p-lp*.45)/(vB.zw*vec2(.9,1.3)),pq=p-vec2(uPtr.x-vB.x,vB.y-uPtr.y);float pl=exp(-dot(pq,pq)/5200.)*uPtr.z;
c+=uGlint*(Z*.20*exp(d/9.)+.05*exp(-dot(g2,g2)))+(uGlint*.3+.7)*pl*vO.w*.11;
if(bar){float sd=dot(dq,uSunD);c*=1.-(1.-dr)*exp(-sq(max(dd,0.)/(8.+4.*uLift)))*(.16+.22*DZ+.12*uLift);c+=(1.-dr)*uGlint*DZ*.16*exp(-sq((dd-3.)/2.5));
 c*=1.-dr*(.14+.14*sd);c+=dr*uGlint*(DZ*.26*exp(min(dd,0.)/7.)+.05*smoothstep(0.,1.,-sd));}
float y=lum(c),kn=cap*(1.04-.14*dr),sp=cap*(.17-.05*dr)+.6*max(smoothstep(-9.,-1.,d),dr*smoothstep(-7.,-1.,dd));if(y>kn)c*=(kn+sp*(1.-exp((kn-y)/sp)))/y;
c=mix(c,uDeep*(1.+dr),uSolid);
if(milk)c=mix(c,vec3(1.)-(.10*sq(clamp(-dot(p/vB.zw,uSunD),0.,1.))+.05*vO.w)*vec3(1.,.55,.4),smoothstep(1.6,4.4,-d)*.985);
vec3 dl=(d+1.1+vec3(-.25,0.,.25))/.8,l=exp(-dl*dl);c+=uGlint*(l*(.09+A+.6*Z+pl*.4)+exp(-sq((d+3.)/3.))*(.22*A+.12*Z));
dl=(dd+1.+vec3(-.25,0.,.25))/.8;l=exp(-dl*dl);c+=dr*uGlint*l*(.07+.75*DA+.45*DZ)*(1.+.5*uLift);
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.006;
gl_FragColor=vec4(clamp(c,0.,1.)*cov,cov);}`,
  });
  GU.uN = uni(1);
  const quad = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2, 2, 10, 6)), mesh = new THREE.Mesh(quad, mat), scene = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); mesh.frustumCulled = false; scene.add(mesh);

  const els = [...document.querySelectorAll('.glass')].map(el => { const css = []; for (let n = el; n !== body; n = n.parentElement) css.push(getComputedStyle(n)); return { el, css, kind: el.id === 'tabs' ? BAR : el.id === 'go' ? MILK : el.matches('.sheet') ? PANEL : BUTTON, glow: 0 }; });
  const drops = [{ on: 'pressed' }, { on: 'expanded' }], ptr = { x: 0, y: 0, on: 0, down: 0, px: 0, py: 0 };
  const plain = matchMedia('(prefers-contrast: more), (prefers-reduced-transparency: reduce)');
  let last = 0, dock = -1, run = 0, seen = true, live = false, dead = false;
  for (const k of ['pointermove', 'pointerdown', 'pointerup', 'pointercancel']) addEventListener(k, e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = e.pointerType === 'mouse' || e.buttons ? 1 : 0; ptr.down = e.buttons ? 1 : 0; });
  document.documentElement.addEventListener('pointerleave', () => { ptr.on = ptr.down = 0; });
  function glide(q, l, r, hw, dt) {
    if (q.l === undefined || calm) { Object.assign(q, { l, r, u: 0, v: 0 }); return; }
    const right = l + r > q.l + q.r, spring = (x, v, to, w, z) => v + (w * w * (to - x) - 2 * z * w * v) * dt / 4;
    for (let i = 0; i < 4; i++) { q.u = spring(q.l, q.u, l, right ? 11 : 17, .7); q.v = spring(q.r, q.v, r, right ? 17 : 11, .7); q.l += q.u * dt / 4; q.r += q.v * dt / 4; if (q.l < -hw) { q.l = -hw; q.u = 0; } if (q.r > hw) { q.r = hw; q.v = 0; } }
  }
  function step(cam) {
    const now = performance.now(), dt = cl((now - last) / 1000, .001, .034), away = body.classList.contains('away'), on = body.classList.contains('run') ? 1 : 0, ease = k => 1 - Math.exp(-k * dt); last = now;
    if (dead) return; if (dock < 0 || calm) { dock = away ? 0 : 1; run = on; } const go = (v, to) => v + cl(to - v, -dt / .9, dt / .9);
    dock = go(dock, away ? 0 : 1); run = go(run, on); PU.uShade.value.set(Room.busy ? Scene.film ? .82 * dock : .82 : 0, sm(0, 1, dock), sm(0, 1, run)); PU.uDeep.value.copy(PU.uTint.value).convertLinearToSRGB(); GU.uSolid.value = plain.matches ? .9 : 0;
    let n = 0; if (away && !seen) { GU.uN.value = 0; return; } seen = false;
    ptr.px += (ptr.x - ptr.px) * ease(16); ptr.py += (ptr.y - ptr.py) * ease(16); GU.uPtr.value.set(ptr.px, ptr.py, GU.uPtr.value.z + (ptr.on - GU.uPtr.value.z) * ease(7));
    for (const g of els) {
      const r = g.el.getBoundingClientRect(); if (!r.width || n === N) continue; let a = 1; for (const c of g.css) a *= c.opacity; if (a < .004) continue; seen = true;
      const w = r.width / 2, h = r.height / 2, R = g.css[0].borderTopLeftRadius, x = r.left + w, y = r.top + h, over = ptr.on && Math.abs(ptr.x - x) < w && Math.abs(ptr.y - y) < h; g.glow += ((over ? 1 + ptr.down : 0) - g.glow) * ease(over ? 12 : 6);
      GU.uBox.value[n].set(x, y, w, h); GU.uOpt.value[n++].set(Math.min(w, h, R.endsWith('%') ? 1e3 : parseFloat(R)), a, g.kind, g.glow);
      if (g.kind === BAR) {
        const main = g.el.querySelector('[aria-pressed=true]'); let fast = 0;
        drops.forEach((q, i) => {
          const b = i && g.el.querySelector('[aria-expanded=true]') || main, D = GU.uDrop.value[i]; q.big = (q.big || 0) + ((b ? 1 : 0) - (q.big || 0)) * ease(b ? 11 : 15); if (b) q.b = b; if (!q.b || !b && q.big < .06) { q.b = null; q.l = undefined; D.set(9e3, 0, 1, 1); return; }
          const s = q.b.getBoundingClientRect(), m = 2; glide(q, s.left - x + m, s.right - x - m, w - 4, dt); fast = Math.max(fast, Math.abs(q.u), Math.abs(q.v));
          const dw = (q.r - q.l) / 2, k = cl((s.width / 2 - m) / Math.max(dw, 4), .5, 1.4); D.set((q.l + q.r) / 2, y - s.top - s.height / 2, dw * (.55 + .45 * q.big), Math.max(1, (s.height / 2 - 1) * Math.pow(k, .3) * q.big));
          if (i && q.b === main && Math.abs(q.l - drops[0].l) + Math.abs(q.r - drops[0].r) < 1) D.x = 9e3;
        }); GU.uLift.value += (cl(fast / 1100) - GU.uLift.value) * ease(18);
      }
    }
    GU.uN.value = n; const s = _v.copy(U.uSun.value).transformDirection(cam.matrixWorldInverse), k = GU.uPtr.value.z * .5; GU.uSunD.value.set(s.x + k * (ptr.px / innerWidth - .5), s.y + k * (.5 - ptr.py / innerHeight)); if (GU.uSunD.value.lengthSq() < 1e-4) GU.uSunD.value.y = 1; GU.uSunD.value.normalize();
    const a = GU.uSky.value.copy(U.uAmb.value).convertLinearToSRGB(); a.multiplyScalar(1 / Math.max(.05, Math.sqrt(.21 * a.r * a.r + .72 * a.g * a.g + .07 * a.b * a.b)));
    const c = U.uSunC.value, m = Math.max(c.r, c.g, c.b, .001); GU.uGlint.value.setRGB(c.r / m * .5 + .5, c.g / m * .5 + .5, c.b / m * .5 + .5).multiplyScalar(.6 + .4 * sm(0, 1, m));
  }
  function draw(R3) {
    if (dead) return; const n = GU.uN.value; if (!n && live) return; let bad = false; if (!live) R3.debug.onShaderError = (gl, p, vs, f) => { bad = true; console.warn('glass', gl.getShaderInfoLog(vs), gl.getShaderInfoLog(f)); };
    quad.instanceCount = n * 2; GU.uDpx.value = R3.domElement.width / PU.uWin.value.x; R3.autoClear = false; R3.setRenderTarget(null); R3.render(scene, flat); R3.autoClear = true;
    if (!live) { R3.debug.onShaderError = null; live = !bad; dead = bad; if (bad) PU.uShade.value.set(0, 0, 0); body.classList.toggle('gl', live); }
  }
  return { step, draw };
})();
