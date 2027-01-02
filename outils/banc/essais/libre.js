// Saut commandé par le joueur à l'arrêt, au pas et en course ; bond sur la balle : hauteur, portée, pesanteur apparente.
()=>{const S=T.S,M=window.M,o={};M.graine(2);const remet=M.degage(-8.1,-5.9,-8.4,8.2);const suit=(nom,f)=>{M.neuf(-7,-7.5,0);M.cap(0);f();let z0,z1,top=0,n=0;M.va(140,()=>{if(S.air){z0??=S.z;z1=S.z;top=Math.max(top,S.y);n++}else if(n)return true});const t=(n+.5)/60;o[nom+', hauteur (cm)']=M.ar(top*25);o[nom+', portée (cm)']=M.ar((z1-z0)*25,0);o[nom+', pesanteur']=M.ar(8*top/(t*t),0)};
 suit('à l’arrêt',()=>{M.touches();T.C.q='saut'});
 suit('au pas',()=>{M.touches('av');M.va(70);T.C.q='saut'});
 suit('en course',()=>{M.touches('av','run');M.va(45);T.C.q='saut'});
 const d=T.dyn[0],g=d.b.position.clone();suit('bond sur la balle',()=>{d.b.position.set(-7,.17,-5.1);d.b.velocity.setZero();d.b.wakeUp();T.plan=[T.pounce(d)]});d.b.position.copy(g);d.b.wakeUp();remet();M.fin();return o}
