// node --test outils/banc/ : les lois de mouvement de allure.js, sans navigateur. 4 u = 1 m.
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const A=(()=>{try{return require(path.join(__dirname,'..','..','allure.js'))}catch(e){return{}}})();
const pres=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,`${m||''} ${a} devrait être ${b} ± ${e}`);
const suite=(a,b,p)=>Array.from({length:Math.round((b-a)/p)+1},(_,i)=>a+i*p);

test('vit : vitesse réelle demandée par une activité',()=>{
 for(const[sp,v]of[[0,0],[.62,.7],[1.15,1.75],[1.55,2.3],[2.6,5],[3.4,8],[4.5,11.5],[5.4,12.5]])pres(A.vit(sp),v,.01,'vit('+sp+')');
 const l=suite(0,6,.05).map(s=>A.vit(s));assert.ok(l.every((v,i)=>!i||v>=l[i-1]),'croissante');
 assert.ok(A.vit(2.1)>=3.4,'au-dessus de 2 on court : au moins le trot');
});
test('vit : ramper et guetter gardent leur lenteur',()=>{for(const p of['crawl','stalk','rampe'])assert.equal(A.vit(.5,p),.5)});

test('eq : la vitesse réelle ramenée aux seuils d’origine du jeu',()=>{
 assert.equal(A.eq(0),0);assert.ok(A.eq(2.6)<2.05,'la marche rapide reste une marche');assert.ok(A.eq(5)>2.5&&A.eq(5)<2.8,'5 u/s : trot');assert.ok(A.eq(10)>3.3,'10 u/s : galop');
 const l=suite(0,14,.1).map(A.eq);assert.ok(l.every((v,i)=>!i||v>=l[i-1]),'croissante');assert.ok(l.at(-1)<=5.5);
});

test('cadence : pas, trot, galop',()=>{
 const p=A.cadence(2.4),t=A.cadence(5),g=A.cadence(12);
 assert.equal(p.ga,0);assert.ok(p.T>=.62&&p.T<=.70,'T au pas '+p.T);assert.ok(p.du>=.6&&p.du<=.68);
 pres(t.ga,1,.01);assert.ok(t.T>.38&&t.T<.46,'T au trot '+t.T);assert.ok(t.du<.5);
 assert.equal(g.ga,2);assert.ok(g.T>=.30&&g.T<=.34,'T au galop '+g.T);assert.ok(g.du<.3);
});
test('cadence : le pied posé recule de 1,15 u au plus, à toute vitesse et dans tout mélange d’allures',()=>{
 for(const v of suite(.2,13.5,.1)){const c=A.cadence(v);assert.ok(v*c.T*c.du<=1.15,`v=${v.toFixed(1)} : ${(v*c.T*c.du).toFixed(2)}`)}
});
test('cadence : sans à-coup quand la vitesse monte',()=>{
 let q=A.cadence(.05);for(const v of suite(.1,13.5,.05)){const c=A.cadence(v);assert.ok(Math.abs(c.T-q.T)<.035&&Math.abs(c.du-q.du)<.02,`saut à v=${v.toFixed(2)}`);q=c}
});
test('cadence : on peut lui donner l’allure en cours, qui suit la vitesse avec retard',()=>{const a=A.cadence(5,0),b=A.cadence(5,1);assert.ok(a.du>b.du)});

test('accel : ce que les pattes peuvent donner',()=>{
 assert.ok(A.accel(0,12,0)>=24);assert.ok(A.accel(0,12,1)<A.accel(0,12,0),'le parquet glisse');assert.ok(A.accel(0,2.4,0)<=9);
 assert.ok(A.accel(12,0,0)>=20);assert.ok(A.accel(12,0,1)<=A.ADH.sol);assert.ok(A.accel(2.4,0,0)<A.accel(12,0,0));
 // lancée à pleine course en moins de 0,6 s sur tapis
 let v=0,t=0;while(v<11.5&&t<3){v+=A.accel(v,12,0)/60;t+=1/60}assert.ok(t<.6,'temps '+t.toFixed(2));
});

