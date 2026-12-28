import { G0, GK, W, Z0, Z1, gl } from './stage.js';

/* ---------- Shaders ---------- */
export const NL = 16,
  NB = 26;
const CELLS = 32; // bumps across the baked texture
const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform float uT; uniform vec4 uV; uniform int uN, uNS; uniform vec4 uLp[${NL}]; uniform vec4 uLc[${NL}];
uniform vec3 uAmb, uAur, uMoon; uniform int uNB; uniform vec4 uB[${NB}]; uniform sampler2D uHt, uSh;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 hash2(vec2 p){float n=hash(p);return vec2(n,hash(p+n+3.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// two kinds of rough texture, baked once into an image that repeats: working them out for every point of every frame was a third of the cost
uniform sampler2D uNz;
float fbm(vec2 p){return textureLod(uNz,p/${CELLS}.,0.).r;}
float fb2(vec2 p){return textureLod(uNz,p/${CELLS}.,0.).g;}
vec2 huv(vec2 p){return vec2(p.x/${W}.,(p.y-(${Z0}.))/${Z1 - Z0}.);}
float ht(vec2 p){return texture(uHt,huv(p)).r;}
float shade(vec3 P,vec3 L,float dist,int self){float s=1.;for(int j=0;j<uNB;j++){if(j==self)continue;vec3 o=uB[j].xyz-P;float t=dot(o,L);if(t<=0.||t>dist)continue;float r=uB[j].w;float q=sqrt(max(dot(o,o)-t*t,0.))/r;float w=.1+.3*clamp(t/420.,0.,1.);s*=smoothstep(1.-w,1.+w*.7,q);}return s;}
vec4 thrown(vec3 P){return 1.-min(texture(uSh,huv(P.xz)),1.)*.92;}
vec3 lit(vec3 P,vec3 N,float tr,int sh,int self){ // sh: 0 none, 1 balls, 2 balls and everything standing
  vec3 c=uAmb*(.6+.4*N.y)+uAur*(.2+.8*max(N.y,0.));vec3 M=normalize(vec3(-.55,.62,.3));float mo=max(dot(N,M),0.);if(sh>0&&mo>0.)mo*=mix(1.,shade(P,M,1e5,self),.8);c+=uMoon*mo;
  vec4 cs=sh==2?thrown(P):vec4(1);
  for(int i=0;i<uN;i++){vec3 d=uLp[i].xyz-P;float r=uLp[i].w,q=dot(d,d),L=sqrt(q)+.001;if(L>r*5.)continue;float hw=uLc[i].w,nl=dot(N,d)/L,k=max(nl*.9+.1,0.),s=1.;
    if(hw>0.){float dz=P.z-uLp[i].z;if(dz<(sh==2?-30.:-1.))continue;float sp=hw+max(dz,0.)*.42;float u=abs(d.x)/sp;s=smoothstep(1.15,.55,u)*(1.-.45*smoothstep(.13,.02,u)*step(4.,dz));}
    else if(hw<0.){float a=atan(d.z,d.x);s=.62+.38*sin(a*7.+sin(a*3.)*1.2);}
    if(i<uNS){s*=cs[i];if(sh>0&&k>0.&&hw>=0.)s*=shade(P,d/L,L,self);}
    float f=1./(1.+4.5*q/(r*r));f*=smoothstep(5.,2.5,L/r);c+=uLc[i].rgb*(k*s*f+tr*exp(-L/(r*.17)));}
  return c;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
`;
const QUAD =
  COMMON +
  `uniform vec4 uR,uQ;out vec2 vu,vw;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vu=c;vec2 l=(c-uQ.xy)*uR.zw;float s=sin(uQ.z),k=cos(uQ.z);vec2 w=uR.xy+vec2(l.x*k-l.y*s,l.x*s+l.y*k);vw=w;gl_Position=vec4((w.x-uV.x)/uV.z*2.-1.,1.-(w.y-uV.y)/uV.w*2.,0,1);}`;
export const GRID = [300, 230];
const FS = {
  sheet: `in vec2 vu,vw;out vec4 o;uniform sampler2D uA,uG,uE,uM;uniform float uZ,uEm,uFog,uAl,uFx,uSway,uZc,uClip,uMk,uHeat,uTone;uniform vec4 uHot;uniform vec3 uFc;uniform vec2 uMs;
float snowAt(vec2 u,float n){return texture(uA,u).a*smoothstep(.42,.56,texture(uM,u).r+n);}
void main(){float hole=0.,cutf=0.;vec2 u=vu;u.x+=uSway*(1.-u.y)*sin(uT*.8+u.y*3.);if(uFx<0.)u.x=1.-u.x;vec4 a=texture(uA,u),g=texture(uG,u);if(a.a<.004)discard;vec3 e=texture(uE,u).rgb;g.rgb/=max(g.a,.01);
vec3 al=lin(a.rgb/a.a)*uTone;float z=uZ>-9000.?uZ:g.r*1060.-1000.;vec3 N=vec3(g.gb*2.-1.,0);float al2=a.a;
if(uMk>.5){vec2 p=1.5/uMs;float m=texture(uM,u).r;float n=(fb2(vw/7.)-.5)*.4;al2*=smoothstep(.42,.56,m+n);
  // a scooped hole shows the cut face of the snow above it, then the shadow that snow casts
  hole=a.a-al2;if(hole>.01){float t=7./(3.*uMs.y);cutf=hole*max(snowAt(u-vec2(0,t*.5),n),snowAt(u-vec2(0,t),n));hole=(hole-cutf)*max(snowAt(u-vec2(t*.5,t*2.),n),.6*snowAt(u-vec2(t,t*3.2),n))*.6;al2+=cutf;}if(al2+hole<.01)discard;
  N.xy-=vec2(texture(uM,u+vec2(p.x,0)).r-texture(uM,u-vec2(p.x,0)).r,texture(uM,u-vec2(0,p.y)).r-texture(uM,u+vec2(0,p.y)).r)*1.1;
  float l=2.6;N.xy-=vec2(textureLod(uA,u+vec2(p.x,0)*2.,l).a-textureLod(uA,u-vec2(p.x,0)*2.,l).a,textureLod(uA,u-vec2(0,p.y)*2.,l).a-textureLod(uA,u+vec2(0,p.y)*2.,l).a)*.55;}
float nl=length(N.xy);if(nl>.96)N.xy*=.96/nl;N.x*=uFx;N.z=sqrt(max(.04,1.-dot(N.xy,N.xy)));
vec3 P=vec3(vw.x,${G0}.+uZc*${GK}-vw.y,z);if(uClip>.5){float cl=smoothstep(-2.5,3.5,P.y-ht(vec2(vw.x,uZc)));al2*=cl;hole*=cl;}
if(cutf>.01)N=normalize(mix(N,vec3(0,.1,1),cutf));vec2 np=vw/(uMk>.5?30.:13.);float b1=fbm(np);N=normalize(N+vec3(b1-fbm(np+vec2(.35,0)),fbm(np+vec2(0,.35))-b1,0)*(uMk>.5?.22:.45));
al*=(.8+.4*fbm(vw/vec2(26.,11.)))*(1.-.3*cutf);al=mix(al,al*vec3(1.16,.97,.86),fbm(vw/34.+9.));
vec3 c=al*lit(P,N,uMk>.5?.1:0.,0,-1)+lin(e)*uEm;
if(uHeat>.01){vec2 s=smoothstep(uHot.xy-.02,uHot.xy+.01,u)*(1.-smoothstep(uHot.zw-.01,uHot.zw+.02,u));c+=(al*vec3(.075,.04,.012)+c*vec3(.34,.2,.06)+vec3(.012,.006,.001))*uHeat*s.x*s.y;} // what a tap will reach warms up
c=mix(c,uFc,uFog*smoothstep(-200.,-1000.,uZc));o=vec4(c*al2,al2+hole*(1.-al2))*uAl;}`,
  // The baked texture itself. Every layer repeats a whole number of times, so its edges meet.
  rough: `in vec2 vu;out vec4 o;
float rep(vec2 p,float n){vec2 i=floor(p),f=fract(p),j=mod(i+1.,n);i=mod(i,n);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(vec2(j.x,i.y)),f.x),mix(hash(vec2(i.x,j.y)),hash(j),f.x),f.y);}
void main(){vec2 p=vu*${CELLS}.;float s=0.,a=.5,k=1.;for(int i=0;i<4;i++){s+=a*rep(p*k+float(i)*7.,${CELLS}.*k);k*=2.;a*=.5;}o=vec4(s,.65*rep(p,${CELLS}.)+.35*rep(p*2.+5.,${CELLS}.*2.),0,1);}`,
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
 vec3 c=vec3(.75,.8,.9)*(uAmb*2.+uAur*.9+uMoon*.9)+vec3(1.,.5,.2)*(.35+uC.y)*exp(-y*(9.-5.*min(uC.y,1.)));o=vec4(c,1)*d*.75;}`,
  shadow: `in vec2 vs;in float vk;out vec4 o;uniform sampler2D uA,uM;uniform float uMk,uFx;void main(){vec2 u=vs;if(uFx<0.)u.x=1.-u.x;float a=texture(uA,u).a;if(uMk>.5)a*=smoothstep(.4,.6,texture(uM,u).r);o=vec4(a);}`,
  dot: `in vec4 vc;in float vk;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float a=smoothstep(1.,.15,length(p));vec3 c=vc.rgb/max(vc.a,.001);c=c/(c+.6)*1.25;o=vec4(pow(c,vec3(.6)),1)*vc.a*a;}`,
  blur: `in vec2 vu;out vec4 o;uniform sampler2D uA;uniform vec2 uD;uniform float uTh;
void main(){vec3 s=vec3(0);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)/9.);vec3 c=min(texture(uA,vu+uD*float(i)).rgb,vec3(9));if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,uTh*3.,l);}s+=c*k;w+=k;}o=vec4(s/w,1);}`,
  // softens thrown shadows, all four lights at once
  soften: `in vec2 vu;out vec4 o;uniform sampler2D uA;uniform vec2 uD;void main(){vec4 s=vec4(0);float w=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)/8.);s+=min(texture(uA,vu+uD*float(i)),1.)*k;w+=k;}o=s/w;}`,
  tone: `in vec2 vu;out vec4 o;uniform sampler2D uA,uG,uE;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uA,vu).rgb+texture(uG,vu).rgb*.42+texture(uE,vu).rgb*.6;vec2 q=vu-.5;c*=1.-dot(q,q)*.7;c=aces(c*1.12);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.18);c+=vec3(.012,.004,.03)*(1.-l);o=vec4(c,1);}`,
  flow: `in vec2 vu;out vec4 o;uniform sampler2D uA;uniform vec2 uD;
float L(vec2 u){return dot(textureLod(uA,u,2.).rgb,vec3(.35,.5,.15));}
void main(){vec2 d=uD;float a=L(vu+d*vec2(-1,-1)),b=L(vu+d*vec2(0,-1)),c=L(vu+d*vec2(1,-1)),e=L(vu+d*vec2(-1,0)),f=L(vu+d*vec2(1,0)),g=L(vu+d*vec2(-1,1)),h=L(vu+d*vec2(0,1)),i=L(vu+d);float x=c+2.*f+i-a-2.*e-g,y=g+2.*h+i-a-2.*b-c;o=vec4(x*x,y*y,x*y,1)*4.;}`,
  // Water: the picture above the far waterline, upside down. Ripples pull each light into a long streak, more so toward us.
  // What stands above the top of the screen was never drawn, so there the water stays dark
  water: `in vec2 vu,vw;out vec4 o;uniform sampler2D uA;uniform vec2 uD;uniform vec4 uRg[6];
void main(){float d=vw.y-uD.x,t=vu.y;vec2 p=vec2(vw.x/70.,d*(1.5-t)/7.);float n=fbm(p+vec2(uT*.05,-uT*.11))-.47,m=fb2(p*vec2(.4,.55)+vec2(-uT*.03,uT*.05))-.5;
float r=0.;for(int i=0;i<6;i++){vec4 g=uRg[i];if(g.w<=0.||g.z>5.)continue;vec2 q=(vw-g.xy)*vec2(1.,3.6);float a=length(q)-g.z*58.;r+=g.w*sin(a*.2)*exp(-a*a/900.)*exp(-g.z*.9);}
float sw=(n*22.+m*9.)*(.25+t)+r*16.,up=(m*16.)*(.2+t)+r*12.;vec3 deep=uAmb*.35+uMoon*.12,c=vec3(0);float s=0.;
for(int i=0;i<9;i++){float k=float(i)/8.,w=1.-.75*k;vec2 q=vec2(vw.x+sw*(.4+k),uD.x-1.-max(0.,d*(.94+k*(.12+.5*t))+up*k));vec2 e=vec2((q.x-uV.x)/uV.z,1.-(q.y-uV.y)/uV.w);c+=w*mix(texture(uA,clamp(e,.002,.998)).rgb,deep,smoothstep(.97,1.,e.y));s+=w;}
c/=s;c=mix(deep,c*vec3(.74,.84,.98),.8-.16*t);c+=(uAmb+uMoon*.5)*max(0.,n+r*.6)*.28*t;o=vec4(c,1);}`,
  // One brush stroke: bristles, ragged ends, and a little paint thickness for the varnish to catch
  stroke: `in vec2 q;flat in vec3 kc;flat in vec4 sh;flat in float vo;layout(location=0) out vec4 o;layout(location=1) out vec4 o2;
void main(){vec2 p=vec2(q.x,q.y+q.x*q.x*(sh.y-.5)*.5);float wid=.34+.16*sh.z,ax=abs(p.x),ay=abs(p.y);if(ay>wid)discard;float br=ns(vec2(p.x*2.2+sh.x*40.,p.y*19.+sh.y*60.));
  float a=smoothstep(.98,.6076,ax+br*.22)*smoothstep(wid,wid*.72,ay+br*.05)*vo*smoothstep(-.1,.35,br+.45-ax*.5);vec3 k=kc*(1.+(sh.x-.5)*.17+(br-.5)*.13);k+=vec3(.030,.004,-.026)*(sh.w-.5)*1.5*smoothstep(.02,.3,k.b);o=vec4(k,a);o2=vec4(.35+br*.5+.3*(1.-ay/wid),0,0,a);}`,
  soft: `in vec2 vu;layout(location=0) out vec4 o;layout(location=1) out vec4 o2;uniform sampler2D uA;void main(){o=vec4(textureLod(uA,vu,3.5).rgb,1);o2=vec4(.3,0,0,1);}`,
  // The true picture shows through the paint, most where there is detail. Light catches the thicker strokes.
  varnish: `in vec2 vu;out vec4 o;uniform sampler2D uA,uG,uE;uniform vec2 uD,uMix;uniform float uS;
void main(){vec3 s0=textureLod(uA,vu,0.).rgb;float k=mix(uMix.x,uMix.y,smoothstep(.015,.11,length(s0-textureLod(uA,vu,2.6).rgb)));vec3 c=mix(s0,texture(uG,vu).rgb,k);
  vec2 d=1./uD;float x=texture(uE,vu+vec2(d.x,0)).r-texture(uE,vu-vec2(d.x,0)).r,y=texture(uE,vu+vec2(0,d.y)).r-texture(uE,vu-vec2(0,d.y)).r;vec2 w=vu*uD/uS;float we=sin(w.x*3.1)*sin(w.y*3.1),l=(-x*.7+y*.75)*k,b=dot(c,vec3(.33));
  c=c*(1.+l*.42+we*.009)+max(l,0.)*.05*(.3+b);c+=(hash(gl_FragCoord.xy)-.5)*.012;o=vec4(c,1);}`
};
const GROUND =
  COMMON +
  `uniform vec2 uZr;out vec3 vg;void main(){int n=${GRID[0]}+1;vec2 f=vec2(gl_VertexID%n,gl_VertexID/n)/vec2(${GRID[0]},${GRID[1]});
 float x=uV.x-20.+f.x*(uV.z+40.),z=mix(uZr.x,uZr.y,f.y);vec2 p=vec2(x,z);float h=ht(p);vg=vec3(x,h,z);float y=${G0}.+z*${GK}-h;float X=x;gl_Position=vec4((X-uV.x)/uV.z*2.-1.,1.-(y-uV.y)/uV.w*2.,0,1);}`;
