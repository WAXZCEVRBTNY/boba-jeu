// Course folle : vitesse réelle au sol.
a=>{const S=T.S,M=window.M,v=[];M.graine(3);for(let r=0;r<(a.r||2);r++){M.neuf(-7,-4,0);T.start('folie');let px=S.x,pz=S.z;M.va(20*60,i=>{const u=Math.hypot(S.x-px,S.z-pz)*15;px=S.x;pz=S.z;if(!S.air&&!S.on&&!T.RAG.on&&S.pose=='run'&&u<9)v.push(u);return i>30&&T.doing!='folie'})}M.fin();
 return{'vitesse de pointe (m/s)':M.ar(M.cent(v,.995),2),'vitesse médiane (m/s)':M.ar(M.cent(v,.5),2),'temps de course (s)':M.ar(v.length/60)}}
