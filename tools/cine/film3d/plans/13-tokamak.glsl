// 107,52 à 115,98 s. Une étoile en cage. La caméra file dans l'anneau d'un
// tokamak éteint, entre les parois de tuiles ; à 110,3 s le plasma s'allume,
// court autour d'elle, et l'anneau devient une étoile rose.
const float RG=6.,FEU=110.25;
float dee(vec2 q){                             // la section en D, plus haute que large
 q.x+=.42*(q.y*q.y)/(2.6*2.6)*1.1;return (length(q/vec2(1.75,2.55))-1.)*1.75;}
int MAT;
vec3 tor(vec3 p){float l=length(p.xz);return vec3(l-RG,p.y,atan(p.x,p.z));}
float scene(vec3 p){vec3 q=tor(p);float s=dee(q.xy);float d=-s;MAT=0;
 float an=atan(q.y/2.55,q.x/1.75);
 // les tuiles : un damier de blocs, leurs joints creusés
 vec2 g=vec2(q.z*96./(2.*PI),an*34./(2.*PI));vec2 f=abs(fract(g)-.5);vec2 id=floor(g);
 float jo=max(S(.455,.49,f.x),S(.455,.49,f.y));d-=-.05*jo-.03*h21(id)+.0;
 // les limiteurs : des côtes, tous les vingtièmes de tour
 float c=rep(q.z,2.*PI/18.)*(RG+q.x);float co=max(abs(c)-.13,-(s+.17));co=max(co,s-.3);co+=.02*S(.42,.47,abs(fract(an*6.)-.5));if(co<d){d=co;MAT=1;}
 // les antennes et les hublots, à l'équateur, côté extérieur
 float k=rep(q.z+PI/18.,2.*PI/9.)*(RG+q.x);if(q.x>0.){float t=max(length(vec2(k,q.y))-.62,abs(length(vec2(k,q.y))-.62)-.09);t=max(t,abs(s+.04)-.12);if(t<d){d=t;MAT=2;}
   float v=max(length(vec2(k,q.y))-.53,-(s-.02));if(length(vec2(k,q.y))<.53)d=max(d,min(-s+.25,.53-length(vec2(k,q.y))+.02));}
 // le divertor, au plancher
 float r=length(vec2(q.x+.55,q.y+2.42));float w=abs(r-.34)-.05;if(w<d){d=w;MAT=1;}
 return d*.72;}
float allume(float ang,float t){float a=t-FEU;if(a<0.)return 0.;return S(0.,.5,a*4.2-abs(ang))*(1.+2.6*exp(-pow((a*4.2-abs(ang)-.3)*1.6,2.)));}
vec3 ROSE=vec3(1.55,.30,1.30);
// le plasma : un anneau creux, tordu en hélice ; `ref` : l'angle de la caméra
vec3 plasma(vec3 p,float t,float ref){vec3 q=tor(p);float a=q.z-ref;a=mod(a+PI,2.*PI)-PI;float al=allume(a,t);if(al<=0.)return vec3(0);
 float s=dee(q.xy*1.22)/1.22;float an=atan(q.y/2.55,q.x/1.75);float h=an-q.z*3.;
 float w=fbm(vec3(h*2.2,q.z*7.-t*4.2,s*2.5),3)-.45;
 float bord=exp(-pow((s+.18+w*.16)/.10,2.));float coe=S(.1,-1.3,s);
 float fi=pow(cretes(vec3(cos(h)*2.1,sin(h)*2.1,q.z*3.2-t*2.4)+vec3(0,0,s*1.5),4),4.5);
 vec3 c=mix(vec3(1.5,.22,1.15),vec3(.75,.35,2.1),S(.3,.7,bruit(vec3(cos(h)*1.5,sin(h)*1.5,q.z*2.-t))))*bord*(.03+5.5*fi);
 c+=vec3(1.7,.75,1.6)*coe*coe*.010;
 return c*al;}
