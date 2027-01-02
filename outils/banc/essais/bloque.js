// Trajets dont le but est tout près d'un mur ou d'un meuble : la tête le touche avant que le corps n'arrive. Temps passé à marcher ou courir sur place.
a=>{const S=T.S,M=window.M,L=[],R=[];M.graine(3);const remet=M.degage(-8.5,5.9,-5.1,5);
 // murs ouest et est, de face et de biais ; d : distance du but au mur
 for(const[nom,x,z,yaw,bx,bz]of a?.L||[['ouest',-5.2,-4,-1.57,-8.6,0],['ouest en biais',-5.6,-4.7,-1.57,-8.6,.8],['ouest en biais',-5.4,-2.9,-2,-8.6,-1],['est',3,0,1.57,6,0],['est en biais',2.8,-.8,1.57,6,.8]])for(const d of[.42,.55,.7])for(const sp of[.62,1.15,2.9,4.6]){
  M.neuf(x,z,yaw);const tx=bx+Math.sign(x-bx)*d,tz=z+bz;let t=0,sur=0,pire=0,ax=S.x,az=S.z,at=0,ay=S.yaw,fini=0;T.plan=[T.go(tx,tz,sp),()=>{fini=1;return true}];
  M.va(900,()=>{if(fini)return true;t+=1/60;if(Math.hypot(S.x-ax,S.z-az)>.1||Math.abs(S.yaw-ay)>.25||!(S.want>.2)){ax=S.x;az=S.z;ay=S.yaw;at=0}else{at+=1/60;if(at>.3)sur+=1/60;pire=Math.max(pire,at)}});
  const e=Math.hypot(S.x-tx,S.z-tz)*25;R.push([pire,e,fini]);L.push(`${nom} ${d} à ${sp} : ${t.toFixed(1)} s, sur place ${pire.toFixed(2)} s, arrêt à ${e.toFixed(0)} cm${fini?'':' PAS FINI'}`)}
 remet();M.fin();return{'trajets':R.length,'jamais finis':R.filter(r=>!r[2]).length,'sur place, au pire (s)':M.ar(Math.max(...R.map(r=>r[0])),2),'sur place plus de 0,5 s':R.filter(r=>r[0]>.5).length,'arrêt le plus loin du but (cm)':M.ar(Math.max(...R.map(r=>r[1])),0),_detail:L.join('\n')}}
