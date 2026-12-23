#inclus plans/ville.glsl
// 46,20 à 51,92 s. Les toits, noirs de monde. Personne ne parle : tous
// regardent le second soleil, et savent ce qu'il annonce.
const float ECH=.020;                         // un mètre, en unités de la ville
#inclus plans/homme.glsl
const float PASX=1.05,PASZ=1.45;
bool place(vec2 c,out vec3 g,out vec2 o){g=h33(vec3(c*1.37+.5,4.3));o=(h22(c+2.7)-.5)*vec2(.50,.75);
 // un couloir devant la caméra, et des vides
 return h21(c*1.3+.7)<.70&&c.y>=2.&&c.y<=15.&&!(abs(c.x+.0)<1.&&c.y<5.);}
float foule(vec3 p){vec2 q=p.xz/vec2(PASX,PASZ);vec2 c=floor(q+.5);float d=.55;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=c+vec2(i,j);vec3 g;vec2 o;if(!place(k,g,o))continue;vec3 r=p-vec3((k.x+o.x)*PASX,0,(k.y+o.y)*PASZ);
  float b=length(r.xz)-.45;if(b>.4){d=min(d,b);continue;}
  float a=(g.x-.5)*.5;r.xz=rot(a+.36)*r.xz;d=min(d,homme(r,g));}
 return d;}
const float BORD=24.;
float toit(vec3 p){float d=1e3;                // le parapet, une citerne, des conduits
 d=min(d,boite(p-vec3(0,.45,BORD),vec3(60.,.45,.16)));d=min(d,boite(p-vec3(0,.94,BORD),vec3(60.,.05,.24)));
 vec3 q=p-vec3(11.5,0,16.);d=min(d,cyl(q-vec3(0,4.3,0),1.7,1.5));d=min(d,max(length(vec2(length(q.xz)*.62,q.y-5.75))-1.12,5.75-q.y));
 vec3 s=q;s.xz=abs(s.xz)-1.15;d=min(d,boite(s-vec3(0,1.4,0),vec3(.09,1.4,.09)));d=min(d,boite(q-vec3(0,2.7,0),vec3(1.5,.08,1.5)));
 d=min(d,boite(p-vec3(-13.,1.5,15.),vec3(2.2,1.5,2.8)));d=min(d,boite(p-vec3(-13.,3.1,15.),vec3(2.4,.12,3.)));
 d=min(d,capsule(p,vec3(-11.8,3.,13.),vec3(-11.8,6.6,13.),.035));d=min(d,capsule(p,vec3(-12.5,6.,13.),vec3(-11.1,6.,13.),.025));d=min(d,capsule(p,vec3(-12.3,5.6,13.),vec3(-11.3,5.6,13.),.025));
 return d;}
