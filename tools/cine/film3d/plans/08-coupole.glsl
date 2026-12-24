#inclus plans/homme.glsl
// 51,92 à 59,03 s. Un observatoire. La coupole s'ouvre, la lumière du second
// soleil tombe sur le télescope et sur la personne qui le veille. « C'est ce
// qui vient derrière. » : la caméra suit le tube, passe la fente, et part.
const vec3 LL=vec3(0.,.6691,.7431);           // le second soleil, dans le plan de la fente
const float RC=9.;
const vec3 QUI=vec3(3.42,1.10,-1.75);            // la personne qui veille
const vec3 LAMPE=vec3(4.28,2.02,-1.55);        // sa lampe de travail, ambre
float ouvre(){return mix(.03,1.75,lisse(51.4,54.4,T));}
float fente(vec3 p){return max(abs(p.x)-ouvre(),max(-(p.z+1.6),2.6-p.y));}      // <0 : dans la fente
const vec3 PIV=vec3(0,3.7,-.4);
vec3 tube(vec3 p){vec3 q=p-PIV;vec3 a=LL,b=vec3(1,0,0),c=cross(a,b);return vec3(dot(q,b),dot(q,a),dot(q,c));}
int MAT;
float scene(vec3 p){
 float d=p.y;MAT=0;float h;
 // la coupole : une peau, des nervures, les deux volets et leurs rails
 float r=length(p);h=RC-r;if(p.y>2.){vec2 a=vec2(atan(p.z,p.x),acos(sat(p.y/r)));float ne=.10*S(.035,.02,abs(fract(a.x*12./PI)-.5)*PI/12.*sin(a.y+.12))+.07*S(.03,.015,abs(fract(a.y*4.2)-.5)/4.2);h-=ne;}
 else h=RC-.25-length(p.xz)-.05*S(.45,.5,abs(fract(atan(p.z,p.x)*20./PI)-.5));
 h=max(h,-fente(p)*1.);if(h<d){d=h;MAT=1;}
 h=max(abs(r-RC+.12)-.16,abs(abs(p.x)-ouvre()-.16)-.16);h=max(h,max(-(p.z+1.8),2.5-p.y));if(h<d){d=h;MAT=2;}
 h=max(abs(length(p.xz)-RC+.35)-.22,abs(p.y-2.15)-.16);if(h<d){d=h;MAT=2;}
 // le pilier et la fourche
 h=cyl(p-vec3(0,.55,-.4),1.55-.35*S(.2,1.1,p.y),.55);h=min(h,cyl(p-vec3(0,1.25,-.4),1.75,.16));
 vec3 f=p-vec3(0,2.55,-.4);f.x=abs(f.x)-1.42;h=min(h,boite(f,vec3(.16,1.35,.42-.12*f.y))-.03);h=min(h,cyl((p-PIV).yxz-vec3(0,0,0),.42,1.66));
 h=min(h,boite(p-vec3(0,1.55,-.4),vec3(1.5,.16,.6)));if(h<d){d=h;MAT=2;}
 // le tube : une cage de barres entre deux couronnes, le miroir au fond
 vec3 q=tube(p);
 h=max(abs(length(q.xz)-1.02)-.07,abs(q.y+.9)-.75);h=min(h,max(length(q.xz)-1.,abs(q.y+1.72)-.10));
 for(int k=0;k<3;k++)h=min(h,max(abs(length(q.xz)-1.02)-.09,abs(q.y-(-.1+float(k)*1.75))-.07));
 {vec2 a=repA(q.xz,8.);float y=sat((q.y+.1)/3.5)*2.;float w=abs(fract(y)*2.-1.);vec2 e=vec2(1.02*cos(PI/8.*w),1.02*sin(PI/8.*w)*sign(a.y));h=min(h,max(length(a-e)-.030,abs(q.y-1.65)-1.75)*.75);}
 h=min(h,cyl(q-vec3(0,3.35,0),.30,.24));{vec2 a=abs(q.xz);h=min(h,max(min(a.x,a.y)-.014,max(length(q.xz)-1.,abs(q.y-3.35)-.10)));}
 if(h<d){d=h;MAT=3;}
 h=cyl(q-vec3(0,-1.60,0),.95,.05);if(h<d){d=h;MAT=4;}
 // la passerelle, son garde-corps, les pupitres
 // (hors de sa boîte, la distance à la boîte suffit : c'est le plan le plus lourd)
 {vec3 w=p-vec3(3.05,1.05,-2.05);h=boite(p-vec3(3.2,1.05,-2.2),vec3(2.0,1.1,1.5));if(h>.3){if(h<d){d=h;MAT=2;}}else{h=boite(w,vec3(1.25,.05,1.0));vec3 v=w;h=min(h,boite(vec3(w.x,w.y-1.,w.z+.98),vec3(1.25,.022,.022)));h=min(h,max(boite(vec3(rep(w.x,.62),w.y-.5,w.z+.98),vec3(.016,.5,.016)),abs(w.x)-1.26));
  h=min(h,max(boite(vec3(rep(w.x+.6,1.2),w.y+.55,w.z),vec3(.04,.5,.04)),abs(w.x)-1.2));h=min(h,boite(p-vec3(4.7,.5,-2.05),vec3(.42,.5,.9)));
  h=min(h,capsule(p,vec3(4.28,1.08,-1.45),LAMPE+vec3(0,.13,.10),.014));h=min(h,cyl(p-LAMPE-vec3(0,.10,0),.10-.5*(p.y-LAMPE.y-.10),.05)*.8);   // la lampe et son pied
  
  for(int i=0;i<4;i++){h=min(h,boite(p-vec3(1.65,.18+.23*float(i)*1.,-1.35-.27*float(3-i)-0.6),vec3(.32,.025,.13)));}if(h<d){d=h;MAT=2;}}}
 {vec3 w=p-vec3(-4.6,.62,-1.2);w.xz=rot(-.55)*w.xz;h=boite(w,vec3(.5,.62,1.7));vec3 v=w-vec3(.18,.86,0);v.xy=rot(.5)*v.xy;h=min(h,boite(v,vec3(.05,.42,1.6)));if(h<d){d=h;MAT=5;}}
 // la personne se découpe sur la fente, pas sur la fourche du télescope
 {vec3 w=p-QUI;h=boite(w-vec3(0,.9,0),vec3(.35,.95,.3));if(h<.25)h=homme(w,vec3(.5,.62,.50));if(h<d){d=h;MAT=6;}}
 return d;}
