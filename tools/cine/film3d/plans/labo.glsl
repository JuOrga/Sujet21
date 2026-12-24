// LE LABORATOIRE DU VOLUME, derrière le hublot. Repère : le hublot est dans
// le plan z=0, centré sur l'origine ; la cuve se dresse au milieu de la salle
// ronde. Le plan 15 le regarde du dehors, à travers la vitre ; le plan 16 y
// entre : c'est la même salle, la caméra ne coupe donc pas.
const vec3 VC=vec3(0,.34,-9.);              // le cœur du volume
const float RC=1.15,YB=-1.55,YH=2.55,YS=-2.15;  // la cuve : rayon, bas, haut ; le sol
const vec3 EAU=vec3(.07,.66,.92);
// 0 : le volume est vivant, fripé ; 1 : il s'est tendu, lisse comme un miroir
float calme(float t){return S(166.4,169.6,t);}
float pouls(float t){return .5+.5*sin(t*2.1+.6*sin(t*.7));}
int LM;                                      // la matière touchée dans le labo
float laboSDF(vec3 p){
 vec3 q=p-vec3(0,0,-9);float r=length(q.xz);float d;LM=0;
 // les murs ronds, leurs nervures, leurs lisses
 float an=atan(q.x,q.z);vec2 pr=repA(q.xz,24.);float mur=9.15-r;mur=min(mur,boite2(pr-vec2(9.05,0),vec2(.32,.16)));
 mur=min(mur,length(vec2(r-8.95,rep(p.y-.4,1.7)))-.10);d=mur;
 float hub=max(length(p.xy)-.98,abs(p.z)-.8);d=max(d,-hub);
 // le sol : des dalles rayonnantes, des anneaux creusés
 float so=p.y-YS;so+=.035*S(.05,.02,abs(rep(r,1.5)))+.03*S(.045,.015,abs(pr.y))*step(2.4,r);
 if(so<d){d=so;LM=1;}
 // le plafond : des poutres et des gaines
 float pl=5.2-p.y;pl=min(pl,boite2(vec2(p.y-4.9,pr.y),vec2(.22,.10)));pl=min(pl,length(vec2(r-4.6,p.y-4.5))-.20);pl=min(pl,length(vec2(r-6.4,p.y-4.7))-.12);
 if(pl<d){d=pl;LM=2;}
 // le socle et la tête de la cuve
 vec2 p8=repA(q.xz,16.);
 float s=cyl(q-vec3(0,YB-.30,0),1.62,.24)-.03;s=min(s,cyl(q-vec3(0,YB-.02,0),1.36,.13)-.03);s=min(s,boite(vec3(p8.x-1.63,p.y-YB+.32,p8.y),vec3(.10,.20,.09))-.02);
 float h=cyl(q-vec3(0,YH+.28,0),1.38,.28)-.04;h=min(h,cyl(q-vec3(0,YH+1.05,0),1.02,.6)-.03);h=min(h,cyl(q-vec3(0,YH+1.9,0),1.30,.32)-.04);
 h=min(h,boite(vec3(p8.x-1.40,p.y-YH-.28,p8.y),vec3(.07,.24,.07))-.02);h=min(h,length(vec2(length(vec2(p8.x-1.18,p8.y)),max(abs(p.y-YH-1.1)-.7,0.)))-.05);
 s=min(s,h);if(s<d){d=s;LM=3;}
 // les pupitres, en couronne, sauf devant le hublot
 vec2 pc=repA(rot(PI/8.)*q.zx,8.);vec3 c=vec3(pc.x-6.2,p.y-YS,pc.y);
 float pu=boite(c-vec3(.25,.42,0),vec3(.42,.42,1.05))-.03;vec3 e=c-vec3(-.05,.98,0);e.xy=rot(.55)*e.xy;pu=min(pu,boite(e,vec3(.52,.05,1.10))-.02);
 vec3 f=c-vec3(.62,1.55,0);f.xy=rot(-.12)*f.xy;pu=min(pu,boite(f,vec3(.07,.55,1.02))-.03);
 if(pu<d){d=pu;LM=4;}
 // deux bras, repliés, qui attendent
 vec3 b=vec3(abs(p.x),p.y,p.z);float br=capsule(b,vec3(3.5,4.8,-8.4),vec3(3.35,3.1,-8.1),.17);br=min(br,capsule(b,vec3(3.35,3.1,-8.1),vec3(2.55,1.75,-7.6),.12));br=min(br,capsule(b,vec3(2.55,1.75,-7.6),vec3(2.05,2.15,-8.2),.075));
 br=min(br,length(b-vec3(3.35,3.1,-8.1))-.25);br=min(br,length(b-vec3(2.55,1.75,-7.6))-.19);br=min(br,length(b-vec3(2.05,2.15,-8.2))-.12);
 br=min(br,capsule(b,vec3(2.05,2.15,-8.2),vec3(1.78,2.02,-8.25),.030));br=min(br,capsule(b,vec3(2.05,2.15,-8.2),vec3(1.84,2.30,-8.3),.030));
 if(br<d){d=br;LM=5;}
 // au fond, deux petites cuves, vides
 vec3 k=b-vec3(4.4,.0,-13.6);float cu=cyl(k-vec3(0,-1.8,0),.62,.32)-.03;cu=min(cu,cyl(k-vec3(0,1.5,0),.62,.4)-.03);if(cu<d){d=cu;LM=3;}
 cu=cyl(k,.46,1.4);if(cu<d){d=cu;LM=6;}
 return d;}
