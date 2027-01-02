// node ess.js ESSAI.js '{"a":1}' : exécute un essai dans la page ouverte par navig.js
const{raccorde,joue}=require('./commun.js');
(async()=>{const p=await raccorde(process.env.PORT||9333),t0=Date.now(),r=await joue(p,process.argv[2],process.argv[3]?JSON.parse(process.argv[3]):null);
 console.log(typeof r=='string'?r:JSON.stringify(r,null,1));console.error('('+((Date.now()-t0)/1000).toFixed(1)+' s)');process.exit(0)})().catch(e=>{console.log('ECHEC',String(e&&e.stack||e).slice(0,1500));process.exit(1)});
