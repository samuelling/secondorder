// GLSL that the raymarched sizes share
const G0 = `out vec4 o;uniform vec2 r;uniform float t,b,k,s,e,bar,d,u;uniform vec4 q;uniform vec3 C0,C1,C2;uniform float sp[16];uniform sampler3D N3;
#define S(a,b,x) smoothstep(a,b,x)
#define sat(x) clamp(x,0.,1.)
const float PI=3.14159265,TAU=6.2831853;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(vec3 p){return vec3(pcg(uvec3(ivec3(floor(p)))))*2.3283064e-10;}
vec3 h3(vec2 p){return h3(vec3(p,17.));}float h1(float p){return h3(vec3(p,5.,9.)).x;}
float ign(vec2 f){return fract(52.9829189*fract(dot(f,vec2(.06711056,.00583715))));}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N3,(i+f+.5)/NS,0.).r;}
float fbm(vec3 p){float a=.5,v=0.;for(int i=0;i<5;i++){v+=a*n3(p);p=p*2.03+7.1;a*=.5;}return v;}
float fbm3(vec3 p){return .55*n3(p)+.3*n3(p*2.03+7.1)+.15*n3(p*4.1+3.3);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float box2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float tor(vec3 p,float a,float b){return length(vec2(length(p.xz)-a,p.y))-b;}
float cap(vec3 p,vec3 a,vec3 b,float r){p-=a;b-=a;return length(p-b*sat(dot(p,b)/dot(b,b)))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r0,float r1){p-=a;b-=a;float h=sat(dot(p,b)/dot(b,b));return length(p-b*h)-mix(r0,r1,h);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
vec3 pal(float x){return mix(mix(C0,C1,S(0.,.5,x)),C2,S(.5,1.,x));}
void cam(out vec3 rd,vec3 ro,vec3 a,float ro_,float f){vec2 p=(gl_FragCoord.xy*2.-r)/min(r.y,r.x*1.3);vec3 w=normalize(a-ro),x=normalize(cross(w,vec3(sin(ro_),cos(ro_),0))),y=cross(x,w);rd=normalize(p.x*x+p.y*y+f*w);}
vec2 sph(vec3 ro,vec3 rd,float R){float b=dot(ro,rd),c=dot(ro,ro)-R*R,h=b*b-c;if(h<0.)return vec2(1e5,-1e5);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 stars(vec3 d){vec3 c=vec3(0);for(int i=0;i<2;i++){vec3 p=d*(90.+60.*float(i)),f=floor(p),h=h3(f);float l=length(p-f-.3-.4*h);c+=S(.13,.0,l)*step(.93,h.x)*(.3+3.*h.y*h.y*h.y)*mix(vec3(1,.7,.45),vec3(.6,.8,1.),h.z);}return c;}
`;
// a horned head, facing +z, about 1.6 tall without the horns. x: distance, y: material (0 skin 1 horn 2 tooth 3 eye). jw opens the jaw.
const GDEMON = `float horn(vec3 p){vec2 C=vec2(.33,1.42);p.z+=.02+.34*S(.8,2.1,p.y);float a=clamp(atan(p.y-C.y,p.x-C.x),-1.5,1.25),h=(a+1.5)/2.75,R=mix(.205,.014,pow(h,.8));float l=length(vec3(p.xy-C-.63*vec2(cos(a),sin(a)),p.z));return (l-R-.013*sin(a*38.)*(1.-h)*S(.02,.12,h))*.82;}
vec2 demon(vec3 p,float jw){vec3 w=p;p.x=abs(p.x);float jy=S(-.28,-.5,p.y)*S(-.6,.2,p.z);p.y+=jy*jw*.9;
float d=ell(p-vec3(0,.38,-.12),vec3(.72,.76,.86));d=smin(d,ell(p-vec3(0,-.34,.14),vec3(.5,.64,.6)),.28);
d=smin(d,cone(p,vec3(0,-.66,.42),vec3(0,-1.16,.6),.23,.045),.2);d=smin(d,cap(p,vec3(.3,-.64,.2),vec3(.56,-.2,-.05),.13),.16);
d=smax(d,-ell(p-vec3(.6,-.4,.42),vec3(.17,.26,.2)),.2);
d=smin(d,cone(p,vec3(.06,.13,.83),vec3(.66,.52,.42),.1,.14),.13);d=smin(d,ell(p-vec3(.46,-.08,.49),vec3(.21,.11,.19)),.13);
d=smin(d,cone(p,vec3(0,.16,.74),vec3(0,-.2,.96),.07,.1),.12);d=smin(d,length(p-vec3(.095,-.2,.85))-.068,.06);
d=smax(d,-(length(p-vec3(.06,-.27,.95))-.04),.03);
d=smin(d,cap(p,vec3(.1,.3,.76),vec3(.3,.62,.6),.03),.12);
vec3 y=p-vec3(.3,.055,.74);y.xy*=rot(-.5);d=smax(d,-ell(y,vec3(.2,.08,.26)),.06);
d=smin(d,cap(p,vec3(.16,.0,.72),vec3(.36,-.24,.56),.03),.1);
d=smin(d,cone(p,vec3(.66,.16,-.12),vec3(1.16,.6,-.36),.15,.012),.1);
float my=w.y+.5+w.x*w.x*-.6+jw*.42;float mh=.03+jw*.5;vec3 m=vec3(w.x,my,w.z-.6);float mo=ell(m,vec3(.38,mh,.5));d=smax(d,-mo,.03);
vec2 z=vec2(d,-mo>d-.035?4.:0.);float h=horn(w*vec3(sign(w.x),1,1));if(h<z.x)z=vec2(smin(h,d,.05),1.);
float tx=p.x-.035,ti=clamp(floor(tx/.078+.5),0.,3.),fx=tx-ti*.078,L=ti==2.?.2:.09,zz=.735-.95*p.x*p.x;float ty=w.y+.475+w.x*w.x*-.6;
float te=max(length(vec2(fx,w.z-zz))-.037*sat(1.+(ty)/L),max(ty,-ty-L));ty=-(w.y+.525+w.x*w.x*-.6+jw*.9);te=min(te,max(length(vec2(fx,w.z-zz+.03))-.033*sat(1.+ty/L*1.1),max(ty,-ty-L*.9)));te*=.7;if(te<z.x)z=vec2(te,2.);
y=p-vec3(.29,.05,.63);y.xy*=rot(-.5);float ey=ell(y,vec3(.14,.066,.12));if(ey<z.x)z=vec2(ey,3.);return z;}
`;
// the noise volume: smooth random numbers that tile
const noise3 = (n, f = 'r8') => { const R = rng(9), ch = FM[f][3], d = new Uint8Array(n * n * n * ch); for (let i = 0; i < d.length; i++) d[i] = R() * 256; return tex(n, n, f, { d: n, data: d, k: 'tex' }); };
// points that know only their own number: position, colour and focus all come from gl_VertexID
const PTV = body => `uniform mat4 V;uniform vec3 eye;uniform vec2 r;uniform float t,b,k,s,e,d,u,foc,apt,siz,gain,N;uniform vec4 q;uniform vec3 C0,C1,C2;uniform float sp[16];uniform sampler3D N3;out vec3 c;out float bk;
#define S(a,b,x) smoothstep(a,b,x)
#define sat(x) clamp(x,0.,1.)
const float TAU=6.2831853;mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 H(int i,int j){return vec3(pcg(uvec3(i,j,77)))*2.3283064e-10;}vec3 ball(vec3 h){float z=h.x*2.-1.,a=h.y*TAU;return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z);}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N3,(i+f+.5)/NS,0.).r;}
vec3 curl(vec3 p){vec2 e=vec2(.1,0);vec3 a=vec3(n3(p+31.),n3(p+77.),n3(p));return vec3(n3(p+e.yxy)-a.z-n3(p+77.+e.yyx)+a.y,n3(p+31.+e.yyx)-a.x-n3(p+e.xyy)+a.z,n3(p+77.+e.xyy)-a.y-n3(p+31.+e.yxy)+a.x)*10.;}
vec3 pal(float x){return mix(mix(C0,C1,S(0.,.5,x)),C2,S(.5,1.,x));}
${body}
void main(){vec3 p,l;float z=1.;place(gl_VertexID,p,l,z);gl_Position=V*vec4(p,1);float w=gl_Position.w,a=siz*z*r.y/max(w,.05),co=abs(w-foc)/max(w,.1)*apt*r.y,P=max(a+co,1.3);P=min(P,r.y*.16);gl_PointSize=P;bk=S(3.,9.,P);c=l*gain*a*a/(P*P)*S(.05,.6,w);if(w<.05)gl_Position=vec4(9,9,9,1);}`;
const PTF = 'in vec3 c;in float bk;out vec4 o;void main(){float d=length(gl_PointCoord*2.-1.);o=vec4(c*mix(exp(-d*d*3.)*1.6,smoothstep(1.,.86,d)*(.75+.6*smoothstep(.55,.95,d)),bk)*step(d,1.),1);}';
const points = (p, n, o) => { into(HD, RW, RH); blend('add'); if (use(p, CU, { N: n, ...o })) gl.drawArrays(gl.POINTS, 0, n); blend(0); };
