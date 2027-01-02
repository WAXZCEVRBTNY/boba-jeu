// node photo.js NOM SCENE.js '{"n":80}' : met en scène dans la page ouverte par navig.js, puis écrit img/NOM.jpg
const{raccorde,joue}=require('./commun.js'),fs=require('fs'),path=require('path');
(async()=>{const p=await raccorde(process.env.PORT||9333),r=await joue(p,process.argv[3],process.argv[4]?JSON.parse(process.argv[4]):null);console.log(typeof r=='string'?r.slice(0,300):JSON.stringify(r).slice(0,600));
 const url=await p.evaluate(()=>{for(let i=0;i<5;i++)T.render();return T.ren.domElement.toDataURL('image/jpeg',.9)}),d=path.join(process.env.IMG||path.join(__dirname,'img'));
 fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,process.argv[2]+'.jpg'),Buffer.from(url.split(',')[1],'base64'));process.exit(0)})().catch(e=>{console.log('ECHEC',String(e&&e.stack||e).slice(0,900));process.exit(1)});
