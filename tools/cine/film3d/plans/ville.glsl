#inclus plans/ciel.glsl
// LA VILLE SANS NUIT. Une case par immeuble (1 = 45 m environ), traversée
// case par case ; chaque immeuble est deux ou trois boîtes empilées.
const vec3 L2=vec3(.34202,.50,.79559);      // le second soleil (normalisé plus bas)
vec3 LS(){return normalize(L2);}
const vec3 ES=vec3(4.2,5.4,7.6)*.95;
float centre(vec2 c){vec2 d=(c-vec2(7.,26.))*vec2(1.,.72);return exp(-dot(d,d)/300.)+.5*exp(-dot(c-vec2(-30.,44.),c-vec2(-30.,44.))/160.)+.35*S(.55,.8,bruit2(c*.09+8.));}
float haut(vec2 c){float h=h21(c*1.7+3.);float b=.40+1.1*h*h+3.1*centre(c)*(.30+pow(h,2.)*1.9);
 if(h21(c+77.)<.10)b=.10;                   // une place, un parc
 return b*step(.0,1.);}
bool boiteR(vec3 ro,vec3 ird,vec3 c,vec3 b,out float t0,out vec3 n){vec3 m=(c-ro)*ird,k=abs(ird)*b,a=m-k,z=m+k;t0=max(max(a.x,a.y),a.z);float t1=min(min(z.x,z.y),z.z);
 if(t0>t1||t1<0.)return false;n=-sign(ird)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return true;}
struct Coup{float t;vec3 n;vec2 c;vec3 p;float h;int et;};
// les étages d'un immeuble
void corps(vec2 c,float H,int k,out vec3 ce,out vec3 de){vec2 r=h22(c+5.),o=(h22(c+9.)-.5)*.10;vec2 b=vec2(.30,.30)+r*.09;
 if(k==0){float e=H>1.8?H*.45:H;ce=vec3(o.x,e*.5,o.y);de=vec3(b.x,e*.5,b.y);}
 else if(k==1){float e=H*.86;ce=vec3(o.x,e*.5,o.y);de=vec3(b.x*.80,e*.5,b.y*.78);}
 else{ce=vec3(o.x,H*.5,o.y);de=vec3(b.x*.52,H*.5,b.y*.50);}}
bool ville(vec3 ro,vec3 rd,float tmax,int pas,out Coup r){r.t=1e5;vec3 ird=1./(abs(rd)+1e-6)*sign(rd+1e-12);vec2 c=floor(ro.xz+.5),s=sign(rd.xz);
 vec2 dt=abs(ird.xz),tn=(c+s*.5-ro.xz)*ird.xz;float t=0.;
 // on saute jusqu'aux toits
 for(int i=0;i<pas;i++){float H=haut(c);float tf=min(tn.x,tn.y);float yb=min(ro.y+rd.y*t,ro.y+rd.y*tf);
  if(yb<H+.1){int ne=H>1.8?3:1;for(int k=0;k<ne;k++){vec3 ce,de;corps(c,H,k,ce,de);float a;vec3 n;if(boiteR(ro,ird,vec3(c.x,0,c.y)+ce,de,a,n)&&a>1e-3&&a<r.t){r.t=a;r.n=n;r.c=c;r.h=H;r.et=k;}}
   if(ne==1&&H>.3){vec3 ce=vec3((h21(c+2.)-.5)*.3,H+.03,(h21(c+4.)-.5)*.3);float a;vec3 n;if(boiteR(ro,ird,vec3(c.x,0,c.y)+ce,vec3(.08,.05,.06),a,n)&&a>1e-3&&a<r.t){r.t=a;r.n=n;r.c=c;r.h=H;r.et=9;}}
   if(ne==3){float a;vec3 n;if(boiteR(ro,ird,vec3(c.x,H+.30,c.y),vec3(.008,.35,.008),a,n)&&a>1e-3&&a<r.t){r.t=a;r.n=n;r.c=c;r.h=H;r.et=8;}}}
  if(r.t<tf||tf>tmax)break;t=tf;if(tn.x<tn.y){tn.x+=dt.x;c.x+=s.x;}else{tn.y+=dt.y;c.y+=s.y;}
  if(rd.y>0.&&ro.y+rd.y*t>8.6)break;}
 float g=ro.y>0.&&rd.y<0.?-ro.y/rd.y:1e5;if(g<r.t){r.t=g;r.n=vec3(0,1,0);r.et=-1;r.c=floor((ro+rd*g).xz+.5);r.h=0.;}
 r.p=ro+rd*r.t;return r.t<tmax;}
