// Commun aux outils du banc : serveur d'une copie du jeu, page en mode essai (#test), essais exécutés dans la page.
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const NM=path.join(__dirname,'node_modules'),TYPES={'.js':'text/javascript','.html':'text/html; charset=utf-8','.json':'application/json','.wasm':'application/wasm'};
exports.DEPOT=path.resolve(process.env.DEPOT||path.join(__dirname,'..','..'));
// les bibliothèques demandées à jsdelivr viennent d'ici, aux versions de package.json
const biblio=u=>{const m=u.match(/^\/npm\/([^@]+)@[^/]+\/(.*)$/);return m&&path.join(NM,m[1],m[2])};
exports.serveur=(depot=exports.DEPOT,port=0)=>new Promise((ok,ko)=>{
  const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u=='/')u='/index.html';const f=path.join(depot,path.normalize(u));
    fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});r.end(d)})});
  s.on('error',ko);s.listen(port,'127.0.0.1',()=>ok({port:s.address().port,ferme:()=>s.close()}))});
// ouvre le jeu ; cdp : port où d'autres outils peuvent s'y raccorder ; avant : code joué avant la page (ex. window.MOTEUR='cannon')
exports.page=async({port,cdp,avant,dit=()=>0})=>{
  const b=await chromium.launch({args:[...(cdp?['--remote-debugging-port='+cdp]:[]),'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=6000','--autoplay-policy=no-user-gesture-required']});
  const p=await(await b.newContext({viewport:{width:960,height:600},deviceScaleFactor:1})).newPage(),erreurs=[];
  p.on('console',m=>{const t=m.text();if(!/GL Driver|GPU stall/.test(t))dit('['+m.type()+'] '+t.slice(0,400))});
  p.on('pageerror',e=>{erreurs.push(String(e).slice(0,600));dit('[ERREUR] '+String(e&&e.stack||e).slice(0,900))});
  await p.route('https://cdn.jsdelivr.net/**',r=>{const f=biblio(new URL(r.request().url()).pathname);
    if(!f||!fs.existsSync(f)){dit('[absent] '+r.request().url());return r.fulfill({status:404,body:''})}
    return r.fulfill({status:200,contentType:TYPES[path.extname(f)]||'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)})});
  if(avant)await p.addInitScript(avant);
  await p.goto('http://127.0.0.1:'+port+'/index.html#test',{waitUntil:'commit',timeout:120000});
  await p.waitForFunction(()=>window.T&&window.T.S,null,{timeout:400000});
  await exports.joue(p,'lib.js');
  return{b,p,erreurs}};
// exécute dans la page la fonction contenue dans essais/NOM (ou un chemin) avec l'argument a
exports.joue=(p,nom,a=null)=>{const f=[path.join(__dirname,'essais',nom),path.resolve(nom)].find(fs.existsSync);if(!f)throw Error('essai introuvable : '+nom);
  return p.evaluate(([s,a])=>(0,eval)('('+s+')')(a),[fs.readFileSync(f,'utf8'),a])};
exports.raccorde=async cdp=>(await chromium.connectOverCDP('http://127.0.0.1:'+cdp)).contexts()[0].pages()[0];
