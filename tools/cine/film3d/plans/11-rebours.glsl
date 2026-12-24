#inclus plans/homme.glsl
uniform sampler2D ecr; // compteur
// LE COMPTE À REBOURS, dressé dans une halle : le panneau du hub, haut comme
// un immeuble, et la foule à ses pieds.
//   88,76 à 96,44 s : on naît sur les chiffres, on recule jusqu'à la foule ;
//                     à 93,72 s il défile d'une année.
//   132,26 à 140,03 s : sept ans plus tard. Une seule personne, et la caméra
//                     va chercher les cases vides de l'heure.
const vec2 PE=vec2(18.,4.5);const float YE=8.6;       // demi-taille, hauteur du centre
bool tard(){return T>110.;}
vec3 lit(vec2 p,float lod){vec2 q=(vec2(-p.x,p.y)-vec2(0,YE))/PE*.5+.5;if(any(lessThan(q,vec2(0)))||any(greaterThan(q,vec2(1))))return vec3(0);return pow(textureLod(ecr,q,lod).rgb,vec3(2.2));}
bool place(vec2 c,out vec3 g,out vec2 o){g=h33(vec3(c*1.37+.5,9.3));o=(h22(c+5.7)-.5)*vec2(.5,.75);
 if(tard())return c.x==3.&&c.y==5.;
 return h21(c*1.7+.3)<.74&&c.y>=1.&&c.y<=11.;}
float foule(vec3 p){vec2 q=vec2(p.x/1.05,-p.z/1.5);vec2 c=floor(q+.5);float d=.55;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=c+vec2(i,j);vec3 g;vec2 o;if(!place(k,g,o))continue;vec3 r=p-vec3((k.x+o.x)*1.05,0,-(k.y+o.y)*1.5);
  float b=length(r.xz)-.45;if(b>.4){d=min(d,b);continue;}r.xz=rot((g.x-.5)*.5)*r.xz;d=min(d,homme(r,g));}
 return d;}
int MAT;
float scene(vec3 p,bool gens){float d=p.y,h;MAT=0;
 h=boite(p-vec3(0,YE,.8),vec3(PE+.45,.62))-.05;h=max(h,-boite(p-vec3(0,YE,.1),vec3(PE,.22)));if(h<d){d=h;MAT=1;}
 // ses jambes, ses haubans, les colonnes de la halle
 vec3 q=p;q.x=abs(q.x);h=boite(q-vec3(12.,2.,1.3),vec3(.8,2.2,.5));h=min(h,capsule(q,vec3(14.,0,6.),vec3(12.6,8.,1.6),.22));
 vec3 c=p;c.z=rep(c.z+3.,9.);c.x=abs(c.x)-23.;vec2 w=abs(c.xz);h=min(h,max(min(max(w.x-.9,abs(w.y-.62)-.12),max(w.y-.62,w.x-.10)),-p.y));
 h=min(h,25.-abs(p.x)-.12*step(.5,fract(p.z*.35)));if(h<d){d=h;MAT=2;}
 h=22.-p.y;{float z=rep(p.z,4.5);h=min(h,boite2(vec2(p.y-20.6,z),vec2(.7,.12)));}if(h<d){d=h;MAT=2;}
 // au-dessus de la foule, on s'arrête à sa hauteur : un pas mesuré jusqu'au sol
 // traversait les têtes, et les crânes sortaient coupés à plat
 if(gens&&p.z<1.&&p.z>-20.){if(p.y<2.3){h=foule(p);if(h<d){d=h;MAT=3;}}else d=min(d,p.y-2.05);}
 return d;}
// l'écran éclaire comme une grande plaque : quatre points suffisent
vec3 recoit(vec3 p,vec3 n,vec3 v,vec3 b,float ru,float me){vec3 c=vec3(0);
 for(int i=0;i<5;i++){vec2 s=vec2(-13.5+6.*float(i)+(i>2?3.:0.),YE-.6);if(i>2&&false)continue;vec3 l=vec3(s,-.1)-p;float q=dot(l,l),k=sat(l.z/sqrt(q)*1.+.0);
  vec3 e=i<3?vec3(1.,.42,.13):vec3(.9,.40,.14)*.35;c+=eclaire(n,v,l/sqrt(q),b,max(ru,.35),me)*e*k*110./(q+14.);}
 return c;}