float ombreV(vec3 p,vec3 l){Coup k;return ville(p+l*.004,l,60.,34,k)&&k.t<1e4?0.:1.;}
// allumees(t) : ce qui reste des lumières de la ville ; les quartiers
// s'éteignent l'un après l'autre
float allume(vec2 c,float t){float q=bruit2(c*.13+3.)*.62+h21(c)*.38;return S(.0,.06,q-S(38.6,44.8,t)*1.05+.02);}
vec3 coulR(Coup k,vec3 rd,float t,vec3 amb,float px){
 vec3 l=LS();vec3 S0=ES*transmis(.00002,l.y);vec3 n=k.n,p=k.p,c;float om=dot(n,l)>0.?ombreV(p+n*.002,l):0.;
 float al=allume(k.c,t);
 if(k.et<0){ // la rue : asphalte, marquages, arbres, réverbères
  vec2 q=fract(p.xz)-.5;float ax=min(.5-abs(q.x),.5-abs(q.y));vec3 b=vec3(.055,.058,.065);
  float parc=step(h21(k.c+77.),.10);b=mix(b,vec3(.03,.05,.022)*(.5+fbm2(p.xz*22.,3)),parc*step(.12,ax));
  b+=.16*S(.006+px,.0,abs(ax))*step(.5,fract((p.x+p.z)*6.))*(1.-parc);
  c=b*(amb*.55+S0*sat(n.y*l.y)*.32*om);
  vec2 lam=abs(fract(p.xz*4.)-.5);float rue=S(.14,.07,ax);
  c+=vec3(1.,.52,.18)*al*(.30*rue*(.4+S(.35,.0,length(lam)))+.02);
  // les voitures, de moins en moins de phares
  float v=.0;vec2 id=abs(q.x)>abs(q.y)?vec2(p.z,p.x):vec2(p.x,p.z);float voie=sign(fract(id.y)-.5);float f=fract(id.x*3.+voie*t*.9+h11(floor(id.y+.5)+voie*3.)*7.);
  v=S(.07,.0,abs(f-.5))*S(.024,.010,abs(abs(ax)-.022));c+=mix(vec3(1.,.09,.04),vec3(1.,.9,.72),step(0.,voie))*v*(.18+1.1*al);
  return c;}
 if(k.et==8)return vec3(.03)+vec3(1.8,.06,.03)*S(.55,.65,(p.y-k.h))*step(.5,fract(t*.7+h21(k.c)))*.8;
 vec3 b=mix(vec3(.17,.18,.20),mix(vec3(.30,.26,.22),vec3(.10,.13,.17),h21(k.c+13.)),h21(k.c+21.));
 if(n.y>.5){b*=.55+.5*fbm2(p.xz*30.,3);return b*(amb*.75+S0*l.y*.32*om);}
 // la façade : des étages, des travées, du verre qui prend le ciel
 float uu=abs(n.x)>.5?p.z:p.x;vec2 g=vec2(uu*40.,p.y*30.);vec2 id=floor(g),f=fract(g);float et=max(px*33.,.02);
 float w=S(.12-et,.12+et,f.x)*S(.88+et,.88-et,f.x)*S(.18-et,.18+et,f.y)*S(.82+et,.82-et,f.y);
 float tour=step(1.8,k.h);w=mix(w,S(.04-et,.04+et,f.x)*S(.16-et,.16+et,f.y),tour*step(.4,h21(k.c+8.)));
 // des piles entre les travées, et l'acrotère, sans fenêtres
 float pil=step(.5,h21(k.c+61.))*step(fract(id.x/4.),.1);w*=1.-pil*.9;float acr=S(.045,.03,k.h-p.y);w*=1.-acr;
 vec3 r=reflect(rd,n);r.y=abs(r.y)+.02;float fr=.06+.94*pow(1.-sat(dot(n,-rd)),5.);
 vec3 refl=mix(amb*1.5,amb*.6,sat(r.y));refl+=S0*D_GGX(sat(dot(normalize(l-rd),n)),.13)*.030*om;
 // on éclaire des BUREAUX, pas des carreaux : par étage et par groupe de
 // travées. Tirées une à une, les fenêtres faisaient de la neige de télévision.
 float bu=floor(id.x/(2.+floor(4.*h21(k.c+41.))));float eta=h21(vec2(id.y*1.7,3.)+k.c*7.1);
 float hz=mix(h21(vec2(bu,id.y)*1.31+k.c*17.3+n.xz*5.),h21(id*1.31+k.c*11.+n.xz*5.),.30);hz=sat(hz+.30*(eta-.5));
 float tech=step(.93,fract(id.y/17.+h21(k.c+51.)));                // les étages techniques, aveugles
 float li=step(hz,.34)*step(.02,al-hz*.3)*(1.-tech);
 li=mix(li,.30,S(.35,.95,px*36.))*al;                              // au loin, la moyenne : plus rien ne scintille
 vec3 lum=mix(vec3(1.,.60,.26),vec3(.85,.92,1.),step(.80,h21(vec2(bu*.13,floor(id.y/3.))+k.c*3.)))*(.55+.75*h21(vec2(bu,id.y)*3.7+k.c));
 vec3 mur=b*(amb*(.35+.25*sat(p.y))+S0*sat(dot(n,l))*.32*om);
 vec3 vit=vec3(.012,.018,.026)*(amb*2.+S0*sat(dot(n,l))*om*.2)+refl*(fr+.10)*1.1+lum*li*.95;
 c=mix(mur,vit,w);
 c+=vec3(1.,.52,.18)*al*exp(-p.y*7.)*.16;                       // la rue qui éclaire le pied des murs
 return c;}
