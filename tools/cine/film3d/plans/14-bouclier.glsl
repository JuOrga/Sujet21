#inclus plans/terre.glsl
// 115,98 à 132,26 s. Le bouclier : des satellites s'allument autour de la
// Terre, un fil de plasma court de l'un à l'autre. À 125,21 s, la caméra est
// descendue au ras du maillage : il s'embrase, tient, et s'éteint, trop tôt,
// devant un ciel vide.
const float RS=1.17;
// le pavage géodésique : distance à l'arête la plus proche, au nœud, et un
// numéro de triangle. L'icosaèdre se replie, puis sa face se quadrille.
const vec3 N1=vec3(-.30901699,-.80901699,.5);
vec4 maille(vec3 n,float N,out vec3 noeud){
 // les douze sommets : on cherche les trois plus proches, puis on subdivise
 const float g=1.6180339887;vec3 a=vec3(0),b=vec3(0),c=vec3(0);float da=-2.,db=-2.,dc=-2.;
 for(int i=0;i<12;i++){float s1=(i&1)==0?1.:-1.,s2=(i&2)==0?1.:-1.;int k=i/4;vec3 v=vec3(0,s1,s2*g);v=k==0?v:k==1?v.zxy:v.yzx;v/=1.9021130326;
  float d=dot(n,v);if(d>da){c=b;dc=db;b=a;db=da;a=v;da=d;}else if(d>db){c=b;dc=db;b=v;db=d;}else if(d>dc){c=v;dc=d;}}
 // coordonnées barycentriques sur la face plane (dans un ordre stable)
 vec3 nf=cross(b-a,c-a);vec3 p=n*dot(a,nf)/dot(n,nf);float A=dot(nf,nf);
 float u=dot(cross(b-p,c-p),nf)/A,v=dot(cross(c-p,a-p),nf)/A,w=1.-u-v;vec3 q=vec3(u,v,w)*N;
 vec3 f=fract(q);bool haut=f.x+f.y+f.z<1.5;
 vec3 k=haut?f:1.-f;                                  // distance à chaque arête du petit triangle
 float cote=length(b-a)/N,h=cote*.8660254;float ar=min(k.x,min(k.y,k.z))*h;
 // le sommet le plus proche
 vec3 base=floor(q);vec3 best=vec3(0);float dm=1e9;
 for(int i=0;i<3;i++){vec3 s=haut?base+vec3(i==0,i==1,i==2):base+1.-vec3(i==0,i==1,i==2);vec3 P=normalize((s.x*a+s.y*b+s.z*c));float e=length(P-n);if(e<dm){dm=e;best=P;}}
 noeud=best;return vec4(ar,dm,h31(floor(q.x)*a+floor(q.y)*b+floor(q.z)*c+(haut?.3:.7)),cote);}
float feu(float t){float a=t-126.7;return S(0.,.9,a)*S(3.6,2.7,a);}      // le tir : quelques instants
vec3 nappe(vec3 ro,vec3 rd,float d,float t,vec3 pole,float px){
 vec3 p=ro+rd*d,n=p/RS;vec3 no;vec4 m=maille(n,7.,no);
 float a=t-115.98;
 float front=acos(clamp(dot(n,pole),-1.,1.));                   // le tissage part d'un pôle
 float pose=S(0.,.35,a*.37-front+.12);float neuf=exp(-pow((a*.37-front)*4.5,2.));
 float dn=acos(clamp(dot(no,pole),-1.,1.));float allume=S(0.,.12,a*.37-dn+.16);
 float inc=abs(dot(rd,n));float e=px*d/max(inc,.22);
 float fil=exp(-pow(m.x/(e*.62+.00025),2.))*1.25+.00034/(m.x+.0035)*exp(-m.x*60.);
 float pulse=.75+.6*pow(.5+.5*sin(m.y*95.-t*5.+m.z*6.),6.);
 vec3 teinte=vec3(.62,.24,1.35),clair=vec3(1.05,.72,1.7);
 vec3 c=mix(teinte,clair,sat(fil*.4))*fil*pulse*pose*(.9+3.5*neuf);
 c+=vec3(1.1,.85,1.8)*allume*(.00007/(m.y*m.y+.00003))*(1.+2.*exp(-pow((a*.37-dn)*5.,2.)));
 // les voiles de plasma entre les fils, quand il tire
 float f=feu(t);if(f>0.){float onde=S(.0,.35,(t-126.7)*1.15-front*.8+.2);
  float v=cretes(n*9.+vec3(0,t*.5,0),4),w=cretes(n*26.-vec3(t*.9,0,0),3);
  float bord=S(.0,.02,m.x);c+=(mix(vec3(.30,.09,.85),vec3(.45,.65,1.7),v)*(.16+1.5*pow(v,3.)+.8*pow(w,4.))*mix(1.5,1.,bord))*onde*f*(.35+.65*pow(1.-inc,1.2))*.62+c*f*.7;}
 return c;}
vec3 plan(vec2 u,float t){
 float a=t-115.98;vec3 L=normalize(geo(14.,-62.)),EL=vec3(2.6,2.5,2.4);
 vec3 ro,ta;float ro_,F;vec3 pole=normalize(geo(38.,-58.));
 if(t<125.21){float k=a/9.23,z=lisse(-.1,1.05,k);float lo=mix(6.,44.,k),la=mix(22.,10.,k);
  ro=geo(la,lo)*mix(2.35,3.9,z);ta=vec3(0);ro_=.12*(1.-z);F=2.25;}
 else{float k=(t-125.21)/7.05,z=lisse(-.1,1.1,k);
  ro=geo(mix(4.,12.,k),mix(-8.,2.,k))*mix(1.262,1.235,z);ta=geo(mix(26.,34.,k),mix(26.,34.,k))*1.20;ro_=0.;F=1.35;}
 vec3 rd;if(t<125.21)rd=vise(ro,ta,ro_,u,F);
 else{vec3 f=normalize(ta-ro),r=normalize(cross(f,normalize(ro))),h=cross(r,f);vec2 q=rot(-.09)*u;rd=normalize(q.x*r+q.y*h+F*f);}
 float px=2./(R.y*F);
 float f=feu(t);
 vec2 s=sphere(ro,rd,vec3(0),1.);vec3 c;float d=1e4;
 vec3 L2=normalize(ro+vec3(0,.3,0)),E2=vec3(.35,.22,.9)*f*.5;
 if(s.x>0.){d=s.x;vec3 n=normalize(ro+rd*d);c=sol(n,rd,L,EL,L2,E2,1.3,1.,0.);}
 else c=etoiles(rd,F)*.35+voie(rd,normalize(vec3(.5,.8,.2)),.3);
 c=atmosphere(ro,rd,d,L,EL,L2,E2,c);
 vec2 m=sphere(ro,rd,vec3(0),RS);
 if(m.y>0.){
  if(s.x<0.)c+=nappe(ro,rd,m.y,t,pole,px)*.50;
  if(m.x>0.)c+=nappe(ro,rd,m.x,t,pole,px)*S(0.,.05,m.x);}
 return c;}
