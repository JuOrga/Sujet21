// II (59,03 à 63,29 s). La première vague : la lumière. L'étoile éclate, la
// caméra recule devant elle, une coquille de lumière la rattrape, la dépasse,
// et allume au passage les anneaux d'une géante.
const float T0=59.75;
float ondeR(float t){float a=max(t-T0,0.);return .3+5.5*a+2.2*a*a;}
vec3 geante(vec3 ro,vec3 rd,vec3 c,float r,vec3 E,inout float tr){
 vec3 L=normalize(-c);vec2 s=sphere(ro,rd,c,r);vec3 A=normalize(vec3(.28,1.,.22)),o=vec3(0);
 float dr=dot(c-ro,A)/dot(rd,A);vec3 pr=ro+rd*dr-c;float l=length(pr)/r;
 if(s.x>0.){vec3 n=(ro+rd*s.x-c)/r;float y=dot(n,A);float b=fbm(vec3(y*9.,y*31.,1.)+.35*fbm(n*4.,4),4);
  vec3 base=mix(vec3(.55,.36,.22),vec3(.92,.80,.62),S(.3,.7,b));float nl=dot(n,L);
  // l'ombre des anneaux
  float da=dot(n,A)/dot(L,A);float om=1.;if(da<0.){vec3 q=n-L*da;float k=length(q);om=1.-.75*S(1.3,1.4,k)*S(2.3,2.2,k)*bruit(vec3(k*16.,0,0));}
  o=base*sat(nl*1.2+.03)*om*E+pow(1.-sat(-dot(n,rd)),4.)*S(-.35,.3,nl)*E*.35;tr=0.;}
 if(dr>0.&&l>1.28&&l<2.35&&(s.x<0.||dr<s.x)){float g=.35+.9*fbm(vec3(l*19.,3.,1.),4);g*=S(1.28,1.34,l)*S(2.35,2.28,l)*(1.-.9*S(.03,.0,abs(l-1.97)))*(1.-.5*S(.02,.0,abs(l-1.58)));
  float h=length(cross(pr,L));float omb=dot(pr,L)<0.?S(r*.97,r*1.03,h):1.;
  float al=sat(g);o=o*(1.-al*.75)+vec3(.80,.70,.56)*al*omb*E*(.20+.75*pow(sat(dot(rd,L)),4.));tr*=1.-al*.75;}
 return o;}
vec3 plan(vec2 u,float t){
 float a=t-59.03,k=a/5.;
 float D=4.6+1.6*a+1.05*a*a;                                       // on recule, de plus en plus vite
 vec3 ro=vec3(D*.30,D*.10+.3,-D)+tenue(t,.05*D/20.)+(vec3(bruit2(vec2(t*21.,1.)),bruit2(vec2(t*19.,5.)),0)-.5)*.02*D*exp(-pow((t-T0-.1)*1.6,2.));
 vec3 ta=mix(vec3(.4,0,0),vec3(-D*.03,-D*.01,0),k);float F=1.55,ro_=.10-.18*k;
 vec3 rd=vise(ro,ta,ro_,u,F);
 float e=max(t-T0,0.);
 vec3 E=vec3(.72,.92,1.3);
 vec3 c=etoiles(rd,F)*.85+voie(rd,normalize(vec3(-.35,.86,.36)),.5);
 // le cœur : l'étoile éteinte, un battement, l'éclat
 vec3 q=ecran(ro,ta,ro_,F,normalize(-ro));
 float I=(e>0.?S(0.,.12,e)*(.9*exp(-e*.55)+.30):.012*(1.+sin(t*31.)));
 // les débris, encore serrés autour : la seconde vague, qui part à peine
 vec3 v=vec3(0);float ext=1.,Re=.35+2.0*pow(e,.66);
 vec2 b=sphere(ro,rd,vec3(0),Re*1.15);
 if(e>0.&&b.y>0.){const int N=44;float d0=max(b.x,0.),ds=(b.y-d0)/float(N),j=fract(h21(gl_FragCoord.xy)+GR);
  for(int i=0;i<N;i++){vec3 p=ro+rd*(d0+(float(i)+j)*ds);float l=length(p)/Re;vec3 n=normalize(p);
   float w=fbm(n*3.2,3)-.45;float f=pow(cretes(p*(3.4/Re)+n*1.5-e*.10,5),3.);
   float co=exp(-pow((l-.86+w*.42)/.13,2.))*1.25+.35*exp(-pow((l-.52+w*.5)/.17,2.));
   vec3 te=mix(vec3(1.7,.50,.18),vec3(.42,.58,1.8),S(.55,.95,l+w*.3));te=mix(te,vec3(1.8,1.2,.8),S(.45,.05,l));
   v+=te*co*(pow(f,1.6)*9.+.006)*ds/Re*ext;ext*=exp(-co*(.25+f*1.3)*ds/Re*1.0);}}
 c=c*ext+v*1.25*S(.15,1.2,e);
 // la coquille de lumière
 float Rl=ondeR(t);float dist=length(ro);
 if(e>0.){vec2 s=sphere(ro,rd,vec3(0),Rl);
  if(dist>Rl){if(s.x>0.){float mu=length(cross(ro,rd))/Rl;c+=E*(pow(mu,14.)*.95+pow(mu,90.)*2.2+.012)*(6./(4.+Rl*.35));}
   else{float m=length(cross(ro,rd))/Rl;c+=E*exp(-(m-1.)*26.)*1.1*(6./(4.+Rl*.35));}}
  float pas=(Rl-dist);c+=E*(.38*exp(-pow(pas/(.10*D+.6),2.))+.018*exp(-max(pas,0.)*.05)*step(0.,pas));}
 // les mondes, qui entrent dans le champ à mesure qu'on recule
 float tr=1.;vec3 g=vec3(.9,.1,-14.5);
 vec3 lum=E*4.2;
 vec3 o=geante(ro,rd,g,1.9,lum*S(length(g)-1.,length(g)+2.,Rl),tr);c=c*tr+o;
 c+=eblouit(u-q.xy,I*1.15,E)*(q.z>0.?1.:0.)*mix(.35,1.,tr);
 return c;}
