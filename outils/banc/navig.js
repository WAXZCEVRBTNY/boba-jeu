// node navig.js : laisse une page du jeu ouverte pour ess.js et photo.js (PORT=9333, AVANT="window.MOTEUR='cannon'")
const{serveur,page}=require('./commun.js');
(async()=>{const s=await serveur(),t0=Date.now(),{p}=await page({port:s.port,cdp:+(process.env.PORT||9333),avant:process.env.AVANT,dit:console.log});
 console.log('PRET en',((Date.now()-t0)/1000).toFixed(1),'s',await p.evaluate(()=>JSON.stringify({moteur:T.W.moteur,corps:T.W.bodies.length,objets:T.dyn.length,solides:T.solids.length,activites:Object.keys(T.B).length})));
 await new Promise(()=>{})})().catch(e=>{console.log('ECHEC',e);process.exit(1)});
