#inclus plans/etoile.glsl
// I (7,34 à 14,86 s). On fond sur HD 7521 depuis le vide : d'abord un point et
// son arc rouge, puis l'arc qu'on traverse, puis sa surface.
vec3 plan(vec2 u,float t){
 float x=(t-7.0)/7.86,k=lisse(-.12,1.05,x);
 float D=mix(log(64.),log(2.75),k);D=exp(D);
 float an=mix(.30,-.95,k),el=mix(.20,.05,k);
 vec3 ro=D*vec3(sin(an)*cos(el),sin(el),cos(an)*cos(el));
 vec3 ta=mix(vec3(-5.,1.2,0),vec3(.62,-.18,0),S(.0,.95,k));
 ro+=tenue(t,.05*D/20.);
 vec3 rd=vise(ro,ta,mix(-.16,.10,k),u,1.9);
 vec3 c=vec3(0);vec2 s=sphere(ro,rd,vec3(0),1.);
 float loin=1e4;
 if(s.x>0.){vec3 n=ro+rd*s.x;loin=s.x;c=surfaceEtoile(n,sat(-dot(n,rd)),0.,t)*1.1;}
 else c=etoiles(rd,1.9)*1.1+voie(rd,normalize(vec3(.35,.86,-.36)),.55);
 c+=couronne(ro,rd,1.,0.,t)*(s.x>0.?.25:1.);
 // l'éclat, qui grandit quand l'étoile n'est encore qu'un point
 float a=acos(sat(dot(rd,normalize(-ro))));c+=vec3(.35,.65,1.2)*(.00009/(a*a+.00002))*S(3.,40.,D);
 // l'arc de choc, en volume
 vec2 bo=sphere(ro,rd,vec3(4.,0,0),26.);
 if(bo.y>0.){float d0=max(bo.x,0.),d1=min(bo.y,loin);const int N=44;float ds=(d1-d0)/float(N);vec3 v=vec3(0);
  float j=fract(h21(gl_FragCoord.xy)+GR);
  for(int i=0;i<N;i++){vec3 p=ro+rd*(d0+(float(i)+j)*ds);float e=choc(p,9.,t);
   if(e>.002){float f=S(20.,7.,length(p));v+=mix(vec3(.55,.07,.11),vec3(1.7,.42,.26),sat(e*1.3))*e*(.35+.65*f)*S(.0,2.5,length(p-ro));}}
  c+=v*ds*.42;}
 return c*1.05;}
