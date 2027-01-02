// Dix pertes d'équilibre en pleine course : elle tombe, se remet debout, et son corps en ressort entier.
a=>{const S=T.S,M=window.M,D=[];M.graine(5);const remet=M.degage(-8.1,-5.9,-8.4,8.2);let nb=0,invalides=0,temps=0,os=0,dec=0;
 const L=[[0,-1],[1,0],[-1,0],[.7,-.7],[-.7,-.7],[0,-1],[1,0],[-1,0],[.7,-.7],[-.7,-.7]];
 L.forEach(([nx,nz],i)=>{M.neuf(-7,-7.5,0);M.cap(0);M.touches('av','run');M.va(70+i*3);const v=S.v;T.cogne(nx,nz,v);M.touches();let debout=0,t=0,pire=[0,''],saut=0,P={};
  M.va(9*60,()=>{t++;const o=T.RAG.on;if(![S.x,S.y,S.z,S.yaw,S.v].every(Number.isFinite)||!Number.isFinite(M.p('head').y+M.p('hips').y)){invalides++;return true}
   if(!o&&!debout){debout=t;nb++}
   if(debout){const e=M.os();if(e[0]>pire[0])pire=e;for(const k of M.pattes){const b=M.bout(k),q=P[k];if(q&&t<debout+20)saut=Math.max(saut,b.distanceTo(q));P[k]=b}return t>debout+60}});
  if(!debout)temps=99;else temps=Math.max(temps,debout/60);os=Math.max(os,pire[0]);dec=Math.max(dec,saut);D.push('chute '+(i+1)+' à '+M.ar(v/4)+' m/s, contre ['+nx+','+nz+'] : debout en '+(debout?M.ar(debout/60):'jamais')+' s, os '+M.ar(pire[0]*100,0)+' % '+pire[1]+', patte déplacée en une image '+M.ar(saut*25)+' cm')});
 remet();M.fin();return{'chutes relevées (sur 10)':nb,'temps pour se relever, au pire (s)':M.ar(temps),'valeurs invalides':invalides,'os déformé une fois debout (%)':M.ar(os*100),_detail:D.join('\n')}}
