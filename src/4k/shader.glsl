precision highp float;
uniform vec4 u,v;                    // u: time, kick, scene, song time; v: palette hue, palette spread
uniform sampler2D s;                 // one strip of text
#define T(q)texture2D(s,q).a
mat2 r(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float m(vec3 p){                     // the five solid worlds share one distance function
  vec3 q=p;
  if(u.z<5.){                        // SHIPS: a fleet of flat-shaded wedges
    q.xz=mod(p.xz+vec2(0,p.x),7.)-3.5;q.x=abs(q.x);
    q.y+=sin(p.z*.3+u.x)*.4;
    return min(max(dot(q,vec3(.7,0,.5))+abs(q.y)*1.9-.9,-q.z-.8),max(abs(q.x-.8)+abs(q.z+.4)*.3-.2,abs(q.y-.2)-.4))*.6;
  }
  if(u.z<6.)                         // LAND: sine hills, coloured in height bands
    return(p.y+sin(q.x*.4)*sin(q.z*.5+q.x*.2)*2.+sin(q.x)*sin(q.z)*.5)*.4;
  if(u.z<7.){                        // SOLID: cube to torus
    q.xz*=r(u.x);q.xy*=r(u.x*.7);p=abs(q);
    return mix(max(p.x,max(p.y,p.z))-1.,length(vec2(length(q.xz)-1.2,q.y))-.5,.5+.5*sin(u.x));
  }
  if(u.z<8.){                        // BLOBS
    float d=0.;
    for(float i=0.;i<6.;i++)d+=exp(3.-4.*length(p-sin(u.x*vec3(1,.7,1.3)+i*vec3(2,3,4))*1.4));
    return-log(d)/5.;
  }
  q.xz=floor(p.xz/3.);               // CITY
  p.xz=abs(mod(p.xz,3.)-1.5);
  return max(max(p.x,p.z)-1.,p.y-fract(sin(dot(q.xz,vec2(7,3)))*99.)*5.)*.6;
}
void main(){
  vec2 p=(gl_FragCoord.xy-vec2(160,100))/100.,q=p-vec2(sin(u.x),cos(u.x*1.7)*.4),k=p;
  float t=u.x,z=u.z,b=.8,w,l,a=0.;
  p*=1.-.1*u.y;
  if(z>7.&&z<9.)l=length(q),l<.6?p-=q*(1.-l*l*2.),b+=.3-l:b,z=sin(t*.4)>0.?1.:2.;            // LENS rides over plasma, then the tunnel
  l=length(p);w=atan(p.y,p.x);
  if(z<1.){b=0.;for(float i=0.;i<60.;i++)q=fract(sin(i*vec2(7,3))*99.)-.5,a=fract(i/9.7-t*.2),q=p-q/a,b+=.0005*(1.-a)/dot(q,q);w=l;}   // STARS
  else if(z<2.)w=sin(p.x*4.+t)+sin(p.y*5.-t)+sin(l*7.-t*2.)+sin(p.x*3.+p.y*4.+t);            // PLASMA
  else if(z<3.)q=vec2(w*2.546+sin(t),2./l+t*3.),w=floor(q.y)*.5,b*=(.4+mod(floor(q.x)+floor(q.y),2.))*l*1.3;    // TUNNEL
  else if(z<4.)q=p*r(t*.6)*(1.5+sin(t)),b=T(vec2(fract(q.x*.5)*.06,fract(-q.y)))+.3*mod(floor(q.x)+floor(q.y),2.)+.1,w=q.y*.5;  // ZOOM
  else if(z>8.&&z<10.){                                                                      // DEMON
    w=9.;for(float i=0.;i<5.;i++)q=p*r(i*1.2566+t*.3),w=min(w,abs(q.y-.24)+max(abs(q.x)-.75,0.));
    q.x=abs(p.x);w=min(min(w,abs(l-.8)),min(abs(length(vec2(q.x-.2,(p.y-q.x*.5)*2.))-.1),abs(p.y+.2+.1*abs(fract(p.x*6.)-.5))+max(q.x-.3,0.)));b=.02/w+max(0.,.4-p.y)*(1.+sin(sin(p.x*9.+t*2.)+p.y*6.-t*9.+sin(p.x*5.-t*3.)*2.))*.5;w=b*.5;
  }
  else if(z>9.&&z<11.){b=0.;for(float i=0.;i<50.;i++)q=p-vec2(sin(i*.21+t)*1.3,cos(i*.37+t*1.3)*.8),b+=.0015/dot(q,q);w=b;}     // DOTS
  else{
    vec3 o=vec3(0,3,t*4.),d=normalize(vec3(p,1.4)),n;
    z>5.&&z<8.?o=vec3(0,0,-3):(d.yz*=r(-.4),d.xz*=r(sin(t*.4)*.5),o);
    d.xy*=r(sin(t*.5)*.3);
    for(float i=0.;i<99.;i++)a+=l=m(o),o+=d*l;
    n=vec3(.02,0,0);n=normalize(vec3(m(o+n),m(o+n.yxy),m(o+n.yyx))-m(o));
    b=l<.1?max(dot(n,vec3(-.4,.8,-.5)),.1)*exp(-a*.03)*1.5:max(0.,.4-d.y);w=l<.1?floor(o.y*4.)*.2+n.x:d.y*2.;
    z>10.?b*=.4+step(.4,fract(o.y*3.))*step(.4,fract((o.x+o.z)*3.)):b;
  }
  vec3 c=(.6+.4*cos(w+v.x+v.y*vec3(0,1,2)))*b*(1.+u.y);
  q=k*vec2(.024,-1.)+vec2(.029,.5);u.w<7.&&abs(k.y)<.5?c+=T(q):c;                            // title
  q=vec2(k.x*.05+t*.03,-k.y*4.-3.4+sin(k.x*4.+t*4.)*.3);q.y>0.&&q.y<1.?c+=T(q):c;            // sine scroller
  gl_FragColor=vec4(floor(c*8.+fract(dot(floor(mod(gl_FragCoord.xy,2.)),vec2(.5,.75))))/8.,1);
}
