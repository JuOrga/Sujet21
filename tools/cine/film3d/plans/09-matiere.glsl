// 68,95 à 80,28 s. La seconde vague : la matière. Un mur de filaments plus
// large que le ciel, que la caméra longe ; loin devant lui, un point bleu.
const float RF=60.;
float front(vec3 p,float t,out float f,out float prof){
 float l=length(p);vec3 n=p/l;float g=fbm(n*7.,3)-.45;
 prof=(l-RF+g*9.);                                   // <0 : derrière le front
 float e=exp(-pow(prof/2.2,2.))+.45*exp(-pow((prof+6.)/4.,2.))+.16*exp(-pow((prof+14.)/6.,2.));
 if(e<.004){f=0.;return e;}                          // rien ici : inutile de tisser des filaments (le plan le plus lourd)
 vec3 q=p*.17;
 vec3 w=vec3(fbm(q*.8+t*.02,3),fbm(q*.8+9.,3),fbm(q*.8-5.,3))-.45;
 f=cretes(q+w*2.2+vec3(t*.03,0,0),5);
 return e;}
vec3 plan(vec2 u,float t){
 float a=t-68.95,k=a/11.33,z=lisse(-.30,1.12,k);
 // on part DANS le mur, au ras des filaments, et on en sort en reculant : sa
 // taille ne se comprend qu'à la fin, quand la Terre paraît devant lui
 float y=z*z*(1.6-.6*z);
 vec3 ro=normalize(mix(vec3(.10,.50,.95),vec3(.72,.05,.84),lisse(-.35,1.05,k)))*mix(63.2,101.,y);
 vec3 ta=mix(vec3(66.,17.,26.),vec3(80.,1.,-8.),lisse(-.1,.95,k));
 float F=mix(1.0,1.4,z),r_=mix(.42,.05,z);
 vec3 rd=vise(ro+tenue(t,.25),ta,r_,u,F);
 vec3 c=etoiles(rd,F)*.6+voie(rd,normalize(vec3(.3,.5,.8)),.3);
 // la Terre, au loin, éclairée par ce qui vient
 vec3 te=vec3(146.,6.,-24.);
 {float r=4.;vec2 s=sphere(ro,rd,te,r);if(s.x>0.){vec3 n=(ro+rd*s.x-te)/r;vec3 L=normalize(vec3(.35,.45,.8));float nl=sat(dot(n,L));
   float cl=S(.45,.7,fbm(n*3.+vec3(0,t*.02,0),5));c=mix(mix(vec3(.02,.07,.22),vec3(.16,.15,.08),S(.52,.6,fbm(n*1.7+4.,4))),vec3(.85),cl)*nl*2.3+vec3(.18,.42,1.1)*pow(1.-sat(-dot(n,rd)),3.)*(nl+.1)*2.;
   c+=vec3(.25,.25,.9)*sat(-n.x)*.25;}
  float h=length(cross(te-ro,rd))/r;c+=vec3(.20,.45,1.2)*exp(-max(h-1.,0.)*9.)*.5*step(1.,h);}
 vec2 b=sphere(ro,rd,vec3(0),RF+11.);vec3 v=vec3(0);float ext=1.;
 if(b.y>0.){float d0=max(b.x,0.),d1=min(b.y,d0+105.);
  const int N=120;float ds=(d1-d0)/float(N),j=fract(h21(gl_FragCoord.xy)+GR);
  for(int i=0;i<N;i++){if(ext<.03)break;vec3 p=ro+rd*(d0+(float(i)+j)*ds);if(dot(p,p)<900.)continue;float f,pr;float e=front(p,t,f,pr);if(e<.004)continue;
   float fi=pow(f,5.5)*1.5;float s=S(-9.,1.5,pr);
   vec3 te=mix(vec3(.50,.07,1.05),vec3(.08,.27,1.5),s);te=mix(te,vec3(.75,1.05,2.),S(.25,.9,fi)*s);
   float pres=S(.3,5.,length(p-ro));
   // l'éclair s'éteint avant le bord de sa case : allumée d'un bloc, elle
   // découpait une arête droite dans les filaments
   float eclair=1.+5.*pow(bruit(vec3(floor(p*.12)+floor(t*7.))),26.)*S(.5,.08,length(fract(p*.12)-.5));
   v+=te*e*(fi*8.5+.004)*ds*ext*pres*.105*eclair;ext*=exp(-e*(.05+fi*.26)*ds*pres);}}
 c=c*ext+v;
 // des grains de matière, arrachés, passent près de nous
 for(int i=0;i<3;i++){vec3 g=vec3(u*(2.2+float(i)*1.7),float(i)*7.)+vec3(-t*(.9+.5*float(i)),t*.12,0);vec2 ce=floor(g.xy),f=fract(g.xy)-.5;float h=h21(ce+float(i)*17.);
  vec2 o=(h22(ce+float(i))-.5)*.7;vec2 q=f-o;q.x*=.22;float e=length(q);c+=vec3(.4,.55,1.3)*exp(-e*e*9000.)*step(.86,h)*.8;}
 return c;}
