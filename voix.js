/* ============================================================================
   LA VOIX DE BOBA
   Son TIMBRE vient de ses vrais miaulements (vidéo IMG_6397) : la hauteur et la force des six premiers harmoniques
   toutes les 20 ms (tables PI). Sa voix est aiguë et claire : 700 à 1 200 Hz, l'énergie entre 2 et 3 kHz, gueule ouverte.
   Son JEU varie selon l'humeur (voix-jeux.js) : salut, question, exigence, plainte, cri fort, surprise, petit cri doux,
   réveil, grognement, caquètement… Chaque humeur a plusieurs prises (hauteur, force, ouverture, souffle au fil du cri), rejouées avec son timbre.
   Le mot affiché donne l'humeur (voir humeur()). Sans voix-jeux.js, ses quatre cris d'origine servent comme avant.
   VOIX() rend { crie(c,out,t,mot,p,d), bouche(humeur,u), genre(mot) }
   ============================================================================ */
window.VOIX=function(){
const PI={"a":[[960,59,5,9,1,0,0],[984,69,7,14,2,0,0],[1008,92,8,18,2,0,0],[1020,96,10,23,2,0,0],[1020,78,10,24,2,0,0],[1016,50,9,23,2,0,0],[1024,36,8,21,2,0,0],[1028,45,9,19,2,0,0],[1032,45,9,17,2,0,0],[1036,52,10,14,2,0,0],[1044,59,11,15,2,0,1],[1024,61,13,17,3,1,1],[992,63,14,19,5,2,1],[964,52,14,18,5,2,1],[952,42,12,17,5,2,1],[960,40,9,13,4,2,1],[960,37,8,12,3,1,1],[980,34,6,9,3,1,1]],"b":[[740,18,9,2,1,0,0],[748,26,16,5,3,1,0],[760,29,20,8,4,1,0],[792,28,21,14,4,1,0],[832,21,19,18,4,1,1],[896,13,18,20,2,0,0],[956,15,24,32,3,1,1],[1000,22,36,42,4,1,1],[1020,27,66,59,6,1,2],[1036,29,74,65,6,1,2],[1036,30,84,72,5,1,2],[1028,31,70,66,3,1,2],[1016,27,56,64,3,1,2],[1008,25,54,60,2,1,2],[1020,24,45,56,2,1,2],[1028,24,42,51,2,1,2],[1040,24,39,38,2,1,2],[1048,23,43,30,2,1,3],[1088,28,67,20,2,2,4],[1124,46,81,15,2,2,4],[1168,62,93,6,4,3,4],[1200,68,97,4,3,3,3],[1220,59,76,3,4,3,2],[1212,34,65,2,3,3,2],[1232,18,42,2,2,2,1],[1247,8,33,2,2,2,1]],"c":[[687,49,16,12,1,1,1],[700,55,20,16,2,1,1],[748,49,25,21,2,1,1],[800,44,34,28,2,1,0],[852,23,45,34,2,1,0],[884,24,51,43,3,2,0],[912,25,55,50,4,2,1],[936,34,50,61,4,3,1],[960,51,56,85,3,6,1],[980,69,58,92,3,7,0],[988,71,60,91,3,10,0],[1000,66,53,70,3,9,0],[1012,63,42,47,3,9,1],[1016,70,43,37,3,7,1],[1032,92,41,32,3,7,1],[1024,99,40,27,3,6,1],[1032,94,48,21,2,5,1],[1036,73,40,12,2,4,0],[1064,54,42,7,2,3,1],[1090,34,36,4,2,2,1],[1090,27,32,3,2,1,1],[1090,22,31,3,1,0,1],[1090,19,27,3,1,0,1]],"d":[[900,35,37,4,3,1,1],[900,50,38,6,3,1,1],[892,63,45,8,3,1,1],[888,78,53,10,3,1,1],[892,99,46,10,3,1,1],[892,98,39,8,3,1,1],[888,85,22,5,2,2,1],[900,75,14,4,2,2,1],[916,58,9,3,2,1,0],[920,50,7,2,2,1,0],[920,40,4,2,2,1,0],[920,31,3,2,2,1,0],[920,26,3,2,2,1,0]]};
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(x,a,b)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const J=window.VOIX_JEUX||{};
// L'humeur se lit dans le mot : « Mrrp » salue, « ? » interroge, « ! » exige, « … » se plaint, les MAJUSCULES hurlent.
const humeur=w=>{const m=(w||'').trim(),q=/\?/.test(m),ex=/!/.test(m),pts=/…|\.\.\./.test(m);
 if(/ek/i.test(m))return'ek';if(/^f+\b/i.test(m))return'feule';
 if(/^m?r+p|^mrr?p|prr/i.test(m))return q?'trilleq':'trille';
 if(/^m?r{3,}\W*$/i.test(m))return'grogne';
 if(/[A-ZÀ-Ý]{3}/.test(m))return'fort';
 if(q&&ex)return'surprise';
 if(/^mia\b/i.test(m))return'miaq';
 if(q)return'question';
 if(pts)return/aa|rrr/i.test(m)?'long':/^mrr/i.test(m)?'dort':'triste';
 if(ex)return'exige';
 if(/aaa/i.test(m))return'long';
 if(/\.$/.test(m))return'normal';
 const r=Math.random();return r<.5?'normal':r<.8?'doux':'petit'};
const genre=humeur;
// réglages par humeur : force, plage de durée (× la durée demandée), roulement du « rr », décalage de hauteur
const HU={trille:{g:.62,d:[1,.2,.45],r:1,k:.84},trilleq:{g:.62,d:[1,.2,.45],r:1,k:.88},miaq:{g:.8,d:[1,.25,.5]},normal:{g:1,d:[.95,.38,.85]},question:{g:.95,d:[.95,.38,.85]},exige:{g:1.12,d:[.95,.38,.85]},
 fort:{g:1.35,d:[1,.45,1]},triste:{g:.82,d:[1.2,.55,1.3]},long:{g:1,d:[1.25,.7,1.35]},surprise:{g:1.05,d:[.9,.3,.65]},doux:{g:.7,d:[.95,.35,.8]},petit:{g:.6,d:[.8,.22,.5]},dort:{g:.75,d:[1.2,.55,1.3],k:.94},
 grogne:{g:1.05,d:[1.2,.45,1.1],r:1,rr:1,rd:.55},ek:{g:.8,nat:1}};
// grogne : grave, gueule fermée, roulé d'un bout à l'autre. ek : le caquètement, une rafale de petits cris secs jouée à sa vitesse naturelle.
const VIEUX={trille:'trille',trilleq:'trille',grogne:'trille',long:'long',triste:'long',dort:'long',question:'c',miaq:'c',surprise:'c'};
const lit=(q,u)=>{const x=cl(u)*(q.length-1),i=Math.min(q.length-2,x|0),f=x-i;return q[i].map((v,k)=>v+(q[i+1][k]-v)*f)};
// SON TIMBRE : ce que sa gueule laisse passer à chaque fréquence, ouverte (le « a ») et fermée (le « m », le « ou », le trille),
// relevé sur ses propres trames. Les jeux par humeur n'apportent que la hauteur, la force et l'ouverture : la couleur reste la sienne.
const NB=16,F0=500,F1=9500,cas=f=>Math.log(f/F0)/Math.log(F1/F0)*(NB-1);
const gueule=choix=>{const s=new Float64Array(NB),n=new Float64Array(NB);
 for(const k in PI)PI[k].forEach((h,i)=>{if(!choix(k,i/(PI[k].length-1)))return;const m=Math.max(h[1],h[2],h[3],h[4],h[5],h[6]);
  for(let j=1;j<7;j++){const b=Math.round(cas(j*h[0]));if(b>=0&&b<NB){s[b]+=Math.log(h[j]/m+.002);n[b]++}}});
 const e=new Float64Array(NB);let av=-1;for(let b=0;b<NB;b++)if(n[b]){e[b]=s[b]/n[b];if(av<0)for(let a=0;a<b;a++)e[a]=e[b]-.25*(b-a);else for(let a=av+1;a<b;a++)e[a]=e[av]+(e[b]-e[av])*(a-av)/(b-av);av=b}
 for(let b=av+1;b<NB;b++)e[b]=e[av]-.7*(b-av);return e};
const OUV=gueule((k,u)=>k!='d'&&u>.3&&u<.78),FER=gueule((k,u)=>k=='d'||u<.16||u>.9);
const passe=(E,f)=>{const x=cl(cas(f),0,NB-1),i=Math.min(NB-2,x|0);return Math.exp(E[i]+(E[i+1]-E[i])*(x-i))};
// un cri joué selon une humeur : la hauteur, la force et l'ouverture viennent du jeu, les harmoniques de son timbre
function tamponJeu(c,jeu,o,p,d){const sr=c.sampleRate,n=Math.ceil((d+.02)*sr),b=c.createBuffer(1,n,sr),x=b.getChannelData(0),pas=64,NH=11,ph=new Float64Array(NH),kf=Math.pow(p,.45)*rnd(.97,1.03)*(o.k||1),cour=rnd(-.03,.04),ouv=rnd(-.08,.08);
 let ji=0,sh=0,b1=0,b2=0;
 const fr=o.frac||1,lis=i=>{const U=i/sr/d,u=U*fr,q=lit(jeu.q,u),e=q[1]*ss(U,0,.04)*(1-ss(U,.93,1));ji+=(rnd(-1,1)*.011-ji)*.12;sh+=(rnd(-1,1)*.16-sh)*.2;
  const r=o.r?Math.sin(i/sr*2*Math.PI*27)*(o.rr?1:1-ss(u,.45,.8)*.7):0,f=jeu.b*q[0]*kf*(1+ji+cour*(u-.5)+.035*r),a=e*(1+sh)*(1-(o.rd||.38)*(.5+.5*r)*(r?1:0)),w=cl((.3+.9*q[2])*(o.r?.5:1)+ouv);
  const H=new Float64Array(NH);let s2=0;for(let k=1;k<NH;k++){if(k*f>sr*.45)break;H[k]=passe(FER,k*f)*(1-w)+passe(OUV,k*f)*w;s2+=H[k]*H[k]}
  const g=a*(.75+.5*w)/Math.sqrt(s2+1e-9);for(let k=1;k<NH;k++)H[k]*=g;return[f,H,e*(.014+.07*q[3]+.04*(1-ss(u,0,.1)))]};
 let L0=lis(0),L1;for(let i=0;i<n;i+=pas){L1=lis(Math.min(n,i+pas));const m=Math.min(pas,n-i);for(let j=0;j<m;j++){const q=j/pas,f=L0[0]+(L1[0]-L0[0])*q;let s=0;for(let k=1;k<NH;k++){ph[k]+=6.283185307*k*f/sr;const a=L0[1][k]+(L1[1][k]-L0[1][k])*q;if(a>1e-5)s+=a*Math.sin(ph[k]+k*1.7)}
   const w=Math.random()*2-1,th=6.2832*2400/sr,rr=.93,y=w+2*rr*Math.cos(th)*b1-rr*rr*b2;b2=b1;b1=y;x[i+j]=s*.9+y*.16*(L0[2]+(L1[2]-L0[2])*q)}L0=L1}
 for(let i=0;i<n;i++)x[i]=Math.tanh(x[i]*1.25)*.8;return b}
// le feulement, quand l'enregistrement manque : un souffle dur, sans voix
function tamponFeule(c,d){const sr=c.sampleRate,n=Math.ceil(d*sr),b=c.createBuffer(1,n,sr),x=b.getChannelData(0);let b1=0,b2=0;
 for(let i=0;i<n;i++){const u=i/n,th=6.2832*(4200-1500*u)/sr,rr=.8,y=(Math.random()*2-1)+2*rr*Math.cos(th)*b1-rr*rr*b2;b2=b1;b1=y;x[i]=y*.22*ss(u,0,.06)*(1-ss(u,.35,1))}return b}
// ---- ses cris d'origine (les quatre relevés de la vidéo), gardés tels quels : repli, et une part des miaulements ordinaires ----
// f0 et six harmoniques à l'instant u (0 à 1), selon le genre du cri
function piste(g,u){
 if(g=='trille'){const h=lit(PI.d,.2+.6*u);h[0]=470+330*ss(u,.1,1);h[1]=90;h[2]=26+20*u;h[3]=8+10*u;return h}
 if(g=='long'){ // mrr, puis le cri qui monte, tient et retombe
  if(u<.18){const h=lit(PI.d,.4);h[0]=520+230*ss(u,0,.18);h[1]=70;h[2]=30;return h}
  if(u<.52)return lit(PI.b,(u-.18)/.34*.72);const h=lit(PI.a,(u-.52)/.48);h[0]=h[0]*(1.02-.2*ss(u,.72,1));const k=1-ss(u,.52,.6),b=lit(PI.b,.72);return h.map((v,i)=>v+(b[i]-v)*k)}
 return lit(PI[g]||PI.b,u)}
const env=(g,u)=>g=='trille'?ss(u,0,.2)*(1-ss(u,.75,1))*.6:ss(u,0,g=='long'?.14:.1)*(1-ss(u,.84,1));
function tampon(c,g,p,d){const sr=c.sampleRate,n=Math.ceil((d+.02)*sr),b=c.createBuffer(1,n,sr),x=b.getChannelData(0),pas=64,ph=new Float64Array(9),kf=Math.pow(p,.45)*rnd(.965,1.035),cour=rnd(-.03,.05);let ji=0,sh=0,A=new Float64Array(9),B=new Float64Array(9),f0=0,f1=0,bz=0,b1=0,b2=0,nz=0,nz1=0;
 const lis=i=>{const u=i/sr/d,h=piste(g,u),e=env(g,u);ji+=(rnd(-1,1)*.011-ji)*.12;sh+=(rnd(-1,1)*.16-sh)*.2;const r=g=='trille'||g=='long'&&u<.2?Math.sin(i/sr*2*Math.PI*27):0,f=h[0]*kf*(1+ji+cour*(u-.5)+.035*r),a=e*(1+sh)*(1-.38*(.5+.5*r)*(r?1:0));
  const H=[0,h[1],h[2],h[3],Math.max(h[4],h[3]*.2),Math.max(h[5],h[3]*.1),Math.max(h[6],h[2]*.05),h[2]*.028,h[3]*.018];return[f,H.map((v,k)=>k*f<sr*.45?v/100*a*(k==1?.85:1):0),e*(.016+.05*(1-ss(u,0,.12))+.05*ss(u,.8,1))]};
 let L0=lis(0),L1;for(let i=0;i<n;i+=pas){L1=lis(Math.min(n,i+pas));const m=Math.min(pas,n-i);for(let j=0;j<m;j++){const q=j/pas,f=L0[0]+(L1[0]-L0[0])*q;let s=0;for(let k=1;k<9;k++){ph[k]+=6.283185307*k*f/sr;const a=L0[1][k]+(L1[1][k]-L0[1][k])*q;if(a>1e-5)s+=a*Math.sin(ph[k]+k*1.7)}
   // un peu de souffle, coloré par la gueule ouverte (vers 2,4 kHz)
   const w=Math.random()*2-1,th=6.2832*2400/sr,rr=.93;const y=w+2*rr*Math.cos(th)*b1-rr*rr*b2;b2=b1;b1=y;nz=L0[2]+(L1[2]-L0[2])*q;x[i+j]=s*.62+y*.16*nz}L0=L1}
 for(let i=0;i<n;i++)x[i]=Math.tanh(x[i]*1.25)*.8;return b}
const joue=(c,out,t,buf,g)=>{const s=c.createBufferSource(),v=c.createGain(),f=c.createBiquadFilter();s.buffer=buf;f.type='highpass';f.frequency.value=260;v.gain.value=g;s.connect(f).connect(v).connect(out);s.start(t)};
// un seul cri d'une humeur ; rend sa durée
const dern={};
function unCri(c,out,t,h,p,d,n){
 if(h=='ek'&&!(J.ek&&J.ek.length)){const n=Math.max(2,Math.round(d/.12)+1);for(let k=0;k<n;k++)joue(c,out,t+k*rnd(.1,.14),tampon(c,'d',1.1*p**.3,rnd(.045,.07)),.16);return n*.12}
 if(h=='feule'){const D=cl(d,.35,.8);joue(c,out,t,tamponFeule(c,D),.5);return D}
 const o=HU[h]||HU.normal,L=J[o.de||h],D=o.nat?d:cl(d*o.d[0],o.d[1],o.d[2]);
 // ses cris d'origine : quand les jeux manquent, et une fois sur trois pour un miaulement ordinaire
 if(!L||!L.length||h=='normal'&&Math.random()<.33){const g=VIEUX[h]||(Math.random()<.55?'b':'c');joue(c,out,t,tampon(c,g,p*(o.k||1),D),g=='trille'?.2:.3*Math.min(1.15,o.g));return D}
 let i=Math.random()*L.length|0;if(L.length>1&&i==dern[h])i=(i+1+(Math.random()*(L.length-1)|0))%L.length;dern[h]=i;
 // le caquètement garde sa cadence : « ek-ek » n'en joue que le début, « ek-ek-ek » la rafale entière
 if(o.nat){const fr=n&&n<3?.6:1,DD=L[i].d*fr*rnd(.92,1.06);joue(c,out,t,tamponJeu(c,L[i],{...o,frac:fr},p,DD),.3*o.g);return DD}
 joue(c,out,t,tamponJeu(c,L[i],o,p,D),.3*o.g);return D}
// crie(c,out,t,mot,p,d) : le mot donne l'humeur ; deux mots (« Miaou ! MIAOU ! ») font deux cris, chacun avec la sienne
function crie(c,out,t,mot='Miaou',p=1,d=.62,h){const M=h?[mot]:(mot.match(/[^\s?!….]+[\s?!….]*/g)||[mot]).slice(0,3);
 if(M.length<2||humeur(mot)=='ek')return unCri(c,out,t,h||humeur(mot),p,d,(mot.match(/ek/gi)||[]).length),h||humeur(mot);
 let T=t;M.forEach((m,k)=>{T+=unCri(c,out,T,humeur(m),p*(1+.04*k),d/M.length*1.15)+.07});return humeur(M[M.length-1])}
// ouverture de la gueule pendant le cri : fermée au « m », grande ouverte au « a », elle se referme au « ou »
const bouche=(g,u)=>/^trille|grogne/.test(g)?.06*Math.sin(cl(u)*Math.PI):g=='ek'?.1+.12*Math.abs(Math.sin(u*28)):g=='feule'?.5*ss(u,0,.08)*(1-ss(u,.6,1)):g=='long'||g=='triste'||g=='dort'?.6*ss(u,.16,.45)*(1-ss(u,.7,1)):(g=='fort'?.72:g=='doux'||g=='petit'||g=='miaq'?.4:.55)*ss(u,.02,.42)*(1-ss(u,.72,1));
return{crie,bouche,genre,humeur,tampon,tamponJeu,piste,jeux:J,HU}};
