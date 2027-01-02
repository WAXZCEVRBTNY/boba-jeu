// node outils/banc/mesures.js [essai…]   mesure Boba dans le jeu lancé et compare aux cibles ; sort en erreur s'il reste un RATE
//   --reference   enregistre les valeurs dans reference.json (colonne « avant »)
//   --detail      affiche aussi les lignes de détail
//   DEPOT=chemin  mesure une autre copie du jeu ; PAGES=3 nombre de pages en parallèle
const fs=require('fs'),path=require('path'),{serveur,page,joue,DEPOT}=require('./commun.js');
const min=x=>[x,1/0],max=x=>[-1/0,x],egal=x=>[x,x];
// essai : [fichier, argument, cibles]. {fois:1.18} : au plus 1,18 fois la valeur « avant », car le temps de calcul dépend de la machine.
// Une mesure sans cible est affichée pour information.
const ESSAIS={
 marche:['allure.js',{court:0},{'chutes':egal(0),'vitesse moyenne (m/s)':[.55,.7],'glissement moyen d’un pied posé (cm)':max(.4),'pire glissement (cm)':max(1),'à-coup du jarret (° par image)':max(12),'plus grande ouverture de la hanche (°)':max(65)}],
 course:['allure.js',{court:1},{'chutes':egal(0),'de 0 à 2,5 m/s (s)':max(.9),'vitesse de pointe (m/s)':[2.7,3.2],'glissement moyen d’un pied posé (cm)':max(.7),'pire glissement (cm)':max(3),'à-coup du jarret (° par image)':max(32),'plus grande ouverture de la hanche (°)':max(65),'ouverture de la hanche en accélérant ou en freinant (°)':max(85),'jeu de la distance bassin-poitrail (%)':min(8)}],
 omoplates:['omoplates.js',null,{'débattement à gauche (cm)':min(1),'débattement à droite (cm)':min(1),'corrélation gauche-droite':max(-.5)}],
 trajets:['trajets.js',{sp:1.15},{'vitesse médiane (m/s)':[.5,.65],'arrivées manquées':egal(0),'chutes':egal(0)}],
 camera:['camera.js',null,{'joueur : distance maximale (m)':max(1.5),'joueur : Boba à l’image (%)':min(98),'commande rendue':egal(1),'jeu : Boba à l’image (%)':min(70)}],
 lentA:['lent.js',{de:0,a:20},'lent'],
 lentB:['lent.js',{de:20,a:40},'lent'],
 etages:['etages.js',null,{'descendre un étage (s)':max(60),'remonter un étage (s)':max(60),'descendre, dénivelé (m)':[-3.1,-2.6],'remonter, dénivelé (m)':[2.6,3.1],'bords quittés sans le vouloir (sur 4)':egal(0)}],
 vieA:['vie.js',{s:100,graine:7},'vie'],
 vieB:['vie.js',{s:100,graine:21},'vie'],
 folie:['folie.js',{r:16},{'vitesse de pointe (m/s)':min(2.3),'chutes par minute':max(6)}],
 postures:['postures.js',{L:['loaf','tuck','chin','crouch','load','absorb']},Object.fromEntries(['loaf','tuck','chin','crouch','load','absorb'].map(p=>[p+' (%)',max(95)]))],
 assoit:['assoit.js',{L:[['stand','sit'],['sit','stand'],['walk','sit'],['stand','loaf'],['sit','loaf'],['loaf','stand'],['stand','curl']]},/arrière|avant/,max(2)],
 peau:['peau.js',{L:[['sit'],['stand','sit',70],['sit','stand',70],['stand','loaf',80],['sit','loaf',80],['loaf','stand',80],['stand','curl',80],['course',46,24]]},/de côté/,max(17)],
 repart:['repart.js',null,{'patte la plus loin de sa place (cm)':max(18.75),'patte avant la plus loin derrière sa place (cm)':max(17.5),'images avec une patte bloquée en l’air':egal(0),'pire glissement au départ, par image (cm)':max(1.5),'vitesse après 1 s, au pire (m/s)':min(.5)}],
 sautsA:['sauts.js',{L:['sofa','bed','chair','tvm','desk']},'sauts'],
 sautsB:['sauts.js',{L:['table','brun','chaise','counter','wc','vanity']},'sauts'],
 departA:['depart.js',{court:1},{'plus grand déplacement d’une patte en une image (cm)':max(6),'pas le plus court (images)':min(5),'glissement d’une patte posée, au pire (cm)':max(1.5)}],
 departB:['depart.js',{court:0},{'plus grand déplacement d’une patte en une image (cm)':max(6),'pas le plus court (images)':min(5),'glissement d’une patte posée, au pire (cm)':max(1.5)}],
 petits:['petits.js',{},{'petits trajets':min(147),'jamais arrivée':egal(0),'rotation en trop, au pire (tours)':max(.5),'écart à l’arrivée, au pire (cm)':max(14),'durée moyenne (s)':max(1.4)}],
 ripe:['ripe.js',{L:['wc','vanity'],r:4},{'dégringolades':min(12),'plus grand déplacement d’une patte en une image (cm)':max(5),'glissement d’une patte posée, par image (cm)':max(2)}],
 chute:['chute.js',null,{'chutes relevées (sur 10)':egal(10),'temps pour se relever, au pire (s)':max(6),'valeurs invalides':egal(0),'os déformé une fois debout (%)':max(3)}],
 libre:['libre.js',null,{'à l’arrêt, hauteur (cm)':[14,18],'au pas, hauteur (cm)':min(16),'au pas, portée (cm)':min(24),'en course, hauteur (cm)':min(30),'à l’arrêt, pesanteur':[38,40],'en course, pesanteur':[38,40],'bond sur la balle, pesanteur':[37,41],'bond sur la balle : profondeur due au saut d’avant (cm)':max(.5)}],
 plafonds:['plafonds.js',{n:10},{'sauts libres essayés':min(30),'tête dans un plateau, au pire (cm)':max(2)}],
 mur:['mur.js',null,{'vitesse animée contre un obstacle (cm/s)':max(5),'à l’arrêt contre l’obstacle, debout (%)':min(95),'écart animé-réel le long d’un mur (%)':max(15),'corps dans l’obstacle, au pire (cm)':max(3),'choc contre l’obstacle (m/s)':max(.4),'chutes contre un obstacle':egal(0),'sauts lancés vers un mur finis par une chute (sur 5)':egal(0),'sauts lancés vers un mur : plus forte perte de vitesse en une image (m/s)':max(1.2)}],
 gens:['gens.js',null,{'courses vers quelqu’un d’immobile':egal(8),'chutes contre quelqu’un d’immobile':egal(0)}],
 coups:['coups.js',null,{'plus lourd, moins vite':egal(1),'balle arrêtée touchée (%)':egal(100),'balle qui passe touchée (%)':[20,80]}],
 bloque:['bloque.js',null,{'trajets':min(60),'jamais finis':egal(0),'sur place, au pire (s)':max(.7),'arrêt le plus loin du but (cm)':max(20)}],
 percute:['percute.js',null,{'en marchant, balle 96 g (m/s)':min(.8),'en marchant, bouilloire 1,35 kg (m/s)':max(1.4),'en marchant, tabouret 2,2 kg (m/s)':max(.3),'en courant, bouilloire 1,35 kg, médiane (m/s)':max(2),'en courant, bouilloire 1,35 kg, au pire (m/s)':max(3.3),'en courant, casserole 3,2 kg, au pire (m/s)':max(.9),'en courant, cocotte 3,6 kg, au pire (m/s)':max(.9)}],
 activitesA:['activites.js',{de:0,a:47,s:20},'activites'],
 activitesB:['activites.js',{de:47,a:94,s:20},'activites'],
 activitesC:['activites.js',{de:94,a:141,s:20},'activites'],
 cout:['cout.js',null,{'image calme (ms)':{fois:1.18},'image en course (ms)':{fois:1.18}}]};
