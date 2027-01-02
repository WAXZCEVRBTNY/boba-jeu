// Vie libre : vitesse de ses déplacements au sol, et part du temps où une partie du corps est dans un décor.
a=>{const S=T.S,M=window.M,v=[];M.graine(a.graine);M.neuf(-7,-4,0);let px=S.x,pz=S.z,n=0,d=0,pire=0,ou='',faux=0;
 M.va(a.s*60,()=>{const u=Math.hypot(S.x-px,S.z-pz)*15;px=S.x;pz=S.z;if(!S.air&&!S.on&&!T.RAG.on&&u>.04&&u<6)v.push(u);if(!isFinite(S.x+S.y+S.z+S.yaw+M.p('head').y))faux++;const[m,w]=M.corps();n++;if(m>.2)d++;if(m>pire){pire=m;ou=w+' '+S.pose+' '+(S.on||'sol')}});M.fin();
 return{'vitesse médiane au sol (m/s)':M.ar(M.cent(v,.5),2),'vitesse, 9 fois sur 10 sous (m/s)':M.ar(M.cent(v,.9),2),'temps en mouvement au sol (s)':M.ar(v.length/60),'temps à plus de 5 cm dans un décor (%)':M.ar(d/n*100),'valeurs invalides':faux,'_pire':M.ar(pire*25)+' cm '+ou}}
