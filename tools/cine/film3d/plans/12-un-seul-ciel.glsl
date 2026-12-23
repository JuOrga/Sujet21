#inclus plans/terre.glsl
// III (96,44 à 107,52 s). La Terre entière, de nuit. D'une ville à l'autre,
// des traits de lumière se lancent et se rejoignent, jusqu'à ce que tous les
// continents ne fassent qu'une seule toile ; puis le jour se lève dessus.
const int NV=40;
const vec2 V[NV]=vec2[](vec2(48.9,2.3),vec2(40.7,-74.0),vec2(35.7,139.7),vec2(30.0,31.2),vec2(-23.5,-46.6),vec2(19.1,72.9),vec2(51.5,-0.1),vec2(55.8,37.6),vec2(6.5,3.4),vec2(-1.3,36.8),vec2(41.0,29.0),vec2(25.2,55.3),vec2(-33.9,18.4),vec2(39.9,116.4),vec2(1.4,103.8),vec2(14.7,-17.4),vec2(40.4,-3.7),vec2(64.1,-21.9),vec2(43.2,76.9),vec2(-4.3,15.3),vec2(59.3,18.0),vec2(52.5,13.4),vec2(41.9,12.5),vec2(33.6,-7.6),vec2(36.8,3.0),vec2(15.6,32.5),vec2(9.0,38.7),vec2(-18.9,47.5),vec2(-26.2,28.0),vec2(12.6,-8.0),vec2(12.1,15.0),vec2(35.7,51.4),vec2(28.6,77.2),vec2(-8.8,13.2),vec2(-15.4,28.3),vec2(24.7,46.7),vec2(50.4,30.5),vec2(38.7,-9.1),vec2(5.3,-4.0),vec2(32.9,13.2));
const int NA=87;
const ivec2 A[NA]=ivec2[](ivec2(0,6),ivec2(0,21),ivec2(0,16),ivec2(0,22),ivec2(0,17),ivec2(6,21),ivec2(6,16),ivec2(6,17),ivec2(0,8),ivec2(20,21),ivec2(21,36),ivec2(7,21),ivec2(16,37),ivec2(16,24),ivec2(1,6),ivec2(16,23),ivec2(22,24),ivec2(22,39),ivec2(3,21),ivec2(10,22),ivec2(23,24),ivec2(24,39),ivec2(24,37),ivec2(23,37),ivec2(7,20),ivec2(20,36),ivec2(17,20),ivec2(7,36),ivec2(10,36),ivec2(15,23),ivec2(10,39),ivec2(1,37),ivec2(3,10),ivec2(1,17),ivec2(7,18),ivec2(3,25),ivec2(3,35),ivec2(3,31),ivec2(29,38),ivec2(15,29),ivec2(8,29),ivec2(11,31),ivec2(31,35),ivec2(8,30),ivec2(15,38),ivec2(19,30),ivec2(25,30),ivec2(18,31),ivec2(25,26),ivec2(11,35),ivec2(8,38),ivec2(25,35),ivec2(9,25),ivec2(26,35),ivec2(8,19),ivec2(4,15),ivec2(4,29),ivec2(8,33),ivec2(5,35),ivec2(5,11),ivec2(11,32),ivec2(4,38),ivec2(9,26),ivec2(18,32),ivec2(5,18),ivec2(13,18),ivec2(19,33),ivec2(2,18),ivec2(5,32),ivec2(9,34),ivec2(33,34),ivec2(9,27),ivec2(12,33),ivec2(1,4),ivec2(13,32),ivec2(14,32),ivec2(5,14),ivec2(5,27),ivec2(28,34),ivec2(27,34),ivec2(12,34),ivec2(2,13),ivec2(13,14),ivec2(12,28),ivec2(27,28),ivec2(4,12),ivec2(2,14));
vec3 plan(vec2 u,float t){
 float a=t-96.44,k=a/11.08,z=lisse(-.15,1.,k);
 float lo=mix(-6.,26.,k)*PI/180.,la=mix(20.,13.,k)*PI/180.;
 float D=mix(1.95,3.15,z);
 vec3 ro=D*vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));
 vec3 ta=normalize(cross(vec3(0,1,0),ro))*mix(-.10,.46,z)+vec3(0,mix(.25,.02,z),0);
 float F=2.35;vec3 rd=vise(ro,ta,mix(.25,.05,z),u,F);
 vec3 L=normalize(geo(8.,mix(-168.,-236.,lisse(.25,1.1,k))+360.)),EL=vec3(2.6,2.5,2.4);
 vec2 s=sphere(ro,rd,vec3(0),1.);vec3 c;float d=1e4;
 if(s.x>0.){d=s.x;vec3 n=normalize(ro+rd*d);c=sol(n,rd,L,EL,L,vec3(0),1.0+.7*S(.1,.9,k),1.,0.);}
 else c=etoiles(rd,F)*.7+voie(rd,normalize(vec3(.5,.8,.2)),.35);
 c=atmosphere(ro,rd,d,L,EL,L,vec3(0),c);
 // les traits : chacun vit dans le plan de deux villes et du centre
 for(int i=0;i<NA;i++){vec3 A0=geo(V[A[i].x].x,V[A[i].x].y),B0=geo(V[A[i].y].x,V[A[i].y].y);
  vec3 N=normalize(cross(A0,B0)),X=A0,Y=cross(N,A0);float w=acos(clamp(dot(A0,B0),-1.,1.));
  float dn=dot(rd,N);float dd=-dot(ro,N)/(abs(dn)<1e-4?1e-4:dn);if(dd<0.||dd>d+.002)continue;
  vec3 p=ro+rd*dd;vec2 q=vec2(dot(p,X),dot(p,Y));float th=atan(q.y,q.x),r=length(q);
  float x=th/w;float d0=.7+float(i)*0.0759,av=S(0.,1.,(a-d0)/1.6);if(x<-.004||x>av+.004||av<=0.)continue;
  float H=1.004+.16*w*4.*x*(1.-x)*.55;float e=abs(r-H)*max(abs(dn),.10);
  float px=dd/(R.y*F)*2.;float g=exp(-pow(e/(px*.62+.00025),2.))*.85+.00016/(e+.0022)*exp(-e*70.);
  g*=S(-.004,.0,x)*S(av+.004,av,x)*S(.02,.16,abs(dn));
  float tete=exp(-pow((x-av)*w*28.,2.))*S(1.02,.9,av)*7.;
  float puls=pow(.5+.5*cos((x*w*9.-a*1.6+float(i))*2.),18.)*1.5;
  c+=mix(vec3(1.,.62,.28),vec3(.55,.85,1.3),sat(k*1.3-.25+.25*sin(float(i))))*g*(.65+tete+puls);}
 // les villes qui répondent
 for(int i=0;i<NV;i++){vec3 P=geo(V[i].x,V[i].y)*1.002;if(dot(P,ro)<1.0)continue;vec3 q=P-ro;float dd=dot(q,rd),e=length(q-rd*dd);
  float o=S(0.,.6,a-.5-float(i)*.09);c+=vec3(1.,.78,.5)*o*(.000016/(e*e+.000012))*(1.+.8*exp(-pow((a-.8-float(i)*.09)*2.,2.)));}
 return c;}