vec3 couleur(vec3 p,vec3 rd,int m,float d){vec2 e=vec2(.004,0);vec3 n;
 #define SC(x) scene(x,true)
 n=normalize(vec3(SC(p+e.xyy)-SC(p-e.xyy),SC(p+e.yxy)-SC(p-e.yxy),SC(p+e.yyx)-SC(p-e.yyx)));
 if(m==1&&abs(p.x)<PE.x-.09&&abs(p.y-YE)<PE.y-.09&&n.z<-.5){vec3 t=lit(p.xy,0.);float l=max(t.r,t.g);
   return t*(2.2+3.5*l)+vec3(.02,.03,.04)*pow(1.-sat(-dot(n,rd)),4.);}
 vec3 b=m==1?vec3(.10,.12,.14):m==2?vec3(.10,.105,.115):vec3(.045,.05,.06);float gr=fbm(p*2.3,4);b*=.6+.8*gr;
 float ru=m==3?.8:.42,me=m==3?0.:.6;
 vec3 c=recoit(p,n,-rd,b,ru,me)*S(.0,.8,SC(p+n*.4)+.5);
 c+=b*vec3(.05,.09,.13)*(.5+.5*n.y)*.5;
 if(m==3)c+=vec3(1.,.45,.15)*pow(1.-sat(dot(n,-rd)),3.5)*S(-.35,.5,n.z)*.30*exp(p.z*.03);
 return c;}
float trace(vec3 ro,vec3 rd,int n,float mx,bool g){float d=.02,h;for(int i=0;i<n;i++){vec3 p=ro+rd*d;h=scene(p,g);if(h<.00025*d+.0006)return d;d+=h*.9;if(d>mx)break;}return -1.;}
vec3 plan(vec2 u,float t){
 vec3 ro,ta;float F,r_=0.;
 if(!tard()){float a=t-88.4,k=a/8.3,z=lisse(-.05,1.02,k);
  ro=mix(vec3(15.2,8.3,-5.2),vec3(-3.,1.75,-23.),z);ro.y+=1.3*sin(PI*z);ta=mix(vec3(6.,8.9,0),vec3(.6,6.7,0),z);F=mix(1.55,1.42,z);r_=-.10*(1.-z);}
 else{float a=t-131.9,k=a/8.4,z=lisse(-.02,1.06,k);
  ro=mix(vec3(10.5,2.0,-15.),vec3(-11.2,8.6,-4.6),z);ro.x+=1.8*sin(PI*z);ta=mix(vec3(3.5,6.6,0),vec3(-11.9,8.75,0),S(.0,.92,z));F=mix(1.45,1.75,z);r_=.06*(1.-z);}
 ro+=tenue(t,.10);vec3 rd=vise(ro,ta,r_,u,F);
 float d=trace(ro,rd,140,90.,true);vec3 c=vec3(0);float dd=d<0.?60.:d;
 if(d>0.){vec3 p=ro+rd*d;scene(p,true);int m=MAT;
  if(m==0){ // le sol mouillé : il rend l'écran, plus flou loin de lui
   float f=fbm2(p.xz*.55,5),fl=S(.40,.62,f);vec3 n=normalize(vec3((fbm2(p.xz*3.+t*.0,3)-.45)*mix(.06,.008,fl),1.,(fbm2(p.xz*3.+9.,3)-.45)*mix(.06,.008,fl)));
   vec3 b=vec3(.05,.052,.056)*(.5+f)*mix(1.,.45,fl);b*=1.-.5*S(.02,.0,min(abs(rep(p.x,3.)),abs(rep(p.z,3.))));
   c=recoit(p,vec3(0,1,0),-rd,b,.5,.1)+b*vec3(.05,.09,.13)*.4;
   vec3 j=(h33(vec3(gl_FragCoord.xy,GR*77.))-.5)*mix(.10,.010,fl);vec3 r=normalize(reflect(rd,n)+j);
   float fr=.04+.96*pow(1.-sat(dot(n,-rd)),5.);fr=max(fr,.24)*mix(.6,1.1,fl);
   float dr=trace(p+vec3(0,.01,0),r,70,60.,true);
   if(dr>0.){vec3 q=p+r*dr;scene(q,true);int mm=MAT;vec3 e;if(mm==1&&q.z<.3&&abs(q.x)<PE.x&&abs(q.y-YE)<PE.y){vec3 s=lit(q.xy,mix(3.5,1.,fl));e=s*(2.2+3.*max(s.r,s.g));}
     else e=mm==3?vec3(.004,.004,.005):vec3(.012,.011,.012);c=mix(c,e,fr);}
   float o=foule(p+vec3(0,.2,0));c*=mix(.5,1.,sat(o*2.5));}
  else c=couleur(p,rd,m,d);}
 // l'air de la halle, chargé : l'écran y fait une lueur, les gens des ombres
 const int N=16;float ds=min(dd,55.)/float(N),j=fract(h21(gl_FragCoord.xy)+GR);vec3 v=vec3(0);
 for(int i=0;i<N;i++){vec3 p=ro+rd*(float(i)+j)*ds;if(p.z>0.)continue;vec2 q=vec2(clamp(p.x,-PE.x,-1.),clamp(p.y,YE-3.,YE+2.));float s=length(vec3(p.xy-q,p.z));
  float k=-p.z/max(s,.1);v+=vec3(1.,.44,.15)*(.35+.65*k)/(1.+s*s*.075)*(.5+1.*fbm(p*.35+vec3(t*.05,0,0),3));}
 c+=v*ds*.0078;c+=vec3(.010,.016,.024)*(1.-exp(-dd*.02))*.7;
 return c*1.25;}
