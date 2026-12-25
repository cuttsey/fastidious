/* The picture machine. One picture is regraded into a palette, then remade in a style: ink, thread, glass, chrome.
   Everything is drawn live, so a change of palette, style or picture is one number changing. */
window.fdStage = canvas => {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
  const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0,1); }`;
  const GRADE = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D img; uniform vec3 have[5], want[5], focus; uniform float mixed, focused;
vec3 lab(vec3 c){ c = mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045,c));
  vec3 l = pow(max(mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c,0.), vec3(1./3.));
  return mat3(.2104542553,1.9779984951,.0259040371,.793617785,-2.428592205,.7827717662,-.0040720468,.4505937099,-.808675766)*l; }
vec3 rgb(vec3 k){ vec3 l = vec3(k.x+.3963377774*k.y+.2158037573*k.z, k.x-.1055613458*k.y-.0638541728*k.z, k.x-.0894841775*k.y-1.291485548*k.z); l = l*l*l;
  vec3 c = clamp(mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.707614701)*l,0.,1.);
  return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c)); }
void main(){ vec3 k = lab(texture(img, vec2(v.x,1.-v.y)).rgb), d = vec3(0); float s = 0.;
  for(int i=0;i<5;i++){ vec3 e = k-have[i]; float w = exp(-dot(e*e, vec3(.5,2.,2.))/.011)+1e-7; d += w*(want[i]-have[i])*vec3(.6,1.,1.); s += w; }
  k += d/s*mixed;
  float far = smoothstep(.09,.2,distance(k*vec3(.7,1.3,1.3), focus*vec3(.7,1.3,1.3)));
  k = mix(k, vec3(k.x*.55, k.yz*.12), far*focused); o = vec4(rgb(k),1); }`;
  const LOOK = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D pic, old; uniform vec2 res, ptr, origin; uniform vec4 rect; uniform vec3 pal[5], ground, ink, hot, cool, K; uniform float t, wipe, scrim, ratio, push; uniform vec2 at; uniform int mode;
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*ns(p); p=p*2.03+7.; a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float lu(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
float ar;
vec2 cover(vec2 u){ vec2 k = ar>ratio ? vec2(1.,ratio/ar) : vec2(ar/ratio,1.); float z = .93-.05*push-.012*sin(t*.12); vec2 h=k*z*.5+.007; return clamp(at,h,1.-h)+(u-.5)*k*z+ptr*.012; }
vec3 T(vec2 u,float l){ vec2 c=cover(u); return textureLod(pic, vec2(c.x,1.-c.y), l).rgb; }
float Y(vec2 u,float l){ return lu(T(u,l)); }
float S(vec2 u,float l){ float e=exp2(l)/1000.*.55; vec2 d=vec2(e/ar,e); return (Y(u,l)*2.+Y(u+d,l)+Y(u-d,l)+Y(u+vec2(d.x,-d.y),l)+Y(u+vec2(-d.x,d.y),l)+Y(u+vec2(d.x*1.5,0),l)+Y(u-vec2(d.x*1.5,0),l)+Y(u+vec2(0,d.y*1.5),l)+Y(u-vec2(0,d.y*1.5),l))/10.; }
vec3 flat5(float x){ x=clamp(x,0.,.999)*5.; return pal[int(x)]; }
float lev(vec2 u,float l){ return clamp((S(u,l)-.08)/.8,0.,1.); }
float dotk(vec2 q,float a,float f,float d){ vec2 g=rot(a)*q*f; g=fract(g)-.5; return 1.-smoothstep(-.07,.07,length(g)-sqrt(clamp(d,0.,1.))*.72); }
float edge(vec2 u,float e){ vec2 d=vec2(e/ar,e); return length(vec2(Y(u+d*vec2(1,0),1.)-Y(u-d*vec2(1,0),1.), Y(u+d*vec2(0,1),1.)-Y(u-d*vec2(0,1),1.))); }
vec3 near(vec3 c){ float b=9.; vec3 r; for(int i=0;i<5;i++){ float d=distance(c,pal[i]); if(d<b){b=d;r=pal[i];} } return r; }
vec3 duo(float x){ return x<.5 ? mix(pal[0],hot,smoothstep(0.,.5,x)) : mix(hot,pal[4],smoothstep(.5,1.,x)); }
vec3 look(vec2 u){
  vec2 q=vec2(u.x*ar,u.y), px=vec2(1./(res.y*rect.w)); float g=h1(floor(gl_FragCoord.xy)), k=K.x; vec3 c;
  if(mode==1){ float y=Y(u,1.); vec3 p=T(u+.004,1.); float w=clamp((max(p.r,max(p.g,p.b))-min(p.r,min(p.g,p.b)))*1.7,0.,1.);
    float a=dotk(q,.3,95.*k,(1.-y)*.95), b=dotk(q+.004,1.3,95.*k,w*.8+.05); float tooth=.86+.14*step(.25,ns(q*420.)); c=pal[4]; c*=mix(vec3(1),cool,b*tooth); c*=mix(vec3(1),hot,a*tooth*smoothstep(.15,.6,1.-y)); c*=mix(vec3(1),pal[0],dotk(q,.8,95.*k,smoothstep(.55,1.,1.-y))*tooth); return c*(.97+.03*g); }
  if(mode==2){ float y=lev(u,3.); c=flat5(floor(y*4.)/4.+.1); float d=dotk(q,.78,62.*k,.5-abs(fract(y*4.)-.5)); c=mix(c,mix(flat5(y+.3),pal[4],.25),d*.85); return mix(c,pal[0],smoothstep(.1,.2,edge(u,.0035))); }
  if(mode==3){ float y=Y(u,1.5), f=128.*k; vec2 w=q+vec2(0,(Y(u,4.)-.5)*.05); float s=0., d=1.-y;
    vec3 a=vec3(.35,-.5,1.35); for(int i=0;i<3;i++){ float th=clamp((d-float(i)*.24)*1.35,0.,.62); float l=abs(fract((rot(a[i])*w).y*f)-.5)*2.; s=max(s,1.-smoothstep(th-.16,th+.16,l)); }
    s=max(s*smoothstep(.02,.2,d),smoothstep(.16,.3,edge(u,.0025))); c=mix(pal[4],pal[0],s*(.88+.12*ns(q*300.))); return mix(c,mix(c,hot,.8),K.y*smoothstep(.25,.6,lev(u,5.))*(1.-smoothstep(.6,.85,lev(u,5.)))*(1.-s)); }
  if(mode==4){ float l=3.2+.5*k, a=lev(u,l)*4.999, b=lev(u+vec2(-.007/ar,-.011),l+.4)*4.999; c=pal[int(a)]; float sh=max(0.,floor(b)-floor(a)); c*=1.-min(sh,1.)*.34*K.y; c*=1.+.05*K.y*(fbm(q*90.)-.5); return c; }
  if(mode==5){ float n=120.*k; vec2 cell=(floor(q*n)+.5)/n; vec2 i=mod(floor(q*n),4.); float b=mod(i.x*2.+i.y*3.+floor(i.x/2.)*1.+floor(i.y/2.)*5.,16.)/16.-.45; vec3 s=T(vec2(cell.x/ar,cell.y),3.); return near(s+b*.26); }
  if(mode==6){ vec2 w=q*1.4; float s=t*.13; for(int i=0;i<3;i++) w+=.32*vec2(sin(w.y*2.3+s+float(i)),cos(w.x*2.1-s*1.1)); vec2 uu=u+(w-q*1.4)*.07*(1.+K.z); float y=S(uu,3.4)+fbm(w*.8)*.5;
    if(K.y>.5){ float x=fract(y*.55+s*.1); vec3 m=mix(pal[1],pal[2],smoothstep(.1,.4,x)); m=mix(m,pal[3],smoothstep(.4,.65,x)); m=mix(m,pal[4],smoothstep(.7,.95,x)); return mix(m,T(uu,2.),.28)+(.5-g)*.035; }
    float x=fract(y*3.2*k-s*.35); c=pal[int(clamp(x*2.3+smoothstep(.05,.8,S(uu,2.4))*2.9,0.,4.99))]; return c; }
  if(mode==7){ if(K.y>.5){ vec2 m=vec2(.5*ar,.5)+ptr*vec2(ar*.42,.42)+vec2(sin(t*.4),cos(t*.33))*.05; vec3 base=T(u,1.5); float acc=0.; vec2 off=vec2(0); float rim=0.;
      for(int i=0;i<4;i++){ float a=float(i)*1.7; vec2 ctr=m+(i==0?vec2(0):vec2(cos(a+t*.2)*.36*ar*.55,sin(a*1.3+t*.17)*.3)); float r=i==0?.24:.09+.03*float(i); vec2 d=q-ctr; float x=length(d)/r; if(x<1.){ float z=sqrt(1.-x*x); off=-d*(1.-z)*1.5; acc=1.; rim=pow(x,7.); } }
      if(acc>0.){ vec2 uo=u+vec2(off.x/ar,off.y); c=vec3(T(uo+off*.05,0.).r,T(uo,0.).g,T(uo-off*.05,0.).b); return c*1.06+rim*.45*pal[4]; } return base*.93; }
    float n=22.*k, x=fract(q.x*n)-.5; vec2 uo=u+vec2(x*.085/ar,0.); c=vec3(T(uo+vec2(.003,0),1.).r,T(uo,1.).g,T(uo-vec2(.003,0),1.).b); return c*(.86+.28*smoothstep(-.5,.5,x))+smoothstep(.42,.5,abs(x))*.1; }
  if(mode==8){ vec2 n=vec2(92.,52.)*k/vec2(1.); n.x=floor(52.*k*ar*1.7); n.y=floor(52.*k); vec2 cell=floor(u*n), f=fract(u*n); float y=pow(Y((cell+.5)/n,3.),1.1); vec2 d=floor(f*vec2(5,7)); float on=step(h1(d+floor(y*9.)*13.+3.),y*1.05)*step(.0,y-.07); on*=step(d.x,3.5)*step(d.y,5.5);
      float flick=step(.996,h1(cell+floor(t*6.))); vec2 s=fract(f*vec2(5,7))-.5; c=mix(pal[0]*.6,mix(hot,pal[4],smoothstep(.55,.95,y)),on*smoothstep(.6,.3,length(s))*(.35+y)+flick*.5); return c*(.9+.1*sin(gl_FragCoord.y*1.6)); }
  if(mode==9){ vec2 m=vec2((.62+ptr.x*.4)*ar,.42+ptr.y*.4); float l=exp(-dot(q-m,q-m)*3.2/k); c=T(u,0.); c=mix(vec3(lu(c)),c,.75); c=pow(c,vec3(1.25))*(.16+1.35*l); float e=smoothstep(.05,.3,edge(u,.004)); return mix(c,hot,e*.5*(.25+l))+ (g-.5)*.03; }
  if(mode==10){ float e=.03; vec2 d=vec2(e/ar,e); float y=S(u,4.6); vec2 n=vec2(S(u+vec2(d.x,0),4.6)-S(u-vec2(d.x,0),4.6),S(u+vec2(0,d.y),4.6)-S(u-vec2(0,d.y),4.6))*2.2; float r=n.x*1.4+n.y*2.4+y*2.2+u.y*.8+t*.04+ptr.x*.4; float b=.5+.5*sin(r*6.283); float b2=.5+.5*sin(r*12.566+1.);
      c=mix(pal[0],pal[4],smoothstep(.25,.75,b)); c=mix(c,vec3(1),pow(b2,9.)*.85); vec3 ir=.5+.5*cos(6.283*(r*.5+vec3(0,.33,.67))); return mix(c,mix(hot,cool,b)*(.55+.7*b2)+ir*.25*K.y,.35+.4*K.y)*mix(.3,1.18,smoothstep(.04,.62,Y(u,1.8))); }
  if(mode==11){ float e=smoothstep(.035,.13,edge(u,.0022))+.6*smoothstep(.05,.16,edge(u,.006)); vec2 gr=abs(fract(q*vec2(12.)+.5)-.5)*res.y*rect.w/12.; float l=1.-smoothstep(.3,1.1,min(gr.x,gr.y)); vec2 g2=abs(fract(q*60.+.5)-.5)*res.y*rect.w/60.; float l2=1.-smoothstep(.2,1.,min(g2.x,g2.y));
      vec3 bg=K.y>.5?pal[4]:mix(pal[0],cool,.28), fg=K.y>.5?pal[0]:pal[4]; float wob=K.y>.5?ns(q*70.)*.5+.5:1.; c=mix(bg,fg,(l*.22+l2*.07)*(K.y>.5?.35:1.)); c=mix(c,fg,min(e,1.)*wob); return mix(c,hot,K.z*smoothstep(.55,.7,Y(u,5.))*.55*(1.-min(e,1.))); }
  if(mode==12){ float n=fbm(q*7.)*.35+ns(q*330.)*.3; float y=Y(u,.5); float th=smoothstep(.36,.5,y*1.15+n-.24); c=mix(pal[0],pal[4],th); c=mix(c,hot,smoothstep(.5,.62,fbm(q*2.2+3.)+.25*(1.-u.y)-.12)*K.y*th); float fold=smoothstep(.004,.0,abs(q.x-ar*.52+.004*sin(q.y*40.)))+smoothstep(.003,.0,abs(q.y-.47)); return mix(c,pal[4],fold*.5)-.05*step(.985,h1(floor(q*420.))); }
  if(mode==13){ vec2 r=vec2(.0075*k/ar,.0075*k); float bv=9.; for(int s=0;s<4;s++){ vec2 sg=vec2(s%2==0?1.:-1.,s<2?1.:-1.); vec3 m=vec3(0),m2=vec3(0); for(int i=0;i<3;i++) for(int j=0;j<3;j++){ vec3 a=T(u+sg*r*vec2(i,j)+(fbm(q*14.)-.5)*.006,1.5); m+=a; m2+=a*a; } m/=9.; m2=m2/9.-m*m; float vv=m2.r+m2.g+m2.b; if(vv<bv){ bv=vv; c=m; } }
      float w=fbm(q*vec2(18.,60.)); c=mix(vec3(lu(c)),c,1.25); c=floor(c*14.+w)/14.; return c*(.93+.14*w)+(1.-smoothstep(.0,.05,min(min(u.x,1.-u.x),min(u.y,1.-u.y))+fbm(q*9.)*.03-.015))*K.y*(pal[4]-c); }
  if(mode==14){ float n=min(34.*k,res.y*rect.w/9.); vec2 p=q*n, i=floor(p), f=fract(p); float a=9.,b=9.; vec2 id; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o2=vec2(x,y), r=o2+vec2(h1(i+o2),h1(i+o2+9.))*.85-f; float d=dot(r,r); if(d<a){ b=a; a=d; id=i+o2+f+r-f; id=(i+f+r); } else if(d<b) b=d; }
      float e=sqrt(b)-sqrt(a); c=mix(T(vec2(id.x/n/ar,id.y/n),3.),T(u,2.),.3); c=mix(vec3(lu(c)),c,1.55)*(.85+.4*ns(q*40.+id)); float sun=.75+.5*exp(-3.*length(q-vec2((.6+ptr.x*.5)*ar,.35+ptr.y*.5))); return mix(pal[0]*.35,c*sun,smoothstep(.05,.11,e)); }
  if(mode==15){ vec2 n=vec2(4.,3.); vec2 a=u*n; vec4 box; int id; if(a.x<2.&&a.y<2.){box=vec4(0,0,2,2);id=0;} else if(a.x>=2.&&a.y<1.){box=vec4(2,0,2,1);id=1;} else if(a.x<3.&&a.y<2.){box=vec4(2,1,1,1);id=2;} else if(a.x>=3.&&a.y<3.){box=vec4(3,1,1,2);id=3;} else if(a.x<1.){box=vec4(0,2,1,1);id=4;} else {box=vec4(1,2,2,1);id=5;}
      vec2 f=(a-box.xy)/box.zw, sz=box.zw/n*vec2(ar,1.), p=(f-.5)*sz; float gap=.011, rr=.03*(1.-K.y); vec2 d=abs(p)-sz*.5+gap+rr; float s=length(max(d,0.))+min(max(d.x,d.y),0.)-rr; 
      if(id==2) c=hot; else if(id==4) c=cool; else { float z=id==0?.8:id==3?.5:.62; vec2 ctr=id==0?vec2(.42,.5):id==1?vec2(.6,.3):id==3?vec2(.68,.55):vec2(.4,.72); c=T(ctr+(f-.5)*box.zw/n*z*(id==0?1.4:1.6)+.01*sin(t*.3+float(id)),0.); } if(id==2) c=mix(c,pal[4],1.-smoothstep(.0,.004,abs(length(p)-.07)-.012)); if(id==4) c=mix(c,pal[0],step(abs(p.y+sin(p.x*30.+t)*.025),.006)); return mix(c,ground,smoothstep(0.,.003,s)); }
  if(mode==16){ vec2 r=rot(-.42)*(q-vec2(ar*.5,.5)); float n=5.*k, id=floor(r.x*n), off=(h1(vec2(id,3.))-.5)*.22; float f=fract(r.x*n); vec2 uo=u+vec2(sin(.42)*off/ar,off*.9); float m=mod(id+20.,4.); if(m<1.) c=duo(smoothstep(.1,.85,Y(uo,1.))); else if(m<2.) c=T(uo,0.); else if(m<3.){ float y=smoothstep(.35,.4,Y(uo,1.5)); c=mix(pal[0],pal[4],y); } else c=mix(hot,pal[0],dotk(q,.4,70.,(1.-Y(uo,2.))*.7)); c*=1.-.35*smoothstep(.12,.0,f)*K.y; return c; }
  if(mode==17){ c=pal[4]; vec2 a=q-vec2(ar*.5,.5); float asp=min(1.,ar/1.5); a/=asp; float s=length(a-vec2(-.3,.02))-.4; float sq=max(abs(a.x-.42),abs(a.y+.18))-.27; vec2 tr=a-vec2(.4,.36); float tri=max(abs(tr.x)*.87+tr.y*.5,-tr.y)-.13;
      c=mix(c,cool,step(length(a-vec2(.62,-.02))-.2,0.)); c=mix(c,hot,step(sq,0.)); vec2 uq=(a-vec2(.42,-.18))*2.2; c=mix(c,mix(hot,pal[0],smoothstep(.55,.2,Y(vec2(.65)+uq*.3,2.))),step(sq+.05,0.)); c=mix(c,T(u,0.),step(s,0.)); c=mix(c,pal[0],step(abs(s+.03),.004)); c=mix(c,pal[0],step(tri,0.)); float str=step(.5,fract((a.x+a.y)*26.)); c=mix(c,mix(pal[4],pal[0],str),step(max(abs(a.x+.62),abs(a.y-.36))-.1,0.)*K.y); return c*(.97+.05*ns(q*260.)); }
  if(mode==18){ c=pal[0]; float n=52.*k; for(int i=0;i<5;i++){ float row=floor(u.y*n)+float(i); float yy=(row+.5)/n; float h=(Y(vec2(u.x,yy),2.6))*4.2/n+fbm(vec2(q.x*9.,row+t*.25))*.6/n; float d=(yy-h)-u.y; if(d<0.) c=pal[0]; float l=1.-smoothstep(.0,1.8,abs(d)*res.y*rect.w/1.6); float yv=Y(vec2(u.x,yy),2.); c=mix(c,mix(cool,mix(hot,pal[4],smoothstep(.4,.9,yv)),smoothstep(.1,.5,yv)),l); } return c; }
  if(mode==19){ float n=74.*k; vec2 p=q*n, i=floor(p), f=fract(p)-.5; vec3 s=near(T(vec2((i.x+.5)/n/ar,(i.y+.5)/n),3.)*1.05); float x=min(abs(f.x-f.y),abs(f.x+f.y)); float th=smoothstep(.2,.12,x); float sh=.72+.5*smoothstep(.22,.0,x)+.12*sin((f.x+f.y)*44.); vec3 cl=mix(pal[4],ground,.4)*(.86+.1*step(.5,fract(p.x*2.))+.06*step(.5,fract(p.y*2.))); return mix(cl*.9,s*sh,th); }
  if(mode==20){ float y=S(u,3.6)*1.1+fbm(q*2.+t*.02)*.35; float f=y*16.*k, w=fwidth(f); float l=1.-smoothstep(.6,1.6,abs(fract(f)-.5)/w), big=step(fract(f/5.),.2); c=mix(pal[4],flat5(clamp(y*.8,0.,1.)),.55); return mix(c,pal[0],(1.-smoothstep(.5,1.5,(.5-abs(fract(f)-.5))/w))*(.45+.55*big)); }
  if(mode==21){ float b=floor(u.y*24.), s=step(.62,h1(vec2(b,floor(t*2.5))))*(h1(vec2(b,floor(t*2.5)+4.))-.5)*.16; float a=.009; vec2 uo=u+vec2(s,0); c=vec3(T(uo+vec2(a,0),0.).r,T(uo,0.).g,T(uo-vec2(a,0),0.).b); vec3 d=mix(cool,hot,smoothstep(.2,.7,Y(uo,1.))); c=mix(c,d,.42*step(.0001,abs(s))+.12); c=mix(c,pal[4],step(.992,h1(vec2(b*3.,floor(t*4.))))*.6); return c*(.84+.16*step(.45,fract(gl_FragCoord.y/3.))); }
  if(mode==22){ float l=4.1; float a=lev(u,l)*4.999, e=.012; vec2 d=vec2(e/ar,e); float fa=smoothstep(.0,.5,fract(a)); float hx=0.,hy=0.; 
      #define H(z) (floor(lev(z,l)*4.999)+smoothstep(.0,.45,fract(lev(z,l)*4.999)))
      hx=H(u+vec2(d.x,0))-H(u-vec2(d.x,0)); hy=H(u+vec2(0,d.y))-H(u-vec2(0,d.y)); vec3 n=normalize(vec3(-hx,-hy,1.1)); float li=dot(n,normalize(vec3(-.5+ptr.x,-.7+ptr.y,.8))); c=mix(flat5(a/5.),pal[4],.12); c*=.62+.55*li; c+=pow(max(li,0.),22.)*.4; return c; }
  if(mode==23){ float n=min(104.*k,res.y*rect.w/6.); vec2 i=(floor(q*n)+.5)/n; float y=smoothstep(.03,.85,Y(vec2(i.x/ar,i.y),2.4)); bool dk=lu(ground)<.3; float r=(dk?y:1.-y); float pulse=.06*sin(t*1.4+i.x*7.+i.y*5.); float d=length((q-i)*n); float m=1.-smoothstep(-.05,.05,d-(.08+.42*r+pulse*r)); vec3 s=mix(cool,hot,smoothstep(.35,.75,y)); s=mix(s,dk?pal[4]:pal[0],smoothstep(.7,.95,r)); return mix(ground,s,m); }
  if(mode==24){ float y=smoothstep(.04,.92,Y(u,0.)); y=clamp((y-.5)*1.25+.5,0.,1.); c=K.y>.5?mix(pal[0]*.4+hot*.35,mix(pal[4],hot,.12),y):duo(y); if(K.z>.5){ float p=fbm(q*120.); c=mix(c,pal[4],smoothstep(.62,.75,p)*.35); } return c+(g-.5)*.05; }
  if(mode==25){ float n=26.*k; vec2 s=vec2(1.732,3.); vec2 p=q*n; vec4 hc=floor(vec4(p,p-vec2(.866,1.5))/s.xyxy)+.5; vec4 h=vec4(p-hc.xy*s,p-(hc.zw+.5)*s); vec4 z=dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,hc.xy*s):vec4(h.zw,(hc.zw+.5)*s); vec2 a=z.xy, ce=z.zw/n; c=T(vec2(ce.x/ar,ce.y),3.5); float an=atan(a.x,-a.y); float fc=an>2.094||an<-2.094?2.:an>0.?0.:1.; an=atan(a.y,a.x); float sh; if(a.y<-abs(a.x)*.577) sh=1.22; else if(a.x<0.) sh=.86; else sh=.56; return mix(c,near(c),.35)*sh; }
  if(mode==26){ float n=min(24.*k,res.y*rect.w/12.); vec2 p=q*n*vec2(1.,2.); float bd=9.; vec2 bi; float row=floor(p.y); for(int j=1;j>=-1;j--){ float r=row+float(j); float ox=mod(r,2.)*.5; vec2 ce=vec2(floor(p.x-ox)+.5+ox,r); vec2 d=vec2(p.x-ce.x,(p.y-ce.y)*.5); if(length(d)<.5&&d.y>=-.01){ bi=ce; bd=length(d); } } if(bd>1.) { bi=vec2(floor(p.x)+.5,row); bd=.5; }
      c=mix(T(vec2(bi.x/n/ar,(bi.y+.4)/n/2.),3.),T(u,1.),.55); c=mix(vec3(lu(c)),c,1.35); float ring=smoothstep(.045,.02,abs(bd-.46))+.5*smoothstep(.03,.01,abs(bd-.34))+.35*smoothstep(.025,.008,abs(bd-.22)); return mix(c*(.75+.6*(.5-bd)+.2),mix(hot,pal[4],.25),clamp(ring,0.,1.)*.6); }
  c=T(u,0.); if(K.z>0.){ c=mix(c,vec3(lu(c)),.18); c=c*.86+.09; } float vg=length((u-.5)*vec2(1.,.9)); c*=1.-.22*smoothstep(.35,.85,vg); return c+(g-.5)*.035; }
