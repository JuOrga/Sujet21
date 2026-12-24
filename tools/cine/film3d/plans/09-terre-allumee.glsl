#inclus plans/terre.glsl
// 63,29 à 68,95 s. On court derrière la vague de lumière : elle touche la
// Lune, puis la Terre, dont la nuit s'ouvre d'un coup, du centre vers les
// bords. « C'est elle qui avait chassé la nuit. »
float cratere(vec3 x,float e){vec3 q=x*e,i=floor(q);float h=0.;for(int k=0;k<8;k++){vec3 c=i+vec3(k&1,(k>>1)&1,k>>2)-0.;vec3 o=h33(c+.5);float r=.12+.30*pow(o.x,2.),l=length(q-c-(o-.5)*.5)/r;
 h+=(S(.75,1.,l)*S(1.45,1.,l)*.35-S(1.,.55,l)*.6)*r;}return h/e;}
float relief(vec3 x){return fbm(x*4.,5)*.05+cratere(x,2.6)*.45+cratere(x+3.,6.)*.5+cratere(x+7.,14.)*.45;}
vec3 plan(vec2 u,float t){
 float a=t-63.29,k=a/5.66,z=lisse(-.2,1.2,k);
 vec3 W=normalize(geo(28.,20.));                              // d'où vient la vague
 vec3 dr=normalize(geo(mix(24.,30.,k),mix(38.,46.,k)));
 vec3 ro=dr*mix(5.6,3.5,z);vec3 cote=normalize(cross(vec3(0,1,0),dr));
 vec3 ta=cote*mix(-.75,-.45,z)+vec3(0,.05,0);float F=2.0;
 vec3 rd=vise(ro,ta,-.10+.05*k,u,F);
 vec3 L=normalize(geo(6.,-138.)),EL=vec3(2.4,2.2,2.1);vec3 E=vec3(.62,.86,1.25)*3.4;
 float fr=mix(1.9,-1.25,sat((a-1.15)/1.55));                  // le front : dot(p,W) au-delà est éclairé
 vec2 s=sphere(ro,rd,vec3(0),1.);vec3 c;float d=1e4;
 if(s.x>0.){d=s.x;vec3 n=normalize(ro+rd*d);float al=S(-.02,.10,dot(n,W)-fr);
  c=sol(n,rd,L,EL,W,E*al,1.5*(1.-.85*al),1.,0.);
  c+=vec3(.5,.8,1.4)*exp(-pow((dot(n,W)-fr)/.045,2.))*(.25+.9*carte(donnees,n,0.).r);}
 else c=etoiles(rd,F)*.8+voie(rd,normalize(vec3(.7,.6,-.3)),.45);
 vec3 pr=ro+rd*max(-dot(ro,rd),0.);float ala=S(-.25,.25,dot(normalize(pr),W)*min(length(pr),1.02)-fr);
 c=atmosphere(ro,rd,d,L,EL,W,E*ala,c);
 // la Lune, au premier plan, prend la lumière d'abord
 {vec3 m=ro-dr*2.1-cote*1.12+vec3(0,.36,0);float r=.20;vec2 q=sphere(ro,rd,m,r);
  if(q.x>0.&&q.x<d){vec3 n=(ro+rd*q.x-m)/r;float h=0.;vec3 g=n;float e=.004;
    #define RL(x) relief(x)
    vec3 T1=normalize(cross(n,vec3(.1,1,.2))),T2=cross(n,T1);h=RL(n);g=normalize(n-(T1*(RL(n+T1*e)-h)+T2*(RL(n+T2*e)-h))/e);
    float al=S(-.3,.3,a-.55-(1.-dot(n,W))*.18);float mers=mix(.55,1.,S(.40,.58,fbm(n*1.6+7.,4)));
    c=vec3(.42,.41,.40)*mers*(sat(dot(g,W))*E*al*.9+sat(dot(g,L))*EL);}}
 // le voile de la vague elle-même, qui s'éloigne de nous
 float pas=a-.35;c+=vec3(.45,.72,1.2)*exp(-pow(pas*4.5,2.))*.7;
 float D=mix(0.,14.,sat((a-.35)/2.4)),rr=length(u-vec2(.1,0.));
 c+=vec3(.30,.55,1.1)*exp(-pow((rr-2.6/(1.+D*.45))*(9.+D*2.),2.))*.45*S(.35,.6,a)*S(2.9,1.6,a);
 return c;}
