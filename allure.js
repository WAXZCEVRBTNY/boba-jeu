// Lois du mouvement de Boba : vitesses, allures, adhérence, virages. Fonctions pures, sans dépendance, essayées par « node --test outils/banc/unites.test.js ».
// Unités du jeu : 4 u = 1 m, pesanteur 39 u/s². Chargé avant boba-postures.js ; lu dans le jeu par window.ALLURE.
(racine=>{'use strict';
const cl=(v,a,b)=>v<a?a:v>b?b:v,lisse=(v,a,b)=>{const u=cl((v-a)/(b-a),0,1);return u*u*(3-2*u)};
// courbe par points [x,y], droite entre deux points, constante au-delà
const table=L=>x=>{let i=1;if(x<=L[0][0])return L[0][1];while(i<L.length&&x>L[i][0])i++;if(i==L.length)return L[i-1][1];const[a,b]=L[i-1],[c,d]=L[i];return b+(d-b)*(x-a)/(c-a)};

/* ---------- Vitesses ----------
   Les activités demandent une vitesse sur l'échelle d'origine du jeu (marche 1,15, course au-dessus de 2). Un vrai chat va plus vite :
   marche 0,5 à 0,7 m/s, trot 1 à 1,7, course 3. vit() donne la vitesse réelle ; eq() fait le chemin inverse, pour les seuils de posture,
   de son et de caméra réglés sur l'ancienne échelle. */
const LENTES=new Set(['crawl','stalk','rampe','peek']);
const VIT=table([[0,0],[.62,.7],[.8,1.06],[1.15,1.75],[1.55,2.3],[1.65,2.45],[2.05,3.5],[2.6,5],[3.4,8],[4.5,11.5],[5.4,12.5]]);
const vit=(sp,pose)=>LENTES.has(pose)?sp:VIT(sp);
const eq=table([[0,0],[.7,.62],[1.5,1.1],[2.2,1.5],[2.6,1.85],[3.4,2.05],[4.6,2.5],[7,2.8],[9,3.3],[12,4.5],[14,5.4]]);

/* ---------- Allures ----------
   T : durée d'un cycle ; du : part du cycle où une patte est posée. Le pied posé recule de v·T·du sous elle : au plus ce que ses pattes peuvent parcourir. */
const allure=v=>lisse(v,3.4,4.6)+lisse(v,7,9);
const TP=table([[0,1.22],[1,.92],[1.5,.78],[2,.7],[2.4,.64],[3,.54],[4.6,.42]]),DP=table([[0,.66],[2,.645],[2.6,.625],[3.4,.58],[4.6,.52]]);
const TT=table([[2,.5],[3.4,.45],[4.6,.395],[6,.36],[9,.33]]),DT=table([[2,.53],[3.4,.5],[4.6,.455],[6,.41],[9,.33]]);
const TG=table([[5,.37],[7,.345],[9,.325],[12,.3],[14,.285]]),DG=table([[5,.38],[7,.36],[9,.31],[12,.265],[14,.25]]);
// ga : allure en cours (0 pas, 1 trot, 2 galop) ; sans elle, celle que la vitesse appelle
const cadence=(v,ga)=>{const but=allure(v),g=ga??but,m=(p,t,l)=>g<1?p(v)+(t(v)-p(v))*g:t(v)+(l(v)-t(v))*(g-1);return{ga:but,T:m(TP,TT,TG),du:m(DP,DT,DG)}};

/* Changement d'allure : chaque patte garde son propre décalage dans le cycle et le rapproche peu à peu de celui de la nouvelle allure. Un retard se prend en l'air
   seulement, une fois la patte revenue sous elle (elle plane un peu plus longtemps) ; pris au sol, l'appui durait le double et la patte était traînée sur 17 cm. Une avance se prend n'importe quand.
   o : décalage actuel ; but : celui de l'allure ; dp : part de cycle écoulée ; u : avancement du lever, 0 posée, 1 de nouveau au sol. */
const ecart=(o,but)=>((but-o)%1+1.5)%1-.5,recale=(o,but,dp,u)=>((o+cl(ecart(o,but),-.75*dp*lisse(u,.2,.45)*(1-lisse(u,.85,1)),dp))%1+1)%1;
// accord : 1 quand une patte est à sa place dans le cycle, 0 quand il lui manque un quart de cycle. Le dos ne se plie qu'à proportion : plié trop tôt, il ouvrait la hanche à 129°.
const accord=e=>1-lisse(Math.abs(e),.04,.25);

/* ---------- Adhérence : accélération que le sol permet, en u/s² (pesanteur 39) ---------- */
const ADH={sol:20,tapis:36};
// v : vitesse, w : vitesse voulue, glisse : parquet ou carrelage
const accel=(v,w,glisse)=>w>v?(w>3?(glisse?18:26):8):v>3?(glisse?15:24):9;
// plus grande vitesse de rotation (rad/s) : en course, le virage est limité par le sol ; elle dérape un peu au-delà
const virage=(v,glisse)=>{const libre=v<2.6?4.4:v<4.6?4.8:5.4;return Math.min(libre,1.3*(glisse?ADH.sol:ADH.tapis)/Math.max(v,1))};

/* Vitesse permise le long d'un trajet : lente au sommet des virages, et freinage commencé assez tôt.
   pts : [[x,z]…] ; lat : adhérence en virage ; frein : freinage ; fin : vitesse à l'arrivée. Rend f(s), s étant la distance depuis le départ. */
const profil=(pts,vmax,{lat,frein,fin=0})=>{const n=pts.length,l=[0],v=Array(n).fill(vmax);
 for(let i=1;i<n;i++)l.push(l[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 for(let i=1;i<n-1;i++){const a=l[i]-l[i-1],b=l[i+1]-l[i];if(a<1e-6||b<1e-6)continue;
  const d=Math.atan2(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])-Math.atan2(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]),t=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));
  const courbure=2*Math.tan(Math.min(t,3)/2)/Math.min(a,b,1.2);if(courbure>1e-4)v[i]=Math.min(vmax,Math.max(1.2,Math.sqrt(lat/courbure)))}
 v[n-1]=Math.min(vmax,fin);for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*frein*(l[i+1]-l[i])));
 if(n<2)return()=>vmax;
 return s=>{let i=1;while(i<n-1&&l[i]<s-1e-9)i++;return Math.min(vmax,Math.sqrt(v[i]**2+2*frein*Math.max(0,l[i]-s)))}};