vec3 laboN(vec3 p){vec2 e=vec2(.003,-.003);return normalize(e.xyy*laboSDF(p+e.xyy)+e.yyx*laboSDF(p+e.yyx)+e.yxy*laboSDF(p+e.yxy)+e.xxx*laboSDF(p+e.xxx));}
// l'éclairage d'un point de la salle
vec3 laboLum(vec3 p,vec3 n,vec3 v,vec3 b,float ru,float me,float t){vec3 c=vec3(0);float pu=.85+.25*pouls(t);
 for(int i=0;i<3;i++){float y=mix(YB+.3,YH-.2,float(i)*.5);vec3 l=vec3(0,y,-9)-p;float d2=dot(l,l);l/=sqrt(d2);c+=eclaire(n,v,l,b,ru,me)*mix(EAU,vec3(.55,.95,1.),float(i)*.35)*4.6*pu/(d2+2.);}
 vec3 l=vec3(0,.3,.4)-p;float d2=dot(l,l);l/=sqrt(d2);c+=eclaire(n,v,l,b,ru,me)*vec3(.25,.42,.9)*1.6/(d2+3.);
 for(int k=0;k<2;k++){vec3 q=vec3(k==0?5.6:-5.6,3.9,-6.2)-p;d2=dot(q,q);q/=sqrt(d2);c+=eclaire(n,v,q,b,ru,me)*vec3(.55,.85,1.)*1.5/(d2+1.5);}
 return c;}
// la salle sans la cuve ; `d` : où le rayon s'arrête
vec3 lueurSol(vec3 p,vec3 r,float t){                 // la cuve, vue dans un sol mouillé
 vec2 o=p.xz-vec2(0,-9),d=r.xz;float k=max(-dot(o,d)/dot(d,d),0.);vec3 q=p+r*k;float e=length(q.xz-vec2(0,-9))-RC;
 float br=.10+.10*S(-.6,.3,p.y-YS);return EAU*S(br+.02*k,-br,e)*S(YH+.2,YH-.3,q.y)*S(YB-.2,YB+.2,q.y)*(.55+.5*S(YB,YH,q.y))*step(1e-3,k);}
