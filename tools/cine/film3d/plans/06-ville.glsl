#inclus plans/ville.glsl
// 37,66 à 46,20 s. Une ville à minuit, en plein jour. La caméra la survole,
// quartier après quartier ses lumières s'éteignent : elles ne servent plus.
// Un vol d'oiseaux passe, qui chante à l'heure où il devrait dormir.
vec3 plan(vec2 u,float t){
 float a=t-37.66,k=a/8.54,z=lisse(-.15,1.1,k);
 vec3 ro=vec3(mix(-1.2,.6,z)+.5,mix(2.7,4.3,z),mix(-7.5,5.5,k));
 ro+=tenue(t,.10);
 vec3 dir=normalize(vec3(mix(.02,.30,z),mix(-.20,.06,z),1.));float F=1.18,r_=mix(-.07,.03,z);
 vec3 rd=vise(ro,ro+dir,r_,u,F);
 vec3 amb=ciel(normalize(vec3(.1,1.,.1)),vec3(0,-1.,0),vec3(0),LS(),ES)*1.15+vec3(.01,.016,.03);
 Coup h;vec3 c;vec3 brume=ciel(normalize(vec3(rd.x,.03,rd.z)),vec3(0,-1.,0),vec3(0),LS(),ES);
 float d=1e4;if(ville(ro,rd,150.,190,h)){d=h.t;c=coulR(h,rd,t,amb,d*2./(R.y*F));
  float f=1.-exp(-d*.0125*exp(-max(h.p.y,0.)*.16));c=mix(c,brume*.85+vec3(1.,.5,.2)*.035*(1.-S(38.6,44.8,t)),f);}
 else c=cielV(rd,t,1.);
 vec3 q=ecran(ro,ro+dir,r_,F,LS());if(q.z>0.)c+=eblouit(u-q.xy,1.5,vec3(.74,.90,1.2));
 float o=vol(u,t-39.6,34.,vec2(-3.1,-.25),vec2(.86,.13),.050);o=max(o,vol(u,t-39.2,22.,vec2(-3.4,.32),vec2(.80,.07),.028));
 c=mix(c,vec3(.006,.009,.014)+brume*.05,o);
 return c*1.05;}