// Places each brush stroke, takes its color from the picture and turns it to follow the shapes there
const STROKE =
  COMMON +
  `uniform sampler2D uA,uG;uniform vec2 uD;uniform vec4 uL;uniform int uC;out vec2 q;flat out vec3 kc;flat out vec4 sh;flat out float vo;
void main(){float S=uL.x,lod=uL.y,need=uL.z,seed=uL.w;vec2 id=vec2(gl_InstanceID%uC,gl_InstanceID/uC)-1.,h=hash2(id+seed),h2=hash2(id*1.7+seed+11.),c=(id+.5+(h-.5)*.8)*S,u=c/uD;gl_Position=vec4(2,2,2,1);
  kc=textureLod(uA,u,lod).rgb;sh=vec4(h,h2);vo=1.;q=vec2(0);if(need>0.){vo=smoothstep(need*.45,need,length(kc-textureLod(uA,u,lod+1.7).rgb)+h2.x*need*.32);if(vo<=.02)return;}
  vec3 J=textureLod(uG,u,0.).rgb;float A=J.r-J.g,B=2.*J.b,m=sqrt(A*A+B*B),wy=uV.y+(1.-u.y)*uV.w,def=wy<430.?1.45+.5*sin(u.x*7.)+(h.x-.5)*.5:(ns(u*vec2(5.,9.)+seed)-.5)*1.1,an=.5*atan(B,A)+1.5708;
  vec2 dir=normalize(mix(vec2(cos(def),sin(def)),vec2(cos(an),sin(an))*sign(cos(an-def)+.0001),smoothstep(.0015,.02,m)));float ja=(h2.y-.5)*.55;dir=mat2(cos(ja),sin(ja),-sin(ja),cos(ja))*dir;
  float b=(h.y-.5)*.5,wid=.34+.16*h2.x;q=vec2(gl_VertexID&1,gl_VertexID>>1);q=vec2(q.x*1.96-.98,mix(-wid-max(b,0.),wid-min(b,0.),q.y));
  gl_Position=vec4((c+(dir*q.x+vec2(-dir.y,dir.x)*q.y)*S)/uD*2.-1.,0,1);}`;
