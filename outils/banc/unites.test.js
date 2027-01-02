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
