// LE CIEL vu du sol, en diffusion simple, avec les vraies hauteurs de l'air
// (rayon terrestre 1) : c'est ce qui donne au couchant ses couleurs, et à une
// nuit éclairée par une étoile son bleu.
const float HR=.00126,HM=.00019;
const vec3 TR=vec3(.050,.112,.270);const float TM=.045;
float chapC(float x,float mu){float c=sqrt(1.5708*x);if(mu>=0.)return c/((c-1.)*mu+1.);
 float s=sqrt(max(1.-mu*mu,0.));return c/((c-1.)*mu-1.)+2.*c*exp(min(x-x*s,40.))*sqrt(s);}
vec3 transmis(float alt,float mu){float r=1.+alt;
 float a=exp(-alt/HR)*chapC(r/HR,mu),b=exp(-alt/HM)*chapC(r/HM,mu);return exp(-min(TR*a+TM*b,vec3(60.)));}
vec3 ciel(vec3 rd,vec3 L1,vec3 E1,vec3 L2,vec3 E2){
 rd.y=max(rd.y,.0008);rd=normalize(rd);const float ro=1.00002;float b=ro*rd.y,fin=-b+sqrt(b*b-ro*ro+1.0105*1.0105);
 const int N=12;vec3 s=vec3(0),od=vec3(0);float t0=0.;float m1=dot(rd,L1),m2=dot(rd,L2);
 float g=.80,k1=.0796*(1.-g*g)/pow(1.+g*g-2.*g*m1,1.5),k2=.0796*(1.-g*g)/pow(1.+g*g-2.*g*m2,1.5);
 for(int i=0;i<N;i++){float x=float(i+1)/float(N),t1=fin*x*x;float dt=t1-t0,t=(t0+t1)*.5;t0=t1;vec3 p=vec3(0,ro,0)+rd*t;float r=length(p),alt=r-1.;
  float dR=exp(-alt/HR)*dt/HR,dM=exp(-alt/HM)*dt/HM;vec3 o=TR*dR+vec3(TM*dM);vec3 T0=exp(-(od+o*.5));od+=o;
  s+=T0*(transmis(alt,dot(p,L1)/r)*E1*(TR*dR*.0597*(1.+m1*m1)+TM*dM*k1)+transmis(alt,dot(p,L2)/r)*E2*(TR*dR*.0597*(1.+m2*m2)+TM*dM*k2));
  // un peu de lumière qui a rebondi deux fois
  s+=T0*TR*dR*.022*(E1*S(-.12,.25,L1.y)+E2*S(-.12,.25,L2.y));}
 return s;}
