#inclus plans/ciel.glsl
// 26,49 à 37,66 s. Le Soleil se couche sur la mer, comme toujours ; un phare
// s'allume. Puis la caméra lève les yeux : il y a un second soleil, et la
// nuit ne vient pas.
vec3 L1,E1,L2,E2;
float vague(vec2 p,float t,int n){float h=0.,a=.62,f=.16;vec2 q=p;float c=0.;
 for(int i=0;i<n;i++){vec2 d=q*f+vec2(t*(.55+.12*float(i)),-t*.22);vec2 w=vec2(bruit2(d+3.1),bruit2(d.yx-1.7));float v=1.-abs(2.*bruit2(d+w*.55)-1.);h+=a*(v*v*.8);q=mat2(.80,.60,-.60,.80)*q;f*=1.92;a*=.47;}
 return h;}
float cote(vec3 p){ // un cap, à gauche, et son phare
 vec2 q=p.xz-vec2(-86.,172.);float r=length(q*vec2(.62,1.));float h=30.*exp(-r*r/1500.)-6.+(fbm2(p.xz*.055,5)-.45)*20.+(fbm2(p.xz*.4,3)-.45)*2.;
 return (p.y-h)*.55;}
float phare(vec3 p){vec3 q=p-vec3(-76.,0,166.);float r=3.0-(q.y-24.)*.035;float d=max(length(q.xz)-r,abs(q.y-36.)-13.);
 d=min(d,cyl(q-vec3(0,49.6,0),3.3,.35));d=min(d,cyl(q-vec3(0,55.4,0),2.4,.3));d=min(d,max(length(q-vec3(0,55.6,0))-2.2,55.6-q.y));d=min(d,cyl(q-vec3(0,52.4,0),.5,3.));return d;}
vec3 nuee(vec3 rd,vec3 c,float t){
 if(rd.y<.004)return c;float h=2.4;vec3 p=rd*(h/(rd.y+.012));float vo=S(.0,.12,rd.y);
 vec2 q=p.xz*.16+vec2(t*.028,-t*.012);
 float n=fbm2(q*vec2(1.,1.7)+fbm2(q*1.7,4)*.9,6);float d=S(.47,.80,n);if(d<=0.)return c;
 vec2 l1=normalize(L1.xz)*.10,l2=L2.xz*.12;
 float n1=fbm2((q+l1)*vec2(1.,1.7)+fbm2((q+l1)*1.7,4)*.9,5),n2=fbm2((q+l2)*vec2(1.,1.7)+fbm2((q+l2)*1.7,4)*.9,5);
 vec3 T1=transmis(.0011,L1.y+.030),T2=transmis(.0011,L2.y);
 float m1=dot(rd,L1),m2=dot(rd,L2);
 vec3 e=E1*T1*(.055+.55*pow(sat(m1),10.))*(.35+1.4*sat(1.-(n1-n)*7.-n*.9))*S(-.075,.0,L1.y)
       +E2*T2*(.035+.30*pow(sat(m2),14.))*(.35+1.3*sat(1.-(n2-n)*7.-n*.9));
 return mix(c,e+c*.35,d*vo*.88);}
vec3 dome(vec3 rd,float t,bool fin){
 vec3 c=ciel(rd,L1,E1,L2,E2);
 if(fin){float a=acos(clamp(dot(rd,L1),-1.,1.));c+=E1*transmis(.00002,L1.y)*S(.0125,.0112,a)*22.;
  float nuit=1.-sat(dot(c,vec3(2.2)));c+=etoiles(rd,1.6)*.30*pow(nuit,2.)*S(.02,.3,rd.y);
  c=nuee(rd,c,t);}
 return c;}