vec3 salle(vec3 ro,vec3 rd,float t,int pas,out float d){
 float h;bool to=false;d=max(0.,rd.z<-1e-3?(ro.z+.02)/-rd.z:0.);for(int i=0;i<pas;i++){h=laboSDF(ro+rd*d);if(h<.0009*d+.0006){to=true;break;}d+=h*.82;if(d>22.)break;}
 vec3 c=vec3(0);
 if(to){vec3 p=ro+rd*d;laboSDF(p);int m=LM;vec3 n=laboN(p),v=-rd;float g=fbm(p*3.,4),g2=fbm(p*17.,3);
  vec3 b=vec3(.13,.14,.15)*(.55+.9*g);float ru=.36+.35*g2,me=.85;
  if(m==1){b=vec3(.10,.11,.115)*(.5+g);ru=mix(.16,.5,S(.35,.65,fbm(p*vec3(1.3,1,1.3),4)));me=.6;}   // le sol, humide par endroits
  if(m==3){b=vec3(.24,.24,.24)*(.6+.7*g);ru=.24+.25*g2;me=.95;}
  if(m==5){b=vec3(.30,.27,.22)*(.6+.6*g);ru=.3;me=.8;}
  float ao=1.;for(int i=1;i<5;i++){float e=.09*float(i);ao-=(e-laboSDF(p+n*e))*(.9/float(i));}ao=sat(ao);
  // l'ombre, vue depuis la cuve
  vec3 l=vec3(0,.6,-9)-p;float dl=length(l)-1.75;l=normalize(l);float om=1.,x=.06+.08*fract(h21(gl_FragCoord.xy)+GR);if(m!=3)for(int i=0;i<26&&x<dl;i++){float e=laboSDF(p+n*.01+l*x);om=min(om,9.*e/x);if(om<.02)break;x+=clamp(e,.05,.6);}om=.25+.75*sat(om);
  c=laboLum(p,n,v,b,ru,me,t)*ao*om+b*vec3(.02,.05,.06)*ao*.6;
  if(m==1){vec3 r=reflect(rd,n);vec3 e=lueurSol(p,r,t);float f=.05+.95*pow(1.-sat(dot(n,v)),5.);c+=e*f*1.1*(1.-ru*1.3)*ao;}
  if(m==4){vec3 q=p-vec3(0,0,-9);vec2 pc=repA(rot(PI/8.)*q.zx,8.);float sid=floor(atan((rot(PI/8.)*q.zx).y,(rot(PI/8.)*q.zx).x)/(PI/4.)+.5);
   vec3 k=vec3(pc.x-6.2,p.y-YS,pc.y);vec3 f=k-vec3(.62,1.55,0);f.xy=rot(-.12)*f.xy;
   if(f.x<-.07&&abs(f.y)<.5&&abs(f.z)<.95){vec2 w=vec2(f.z,f.y);float ec=floor((w.x+.95)/.64);vec2 lo=vec2(fract((w.x+.95)/.64),w.y+.5);float ha=h21(vec2(sid,ec));   // trois écrans
     float cad=S(.04,.06,lo.x)*S(.96,.94,lo.x)*S(.08,.10,lo.y)*S(.92,.90,lo.y);float x=lo.x*9.;
     float cou=ha<.5?exp(-abs(lo.y-.5-.16*sin(x*2.+t*2.*ha+sid)*bruit2(vec2(x+t*1.6,sid)))*46.):S(.5,.55,bruit2(vec2(floor(lo.x*16.)+sid,floor(lo.y*18.-t*(1.+ha)))))*S(.3,.5,fract(lo.y*18.-t*(1.+ha)))*.35;
     c+=cad*(EAU*.045+cou*mix(vec3(.15,.85,1.),vec3(1.,.55,.18),step(.82,ha))*.85);}
   vec3 e=k-vec3(-.05,.98,0);e.xy=rot(.55)*e.xy;if(e.y>.03&&e.y<.10&&n.y>.5&&abs(e.x)<.44&&abs(e.z)<1.){vec2 w=e.xz*11.;vec2 id=floor(w);vec2 z=fract(w)-.5;float ha=h21(id+sid*7.);c+=step(.80,ha)*S(.24,.10,length(z))*.8*mix(vec3(1.,.5,.12),vec3(.2,.9,1.),step(.86,ha))*(.35+.65*step(.3,fract(ha*9.+t*.35)));}}
  if(m==6)c+=EAU*.10*(.4+S(1.4,-1.4,p.y))*(.5+.5*abs(n.z));
  if(m==2){vec3 q=p-vec3(0,0,-9);vec2 pr=repA(q.xz,8.);if(length(q.xz)>5.&&length(q.xz)<6.2&&abs(pr.y)<.09&&n.y<-.5)c+=vec3(.6,.95,1.)*2.4;}
 }else d=22.;
 return c;}
// ce que le volume reflète : la salle, résumée. Le hublot y est, avec la Terre.
vec3 hublot(vec3 d,vec3 c){                    // la fenêtre, et la Terre dedans
 float a=atan(d.x,d.z),el=d.y/max(length(d.xz),1e-3);vec2 h=vec2(a,el+.03)/1.75;float r=length(h);
 float li=h.y+.015-h.x*.12+h.x*h.x*2.2;
 vec3 ci=vec3(.03,.09,.26)*S(.0,-.12,li)*(.5+1.2*fbm(vec3(h*42.,1.),4))+vec3(.55,.95,1.7)*(exp(-pow(li*55.,2.))*2.4+exp(-abs(li)*28.)*.35)+vec3(.004,.006,.012);
 float cr=S(.0045,.0075,min(abs(h.x),abs(h.y)));
 return mix(c,ci*cr,S(.150,.146,r))+vec3(.25,.6,.75)*exp(-pow((r-.156)*150.,2.));}
