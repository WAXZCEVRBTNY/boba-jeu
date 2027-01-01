# Humains, les mains : buts qui ne sautent plus, élan gardé d'un geste à l'autre, balle ramassée puis lancée d'un seul mouvement. Usage : python pas_h2_mains.py DOSSIER
import sys
d=sys.argv[1]
NL='\r\n' if b'\r\n' in open(d+'/index.html','rb').read(200000) else '\n'
def f(p,L):
    s=open(d+'/'+p,encoding='utf-8',newline='').read()
    for a,b in L:
        a=a.replace('\n',NL);b=b.replace('\n',NL)
        assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    open(d+'/'+p,'w',encoding='utf-8',newline='').write(s)
f('humain-vie.js',[
 # quand le but d'une main change d'un coup (prendre, remuer, se laver), la main y va en cloche
 ("{const z=transi(A);if(z)bouge(A,z,dt);",
  "/* le but d'une main change d'un coup (prendre, remuer, se laver) : elle part doucement, accélère, ralentit, au lieu d'être tirée d'un coup */{const H=JEU_.Hu,B=H.bu||(H.bu={}),neuf=clP(H.pn||'couche')!=(H.clp??clP(H.pn||'couche'));for(const k of['L','R']){const a=A['h'+k],b=B[k],cl=u=>1-u*u*u*(10+u*(6*u-15));if(!b||H.porte||neuf){B[k]={g:a.slice(),d:[0,0,0],o:[0,0,0],t:1,T:1};continue}if(Math.hypot(...a.map((x,i)=>x-b.g[i]-b.d[i]))>.14+60*dt*dt){const w=cl(Math.min(1,b.t/b.T));b.o=a.map((x,i)=>b.o[i]*w+b.g[i]-x);b.T=JEU_.clamp(.3+.2*Math.hypot(...b.o),.35,.85);b.t=0;b.d=[0,0,0]}else b.d=a.map((x,i)=>x-b.g[i]);b.g=a.slice();if(b.t<b.T){b.t+=dt;const w=cl(Math.min(1,b.t/b.T));for(let i=0;i<3;i++)a[i]+=b.o[i]*w}}}\n {const z=transi(A);if(z)bouge(A,z,dt);"),
 # une transition garde l'élan de ce qui bougeait déjà, et l'écart se résorbe sans démarrer d'un coup
 ("f=Math.exp(-dt*11);if(!r_[3]){r_[3]=1;","f=Math.exp(-dt*16),v0=v||[0,0,0],c0=[c[0],c[1],c[2]];if(!r_[3]||tz_&&r_[10]!==JEU_.Hu.tz){r_[3]=1;r_[10]=JEU_.Hu.tz;for(let i=0;i<3;i++)r_[7+i]=v0[i];"),
 ("{r_[i]*=f;c[i]=a[i]+r_[i];if(v)v[i]=0}","{const e=(r_[7+i]+16*r_[i])*dt;r_[i]=(r_[i]+e)*f;r_[7+i]=(r_[7+i]-16*e)*f;c[i]=a[i]+r_[i];if(v)v[i]=dt>0?(c[i]-c0[i])/dt:0}"),
 # fin de transition : la partie qui suit un but en marche ne prend pas d'un coup son retard de ressort
 ("if(hr[k]){hr[k][3]=0;hr[k][4]=null}const v=hv[k]","const r_=hr[k],gv=[0,0,0];if(r_){if(r_[3]){r_[11]=1;for(let i=0;i<3;i++)r_[12+i]=r_[4+i]??a[i]}if(r_[11]>.02){r_[11]*=Math.exp(-dt*5);const sa=Math.hypot(a[0]-r_[12],a[1]-r_[13],a[2]-r_[14])>4*dt;for(let i=0;i<3;i++){gv[i]=sa?0:(a[i]-r_[12+i])/dt*r_[11];r_[12+i]=a[i]}}r_[3]=0;r_[4]=null}const v=hv[k]"),
 ("u+=((a[i]-x)*w*w-2*z*w*u)*h;","u+=((a[i]-x)*w*w-2*z*w*(u-gv[i]))*h;"),
 # pendant un changement de posture, la main que Boba repousse garde cet écart puis le perd doucement : elle ne revient plus d'un coup quand Boba s'en va
 ("JEU_.hc['h'+k]=[l.x,l.y,l.z];","{const r_=hr['h'+k],c=JEU_.hc['h'+k];if(r_&&r_[3]&&!po_){r_[0]+=l.x-c[0];r_[1]+=l.y-c[1];r_[2]+=l.z-c[2];r_[7]=r_[8]=r_[9]=0}}JEU_.hc['h'+k]=[l.x,l.y,l.z];"),
 # la balle : la main va jusqu'à elle, puis la balle finit de se caler dans la paume
 ("if(JEU_.Hu.tient){A.hR=[-.75,4.3,.75];",
  "if(JEU_.Hu.doing=='jouer'&&JEU_.Hu.pn=='accroupi'&&!JEU_.Hu.tient&&S.hold!=dBall){const b=dBall.b.position,g=prise('R'),q=hloc(V(b.x,b.y,b.z).sub(g.c.clone().addScaledVector(g.n,.165).addScaledVector(g.d,.07)).add(g.o));if(Math.hypot(b.x-JEU_.Hu.x,b.z-JEU_.Hu.z)<2.4)A.hR=[q.x,q.y,q.z]}if(!JEU_.Hu.tient)JEU_.Hu.tb=null;\n if(JEU_.Hu.tient){A.hR=[-.75,4.3,.75];"),
 ("dBall.b.position.set(p.x,p.y,p.z);","{const b=dBall.b.position,o=JEU_.Hu.tb||(JEU_.Hu.tb=V(b.x,b.y,b.z).sub(p));p.add(o.multiplyScalar(Math.exp(-dt*12)))}dBall.b.position.set(p.x,p.y,p.z);"),
 # le lancer : armer, fouetter, accompagner ; trois gestes en cloche qui se recouvrent
 ("A.hR=[-.7,JEU_.lerp(4.6,5.9,JEU_.Hu.lance/.5),JEU_.lerp(1.7,-.6,JEU_.Hu.lance/.5)];JEU_.Hu.kh=14}",
  "const s=1.35-JEU_.Hu.lance,m=(a,b)=>{const u=JEU_.clamp((s-a)/(b-a),0,1);return u*u*u*(10+u*(6*u-15))},w1=m(0,.55),w2=m(.42,.88),w3=m(.76,1.3),mel=(a,b,c,e)=>a.map((x,i)=>x+(b[i]-x)*w1+(c[i]-b[i])*w2+(e[i]-c[i])*w3);A.hR=mel([-.75,4.3,.75],[-1.05,5.35,-.35],[-.5,5.0,1.95],[-.25,3.6,1.3]);A.dR=mel([.1,.3,1],[.1,1,-.15],[.1,.25,1],[.1,-.6,.8]);A.pR=mel([0,1,.2],[0,.35,1],[0,-.6,.9],[0,-.9,-.3]);A.eR=mel([-.5,0,-1],[-1,-.1,-.5],[-1,-.3,-.2],[-.6,0,-1]);A.cu=.4*(1-w2);const ar=w1-w2,av=w2-w3;A.r[1]+=-6*ar+4*av;A.s[1]+=-10*ar+8*av;A.c[1]+=-14*ar+11*av;A.n[1]+=10*ar-8*av;A.h[1]+=18*ar-13*av;A.s[0]+=-4*ar+7*av;A.c[0]+=-4*ar+6*av;A.hL=[A.hL[0]-.2*ar,A.hL[1]+.75*ar,A.hL[2]+.9*ar-.25*av];JEU_.Hu.kh=14}"),
])
f('humain-activites.js',[
 ("htourne(Math.atan2(b.x-JEU_.Hu.x,b.z-JEU_.Hu.z)),hpose('accroupi',.9),","htourne(Math.atan2(b.x-JEU_.Hu.x,b.z-JEU_.Hu.z)),hpose('accroupi',1.45),"),
 # il finit de se redresser avant de se tourner : la tête ne se remet plus droite d'un coup
 ("dBall.b.collisionFilterMask=0}}),hpose('debout',.8),","dBall.b.collisionFilterMask=0}}),hpose('debout',1.45),"),
 ("JEU_.Hu.lance=.5}),hpose('debout',.35)","JEU_.Hu.lance=1.35}),hpose('debout',.7,8)"),
])
f('index.html',[
 # s'asseoir : la main qui cherche l'assise y descend avec le corps, elle ne le devance plus
 ("(ass?mj(u,.34,.66)*(1-mj(u,.74,1))","(ass?mj(u,.34,.74)*(1-mj(u,.79,1))"),
 # la canne : la main approche de sa limite en ralentissant, et on finit de se relever avant de partir
 ("h.x=clamp(h.x,-1.35,.35);","h.x=clamp(h.x>.05?.35-.3*Math.exp((.05-h.x)/.3):h.x,-1.35,.35);"),
 ("PJ.dit=1.5}),hpose('debout',.5)","PJ.dit=1.5}),hpose('debout',1.45)"),
])
print('ok',d)