vec3 plan(vec2 u,float t){
 float a=t-26.49;
 float el1=mix(.074,-.058,S(-1.,8.2,a));L1=normalize(vec3(-.10,el1,1.));E1=vec3(21.,20.,18.5);
 L2=normalize(vec3(.22,.92,1.));E2=vec3(4.2,5.4,7.6)*.72;
 float lev=lisse(4.3,10.4,a);
 vec3 ro=vec3(4.+a*.5,mix(7.5,11.,lev),a*2.2);
 vec3 dir=normalize(vec3(mix(-.06,.17,lev),mix(.035,.60,lev),1.));float F=1.55,r_=.012*sin(t*.5);
 vec3 rd=vise(ro,ro+dir,r_,u,F);
 vec3 c;float d=1e4,h;
 // la mer
 float tm=1e4;if(rd.y<.02){float x=max((ro.y-1.6)/max(-rd.y,1e-4),0.);if(rd.y<0.){d=x;for(int i=0;i<60;i++){vec3 p=ro+rd*d;h=p.y-vague(p.xz,t,d>160.?3:4);if(h<.0015*d)break;d+=h*.75;if(d>4000.)break;}if(d<4000.)tm=d;}}
 // la côte
 float dc=60.;bool co=false;if(rd.x<.2){for(int i=0;i<90;i++){vec3 p=ro+rd*dc;h=min(cote(p),phare(p));if(h<.0009*dc){co=true;break;}dc+=h;if(dc>420.)break;}}
 vec3 brume=dome(normalize(vec3(rd.x,.012,rd.z)),t,false);
 vec3 amb=ciel(normalize(vec3(.1,1.,.2)),L1,E1,L2,E2);vec3 S2=E2*transmis(.00002,L2.y),S1=E1*transmis(.00002,max(L1.y,-.02))*S(-.02,.02,L1.y);
 float feu=S(1.6,2.6,a);                                       // le phare s'allume au crépuscule
 vec3 lampe=vec3(-76.,52.4,166.);float an=t*1.25;vec3 fx=normalize(vec3(sin(an),-.012,cos(an)));
 if(co&&dc<tm){vec3 p=ro+rd*dc;vec2 e=vec2(.05,0);
  #define MC(q) min(cote(q),phare(q))
  vec3 n=normalize(vec3(MC(p+e.xyy)-MC(p-e.xyy),MC(p+e.yxy)-MC(p-e.yxy),MC(p+e.yyx)-MC(p-e.yyx)));
  vec3 b=phare(p)<cote(p)?mix(vec3(.62,.60,.56),vec3(.45,.07,.05),step(.5,fract((p.y-23.)/11.6))):mix(vec3(.10,.09,.08),vec3(.09,.11,.05),S(.6,.85,n.y))*(.6+.8*fbm2(p.xz*.7,4));
  float o=1.;{float s=1.;for(int i=0;i<14;i++){vec3 q=p+L2*s;float k=MC(q);o=min(o,sat(8.*k/s+.05));s+=max(k,1.2);}}
  c=b*(amb*(.30+.25*n.y)+S2*sat(dot(n,L2))*.32*o+S1*sat(dot(n,L1))*.32);
  if(length(p-lampe)<3.4)c+=vec3(2.2,1.6,.8)*feu;
  c=mix(c,brume,1.-exp(-dc*.0016));
 }else if(tm<4000.){vec3 p=ro+rd*tm;float e=max(.012,tm*.0011);int no=6;
  float h0=vague(p.xz,t,no);vec3 n=normalize(vec3(h0-vague(p.xz+vec2(e,0),t,no),e,h0-vague(p.xz+vec2(0,e),t,no)));
  n=normalize(mix(n,vec3(0,1,0),S(40.,1500.,tm)*.80));
  vec3 r=reflect(rd,n);r.y=abs(r.y);float fr=.02+.98*pow(1.-sat(dot(n,-rd)),5.);fr*=mix(1.,.62,S(60.,900.,tm));
  vec3 fond=vec3(.002,.012,.020)*(.5+amb*3.)+vec3(.006,.045,.050)*S(.5,1.3,h0)*(S2*.05+amb);
  c=mix(fond,ciel(r,L1,E1,L2,E2),fr);
  float rug=mix(.10,.24,S(20.,700.,tm));vec3 v=-rd,H=normalize(v+L2);
  c+=S2*D_GGX(sat(dot(n,H)),rug)*fr*sat(dot(n,L2))*.55;H=normalize(v+normalize(vec3(L1.x,max(L1.y,.012),L1.z)));
  c+=E1*transmis(.00002,max(L1.y,.001))*S(-.014,.012,L1.y)*D_GGX(sat(dot(n,H)),rug)*fr*.10;
  c=mix(c,brume,(1.-exp(-tm*.00055)));
 }else c=dome(rd,t,true);
 // le faisceau du phare
 {vec3 w=lampe-ro;float b=dot(rd,fx),q=1.-b*b;float s=(b*dot(w,rd)-dot(w,fx))/q,m=(dot(w,rd)-b*dot(w,fx))/q;s=max(s,0.);float dd=length(ro+rd*m-lampe-fx*s);
  float cl=min(co?dc:1e4,tm);if(m>0.&&m<cl+3.)c+=vec3(1.,.80,.50)*exp(-pow(dd/(.9+s*.022),2.))*exp(-s*.0065)*.10*feu*mix(1.,.45,lev);
  vec3 q2=ecran(ro,ro+dir,r_,F,normalize(w));float ec=pow(sat(dot(fx,normalize(-w))),24.);if(length(w)<cl+4.)c+=vec3(1.,.8,.5)*feu*(.0022/(dot(u-q2.xy,u-q2.xy)+.0008))*(.10+1.5*ec);}
 // le second soleil
 vec3 q=ecran(ro,ro+dir,r_,F,L2);float cache=1.;if(co&&dc<400.)cache=1.;
 c+=eblouit(u-q.xy,1.9,vec3(.74,.90,1.2))*(q.z>0.?1.:0.);
 vec3 q1=ecran(ro,ro+dir,r_,F,L1);c+=vec3(1.,.42,.12)*.030/(length(u-q1.xy)+.10)*S(-.03,.03,L1.y)*2.;
 return c*.92;}