vec3 reflet(vec3 d,float t){
 vec3 c=EAU*(.018+.05*pow(sat(1.-abs(d.y)),3.));
 c+=vec3(.75,1.,1.)*(S(.86,.93,d.y)*1.7+S(-.86,-.95,d.y)*.8);
 float a=atan(d.x,d.z),el=d.y/max(length(d.xz),1e-3);
 c+=vec3(.6,.95,1.)*.55*S(.10,.02,abs(rep(a+.2,PI/4.)))*S(.06,.0,abs(el-.52));     // les rampes du plafond
 c+=vec3(1.,.55,.2)*.8*S(.028,.0,length(vec2(rep(a,PI/4.),el+.17)));
 return hublot(d,c);}
// le volume
float volD(vec3 p,float t){vec3 q=p-VC;q.y-=.05*sin(t*.9);float c=1.-calme(t);
 q.xz=rot(t*.16)*q.xz;q/=mix(vec3(1),vec3(.86,1.22,.86),c);
 float d=length(q)-.60;
 d+=c*(.085*sin(q.x*5.1+t*1.1)*sin(q.y*4.3-t*.9)*sin(q.z*4.7+t*.8)+.060*(bruit(q*3.6+t*.45)-.5)*2.);
 // la goutte : une onde qui part du sommet et le parcourt
 float g=t-166.15;if(g>0.){float th=acos(clamp(q.y/max(length(q),1e-3),-1.,1.));d+=.030*sin((th-g*1.5)*17.)*exp(-pow((th-g*1.5)*2.1,2.))*exp(-g*.38);}
 return d*.74;}
