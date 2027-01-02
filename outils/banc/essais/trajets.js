// Les mêmes trajets à travers l'appartement, à une vitesse demandée : vitesse en mouvement, arrivées, chutes, contacts avec le décor.
a=>{const S=T.S,M=window.M,v=[],D=[];M.graine(a.graine||9);M.neuf(-7,-4,0);let chutes=0,rates=0,dec=0,n=0,pire=0,ou='',rag=0,t0=0;
 const P=[[-4.1,5.3],[-11.1,6],[-14.6,6.3],[-.4,6.6],[-7.4,-5.9],[-3.6,-18.6],[-7,-4]];
 for(const[x,z]of P){T.plan=[T.go(x,z,a.sp,a.ps)];let px=S.x,pz=S.z,i0=0,L=0;const k=M.va(25*60,i=>{const u=Math.hypot(S.x-px,S.z-pz)*15;px=S.x;pz=S.z;L+=u/60;if(!T.RAG.on&&!S.air&&u>.04&&u<6)v.push(u);if(T.RAG.on&&!rag)chutes++;rag=T.RAG.on?1:0;const[m,w]=M.corps();n++;if(m>.2)dec++;if(m>pire){pire=m;ou=w+' '+S.pose}return!T.plan.length});
  const d=Math.hypot(S.x-x,S.z-z)*25;if(d>(a.sp>2?60:12))rates++;D.push('vers '+x+','+z+' : '+M.ar(k/60)+' s, '+M.ar(L)+' m, arrêtée à '+M.ar(d,0)+' cm')}
 M.fin();return{'vitesse médiane (m/s)':M.ar(M.cent(v,.5),2),'vitesse de pointe (m/s)':M.ar(M.cent(v,.995),2),'arrivées manquées':rates,'chutes':chutes,'temps à plus de 5 cm dans un décor (%)':M.ar(dec/n*100),_detail:D.join('\n')+'\npire '+M.ar(pire*25)+' cm '+ou}}
