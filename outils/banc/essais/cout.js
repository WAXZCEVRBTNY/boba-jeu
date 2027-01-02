// Coût d'une image, chat calme puis en course : 25e centile de paquets de 20 images, page chaude.
()=>{const S=T.S,M=window.M,paquets=(n,f)=>{const l=[];for(let k=0;k<n;k++){const a=performance.now();for(let i=0;i<20;i++)T.tick(1/60);l.push((performance.now()-a)/20);f&&f()}return M.ar(M.cent(l,.25),2)};
 const remet=M.degage(-8.1,-5.9,-8.4,8.2),fond=()=>{if(S.z>3)S.z=-7.5};M.neuf();T.plan=[M.tient('stand')];paquets(15);const o={'image calme (ms)':paquets(30)};
 M.neuf(-7,-7.9,0);M.cap(0);M.touches('av','run');paquets(8,fond);o['image en course (ms)']=paquets(20,fond);remet();M.fin();return o}
