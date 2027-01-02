// Saut commandé par le joueur à l'arrêt, au pas et en course ; bond sur la balle : hauteur, portée, pesanteur apparente.
()=>{const S=T.S,M=window.M,o={};M.graine(2);const remet=M.degage(-8.1,-5.9,-8.4,8.2);const suit=(nom,f)=>{M.neuf(-7,-7.5,0);M.cap(0);f();let z0=S.z,z1,top=0,n=0;const Y=[];M.va(140,()=>{z1=S.z;if(S.air){top=Math.max(top,S.y);Y.push(S.y);n++}else if(n)return true;else z0=S.z});/* dérivée seconde de la hauteur, valeur médiane */const g=Y.slice(2).map((y,i)=>(2*Y[i+1]-y-Y[i])*3600).sort((p,q)=>p-q);o[nom+', hauteur (cm)']=M.ar(top*25);o[nom+', portée (cm)']=M.ar((z1-z0)*25,0);o[nom+', pesanteur']=M.ar(g[g.length>>1],0)};
 suit('à l’arrêt',()=>{M.touches();T.C.q='saut'});
 suit('au pas',()=>{M.touches('av');M.va(70);T.C.q='saut'});
 suit('en course',()=>{M.touches('av','run');M.va(45);T.C.q='saut'});
 const d=T.dyn[0],g=d.b.position.clone(),bond=()=>{d.b.position.set(-7,.17,-5.1);d.b.velocity.setZero();d.b.wakeUp();T.plan=[T.pounce(d)]};suit('bond sur la balle',bond);
 // elle se reçoit selon ce bond-là, pas selon le saut d'avant (S.rb : profondeur de la dernière réception)
 const bas=rb=>{M.neuf(-7,-7.5,0);M.cap(0);S.rb=rb;bond();let m=9,vu=0;M.va(160,()=>{if(S.pose=='absorb'&&!S.air){vu=1;m=Math.min(m,M.p('hips').y-S.y)}else if(vu)return true});return vu?m*25:NaN},p=bas(.46),q=bas(.72);o['_bond']='bassin au plus bas '+M.ar(p)+' et '+M.ar(q)+' cm';o['bond sur la balle : profondeur due au saut d’avant (cm)']=M.ar(Math.abs(p-q),1);d.b.position.copy(g);d.b.wakeUp();remet();M.fin();return o}
