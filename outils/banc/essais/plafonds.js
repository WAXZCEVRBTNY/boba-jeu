// Sauts libres lancés par le joueur en passant sous la table ou le bureau : la tête n'entre pas dans le plateau.
// Les sauts qui visent un meuble sont mesurés par « sauts ». a.n : sauts libres par plateau
a=>{const S=T.S,M=window.M,D=[],N=a?.n||10,rend=M.seule();M.graine(4);let pire=0,ou='',sauts=0,haut=0;
 const plafond=T.solids.filter(s=>s.b&&s.b.collisionResponse!==false&&s.y0>1.1&&s.y0<9),P=plafond.filter(s=>s.y0>1.5&&s.y0<4&&s.x1-s.x0>1.2&&s.z1-s.z0>1.2&&s.x0>-20&&s.x1<1&&s.z0>-20&&s.z1<9);
 const dans=(p,r)=>{let m=0;for(const s of plafond){const x=Math.max(s.x0,Math.min(s.x1,p.x)),y=Math.max(s.y0,Math.min(s.y1,p.y)),z=Math.max(s.z0,Math.min(s.z1,p.z)),q=Math.hypot(p.x-x,p.y-y,p.z-z);m=Math.max(m,q>0?r-q:r+Math.min(p.y-s.y0,s.y1-p.y))}return m};
 for(const s of P){const cx=(s.x0+s.x1)/2,cz=(s.z0+s.z1)/2;let fait=0,vise=0;
  for(let k=0;k<480&&fait<N;k++){const q=k*2.39996,d=1.1+(k*.618%1)*3.2,x=cx+Math.sin(q)*d,z=cz+Math.cos(q)*d;if(!T.floorOK(x,z))continue;M.neuf(x,z,q+Math.PI);M.cap(q+Math.PI);const court=k%2;M.touches('av',...(court?['run']:[]));M.va(court?6+k%5*3:10+k%5*9);T.C.q='saut';let vol=0,m=0,h=0;
   M.va(70,()=>{if(S.air)vol=1;if(vol)m=Math.max(m,dans(M.p('head'),.17));h=Math.max(h,S.y);return vol&&!S.air});if(!vol)continue;if(S.on||h>1.95){vise++;continue}fait++;sauts++;haut=Math.max(haut,h);if(m>pire){pire=m;ou='plateau à '+(s.y0*25).toFixed(0)+' cm vers '+cx.toFixed(1)+','+cz.toFixed(1)+(court?' en course':' au pas')+', départ '+x.toFixed(1)+','+z.toFixed(1)}}
  D.push('plateau à '+(s.y0*25).toFixed(0)+' cm, '+cx.toFixed(1)+','+cz.toFixed(1)+' : '+fait+' sauts libres, '+vise+' sur un meuble')}
 rend();M.fin();return{'sauts libres essayés':sauts,'tête dans un plateau, au pire (cm)':M.ar(pire*25),'plus haut saut libre (cm)':M.ar(haut*25),_detail:D.join('\n')+'\npire : '+ou}}
