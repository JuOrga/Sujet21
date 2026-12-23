// PROLOGUE (0 à 7,34 s). Le noir, puis une goutte, vue de tout près, dans une
// eau noire. Elle tombe à 3,9 s, sur le bruitage. Sa ride emporte le reflet
// d'une étoile bleue : c'est par ce reflet qu'on passe à HD 7521.
const float TC=3.92;
vec3 ciel(vec3 d){
 vec3 c=vec3(.004,.009,.020)*(1.+2.*sat(d.y))+vec3(.02,.05,.10)*pow(sat(1.-abs(d.y)),5.)*.25;
 vec3 e=normalize(vec3(-.12,.56,1.));float a=max(dot(d,e),0.);
 c+=vec3(.45,.75,1.)*(pow(a,3600.)*70.+pow(a,260.)*.7+pow(a,14.)*.09)*S(.6,3.4,T);
 vec3 e2=normalize(vec3(.9,.25,.5));c+=vec3(.25,.55,.7)*pow(max(dot(d,e2),0.),10.)*.12;
 return c+couche(d,26.,.4,.009)*.22*S(1.,4.,T);}
// la surface : le train d'ondes que la goutte laisse derrière elle
float eau(vec2 p){float r=length(p),t=(T-TC)*.62;float h=.0035*(fbm2(p*2.2+T*.12,3)-.45);
 if(t>0.){float f=t*1.05;                              // le front des rides
  float env=exp(-pow((r-f*.72)/(.10+.30*t),2.))*exp(-t*.55)*S(0.,.12,t);
  h+=.060*env*cos(30.*(r-f)/(1.+.45*t))/(1.+1.6*r);
  h-=.17*exp(-r*r*55./(1.+20.*t*t))*exp(-t*9.)*S(0.,.05,t);          // le creux
  h+=.05*exp(-pow((r-.17-.5*t)*18.,2.))*exp(-t*8.)*S(0.,.06,t);}    // la couronne
 return h;}
float corps(vec3 p){ // la goutte qui tombe, puis le jet qui rebondit et sa perle
 float t=T-TC,d=1e3;
 if(t<.02){float s=max(-t,0.);float y=.05+1.9*s+1.1*s*s;vec3 q=p-vec3(0,y,0);q.y*=1.-.07*sin(t*26.);return length(q)-.062;}
 float u=t-.42;if(u>0.&&u<1.9){float y=.50*sin(sat(u/1.45)*PI*.93)*(1.-.10*u);
  float r=.030*(1.-.35*sat(u));d=capsule(p,vec3(0,-.08,0),vec3(0,max(y-.09*S(.35,.9,u),-.05),0),r*S(1.5,.75,u)+.004);
  vec3 q=p-vec3(0,y+.05*S(.4,.9,u),0);q.y*=1.+.10*sin(u*20.)*exp(-u);d=smin(d,length(q)-.050,.07*S(1.1,.45,u)+.001);}
 return d;}
float scene(vec3 p){float e=p.y-eau(p.xz);return smin(e*.75,corps(p),.055*S(TC-.03,TC+.3,T)+.001);}
vec3 norme(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(scene(p+e.xyy)-scene(p-e.xyy),scene(p+e.yxy)-scene(p-e.yxy),scene(p+e.yyx)-scene(p-e.yyx)));}
vec3 plan(vec2 u,float t){
 float x=lisse(0.,7.8,t),av=lisse(5.3,8.,t);
 vec3 ro=vec3(.55*cos(-1.35+.5*x),.80-.20*x+.02*av,-1.42+.30*x-.1*av)+tenue(t,.012);
 vec3 ta=vec3(-.03,.05,.10+av*.12);
 vec3 rd=vise(ro,ta,.02,u,2.35+1.6*av);
 // l'objectif a peu de profondeur de champ
 float fp=length(ro-vec3(0,.05,0));vec2 b=(h22(gl_FragCoord.xy+GR*91.)-.5)*.010;vec3 pf=ro+rd*fp;ro+=vec3(b.x,b.y,0);rd=normalize(pf-ro);
 float d=0.,h=1.;int i;for(i=0;i<130;i++){h=scene(ro+rd*d);if(h<.0006*d||d>14.)break;d+=h*.8;}
 vec3 c=ciel(rd);
 if(d<14.){vec3 p=ro+rd*d,n=norme(p);float F=.02+.98*pow(1.-sat(dot(n,-rd)),5.);
  vec3 r=reflect(rd,n);r.y=abs(r.y);
  vec3 fond=vec3(.001,.004,.008);
  float g=corps(p);if(g<.03){vec3 q=refract(rd,n,.75);fond=ciel(normalize(vec3(-q.x,abs(q.y)+.15,abs(q.z))))*.9+vec3(.01,.05,.08)*sat(n.y*.5+.5);}
  // la lueur qui traverse les crêtes
  float e=eau(p.xz);fond+=vec3(.02,.13,.20)*S(.004,.05,e)*.55;
  c=mix(fond,ciel(r)*1.25,F);
  c=mix(c,vec3(.002,.005,.010),1.-exp(-d*d*.012));}
 return c*S(.4,2.8,t)*1.5;}
