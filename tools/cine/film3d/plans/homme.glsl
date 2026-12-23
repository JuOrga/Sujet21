// UNE SILHOUETTE, en mètres, debout, de dos ; `g` : trois hasards qui la font
float homme(vec3 p,vec3 g){                   // une silhouette, en mètres, debout, de dos
 p.y/=.93+.13*g.x;float bal=.03*sin(T*(.5+.4*g.y)+g.z*20.);p.x-=bal*p.y*.35;
 vec3 q=p;q.x=abs(q.x);float la=.19+.05*g.z;
 float d=capsule(q,vec3(.10+.05*g.y,.05,0),vec3(.095,.86,0),.075+.012*g.x);                 // jambes
 float robe=step(.72,g.z);if(robe>.5){float r=mix(.24,.15,sat(p.y/1.));d=min(d,max(length(p.xz*vec2(1.,1.25))-r,abs(p.y-.62)-.50)*.8);}
 // le buste, en manteau
 vec3 b=p-vec3(0,1.13,0);float e=la*mix(.86,1.06,sat((b.y+.33)/.62));float bu=(length(vec3(b.x/e,b.y/.36,b.z/.135))-1.)*.12;d=smin(d,bu,.09);
 if(g.y>.45){float r=mix(.245,.10,S(.62,1.26,p.y))+.012*sin(atan(p.z,p.x)*7.+g.x*9.)*S(1.0,.6,p.y);d=smin(d,max(length(p.xz*vec2(.95,1.35))-r,abs(p.y-.90)-.38)*.75,.07);}
 d=smin(d,capsule(q,vec3(.05,1.44,0),vec3(la,1.40,0),.062),.05);                              // épaules
 vec3 co=vec3(la+.055,1.12,.03),ma=vec3(la+.03,.86,.09);
 if(g.x>.86&&p.x>0.){co=vec3(la+.09,1.40,.16);ma=vec3(.10,1.66,.20);}                          // la main en visière
 else if(g.y<.16&&p.x<0.){co=vec3(la+.02,1.14,.14);ma=vec3(.02,1.18,.22);}
 d=smin(d,min(capsule(q,vec3(la,1.39,0),co,.050),capsule(q,co,ma,.042)),.03);
 // la tête, levée : un crâne, une mâchoire plus étroite, des oreilles. Un seul
 // œuf se lisait « mannequin » dès que la caméra approchait.
 vec3 t=p-vec3(0,1.655,-.015);t.yz=rot(-.25)*t.yz;vec3 o=vec3(abs(t.x),t.yz);
 float te=smin((length((t-vec3(0,.035,-.012))*vec3(1.20,1.02,.98))-.100),length((t-vec3(0,-.055,.028))*vec3(1.18,.86,1.))-.062,.05);
 te=min(te,length((o-vec3(.088,-.012,-.008))*vec3(1.7,.8,1.))-.024);
 if(g.z<.42){float l=.10+.16*g.y;te=smin(te,capsule(t*vec3(.80,1.,1.05),vec3(0,.03,-.030),vec3(0,-l,-.050),.088)*.9,.03);}   // des cheveux longs
 else if(g.y>.55)te=smin(te,length((t-vec3(0,.060,-.022))*vec3(1.08,1.12,.96))-.104,.012);                                      // courts, épais
 else if(g.x<.30)te=min(te,max(length((t-vec3(0,.055,-.015))*vec3(1.10,.92,.96))-.113,.015-t.y));                              // un bonnet
 d=min(d,te);
 d=smin(d,capsule(p,vec3(0,1.42,-.005),vec3(0,1.58,-.015),.050),.035);
 if(g.y>.45)d=smin(d,max(abs(length(p.xz-vec2(0,-.005))-.078)-.014,abs(p.y-1.475)-.035),.02);                                   // un col relevé
 return d;}
