// Lumi engine: light, snow, paint and play. Knows nothing about any one place.
// A place is a file that calls Lumi.place({...}); see the place files.
"use strict";
window.Lumi = (() => {
/* ---------- The stage. x is across, z is depth (bigger is nearer), y is height in screen units ---------- */
const W = 1920, H = 1080, G0 = 790, GK = .35, Z0 = -720, Z1 = 1160;
const groundY = z => G0 + z * GK, zAt = y => (y - G0) / GK, scaleAt = z => 1 + z / 1400;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SNOW = '#dfe8f4', SNOWS = new Set([SNOW, '#b9c8dd', '#eaf1fa', '#eef4fb']);
let gl, cv, V = { x: 0, y: 0, w: W, h: H }, par = 0, parT = 0, time = 0, scene, needView = true, res = 1;

/* ---------- Sheets: painted colour + shape (depth, facing) + glow, with the snow kept on a layer of its own ---------- */
class Sheet {
  constructor(w, h, o = {}) {
    this.w = w; this.h = h; this.ss = o.ss || 1; this.flip = 1; this.mip = !o.live; this.dirty = true; this.t = null;
    [this.a, this.g, this.e] = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = Math.ceil(w * this.ss); c.height = Math.ceil(h * this.ss); const x = c.getContext('2d'); x.scale(this.ss, this.ss); x.lineCap = x.lineJoin = 'round'; return x; });
    if (o.snow) this.over = new Sheet(w, h, { ss: o.ss });
  }
  clear() { for (const c of [this.a, this.g, this.e]) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); } this.dirty = true; return this; }
  geo(z, nx = 0, ny = 0) { return `rgb(${clamp((z + 1000) / 1060 * 255, 0, 255) | 0},${(nx * .5 + .5) * 255 | 0},${(ny * .5 + .5) * 255 | 0})`; }
  cut(p, w) { for (const c of [this.a, this.g, this.e]) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000'; if (w) { c.lineWidth = w; c.stroke(p); } else c.fill(p); c.globalCompositeOperation = 'source-over'; } this.dirty = true; }
  put(p, w, col, z, nx, ny, glow) {
    if (this.over) { if (SNOWS.has(col)) return this.over.put(p, w, col, z, nx, ny), this; this.over.cut(p, w); }
    const go = (c, s) => { if (w) { c.lineWidth = w; c.strokeStyle = s; c.stroke(p); } else { c.fillStyle = s; c.fill(p); } };
    go(this.a, col); go(this.g, this.geo(z, nx, ny)); if (glow) go(this.e, glow); else { this.e.globalCompositeOperation = 'destination-out'; go(this.e, '#000'); this.e.globalCompositeOperation = 'source-over'; }
    this.dirty = true; return this;
  }
  fill(p, col, z = 0, nx = 0, ny = 0, glow) { return this.put(p, 0, col, z, nx, ny, glow); }
  line(p, w, col, z = 0, nx = 0, ny = 0, glow) { return this.put(p, w, col, z, nx, ny, glow); }
  ink(p, w, col) { this.a.lineWidth = w; this.a.strokeStyle = col; this.a.stroke(p); return this; }
  wash(p, col) { this.a.fillStyle = col; this.a.fill(p); return this; }
  tint(p, col) { const c = (this.over || this).a; c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fill(p); c.globalCompositeOperation = 'source-over'; return this; }
  cover() { // small copy of the outline, for touch
    if (this.cov) return this.cov; const w = Math.max(4, Math.ceil(this.w / 3)), h = Math.max(4, Math.ceil(this.h / 3)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(this.a.canvas, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return this.cov = { w, h, a };
  }
  up() {
    if (!this.dirty) return; this.dirty = false; this.t ||= [0, 1, 2].map(() => gl.createTexture());
    [this.a, this.g, this.e].forEach((c, i) => {
      gl.bindTexture(gl.TEXTURE_2D, this.t[i]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, this.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (this.mip) gl.generateMipmap(gl.TEXTURE_2D);
    });
  }
}
const poly = (...p) => { const q = new Path2D(); p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); return q; };
const path = s => new Path2D(s), oval = (x, y, a, b = a, r = 0) => { const q = new Path2D(); q.ellipse(x, y, a, b, r, 0, 7); return q; }, box = (x, y, w, h, r = 0) => { const q = new Path2D(); q.roundRect(x, y, w, h, r); return q; };

/* ---------- Things: a sheet standing in the scene. The snow on it can be scooped and grows back ---------- */
class Thing {
  constructor(o) { Object.assign(this, { k: 1, px: .5, py: 1, sink: 6, fog: .6, em: 2.4, shadow: true, sway: 0, up: 0 }, o); const s = this.sheet; if (s.over) { const c = s.over.cover(); this.mask = { w: c.w, h: c.h, d: new Uint8Array(c.w * c.h).fill(255), dirty: true, full: true, t: null }; } }
  get y() { return groundY(this.z) + this.sink - this.up; }
  local(x, y) { const s = this.sheet; let u = (x - shift(this.z) - this.x) / (s.w * this.k); if (this.rot) { const a = -this.rot, dx = x - shift(this.z) - this.x, dy = y - this.y; u = (dx * Math.cos(a) - dy * Math.sin(a)) / (s.w * this.k); y = this.y + dx * Math.sin(a) + dy * Math.cos(a); } if (this.flip) u = -u; return [u + this.px, (y - this.y) / (s.h * this.k) + this.py]; }
  at(c, u, v) { return u < 0 || v < 0 || u >= 1 || v >= 1 ? 0 : c.a[(v * c.h | 0) * c.w + (u * c.w | 0)]; }
  solidAt(x, y) { const [u, v] = this.local(x, y); return this.at(this.sheet.cover(), u, v) > 110; }
  snowAt(x, y) { if (!this.mask) return false; const [u, v] = this.local(x, y), m = this.mask; return this.at(this.sheet.over.cover(), u, v) > 90 && m.d[(v * m.h | 0) * m.w + (u * m.w | 0)] > 120; }
  carve(x, y, r, add) { // take snow off (or put it back); returns how much moved
    const m = this.mask; if (!m) return 0; const c = this.sheet.over.cover(), [u, v] = this.local(x, y), cx = u * m.w, cy = v * m.h, R = r / this.k / 3, w = rnd(9); let n = 0;
    for (let j = Math.max(0, cy - R | 0); j <= Math.min(m.h - 1, cy + R); j++) for (let i = Math.max(0, cx - R | 0); i <= Math.min(m.w - 1, cx + R); i++) { const A = Math.atan2(j - cy, i - cx), q = Math.hypot(i - cx, (j - cy) * 1.35) / R * (1.18 + .16 * Math.sin(A * 3 + w) + .10 * Math.sin(A * 5 + w * 2)); if (q >= 1) continue; const k = j * m.w + i, o = m.d[k], t = add ? Math.min(255, o + 255 * (1 - q * q)) : Math.min(o, 255 * q * q * q); if (c.a[k] > 90) n += Math.abs(o - t) / 255; m.d[k] = t; }
    m.dirty = true; m.full = false; return n * 9 * this.k * this.k;
  }
  shake(x, y, f = 1) { // snow lets go in clumps and the whole thing sways
    if (!this.bend) return; this.bv = (this.bv || 0) + (Math.random() < .5 ? -1 : 1) * this.bend * f * 9; const s = this.sheet, m = this.mask; if (!m) return; const c = s.over.cover(), n = Math.round(9 * f); let got = 0;
    for (let i = 0, tries = 0; i < n && tries < 90; tries++) { const u = i < 2 ? (this.local(x, y)[0] + rnd(-.09, .09)) : rnd(), v = i < 2 ? (this.local(x, y)[1] + rnd(-.06, .06)) : rnd(.03, .97); if (this.at(c, u, v) < 90 || m.d[(v * c.h | 0) * c.w + (u * c.w | 0)] < 120) continue; i++; const X = this.x + ((this.flip ? 1 - u : u) - (this.flip ? 1 - this.px : this.px)) * s.w * this.k, Y = this.y + (v - this.py) * s.h * this.k, q = this.carve(X + shift(this.z), Y, rnd(.05, .1) * s.w * this.k); got += q; setTimeout(() => puff(X, groundY(this.z) - Y, this.z + 14, 9, 34, 9), i * 45); if (groundY(this.z) - Y < 900) setTimeout(() => dent(X, this.z + 26, 26 * scaleAt(this.z), -4, 0), 500 + i * 45); }
  }
  spring(dt) { if (!this.bend || calm) return; this.br = this.br || 0; this.bv = (this.bv || 0) + (-this.br * 46 - this.bv * 2.1) * dt; this.br += this.bv * dt; this.rot = this.br; }
  heal() { const m = this.mask; if (!m || m.full) return; let low = 255; for (let i = 0; i < m.d.length; i++) { const q = m.d[i]; if (q < 255) { m.d[i] = Math.min(255, q + 2); low = Math.min(low, m.d[i]); } } m.full = low === 255; m.dirty = true; }
  draw() { const o = { px: this.px, py: this.py, k: this.k, sz: this.z, z: this.flat ? this.z : undefined, flip: this.flip, em: this.em, fog: this.fog, sway: this.sway, rot: this.rot || 0, clip: this.clip ?? 1 }; draw(this.sheet, this.x, this.y, o); if (this.sheet.over) draw(this.sheet.over, this.x, this.y, { ...o, mask: this.mask }); this.extra && this.extra(); }
}
let things = [], lamps = [];
class Lamp { // a hanging light: it swings when touched, and some kinds go out for a while
  constructor(o) { Object.assign(this, { a: 0, v: 0, lit: 1, out: 0, len: 40, k: 1, tap: 'douse', range: 300, seed: rnd(9) }, o); this.t = new Thing({ sheet: this.sheet, x: 0, z: this.z, k: this.k, px: .5, py: this.py ?? 0, sink: 0, clip: 0, flat: 1, fog: 0 }); }
  place() { const [x, y] = this.at(); this.t.x = x; this.t.up = y; this.t.rot = this.a; this.t.em = 3.4 * this.lit; }
  step(dt) { if (held === this) { const [x, y] = this.at(), T = clamp(Math.atan2(-(ptr.x - x - shift(this.z)), Math.max(12, ptr.y - (groundY(this.z) - y))), -1.1, 1.1); this.v = (T - this.a) * 14; this.a += this.v * dt; } else { const w = 1500 / this.len; this.v += (-w * Math.sin(this.a) - this.v * .55 + (calm ? 0 : Math.sin(time * .7 + this.seed) * .22)) * dt; this.a += this.v * dt; } if (this.out > 0) { this.out -= dt; this.lit = Math.max(0, this.lit - dt * 7); if (this.out <= 0) this.lit = .05; } else this.lit = Math.min(1, this.lit + dt * (this.lit < .5 ? .5 : .9)); this.place(); }
  poke(f = 0) { this.v += f || (Math.random() < .5 ? -1 : 1) * 2.6; if (this.tap === 'douse' && this.out <= 0) { this.out = 20; const [x, y] = this.pos(); for (let i = 0; i < 9; i++) bits.push({ x, y, z: this.z + 4, vx: rnd(-8, 8), vy: rnd(18, 60), vz: 0, s: rnd(5, 10), l: rnd(.9, 1.8), t: 0, up: 1 }); } }
  pos() { const [x, y] = this.at(); return [x - Math.sin(this.a) * this.len, y - Math.cos(this.a) * this.len]; }
  hit(x, y) { const [a, b] = this.pos(); return Math.hypot(x - shift(this.z) - a, y - (groundY(this.z) - b)) < this.grab; }
  light() { const [x, y] = this.pos(), f = this.lit * flick(this.seed, this.lit < .9 ? .5 : .06); if (f > .02) light(x, y, this.z + 6, this.range, this.color.map(c => c * f), 0, this.cast ?? 1); }
}

/* ---------- Shaders ---------- */
const NL = 16, NB = 26;
const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform float uT; uniform vec4 uV; uniform int uN, uNS; uniform vec4 uLp[${NL}]; uniform vec4 uLc[${NL}];
uniform vec3 uAmb, uAur, uMoon; uniform int uNB; uniform vec4 uB[${NB}]; uniform sampler2D uHt, uSh;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 hash2(vec2 p){float n=hash(p);return vec2(n,hash(p+n+3.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float fb2(vec2 p){return .65*ns(p)+.35*ns(p*2.1+5.3);}
vec2 huv(vec2 p){return vec2(p.x/${W}.,(p.y-(${Z0}.))/${Z1 - Z0}.);}
float ht(vec2 p){return texture(uHt,huv(p)).r;}
float shade(vec3 P,vec3 L,float dist,int self){float s=1.;for(int j=0;j<uNB;j++){if(j==self)continue;vec3 o=uB[j].xyz-P;float t=dot(o,L);if(t<=0.||t>dist)continue;float r=uB[j].w;float q=sqrt(max(dot(o,o)-t*t,0.))/r;float w=.1+.3*clamp(t/420.,0.,1.);s*=smoothstep(1.-w,1.+w*.7,q);}return s;}
vec4 thrown(vec3 P){vec2 u=huv(P.xz);vec4 s=vec4(0);float a=hash(P.xz*.37)*6.28;for(int i=0;i<5;i++){a+=2.4;s+=texture(uSh,u+vec2(cos(a),sin(a))*(.4+float(i))*vec2(.0011,.0019));}return 1.-min(s/5.,1.)*.92;}
vec3 lit(vec3 P,vec3 N,float tr,int sh,int self){ // sh: 0 none, 1 balls, 2 balls and everything standing
  vec3 c=uAmb*(.6+.4*N.y)+uAur*(.2+.8*max(N.y,0.));vec3 M=normalize(vec3(-.55,.62,.3));float mo=max(dot(N,M),0.);if(sh>0&&mo>0.)mo*=mix(1.,shade(P,M,1e5,self),.8);c+=uMoon*mo;
  vec4 cs=sh==2?thrown(P):vec4(1);
  for(int i=0;i<uN;i++){vec3 d=uLp[i].xyz-P;float r=uLp[i].w,q=dot(d,d),L=sqrt(q)+.001;if(L>r*5.)continue;float hw=uLc[i].w,nl=dot(N,d)/L,k=max(nl*.9+.1,0.),s=1.;
    if(hw>0.){float dz=P.z-uLp[i].z;if(dz<-1.)continue;float sp=hw+max(dz,0.)*.42;float u=abs(d.x)/sp;s=smoothstep(1.15,.55,u)*(1.-.45*smoothstep(.13,.02,u)*step(4.,dz));}
    else if(hw<0.){float a=atan(d.z,d.x);s=.62+.38*sin(a*7.+sin(a*3.)*1.2);}
    if(i<uNS){s*=cs[i];if(sh>0&&k>0.&&hw>=0.)s*=shade(P,d/L,L,self);}
    float f=1./(1.+4.5*q/(r*r));f*=smoothstep(5.,2.5,L/r);c+=uLc[i].rgb*(k*s*f+tr*exp(-L/(r*.17)));}
  return c;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
`;
const QUAD = COMMON + `uniform vec4 uR,uQ;out vec2 vu,vw;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vu=c;vec2 l=(c-uQ.xy)*uR.zw;float s=sin(uQ.z),k=cos(uQ.z);vec2 w=uR.xy+vec2(l.x*k-l.y*s,l.x*s+l.y*k);vw=w;w.x+=uQ.w;gl_Position=vec4((w.x-uV.x)/uV.z*2.-1.,1.-(w.y-uV.y)/uV.w*2.,0,1);}`;
const GRID = [300, 230];
const FS = {
sheet: `in vec2 vu,vw;out vec4 o;uniform sampler2D uA,uG,uE,uM;uniform float uZ,uEm,uFog,uAl,uFx,uSway,uZc,uClip,uMk;uniform vec3 uFc;uniform vec2 uMs;
void main(){vec2 u=vu;u.x+=uSway*(1.-u.y)*sin(uT*.8+u.y*3.);if(uFx<0.)u.x=1.-u.x;vec4 a=texture(uA,u),g=texture(uG,u);if(a.a<.004)discard;vec3 e=texture(uE,u).rgb;g.rgb/=max(g.a,.01);
vec3 al=lin(a.rgb/a.a);float z=uZ>-9000.?uZ:g.r*1060.-1000.;vec3 N=vec3(g.gb*2.-1.,0);float al2=a.a;
if(uMk>.5){vec2 p=1.5/uMs;float m=texture(uM,u).r;float n=fb2(vw/7.)-.5;al2*=smoothstep(.42,.56,m+n*.4);if(al2<.01)discard;N.xy-=vec2(texture(uM,u+vec2(p.x,0)).r-texture(uM,u-vec2(p.x,0)).r,texture(uM,u-vec2(0,p.y)).r-texture(uM,u+vec2(0,p.y)).r)*1.1;
  float l=2.6;N.xy-=vec2(textureLod(uA,u+vec2(p.x,0)*2.,l).a-textureLod(uA,u-vec2(p.x,0)*2.,l).a,textureLod(uA,u-vec2(0,p.y)*2.,l).a-textureLod(uA,u+vec2(0,p.y)*2.,l).a)*.55;}
float nl=length(N.xy);if(nl>.96)N.xy*=.96/nl;N.x*=uFx;N.z=sqrt(max(.04,1.-dot(N.xy,N.xy)));
vec3 P=vec3(vw.x,${G0}.+uZc*${GK}-vw.y,z);if(uClip>.5)al2*=smoothstep(-2.5,3.5,P.y-ht(vec2(vw.x,uZc)));
vec2 np=vw/(uMk>.5?19.:13.);float b1=fbm(np);N=normalize(N+vec3(b1-fbm(np+vec2(.35,0)),fbm(np+vec2(0,.35))-b1,0)*(uMk>.5?.95:.45));
al*=.8+.4*fbm(vw/vec2(26.,11.));al=mix(al,al*vec3(1.16,.97,.86),fbm(vw/34.+9.));
vec3 c=al*lit(P,N,uMk>.5?.1:0.,0,-1)+lin(e)*uEm;c=mix(c,uFc,uFog*smoothstep(-200.,-1000.,uZc));o=vec4(c,1)*al2*uAl;}`,
sky: `in vec2 vu,vw;out vec4 o;uniform float uAu;uniform vec3 uS0,uS1;
float cur(vec2 p,float s){float w=fbm(vec2(p.x*1.2+s*7.3,uT*.022+s));float b=.2+.13*sin(p.x*2.1+s*2.4+w*5.)+.1*s;float y=p.y-b-w*.16;float ray=.35+.65*ns(vec2(p.x*46.+w*42.,uT*.2+s*9.));float fine=.75+.25*ns(vec2(p.x*160.+w*90.,uT*.35));
 float m=smoothstep(.22,.72,ns(vec2(p.x*1.25-uT*.017+s*4.,s*3.7+uT*.01)));return smoothstep(-.012,.05,y)*exp(-max(y,0.)*(5.5-s))*ray*fine*m;}
void main(){float y=(480.-vw.y)/760.;vec3 c=mix(uS1,uS0,smoothstep(-.05,.75,y));c*=.75+.6*fbm(vw/vec2(190.,90.)+uT*.004);
 for(int i=0;i<2;i++){vec2 g=vw/(i==0?17.:33.);vec2 id=floor(g),f=fract(g)-.5;vec2 h=hash2(id+float(i)*31.);if(h.x>.86){float d=length(f-(h-.5)*.6*vec2(1,.8));float tw=.6+.4*sin(uT*(1.+h.y*3.)+h.y*40.);c+=vec3(.8,.9,1.)*smoothstep(i==0?.12:.075,0.,d)*tw*(i==0?.3:.9)*smoothstep(.0,.25,y);}}
 float X=vw.x/1000.;for(int i=0;i<3;i++){float s=float(i);float v=cur(vec2(X,y),s);vec3 k=mix(vec3(.12,.95,.46),vec3(.44,.22,.85),smoothstep(.12,.62,y-.12*s));c+=k*v*uAu*(.62-.13*s);}
 c+=uAur*.5*exp(-abs(y-.1)*5.);o=vec4(c,1);}`,
ball: `in vec2 vu,vw;out vec4 o;uniform vec4 uC;uniform vec4 uP;uniform mat3 uRo;uniform int uI; // uP: free, glow, seed, packed
void main(){vec2 p=(vu*2.-1.)*1.08;vec3 D=uRo*vec3(p.x,-p.y,.2);float R=1.+(fb2(D.xy*2.3+D.z*1.7+uP.z)-.5)*.13;float l=length(p)/R;float px=1.6/uC.w;float a=smoothstep(1.+px*.4,1.-px,l);if(a<=0.)discard;l=min(l,.999);
 vec3 N=vec3(p.x/R,-p.y/R,sqrt(1.-l*l));vec3 T=uRo*N;float f=uC.w/15.;vec2 q=vec2(T.x+T.z*.7,T.y-T.z*.5)*f+uP.z*9.;float b=fbm(q);vec2 dn=vec2(b-fbm(q+vec2(.3,0)),b-fbm(q+vec2(0,.3)));
 vec3 M=normalize(N+(vec3(dn.x,dn.y,0)*uRo)*1.3);vec3 P=uC.xyz+N*uC.w;float g=P.y-ht(P.xz);if(uP.w<.5)a*=smoothstep(-2.,2.5,g+(b-.5)*7.);float ao=mix(1.,.5+.5*smoothstep(0.,.6*uC.w,g),1.-uP.w);
 vec3 c=vec3(.86,.9,.97)*(lit(P,M,.06+uP.y,1,uI)+(uAmb+uMoon)*.45*(.6+.4*M.y))*ao;c*=.86+.28*b;o=vec4(c,1)*a;}`,
ground: `in vec3 vg;out vec4 o;uniform vec3 uFc;
void main(){vec2 p=vg.xz;float e=4.;float h=ht(p),hx=ht(p+vec2(e,0))-ht(p-vec2(e,0)),hz=ht(p+vec2(0,e*1.6))-ht(p-vec2(0,e*1.6));float s=1.+p.y/1400.;
 vec2 q=p/vec2(52.,74.)/s,q2=p/vec2(13.,20.)/s;float b=fbm(q),c0=fb2(q2);vec3 N=normalize(vec3(-hx/(2.*e)*1.5+(b-fbm(q+vec2(.2,0)))*.75+(c0-fb2(q2+vec2(.35,0)))*.16,1.,-hz/(3.2*e)*1.7+(b-fbm(q+vec2(0,.2)))*.75+(c0-fb2(q2+vec2(0,.35)))*.16));
 vec3 P=vec3(p.x,h,p.y);float ao=1.;for(int j=0;j<uNB;j++){float m=length((uB[j].xyz-P)*vec3(1,1,.8))/uB[j].w;ao*=1.-.5*smoothstep(1.5,.8,m);}
 float hol=clamp((h-(ht(p+vec2(26,0))+ht(p-vec2(26,0))+ht(p+vec2(0,36))+ht(p-vec2(0,36)))*.25)*.05,-.35,.12);
 vec3 al=mix(vec3(.80,.86,.97),vec3(.95,.92,.93),fbm(p/vec2(170.,240.)));vec3 c=al*lit(P,N,.03,2,-1)*ao*(1.+hol);c=mix(c,uFc,.8*smoothstep(-200.,-1000.,p.y));o=vec4(c,1);}`,
smoke: `in vec2 vu,vw;out vec4 o;uniform vec4 uC;
void main(){float y=1.-vu.y;float x=(vu.x-.5)*2.;float dr=y*y*.55+sin(uT*.35+uC.x)*.12*y;float w=.07+.5*y;float n=fbm(vec2(vu.x*4.+uC.x,vu.y*5.+uT*.42)),n2=fbm(vec2(vu.x*9.-uT*.06,vu.y*9.+uT*.7+uC.x));float d=smoothstep(w,w*.1,abs(x-dr+(n-.5)*.7*y))*smoothstep(.28,.72,n*.6+n2*.4+.22*(1.-y))*smoothstep(1.,.45,y)*smoothstep(0.,.05,y);
 vec3 c=vec3(.75,.8,.9)*(uAmb*2.+uAur*.9+uMoon*.9)+vec3(1.,.5,.2)*.35*exp(-y*9.);o=vec4(c,1)*d*.75;}`,
shadow: `in vec2 vs;in float vk;out vec4 o;uniform sampler2D uA,uM;uniform float uMk,uFx;void main(){vec2 u=vs;if(uFx<0.)u.x=1.-u.x;float a=texture(uA,u).a;if(uMk>.5)a*=smoothstep(.4,.6,texture(uM,u).r);o=vec4(a);}`,
dot: `in vec4 vc;in float vk;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float a=smoothstep(1.,.15,length(p));vec3 c=vc.rgb/max(vc.a,.001);c=c/(c+.6)*1.25;o=vec4(pow(c,vec3(.6)),1)*vc.a*a;}`,
blur: `in vec2 vu;out vec4 o;uniform sampler2D uA;uniform vec2 uD;uniform float uTh;
void main(){vec3 s=vec3(0);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)/9.);vec3 c=min(texture(uA,vu+uD*float(i)).rgb,vec3(9));if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,uTh*3.,l);}s+=c*k;w+=k;}o=vec4(s/w,1);}`,
tone: `in vec2 vu;out vec4 o;uniform sampler2D uA,uG,uE;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uA,vu).rgb+texture(uG,vu).rgb*.42+texture(uE,vu).rgb*.6;vec2 q=vu-.5;c*=1.-dot(q,q)*.7;c=aces(c*1.12);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.18);c+=vec3(.012,.004,.03)*(1.-l);o=vec4(c,1);}`,
flow: `in vec2 vu;out vec4 o;uniform sampler2D uA;uniform vec2 uD;
float L(vec2 u){return dot(textureLod(uA,u,2.).rgb,vec3(.35,.5,.15));}
void main(){vec2 d=uD;float a=L(vu+d*vec2(-1,-1)),b=L(vu+d*vec2(0,-1)),c=L(vu+d*vec2(1,-1)),e=L(vu+d*vec2(-1,0)),f=L(vu+d*vec2(1,0)),g=L(vu+d*vec2(-1,1)),h=L(vu+d*vec2(0,1)),i=L(vu+d);float x=c+2.*f+i-a-2.*e-g,y=g+2.*h+i-a-2.*b-c;o=vec4(x*x,y*y,x*y,1)*4.;}`,
// Every frame is repainted as overlapping brush strokes: broad ones first, then finer ones only where there is detail.
paint: `in vec2 vu;out vec4 o;uniform vec2 uMix;uniform sampler2D uA,uG;uniform vec2 uD;uniform float uS;
vec3 col;float hgt;
void layer(vec2 p,float S,float lod,float need,float seed){vec2 cell=floor(p/S);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 id=cell+vec2(i,j);vec2 h=hash2(id+seed),h2=hash2(id*1.7+seed+11.);vec2 c=(id+.5+(h-.5)*.8)*S;vec2 u=c/uD;
  vec3 k=textureLod(uA,u,lod).rgb;float on=1.;if(need>0.){vec3 w=textureLod(uA,u,lod+1.7).rgb;on=smoothstep(need*.45,need,length(k-w)+h2.x*need*.32);if(on<=.02)continue;}
  vec3 J=textureLod(uG,u,0.).rgb;float A=J.r-J.g,B=2.*J.b,m=sqrt(A*A+B*B);float wy=uV.y+(1.-u.y)*uV.w;float def=wy<430.?1.45+.5*sin(u.x*7.)+(h.x-.5)*.5:(ns(u*vec2(5.,9.)+seed)-.5)*1.1;float an=.5*atan(B,A)+1.5708;float t=smoothstep(.0015,.02,m);vec2 dir=normalize(mix(vec2(cos(def),sin(def)),vec2(cos(an),sin(an))*sign(cos(an-def)+.0001),t));float ja=(h2.y-.5)*.55;dir=mat2(cos(ja),sin(ja),-sin(ja),cos(ja))*dir;
  vec2 q=p-c;q=vec2(dot(q,dir),dot(q,vec2(-dir.y,dir.x)))/S;q.y+=q.x*q.x*(h.y-.5)*.5;float len=.98,wid=.34+.16*h2.x;float br=ns(vec2(q.x*2.2+h.x*40.,q.y*19.+h.y*60.));float edge=smoothstep(len,len*.62,abs(q.x)+br*.22)*smoothstep(wid,wid*.72,abs(q.y)+br*.05);float a=edge*on*smoothstep(-.1,.35,br+.45-abs(q.x)*.5);if(a<=.003)continue;
  float v=(h.x-.5);k*=1.+v*.17+(br-.5)*.13;k+=vec3(.030,.004,-.026)*(h2.y-.5)*1.5*smoothstep(.02,.3,k.b);col=mix(col,k,a);hgt=mix(hgt,.35+br*.5+.3*(1.-abs(q.y)/wid),a);}}
