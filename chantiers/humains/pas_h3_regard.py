# Humains : le regard part avant la main (cible du geste, siège, prochain virage, coup d'œil à qui l'on croise). Usage : python pas_h3_regard.py DOSSIER
import sys
d=sys.argv[1]
NL='\r\n' if b'\r\n' in open(d+'/index.html','rb').read(200000) else '\n'
def f(p,L):
    s=open(d+'/'+p,encoding='utf-8',newline='').read()
    for a,b in L:
        a=a.replace('\n',NL);b=b.replace('\n',NL)
        assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    open(d+'/'+p,'w',encoding='utf-8',newline='').write(s)
f('index.html',[
 # ce que la personne est venue faire : [nom, point du monde à regarder] ; null = rien de particulier
 ("let hcv={};\n","""let hcv={};
// ce qu'elle est venue faire : [nom de la cible, point à regarder], pour que les yeux y soient avant la main ; humain-vie.js décide quand
const regG=()=>{const h=Hu,k=h.doing,ob=(n,d)=>d?[n,V(d.b.position.x,Math.max(.3,d.b.position.y),d.b.position.z)]:null,pres=L=>L.sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];
 if(h.ep)return h.ep.vise?['ep'+h.ep.m,h.ep.vise.clone()]:null;if(h.et!='debout')return null;
 if(k=='gamelle')return ob('bol',bowl1);if(k=='verre')return ob('verre',dGob);if(k=='jouer')return h.tient||h.lance>0?null:ob('balle',dBall);if(k=='ramasse')return ob('eclat',shards[0]);
 if(k=='litiere')return['bac',V(LB.x+.4,.6,LB.z)];if(k=='plaid')return PLD.qui?null:['plaid',V(PLD.c.x,.3,PLD.c.z)];if(k=='calin'||k=='porter')return h.porte?null:['boba',headW()];
 if(k=='ranger'){if(h.linge)return['corbeille',V(VIE.PN.x,1.6,VIE.PN.z)];const q=pres(VIE.aRanger());return q?['linge',V(q.x,.2,q.z)]:null}
 if(k=='redresse'){if(OBJ.porte(qI))return null;const g=OBJ.tombes()[0],L=g?OBJ.reste(g):[],q=pres(L.map(d=>({x:d.b.position.x,z:d.b.position.z,d})));return q?ob(g+L.length,q.d):null}
 if(k=='repas')return['plaque',V(-13.7,4.1,2.15)];if(k=='cafe')return['plan',V(-14.4,4.1,4.1)];if(k=='vaisselle')return['evier',V(-15.5,4.1,3.1)];if(k=='lavabo')return['lavabo',V(VX,4.1,-2.05)];
 {const m=/^(ouvrir|fermer)([SKB])$/.exec(k);if(m){const F=FEN[m[2].toLowerCase()];return['fenetre',V(F.mid,4.5,F.z)]}}
 if((k=='assis'||k=='couche')&&h.vise!=null)return['siege',V(h.vise,SY+.4,2.3)];if(k=='bureau')return['siege',V(2.62,SY+.4,7)];if(k=='lecture')return['siege',V(AC.x,SY+.4,AC.z)];
 return null};
"""),
 ("creeVieHumain({A0,","creeVieHumain({get regG(){return regG},A0,"),
 # le chemin : le point vers lequel on va tourner
 ("const g=w[Math.min(i,w.length-1)],dx=","{const n=w[i+1];Hu.vg=n&&Math.hypot(w[i][0]-Hu.x,w[i][1]-Hu.z)<2?n:w[i]}const g=w[Math.min(i,w.length-1)],dx="),
 ("Hu.elan-=dt;const q=w[1]||w[0];","Hu.elan-=dt;const q=w[1]||w[0];Hu.vg=q;"),
])
f('humain-vie.js',[
 (" // approche amortie de chaque paramètre\n",""" // le regard mène : les yeux, puis la tête, vont à ce que la main va prendre, au siège, au prochain virage, à qui l'on croise ; la tête revient en dernier
 {const H=JEU_.Hu,G=H.rg||(H.rg={w:0,p:V(),f:'',gl:0,gt:2,gb:0,o:0}),vg=H.vg,an=q=>Math.abs(ad(Math.atan2(q.x-H.x,q.z-H.z)-H.yaw)),di=q=>Math.hypot(q.x-H.x,q.z-H.z);let c=null,fo=1;H.vg=null;
  const act=H.bras||H.cuit;G.gb=act?G.gb+dt:0;G.gt-=dt;
  if(!H.dort&&!H.phone&&!H.livre&&!H.porte&&!H.regA&&POM.st.qui!==JEU_.qI&&(deb||H.ep)){const r=JEU_.regG();
   if(r){const k=H.doing+r[0]+(H.last&&H.last[H.doing]|0),l=di(r[1]);if(l>3.6)G.f='';if(H.tz&&H.tz.k=='AD'||G.a&&!act)G.f=k;if(G.f!=k&&l<(H.doing=='repas'||H.doing=='cafe'||H.doing=='vaisselle'||H.doing=='lavabo'?2.2:3.2)&&an(r[1])<1.9){c=r[1];if(G.gb>1.6)fo=.8+.2*Math.sin(t*.5)}}
   if(!c&&deb&&H.v>.3){const o=aut(),lui=o&&o!==H&&o.et!='dehors'&&!o.dort&&Math.abs((o.y||0)-(H.y||0))<1&&rm(o.x,o.z)==rm(H.x,H.z);
    if(G.gt<0){const b=rm()==rm(H.x,H.z)&&dc<3.2&&an(S)<1.3;if(lui&&di(o)<4.5&&an(o)<1.3)G.o=1;else if(b)G.o=2;else G.o=0;if(G.o){G.gl=1.2;G.gt=8}}
    if(G.gl>0){G.gl-=dt;if(G.o==1&&lui&&an(o)<1.7)c=JEU_.hwA();else if(G.o==2&&an(S)<1.7)c=hd.clone()}
    if(!c&&vg){const q=V(vg[0],0,vg[1]),a=an(q);q.y=hw('hea',0,.35,.2).y-.17*di(q);/* devant soi, pas à ses pieds */if(di(q)>.7&&a>.2&&a<2.2){c=q;fo=.85}}}}
  else G.gl=0;
  G.a=act;if(c)G.p.copy(c);G.w+=((c?fo:0)-G.w)*(1-Math.exp(-dt*(c?9:3.2)));
  if(G.w>.01){const w=G.w,l=G.p.clone().sub(hw('hea',0,.35,.2)),e=hdir(l).normalize(),q=e.clone().applyQuaternion(HB('che').quaternion.clone().invert()),f=e.applyQuaternion(HB('hea').quaternion.clone().invert()),L_=JEU_.lerp,cl=JEU_.clamp;
   // le cou porte les trois quarts de l'écart (60° de côté, 35° de haut en bas au plus), les yeux ce qui manque encore : ils arrivent donc les premiers
   // regard relâché pendant que le corps continue de tourner : l'angle reste du même côté au lieu de basculer derrière la nuque
   let b=Math.atan2(q.x,q.z)/D;if(!c&&G.l!=null)b=G.l+ad((b-G.l)*D)/D;G.l=b;const la=cl(b,-60,60)*.78,ta=cl(-Math.asin(cl(q.y,-1,1))/D,-35,35)*.78;A.h=[L_(A.h[0],ta*.68,w),L_(A.h[1],la*.7,w),A.h[2]];A.n=[L_(A.n[0],ta*.32,w),L_(A.n[1],la*.3,w),A.n[2]];
   A.yx=L_(A.yx||0,cl(Math.atan2(f.x,f.z)/D,-22,22),w);A.yy=L_(A.yy||0,cl(Math.asin(cl(f.y,-1,1))/D,-23,14),w)}}
 // approche amortie de chaque paramètre
"""),
 (":/^[yn]|^h$/.test(k)?1-Math.exp(-dt*4.5)",":k[0]=='y'&&JEU_.Hu.rg.w>.05?1-Math.exp(-dt*20):/^[yn]|^h$/.test(k)?1-Math.exp(-dt*4.5)"),
])
print('ok',d)