// un angle droit arrondi de rayon 1,5 entre deux lignes de 6 u
const coin=()=>{const P=[];for(let z=0;z<=6;z+=1)P.push([0,z]);for(let i=1;i<=10;i++){const a=i/10*Math.PI/2;P.push([1.5-1.5*Math.cos(a),6+1.5*Math.sin(a)])}for(let x=2.5;x<=7.5;x+=1)P.push([x,7.5]);return P};
test('profil : elle aborde le virage à la vitesse que le sol permet',()=>{
 const P=coin(),f=A.profil(P,12,{lat:28,frein:20,fin:3}),l=[0];for(let i=1;i<P.length;i++)l.push(l[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 assert.ok(f(l[12])<=6.6,'au sommet '+f(l[12]));assert.ok(f(l[12])>=5,'sans se traîner');assert.ok(f(0)>10,'loin du virage : à fond');
 pres(f(l.at(-1)),3,.05,'arrivée');
 for(let s=0;s<l.at(-1)-.1;s+=.1)assert.ok(f(s)**2<=f(s+.1)**2+2*20*.1+1e-6,'freinage tenable à s='+s.toFixed(1));
});
test('profil : un angle vif se prend au ralenti',()=>{const f=A.profil([[0,0],[0,6],[6,6]],12,{lat:28,frein:20,fin:3});assert.ok(f(6)<4.5,f(6));assert.ok(f(6)>1)});
test('profil : ligne droite, un seul point, points confondus',()=>{
 pres(A.profil([[0,0],[0,20]],12,{lat:28,frein:20,fin:0})(0),12,0);assert.ok(isFinite(A.profil([[1,1]],12,{lat:28,frein:20,fin:0})(0)));assert.ok(isFinite(A.profil([[1,1],[1,1],[2,1]],12,{lat:28,frein:20,fin:0})(0)));
});
test('virage : rotation permise, d’autant plus lente qu’elle va vite',()=>{
 assert.ok(A.virage(2,0)>=3.9);assert.ok(A.virage(12,0)<A.virage(6,0));assert.ok(12*A.virage(12,1)<=A.ADH.sol*1.35);
});

const entre=(x,a,b)=>assert.ok(x>=a&&x<=b,x+' hors de '+a+' à '+b);
test('omoplate : elle monte sur le poitrail quand la patte porte',()=>{const p=A.omoplate(1,0,0),l=A.omoplate(0,0,0);entre(p.y-l.y,.03,.07);entre(p.haut-l.haut,.2,.3);assert.ok(A.omoplate(1,0,1).haut>p.haut+.02,'tapie, elle dépasse davantage')});
test('omoplate : l’épaule coulisse vers le pied, le bord haut bascule à l’inverse',()=>{const a=A.omoplate(1,.45,0),r=A.omoplate(1,-.45,0);entre(a.z,.11,.15);entre(r.z,-.15,-.11);entre(A.omoplate(1,2,0).z,.11,.151);assert.ok(a.recul<-.04&&r.recul>.04);entre(Math.abs(A.omoplate(1,0,0).z),0,1e-9)});
// géométrie du squelette : bassin→échine .431 u à 4°, échine→poitrail .401 u à -4,3°
const poitrail=(h,s)=>[.431*Math.sin((h+4)*Math.PI/180)+.401*Math.sin((s-4.3)*Math.PI/180),.431*Math.cos((h+4)*Math.PI/180)+.401*Math.cos((s-4.3)*Math.PI/180)];
test('échine : au galop le dos se plie à la pose des pattes arrière et se creuse à la pose des pattes avant',()=>{const L=[...Array(200)].map((_,i)=>({ph:i/200,...A.echine(i/200,12)})),haut=L.reduce((a,b)=>b.h-b.s>a.h-a.s?b:a),bas=L.reduce((a,b)=>b.h-b.s<a.h-a.s?b:a);
 entre(haut.h-haut.s,42,50);entre(bas.h-bas.s,-16,-8);entre(haut.ph,.84,.94);entre(bas.ph,.33,.45);assert.ok(haut.c<-20&&bas.c>4,'le poitrail bascule à l’inverse du bassin')});
test('échine : au pas et au trot, rien',()=>{for(const v of[0,2.6,4.6,7])for(const ph of[0,.3,.6,.9]){const e=A.echine(ph,v);for(const k of['h','s','c','dy','dz'])entre(Math.abs(e[k]),0,1e-9)}});
test('échine : sans à-coup d’une image à l’autre',()=>{for(let i=0;i<200;i++){const a=A.echine(i/200,12),b=A.echine((i+1)/200,12),c=A.echine((i+2)/200,12);entre(Math.abs(a.h-2*b.h+c.h),0,.06)}});
test('échine : le poitrail descend quand les pattes avant portent, de 3 cm au plus',()=>{const y=ph=>{const e=A.echine(ph,12);return e.dy+poitrail(e.h,e.s)[0]-poitrail(0,0)[0]};entre(y(.55),-.12,-.04);entre(y(.02),0,.06)});
test('plie : arrondir le dos rapproche les deux bouts et laisse le poitrail à sa hauteur',()=>{const a=poitrail(9,0),b=poitrail(22,-8.7),d=A.plie(9,0,13,-8.7);entre(Math.abs(a[0]-(b[0]+d.dy)),0,1e-9);entre(Math.abs((a[1]-b[1])/2-d.dz),0,1e-9);assert.ok(d.dz>.01);const z=A.plie(9,0,0,0);entre(Math.abs(z.dy)+Math.abs(z.dz),0,1e-12)});
test('saut : même pesanteur que les objets, 15 cm à l’arrêt, 45 cm lancée, et la portée que donne la vitesse pendant le vol',()=>{assert.equal(A.G,39);
 const a=A.saut(0),p=A.saut(2.6),c=A.saut(12);entre(a.h,.6,.64);entre(a.L,.74,.76);assert.ok(p.h>.64&&p.h<1.1);entre(c.h,1.7,1.9);entre(c.L,12*2*Math.sqrt(2*c.h/39)-1e-9,12*2*Math.sqrt(2*c.h/39)+1e-9);entre(A.saut(20).h,1.7,1.9)});
test('saut : durée de vol d’un arc de hauteur donnée',()=>{entre(A.vol(.62),.355,.36);entre(A.vol(1.8),.6,.61)});
test('recep : 0,72 u au plus bas pour une arrivée à 3 u/s, 0,46 u à 15 u/s, freinage constant',()=>{const a=A.recep(-3),b=A.recep(15),c=A.recep(9),d=A.recep(25);entre(a.bas,.71,.73);entre(b.bas,.45,.47);assert.ok(c.bas<a.bas&&c.bas>b.bas);entre(d.bas,.38,.46);assert.ok(A.recep(1).bas>=a.bas);
 for(const v of[3,9,15]){const q=A.recep(v);entre(q.duree,2*(.8-q.bas)/v-1e-9,2*(.8-q.bas)/v+1e-9)}});
test('deux : coude ou genou replacé à longueurs exactes, hors de portée le bout cède',()=>{const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
 for(const[R,W,M]of[[[0,.74,.4],[0,.15,.4],[0,.45,.2]],[[0,.5,.4],[.05,.12,.6],[0,.3,.1]],[[0,1,0],[0,0,0],[0,.5,-.1]],[[0,.3,0],[0,.29,0],[0,.2,.1]],[[0,.6,0],[0,.1,0],[0,.35,0]]]){const q=A.deux(R,W,M,.32,.3);entre(d(R,q.m),.3199,.3201);entre(d(q.m,q.w),.2999,.3001)}
 const q=A.deux([0,.5,0],[0,.1,.2],[0,.3,-.3],.32,.3);entre(d(q.w,[0,.1,.2]),0,1e-9);assert.ok(q.m[2]<0,'le coude reste du côté où il pliait');
 const l=A.deux([0,1,0],[0,0,0],[0,.5,-.1],.32,.3);entre(l.w[1],.378,.384)});
const recoit=(v,dt,yc=.78,yh=.8)=>{const e={bas:A.recep(v).bas,c:{y:.76,v:-v,f:0},h:{y:1.2,v:-v,f:0}},o={c:9,h:9,t:0,tc:0,th:0,av:0};for(let i=1;i<2/dt;i++){const f=A.amorti(e,dt,yc,yh);if(!e.h.f)o.av=i*dt;if(e.c.y<o.c){o.c=e.c.y;o.tc=i*dt}if(e.h.y<o.h){o.h=e.h.y;o.th=i*dt}if(f){o.t=i*dt;break}}return{...o,e}};
test('amorti : le bassin s’arrête à la hauteur voulue, le poitrail un peu plus bas, puis tout remonte',()=>{for(const v of[3,6,9,13,15,19]){const r=recoit(v,1/60),b=A.recep(v).bas;entre(r.h,b-.012,b+.03);entre(r.c,b-.055,b);assert.ok(r.t>.15&&r.t<.9,'fini en '+r.t+' s');entre(r.e.c.y,.77,.79);entre(r.e.h.y,.79,.81)}});
test('amorti : les pattes arrière touchent après celles de devant, et vite',()=>{const r=recoit(13,1/120);entre(r.av,.015,.05);assert.ok(r.tc<r.th&&r.th<.13)});
test('amorti : même résultat à 20 et à 120 images par seconde',()=>{for(const v of[4,13]){const a=recoit(v,1/20),b=recoit(v,1/120);entre(a.h-b.h,-.03,.05);entre(a.c-b.c,-.03,.05);assert.ok(Number.isFinite(a.e.h.y+a.e.c.y))}});

test('bute : de face elle peut toujours s’arrêter, de biais elle longe sans cogner',()=>{
 for(const c of[1,.97])assert.equal(A.bute(0,c,true),0,'au contact, de face');
 entre(A.bute(0,Math.SQRT1_2,true),2,3.5);assert.ok(A.bute(0,.15,true)>12,'presque le long du mur : rien ne la freine');assert.ok(A.bute(0,-.2,true)>12,'elle s’en éloigne');
 const l=suite(0,8,.1).map(d=>A.bute(d,1,false));assert.ok(l.every((v,i)=>!i||v>=l[i-1]),'plus c’est loin, plus elle peut aller vite');
 for(const g of[true,false])assert.ok(A.bute(1,1,g)<A.bute(1,1,false)+1e-9,'le parquet freine moins');
});
test('bute : lancée à fond, elle s’arrête devant, à 60 comme à 15 images par seconde',()=>{for(const g of[true,false])for(const dt of[1/60,1/15]){let d=9,v=12,c=0;for(let t=0;t<4&&v>.02;t+=dt){const b=A.bute(d,1,g,dt),n=Math.max(Math.min(v,b),v-1.3*(g?A.FREIN.sol:A.FREIN.tapis)*dt);c=Math.max(c,(v-n)/dt);v=n;d-=v*dt}entre(d,-.01,.08);assert.ok(c<=1.31*(g?A.FREIN.sol:A.FREIN.tapis),'sans à-coup')}});
test('retour : au galop, une patte part à la vitesse du sol et ne traîne pas plus de 3 cm derrière son départ',()=>{const L=2.6,z0=-.55,z1=.55,d=1e-4,f=u=>A.retour(u,z0,z1,L);
 assert.ok(Math.abs(f(0)-z0)<1e-9&&Math.abs(f(1)-z1)<1e-9);assert.ok(Math.abs((f(d)-f(0))/d+L)<.01,'vitesse de départ');assert.ok((f(1)-f(1-d))/d<0,'elle se pose en reculant');
 let bas=9,haut=-9;for(let u=0;u<=1;u+=.01){bas=Math.min(bas,f(u));haut=Math.max(haut,f(u))}assert.ok(bas>z0-.12,'traîne de '+(z0-bas).toFixed(2));assert.ok(haut<z1+.12,'dépasse de '+(haut-z1).toFixed(2))});
test('canon : le jarret passe par-dessus les doigts pendant la poussée, sans saut quand la patte quitte le sol ou s’y pose',()=>{const D=57.3;
 for(const rn of[0,1]){for(const d of[-.5,-.2,0,.3,.55])assert.ok(Math.abs(A.canon(d,0,1,rn)-A.canon(d,1e-4,1,rn))<.001,'saut au décollage');
  let p=A.canon(-.55,0,1,rn);for(let d=-.55;d<=.6;d+=.02){const q=A.canon(d,0,1,rn);assert.ok(q>=p-1e-9,'il ne revient pas en arrière pendant l’appui');p=q}}
 assert.ok(A.canon(.45,0,1,0)*D>=35,'au pas, '+(A.canon(.45,0,1,0)*D).toFixed(0)+'°');assert.ok(A.canon(.5,0,1,1)*D>=50,'au galop, '+(A.canon(.5,0,1,1)*D).toFixed(0)+'°');
 for(const rn of[0,1]){assert.ok(A.canon(0,1,1,rn)*D<0,'patte en l’air sous elle : jarret replié derrière les doigts');assert.ok(A.canon(.5,1,1,rn)*D>=A.canon(.5,0,1,rn)*D,'encore derrière, le talon finit de monter')}
 assert.ok(Math.abs(A.canon(0,1,0,0)*D-31.5)<1,'petit pas sur place');assert.equal(A.canon(.5,0,0,0),0)});
test('recale : en changeant d’allure, une patte prend son retard en l’air, jamais au sol, et ne revient jamais en arrière dans son cycle',()=>{
 const ecart=(a,b)=>((b-a)%1+1.5)%1-.5;
 assert.equal(A.recale(.5,.13,.05,0),.5,'posée, elle finit son appui');entre(A.recale(.13,.5,.05,0),.13+1e-9,.1801,'posée, elle peut partir plus tôt');
 for(const o of[0,.15])assert.equal(ecart(.5,A.recale(.5,.13,.05,o)),0,'à peine levée, elle revient d’abord sous le corps');
 for(const l of[.45,.6,.8])for(const[o,b]of[[.5,.13],[0,.64],[1,.64],[.75,.5]]){const d=ecart(o,A.recale(o,b,.05,l));assert.ok(d<0&&d>-.05,'retard de '+d.toFixed(3))}
 // du trot au galop, 0,37 cycle de retard à prendre : aucun appui plus long que prévu, et tout est rattrapé en un pas et demi
 for(let dep=0;dep<1;dep+=.07){let o=.5,ph=dep,sol=0,pire=0,n=0;const dp=.055,du=.27;for(;n<60&&Math.abs(ecart(o,.13))>.01;n++){const p=(ph+o)%1,l=p<du?0:(p-du)/(1-du);sol=l?0:sol+dp;pire=Math.max(pire,sol);o=A.recale(o,.13,dp,l);ph=(ph+dp)%1}assert.ok(pire<=du+dp+1e-9,'appui de '+pire.toFixed(2)+' cycle');assert.ok(n*dp<1.5,'rattrapé en '+(n*dp).toFixed(2)+' cycle')}});
test('accord : le dos ne se plie au galop qu’une fois les pattes à leur place dans le cycle',()=>{assert.equal(A.accord(0),1);assert.equal(A.accord(.03),1);assert.equal(A.accord(-.37),0);assert.equal(A.accord(.37),0);const l=suite(0,.5,.01).map(A.accord);assert.ok(l.every((v,i)=>!i||v<=l[i-1]),'décroissant');assert.ok(Math.abs(A.ecart(.5,.13)+.37)<1e-9&&Math.abs(A.ecart(1,.64)+.36)<1e-9&&Math.abs(A.ecart(.9,.1)-.2)<1e-9)});
test('recul : à vitesse constante, une patte arrière se lève avant le bout de sa course ; la limite ne sert qu’aux changements de vitesse',()=>{for(let v=.5;v<=12.5;v+=.25){const q=A.cadence(v),d=v*q.T*q.du*.5-A.sous(v);assert.ok(d<A.recul(q.ga)-.02,'à '+v+' u/s : '+d.toFixed(3)+' pour '+A.recul(q.ga).toFixed(3))}
 entre(A.recul(0),.5,.6);entre(A.recul(2),.3,.4);assert.equal(A.sous(3),0);entre(A.sous(12),.15,.2);
 for(const g of[0,1,2]){const m=A.recul(g);assert.equal(A.traine(m-.1,g),m-.1,'en deçà, rien ne change');assert.ok(Math.abs(A.traine(m+.001,g)-m-.001)<1e-4,'sans saut');assert.ok(A.traine(m+.5,g)<m+.041,'en l’air, elle ne part pas plus de 1 cm au-delà')}
 assert.ok(A.recul(1)<A.recul(0)&&A.recul(2)<A.recul(1))});
test('traine : une patte restée loin derrière (chute de côté) est ramenée en plusieurs images, jamais d’un coup',()=>{for(const g of[0,1,2])for(const d0 of[.7,.9,1.2]){assert.ok(Math.abs(A.traine(d0,g,d0,0)-d0)<1e-9,'au départ elle est là où elle était');let p=d0;for(let u=0;u<=1.001;u+=.07){const d=A.traine(d0,g,d0,Math.min(1,u));assert.ok(p-d<.18,'pas de saut : '+(p-d).toFixed(2));assert.ok(d<=p+1e-9);p=d}assert.ok(A.traine(d0,g,d0,.5)<A.recul(g)+.041,'à mi-chemin la limite est revenue')}
 assert.equal(A.traine(.3,1,.4,0),.3);assert.equal(A.traine(.3,1,.9,1),.3)});
test('coup : un objet lourd part moins vite qu’un léger, et jamais plus vite que la patte ne le permet',()=>{entre(A.coup(.096,10),9.2,9.8);entre(A.coup(1.35,10),1.7,1.9);const l=[.02,.038,.096,.5,1.35,2.2,8].map(m=>A.coup(m,10));assert.ok(l.every((v,i)=>!i||v<l[i-1]),'décroît avec la masse');assert.ok(l[0]<14,'au plus 1,4 fois la vitesse de la patte');assert.ok(Math.abs(A.coup(.3,6)*2-A.coup(.3,12))<1e-9);assert.equal(A.coup(.1,-3),0,'un objet qui s’éloigne plus vite que la patte n’est pas poussé')});
test('touche : distance entre le chemin d’une patte et la boîte d’un objet',()=>{const lo=[-.1,-.1,-.1],hi=[.1,.1,.1];entre(A.touche([0,0,0],[0,0,0],lo,hi),0,1e-9);entre(A.touche([.5,0,0],[.3,0,0],lo,hi),.199,.201);entre(A.touche([-1,0,0],[1,0,0],lo,hi),0,1e-6,'traversé entre deux images');entre(A.touche([-1,.2,0],[1,.2,0],lo,hi),.099,.101);entre(A.touche([.4,.5,.1],[.4,.5,.1],lo,hi),.499,.501)});
