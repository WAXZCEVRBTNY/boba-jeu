// S'asseoir, se coucher, se relever : chemin du bout de chaque patte pendant qu'il touche le sol (à moins de 5 mm de sa hauteur de pose).
a=>{const S=T.S,M=window.M,o={};for(const[de,vers]of a.L){const un=f=>{M.graine(5);M.neuf();let c=de;T.plan=[dt=>{if(c=='walk'){S.want=.62;S.tr=0;S.pose='walk';S.k=5;return false}return M.tient(c,a.k||5)(dt)}];M.va(100);c=vers;const r=f();return r};
  const y0={},y1={};un(()=>{for(const p of M.pattes)y0[p]=de=='walk'?0:M.bout(p).y; /* en marche, la patte peut être en l'air à cet instant */M.va(130);for(const p of M.pattes)y1[p]=M.bout(p).y});
  const g={},q={},net={};un(()=>{for(const p of M.pattes){g[p]=0;q[p]=M.bout(p).clone();net[p]=M.bout(p).clone()}M.va(130,()=>{for(const p of M.pattes){const b=M.bout(p).clone();if(b.y<Math.max(y0[p],y1[p])+.02&&S.v<.1)g[p]+=Math.hypot(b.x-q[p].x,b.z-q[p].z);q[p]=b}})});
  const mm=l=>M.ar(Math.max(...l.map(p=>g[p]))*25);o[de+' → '+vers+', arrière (cm)']=mm(['hpL','hpR']);o[de+' → '+vers+', avant (cm)']=mm(['fpL','fpR']);o['_'+de+' → '+vers]=M.pattes.map(p=>p+' trajet '+M.ar(Math.hypot(q[p].x-net[p].x,q[p].z-net[p].z)*25,0)).join(', ')+' ; racine '+M.ar(Math.hypot(S.x+7,S.z+4)*25)}
 M.fin();return o}
