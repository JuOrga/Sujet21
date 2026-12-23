#inclus plans/labo.glsl
#inclus plans/terre.glsl
// 140,03 à 154,53 s. La station : on la longe à contre-jour, le Soleil au ras
// de la Terre, jusqu'au télescope ; puis la caméra revient au hublot du
// laboratoire, s'approche de la buée, et passe la vitre (plan 16).
const float ZH=2.25;                          // le plan de la vitre
const vec3 SO=normalize(vec3(.33,-.115,-.93)); // le Soleil, juste au-dessus de l'horizon
int SM;
float couloir(vec3 p){                         // un tronçon, d'axe x
 float r=length(p.yz),x=rep(p.x,1.7);float d=r-1.02;
 d=min(d,max(r-1.20,abs(x)-.11));d=min(d,max(r-1.12,abs(abs(x)-.36)-.05));
 vec2 q=repA(p.yz,10.);d=min(d,length(q-vec2(1.08,0))-.055);d=min(d,boite2(q-vec2(1.03,.17),vec2(.05,.10)));
 return d;}
float module(vec3 p,float R0,float H){          // un module debout, d'axe y
 float r=length(p.xz);float d=max(r-R0,abs(p.y)-H);float y=rep(p.y,1.56);
 d=min(d,max(r-R0-.10,abs(y)-.075));d=min(d,max(r-R0-.055,abs(abs(y)-.24)-.03));d=max(d,abs(p.y)-H);
 d=min(d,cyl(p-vec3(0,sign(p.y)*(H+.25),0),R0*.72,.30)-.05);
 vec2 q=repA(p.xz,18.);d=min(d,max(boite2(q-vec2(R0+.02,0),vec2(.05,.035)),abs(p.y)-H+.1));return d;}
float station(vec3 p){float d;SM=0;
 // les couloirs, de part et d'autre
 float g=max(couloir(p),abs(p.x+19.)-19.);g=min(g,max(couloir(p),abs(p.x-4.)-4.));d=g;
 // le module du laboratoire
 vec3 c=p-vec3(0,0,-.05);
 if(length(c.xz)<4.){float m=module(c,2.2,4.6);
  // le hublot : un fût, un cadre, ses boulons, la croix
  float r=length(p.xy);float f=max(r-1.42,abs(p.z-1.9)-.42);m=min(m,f);f=max(r-1.30,abs(p.z-ZH-.10)-.05);f=min(f,length(vec2(r-1.36,p.z-ZH-.10))-.07);m=min(m,f);
  vec2 b=repA(p.xy,16.);m=min(m,max(length(b-vec2(1.13,0))-.045,abs(p.z-ZH-.17)-.045));
  m=max(m,-max(r-.95,1.7-p.z));
  float cr=max(min(abs(p.x),abs(p.y))-.026,max(r-.97,abs(p.z-ZH-.09)-.03));cr=min(cr,max(r-.10,abs(p.z-ZH-.10)-.05));m=min(m,cr);
  // l'échelle et les tuyaux
  vec3 e=vec3(p.x+1.75,p.y,p.z-1.72);float ec=length(vec2(abs(e.x)-.20,e.z))-.028;ec=min(ec,max(length(vec2(rep(e.y,.30),e.z))-.02,abs(e.x)-.20));m=min(m,max(ec,abs(p.y)-4.4));
  m=min(m,max(length(p.xz-vec2(1.72,1.62))-.09,abs(p.y)-4.4));m=min(m,max(length(p.xz-vec2(1.94,1.36))-.06,abs(p.y)-4.4));
  if(m<d){d=m;SM=1;}}
 else{float m=length(c.xz)-3.4;d=min(d,max(m,abs(p.y)-5.4));}
 // les autres modules, tous les neuf mètres
 {float x=p.x+9.5;float k=clamp(floor(x/9.5+.5),-3.,0.);vec3 q=p-vec3(-9.5+k*9.5,0,0);float im=mod(k,2.);float m=module(q,1.75+.25*im,3.1+.9*im);if(m<d){d=m;SM=2;}
  // les panneaux, au-dessus et au-dessous
  vec3 w=vec3(q.x,abs(q.y)-9.2,q.z);if(im<.5){float a=boite(w,vec3(2.1,4.9,.035));a=min(a,max(length(vec2(q.x,q.z))-.10,abs(abs(q.y)-4.)-1.4));if(a<d){d=a;SM=3;}}}
 // la poutre et le télescope, au bout
 {vec3 q=p-vec3(12.6,0,0);vec2 a=abs(q.yz);float x=rep(q.x,1.2);float t=max(length(a-vec2(.62))-.055,abs(q.x)-5.);
  t=min(t,max(min(length(vec2(abs(x)*.92-a.x*.92+.0,a.y-.62)),length(vec2(abs(x)*.92-a.y*.92,a.x-.62)))-.032,max(abs(q.x)-5.,max(a.x,a.y)-.66)));if(t<d){d=t;SM=1;}
  q=p-vec3(18.2,1.1,0);if(length(q)<6.5){t=length(q-vec3(0,-.9,0))-.85;t=min(t,boite(q-vec3(0,-.2,0),vec3(.28,1.1,1.75))-.05);
   vec3 e=q-vec3(.2,1.25,0);e.xy=rot(-.62)*e.xy;float r=length(e.xz);                  // le tube, levé vers le ciel
   float tu=max(r-1.55,abs(e.y-1.)-2.7);tu=max(tu,-max(r-1.42,-(e.y+1.2)));tu=min(tu,max(abs(r-1.60)-.10,abs(rep(e.y,1.35))-.07+step(2.75,abs(e.y-1.))));
   tu=max(tu,abs(e.y-1.)-2.75);tu=min(tu,max(r-1.15,abs(e.y+2.1)-.55)-.05);tu=min(tu,max(min(abs(e.x),abs(e.z))-.03,max(r-1.45,abs(e.y-3.3)-.05)));tu=min(tu,max(r-.34,abs(e.y-3.3)-.22));
   t=min(t,tu);if(t<d){d=t;SM=4;}}else{t=length(q)-5.6;d=min(d,t);}}
 return d;}