const SHADOW =
  COMMON +
  `uniform vec4 uR,uQ,uL;uniform float uZc;out vec2 vs;out float vk; // the sheet's outline thrown on the ground, away from the light
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vs=c;vec2 l=(c-uQ.xy)*uR.zw;float s=sin(uQ.z),k=cos(uQ.z);vec2 w=uR.xy+vec2(l.x*k-l.y*s,l.x*s+l.y*k);float y=max(${G0}.+uZc*${GK}-w.y,-6.);float q=(uL.y-y);float X=uL.x*q+(w.x-uL.x)*uL.y,Z=uL.z*q+(uZc-uL.z)*uL.y;vk=q;gl_Position=vec4(X/${W / 2}.-q,(Z-(${Z0}.)*q)/${(Z1 - Z0) / 2}.-q,0,q);}`;
const FLAKE =
  COMMON +
  `uniform vec4 uF,uK;uniform float uPx;out vec4 vc;out float vk;
void main(){float i=float(gl_VertexID);vec2 h=hash2(vec2(i*.731+uF.x,i*.137+2.));vec2 g=hash2(h*91.7+uF.x);float sp=uF.z*(.65+.7*g.x);float X=h.x*uV.z*1.1+uT*uK.y*(.5+g.y)+sin(uT*(.35+g.x)+g.y*40.)*18.*(uF.y/4.);float Y=h.y*uV.w*1.05+uT*sp;vec2 w=vec2(uV.x-uV.z*.05+mod(X,uV.z*1.1),uV.y-uV.w*.025+mod(Y,uV.w*1.05));
 vec3 P=vec3(w.x,${G0}.+uF.w*${GK}-w.y,uF.w);vec3 c=(uAmb*2.2+uAur+uMoon*2.);for(int k=0;k<uN;k++){vec3 d=uLp[k].xyz-P;d.z*=.5;float r=uLp[k].w*.8;c+=uLc[k].rgb*.75/(1.+7.*dot(d,d)/(r*r));}
 vc=vec4(c*.9,1)*uK.x*(.5+.5*g.y);vk=1.;gl_PointSize=max(1.4,uF.y*(.6+.8*g.x)*uPx);gl_Position=vec4((w.x-uV.x)/uV.z*2.-1.,1.-(w.y-uV.y)/uV.w*2.,0,1);}`;