void main(){vec2 p=vu*uD;col=textureLod(uA,vu,3.5).rgb;hgt=.3;layer(p,uS*4.2,3.3,0.,1.);layer(p,uS*2.1,2.1,.022,7.);layer(p,uS*1.1,.9,.026,13.);layer(p,uS*.58,0.,.034,29.);vec3 s0=textureLod(uA,vu,0.).rgb;float dt=smoothstep(.015,.11,length(s0-textureLod(uA,vu,2.6).rgb));float k=mix(uMix.x,uMix.y,dt);o=vec4(mix(s0,col,k),mix(.45,hgt,k));}`,
varnish: `in vec2 vu;out vec4 o;uniform sampler2D uA;uniform vec2 uD;uniform float uS;
void main(){vec2 d=1./uD;vec4 c=texture(uA,vu);float x=texture(uA,vu+vec2(d.x,0)).a-texture(uA,vu-vec2(d.x,0)).a,y=texture(uA,vu+vec2(0,d.y)).a-texture(uA,vu-vec2(0,d.y)).a;vec2 w=vu*uD/uS;float we=sin(w.x*3.1)*sin(w.y*3.1);float l=(-x*.7+y*.75);float b=dot(c.rgb,vec3(.33));vec3 k=c.rgb*(1.+l*.42+we*.018)+max(l,0.)*.05*(.3+b);k+=(hash(gl_FragCoord.xy)-.5)*.012;o=vec4(k,1);}`
};
const GROUND = COMMON + `uniform float uPar;uniform vec2 uZr;out vec3 vg;void main(){ivec2 n=ivec2(${GRID[0]},${GRID[1]});int t=gl_VertexID/6,k=gl_VertexID%6;ivec2 c=ivec2(t%n.x,t/n.x);ivec2 o=k==0?ivec2(0,0):k==1||k==3?ivec2(1,0):k==2||k==5?ivec2(0,1):ivec2(1,1);vec2 f=vec2(c+o)/vec2(n);
 float x=uV.x-20.+f.x*(uV.z+40.),z=mix(uZr.x,uZr.y,f.y);vec2 p=vec2(x,z);float h=ht(p);vg=vec3(x,h,z);float y=${G0}.+z*${GK}-h;float X=x+uPar*(z+1000.)/1000.;gl_Position=vec4((X-uV.x)/uV.z*2.-1.,1.-(y-uV.y)/uV.w*2.,0,1);}`;
const SHADOW = COMMON + `uniform vec4 uR,uQ,uL;uniform float uZc;out vec2 vs;out float vk; // the sheet's outline thrown on the ground, away from the light
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vs=c;vec2 l=(c-uQ.xy)*uR.zw;float s=sin(uQ.z),k=cos(uQ.z);vec2 w=uR.xy+vec2(l.x*k-l.y*s,l.x*s+l.y*k);float y=max(${G0}.+uZc*${GK}-w.y,-6.);float q=(uL.y-y);float X=uL.x*q+(w.x-uL.x)*uL.y,Z=uL.z*q+(uZc-uL.z)*uL.y;vk=q;gl_Position=vec4(X/${W / 2}.-q,(Z-(${Z0}.)*q)/${(Z1 - Z0) / 2}.-q,0,q);}`;
const FLAKE = COMMON + `uniform vec4 uF,uK;uniform float uPx;out vec4 vc;out float vk;
void main(){float i=float(gl_VertexID);vec2 h=hash2(vec2(i*.731+uF.x,i*.137+2.));vec2 g=hash2(h*91.7+uF.x);float sp=uF.z*(.65+.7*g.x);float X=h.x*uV.z*1.1+uT*uK.y*(.5+g.y)+sin(uT*(.35+g.x)+g.y*40.)*18.*(uF.y/4.);float Y=h.y*uV.w*1.05+uT*sp;vec2 w=vec2(uV.x-uV.z*.05+mod(X,uV.z*1.1),uV.y-uV.w*.025+mod(Y,uV.w*1.05));
 vec3 P=vec3(w.x,${G0}.+uF.w*${GK}-w.y,uF.w);vec3 c=(uAmb*2.2+uAur+uMoon*2.);for(int k=0;k<uN;k++){vec3 d=uLp[k].xyz-P;d.z*=.5;float r=uLp[k].w*.8;c+=uLc[k].rgb*.75/(1.+7.*dot(d,d)/(r*r));}
 vc=vec4(c*.9,1)*uK.x*(.5+.5*g.y);vk=1.;gl_PointSize=max(1.4,uF.y*(.6+.8*g.x)*uPx);gl_Position=vec4((w.x-uV.x)/uV.z*2.-1.,1.-(w.y-uV.y)/uV.w*2.,0,1);}`;
const BIT = COMMON + `layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;uniform float uPx;out vec4 vc;out float vk;
void main(){vec3 P=vec3(aP.x,${G0}.+aP.w*${GK}-aP.y,aP.w);vec3 c=aC.rgb*(uAmb*2.+uAur+uMoon*2.);for(int k=0;k<uN;k++){vec3 d=uLp[k].xyz-P;float r=uLp[k].w;c+=aC.rgb*uLc[k].rgb*.8/(1.+4.*dot(d,d)/(r*r));}
 vc=vec4(c,1)*aC.a;vk=1.;gl_PointSize=max(1.,aP.z*uPx);gl_Position=vec4((aP.x-uV.x)/uV.z*2.-1.,1.-(aP.y-uV.y)/uV.w*2.,0,1);}`;
const progs = {};
function prog(name, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, COMMON + fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(name + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(name + ' link: ' + gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); } progs[name] = { p, u, frame: -1 };
}

/* ---------- Light ---------- */
let lights = [], casters = [], frame = 0, nCast = 0; const Lp = new Float32Array(NL * 4), Lc = new Float32Array(NL * 4), Bb = new Float32Array(NB * 4);
const flick = (s, a = .08) => calm ? 1 : 1 + a * (Math.sin(time * 9.1 + s * 5) * .4 + Math.sin(time * 5.3 + s * 11) * .35 + Math.sin(time * 14.7 + s * 3) * .25);
let mood = { amb: [.02, .03, .06], moon: [.03, .04, .07], aur: [0, 0, 0], fog: [.02, .04, .07], s0: [.004, .009, .025], s1: [.02, .05, .08], aurora: 1 };
// x, height above the ground, depth, reach, colour; half-width makes it a window; cast makes everything standing throw a shadow
const light = (x, y, z, r, c, hw = 0, cast = 0) => lights.push({ p: [x, y, z, r], c: [...c, hw], cast, w: (c[0] + c[1]) * r });
function use(name) {
  const g = progs[name]; gl.useProgram(g.p); if (g.frame === frame) return g.u; g.frame = frame; const u = g.u;
  u.uT && gl.uniform1f(u.uT, calm && name !== 'flake' ? 0 : time); u.uV && gl.uniform4f(u.uV, V.x, V.y, V.w, V.h); u.uN && gl.uniform1i(u.uN, lights.length); u.uNS && gl.uniform1i(u.uNS, nCast); u.uLp && gl.uniform4fv(u.uLp, Lp); u.uLc && gl.uniform4fv(u.uLc, Lc);
  u.uAmb && gl.uniform3fv(u.uAmb, mood.amb); u.uAur && gl.uniform3fv(u.uAur, mood.aur); u.uMoon && gl.uniform3fv(u.uMoon, mood.moon); u.uNB && gl.uniform1i(u.uNB, casters.length); u.uB && gl.uniform4fv(u.uB, Bb); u.uHt && gl.uniform1i(u.uHt, 3); u.uSh && gl.uniform1i(u.uSh, 4); u.uM && gl.uniform1i(u.uM, 5);
  u.uA && gl.uniform1i(u.uA, 0); u.uG && gl.uniform1i(u.uG, 1); u.uE && gl.uniform1i(u.uE, 2); u.uFc && gl.uniform3fv(u.uFc, mood.fog); return u;
}
const tri = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4), tex = t => t.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
const shift = z => par * (z + 1000) / 1000;
function maskTex(m) { gl.activeTexture(gl.TEXTURE5); if (!m.t) { m.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, m.t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); m.dirty = true; } else gl.bindTexture(gl.TEXTURE_2D, m.t); if (m.dirty) { m.dirty = false; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, m.w, m.h, 0, gl.RED, gl.UNSIGNED_BYTE, m.d); } }
function draw(s, x, y, o = {}) {
  gl.activeTexture(gl.TEXTURE0); s.up(); const u = use('sheet'), k = o.k ?? 1; tex(s.t); if (o.mask) { maskTex(o.mask); gl.uniform2f(u.uMs, o.mask.w, o.mask.h); } gl.uniform1f(u.uMk, o.mask ? 1 : 0);
  const px = o.flip ? 1 - (o.px ?? .5) : o.px ?? .5; gl.uniform4f(u.uR, x, y, s.w * k, s.h * k); gl.uniform4f(u.uQ, px, o.py ?? 1, o.rot || 0, shift(o.sz ?? o.z ?? 0)); gl.uniform1f(u.uZ, o.z ?? -9999); gl.uniform1f(u.uZc, o.sz ?? o.z ?? 0); gl.uniform1f(u.uClip, o.clip || 0); gl.uniform1f(u.uEm, o.em ?? 2.4); gl.uniform1f(u.uFog, o.fog ?? 1); gl.uniform1f(u.uAl, o.al ?? 1); gl.uniform1f(u.uFx, o.flip ? -1 : 1); gl.uniform1f(u.uSway, calm ? 0 : o.sway || 0); tri();
}
function quad(name, x, y, w, h, set) { const u = use(name); gl.uniform4f(u.uR, x, y, w, h); gl.uniform4f(u.uQ, 0, 0, 0, 0); set && set(u); tri(); }

/* ---------- The snowfield: one surface from the cabins to your feet ---------- */
const NX = 384, NZ = 240, CX = W / NX, CZ = (Z1 - Z0) / NZ, h = new Float32Array(NX * NZ), h0 = new Float32Array(NX * NZ); let hTex, hDirty = true, healRow = 0;
const surf = (x, z) => { const u = clamp(x / CX - .5, 0, NX - 1.01), v = clamp((z - Z0) / CZ - .5, 0, NZ - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i; return mix(mix(h[k], h[k + 1], a), mix(h[k + NX], h[k + NX + 1], a), b); };
// push the snow down by amt, or up if amt is negative; ring throws a little of it to the sides
function dent(x, z, r, amt, ring = 0, max = 34) { const R = r * (1 + ring), a = Math.max(0, (x - R) / CX | 0), b = Math.min(NX - 1, (x + R) / CX | 0), c = Math.max(0, (z - R * 1.5 - Z0) / CZ | 0), d = Math.min(NZ - 1, (z + R * 1.5 - Z0) / CZ | 0); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const q = Math.hypot((i + .5) * CX - x, ((j + .5) * CZ + Z0 - z) / 1.5) / r, k = j * NX + i; if (q < 1) h[k] = clamp(h[k] - amt * (1 - q * q) ** 1.5, h0[k] - max, h0[k] + 46); else if (ring && q < 1 + ring) h[k] = Math.min(h0[k] + 14, h[k] + amt * .22 * Math.sin((q - 1) / ring * Math.PI)); } hDirty = true; }
let bits = [], splats = [];
function puff(x, y, z, n, sp = 90, sz = 6) { for (let i = 0; i < n && bits.length < 420; i++) { const a = rnd(Math.PI * 2), v = rnd(.2, 1) * sp; bits.push({ x, y, z, vx: Math.cos(a) * v, vy: rnd(.2, 1) * sp, vz: Math.sin(a) * v * .8, s: rnd(.5, 1.3) * sz * scaleAt(z), l: rnd(.5, 1.1), t: 0 }); } }
const footprint = (x, z, r = 5) => dent(x, z, Math.max(r * scaleAt(z) * 1.5, 7), 8 * scaleAt(z), .5, 16);

/* ---------- Balls, snowmen, snow lanterns ---------- */
let balls = [], candles = [], held = null, tray = null, bid = 1; const ptr = { x: 960, y: 500, vx: 0, vy: 0, down: false };
const LR = 15, SLOTS = []; [[8, 39, 0], [6, 28.5, 1], [4, 17, 2], [1, 0, 3]].forEach(([n, r, l]) => { for (let i = 0; i < n; i++) { const a = (i + l * .5) / n * Math.PI * 2 + .3; SLOTS.push([Math.cos(a) * r, 11 + l * 21, Math.sin(a) * r * 1.35]); } });
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], mul = (a, b) => { const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o.push(a[r] * b[c * 3] + a[r + 3] * b[c * 3 + 1] + a[r + 6] * b[c * 3 + 2]); return o; };
function roll(b, dx, dz) { const R = Rad(b), a = dx / R, c = dz * .8 / R, s1 = Math.sin(a), k1 = Math.cos(a), s2 = Math.sin(c), k2 = Math.cos(c); b.m = mul(b.m, [k1, s1, 0, -s1, k1, 0, 0, 0, 1]); b.m = mul(b.m, [1, 0, 0, 0, k2, -s2, 0, s2, k2]); }
const Rad = b => b.r * scaleAt(b.z), mk = (x, z, r, o = {}) => { const b = { id: bid++, x, z, y: 0, vx: 0, vy: 0, vz: 0, r, m: I3, seed: rnd(20), on: null, lan: null, dress: 0, hat: Math.random() * 3 | 0, ...o }; if (o.y === undefined) b.y = surf(x, z) + Rad(b) * .8; balls.push(b); return b; };
const sy = b => groundY(b.z) - b.y, above = b => balls.find(o => o.on === b), foot = b => { while (b.on) b = b.on; return b; }, tower = b => { const s = []; for (let c = foot(b); c; c = above(c)) s.push(c); return s; };
const freeSlot = c => { for (let i = 0; i < SLOTS.length; i++) if (!balls.some(b => b.lan === c && b.slot === i)) return i; return -1; };
function drop(b) { const k = above(b); if (k) { k.on = null; k.dress = 0; k.vx = rnd(-40, 40); k.vz = rnd(10, 50); drop(k); } }
function toLantern(b, reach = 170) { if (b.r > 34) return false; let best = null, bd = reach; for (const c of candles) { const d = Math.hypot(b.x - c.x, (b.z - c.z) * .6); if (d < bd && freeSlot(c) >= 0) bd = d, best = c; } if (!best) return false; b.lan = best; b.slot = freeSlot(best); b.fly = 0; b.f = [b.x, b.y, b.z, b.r]; b.on = null; return true; }
function stackOn(b, o) { const t = tower(o); if (t.length >= 4) { for (const q of t) { q.on = null; q.dress = 0; q.vx = rnd(-240, 240); q.vz = rnd(-80, 160); q.vy = rnd(0, 160); } puff(o.x, o.y, o.z, 40, 160); return false; } b.on = o; b.vx = b.vy = b.vz = 0; b.thrown = 0; puff(o.x, o.y + Rad(o) * .8, o.z + 6, 9, 50); return true; }
const topFor = (x, y, b) => { let best = null, bd = 1e9; for (const o of balls) { if (o === b || o.lan || above(o) || o === held || foot(o) === b) continue; const R = Rad(o), dx = Math.abs(x - shift(o.z) - o.x), Y = sy(o); if (dx < R * 1.05 && y < Y + R * .55 && y > Y - R * 1.2 - b.r * 2.4 && b.r < o.r * 1.3) { const d = dx + Math.abs(y - (Y - R)); if (d < bd) bd = d, best = o; } } return best; };
function aim(b) { // where in the scene is the hand?
  const x = clamp(ptr.x, V.x + 10, V.x + V.w - 10), o = topFor(x, ptr.y, b); if (o) return { x: o.x, z: o.z + 2, y: o.y + (Rad(o) + b.r * scaleAt(o.z)) * .84 + 10, o };
  let z = zAt(ptr.y + b.r * .8); z = clamp(zAt(ptr.y + b.r * .8 * scaleAt(clamp(z, Z0, Z1))), Z0, zMax()); const X = q => x - shift(q);
  for (const t of blocks) if (z < t.z + 14 && t.solidAt(ptr.x, ptr.y)) { const q = t.z + 26 + b.r; return { x: X(q), z: q, y: Math.max(groundY(q) - ptr.y, surf(X(q), q) + b.r * .8), wall: t }; }
  if (z < -600) { const q = -600; return { x: X(q), z: q, y: Math.max(groundY(q) - ptr.y, 0), sky: 1 }; } return { x: X(z), z, ground: 1 };
}
let blocks = []; const zMax = () => Math.min(Z1 - 20, zAt(V.y + V.h) - 30);
function burst(b, t) { // a thrown ball meets something
  b.dead = 1; puff(b.x, b.y, b.z + 8, 30, 130, 7); const Y = sy(b); if (t) { t.carve && t.mask && t.carve(b.x + shift(t.z), Y, Rad(b) * 2.6, 1); splats.push({ x: b.x, y: Y, z: t.z + 1.5, r: Rad(b) * 1.5, t: 0, a: rnd(6) }); if (splats.length > 14) splats.shift(); t.bend && t.shake(b.x + shift(t.z), Y, .8); t.onhit && t.onhit(b); }
}
function step(dt) {
  for (let q = 0; q < 6; q++) { healRow = (healRow + 1) % NZ; for (let i = 0, k = healRow * NX; i < NX; i++, k++) { const d = h0[k] - h[k]; if (d) { h[k] = Math.abs(d) < .05 ? h0[k] : h[k] + d * .022; hDirty = true; } } }
  for (const l of lamps) l.step(dt); for (const t of things) t.bend && t.spring(dt);
  for (const c of candles) { if (c !== tray) { const s = surf(c.x, c.z); c.vy = (c.vy || 0) - 1500 * dt; c.y = Math.max(s, (c.y ?? s) + c.vy * dt); if (c.y === s) c.vy = 0; } const n = balls.filter(b => b.lan === c && b.fly >= 1).length; c.glow = mix(c.glow ?? 0, .6 + .5 * n / SLOTS.length + (n === SLOTS.length ? .4 : 0), Math.min(1, dt * 2)); if (n === SLOTS.length && !c.done) { c.done = 1; c.glow = 2.4; } if (n < SLOTS.length) c.done = 0; }
  for (const b of balls) {
    const s = scaleAt(b.z), R = b.r * s;
    if (b.lan) { if (b.lan.lost) { b.lan = null; b.vy = 0; continue; } const q = SLOTS[b.slot], c = b.lan, k = scaleAt(c.z); b.fly = Math.min(1, b.fly + dt * 3); const t = ease(b.fly), tx = c.x + q[0] * k, tz = c.z + q[2] * k, ty = c.y + q[1] * k; if (b.fly < 1) { b.x = mix(b.f[0], tx, t); b.z = mix(b.f[2], tz, t); b.y = mix(b.f[1], ty, t) + Math.sin(t * Math.PI) * 70; b.r = mix(b.f[3], LR, t); if (b.fly > .97) puff(tx, ty, tz, 2, 30, 4); } else { b.x = tx; b.y = ty; b.z = tz; b.r = LR; } continue; }
    if (b === held) {
      const A = aim(b), k = 1 - Math.exp(-dt * (20 - b.r * .1)), ox = b.x, oz = b.z, oy = b.y; b.over = A.o; b.x += (A.x - b.x) * k; b.z += (A.z - b.z) * k; const G = surf(b.x, b.z) + b.r * scaleAt(b.z) * .78, ty = A.ground ? G : Math.max(A.y, G); b.y += (ty - b.y) * k; if (b.y < G) b.y = G; const dx = b.x - ox, dz = b.z - oz, m = Math.hypot(dx, dz * .7); b.vx = mix(b.vx, dx / dt, .3); b.vz = mix(b.vz, dz / dt, .3); b.vy = mix(b.vy, (b.y - oy) / dt, .3);
      if (m > .15 && b.y < G + 5) { roll(b, dx, dz); const w = Math.min(m, 50) / s; if (b.r < 82) b.r += w * (b.r < 36 ? .046 : .027) * (h[clamp((b.z - Z0) / CZ | 0, 0, NZ - 1) * NX + clamp(b.x / CX | 0, 0, NX - 1)] > h0[clamp((b.z - Z0) / CZ | 0, 0, NZ - 1) * NX + clamp(b.x / CX | 0, 0, NX - 1)] - 22 ? 1 : .15); dent(b.x, b.z, R * .8, Math.min(5, m * .12 + .3), .35, 9 + R * .22); if (Math.random() < m * .03) puff(b.x - dx, b.y - R * .7, b.z, 1, 60); } continue;
    }
    if (b.on) { const o = b.on; b.x = mix(b.x, o.x + Math.sin(b.seed * 9) * Rad(o) * .06, Math.min(1, dt * 14)); b.z = mix(b.z, o.z + 1.5, Math.min(1, dt * 14)); b.y = mix(b.y, o.y + (Rad(o) + R) * .8, Math.min(1, dt * 14)); b.vx = b.vy = b.vz = 0; continue; }
    const pz = b.z; b.vy -= 1500 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; const G = surf(b.x, b.z), rest = G + R * .78;
    if (b.thrown) { for (const l of lamps) if (Math.abs(b.z - l.z) < 60 && l.hit(b.x + shift(b.z), sy(b))) { l.poke(clamp(b.vx / 90, -7, 7) || 4); burst(b); break; } if (b.dead) continue; const list = things.concat(...acts.map(a => a.things ? a.things() : [])); for (const t of list) if (t.z <= pz && t.z > b.z - 4 && t.solidAt && t.z > -900 && (t.solidAt(b.x + shift(t.z), sy(b)) || t.snowAt(b.x + shift(t.z), sy(b)))) { b.z = t.z + 4; if (b.r < 36) burst(b, t); else { b.vz *= -.25; b.vx *= .4; puff(b.x, b.y, b.z, 20, 90); t.onhit && t.onhit(b); } break; } if (b.dead) continue; }
    if (b.y < rest) { const v = Math.hypot(b.vx, b.vy, b.vz); if (b.thrown && v > 620 && b.r < 30) { burst(b); dent(b.x, b.z, R * 2.2, -R * .3); continue; } if (b.vy < -160) { puff(b.x, G + 4, b.z + 4, Math.min(22, b.r / 3), 80); dent(b.x, b.z, R * .85, Math.min(12, -b.vy * .012), .4); } b.y = rest; b.vy *= -.1; b.thrown = 0; b.vx += (surf(b.x - 12, b.z) - surf(b.x + 12, b.z)) / 24 * 620 * dt; b.vz += (surf(b.x, b.z - 16) - surf(b.x, b.z + 16)) / 32 * 620 * dt; const f = Math.exp(-dt * 2.4); b.vx *= f; b.vz *= f; if (Math.hypot(b.vx, b.vz) < 12) b.vx = b.vz = 0; else { roll(b, b.vx * dt, b.vz * dt); if (Math.hypot(b.vx, b.vz) > 40) dent(b.x, b.z, R * .7, .8, .35, 10); } } else if (b.vx || b.vz) roll(b, b.vx * dt, b.vz * dt);
    if (b.x < V.x + R * .5) { b.x = V.x + R * .5; b.vx = Math.abs(b.vx) * .3; } if (b.x > V.x + V.w - R * .5) { b.x = V.x + V.w - R * .5; b.vx = -Math.abs(b.vx) * .3; } if (b.z > zMax()) { b.z = zMax(); b.vz = -Math.abs(b.vz) * .3; } if (b.z < -610) { b.z = -610; b.vz = Math.abs(b.vz) * .2; }
    for (const t of blocks) if (b.z < t.z + R * .9 && b.z > t.z - 130 && b.y < 150 * t.k && b.x > t.x0 && b.x < t.x1) { b.z = t.z + R * .9; b.vz = Math.abs(b.vz) * .25; }
  }
  for (const b of balls) if (b.dead) drop(b); balls = balls.filter(b => !b.dead);
  for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
    const a = balls[i], b = balls[j]; if (a.on === b || b.on === a || (a.lan && b.lan)) continue; const dx = b.x - a.x, dy = b.y - a.y, dz = (b.z - a.z) * .85, d = Math.hypot(dx, dy, dz) || 1, m = (Rad(a) + Rad(b)) * .9; if (d >= m) continue; const s = a.r < b.r ? a : b, o = s === a ? b : a;
    if (s.thrown && s.r < 30 && s !== held) { burst(s); if (above(o) || o.on) { const t = tower(o); t[t.length - 1].wob = 1; } continue; }
    if (s !== held && o !== held && !s.on && !s.lan && !o.lan && s.y > o.y + Rad(o) * .5 && !above(o) && s.vy <= 0 && s.r < o.r * 1.3) { if (stackOn(s, o)) continue; }
    const wa = a === held || a.on || a.lan || above(a) ? 0 : b.r, wb = b === held || b.on || b.lan || above(b) ? 0 : a.r, w = wa + wb; if (!w) continue; const p = (m - d) / d; if (wa) { a.x -= dx * p * wa / w; a.z -= dz * p * wa / w; a.vx -= dx * p * 3; a.vz -= dz * p * 3; } if (wb) { b.x += dx * p * wb / w; b.z += dz * p * wb / w; b.vx += dx * p * 3; b.vz += dz * p * 3; }
  }
  for (const p of bits) { p.t += dt; if (!p.up) p.vy -= 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (!p.up && p.y < surf(p.x, p.z) - 2) p.t = 9; } bits = bits.filter(p => p.t < p.l); for (const s of splats) s.t += dt; splats = splats.filter(s => s.t < 45);
}

/* ---------- Surprises ---------- */
let acts = [], nextAct = 4, last = '', healT = 0;
const fire = (n, arg) => { const e = scene.events[n]; if (!e || acts.some(a => a.n === n)) return false; const a = e.start(api, arg); if (a) { a.n = n; a.t = 0; acts.push(a); last = n; } return !!a; };
function surprises(dt) { for (const a of acts) { a.t += dt; if (a.step(a.t, dt) === false) a.end = 1; } acts = acts.filter(a => !a.end); if (calm) return; nextAct -= dt; if (nextAct > 0) return; nextAct = rnd(9, 24); const pool = Object.entries(scene.events).filter(([n]) => n !== last); let s = rnd(pool.reduce((q, [, e]) => q + e.odds, 0)); for (const [n, e] of pool) if ((s -= e.odds) <= 0) { fire(n); break; } }

/* ---------- Frame ---------- */
let fb = {}, fw = 0, fh = 0, half = true, bitBuf, bitVao, vao, shFb, cssK = 1;
function target(w, h2, kind) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); kind === 'hdr' && half ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h2, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, kind === 'mip' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h: h2 }; }
function view() {
  needView = false; const r = cv.getBoundingClientRect(), cw = Math.max(1, r.width), ch = Math.max(1, r.height), as = cw / ch; let w = H * as, hh = H; if (w > W) w = W; if (w < 860) w = 860; hh = w / as; const ext = w < 1000 ? 110 : 40; V = { x: clamp((scene?.focus ?? 960) - w / 2, 0, W - w), y: H + ext - hh, w, h: hh };
  const dpr = Math.min(devicePixelRatio || 1, 2), k = Math.min(dpr, Math.sqrt(1.5e6 / (cw * ch))) * res; cssK = k; const nw = Math.max(2, Math.round(cw * k)), nh = Math.max(2, Math.round(ch * k));
  if (nw !== fw || nh !== fh) { fw = cv.width = nw; fh = cv.height = nh; for (const f of Object.values(fb)) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } gl.activeTexture(gl.TEXTURE0); const q = a => [Math.max(1, fw / a | 0), Math.max(1, fh / a | 0)]; fb = { scene: target(fw, fh, 'hdr'), b1: target(...q(4), 'hdr'), b2: target(...q(4), 'hdr'), b3: target(...q(16), 'hdr'), b4: target(...q(16), 'hdr'), tone: target(fw, fh, 'mip'), j1: target(...q(4), 'hdr'), j2: target(...q(4), 'hdr'), paint: target(fw, fh) }; }
  scene.layout && scene.layout(V);
}
const bind = f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null); gl.viewport(0, 0, f ? f.w : fw, f ? f.h : fh); };
const full = (name, f, t, set) => { bind(f); const u = use(name); tex(t); gl.uniform4f(u.uR, V.x, V.y + V.h, V.w, -V.h); gl.uniform4f(u.uQ, 0, 0, 0, 0); set && set(u); tri(); };
function points(list, map) { if (!list.length) return; const d = new Float32Array(list.length * 8); list.forEach((p, i) => d.set(map(p), i * 8)); gl.bindVertexArray(bitVao); gl.bindBuffer(gl.ARRAY_BUFFER, bitBuf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); const u = use('bit'); gl.uniform1f(u.uPx, fh / V.h); gl.drawArrays(gl.POINTS, 0, list.length); gl.bindVertexArray(vao); }
function flakes(n, seed, size, sp, z, al, wind) { const u = use('flake'); gl.uniform4f(u.uF, seed, size, sp, z); gl.uniform4f(u.uK, al, wind, 0, 0); gl.uniform1f(u.uPx, fh / V.h); gl.drawArrays(gl.POINTS, 0, n * Math.min(1, V.w / W + .15) | 0); }
function shadows(list) {
  bind(shFb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const u = use('shadow');
  for (let i = 0; i < nCast; i++) { const [lx, ly, lz, r] = lights[i].p; gl.colorMask(i === 0, i === 1, i === 2, i === 3); gl.uniform4f(u.uL, lx, Math.max(ly, 14), lz, 0);
    for (const t of list) { if (t.shadow === false || !t.sheet || t.lampOf === lights[i].owner && t.lampOf || Math.abs(t.z - lz) < 5 || Math.abs(t.z - lz) > r * 3.4 || Math.abs(t.x - lx) > r * 3.6) continue; const px = t.flip ? 1 - t.px : t.px; for (const [s, m] of t.sheet.over ? [[t.sheet, null], [t.sheet.over, t.mask]] : [[t.sheet, null]]) { gl.activeTexture(gl.TEXTURE0); s.up(); gl.useProgram(progs.shadow.p); gl.bindTexture(gl.TEXTURE_2D, s.t[0]); if (m) maskTex(m); gl.uniform1f(u.uMk, m ? 1 : 0); gl.uniform1f(u.uFx, t.flip ? -1 : 1); gl.uniform4f(u.uR, t.x, t.y, s.w * t.k, s.h * t.k); gl.uniform4f(u.uQ, px, t.py, t.rot || 0, 0); gl.uniform1f(u.uZc, t.z); tri(); } } }
  gl.colorMask(true, true, true, true);
}
function render() {
  frame++; lights = []; for (const l of lamps) l.light(); for (const c of candles) { const g = (c.glow || 0) * flick(c.x, .1), k = scaleAt(c.z); light(c.x, c.y + 30 * k, c.z, (150 + 60 * g) * k, [1.7 * g, .66 * g, .13 * g], -1, 1); } for (const a of acts) a.lights && a.lights(light); scene.lights(light, time, flick);
  const cs = lights.filter(l => l.cast).sort((a, b) => b.w - a.w); lights = [...cs.slice(0, 4), ...lights.filter(l => !cs.slice(0, 4).includes(l))].slice(0, NL); nCast = Math.min(4, cs.length); lights.forEach((l, i) => { Lp.set(l.p, i * 4); Lc.set(l.c, i * 4); });
  casters = balls.filter(b => !b.lan).slice(-NB); casters.forEach((b, i) => Bb.set([b.x, b.y, b.z, Rad(b)], i * 4));
  if (hDirty) { hDirty = false; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, hTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, NX, NZ, 0, gl.RED, gl.FLOAT, h); }
  gl.bindVertexArray(vao); const list = things.concat(...acts.map(a => a.things ? a.things() : [])); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); shadows(list); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, shFb.t);
  bind(fb.scene); gl.disable(gl.BLEND); quad('sky', V.x, V.y, V.w, V.h, u => { gl.uniform1f(u.uAu, mood.aurora); gl.uniform3fv(u.uS0, mood.s0); gl.uniform3fv(u.uS1, mood.s1); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  scene.backdrop(); gl.disable(gl.BLEND); { const u = use('ground'); gl.uniform1f(u.uPar, par); gl.uniform2f(u.uZr, -905, zAt(V.y + V.h) + 170); gl.drawArrays(gl.TRIANGLES, 0, GRID[0] * GRID[1] * 6); } gl.enable(gl.BLEND);
  const items = list.map(t => ({ z: t.z, draw: () => t.draw() }));
  for (const l of lamps) items.push({ z: l.z + .5, draw: () => l.t.draw() }); for (const s of splats) items.push({ z: s.z, draw: () => draw(api.splat, s.x, s.y, { px: .5, py: .5, k: s.r / 30, rot: s.a, z: s.z, al: clamp((45 - s.t) / 12, 0, 1), fog: 0 }) });
  for (const c of candles) items.push({ z: c.z, draw: () => draw(scene.parts.candle, c.x, groundY(c.z) - c.y + 4, { z: c.z, em: 5 * flick(c.x, .15), fog: 0, k: .8 * scaleAt(c.z) }) });
  for (const b of balls) items.push({ z: b.z + (b === held && b.y > surf(b.x, b.z) + Rad(b) ? 3 : 0), draw: () => one(b) }); for (const b of balls) if (b.on && !above(b) && b !== held) { const t = tower(b); items.push({ z: b.z + .4, draw: () => dress(t) }); }
  if (held && held.r && held.r < 34 && !held.lan) for (const c of candles) { const s = freeSlot(c), k = scaleAt(c.z); if (s >= 0 && Math.hypot(held.x - c.x, (held.z - c.z) * .6) < 170) items.push({ z: c.z + 90, draw: () => draw(scene.parts.ghost, c.x + SLOTS[s][0] * k, groundY(c.z + SLOTS[s][2] * k) - c.y - SLOTS[s][1] * k, { py: .5, z: c.z, fog: 0, k: k * LR / 19, al: .5 + .3 * Math.sin(time * 5) }) }); }
  items.sort((a, b) => a.z - b.z).forEach(i => i.draw());
  gl.disable(gl.BLEND); const bl = (a, b, dx, dy, th) => full('blur', b, [a.t], u => { gl.uniform2f(u.uD, dx, dy); gl.uniform1f(u.uTh, th); });
  bl(fb.scene, fb.b1, 1.6 / fb.b1.w, 0, .34); bl(fb.b1, fb.b2, 0, 1.6 / fb.b1.h, 0); bl(fb.b2, fb.b3, 1.4 / fb.b3.w, 0, 0); bl(fb.b3, fb.b4, 0, 1.4 / fb.b3.h, 0);
  full('tone', fb.tone, [fb.scene.t, fb.b2.t, fb.b4.t]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fb.tone.t); gl.generateMipmap(gl.TEXTURE_2D);
  full('flow', fb.j1, [fb.tone.t], u => gl.uniform2f(u.uD, 4 / fw, 4 / fh)); bl(fb.j1, fb.j2, 1.2 / fb.j1.w, 0, 0); bl(fb.j2, fb.j1, 0, 1.2 / fb.j1.h, 0);
  const S = Math.max(3., 6 * cssK * (V.w < 1000 ? .8 : 1) * Math.min(1, fw / cssK / 1100 + .35)); full('paint', fb.paint, [fb.tone.t, fb.j1.t], u => { gl.uniform2f(u.uD, fw, fh); gl.uniform1f(u.uS, S * api.stroke); gl.uniform2f(u.uMix, ...api.blend); });
  full('varnish', null, [fb.paint.t], u => { gl.uniform2f(u.uD, fw, fh); gl.uniform1f(u.uS, S / 7 * 2.2); });
  gl.enable(gl.BLEND); flakes(420, 3, 3, calm ? 16 : 44, -420, .55, calm ? 0 : 9); points(bits, p => [p.x + shift(p.z), groundY(p.z) - p.y, p.s, p.z, .95, .97, 1, (1 - p.t / p.l) * (p.up ? .35 : .9)]); if (!calm) { flakes(300, 11, 4.4, 70, -60, .7, 14); flakes(90, 23, 8, 112, 260, .42, 26); flakes(12, 31, 26, 165, 400, .10, 40); }
}
function one(b) { const i = casters.indexOf(b), R0 = Rad(b), R = R0 * 1.08, u = use('ball'), y = sy(b); gl.uniform4f(u.uR, b.x - R, y - R, R * 2, R * 2); gl.uniform4f(u.uQ, 0, 0, 0, shift(b.z)); gl.uniform4f(u.uC, b.x, b.y, b.z, R0); gl.uniform4f(u.uP, 0, b.lan ? .55 : 0, b.seed, b.on ? 1 : 0); gl.uniformMatrix3fv(u.uRo, false, b.m); gl.uniform1i(u.uI, i < 0 ? 99 : i); tri(); }
function dress(t) { // a stack becomes a snowman
  const p = scene.parts, hd = t[t.length - 1], bd = t[t.length - 2], hr = Rad(hd), br = Rad(bd), hy = sy(hd), by = sy(bd); hd.dress = Math.min(1, (hd.dress || 0) + 1 / 40); hd.wob = Math.max(0, (hd.wob || 0) - .012); const q = hd.dress, pop = q < 1 ? 1 + Math.sin(q * Math.PI) * .25 : 1, k = hr / 60 * pop, X = hd.x, wb = Math.sin(time * 16) * hd.wob * .16;
  const lx = clamp((ptr.x - X) / 500, -1, 1) * hr * .16, ly = clamp((ptr.y - hy) / 500, -1, 1) * hr * .1, z = hd.z + hr * 1.1, wave = (calm ? 0 : 1) * Math.sin(time * 7) * .35 * Math.max(0, 1 - Math.abs(time % 19 - 1.2)) + wb, D = (s, x, y, o) => draw(s, x, y, { fog: 0, sz: hd.z, z, ...o });
  D(p.arm, bd.x - br * .82, by - br * .25, { px: 1, py: .8, z: bd.z + br * .4, k: br / 62 * q, rot: .1 + wave * .4 }); D(p.arm, bd.x + br * .82, by - br * .25, { px: 1, py: .8, z: bd.z + br * .4, k: br / 62 * q, flip: 1, rot: -.15 - wave });
  if (t.length > 2) D(p.buttons, bd.x + lx * .6, by, { py: .5, k: br / 60 * pop }); D(p.scarf, (X + bd.x) / 2, hy + hr * .78, { py: .28, k: k * 1.02 }); D(p.face, X + lx, hy + ly, { py: .5, k, rot: wb }); D(p.nose, X + lx * 1.5, hy + ly * 1.4 + hr * .06, { px: .1, py: .5, k, rot: .08 + ly * .01 }); D(p.hats[hd.hat], X, hy - hr * .62, { py: .82, k, rot: -.07 + wb });
}

/* ---------- Hands ---------- */
const order = () => things.concat(...acts.map(a => a.things ? a.things() : [])).filter(t => t.solidAt).sort((a, b) => b.z - a.z);
function near(x, y) { // what is under the finger, nearest first
  for (const l of lamps) if (l.hit(x, y)) return { lamp: l }; let bb = null; for (const b of balls) if (Math.hypot(b.x + shift(b.z) - x, sy(b) - y) < Rad(b) * 1.03 + 4 && (!bb || b.z > bb.z)) bb = b;
  for (const t of order()) { if (bb && bb.z >= t.z) break; if (t.snowAt(x, y)) return { snow: t }; if (t.solidAt(x, y)) { const k = t.touch && t.touch(x, y); if (k || t.block || t.solid || t.bend) return { thing: t, act: k || (t.bend ? () => t.shake(x, y) : null) }; } }
  if (bb) return { ball: bb }; const z = zAt(y); if (z > -600) { const q = clamp(z, Z0, zMax()); return { ground: q }; } return { act: scene.sky && scene.sky(x, y) };
}
const at = e => { const r = cv.getBoundingClientRect(); return [V.x + (e.clientX - r.left) / r.width * V.w, V.y + (e.clientY - r.top) / r.height * V.h]; }; let downAt = null;
const room = () => { if (balls.length > 90) { const o = balls.find(b => !b.lan && !b.on && !above(b)); if (o) o.dead = 1; } };
function onDown(e) {
  if (e.button) return; const [x, y] = at(e); Object.assign(ptr, { x, y, down: true }); const k = near(x, y); downAt = { x, y, t: performance.now(), k }; try { cv.setPointerCapture(e.pointerId); } catch { }
  if (k.lamp) held = k.lamp; else if (k.snow) { const t = k.snow, n = t.carve(x, y, 34 * Math.max(.6, t.k)); room(); const z = t.z + 12, r = clamp(Math.sqrt(n) * .22, 6, 15); puff(x - shift(z), groundY(z) - y, z, 14, 70); held = mk(x - shift(z), z, r, { y: groundY(z) - y }); held.src = t; if (t.bend) t.bv = (t.bv || 0) + t.bend * 1.5; api.onscoop && api.onscoop(); }
  else if (k.ball) { const b = k.ball; b.lan = null; drop(b); b.on = null; b.dress = 0; held = b; } else if (k.thing && k.thing.tray) { if (candles.length >= 5) candles.shift().lost = 1; const z = k.thing.z + 30; tray = { x, z, y: groundY(z) - y, glow: .4 }; candles.push(tray); }
  else if (k.ground !== undefined) { room(); const z = k.ground, r = 14; dent(x - shift(z), z, 24 * scaleAt(z), 13, .5); puff(x - shift(z), surf(x, z) + 4, z, 8, 70); held = mk(x - shift(z), z, r); api.onscoop && api.onscoop(); }
}
function onMove(e) {
  const [x, y] = at(e); if (e.pointerType === 'mouse') parT = calm ? 0 : -(x - V.x - V.w / 2) / V.w * 22; const now = performance.now(), dt = Math.max(8, now - (ptr.t || 0)) / 1000; ptr.vx = mix(ptr.vx, (x - ptr.x) / dt, .5); ptr.vy = mix(ptr.vy, (y - ptr.y) / dt, .5); ptr.t = now; ptr.x = x; ptr.y = y;
  if (tray) { const z = clamp(zAt(y + 20), -560, zMax()); tray.x = clamp(x - shift(z), V.x + 40, V.x + V.w - 40); tray.z = z; tray.y = surf(tray.x, z) + 16; } else if (held && held.src && held.src.snowAt(x, y)) { const n = held.src.carve(x, y, 26 * Math.max(.6, held.src.k)); if (n > 30) { held.r = Math.min(34, Math.sqrt(held.r ** 2 + n * .10)); puff(x - shift(held.z), groundY(held.z) - y, held.z, 4, 50); } }
  if (!ptr.down) { const k = near(x, y); cv.style.cursor = k.ball || k.snow || k.ground !== undefined || k.thing && k.thing.tray ? 'grab' : k.lamp || k.act ? 'pointer' : 'default'; } else cv.style.cursor = 'grabbing';
}
function onUp() {
  if (!ptr.down) return; ptr.down = false; cv.style.cursor = 'default'; const tap = downAt && performance.now() - downAt.t < 280 && Math.hypot(ptr.x - downAt.x, ptr.y - downAt.y) < 10, k = downAt ? downAt.k : {}; if (performance.now() - (ptr.t || 0) > 90) ptr.vx = ptr.vy = 0;
  if (tray) { if (tap) { tray.x = V.x + V.w * rnd(.4, .66); tray.z = rnd(120, 330); tray.y = surf(tray.x, tray.z) + 50; } tray = null; }
  if (held && held instanceof Lamp) { const l = held; held = null; if (tap) l.poke(); }
  else if (held) {
    const b = held; held = null; b.src = null; const o = b.over; b.over = null; const sp = Math.hypot(ptr.vx, ptr.vy);
    if (tap) { if (k.ground !== undefined) { if (toLantern(b, 230)) { const q = mk(b.x + 8, b.z + 10, 12); toLantern(q, 260) || (q.dead = 1); } else { b.vy = 240; b.vx = rnd(-30, 30); b.vz = rnd(10, 40); } } else if (k.snow && k.snow.bend) { b.dead = 1; k.snow.shake(ptr.x, ptr.y); } else if (k.snow) { b.vy = 30; b.vz = 70; b.vx = rnd(-20, 20); } else if (k.ball) { if (o && b.r < o.r * 1.3) { stackOn(b, o); b.hat = (b.hat + 1) % scene.parts.hats.length; } } }
    else if (sp > 700) { b.thrown = 1; b.vx = clamp(ptr.vx * .55, -1100, 1100); const up = clamp(-ptr.vy, -900, 2200); b.vz = -up * .62; b.vy = Math.max(90, up * .30 + 170); }
    else { b.vx = b.vz = b.vy = 0; if (!toLantern(b, 110) && o) stackOn(b, o); }
  }
  if (tap && k.act) typeof k.act === 'function' ? k.act() : fire(k.act); save(); downAt = null;
}

function onCancel() { downAt = null; ptr.vx = ptr.vy = 0; onUp(); } // the phone took the touch away: put the ball down, neither a tap nor a throw

/* ---------- Keeping your snowman ---------- */
const KEY = () => 'lumi2:' + scene.id;
function save() { try { localStorage.setItem(KEY(), JSON.stringify({ b: balls.filter(b => b !== held).map(b => [b.id, b.x | 0, b.z | 0, +b.r.toFixed(1), +b.seed.toFixed(2), b.on ? b.on.id : 0, b.lan ? candles.indexOf(b.lan) + 1 : 0, b.slot ?? 0, b.hat]), c: candles.map(c => [c.x | 0, c.z | 0]) })); } catch { } }
// a saved ball this version can draw: every value a number, with a real place in its lantern and a real hat
const sound = r => r.length === 9 && r.every(Number.isFinite) && (!r[6] || SLOTS[r[7]]) && scene.parts.hats[r[8]];
function load() { try { const d = JSON.parse(localStorage.getItem(KEY())); if (!d || !d.b.every(sound) || !d.c.every(c => c.length === 2 && c.every(Number.isFinite))) return false; candles = d.c.map(([x, z]) => ({ x, z, y: surf(x, z), glow: 0 })); const m = {}; balls = []; for (const [id, x, z, r, seed, on, lan, slot, hat] of d.b) { m[id] = mk(x, z, r, { seed, hat }); Object.assign(m[id], { _on: on, _l: lan, slot }); } for (const b of balls) { b.on = m[b._on] || null; if (b._l && candles[b._l - 1]) { b.lan = candles[b._l - 1]; b.fly = 1; } if (b.on) b.dress = 1; } return true; } catch { return false; } }
function smooth() { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) h0[j * NX + i] = scene.ground((i + .5) * CX, (j + .5) * CZ + Z0); h.set(h0); hDirty = true; for (const t of things) if (t.mask) { t.mask.d.fill(255); t.mask.dirty = t.mask.full = true; } }
function fresh() { balls = []; candles = []; splats = []; smooth(); const [x, z] = scene.lanternAt(V), c = { x, z, y: surf(x, z), glow: 1.5, done: 1 }; candles.push(c); SLOTS.forEach((s, i) => mk(x, z, LR, { lan: c, slot: i, fly: 1 })); }
let raf = 0, tp = 0, slow = 0, cnt = 0;
function tick(dt) { time += dt; par = mix(par, parT, Math.min(1, dt * 3)); scene.mood && scene.mood(mood, calm ? 0 : time, dt, api); surprises(dt); if ((healT += dt) > .5) { healT = 0; things.forEach(t => t.heal()); } const n = Math.ceil(dt / .012); for (let i = 0; i < n; i++) step(dt / n); }
function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - tp) / 1000 || .016); if (tp) { slow = mix(slow, t - tp, .05); if (++cnt > 80 && slow > 36 && res > .5) { res *= .82; needView = true; cnt = 0; } } tp = t; if (needView) view(); tick(dt); render(); }
function start(canvas, opt = {}) {
  cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no-webgl'); half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  vao = gl.createVertexArray(); bitVao = gl.createVertexArray(); bitBuf = gl.createBuffer(); gl.bindVertexArray(bitVao); gl.bindBuffer(gl.ARRAY_BUFFER, bitBuf); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); } gl.bindVertexArray(vao);
  hTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, hTex); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  for (const k in FS) if (!['dot', 'ground', 'shadow'].includes(k)) prog(k, QUAD, FS[k]); prog('ground', GROUND, FS.ground); prog('shadow', SHADOW, FS.shadow); prog('flake', FLAKE, FS.dot); prog('bit', BIT, FS.dot); gl.activeTexture(gl.TEXTURE4); shFb = target(1024, 512);
  { const s = api.splat = new Sheet(80, 80, { ss: 1 }); s.fill(oval(40, 40, 20, 18), SNOW, 0, 0, .3); for (let i = 0; i < 26; i++) { const a = rnd(7), d = rnd(14, 34), r = rnd(1.5, 7) * (1.2 - d / 40); s.fill(oval(40 + Math.cos(a) * d, 40 + Math.sin(a) * d, r), SNOW, 0, 0, .3); } }
  scene.build(api); things = scene.things; lamps = scene.lamps; blocks = things.filter(t => t.block); view(); smooth(); load() || fresh();
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onCancel); addEventListener('resize', () => needView = true); addEventListener('pagehide', save);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); }); cv.addEventListener('webglcontextrestored', () => location.reload()); document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); tp = 0; if (!document.hidden && !opt.manual) raf = requestAnimationFrame(loop); }); if (!opt.manual) raf = requestAnimationFrame(loop);
}
const api = { Sheet, Thing, Lamp, SNOW, poly, path, oval, box, rnd, clamp, mix, ease, groundY, zAt, scaleAt, shift, draw, quad, gl: () => gl, puff, footprint, dent, fire, start, flick, calm, stroke: 1, blend: [.46, .15], view: () => V, place: s => { scene = s; }, scene: () => scene, fresh: () => { fresh(); save(); }, frame: dt => { if (needView) view(); tick(dt); render(); }, balls: () => balls, candles: () => candles, lamps: () => lamps, things: () => things, mk, surf, now: () => time, quiet: () => nextAct = 1e9 };
return api;
})();