/* ---------- Obstacle devant ----------
   FREIN : freinage des quatre pattes sur parquet, sur tapis. bute : vitesse permise à la distance d d'un obstacle ; cos : 1 de face, 0 le long du mur.
   De face, de quoi s'arrêter juste devant ; de biais, elle arrive dessus à 0,5 m/s au plus et le longe. dt : durée d'une image, parcourue avant de pouvoir freiner encore. */
const FREIN={sol:12,tapis:22},bute=(d,cos,glisse,dt=0)=>{if(cos<=.01)return 1e9;const c=2*lisse(Math.sqrt(Math.max(0,1-cos*cos)),.3,.6)/cos,a=glisse?FREIN.sol:FREIN.tapis;return Math.sqrt(a*a*dt*dt+c*c+2*a*Math.max(0,d))-a*dt};

/* ---------- Omoplate ----------
   Chez le chat, l'omoplate tient au tronc par des muscles seulement : elle monte quand la patte porte, descend quand elle se lève,
   et l'épaule coulisse vers le pied de 3 cm et plus, le bord haut basculant à l'inverse.
   charge : 0 patte en l'air, 1 elle porte ; dz : avance du pied sur sa place de repos ; tapie : 0 à 1.
   y, z : articulation de l'épaule ; haut, recul : bord haut de l'omoplate. En unités, dans le repère du poitrail. */
const omoplate=(charge,dz,tapie=0)=>{const c=cl(charge,0,1),z=.15*Math.tanh(dz*.4/.15);return{y:-.03+.045*c,z,haut:-.01+(.27+.03*tapie)*c,recul:-.4*z}};

/* ---------- Échine ----------
   Deux segments : bassin→échine (.431 u, 4° au-dessus de l'horizontale au repos) et échine→poitrail (.401 u, 4,3° en dessous).
   plie : quand leurs angles hU et sU (degrés) changent de dh et ds, déplacement du bassin qui garde le poitrail à sa hauteur et rapproche les deux bouts d'autant. */