const BIT =
  COMMON +
  `layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;uniform float uPx;out vec4 vc;out float vk;
void main(){vec3 P=vec3(aP.x,${G0}.+aP.w*${GK}-aP.y,aP.w);vec3 c=aC.rgb*(uAmb*2.+uAur+uMoon*2.);for(int k=0;k<uN;k++){vec3 d=uLp[k].xyz-P;float r=uLp[k].w;c+=aC.rgb*uLc[k].rgb*.8/(1.+4.*dot(d,d)/(r*r));}
 vc=vec4(c,1)*aC.a;vk=1.;gl_PointSize=max(1.,aP.z*uPx);gl_Position=vec4((aP.x-uV.x)/uV.z*2.-1.,1.-(aP.y-uV.y)/uV.w*2.,0,1);}`;
export const progs = {};
function prog(name, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, COMMON + fs]
  ]) {
    const h = gl.createShader(t);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw Error(name + ': ' + gl.getShaderInfoLog(h));
    gl.attachShader(p, h);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(name + ' link: ' + gl.getProgramInfoLog(p));
  const u = {},
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const a = gl.getActiveUniform(p, i),
      k = a.name.replace('[0]', '');
    u[k] = gl.getUniformLocation(p, a.name);
  }
  progs[name] = { p, u, frame: -1 };
}
export function openShaders() {
  for (const k in FS) if (!['dot', 'ground', 'shadow', 'stroke'].includes(k)) prog(k, QUAD, FS[k]);
  prog('ground', GROUND, FS.ground);
  prog('shadow', SHADOW, FS.shadow);
  prog('stroke', STROKE, FS.stroke);
  prog('flake', FLAKE, FS.dot);
  prog('bit', BIT, FS.dot);
  bake();
}
function bake() {
  const size = CELLS * 32,
    t = gl.createTexture(),
    f = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE6);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); // it repeats unless told otherwise
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.viewport(0, 0, size, size);
  const { p, u } = progs.rough;
  gl.useProgram(p);
  gl.uniform4f(u.uV, 0, 0, 1, 1);
  gl.uniform4f(u.uR, 0, 0, 1, 1);
  gl.uniform4f(u.uQ, 0, 0, 0, 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.deleteFramebuffer(f);
}
