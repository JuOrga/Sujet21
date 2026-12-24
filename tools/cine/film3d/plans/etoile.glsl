// HD 7521, l'étoile errante : sa surface, sa couronne, et l'arc de choc que
// sa course creuse dans le gaz entre les étoiles.
// `age` : 0, l'étoile bleue et calme ; 1, l'étoile qui se dérègle.
vec3 surfaceEtoile(vec3 n,float mu,float age,float t){
 vec3 q=n*5.+vec3(0,t*.05,0);vec3 w=vec3(fbm(q+t*.16,3),fbm(q+7.3-t*.13,3),fbm(q-3.1,3))-.45;
 float g=fbm(n*13.+w*3.2+t*.12,4),f=cretes(n*4.+w*1.3-t*.09,4),tache=S(.50,.72,fbm(n*2.3+w*.8+5.,3));
 vec3 calme=mix(vec3(.010,.075,.36),vec3(.16,.50,1.15),S(.30,.66,g))+vec3(.55,.95,1.5)*pow(f,3.5)*2.3;
 calme*=1.45*(1.-.6*tache);calme+=vec3(.10,.22,.5)*fbm(n*38.+w*4.,3);
 // malade : une croûte rouge sombre, fendue de lumière blanche
 float fente=pow(sat(f*1.12),6.);
 vec3 mal=mix(vec3(.10,.004,.003),vec3(.85,.12,.015),S(.35,.75,g))*(.25+.95*(1.-tache))+vec3(3.2,1.25,.40)*fente*1.8+vec3(.7,1.,2.2)*pow(sat(f*1.05),16.)*6.;
 vec3 c=mix(calme,mal,age);
 return c*mix(.35,1.,pow(mu,.55))+mix(vec3(.20,.55,1.4),vec3(1.5,.30,.06),age)*pow(1.-mu,3.5)*1.3;}
// hors du disque : la couronne, ses jets, ses arches
vec3 couronne(vec3 ro,vec3 rd,float r,float age,float t){
 float b=-dot(ro,rd);if(b<0.)return vec3(0);vec3 p=ro+rd*b;float h=length(p)/r;vec3 n=p/length(p);
 float raie=fbm(n*6.+vec3(0,0,t*.10),4)*.7+fbm(n*17.-vec3(t*.12),3)*.45;
 float x=max(h-1.,0.);
 float a=exp(-x*7.)*.9+.13/(1.+x*x*14.)+.022/(1.+x*x*.5);
 a*=mix(1.,.35+1.5*raie*raie,S(0.,.5,x));
 float arche=cretes(vec3(n*5.5)+vec3(0,0,h*2.2-t*.25),3);
 vec3 teinte=mix(vec3(.30,.62,1.35),vec3(1.2,.24,.05),age);
 vec3 c=teinte*a*1.15+mix(vec3(.6,.9,1.6),vec3(2.2,.55,.18),age)*pow(arche,4.)*exp(-x*mix(9.,4.5,age))*mix(.8,3.2,age);
 return c*S(1.02,1.0,1./max(h,.0001)*1.0);}
// l'arc de choc (Wilkin) : l'étoile file vers -x
float choc(vec3 p,float R0,float t){
 float r=length(p),ct=clamp(-p.x/r,-1.,1.),th=max(acos(ct),.02);if(th>2.5)return 0.;
 float Rs=R0/sin(th)*sqrt(max(3.*(1.-th/tan(th)),1e-4));
 vec3 q=p/R0;float w=fbm(q*1.9+vec3(-t*.05,0,0),3)-.45;
 float e=(r/Rs-1.)+w*.20;
 float n=cretes(q*2.7+vec3(-t*.12,w,0),4);
 float coque=exp(-pow(e/(.035+.05*th),2.));
 return coque*pow(n,2.2)*S(2.5,1.0,th)*(1.4-.35*th)+.10*coque*S(2.3,.8,th);}