vec3 plan(vec2 u,float t){
 float a=t-46.20,k=a/5.72,z=lisse(-.2,1.15,k);
 // en mètres, sur le toit ; la ville est mise à l'échelle autour
 vec3 ro=vec3(mix(-1.3,.5,k),mix(1.35,3.7,z),mix(-2.4,.4,z));ro+=tenue(t,.05);
 vec3 dir=normalize(vec3(mix(.30,.42,k),mix(.17,.115,z),1.));float F=1.45;vec3 rd=vise(ro,ro+dir,.0,u,F);
 const float HT=5.6;vec3 base=vec3(-9.,HT,-14.);
 vec3 l=LS(),S0=ES*transmis(.00002,l.y);
 vec3 amb=ciel(normalize(vec3(.1,1.,.1)),vec3(0,-1.,0),vec3(0),l,ES)*1.15+vec3(.01,.016,.03);
 vec3 brume=ciel(normalize(vec3(rd.x,.03,rd.z)),vec3(0,-1.,0),vec3(0),l,ES);
 float d=.05,h;bool to=false;int q0=0;
 for(int i=0;i<200;i++){vec3 p=ro+rd*d;h=min(p.y,1e3);float b=toit(p);h=min(h,b);if(p.z<BORD)h=min(h,p.y<2.3?foule(p):rd.y<-1e-4?max(p.y-1.95,(2.28-p.y)/rd.y):1e3);   // droit au sommet de la foule, sans sauter les têtes
 
  if(p.z>BORD+.3)break;if(h<.0012*d+.0008){to=true;break;}d+=h*.92;if(d>70.)break;}
 vec3 c;
 if(to){vec3 p=ro+rd*d;float f=p.y<2.3?foule(p):1.,b=toit(p);vec2 e=vec2(.004,0);vec3 n=vec3(0,1,0);bool sol=p.y<.0012*d+.005&&f>.02&&b>.02;
  if(sol){d=-ro.y/rd.y;p=ro+rd*d;}               // posé au sol ; la marge suit celle de l'arrêt du rayon, sinon des bandes de sol prennent la matière du parapet
  #define MT(q) min(min((q).y<2.3?foule(q):1.,toit(q)),(q).y)
  if(!sol)n=normalize(vec3(MT(p+e.xyy)-MT(p-e.xyy),MT(p+e.yxy)-MT(p-e.yxy),MT(p+e.yyx)-MT(p-e.yyx)));
  float om=1.;{float s=.02+.09*fract(h21(gl_FragCoord.xy)+GR);float m0=1e9;for(int i=0;i<44;i++){vec3 q=p+n*.01+l*s;float m=min(q.y<2.3?foule(q):q.y-2.,toit(q));
   // la pénombre se mesure ENTRE deux pas : au pas même, le sol se couvrait de rides
   float yy=m*m/(2.*m0),dd=sqrt(max(m*m-yy*yy,0.));om=min(om,sat(60.*dd/max(.001,s-yy)));m0=max(m,1e-4);if(om<.02||q.y>6.5)break;s+=clamp(m,.02,1.);}}
  float ao=sol?sat(.35+foule(p+vec3(0,.15,0))*1.3):.8;
  vec3 m;if(sol){m=vec3(.15,.15,.16)*(.65+.6*fbm2(p.xz*5.,4));m*=1.-.5*S(.03,.0,abs(fract(p.x*.33)-.5)*3.);}
  else if(f<b){vec3 g=h33(vec3(floor(p.xz/vec2(PASX,PASZ)+.5)*1.37+.5,4.3));m=mix(vec3(.05,.055,.07),mix(vec3(.16,.07,.05),vec3(.10,.12,.15),g.y),g.z*.8);if(p.y>1.45)m=mix(vec3(.05,.035,.025),vec3(.26,.17,.12),step(.5,g.x)*S(.0,.05,n.z));}
  else m=vec3(.14,.13,.12);
  c=m*(amb*(.30+.35*n.y)*ao+S0*sat(dot(n,l))*.32*om);
  // le liseré : la lumière qui mord le bord des silhouettes
  c+=S0*pow(1.-sat(dot(n,-rd)),3.)*sat(dot(n,l)+.25)*om*.10*(sol?0.:1.);
  if(sol)c+=S0*D_GGX(sat(dot(normalize(l-rd),n)),.45)*.012*om;
  c=mix(c,brume,1.-exp(-d*.006));}
 else{Coup g;vec3 r2=base+ro*ECH;if(ville(r2,rd,150.,170,g)&&g.t>.4){c=coulR(g,rd,t,amb,g.t*2./(R.y*F));
   // d'autres toits, d'autres gens
   if(g.n.y>.5&&g.h>.5&&g.t<26.){vec2 w=g.p.xz/(ECH*1.6);vec2 id=floor(w);float gens=step(.45,h21(id+3.))*S(.40,.22,length(fract(w)-.5));c=mix(c,vec3(.012,.014,.02),gens*.85);}
   float f=1.-exp(-g.t*.0135*exp(-max(g.p.y,0.)*.14));c=mix(c,brume*.85,f);}
  else c=cielV(rd,t,1.);}
 vec3 q=ecran(ro,ro+dir,0.,F,l);if(q.z>0.)c+=eblouit(u-q.xy,mix(1.7,3.6,pow(k,3.)),vec3(.74,.90,1.2));
 float o=vol(u,t-47.,18.,vec2(2.6,.30),vec2(-.42,.05),.026);c=mix(c,vec3(.006,.009,.014),o*(to?0.:1.));
 // la poussière dans la lumière
 return c*1.05;}
