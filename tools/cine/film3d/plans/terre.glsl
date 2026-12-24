// LA TERRE, rayon 1. Images de la NASA (sol, nuages, lumières de nuit), que
// la caméra approche de trop près pour leur finesse : le bruit fait le reste.
uniform sampler2D jour; // jour.png
uniform sampler2D donnees; // donnees.png
const float HA=.0062;            // hauteur d'échelle de l'air, exagérée
vec3 air=vec3(1);                // 1 : l'air est là ; 0 : il a été arraché
vec3 geo(float lat,float lon){lat*=PI/180.;lon*=PI/180.;return vec3(cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon));}
vec2 uvT(vec3 n){return vec2(atan(n.x,n.z)/(2.*PI)+.5,asin(clamp(n.y,-1.,1.))/PI+.5);}
vec3 carte(sampler2D s,vec3 n,float lod){return textureLod(s,uvT(n),lod).rgb;}
// chemin optique vers la lumière (Chapman, approché)
float chap(float x,float mu){float c=sqrt(1.5708*x);if(mu>=0.)return c/((c-1.)*mu+1.);
 float s=sqrt(max(1.-mu*mu,0.));return c/((c-1.)*mu-1.)+2.*c*exp(min(x-x*s,30.))*sqrt(s);}
const vec3 BR=vec3(.055,.135,.33)*1.15;     // Rayleigh, épaisseur verticale
const float BM=.022;
vec3 versLumiere(vec3 p,vec3 L){float r=length(p),h=exp(-max(r-1.,0.)/HA);float od=h*chap(r/HA,dot(p,L)/r);return exp(-(BR+BM)*min(od,400.)*air.x);}
// l'air entre la caméra et ce qu'elle voit : ajoute sa lumière, garde sa part
vec3 atmosphere(vec3 ro,vec3 rd,float tmax,vec3 L,vec3 EL,vec3 L2,vec3 EL2,vec3 fond){
 vec2 a=sphere(ro,rd,vec3(0),1.+HA*7.);if(a.y<0.)return fond;
 float t0=max(a.x,0.),t1=min(a.y,tmax);if(t1<=t0)return fond;
 const int N=14;float dt=(t1-t0)/float(N),od=0.;vec3 s=vec3(0);float j=fract(h21(gl_FragCoord.xy)+GR);
 float m1=dot(rd,L),m2=dot(rd,L2);
 float r1=.06*(1.+m1*m1),r2=.06*(1.+m2*m2),g=.78;
 float k1=.0796*(1.-g*g)/pow(1.+g*g-2.*g*m1,1.5),k2=.0796*(1.-g*g)/pow(1.+g*g-2.*g*m2,1.5);
 for(int i=0;i<N;i++){vec3 p=ro+rd*(t0+(float(i)+j)*dt);float h=exp(-max(length(p)-1.,0.)/HA)*dt/HA*air.x;
  od+=h*.5;vec3 T0=exp(-(BR+BM)*od);
  s+=T0*h*(versLumiere(p,L)*EL*(BR*r1+BM*k1)+versLumiere(p,L2)*EL2*(BR*r2+BM*k2));
  od+=h*.5;}
 return fond*exp(-(BR+BM)*od)+s*4.2;}
float nuages(vec3 n,float lod,float fin){float c=carte(donnees,n,lod).r;
 if(fin>0.){float f=fbm(n*150.,4)-.47,g=fbm(n*46.+3.,3)-.45;c=sat(c+(f*.75+g*.4)*fin*S(.02,.35,c)*(1.2-c));}
 return S(.10,.95,c);}
// le sol. `ville` : force des lumières de nuit ; `fin` : détail ajouté
vec3 sol(vec3 n,vec3 rd,vec3 L,vec3 EL,vec3 L2,vec3 EL2,float ville,float fin,float lod){
 vec3 D=carte(donnees,n,lod);vec3 base=pow(carte(jour,n,lod),vec3(2.2));float mer=S(.4,.6,D.b);
 base=mix(base*.95,vec3(.004,.013,.035),mer*.88);
 if(fin>0.)base*=1.+(1.-mer)*(fbm(n*220.,4)-.47)*1.1*fin;
 float cl=nuages(n,lod,fin);
 vec3 c=vec3(0),v=-rd;
 for(int k=0;k<2;k++){vec3 l=k==0?L:L2,E=k==0?EL:EL2;float mu=dot(n,l);if(mu<-.12)continue;
  vec3 e=E*versLumiere(n*1.0005,l);
  float om=nuages(normalize(n+l*.010/max(mu,.25)),lod+1.,0.);
  float nl=sat(mu);vec3 h=normalize(v+l);
  vec3 s=base*nl*(1.-.75*om);
  s+=mer*(1.-om)*D_GGX(sat(dot(n,h)),.30)*(.02+.98*pow(1.-sat(dot(v,h)),5.))*nl*.8;
  float relief=nuages(normalize(n+l*.004),lod,fin);
  float o=sat(1.+(cl-relief)*2.2*(1.-.5*nl));
  c+=e*mix(s,vec3(.80,.83,.88)*(nl*.95+.05*S(-.1,.1,mu))*o,cl);}
 // une lueur d'étoiles et de lune, sans quoi la nuit n'a pas de relief
 c+=mix(base*vec3(.35,.6,1.2)*.34+vec3(.0008,.002,.005),vec3(.012,.020,.036),cl)*.55*(1.-S(-.1,.1,dot(n,L)));
 // la nuit : les villes, sous les nuages qui les étouffent
 float nuit=1.-S(-.10,.06,dot(n,L))*sat(EL.g);
 float vl=D.g;
 if(ville>0.&&vl>.006){float gr=fin>0.?mix(1.,.25+2.6*pow(bruit(n*1150.),2.)*(.4+1.2*bruit(n*340.)),fin):1.;
  float k=pow(vl*3.1,1.2)*gr;
  c+=vec3(1.,.50,.16)*k*1.7*ville*nuit*(1.-.88*cl)+vec3(1.,.8,.55)*k*k*4.5*ville*nuit*(1.-.88*cl);}
 return c;}