// ce qui fait de l'ombre DANS la poussière : le télescope seul, en gros
float masse(vec3 p){vec3 q=tube(p);float l=length(q.xz);
 float h=max(l-1.05,abs(q.y+.9)-.85);for(int k=0;k<3;k++)h=min(h,max(abs(l-1.02)-.11,abs(q.y-(-.1+float(k)*1.75))-.09));
 h=min(h,max(l-.30,abs(q.y-3.35)-.24));vec3 f=p-vec3(0,2.55,-.4);f.x=abs(f.x)-1.42;return min(h,boite(f,vec3(.18,1.35,.42)));}
float ombreP(vec3 p){float s=.08;for(int i=0;i<14;i++){vec3 q=p+LL*s;if(length(q)>RC-.4)break;float h=masse(q);if(h<.01)return 0.;s+=max(h,.09);}return 1.;}
float jour(vec3 p){float t=RC;vec2 s=sphere(p,LL,vec3(0),RC);vec3 q=p+LL*s.y;return S(.05,-.05,fente(q));}
float ombre(vec3 p,int n){float s=.06;for(int i=0;i<n;i++){vec3 q=p+LL*s;if(length(q)>RC-.4)break;float h=scene(q);if(h<.004)return 0.;s+=max(h,.05);}return 1.;}
vec3 plan(vec2 u,float t){
 float a=t-51.92,k=a/7.11,mo=lisse(2.9,7.6,a);
 vec3 r0=vec3(mix(4.9,3.9,S(0.,4.,a)),mix(1.5,1.9,S(0.,4.,a)),-5.6+.25*a);
 vec3 r1=vec3(.0,3.7,-.4)+LL*7.6+vec3(0,.55,-.35);
 vec3 mil=vec3(2.0,5.0,-3.6);
 vec3 ro=mix(mix(r0,mil,mo),mix(mil,r1,mo),mo);
 vec3 ta=mix(vec3(.4,2.7,.2),ro+LL*4.,S(.05,.75,mo));float F=mix(1.05,1.25,mo),r_=.05*(1.-mo);
 ro+=tenue(t,.05);vec3 rd=vise(ro,ta,r_,u,F);
 float d=0.,h=1.;bool to=false;for(int i=0;i<130;i++){vec3 p=ro+rd*d;h=scene(p);if(h<.0009*d+.0005){to=true;break;}d+=h*.8;if(length(p)>RC+1.5)break;}
 // un rayon qui rase une couronne épuise ses pas sans la toucher ni sortir : il
 // recevait le ciel, un fil blanc que le travelling répétait en stries
 if(!to&&h<.05&&length(ro+rd*d)<RC+1.5)to=true;
 vec3 E=vec3(.74,.90,1.2);vec3 c;
 float ouv=S(51.6,54.,t);
 vec3 cie=mix(vec3(.05,.10,.22),vec3(.10,.17,.32),sat(1.-rd.y))*1.3;
 if(!to){c=cie*mix(1.,.10,S(.72,1.,mo))+etoiles(rd,F)*mix(.07,.5,S(.8,1.,mo));d=RC*1.6;}
 else{vec3 p=ro+rd*d;scene(p);int m=MAT;vec2 e=vec2(max(.003,.0012*d),0);vec3 n=vec3(scene(p+e.xyy)-scene(p-e.xyy),scene(p+e.yxy)-scene(p-e.yxy),scene(p+e.yyx)-scene(p-e.yyx));float arete=S(.02,.2,1.-length(n)/(2.*e.x));n=normalize(n);
  vec3 b=vec3(.10,.115,.14);float ru=.5,me=.6;float gr=fbm(p*3.,4);
  if(m==0){b=vec3(.09,.092,.10)*(.5+gr);ru=.28+.3*gr;me=.1;float l=length(p.xz);b*=1.-.5*S(.03,.0,abs(l-3.2))-.4*S(.02,.0,abs(fract(atan(p.z,p.x)*8./PI)-.5)*l*.35);}
  if(m==1){b=vec3(.16,.17,.19)*(.6+.6*gr);ru=.6;me=.3;}
  if(m==3){b=vec3(.60,.62,.66)*(.7+.4*gr);ru=.35;me=.75;}
  if(m==4){b=vec3(.8,.85,.95);ru=.08;me=1.;}
  if(m==5){b=vec3(.07);ru=.5;}
  if(m==6){b=vec3(.022,.024,.032);ru=.85;me=0.;}   // une silhouette : la lampe ne doit pas la détailler
  float ao=sat(.35+scene(p+n*.35)*1.6+.2);
  float o=jour(p)*(dot(n,LL)>0.?ombre(p+n*.01,46):0.);
  // la tranche des couronnes fait face à la lumière : vue par l'arête, plus fine
  // que le pixel, elle semait des pointillés blancs
  if(m==3||m==2)o*=1.-.9*arete;
  c=eclaire(n,-rd,LL,b,ru,me)*E*5.5*o;
  // ce que la tache de lumière renvoie dans la coupole
  float reb=ouv*.085;c+=b*(E*reb*(.55+.45*dot(n,normalize(vec3(0,2.,3.)-p)))+vec3(.010,.013,.02))*ao*1.4;
  // les lampes de travail, ambre, et une veilleuse rouge
  vec3 la[3]=vec3[](vec3(-3.9,1.95,-1.0),LAMPE,vec3(-6.,2.4,3.5));vec3 lc[3]=vec3[](vec3(.25,.55,.75)*.75,vec3(1.,.52,.20)*.62,vec3(1.,.10,.05)*.6);
  for(int i=0;i<3;i++){vec3 l=la[i]-p;float q=dot(l,l);c+=eclaire(n,-rd,l/sqrt(q),b,max(ru,.3),me)*lc[i]*1.1/(q+.25)*ao;}
  if(m==6||m==2)c+=E*pow(1.-sat(dot(n,-rd)),3.)*sat(n.y*.6+n.z*.6+.2)*ouv*(m==6?.55:.10);   // le liseré de la fente
  if(m==5){vec3 w=p-vec3(-4.6,.62,-1.2);w.xz=rot(-.55)*w.xz;if(n.x*cos(.55)>-.2&&w.y>.5){vec2 g=vec2(w.z*7.,w.y*9.);float s=step(.25,h21(floor(g*vec2(.5,1.))))*step(.12,abs(fract(g.x*.5)-.5))*step(.15,abs(fract(g.y)-.5));float li=step(.45,h21(floor(vec2(g.x*6.,g.y*3.))+floor(t*3.)));c+=mix(vec3(.10,.55,.75),vec3(.9,.45,.12),step(.8,h21(floor(g*.5))))*s*(.2+li)*.55;}}
 }
 // la lumière dans la poussière
 const int N=26;float dm=min(d,16.),ds=dm/float(N),j=fract(h21(gl_FragCoord.xy)+GR);float v=0.;
 for(int i=0;i<N;i++){vec3 p=ro+rd*(float(i)+j)*ds;if(length(p)>RC-.05)continue;float o=jour(p);if(o>.01)o*=ombreP(p);if(o>.01)v+=o*(3.4*pow(fbm(p*.9+vec3(t*.05,-t*.03,0),4),2.2));}
 float mu=dot(rd,LL);c+=E*v*ds*(.030+.120*pow(sat(mu),3.));
 {float s=clamp(dot(LAMPE-ro,rd),0.,d);vec3 w=LAMPE-ro-rd*s;c+=vec3(1.,.50,.17)*.006/(dot(w,w)+.012)*(1.-S(.0,.6,mo));}
 for(int i=0;i<3;i++){float z=1.2+float(i)*1.3;vec3 p=ro+rd*z;vec3 g=p*3.2+vec3(t*.05,-t*.04,float(i));vec3 id=floor(g);vec3 o=h33(id);float q=length(fract(g)-.2-.6*o);if(z<d)c+=E*S(.035,.0,q)*jour(p)*.8;}
 vec3 q=ecran(ro,ta,r_,F,LL);float vu=jour(ro);if(q.z>0.){float cache=1.;{float s=.1;for(int i=0;i<40;i++){vec3 w=ro+LL*s;if(length(w)>RC+.3)break;float g=scene(w);cache=min(cache,sat(g*14.));if(g<.002)break;s+=max(g*.8,.02);}}
  c*=mix(1.9,1.,mo);c+=eblouit(u-q.xy,(1.4+6.*pow(mo,5.))*cache*ouv,E);}
 return c;}