vec3 statN(vec3 p,float e0){vec2 e=vec2(e0,-e0);return normalize(e.xyy*station(p+e.xyy)+e.yyx*station(p+e.yyx)+e.yxy*station(p+e.yxy)+e.xxx*station(p+e.xxx));}
// la Terre sous la station : son repère à elle
void base(float t,out mat3 B,out vec3 P){P=normalize(geo(40.+.05*(t-140.),-9.+.32*(t-140.)));vec3 av=normalize(geo(56.,30.)-P*dot(geo(56.,30.),P));vec3 dr=cross(av,P);B=mat3(dr,P,-av);}
vec3 dehors(vec3 rd,float t,float F){mat3 B;vec3 P;base(t,B,P);vec3 ro=P*1.068,d=B*rd,L=B*SO,EL=vec3(2.7,2.5,2.35);
 vec2 s=sphere(ro,d,vec3(0),1.);vec3 c;float m=1e4;vec3 L2=normalize(P+vec3(0,.4,0));vec3 E2=vec3(.02,.035,.06);
 if(s.x>0.){m=s.x;vec3 n=normalize(ro+d*m);c=sol(n,d,L,EL,L2,E2,1.25,1.,0.);}else c=etoiles(d,F)*.10+voie(d,normalize(vec3(.3,.7,-.5)),.25);
 return atmosphere(ro,d,m,L,EL,L2,E2,c)*vec3(.70,.90,1.30);}
