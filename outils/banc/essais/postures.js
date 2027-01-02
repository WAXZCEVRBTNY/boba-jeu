// Distance bassin-poitrail dans chaque posture tenue, en % de sa valeur debout.
a=>{const S=T.S,M=window.M,o={},rend=M.seule();for(const p of a.L){M.neuf();T.plan=[M.tient(p,7)];M.va(110);o[p+' (%)']=M.ar(M.corde()*100,0);if(a.detail){const q=n=>M.ar(M.p(n).y*25);o['_'+p]='bassin '+q('hips')+' échine '+q('spine')+' poitrail '+q('chest')+' tête '+q('head')+' cm'}}rend();M.fin();return o}
