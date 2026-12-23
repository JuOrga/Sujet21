#inclus plans/labo.glsl
// 154,53 à 174 s. La vitre passée : la salle, la cuve, et dedans le volume,
// vivant. À 166 s une goutte tombe dans le silence ; son onde le parcourt, il
// se tend, et l'on devine à quoi il servira, sans que rien ne le dise.
vec3 plan(vec2 u,float t){
 float a=lisse(153.2,163.4,t),b=S(160.5,168.,t),z=S(165.5,174.6,t);
 vec3 ro=mix(vec3(.30,.27,-.02),vec3(.75,-.35,-5.0),a);
 ro=mix(ro,vec3(-.75,.12,-6.75),b);ro=mix(ro,vec3(-.10,.30,-7.62),z);
 ro+=tenue(t,.05)*S(154.5,157.,t)*(1.-.8*z);
 vec3 ta=mix(vec3(.10,.22,-9.),VC,S(155.,163.,t));
 float F=mix(1.18,1.45,a);F=mix(F,1.8,b);F=mix(F,2.45,z);
 vec3 rd=vise(ro,ta,-.03*b*(1.-z),u,F);
 vec3 c=labo(ro,rd,t);
 return c*mix(1.35,1.1,b);}
