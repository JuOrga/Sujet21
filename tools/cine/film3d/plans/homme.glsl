// UNE SILHOUETTE, en mètres, debout, de dos ; `g` : trois hasards qui la font
float homme(vec3 p,vec3 g){                   // une silhouette, en mètres, debout, de dos
 p.y/=.93+.13*g.x;float bal=.03*sin(T*(.5+.4*g.y)+g.z*20.);p.x-=bal*p.y*.35;
 vec3 q=p;q.x=abs(q.x);float la=.19+.05*g.z;
 float d=capsule(q,vec3(.10+.05*g.y,.05,0),vec3(.095,.86,0),.075+.012*g.x);                 // jambes
 float robe=step(.72,g.z);if(robe>.5){float r=mix(.24,.15,sat(p.y/1.));d=min(d,max(length(p.xz*vec2(1.,1.25))-r,abs(p.y-.62)-.50)*.8);}
 // le buste, en manteau
 vec3 b=p-vec3(0,1.13,0);float e=la*mix(.86,1.06,sat((b.y+.33)/.62));float bu=(length(vec3(b.x/e,b.y/.36,b.z/.135))-1.)*.12;d=smin(d,bu,.09);
 if(g.y>.45){float r=mix(.24,.19,sat((p.y-.55)/.6));d=smin(d,max(length(p.xz*vec2(.95,1.35))-r,abs(p.y-.92)-.36)*.8,.06);}
 d=smin(d,capsule(q,vec3(.05,1.44,0),vec3(la,1.40,0),.062),.05);                              // épaules
 vec3 co=vec3(la+.055,1.12,.03),ma=vec3(la+.03,.86,.09);
 if(g.x>.86&&p.x>0.){co=vec3(la+.09,1.40,.16);ma=vec3(.10,1.66,.20);}                          // la main en visière
 else if(g.y<.16&&p.x<0.){co=vec3(la+.02,1.14,.14);ma=vec3(.02,1.18,.22);}
 d=smin(d,min(capsule(q,vec3(la,1.39,0),co,.050),capsule(q,co,ma,.042)),.03);
 vec3 t=p-vec3(0,1.66,-.015);t.yz=rot(-.25)*t.yz;d=smin(d,length(t*vec3(1.22,.86,1.))-.112,.02);  // la tête, levée
 d=min(d,capsule(p,vec3(0,1.44,0),vec3(0,1.58,-.01),.052));
 if(g.z<.42)d=smin(d,length((p-vec3(0,1.64-.05*g.y,-.05))*vec3(1.08,.80-.25*g.y,1.))-.108,.02);          // les cheveux
 return d;}
