#inclus plans/terre.glsl
// 80,28 à 88,76 s. Ce que fera la seconde vague : elle aborde la Terre, par la
// gauche, et l'air du monde part avec elle, les nuages, puis le bleu.
// Dessous, il ne reste que la pierre.
vec3 V=normalize(vec3(1.,-.10,-.16));                         // le sens du souffle
float XF(float t){return mix(-7.5,2.4,S(80.4,83.6,t))+max(t-83.6,0.)*1.2;}  // où en est le front
float arrache(vec3 n,float t){float x=dot(n,V)+(fbm(n*5.,4)-.45)*.9;return S(-.18,.10,mix(-1.5,1.55,sat((t-82.0)/4.6))-x);}
vec3 nue(vec3 n,vec3 rd,vec3 L,vec3 E){
 vec3 b=pow(carte(jour,n,0.),vec3(2.2));float mer=S(.4,.6,carte(donnees,n,0.).b);float l=dot(b,vec3(.33));
 float r=fbm(n*24.,5),q=fbm(n*90.,4);
 vec3 s=mix(mix(vec3(.17,.075,.035),vec3(.40,.21,.11),sat(l*2.6+r-.4)),vec3(.050,.047,.046)*(.6+1.6*r)+l*.35,mer);s*=.6+.8*q;
 vec3 T1=normalize(cross(n,vec3(.1,1,.2))),T2=cross(n,T1);float e=.004;float h=fbm(n*52.,4);
 vec3 g=normalize(n-.013*(T1*(fbm((n+T1*e)*52.,4)-h)+T2*(fbm((n+T2*e)*52.,4)-h))/e);
 return s*sat(dot(g,L))*E*1.1;}
vec3 plan(vec2 u,float t){
 float a=t-80.28,k=a/8.48;
 float choc=S(81.7,82.6,t)*S(87.5,83.,t);
 vec3 ro=normalize(vec3(mix(.30,-.10,k),mix(.10,.24,k),1.))*mix(2.55,3.05,k)+.045*choc*(vec3(bruit2(vec2(t*13.,1.)),bruit2(vec2(t*12.,5.)),0)-.5);
 vec3 ta=vec3(mix(.35,.55,k),.02,0);float F=1.85;vec3 rd=vise(ro,ta,mix(-.08,.08,k),u,F);
 // la Terre tourne sous nous : on la regarde dans son repère
 float th=radians(mix(8.,16.,k));mat3 M=mat3(cos(th),0,-sin(th),0,1,0,sin(th),0,cos(th));
 vec3 L=normalize(vec3(.55,.40,.75)),EL=vec3(2.7,2.6,2.45);float xf=XF(t);
 vec3 Lf=normalize(vec3(-1.,.25,.45)),Ef=vec3(.35,.42,1.5)*(1.2*S(80.3,82.3,t)+1.5*choc);
 vec2 s=sphere(ro,rd,vec3(0),1.);vec3 c;float d=1e4;
 if(s.x>0.){d=s.x;vec3 n=normalize(ro+rd*d);float m=arrache(n,t);vec3 mn=M*n;
  c=vec3(0);if(m<1.)c+=(1.-m)*sol(mn,M*rd,M*L,EL,M*Lf,Ef,.6,1.,0.);
  if(m>0.)c+=m*(nue(mn,rd,M*L,EL)+nue(mn,rd,M*Lf,Ef)*.6);
  float bord=m*(1.-m)*4.;c+=mix(vec3(.45,.7,1.8),vec3(1.9,.7,.25),S(.4,1.,bruit(n*14.+t)))*pow(bord,2.)*(.35+1.8*pow(cretes(n*11.+vec3(-t*2.5,0,0),3),3.));}
 else c=etoiles(rd,F)*.7;
 // l'air, qui part
 air=vec3(1.-.985*S(82.6,86.4,t));
 c=atmosphere(M*ro,M*rd,d,M*L,EL,M*Lf,Ef,c);
 // le souffle : le front, l'onde qui se couche sur la Terre, la traîne d'air
 float d0=0.,d1=min(d,8.);const int N=56;float ds=(d1-1.2)/float(N),j=fract(h21(gl_FragCoord.xy)+GR);vec3 v=vec3(0);float ext=1.;
 float parti=S(82.2,83.6,t);
 for(int i=0;i<N;i++){vec3 p=ro+rd*(1.2+(float(i)+j)*ds);float x=dot(p,V);vec3 q=p-V*x;float r=length(q),l=length(p);
  vec3 em=vec3(0);float op=0.;
  // le front
  float w=(fbm(p*1.1+3.,3)-.45)*2.4;float y=x-xf+w-r*r*.05;
  if(y<.6&&y>-5.){float f=pow(cretes(p*1.25+vec3(-t*1.1,0,0)+w*.5,4),4.);float e=exp(-pow(y/.40,2.))*1.5+.28*S(-4.8,-.5,y)*S(.4,-.4,y);
   // la Terre le fend : derrière elle, une ombre creuse
   e*=1.-.92*S(1.25,.95,r)*S(-.6,.2,x);
   em+=mix(vec3(.34,.10,1.2),vec3(.22,.50,1.9),S(-1.6,.2,y))*(f*3.6+.015)*e*mix(1.,.5,S(83.,84.5,t));op+=e*(.05+f*.4);}
  // l'onde plaquée sur la Terre
  float o=exp(-pow((l-1.07-.24*pow(max(x+1.05,0.),1.7))/(.022+.03*max(x+1.05,0.)),2.))*pow(S(.45,-.95,x),1.3)*parti*S(88.9,86.5,t);
  if(o>.01){float f=.35+1.6*pow(cretes(p*4.5-V*t*2.2,3),2.);o*=mix(.40,1.,S(.93,1.03,length(cross(ro,rd))));em+=vec3(.42,.72,2.)*o*f*4.2;op+=o*.3;}
  // la traîne : tout l'air du monde
  float tr=parti*S(88.9,87.,t)*S(-.7,.15,x);
  if(tr>.0&&r<1.9){float R=1.03+.14*sat(x)+.05*x;float e=exp(-pow((r-R)/(.06+.075*sat(x+.3)*(1.+x*.5)),2.))+.16*S(R,R-.6,r)*S(.6,1.6,x);e*=S(5.2,1.,x)*tr;
   if(e>.01){float g=cretes(vec3(x*.65-t*1.9,q.yz*4.6)+fbm(p*2.,2),4);em+=mix(vec3(.30,.62,1.7),vec3(.95,1.05,1.25),S(.45,.8,g))*e*(.10+3.4*pow(g,3.));op+=e*.25;}}
  v+=em*ds*ext;ext*=exp(-op*ds);}
 return c*ext+v*.95;}
