// Le joueur marche, puis court, tout droit sur la plus longue ligne libre (4 m) : vitesse, glissement des pieds posés, jeu du dos.
a=>{const S=T.S,M=window.M;M.graine(1);const remet=M.degage(-8.1,-5.9,-8.4,8.2);M.neuf(-7,-7.9,0);M.cap(0);M.touches('av',...(a.court?['run']:[]));
 const F={fL:[],fR:[],hL:[],hR:[]},corde=[],v=[];let px=S.x,pz=S.z;
 let chute=0,t25=9;M.va(a.court?300:330,i=>{if(T.RAG.on)chute=1;if(S.z>6.4||chute)return true;const u=Math.hypot(S.x-px,S.z-pz)*60;px=S.x;pz=S.z;if(u>10&&t25==9&&i>2)t25=i/60;if(i<(a.court?20:60))return;v.push(u/4);corde.push(M.corde());
  for(const f in F){const b=M.p((f[0]=='f'?'fp':'hp')+f[1]);F[f].push([b.x,b.z,T.FT[f].sw])}});
 // un appui : suite d'images pied posé ; ses deux premières et sa dernière ne comptent pas
 const gl=[],per=[],du=[];for(const f in F){const L=F[f];let d=-1,p=-1,c=0;for(let i=0;i<L.length;i++){const pose=L[i][2]==0;if(pose)c++;if(pose&&d<0){d=i;if(p>=0)per.push((i-p)/60);p=i}if(!pose&&d>=0){if(i-d>=5){let m=0;for(let j=d+2;j<i-1;j++)m=Math.max(m,Math.hypot(L[j][0]-L[d+2][0],L[j][1]-L[d+2][1])*25);gl.push(m)}d=-1}}du.push(c/L.length)}
 const plein=v.map((u,i)=>[u,corde[i]]).filter(q=>q[0]>.85*Math.max(...v)).map(q=>q[1]);remet();M.fin();
 return{'chutes':chute,...(a.court?{'de 0 à 2,5 m/s (s)':M.ar(t25,2)}:{}),'vitesse moyenne (m/s)':M.ar(M.moy(v),2),'vitesse de pointe (m/s)':M.ar(Math.max(...v),2),'glissement moyen d’un pied posé (cm)':M.ar(M.moy(gl)),'pire glissement (cm)':M.ar(Math.max(0,...gl)),'période (s)':M.ar(M.moy(per),2),'part du temps à l’appui':M.ar(M.moy(du),2),'jeu de la distance bassin-poitrail (%)':M.ar((Math.max(...plein)-Math.min(...plein))*100)}}
