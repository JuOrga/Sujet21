// Ce que tous les plans partagent : le hasard, le bruit, la caméra, les
// étoiles, les volumes élémentaires. T est l'instant du FILM en secondes
// (celui de la chanson), le même pour tous les plans.
uniform vec2 R, JIT; uniform float T, POIDS, GR;
layout(location=0) out vec4 sortie;layout(location=1) out vec4 doux;
#define PI 3.14159265359
#define sat(x) clamp(x,0.,1.)
#define S(a,b,x) smoothstep(a,b,x)
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float bruit(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bruit2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
const mat3 M3=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
float fbm(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*bruit(p);p=M3*p*2.03;a*=.5;}return s;}
float fbm2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*bruit2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
// des crêtes : les filaments d'un plasma
float cretes(vec3 p,int n){float a=.5,s=0.,w=1.;for(int i=0;i<n;i++){float v=1.-abs(2.*bruit(p)-1.);v*=v;s+=a*v*w;w=sat(v*1.6);p=M3*p*2.07;a*=.5;}return s;}
// la caméra : d'où, vers où, le roulis, la focale (1 = grand angle)
vec3 vise(vec3 ro,vec3 ta,float roulis,vec2 u,float focale){
 vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(sin(roulis),cos(roulis),0))),h=cross(r,f);
 return normalize(u.x*r+u.y*h+focale*f);}
// une caméra tenue : elle n'est jamais tout à fait immobile
vec3 tenue(float t,float a){return a*(vec3(bruit2(vec2(t*.45,1.)),bruit2(vec2(t*.4,7.)),bruit2(vec2(t*.35,13.)))-.5);}
vec2 sphere(vec3 ro,vec3 rd,vec3 c,float r){vec3 o=ro-c;float b=dot(o,rd),h=b*b-dot(o,o)+r*r;if(h<0.)return vec2(-1);h=sqrt(h);return vec2(-b-h,-b+h);}
// une couche d'étoiles : une par case d'un cube de directions, au plus
vec3 couche(vec3 d,float ech,float dens,float px){
 vec3 a=abs(d);float m=max(a.x,max(a.y,a.z));vec3 q=d/m;
 vec2 u=m==a.x?q.yz+vec2(3.*sign(q.x),0.):m==a.y?q.zx+vec2(0.,5.*sign(q.y)):q.xy+vec2(9.*sign(q.z),4.);
 u*=ech;vec2 c=floor(u),f=fract(u);vec2 p=.2+.6*h22(c);float e=h21(c+31.7);
 if(e>dens)return vec3(0);
 float l=length(f-p)/ech,s=px*1.15;                 // en radians environ
 float eclat=pow(h21(c+3.3),22.)*7.+pow(h21(c+3.3),4.)*.16;
 vec3 teinte=mix(vec3(1.,.72,.5),vec3(.6,.78,1.),S(.15,.8,h21(c+9.1)));
 return teinte*eclat*.62*exp(-l*l/(2.*s*s));}
vec3 etoiles(vec3 d,float focale){float px=2./(R.y*focale);
 return couche(d,30.,.24,px*1.1)*1.3+couche(M3*d,75.,.17,px*.95)*.34+couche(M3*d.zxy,130.,.30,px*.9)*.10;}
// la Voie lactée : une bande, ses nuages de poussière, ses roses
vec3 voie(vec3 d,vec3 axe,float force){
 float b=dot(d,axe);vec3 q=d*3.1;float n=fbm(q+fbm(q*2.,3)*.7,5);
 float bande=exp(-b*b*13.)*pow(S(.30,.85,n+.20*exp(-b*b*40.)),1.6)*1.5;
 float pous=S(.42,.68,fbm(d*6.+11.,5))*exp(-b*b*30.);
 vec3 c=mix(vec3(.10,.13,.26),vec3(.42,.30,.30),S(.35,.75,fbm(d*4.+4.,3)));
 c=mix(c,vec3(.45,.12,.42),S(.55,.8,fbm(d*5.-7.,3))*.6);
 return c*bande*(1.-.93*pous)*force;}
// volumes signés
float boite(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float boite2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float tore(vec3 p,float R0,float r){return length(vec2(length(p.xz)-R0,p.y))-r;}
float capsule(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*sat(dot(pa,ba)/dot(ba,ba)))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float rep(float x,float p){return mod(x+.5*p,p)-.5*p;}
vec2 repA(vec2 p,float n){float a=atan(p.y,p.x),s=2.*PI/n;a=mod(a+.5*s,s)-.5*s;return length(p)*vec2(cos(a),sin(a));}
float seg2(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*sat(dot(pa,ba)/dot(ba,ba)));}
float D_GGX(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(PI*d*d);}
// la réponse d'une matière à une lumière (GGX court)
vec3 eclaire(vec3 n,vec3 v,vec3 l,vec3 base,float rug,float metal){
 float nl=sat(dot(n,l));if(nl<=0.)return vec3(0);vec3 h=normalize(v+l);
 float nh=sat(dot(n,h)),nv=sat(dot(n,v))+1e-3,vh=sat(dot(v,h));
 vec3 F0=mix(vec3(.04),base,metal),F=F0+(1.-F0)*pow(1.-vh,5.);
 float k=(rug+1.);k=k*k/8.;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k));
 return (base*(1.-metal)/PI+F*D_GGX(nh,max(rug,.06))*G*.25)*nl*PI;}
float lisse(float a,float b,float x){x=sat((x-a)/(b-a));return x*x*x*(x*(x*6.-15.)+10.);}

// où tombe une direction sur l'image (pour les reflets d'objectif, qui vivent
// dans l'image et pas dans la scène)
vec3 ecran(vec3 ro,vec3 ta,float roulis,float focale,vec3 d){
 vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(sin(roulis),cos(roulis),0))),h=cross(r,f);float z=dot(d,f);
 return vec3(vec2(dot(d,r),dot(d,h))*focale/max(z,1e-3),z);}
// l'éclat d'une source trop vive : un cœur, des aigrettes, un trait
vec3 eblouit(vec2 q,float force,vec3 teinte){float r=length(q);
 float a=.0022/(r*r+.0006)+.030/(r+.06)*exp(-r*1.4);
 a+=exp(-abs(q.y)*mix(150.,60.,sat(force)))*exp(-abs(q.x)*1.6)*.55+exp(-abs(q.x)*190.)*exp(-abs(q.y)*6.)*.4;
 vec2 e=rot(.785)*q;a+=(exp(-abs(e.x)*210.)*exp(-abs(e.y)*9.)+exp(-abs(e.y)*210.)*exp(-abs(e.x)*9.))*.22;
 return teinte*a*force;}
