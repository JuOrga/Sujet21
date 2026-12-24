#inclus plans/etoile.glsl
// 14,86 à 19,48 s. La même étoile, d'un coup malade : gonflée, fendue, elle
// jette ses couches ; puis elle se tait et tombe sur elle-même. L'explosion
// ne se montre pas : c'est la Terre qui la verra.
vec3 plan(vec2 u,float t){
 float a=t-14.86,ch=lisse(3.05,3.75,a);
 float r=(1.18+.05*a+.035*sin(a*7.3)*S(.2,2.6,a)+.02*sin(a*17.)*S(1.5,3.,a))*mix(1.,.012,ch);
 float D=2.55+a*.42;
 float an=-.55+a*.10;vec3 ro=D*vec3(sin(an),.10-.02*a,cos(an));
 float trem=S(1.4,3.2,a)*(1.-ch)*.030;ro+=trem*(vec3(bruit2(vec2(t*17.,1.)),bruit2(vec2(t*15.,5.)),0)-.5);
 vec3 rd=vise(ro,mix(vec3(-.55,.16,0),vec3(0),S(1.5,3.4,a)),-.12+.03*a,u,1.75);
 vec2 s=sphere(ro,rd,vec3(0),r);vec3 c;float loin=1e4;float age=1.;
 if(s.x>0.){vec3 n=(ro+rd*s.x)/r;loin=s.x;c=surfaceEtoile(n,sat(-dot(n,rd)),age,t*1.8)*(1.+2.5*S(2.7,3.4,a))*1.1;}
 else c=(etoiles(rd,1.75)*1.1+voie(rd,normalize(vec3(.35,.86,-.36)),.55))*(1.-.6*S(3.,.5,a)*.5);
 c+=couronne(ro,rd,r,age,t*1.6)*(s.x>0.?.2:1.)*(1.-.75*ch);
 // les couches rejetées : des coquilles qui s'éloignent, déchirées ; quand le
 // cœur cède, elles retombent
 float av=S(0.,.5,a)*(1.-ch*.9);
 vec2 bo=sphere(ro,rd,vec3(0),4.2);
 if(bo.y>0.){float d0=max(bo.x,0.),d1=min(bo.y,loin);const int N=40;float ds=(d1-d0)/float(N);float j=fract(h21(gl_FragCoord.xy)+GR);vec3 v=vec3(0);
  for(int i=0;i<N;i++){vec3 p=ro+rd*(d0+(float(i)+j)*ds);float l=length(p);vec3 n=p/l;float e=0.;
   float w=fbm(n*3.+l*.7,3)-.45;
   for(int k=0;k<3;k++){float R=1.25+fract(a*.21+float(k)/3.+.1)*2.7;R=mix(R,.2,ch*ch);float q=(l-R+w*.8)/.13;e+=exp(-q*q)*S(4.1,2.2,R)*S(1.2,1.6,R+ch);}
   if(e>.01){float f=pow(cretes(p*2.6+vec3(0,0,t*.5),4),2.4);v+=mix(vec3(.9,.09,.04),vec3(2.2,1.0,.45),f)*e*f*S(.1,.7,length(p-ro));}}
  c+=v*ds*1.5*av;}
 // le dernier point, puis rien
 float g=acos(sat(dot(rd,normalize(-ro))));
 c+=vec3(1.2,1.5,2.2)*(.0011/(g*g+.00003))*ch*(1.-S(3.75,4.25,a));
 c+=vec3(.6,.8,1.3)*exp(-abs(rd.y-normalize(-ro).y)*260.)*exp(-g*3.)*ch*2.*(1.-S(3.7,4.1,a));
 return c*(1.-S(3.85,4.4,a));}