const RA=Math.PI/180,bout=(h,s)=>[.431*Math.sin((h+4)*RA)+.401*Math.sin((s-4.3)*RA),.431*Math.cos((h+4)*RA)+.401*Math.cos((s-4.3)*RA)];
const plie=(hU,sU,dh,ds)=>{const a=bout(hU,sU),b=bout(hU+dh,sU+ds);return{dy:a[0]-b[0],dz:(a[1]-b[1])/2}};
/* Au galop, le dos se plie pendant que les pattes arrière passent sous elle et se creuse quand les pattes avant vont chercher loin devant.
   ph : phase du cycle ; f : flexion, 1 pliée, -0,35 creusée ; h, s, c : degrés ajoutés au bassin, à l'échine et au poitrail ; dy, dz : déplacement du bassin.
   Le poitrail, lui, descend de 2 cm quand les pattes avant portent. */
const echine=(ph,v,ga)=>{const k=cl((ga??allure(v))-1,0,1),f=.325+.675*Math.cos(2*Math.PI*(ph-.89));if(!k)return{f:0,h:0,s:0,c:0,dy:0,dz:0};
 const w=k*(.72+.28*lisse(v,7,11)),h=w*(34*f+4),s=w*(1-9*f),p=plie(0,0,h,s); // la courbure se partage entre l'échine et le poitrail : sur une seule articulation, le dos faisait un angle
 return{f,h,s,c:-w*(26.7*f+1.3),dy:p.dy+k*(.055*Math.cos(2*Math.PI*(ph-.9))-.02),dz:p.dz}};

/* ---------- Retour d'une patte au galop ----------
   Place de la patte d'avant en arrière, comptée depuis le corps, entre le moment où elle quitte le sol (z0) et celui où elle se pose (z1). u : 0 à 1 ;
   L : chemin que fait le corps pendant ce temps. Elle part à la vitesse du sol, qui recule sous elle, se reprend en 3 cm, et se pose en reculant déjà à mi-vitesse. */
const retour=(u,z0,z1,L)=>{const b=1-u;return z0+(z1-z0)*u*u*(3-2*u)-L*(u*b**5-.5*u*u*b)};

/* sous : plus elle va vite, plus ses pattes arrière se posent loin sous elle (en unités) ; sans cela elles finissaient leur poussée trop loin derrière.
   recul : au pas, au trot, au galop, le plus loin qu'une patte arrière puisse rester posée derrière sa place de repos ; au-delà elle se lève, même avant l'heure.
   traine : recul d'une patte en l'air, qui ne dépasse cette limite que de 1 cm ; partie de plus loin (d0), elle y revient pendant la première moitié de son pas (u). */
const sous=v=>.18*lisse(v,4.6,9),recul=ga=>.58-.12*cl(ga,0,1)-.08*cl(ga-1,0,1),traine=(d,ga,d0=0,u=1)=>{const r=recul(ga),m=r+Math.max(0,d0-r)*(1-lisse(u,0,.5));return d<=m?d:m+.04*(1-Math.exp((m-d)/.04))};

/* ---------- Jarret ----------
   canon : de combien (radians) le jarret passe par-dessus les doigts, par rapport à la patte au repos. Pendant la poussée il monte et avance, et c'est lui,
   pas la hanche, qui donne la fin du pas ; quand la patte repasse sous elle, il se replie derrière les doigts, et le genou n'a pas à se fermer tout à fait. d : recul de la patte sur sa place de repos ; sw : 0 posée, 1 au plus haut ; g : ampleur de l'allure ; rn : part de galop. */
const canon=(d,sw,g,rn)=>{const a=-.3+.18*rn,b=.8+.4*rn;return sw*(.55+(.35*(1-rn)*lisse(d,0,.4)-.55)*g)+g*(a+(b-a)*lisse(d,-.35+.15*rn,.6+.05*rn)-.1)};

/* ---------- Sauts ----------
   G : la pesanteur du monde, la même pour elle et pour les objets. vol : durée d'un arc de hauteur h, départ et arrivée au même niveau.
   saut : flèche h et portée L d'un saut libre lancé à la vitesse v : 15 cm à l'arrêt, 45 cm en pleine course, et la portée que donne sa vitesse pendant le vol. */
const G=39,vol=h=>2*Math.sqrt(2*h/G),saut=v=>{const h=.62+1.18*cl(v/12,0,1);return{h,L:Math.max(.75,v*vol(h))}};