vec3 plan(vec2 u,float t){
 float a=t-107.1,k=a/9.3;
 float ang=.115*a+.30*S(.25,1.1,k)*a*.62;           // où en est la caméra dans l'anneau
 float rr=RG+mix(.95,.72,k),yy=mix(-1.45,-.95,S(.1,1.,k));
 vec3 ro=vec3(sin(ang)*rr,yy,cos(ang)*rr);float a2=ang+.50;vec3 ta=vec3(sin(a2)*(RG+.30),mix(-.75,-.25,k),cos(a2)*(RG+.30));
 float tre=S(FEU-.05,FEU+.1,t)*exp(-(t-FEU)*1.1);ro+=.05*tre*(vec3(bruit2(vec2(t*19.,1.)),bruit2(vec2(t*17.,5.)),0)-.5);
 float F=1.02;vec3 rd=vise(ro,ta,mix(.16,-.10,k),u,F);
 float d=.02,h;bool to=false;for(int i=0;i<110;i++){h=scene(ro+rd*d);if(h<.0008*d+.0006){to=true;break;}d+=h;if(d>26.)break;}
 vec3 c=vec3(0);
 if(to){vec3 p=ro+rd*d;scene(p);int m=MAT;vec2 e=vec2(.003,0);vec3 n=normalize(vec3(scene(p+e.xyy)-scene(p-e.xyy),scene(p+e.yxy)-scene(p-e.yxy),scene(p+e.yyx)-scene(p-e.yyx)));
  vec3 q=tor(p);float an=atan(q.y/2.55,q.x/1.75);vec2 id=floor(vec2(q.z*96./(2.*PI),an*34./(2.*PI)));
  float gr=fbm(p*4.,4);vec3 b=vec3(.10,.10,.115)*(.30+.9*h21(id)*h21(id+7.)+.6*gr);float ru=.22+.30*h21(id+3.),me=.75;
  if(m==1){b=vec3(.20,.19,.19)*(.6+.7*gr);ru=.30;me=.8;}if(m==2){b=vec3(.34,.25,.16);ru=.28;me=.9;}
  // le plasma éclaire de partout : quelques points de l'anneau
  for(int i=-2;i<=5;i++){float z=ang+.05+float(i)*.30;float al=allume(z-ang,t);if(al<=0.)continue;vec3 l=vec3(sin(z)*(RG-.1),0.,cos(z)*(RG-.1))-p;float dd=dot(l,l);
   c+=eclaire(n,-rd,normalize(l),b,ru,me)*mix(ROSE,vec3(.8,.4,1.7),.3+.3*sin(float(i)*2.))*al*.62/(dd*dd*.35+.5);}
  // avant : des lampes de chantier, froides, et une rampe au plancher
  for(int i=0;i<4;i++){float z=ang+.28+float(i)*.42;z=floor(z/.42)*.42;vec3 l=vec3(sin(z)*(RG+.2),2.05,cos(z)*(RG+.2))-p;float dd=dot(l,l);c+=eclaire(n,-rd,normalize(l),b,ru,me)*vec3(.55,.75,1.)*1.0/(dd+.4)*(1.-.85*S(FEU,FEU+.8,t));}
  if(m==2)c+=vec3(1.,.5,.15)*.10;
  c+=b*vec3(.05,.06,.09)*.3;
 }
 float dm=min(d,17.);const int N=46;float ds=dm/float(N),j=fract(h21(gl_FragCoord.xy)+GR);vec3 v=vec3(0);
 if(t>FEU-.1)for(int i=0;i<N;i++){float s=(float(i)+j)*ds;vec3 p=ro+rd*s;v+=plasma(p,t,ang)*S(.15,1.3,s);}
 c+=v*ds*mix(.62,.95,S(FEU+.6,FEU+3.,t));
 // l'allumage : l'éclat vient du fond de l'anneau, pas de partout
 vec3 fo=ecran(ro,ta,mix(.16,-.10,k),F,normalize(vec3(sin(ang+.85)*RG,yy*.3,cos(ang+.85)*RG)-ro));vec2 df=u-fo.xy;
 if(t>FEU)c+=(ROSE+.4)*tre*(.9*exp(-dot(df,df)*9.)+.10);
 return c*mix(1.35,1.,S(FEU,FEU+1.,t));}
