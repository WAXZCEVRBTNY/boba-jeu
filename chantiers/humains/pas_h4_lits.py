# Humains : poses allongées crédibles (canapé et lit), et pieds qui passent par-dessus le bord en se couchant ou en se relevant.
# Usage : python pas_h4_lits.py DOSSIER
import sys
d=sys.argv[1]
NL='\r\n' if b'\r\n' in open(d+'/index.html','rb').read(200000) else '\n'
def f(p,L):
    s=open(d+'/'+p,encoding='utf-8',newline='').read()
    for a,b in L:
        b=b.replace('\n',NL)
        assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    open(d+'/'+p,'w',encoding='utf-8',newline='').write(s)
f('humain-corps.js',[
 # ro : roulis autour de la colonne (tourné sur le côté), ajouté à l'orientation du bassin
 ("const PD={p:[0,3.72,0],","const PD={ro:[0,0,0],p:[0,3.72,0],"),
 # allongé, la main passe tout près de l'épaule : le coude tourne autour du bras au lieu de basculer d'un coup (lis : temps de l'image, négatif une fois debout : le retard se referme alors en moins d'une seconde, puis plus rien n'est amorti)
 ("const ik=(k,A,B_,o,T,pole,sg)=>{","let LIS=0;const CO_={},coude=(n,p,d)=>{const s=CO_[n]||(CO_[n]={p:p.clone(),v:0,on:0}),q=s.p.clone().addScaledVector(d,-s.p.dot(d));if(q.lengthSq()<1e-4||LIS<=0&&!s.on){s.p.copy(p);s.v=0;return p}q.normalize();const t=Math.atan2(d.dot(q.clone().cross(p)),q.dot(p)),h=Math.abs(LIS)||.016,w=5/Math.max(.3,LIS>0?1:s.on);s.v+=(t*w*w-2*w*s.v)*h;s.on=LIS>0?1:Math.abs(t)>.04?Math.max(0,s.on-h):0;s.p.copy(q.applyAxisAngle(d,s.v*h));return s.p.clone()};\nconst ik=(k,A,B_,o,T,pole,sg)=>{"),
 ("p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),e=o.clone()","p=(A=='ua'?coude(k,pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),d):pole.clone().addScaledVector(d,-pole.dot(d)).normalize()),e=o.clone()"),
 ("function resout(c){const q=E3(...c.r),","function resout(c){LIS=c.lis||0;const q=E3(...c.r).multiply(E3(...(c.ro||[0,0,0]))),"),
])
f('humain-vie.js',[
 # chacun sa façon de s'allonger, et une autre endormi ; contre Boba on garde la pose qui lui fait sa niche
 ("...HP[JEU_.Hu.pn||'couche']}","...(S.hy!=null&&JEU_.Hu.et=='couche'?0:HP[(JEU_.Hu.pn||'couche')+JEU_.qI+(JEU_.Hu.dort?'d':'')])||HP[JEU_.Hu.pn||'couche']}"),
 # au lit, le téléphone est tenu au-dessus du visage : le bras sort par le haut de la couette au lieu de la traverser
 ("ch=HB('che'),P=ch.position.clone().add((sh?V(-.2,.15,1.3)","li=JEU_.Hu.et=='lit',ch=HB('che'),P=ch.position.clone().add((li?V(-.3,1.1,1.4):sh?V(-.2,.15,1.3)"),
 ("A.eR=[-1,-.5,sh?.5:-.3]","A.eR=li?[-.8,0,-.7]:[-1,-.5,sh?.5:-.3]"),
 # écarté par quelqu'un qu'il croise, le corps glisse le long du meuble au lieu d'entrer dedans
 ("  if(JEU_.Hu.v>.05&&JEU_.Hu.et=='debout'){const o=aut();","  {const H=JEU_.Hu,di=H.dir??H.yaw,dx=Math.sin(di)*H.v*dt,dz=Math.cos(di)*H.v*dt,m_=.22,pris=(x,z)=>solids.some(o=>!o.hum&&x>o.x0-m_&&x<o.x1+m_&&z>o.z0-m_&&z<o.z1+m_&&(o.y0??0)<2.5&&(o.y1??9)>.9);const o_=aut(),pres=o_&&o_!==H&&o_.et=='debout'&&Math.hypot(o_.x-H.x,o_.z-H.z)<4.5,ici=pres&&H.et=='debout'&&!H.y&&H.x>-26&&pris(H.x,H.z);H.rft=(H.rft||0)-dt;if(!ici)H.laisse=0;if(ici&&!H.laisse&&!pris(H.x-dx,H.z-dz)){const x0=H.x-dx,z0=H.z-dz;H.bute=.6;if(!pris(H.x,z0))H.z=z0;else{H.x=x0;if(pris(x0,H.z))H.z=z0}/* arrêté net : il refait son chemin d'où il est ; au troisième arrêt de suite, il passe quand même */if(Math.hypot(H.x-x0,H.z-z0)<.5*H.v*dt){H.blq=(H.blq||0)+dt;if(H.blq>.2&&H.rft<0){H.blq=0;H.rft=.5;if((H.nref=(H.nref||0)+1)>2)H.laisse=1;else H.refait=1}}}else{H.bute=(H.bute||0)-dt;H.blq=Math.max(0,(H.blq||0)-dt*.5);if(H.bute<-4)H.nref=0}}\n  if(JEU_.Hu.v>.05&&JEU_.Hu.et=='debout'){const o=aut();"),
 # la main voit le mur un peu avant d'y être
 ("localToWorld(V(c[0],c[1],c[2])),x0=h.x,z0=h.z;","localToWorld(V(c[0],c[1],c[2])),av=JEU_.Hu.v>.3?JEU_.Hu.v*.12:0,x0=h.x+=av*Math.sin(JEU_.Hu.yaw+(JEU_.Hu.dd||0)),z0=h.z+=av*Math.cos(JEU_.Hu.yaw+(JEU_.Hu.dd||0));"),
 ("JEU_.HUM.resout(JEU_.hc);","JEU_.hc.lis=clP(JEU_.Hu.pn||'couche')=='C'||JEU_.Hu.tz&&JEU_.Hu.tz.k.includes('C')?Math.min(dt,.034):-Math.min(dt,.034);JEU_.HUM.resout(JEU_.hc);"),
 ("w=b?13:8;for(let j=0","w=b?10:8;for(let j=0"),
 # la main libre de celui qui tient la canne évite aussi les murs
 ("if(deb&&!JEU_.Hu.kh&&!JEU_.Hu.tz&&A['h'+k]","if(deb&&(!JEU_.Hu.kh||k=='L'&&POM.st.qui===JEU_.qI)&&!JEU_.Hu.tz&&A['h'+k]"),
 ("if(JEU_.Hu.dort){A.h=[14,10,0];","if(JEU_.Hu.dort){A.h=A.hd||[14,10,0];"),
])
f('index.html',[
 # il vient de buter contre un meuble en s'écartant : il reprend son chemin, qui passe
 ("let w=null,i=1,at=0,la=null;return dt=>{","let w=null,i=1,at=0,la=null;return dt=>{if(Hu.refait){Hu.refait=0;const n=w&&hpath(x,z);if(n&&n.length>1){w=n;i=1}}"),
 ("a+=(l>0?-1:1)*k*.95*f;","a+=Hu.bute>0?0:(l>0?-1:1)*k*.95*f;"),
 ("const SOUPLE={p:","const SOUPLE={ro:[1.1,1],p:"),
 # canapé : les coudes reposent sur l'assise au lieu de flotter dans le dossier et devant le bord
 ("hL:[.5,SY+1.02,-1.25],hR:[-.72,SY+.42,-.25],dL:[-.75,.1,.6],dR:[.2,-.1,1],pL:[0,-1,0],pR:[0,-1,.1],eL:[.9,.35,.3],eR:[-1,.1,.2],",
  "hL:[.56,SY+.62,.12],hR:[-.2,SY+1.02,-.8],dL:[-.2,-.12,1],dR:[.75,.02,.65],pL:[-.35,-1,0],pR:[.1,-1,0],eL:[.15,-1,.1],eR:[-.7,-.75,.1],"),
 ("HP.coucheG={...HP.couche,fR:[-.4,SY+.3,1.75],kR:[-.12,1,0],aR:[-32,-10,0]};",
  """HP.coucheG={...HP.couche,fR:[-.4,SY+.34,1.62],kR:[-.12,1,0],aR:[-5,-10,0]};
// lui : un bras replié sous la tête ; elle : tournée vers la pièce, les genoux pliés l'un sur l'autre
Object.assign(HP,{coucheG0:{...HP.coucheG,hR:[-.42,SY+1.02,-2.72],dR:[1,.05,-.25],pR:[0,1,.1],eR:[-.7,-.1,-.6]},couche1:{...HP.couche,fL:[.05,SY+.36,3.08],fR:[-.02,SY+.2,3.1],kL:[.3,1,0],kR:[-.35,1,0]}});
HP.coucheG0d=HP.coucheG0;HP.coucheG1=HP.coucheG1d={...HP.couche,ro:[0,-52,0],p:[.62,SY+.5,0],r:[-82,0,0],s:[6,0,-1],c:[6,0,-2],n:[6,0,-6],h:[4,0,-12],hd:[8,0,-13],
 hR:[-.3,SY+.95,-2.4],dR:[.35,0,-1],pR:[.5,-.8,0],eR:[-.7,-.5,.6],hL:[-.3,SY+.3,-1.0],dL:[-.8,-.15,.55],pL:[-.1,-1,0],eL:[-.2,.35,1],fR:[.5,SY+.2,2.55],fL:[.4,SY+.42,2.35],kR:[-1,.1,.2],kL:[-1,.35,.2],aR:[-20,-70,0],aL:[-20,-70,0]};"""),
 # lit : endormis, chacun sa position ; ils en changent au cours de la nuit
 ("HP.bord={...HP.assis,p:[0,BY+.4,","""{const cote={...HP.lit,ro:[0,50,0],p:[-.12,BY+.12,0],r:[-84,0,0],s:[10,0,4],c:[9,0,6],n:[6,0,10],h:[4,0,8],hd:[8,0,10],hL:[1.0,BY+.05,-.75],dL:[.5,-.05,.85],pL:[-.2,-1,0],eL:[.4,-1,.1],hR:[.72,BY+.22,-.95],dR:[.8,-.15,.55],pR:[.1,-1,0],eR:[-.1,-.3,1],fL:[.02,BY-.05,2.75],fR:[.16,BY+.12,2.6],kL:[1,.1,.2],kR:[1,.15,.2],aL:[-10,60,0],aR:[-10,60,0]};
 HP.lit0d={...HP.lit,hd:[10,-14,0],hR:[-.15,BY+.45,-.68],dR:[.8,0,.6],pR:[.1,-1,0],eR:[-.6,-.8,0],hL:[.72,BY+.02,.22],eL:[.3,-1,0],kL:[1,.4,0],kR:[.7,.7,0],fL:[.34,BY-.3,3.1]};
 HP.lit1d=cote;HP.litG0d={...cote,p:[-.2,BY+.12,0],hd:[12,0,8],fL:[-.02,BY-.05,2.9],fR:[.3,BY+.12,2.5]};
 HP.litG1d={...HP.lit,hd:[8,24,3],hL:[.15,BY+.42,-.6],dL:[-.8,0,.6],pL:[-.1,-1,0],eL:[.6,-.8,0],kL:[1,.3,0],kR:[.8,.5,0],fR:[-.34,BY-.3,3.05]};
 for(const k of['lit','litG'])HP[k]={...HP[k],eL:[.8,-.7,0],eR:[-.8,-.7,0]}}
HP.bord={...HP.assis,p:[0,BY+.4,"""),
 # la couette monte sur l'épaule de qui dort sur le côté, et Boba marche à cette hauteur
 ("const LITB=[[3.7,.3,.36],[1.9,.26,.42],[.2,.32,.36],[-1.55,.2,.36]];","const LITB=[[3.7,.3,.36,.72],[1.9,.26,.42,.46],[.2,.32,.36,.3],[-1.55,.2,.36,0]];"),
 ("ya=(A[1]+(B[1]-A[1])*h)*o-.3*(1-o)","ya=(A[1]+(B[1]-A[1])*h+(Hu.lr||0)*(A[3]+(B[3]-A[3])*h))*o-.3*(1-o)"),
 ("LITB.forEach(([x,y,r],k)=>q[i*4+k].set(x,Y-.16+y*o-","h.lr=Math.min(1,Math.abs(p.hc.ro?.[1]||0)/50);LITB.forEach(([x,y,r,e],k)=>q[i*4+k].set(x,Y-.16+(y+e*h.lr)*o-"),
 # se redresser : les mains quittent l'oreiller avec le buste, elles ne traînent pas dans le dossier
 ("sub(p0),mj(u,.2,1)).lerp(","sub(p0),k=='CS'?mj(u,0,.5):mj(u,.2,1)).lerp("),
 # les jambes se lèvent avant de passer sur l'assise, et ne redescendent qu'une fois dehors
 ("const v=k=='CS'?mj(u,0,.72):mj(u,.08,.9),f=z['f'+q].clone().lerp(V(...A['f'+q]).applyQuaternion(qY(y1)).add(o1),v);f.y+=.4*Math.sin(Math.PI*v);",
  "const v=k=='CS'?mj(u,0,.72):mj(u,.14,.92),b=V(...A['f'+q]).applyQuaternion(qY(y1)).add(o1),f=z['f'+q].clone().lerp(b,v),w=k=='CS'?mj(u,.28,.8):mj(u,.03,.5);f.y=lerp(z['f'+q].y,b.y,w)+.3*Math.sin(Math.PI*w);for(const g of['a'+q,'k'+q]){const c0=z[g]||(z[g]=hc[g].slice()),c1=A[g];if(c1)A[g]=c0.map((x,i)=>lerp(x,c1[i],v))}"),
])
print('ok',d)
