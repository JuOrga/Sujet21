#inclus plans/terre.glsl
// 19,48 à 26,49 s. L'Europe la nuit, d'une orbite basse : le monde qui ne
// sait pas encore. À 24,46 s, un point s'allume au-dessus de l'horizon ; en
// une seconde la nuit de la Terre est un plein jour bleu, puis tout est blanc.
vec3 plan(vec2 u,float t){
 float a=t-19.48,k=a/7.;
 // le repère de la caméra : le haut est celui du sol qu'elle survole
 vec3 P=geo(26.+3.*k,-2.+5.*k),h=normalize(P);
 vec3 ro=P*(1.56-.08*k),but=geo(47.+1.*k,9.+3.*k)*1.0;
 float F=2.45,ro_=.10-.05*k;
 vec3 f=normalize(but-ro),r=normalize(cross(f,h)),hh=cross(r,f);vec2 q=rot(ro_)*(u+vec2(0,-.02));vec3 rd=normalize(q.x*r+q.y*hh+F*f);
 vec3 L=normalize(geo(34.,153.)),EL=vec3(2.6,2.5,2.4);
 vec3 L2=normalize(geo(62.,-48.));
 float z=t-24.46,fl=z<0.?0.:S(0.,.10,z)*.03+pow(sat(z/1.5),2.4)*4.5;
 vec3 EL2=vec3(.62,.86,1.25)*fl*1.6;
 vec2 s=sphere(ro,rd,vec3(0),1.);vec3 c;float d=1e4;
 if(s.x>0.){d=s.x;vec3 n=normalize(ro+rd*d);c=sol(n,rd,L,EL,L2,EL2,1.7*(1.-.6*sat(fl)),1.,0.);}
 else{c=etoiles(rd,F)*.8*(1.-sat(fl*2.));
  float l=length(cross(ro,rd));c+=vec3(.10,.32,.12)*exp(-pow((l-1.016)/.003,2.))*.03;}
 c=atmosphere(ro,rd,d,L,EL,L2,EL2,c);
 // l'étoile : un point ordinaire, puis plus rien d'autre dans le ciel
 vec2 e=q-vec2(-.95,.62);
 float I=.010*S(19.6,20.6,t)+(z>0.?.12*S(0.,.06,z)+1.7*pow(z,2.):0.);
 c+=vec3(.75,.92,1.3)*exp(-dot(e,e)/.00001)*3.*S(19.6,20.6,t);
 c+=eblouit(e,I,vec3(.62,.86,1.3));
 // l'éclat gagne tout le ciel DEPUIS l'étoile : un simple fondu au blanc
 // passait par un gris plat
 float g=sat((t-24.75)/1.45);c+=vec3(.72,.90,1.25)*(exp(-length(e)*mix(9.,.35,g))*pow(g,1.5)*2.6+pow(g,5.)*5.);
 return c;}