/* ---------- Réceptions ----------
   recep : vi, vitesse d'arrivée ; bas, hauteur du bassin au plus bas, et duree du freinage, constant du toucher jusque-là.
   amorti : chaque bout du tronc (c le poitrail, h le bassin) tombe tant que ses pattes ne portent pas, freine à décélération constante jusqu'à bas, puis remonte vers la posture (yc, yh).
   e={bas,c:{y,v,f},h:{y,v,f}}, hauteurs au-dessus de la surface ; f : 0 tombe, 1 freine, 2 remonte. Rend vrai une fois la posture retrouvée.
   deux : deux os de longueurs a et b entre la racine R et le bout W ; M dit de quel côté plie l'articulation. Rend l'articulation m et le bout w à longueurs exactes : hors de portée, c'est le bout qui cède. */
const recep=vi=>{const v=Math.abs(vi),bas=.72-.26*cl((v-3)/12,0,1.3);return{bas,duree:2*(.8-bas)/Math.max(v,1)}};
const amorti=(e,dt,yc,yh)=>{const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;let fini=true;for(const[k,y1,touche,d]of[['c',yc,.76,-.02],['h',yh,.84,0]]){const p=e[k],bas=e.bas+d;for(let i=0;i<n;i++){
  if(!p.f){if(p.y>touche){p.y+=p.v*h-G*h*h/2;p.v-=G*h;continue}p.f=p.v<-.2&&p.y>bas?1:2;p.a=p.v*p.v/(2*Math.max(p.y-bas,.02));p.t=0}
  if(p.f==1){p.y+=p.v*h+p.a*h*h/2;p.v+=p.a*h;if(p.v>=0||p.y<=bas){p.v=0;p.f=2}continue}
  p.t+=h;const w=6+10*lisse(p.t,0,.3);p.v+=((y1-p.y)*w*w-2*w*p.v)*h;p.y+=p.v*h}
 if(p.f<2||Math.abs(p.y-y1)>.008||Math.abs(p.v)>.06)fini=false}return fini};
const deux=(R,W,M,a,b)=>{let x=W[0]-R[0],y=W[1]-R[1],z=W[2]-R[2],L=Math.hypot(x,y,z);if(L<1e-6){x=0;y=-1;z=0;L=1}x/=L;y/=L;z/=L;const l=cl(L,Math.abs(a-b)+.01,(a+b)*.9995);let p=M[0]-R[0],q=M[1]-R[1],r=M[2]-R[2],k=p*x+q*y+r*z,n;p-=k*x;q-=k*y;r-=k*z;n=Math.hypot(p,q,r);
 if(n<1e-5){const s=Math.abs(z)<.9?1:0;p=-z*x*s+(1-s);q=-z*y*s;r=s-z*z*s;k=p*x+q*y+r*z;p-=k*x;q-=k*y;r-=k*z;n=Math.hypot(p,q,r)}
 const u=(l*l+a*a-b*b)/(2*l),h=Math.sqrt(Math.max(0,a*a-u*u))/n;return{m:[R[0]+x*u+p*h,R[1]+y*u+q*h,R[2]+z*u+r*h],w:l==L?[W[0],W[1],W[2]]:[R[0]+x*l,R[1]+y*l,R[2]+z*l]}};

/* ---------- Coup de patte ----------
   coup : vitesse donnée à un objet de masse m (kg) par une patte qui arrive sur lui à vp : choc entre l'objet et 200 g de patte et d'avant-bras, rebond 0,4.
   touche : plus petite distance entre le chemin a→b du bout de la patte et la boîte lo–hi d'un objet ; 0 si elle la traverse, même entre deux images. */
const coup=(m,vp)=>1.4*.2*Math.max(0,vp)/(.2+m);
const touche=(a,b,lo,hi)=>{const d=u=>Math.hypot(...[0,1,2].map(i=>{const p=a[i]+(b[i]-a[i])*u;return Math.max(lo[i]-p,0,p-hi[i])}));let l=0,r=1;for(let i=0;i<24;i++){const p=l+(r-l)/3,q=r-(r-l)/3;if(d(p)<=d(q))r=q;else l=p}return Math.min(d(0),d(1),d((l+r)/2))};

racine.ALLURE={table,lisse,vit,eq,allure,cadence,ecart,recale,accord,ADH,accel,virage,profil,FREIN,bute,omoplate,bout,plie,echine,retour,sous,recul,traine,canon,G,vol,saut,recep,amorti,deux,coup,touche};
if(typeof module!='undefined')module.exports=racine.ALLURE;
})(typeof window=='undefined'?globalThis:window);