// des oiseaux : un vol, quelques traits d'encre qui battent
float vol(vec2 u,float t,float n0,vec2 dep,vec2 vit,float ta){float a=0.;for(float i=0.;i<n0;i++){vec2 r=vec2(h11(i*3.1+n0),h11(i*7.7+n0));
  vec2 p=dep+vit*t+(r-.5)*vec2(1.1,.42)+.05*vec2(sin(t*.9+i),cos(t*.7+i*2.));float s=ta*(.7+.6*h11(i*1.9));vec2 q=(u-p)/s;if(dot(q,q)>3.)continue;
  float b=sin(t*(8.+3.*r.x)+i*4.);q.x=abs(q.x);float d=min(seg2(q,vec2(0),vec2(.45,.32*b+.10)),seg2(q,vec2(.45,.32*b+.10),vec2(1.,.18*b-.10*b*b)));
  d=min(d,length(q*vec2(1.,.8)-vec2(0,-.03))-.10);a=max(a,S(.085,.03,d));}
 return a;}
vec3 cielV(vec3 rd,float t,float nu){vec3 c=ciel(rd,vec3(0,-1.,0),vec3(0),LS(),ES);
 c+=etoiles(rd,1.5)*.25*pow(1.-sat(dot(c,vec3(1.6))),2.)*S(.05,.4,rd.y);
 if(nu>0.&&rd.y>.01){vec3 p=rd*(2.4/(rd.y+.03));vec2 q=p.xz*.14+vec2(t*.02,0);float n=fbm2(q*vec2(1.,1.6)+fbm2(q*1.6,4)*.8,6),d=S(.50,.85,n);
  float n2=fbm2((q+LS().xz*.12)*vec2(1.,1.6)+fbm2((q+LS().xz*.12)*1.6,4)*.8,5);
  c=mix(c,ES*transmis(.001,LS().y)*(.03+.25*pow(sat(dot(rd,LS())),12.))*(.4+1.2*sat(1.-(n2-n)*7.-n*.8))+c*.35,d*.85*S(0.,.15,rd.y));}
 return c;}