vec3 volN(vec3 p,float t){vec2 e=vec2(.004,-.004);return normalize(e.xyy*volD(p+e.xyy,t)+e.yyx*volD(p+e.yyx,t)+e.yxy*volD(p+e.yxy,t)+e.xxx*volD(p+e.xxx,t));}
// des cellules : le réseau de veines de lumière, dedans
float veines(vec3 x){vec3 n=floor(x),f=fract(x);float a=9.,b=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(i,j,k);float d=length(g+h33(n+g)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
vec3 leVolume(vec3 p,vec3 rd,float t,vec3 derriere){
 vec3 n=volN(p,t);float c=calme(t);float nv=sat(-dot(n,rd));
 float F=.05+.95*pow(1.-nv,4.);F=mix(F,.56+.44*pow(1.-nv,2.5),c*c);
 vec3 rl=reflect(rd,n),r=reflet(rl,t);
 if(c>.01){float dd;vec3 v2=salle(p+n*.02,rl,t,70,dd);v2=v2*2.6+EAU*.035;vec3 h=hublot(rl,v2);r=mix(r,h,c);}
 vec3 rr=refract(rd,n,1./1.28);vec3 s=vec3(0);float dt=.066,j=fract(h21(gl_FragCoord.xy)+GR);float ab=1.;
 for(int i=0;i<18;i++){vec3 q=p+rr*(float(i)+j)*dt;float d=volD(q,t);if(d>.002)break;vec3 w=q-VC;w.xz=rot(t*.16)*w.xz;
  float v=veines(w*4.6+vec3(0,-t*.10,0)+.35*bruit(w*3.+t*.2));float fi=exp(-v*19.);
  float bat=.65+.8*pouls(t-length(w)*1.4);
  s+=ab*(vec3(.10,.95,1.25)*fi*2.3*bat+vec3(.004,.05,.09)*(.3+S(-.02,-.35,d)))*dt*2.7;ab*=.84;}
 s+=derriere*.10;
 vec3 e=s*mix(1.,.75,c*c)*(1.-F)+r*F*mix(1.5,1.5,c);
 e+=EAU*pow(1.-nv,3.)*.55*mix(1.,.35,c);
 return e;}
// ce qui flotte dans la cuve : des bulles, sur quelques nappes
vec3 bulles(vec3 ro,vec3 rd,float a,float b,float t){vec3 c=vec3(0);vec3 ax=normalize(vec3(rd.x,0,rd.z)),co=vec3(-ax.z,0,ax.x);
 for(int i=0;i<7;i++){float fi=float(i);float z=(fi-3.)*.30;vec3 o=vec3(0,0,-9)+ax*z;float s=dot(o-ro,ax)/max(dot(rd,ax),1e-3);if(s<a||s>b)continue;
  vec3 p=ro+rd*s;vec2 g=vec2(dot(p-o,co),p.y);float te=6.+fi*1.7;g.y-=t*(.10+.05*h11(fi+3.));g*=te;vec2 id=floor(g);vec2 h=h22(id+fi*17.);if(h.x>.055+.04*h11(fi))continue;
  float am=.10*sin(t*2.+h.y*9.);vec2 f=fract(g)-vec2(.3+.4*h.y+am,.5);float r=.035+.15*pow(h21(id+4.),5.);float l=length(f)/r;float px=te*2./(R.y*1.3)*s/r;
  c+=vec3(.5,1.,1.)*(S(1.+px,1.,l)*(.10+.9*S(.6,1.,l))*.55+.8*S(.35+px,.2,length(f/r-vec2(-.35,.4))))*S(YB,YB+.3,p.y);}
 return c;}
// la cuve, vue le long d'un rayon : la lumière du liquide, le volume, le verre
vec3 cuve(vec3 ro,vec3 rd,float dmax,float t,vec3 fond){
 vec2 o=ro.xz-vec2(0,-9),d=rd.xz;float A=dot(d,d),B=dot(o,d),C=dot(o,o)-RC*RC,h=B*B-A*C;if(h<0.)return fond;h=sqrt(h);float a=(-B-h)/A,b=(-B+h)/A;if(b<0.)return fond;
 vec3 pa=ro+rd*max(a,0.),pb=ro+rd*b;
 float ya=rd.y>0.?(YB-ro.y)/rd.y:(YH-ro.y)/rd.y,yb=rd.y>0.?(YH-ro.y)/rd.y:(YB-ro.y)/rd.y;
 float s0=max(max(a,0.),ya),s1=min(b,yb);if(s1<=s0||s0>dmax)return fond;
 vec3 c=fond;float ch=(s1-s0)/(2.*RC);
 // le verre du fond
 vec3 nb=vec3(pb.x,0,pb.z+9.)/RC;float fb=pow(1.-abs(dot(nb,rd)),4.);if(b<yb&&b<dmax)c+=vec3(.25,.75,.8)*fb*.30;
 // le liquide : il éteint le fond et rend sa propre lueur, venue du haut
 c*=exp(-ch*vec3(1.3,.62,.55));
 vec3 pm=ro+rd*(s0+s1)*.5;float haut=S(YB,YH,pm.y);float an=atan(pm.x,pm.z+9.);
 float rai=.75+.5*bruit2(vec2(pm.x*3.2+t*.05,t*.12))*S(.0,1.,haut);
 float dv=length(cross(rd,VC-ro));
 c+=EAU*ch*(.012+.30*pow(haut,2.8)*rai+.13*pow(1.-haut,5.))+vec3(.03,.34,.52)*ch*.24*exp(-dv*2.4)*(.7+.6*pouls(t));
 // le volume
 float s=s0;bool to=false;if(dv<1.05){s=max(s0,dot(VC-ro,rd)-1.05);for(int i=0;i<60;i++){float e=volD(ro+rd*s,t);if(e<.0009){to=true;break;}s+=e;if(s>s1)break;}}
 float fin=to?s:s1;if(to)c=leVolume(ro+rd*s,rd,t,c);
 c+=bulles(ro,rd,s0,fin,t)*EAU*1.1;
 // le verre de devant : son arête, ses longs reflets
 if(a>0.&&a>=ya&&a<dmax){vec3 nf=vec3(pa.x,0,pa.z+9.)/RC;float f=pow(1.-abs(dot(nf,rd)),3.);float az=atan(nf.x,nf.z);
  c=c*(1.-.35*f)+vec3(.28,.85,.95)*f*.34*(.6+.8*haut);
  float gr=.75+.5*bruit2(vec2(az*60.,pa.y*1.5));
  c+=vec3(.55,.95,1.)*(exp(-pow((az-.86)*17.,2.))*.13+exp(-pow((az+.72)*26.,2.))*.09+exp(-pow((az+.98)*60.,2.))*.10)*gr*S(YB,YB+.5,pa.y)*S(YH,YH-.6,pa.y);}
 return c;}
vec3 labo(vec3 ro,vec3 rd,float t){
 float dm;vec3 c=salle(ro,rd,t,120,dm);
 c=cuve(ro,rd,dm,t,c);
 // l'air de la salle : la cuve le teinte
 vec2 o=ro.xz-vec2(0,-9),dd=rd.xz;float k=clamp(-dot(o,dd)/dot(dd,dd),0.,dm);vec3 pp=ro+rd*k;float r=length(pp.xz-vec2(0,-9));
 float br=.6+.8*fbm(vec3(pp.xy*.6,t*.12),3);
 c+=EAU*.042*br*exp(-max(r-RC,0.)*.62)*S(7.,1.,abs(pp.y-1.))*S(.5,3.,length(ro-VC));
 return c;}
