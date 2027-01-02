// La caméra du joueur suit-elle une course puis un demi-tour ? Celle du jeu garde-t-elle Boba à l'image pendant une course folle ?
()=>{const S=T.S,M=window.M,cam=T.cam,o={};M.graine(8);const voit=()=>{let ok=1;for(const n of['hips','head']){const p=M.p(n).project(cam);if(!(p.z<1&&Math.abs(p.x)<.97&&Math.abs(p.y)<.97))ok=0}return ok},dist=()=>cam.position.distanceTo(M.p('chest'))/4;
 const remet=M.degage(-8.1,-5.9,-8.4,8.2);M.neuf(-7,-7.9,0);M.touches();M.va(90);let n=0,ok=0,d=0,s=0;const suit=k=>M.va(k,()=>{n++;ok+=voit();d=Math.max(d,dist())});
 // la caméra est derrière elle : « avancer » la fait filer droit devant
 T.C.h.set('a','av');T.C.h.set('r','run');suit(80);T.C.h.clear();T.C.h.set('a','ar');T.C.h.set('r','run');suit(70);remet();o['joueur : distance maximale (m)']=M.ar(d,2);o['joueur : Boba à l’image (%)']=M.ar(ok/n*100,0);
 n=ok=0;for(const g of[8,9,10,11]){M.graine(g);M.neuf(-7,-4,0);T.C.h.clear();for(let i=0;i<1200&&T.ctl();i++)T.tick(1/60);if(g==8)o['commande rendue']=T.ctl()?0:1;T.start('folie');M.va(12*60,()=>{n++;ok+=voit()})}o['jeu : Boba à l’image (%)']=M.ar(ok/n*100,0);M.fin();return o}
