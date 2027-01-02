// Le même coup de patte fort sur des objets de plus en plus lourds ; puis une balle qui passe devant elle.
()=>{const S=T.S,M=window.M,o={};M.graine(6);M.neuf(-7,-5,0);const L=[[43,'boulette 38 g'],[0,'balle 96 g'],[17,'boîte 500 g'],[13,'bouilloire 1,35 kg'],[46,'tabouret 2,2 kg']].map(([i,nom])=>({d:T.dyn[i],nom,i}));
 const arret=b=>{b.velocity.setZero();b.angularVelocity.setZero()},pose=({d,m},x,y,z)=>{d.gone=0;d.b.collisionFilterMask=m;d.b.position.set(x,y,z);d.b.quaternion.set(0,0,0,1);arret(d.b);d.b.wakeUp()},loin=({d},k)=>{d.gone=1;d.b.collisionFilterMask=0;d.b.position.set(-40-k*3,-30,-60);arret(d.b);d.b.sleep()};
 // place nette : les cinq objets attendent au loin, et rien d'autre ne traîne autour d'elle
 for(const q of L){q.p=q.d.b.position.clone();q.q=q.d.b.quaternion.clone();q.m=q.d.b.collisionFilterMask;q.g=q.d.gone}L.forEach(loin);const remet=M.degage(-8.6,-5,-7,-2),vs=[];
 for(const[k0,q]of L.entries()){const{d,nom,i}=q,s=d.b.shapes[0],r=s.halfExtents?s.halfExtents.y:s.height?s.height/2:s.radius,l=[];
  for(let k=0;k<5;k++){M.neuf(-7,-5,0);pose(q,-6.9,i==46?1.35:r+.02,-3.95);d.b.updateAABB();d.b.position.z+=-4.12-d.b.aabb.lowerBound.z;/* sa face avant à 22 cm du milieu de Boba, hors de portée de sa tête */T.plan=[M.tient('stand')];M.va(40);T.plan=[T.swat(d,6)];let v=0;M.va(60,()=>{v=Math.max(v,Math.hypot(d.b.velocity.x,d.b.velocity.z)/4)});l.push(v)}loin(q,k0);const v=M.cent(l,.5);o[nom+' (m/s)']=M.ar(v,2);vs.push(v)}
 o['plus lourd, moins vite']=vs.every((v,i)=>!i||v<vs[i-1]-.02)?1:0;
 // balle à l'arrêt, puis balle qui traverse à 2 m/s au moment du coup : vitesse changée d'au moins 15 % ou déviée = touchée
 const q=L[1],d=q.d,N=10;let fixe=0,pass=0;for(let k=0;k<N;k++){M.neuf(-7,-5,0);pose(q,-6.9+.1*Math.sin(k),.19,-3.95);T.plan=[M.tient('stand')];M.va(20);T.plan=[T.swat(d,6)];let v=0;M.va(50,()=>{v=Math.max(v,Math.hypot(d.b.velocity.x,d.b.velocity.z))});if(v>1.2)fixe++}
 for(let k=0;k<20;k++){M.neuf(-7,-5,0);pose(q,-5+.16*k,.19,-3.95);d.b.velocity.set(-8,0,0);d.b.angularVelocity.set(0,0,8/.17);T.plan=[T.swat(d,6)];let dv=0;M.va(45,()=>{if(d.b.position.x>-8.2)dv=Math.max(dv,Math.abs(d.b.velocity.z))});if(dv>1.2)pass++}
 M.fin();remet();for(const{d,p,q,m,g}of L){d.gone=g;d.b.collisionFilterMask=m;d.b.position.copy(p);d.b.quaternion.copy(q);arret(d.b);d.b.wakeUp()}
 o['balle arrêtée touchée (%)']=fixe/N*100;o['balle qui passe touchée (%)']=pass/20*100;return o}