const ACTIVITES={'activités':egal(47),'erreurs':egal(0),'valeurs invalides':egal(0),'os déformé, au pire (%)':max(3)};
const LENT={'tronc dans un décor, au pire (cm)':max(10),'valeurs invalides':egal(0),'courses finies par une chute (sur 20)':max(3)},VIE={'vitesse, 9 fois sur 10 sous (m/s)':[.5,.9],'valeurs invalides':egal(0)},SAUTS={'meubles où elle ne monte pas':egal(0),'pire os déformé (%)':max(3),'corps dans le meuble, au pire (cm)':max(5),'à-coup d’une patte posée (cm)':max(3),'glissement d’une patte posée, par image (cm)':max(1.5),'bassin au plus bas, écart à la profondeur voulue (cm)':[-3,3],'poitrail au plus bas (cm)':min(5.5),'descentes : pattes avant au toucher, tendues à (%)':min(78),'descentes : images où un coude passe sous sa patte':max(4),'valeurs invalides':egal(0)};
const cibles=([,,c,l],nom)=>c=='sauts'?SAUTS[nom]:c=='vie'?VIE[nom]:c=='lent'?LENT[nom]:c=='activites'?ACTIVITES[nom]:c instanceof RegExp?(c.test(nom)?l:null):c&&c[nom];
const F=path.join(__dirname,'reference.json'),args=process.argv.slice(2),demande=args.filter(a=>a[0]!='-'),ref=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{};
(async()=>{const noms=demande.length?demande:Object.keys(ESSAIS),inconnus=noms.filter(n=>!ESSAIS[n]);if(inconnus.length)throw Error('essais inconnus : '+inconnus+' ; connus : '+Object.keys(ESSAIS));
 const s=await serveur(DEPOT),seuls=noms.filter(n=>n=='cout'),file=noms.filter(n=>n!='cout'),R={},err=[];
 const une=async(g,n)=>{const t=Date.now();try{R[n]=await joue(g.p,ESSAIS[n][0],ESSAIS[n][1])}catch(e){R[n]={};err.push(n+' : '+String(e).slice(0,500))}process.stderr.write(n+' '+((Date.now()-t)/1000).toFixed(0)+' s  ')};
 const pages=await Promise.all(Array.from({length:Math.max(1,Math.min(+(process.env.PAGES||3),file.length))},async()=>{const g=await page({port:s.port});for(let n;n=file.shift();)await une(g,n);return g}));
 // le coût se mesure en dernier, seul, dans une page déjà chaude
 if(seuls.length){await Promise.all(pages.slice(1).map(g=>g.b.close()));await une(pages[0],'cout')}
 err.push(...pages.flatMap(g=>g.erreurs.map(e=>'erreur de page : '+e)));await Promise.all(pages.map(g=>g.b.close().catch(()=>0)));s.ferme();process.stderr.write('\n');
 let rates=0;const L=[];for(const n of noms)for(const[k,v]of Object.entries(R[n]||{})){if(k[0]=='_')continue;let c=cibles(ESSAIS[n],k),j='';if(c?.fois)c=ref[n]?.[k]?max(+(c.fois*ref[n][k]).toFixed(2)):null;if(c){j=v>=c[0]&&v<=c[1]?'OK':'RATE';if(j!='OK')rates++}
  L.push([n+' : '+k,ref[n]?.[k]??'',v,!c?'':c[0]==c[1]?'= '+c[0]:c[0]==-1/0?'≤ '+c[1]:c[1]==1/0?'≥ '+c[0]:c[0]+' à '+c[1],j])}
 const w=[0,1,2,3].map(i=>Math.max(...L.map(l=>String(l[i]).length),['mesure','avant','valeur','cible'][i].length));
 for(const l of[['mesure','avant','valeur','cible',''],...L])console.log(l.map((c,i)=>i==1||i==2?String(c).padStart(w[i]):i==4?c:String(c).padEnd(w[i])).join(' | '));
 if(args.includes('--detail'))for(const n of noms)for(const[k,v]of Object.entries(R[n]||{}))if(k[0]=='_'&&v)console.log('\n'+n+' '+k+'\n'+v);
 if(args.includes('--reference')){for(const n of noms)ref[n]=Object.fromEntries(Object.entries(R[n]).filter(e=>e[0][0]!='_'));fs.writeFileSync(F,JSON.stringify(ref,null,1)+'\n')}
 for(const e of err)console.log('ERREUR',e);console.log(rates+err.length?rates+' RATE, '+err.length+' erreur(s)':'tout est dans les cibles');process.exit(rates+err.length?1:0)})().catch(e=>{console.log('ECHEC',e);process.exit(2)});
