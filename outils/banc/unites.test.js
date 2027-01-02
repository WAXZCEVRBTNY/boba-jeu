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