vec3 rail(vec3 a,vec3 b,vec3 c,vec3 d,float x){return .5*((2.*b)+(c-a)*x+(2.*a-5.*b+4.*c-d)*x*x+(3.*b-a-3.*c+d)*x*x*x);}
const vec3 RO[9]=vec3[9](vec3(-45.,7.2,13.),vec3(-34.,5.6,12.),vec3(-20.,3.6,10.2),vec3(-4.,2.1,9.6),vec3(3.2,.9,9.4),vec3(1.2,.42,6.0),vec3(.42,.30,3.3),vec3(.30,.27,ZH),vec3(.25,.26,1.2));
const vec3 TA[9]=vec3[9](vec3(-16.,-1.,-4.),vec3(-9.,-.8,-3.),vec3(4.,.2,-2.),vec3(13.5,1.7,0.),vec3(4.2,.5,1.),vec3(.2,.08,ZH),vec3(.15,.10,0.),vec3(.10,.22,-6.75),vec3(.10,.22,-6.75));
vec3 plan(vec2 u,float t){
 float x=clamp((t-140.03)/14.5*6.,0.,6.05)+1.;int i=int(min(floor(x),6.));float f=x-float(i);
 vec3 ro=rail(RO[i-1],RO[i],RO[i+1],RO[min(i+2,8)],f),ta=rail(TA[i-1],TA[i],TA[i+1],TA[min(i+2,8)],f);
 ro+=tenue(t,.10)*S(154.5,152.,t);
 float F=mix(1.35,1.18,S(147.,153.,t));float ro_=mix(.09,0.,S(141.,150.,t));vec3 rd=vise(ro,ta,ro_,u,F);
 float d=.02,h;bool to=false;for(int k=0;k<170;k++){h=station(ro+rd*d);if(h<.0007*d+.0004){to=true;break;}d+=h*.86;if(d>90.)break;}
 // la vitre du hublot
 float dv=rd.z<0.?(ro.z-ZH)/-rd.z:-1.;vec3 pv=ro+rd*dv;bool vitre=dv>0.&&length(pv.xy)<.95&&(!to||d>dv);
 vec3 c;
 if(vitre){
  c=labo(ro-vec3(0,0,ZH),rd,t)*1.35;
  // la buée : au bord, et en coulures ; elle gagne quand on approche
  float r=length(pv.xy);float av=S(149.,152.6,t);float n=fbm(vec3(pv.xy*5.,3.),4);
  float gi=S(.42,.98,r+(n-.5)*.55)*(.45+.55*av);vec2 g=vec2(pv.x*17.,1.);float col=floor(g.x);float cx=abs(fract(g.x)-.5+.25*sin(pv.y*9.+col));float bas=h11(col)*1.5-.75-.10*(t-149.)*h11(col+3.);
  float cou=S(.30,.05,cx)*S(bas-.1,bas+.25,pv.y)*step(.35,h11(col+9.));gi*=1.-.75*cou;
  vec2 go=pv.xy*46.;vec2 id=floor(go);vec2 fo=fract(go)-.3-.4*h22(id);float gt=S(.30,.05,length(fo)/(.5+.6*h21(id)))*step(.45,h21(id+2.))*S(.3,.8,r+(n-.5)*.6);
  vec3 lu=vec3(.10,.42,.50)*(.5+.5*S(.9,-.6,pv.y));
  c=mix(c,lu*(.35+.5*n),gi*.55*S(.25,.9,dv+.0));c+=lu*gt*.30*S(.2,.9,dv);
  float fr=.04+.9*pow(1.-abs(rd.z),5.);vec3 rr=reflect(rd,vec3(0,0,1));c+=vec3(.03,.05,.09)*fr*2.;
 }else if(to){vec3 p=ro+rd*d;station(p);int m=SM;vec3 n=statN(p,max(.0025,.0015*d)),v=-rd;float g=fbm(p*1.7,4),g2=fbm(p*9.,4);
  float dt=m==1||m==2?1.:0.;vec2 pan=vec2(atan(p.x,p.z)*3.,p.y*1.28);float ta_=h21(floor(m==0?vec2(p.x*1.17,atan(p.y,p.z)*2.):pan));
  vec3 b=vec3(.20,.205,.215)*(.45+.55*ta_+.6*(g-.5));float ru=.30+.35*g2,me=.80;b=mix(b,vec3(.16,.085,.05),S(.60,.78,g2+.25*(g-.5))*.55);
  // un joint plus fin que le pixel : on élargit l'éclat selon la courbure, sinon
  // il sort en pointillés qui scintillent
  {vec3 nn=statN(p,max(.005,.004*d));ru=min(.8,ru+.9*length(nn-n));n=normalize(mix(n,nn,S(4.,14.,d)));}
  if(m==1&&length(p.xz)>2.1&&length(p.xy)>1.5&&(abs(p.y-2.75)<.13||abs(p.y+2.75)<.13))b=vec3(.02,.12,.22);
  if(m==3){vec2 q=vec2(p.x+.4,p.y)*vec2(1.6,1.6);vec2 z=abs(fract(q)-.5);float l=S(.46,.49,max(z.x,z.y));b=mix(vec3(.012,.020,.060)*(1.+h21(floor(q))),vec3(.18),l);ru=.22;me=.5;}
  if(m==4){b=vec3(.42,.42,.44)*(.7+.5*g);ru=.26;me=.9;}
  float ao=1.;for(int k=1;k<5;k++){float e=.11*float(k);ao-=(e-station(p+n*e))*(1./float(k))*.8;}ao=sat(ao);
  float om=1.,y=.05;if(dot(n,SO)>0.)for(int k=0;k<34;k++){float e=station(p+n*.02+SO*y);om=min(om,14.*e/y);if(om<.01||y>30.)break;y+=clamp(e,.05,2.);}om=sat(om);
  c=eclaire(n,v,SO,b,ru,me)*vec3(1.,.78,.55)*4.2*om;
  c+=eclaire(n,v,normalize(vec3(.2,-.95,-.05)),b,ru,me)*vec3(.10,.17,.32)*1.5*ao;       // la Terre, dessous
  c+=eclaire(n,v,normalize(vec3(.1,-.12,-1.)),b,ru,me)*vec3(.25,.55,1.3)*.9*ao;          // l'arc bleu, derrière
  c+=eclaire(n,v,normalize(vec3(-.35,.75,.55)),b,ru,me)*vec3(.35,.47,.70)*(m==4?1.7:.70)*ao;       // un débouchage, très bas
  // les lampes d'ambre : une tous les 3,4 m sur les couloirs
  {vec3 q=p;q.x=rep(p.x-.85,3.4);vec3 l=vec3(0,.42,1.42)-q;float d2=dot(l,l);float z=step(p.x,7.)*step(-38.,p.x);c+=eclaire(n,v,normalize(l),b,ru,me)*vec3(1.,.50,.15)*.40/(d2+.10)*z*ao;}
  if(m==1||m==0){vec3 l=vec3(1.62,.35,2.55)-p;float d2=dot(l,l);c+=eclaire(n,v,normalize(l),b,ru,me)*vec3(1.,.52,.17)*.55/(d2+.10)*ao;
   l=vec3(p.x*.35,p.y*.35,ZH+.25)-p;d2=dot(l,l);c+=eclaire(n,v,normalize(l+vec3(0,0,.12)),b,ru,me)*EAU*.45/(d2+.35)*S(3.2,1.,length(p.xy));}
  c+=b*vec3(.02,.03,.05)*.35*ao;
 }else{c=dehors(rd,t,F);d=1e3;}
 // les lampes elles-mêmes, et leur halo
 if(!vitre)for(int k=-11;k<=2;k++){vec3 l=vec3(.85+float(k)*3.4,.42,1.22);if(abs(l.x)<2.4)continue;vec3 o=l-ro;float s=dot(o,rd);if(s<0.||s>d+.35)continue;float e=length(o-rd*s);
  float cl=k==-4?step(.35,fract(t*1.3))*.8+.2:1.;c+=vec3(1.,.50,.14)*(S(.075,.045,e)*5.+.0045/(e*e+.004))*cl*.7;}
 if(!vitre){vec3 l=vec3(1.62,.35,2.42);vec3 o=l-ro;float s=dot(o,rd);if(s>0.&&s<d+.3){float e=length(o-rd*s);c+=vec3(1.,.5,.15)*(S(.06,.035,e)*5.+.004/(e*e+.004))*.7;}}
 // le Soleil, et ce qu'il fait à l'objectif quand rien ne le cache
 vec3 q=ecran(ro,ta,ro_,F,SO);if(q.z>0.){float vi=1.,y=.1;for(int k=0;k<40;k++){float e=station(ro+SO*y);vi=min(vi,e*9./y*2.);if(vi<.01||y>70.)break;y+=max(e,.05);}vi=sat(vi);
  c+=eblouit(u-q.xy,.66*vi,vec3(1.35,1.02,.72));}
 return c*1.3;}