void main(){ vec2 s=vec2(v.x,1.-v.y), u=(s-rect.xy)/rect.zw; ar=res.x*rect.z/(res.y*rect.w);
  vec3 c=ground; if(u.x>=0.&&u.y>=0.&&u.x<=1.&&u.y<=1.) c=look(u);
  if(scrim>.5&&scrim<1.5){ float a=smoothstep(1.,.38,s.x)*smoothstep(.05,.62,s.y); c=mix(c,ground,clamp(a*1.5,0.,.93)); }
  if(scrim>1.5){ float a=smoothstep(.28,.66,s.y); c=mix(c,ground,a*.94); }
  if(wipe<1.){ vec2 d=(s-origin)*vec2(res.x/res.y,1.); float r=length(d)+(fbm(d*5.)-.5)*.22; float R=wipe*2.35; float m=smoothstep(R,R-.03,r); vec3 b=texture(old,v).rgb; c=mix(b,c,m); c=mix(c,hot,smoothstep(.05,.0,abs(r-R))*.85*(1.-wipe)); }
  o=vec4(c,1); }`;

  const make = src => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, src]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };
  const grade = make(GRADE), look = make(LOOK);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (min = gl.LINEAR) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  const room = (w, h) => { const t = tex(gl.LINEAR_MIPMAP_LINEAR), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h, key: '' }; };
  const big = room(1600, 1000), small = room(512, 320), before = tex(), loaded = new Map();
  const flat = a => new Float32Array(a.flat()), unit = h => fdColour.rgb(h).map(c => c / 255);

  function picture(p) { if (!loaded.has(p)) { const t = tex(gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.image); gl.generateMipmap(gl.TEXTURE_2D); loaded.set(p, t); } return loaded.get(p); }
  function regrade(into, s) {
    const key = [s.picture.id, s.want, s.mixed.toFixed(3), s.focus, (s.focused || 0).toFixed(2)].join(); if (into.key === key) return; into.key = key;
    const t = picture(s.picture), { p, u } = grade; gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, into.f); gl.viewport(0, 0, into.w, into.h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(u.img, 0); gl.uniform3fv(u.have, flat(s.picture.five.map(c => fdColour.lab(c.hex)))); gl.uniform3fv(u.want, flat(s.want.map(fdColour.lab))); gl.uniform1f(u.mixed, s.mixed); gl.uniform1f(u.focused, s.focused || 0); gl.uniform3fv(u.focus, new Float32Array(fdColour.lab(s.focus || '#000000')));
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, into.t); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /* s: picture, want (five hexes, in the picture's order), mixed 0..1, colours (roles), shades (five, dark to light), mode, k */
  function draw(s, w, h, into = big) {
    regrade(into, s); const { p, u } = look; gl.useProgram(p); gl.viewport(0, canvas.height - h, w, h); gl.scissor(0, canvas.height - h, w, h); gl.enable(gl.SCISSOR_TEST);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, before); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, into.t); gl.uniform1i(u.pic, 0); gl.uniform1i(u.old, 1);
    const c = s.colours; gl.uniform2f(u.res, w, h); gl.uniform4fv(u.rect, s.rect || [0, 0, 1, 1]); gl.uniform2fv(u.ptr, s.ptr || [0, 0]); gl.uniform2fv(u.origin, s.origin || [.5, .5]); gl.uniform3fv(u.pal, flat(s.shades.map(unit)));
    for (const [k, v] of [['ground', c.ground], ['ink', c.ink], ['hot', c.main], ['cool', c.accent]]) if (u[k]) gl.uniform3fv(u[k], unit(v));
    gl.uniform3fv(u.K, s.k); gl.uniform1f(u.t, s.t || 0); gl.uniform1f(u.wipe, s.wipe ?? 1); gl.uniform1f(u.scrim, s.scrim || 0); gl.uniform1f(u.ratio, s.picture.image.width / s.picture.image.height); gl.uniform2fv(u.at, s.picture.at || [.5, .5]); gl.uniform1f(u.push, s.push || 0); gl.uniform1i(u.mode, s.mode);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
  }
  return {
    draw, forget: p => { gl.deleteTexture(loaded.get(p)); loaded.delete(p); },
    keep() { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, before); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); },
    /* a still for a shelf: drawn on a second, hidden canvas and copied out */
    still(to, s) { const w = to.width, h = to.height; if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); } draw(s, w, h, small); to.getContext('2d').drawImage(canvas, 0, 0, w, h, 0, 0, w, h); },
  };
};
