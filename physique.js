/* ============================================================================
   LA PHYSIQUE DES OBJETS DE L'APPARTEMENT
   Le moteur d'origine (cannon-es) compare une force de frottement à une impulsion : tout s'arrêtait net, quelle que soit la matière.
   Ici : frottement de Coulomb borné par l'appui réel, rebond selon la vitesse, assises souples, résistance au roulement ;
   masse, centre de gravité, inertie et forme lus sur le modèle 3D ; bruits de choc, de roulement et de glisse d'après ce que sent le solveur.
   Unités : 4 = 1 m, donc 39 = la pesanteur ; masses en kg.
   PHYSIQUE(ctx) remplace le solveur du monde W et rend une petite interface au jeu :
     prepare(dyn,{…})  une fois les objets créés, avant de les laisser se poser
     tick(dt,now)      après W.step : bruits, et choc(objet,vitesse) pour ce que Boba entend
     bord(d,e)         distance qui reste à l'objet avant le bord de son support, dans la direction e
     vue(corps,modèle) place le modèle 3D là où il faut dessiner le corps (position intermédiaire entre deux pas)
   Le solveur repart des impulsions du pas précédent (piles stables), s'accorde des tours de plus dans les cas durs,
   et un objet rapide s'arrête au contact d'un corps fixe au lieu de le traverser.
   Un objet endormi se réveille quand ce qui le portait s'en va (cassé, emporté, rangé).
   Un objet coincé entre Boba et un mur n'est plus éjecté : il sort de son corps à 1,2 au plus.
   Coussins : le lourd s'enfonce plus que le léger, la balle y rebondit un peu. La poussée de Boba (13 N) se partage entre ses points de contact.
   ============================================================================ */
window.PHYSIQUE=function(ctx){
const{THREE,CANNON,W,PM}=ctx,G=39,DYN=CANNON.Body.DYNAMIC,CIN=CANNON.Body.KINEMATIC,DORT=CANNON.Body.SLEEPING,clamp=(x,a,b)=>x<a?a:x>b?b:x,V3=(x,y,z)=>new CANNON.Vec3(x,y,z);

/* ---------- 1. Matières : ce qui se passe quand deux surfaces se touchent ---------- */
// résistance au roulement (couple / appui x rayon) ; fréquence propre des surfaces souples, en Hz
const RO={sol:.007,verre:.004,porc:.005,metal:.004,plast:.009,peluche:.13,balle:.013,bois:.007,papier:.018,chat:.05,mou:.17},SOUPLE={mou:7,chat:15};
const SORT=1.2; // un objet enfoncé dans le corps de Boba (coincé contre un mur) en ressort doucement, pas comme un noyau de cerise
const EFFORT=52; // poussée maximale de Boba avec son corps : 13 newtons, une pile d'assiettes lui résiste
const nom=m=>m&&PM[m.name]===m?m.name:'';
function regle(cm,a,b){a=a||'sol';b=b||'sol';cm.mu=cm.friction;cm.friction=0;cm.ro=Math.max(RO[a]??.007,RO[b]??.007);cm.hz=Math.min(SOUPLE[a]||99,SOUPLE[b]||99);if(cm.hz==99)cm.hz=0;
 // sur un coussin, le lourd s'enfonce plus que le léger ; une balle y rebondit un peu (amortissement tiré du rebond prévu), le reste s'y pose sans rebond
 cm.pese=a=='mou'||b=='mou';cm.zeta=1;if(cm.hz&&(a=='balle'||b=='balle')){const l=Math.log(clamp(cm.restitution,.02,.9));cm.zeta=-.46*l/Math.sqrt(9.87+l*l)}
 // une balle garde l'essentiel de sa vitesse ; le reste se calme vite
 if(!cm.hz&&(a=='balle'||b=='balle'))cm.restitution={peluche:.12,papier:.3,balle:.74}[a=='balle'?b:a]??.72}
for(const cm of W.contactmaterials)regle(cm,nom(cm.materials[0]),nom(cm.materials[1]));
regle(W.defaultContactMaterial);

/* ---------- 2. Solveur : impulsions successives, trois lignes par point de contact (appui, puis deux directions de frottement) ---------- */
let CAP=0,J,K,Bn,Cn,Ep,La,Lo,Hi,ia,ib,Mu,Tg,Lr;const grandit=n=>{CAP=n;const f=k=>new Float64Array(n*k);J=f(36);K=f(36);Bn=f(3);Cn=f(3);La=f(3);Ep=f(1);Lo=f(1);Hi=f(1);Mu=f(1);Tg=f(6);Lr=f(3);ia=new Int32Array(n);ib=new Int32Array(n)};grandit(96);
// mémoire d'un pas sur l'autre : chaque point de contact retrouve l'appui et le frottement qu'il portait (repéré par la paire de corps et sa place sur le premier),
// le solveur repart de là au lieu de zéro : une pile porte son poids dès le premier tour au lieu de s'affaisser et de dériver
let mN=0,mCle=new Float64Array(96),mP=new Float64Array(96*7),mSuiv=new Int32Array(96);const mTete=new Map(),REPRISE=.92,FIN=.001,PRES=.06*.06;
const cle=(a,b)=>a.id*1048576+b.id;
function retiens(E,n){if(n>mCle.length){const k=Math.max(n,mCle.length*2);mCle=new Float64Array(k);mP=new Float64Array(k*7);mSuiv=new Int32Array(k)}mTete.clear();mN=0;
 for(let i=0;i<n;i++){const c=E[i],l=La[i*3];if(!c.ni||!c.cm_||l<=0)continue;const k=cle(c.bi,c.bj),o=mN*7,q=c.bi.quaternion,r=c.ri,g=i*6,f=La[i*3+1],e=La[i*3+2];
  // place du point dans le repère du premier corps (rotation inverse)
  const ix=-q.x,iy=-q.y,iz=-q.z,w=q.w,tx=2*(iy*r.z-iz*r.y),ty=2*(iz*r.x-ix*r.z),tz=2*(ix*r.y-iy*r.x);
  mP[o]=r.x+w*tx+iy*tz-iz*ty;mP[o+1]=r.y+w*ty+iz*tx-ix*tz;mP[o+2]=r.z+w*tz+ix*ty-iy*tx;mP[o+3]=l;mP[o+4]=f*Tg[g]+e*Tg[g+3];mP[o+5]=f*Tg[g+1]+e*Tg[g+4];mP[o+6]=f*Tg[g+2]+e*Tg[g+5];
  mCle[mN]=k;const t=mTete.get(k);mSuiv[mN]=t===undefined?-1:t;mTete.set(k,mN++)}}
function retrouve(c){let j=mTete.get(cle(c.bi,c.bj));if(j===undefined)return-1;const q=c.bi.quaternion,r=c.ri,ix=-q.x,iy=-q.y,iz=-q.z,w=q.w,tx=2*(iy*r.z-iz*r.y),ty=2*(iz*r.x-ix*r.z),tz=2*(ix*r.y-iy*r.x),x=r.x+w*tx+iy*tz-iz*ty,y=r.y+w*ty+iz*tx-ix*tz,z=r.z+w*tz+ix*ty-iy*tx;
 let m=PRES,k=-1;for(;j>=0;j=mSuiv[j]){const o=j*7,d=(mP[o]-x)**2+(mP[o+1]-y)**2+(mP[o+2]-z)**2;if(d<m){m=d;k=j}}return k}
let VL=new Float64Array(6*64);const corps=[],chocs=new Map(),frotte=new Map();
const STA=CANNON.Body.STATIC;
class Solveur extends CANNON.GSSolver{
 solve(h,world){const E=this.equations,n=E.length;if(!n)return 0;if(n>CAP)grandit(Math.max(n,CAP*2));corps.length=0;
  const pose=b=>{const k=corps.length;corps.push(b);b.updateSolveMassProperties();b.rs_=0;if(b.ap_===undefined){b.ap_=[];b.na_=0;b.ep_=b.ep_||0}else if(b.sleepState!=DORT)b.na_=0;if(VL.length<6*(k+1)){const v=new Float64Array(VL.length*2);v.set(VL);VL=v}VL.fill(0,k*6,k*6+6);return b.k_=k};
  for(let i=0;i<n;i++){const c=E[i];c.bi.k_=c.bj.k_=-1;c.bi.nk_=c.bj.nk_=0}
  // la poussée de Boba se partage entre ses points de contact avec l'objet : 13 newtons en tout, pas 13 par point
  for(let i=0;i<n;i++){const c=E[i];if(c.ni&&(c.bi.type==CIN||c.bj.type==CIN)){c.bi.nk_++;c.bj.nk_++}}
  for(let i=0;i<n;i++){const c=E[i],a=c.bi,b=c.bj;ia[i]=a.k_<0?pose(a):a.k_;ib[i]=b.k_<0?pose(b):b.k_;
   const ma=a.invMassSolve,mb=b.invMassSolve,A=a.invInertiaWorldSolve.elements,D=b.invInertiaWorldSolve.elements;
   if(!c.ni){ // liaison quelconque : une seule ligne, comme dans le moteur d'origine
    const o=i*36,q=i*3;Bn[q]=c.computeB(h);Cn[q]=1/c.computeC();Ep[i]=c.eps;Lo[i]=c.minForce;Hi[i]=c.maxForce;La[q]=La[q+1]=La[q+2]=Cn[q+1]=Cn[q+2]=0;c.cm_=null;const u=c.jacobianElementA,v=c.jacobianElementB;
    [u.spatial,u.rotational,v.spatial,v.rotational].forEach((s,k)=>{J[o+k*3]=s.x;J[o+k*3+1]=s.y;J[o+k*3+2]=s.z});for(let k=0;k<3;k++){K[o+k]=J[o+k]*ma;K[o+6+k]=J[o+6+k]*mb;K[o+3+k]=A[k*3]*J[o+3]+A[k*3+1]*J[o+4]+A[k*3+2]*J[o+5];K[o+9+k]=D[k*3]*J[o+9]+D[k*3+1]*J[o+10]+D[k*3+2]*J[o+11]}continue}
   const cm=(a.material&&b.material&&world.getContactMaterial(a.material,b.material))||world.defaultContactMaterial;c.cm_=cm;Mu[i]=cm.mu??cm.friction;Lo[i]=0;Hi[i]=a.type==CIN?EFFORT*h/b.nk_:b.type==CIN?EFFORT*h/a.nk_:1e6;
   const nx=c.ni.x,ny=c.ni.y,nz=c.ni.z,ax=c.ri.x,ay=c.ri.y,az=c.ri.z,bx=c.rj.x,by=c.rj.y,bz=c.rj.z,va=a.velocity,vb=b.velocity,wa=a.angularVelocity,wb=b.angularVelocity;
   // vitesse relative au point de contact ; la première direction de frottement suit la glisse
   const rx=vb.x+wb.y*bz-wb.z*by-va.x-wa.y*az+wa.z*ay,ry=vb.y+wb.z*bx-wb.x*bz-va.y-wa.z*ax+wa.x*az,rz=vb.z+wb.x*by-wb.y*bx-va.z-wa.x*ay+wa.y*ax,vn=rx*nx+ry*ny+rz*nz;
   let tx=rx-vn*nx,ty=ry-vn*ny,tz=rz-vn*nz;const vt=Math.sqrt(tx*tx+ty*ty+tz*tz);
   if(vt>1e-3){tx/=vt;ty/=vt;tz/=vt}else{if(Math.abs(nx)<.7){tx=0;ty=nz;tz=-ny}else{tx=-nz;ty=0;tz=nx}const l=Math.sqrt(tx*tx+ty*ty+tz*tz);tx/=l;ty/=l;tz/=l}
   c.vn_=vn;c.vt_=vt;if(vt<.12)Mu[i]*=1.2; // un objet posé tient un peu mieux qu'un objet qui glisse
   const ux=ny*tz-nz*ty,uy=nz*tx-nx*tz,uz=nx*ty-ny*tx,fa=a.force,fb=b.force,qa=a.torque,qb=b.torque;{const g=i*6;Tg[g]=tx;Tg[g+1]=ty;Tg[g+2]=tz;Tg[g+3]=ux;Tg[g+4]=uy;Tg[g+5]=uz}
   for(let r=0;r<3;r++){const x=r?r==1?tx:ux:nx,y=r?r==1?ty:uy:ny,z=r?r==1?tz:uz:nz,q=i*3+r,o=q*12;
    const px=az*y-ay*z,py=ax*z-az*x,pz=ay*x-ax*y,sx=by*z-bz*y,sy=bz*x-bx*z,sz=bx*y-by*x;
    J[o]=-x;J[o+1]=-y;J[o+2]=-z;J[o+3]=px;J[o+4]=py;J[o+5]=pz;J[o+6]=x;J[o+7]=y;J[o+8]=z;J[o+9]=sx;J[o+10]=sy;J[o+11]=sz;
    const kx=A[0]*px+A[1]*py+A[2]*pz,ky=A[3]*px+A[4]*py+A[5]*pz,kz=A[6]*px+A[7]*py+A[8]*pz,lx=D[0]*sx+D[1]*sy+D[2]*sz,ly=D[3]*sx+D[4]*sy+D[5]*sz,lz=D[6]*sx+D[7]*sy+D[8]*sz;
    K[o]=-x*ma;K[o+1]=-y*ma;K[o+2]=-z*ma;K[o+3]=kx;K[o+4]=ky;K[o+5]=kz;K[o+6]=x*mb;K[o+7]=y*mb;K[o+8]=z*mb;K[o+9]=lx;K[o+10]=ly;K[o+11]=lz;
    const C=ma+mb+kx*px+ky*py+kz*pz+lx*sx+ly*sy+lz*sz;
    // pesanteur et forces appliquées pendant ce pas
    const f=K[o]*fa.x+K[o+1]*fa.y+K[o+2]*fa.z+kx*qa.x+ky*qa.y+kz*qa.z+K[o+6]*fb.x+K[o+7]*fb.y+K[o+8]*fb.z+lx*qb.x+ly*qb.y+lz*qb.z;La[q]=0;
    if(C<1e-9){Cn[q]=Bn[q]=0;if(!r)Ep[i]=c.me_=0;continue}
    if(r){Bn[q]=-(r==1?vt>1e-3?vt:rx*tx+ry*ty+rz*tz:rx*ux+ry*uy+rz*uz)-h*f;Cn[q]=1/C;continue}
    const p=Math.max(0,-((b.position.x+bx-a.position.x-ax)*nx+(b.position.y+by-a.position.y-ay)*ny+(b.position.z+bz-a.position.z-az)*nz)-.004),v=-vn;let but;c.me_=1/C;
    if(cm.hz){let w=6.283*cm.hz;if(cm.pese){const m=a.type!=DYN?b.mass:b.type!=DYN?a.mass:Math.min(a.mass,b.mass);w*=clamp(Math.pow(.3/m,.25),.55,1.25)}const k=1/(h*(2*cm.zeta*w+h*w*w));Ep[i]=k*C;but=p*h*w*w*k;if(Hi[i]<1e6&&but>SORT)but=SORT} // coussin, pelage : ressort et amortisseur critiques
    else{Ep[i]=0;but=Math.max(v<.55?0:v*c.restitution*Math.min(1,(v-.55)/.9)*Math.pow(Math.max(1,v/5),-.22),Math.min(Hi[i]<1e6?SORT:3.5,p*.2/h))}
    Bn[q]=but-vn-h*f;Cn[q]=1/(C+Ep[i])}
   // reprise : seulement pour un contact qui dure (pas un choc), et jamais plus que ce que le frottement permet
   const j=vn>-.55&&Cn[i*3]?retrouve(c):-1;if(j>=0){const o=j*7,q=i*3,l=clamp(mP[o+3]*REPRISE,0,Hi[i]),m=Mu[i]*l;let f=(mP[o+4]*tx+mP[o+5]*ty+mP[o+6]*tz)*REPRISE,e=(mP[o+4]*ux+mP[o+5]*uy+mP[o+6]*uz)*REPRISE;const s=Math.hypot(f,e);if(s>m){f*=m/s;e*=m/s}
    La[q]=l;La[q+1]=Cn[q+1]?f:0;La[q+2]=Cn[q+2]?e:0;const A_=ia[i]*6,B_=ib[i]*6;for(let r=0;r<3;r++){const d=La[q+r],p=(q+r)*12;if(!d)continue;for(let k=0;k<6;k++){VL[A_+k]+=K[p+k]*d;VL[B_+k]+=K[p+6+k]*d}}}}
  const V=VL,LIM=this.iterations*3;let N=this.iterations,it=0;
  for(;it<N;it++){let som=0;for(let i=0;i<n;i++){const a=ia[i]*6,b=ib[i]*6;
    for(let r=0;r<3;r++){const q=i*3+r,o=q*12;if(!Cn[q])continue;
     const g=J[o]*V[a]+J[o+1]*V[a+1]+J[o+2]*V[a+2]+J[o+3]*V[a+3]+J[o+4]*V[a+4]+J[o+5]*V[a+5]+J[o+6]*V[b]+J[o+7]*V[b+1]+J[o+8]*V[b+2]+J[o+9]*V[b+3]+J[o+10]*V[b+4]+J[o+11]*V[b+5],l=La[q];
     let d;if(!r)d=clamp(l+Cn[q]*(Bn[q]-g-Ep[i]*l),Lo[i],Hi[i])-l;
     else{const m=Mu[i]*La[i*3],u=La[r==1?q+1:q-1];let s=l+Cn[q]*(Bn[q]-g);if(s*s+u*u>m*m){const k=Math.sqrt(Math.max(0,m*m-u*u));s=s>k?k:s<-k?-k:s}d=s-l}
     if(!d)continue;La[q]=l+d;som+=d<0?-d:d;
     V[a]+=K[o]*d;V[a+1]+=K[o+1]*d;V[a+2]+=K[o+2]*d;V[a+3]+=K[o+3]*d;V[a+4]+=K[o+4]*d;V[a+5]+=K[o+5]*d;V[b]+=K[o+6]*d;V[b+1]+=K[o+7]*d;V[b+2]+=K[o+8]*d;V[b+3]+=K[o+9]*d;V[b+4]+=K[o+10]*d;V[b+5]+=K[o+11]*d}}
   // les cas durs (du lourd sur du léger, une haute pile) ont droit à des tours de plus tant que les impulsions bougent encore de plus d'un millième
   if(som<1e-7){it++;break}if(it==N-1&&N<LIM){let t=0;for(let i=0;i<n;i++)t+=La[i*3];if(som>t*FIN)N++}}
  for(let k=0;k<corps.length;k++){const b=corps[k],o=k*6;if(b.type!=DYN||b.sleepState==DORT)continue;const v=b.velocity,w=b.angularVelocity;v.x+=V[o];v.y+=V[o+1];v.z+=V[o+2];w.x+=V[o+3];w.y+=V[o+4];w.z+=V[o+5]}
  // résistance au roulement, puis relevé des chocs et des frottements
  for(let i=0;i<n;i++){const c=E[i],l=La[i*3],a=c.bi,b=c.bj;c.multiplier=l/h;if(!c.cm_||l<=0)continue;const ro=c.cm_.ro||0;if(a.type==DYN)a.rs_+=ro*l*c.ri.length();if(b.type==DYN)b.rs_+=ro*l*c.rj.length();note(c,l/h);if(a.type==DYN&&b.type!=STA)appui(a,b);if(b.type==DYN&&a.type!=STA)appui(b,a)}
  retiens(E,n);
  for(const b of corps)if(b.rs_&&b.type==DYN&&b.sleepState!=DORT){const w=b.angularVelocity,s=w.length();if(s<1e-6)continue;const e=b.invInertiaWorldSolve.elements,x=w.x/s,y=w.y/s,z=w.z/s,k=b.rs_*(x*(e[0]*x+e[1]*y+e[2]*z)+y*(e[3]*x+e[4]*y+e[5]*z)+z*(e[6]*x+e[7]*y+e[8]*z));w.scale(k<s?1-k/s:0,w)}
  return it}
}
// ce sur quoi chaque objet s'appuie (hors murs et meubles), et où c'était : un objet endormi dont l'appui est parti (cassé, pris dans la gueule, rangé) se réveille et tombe
function appui(b,o){if(b.sleepState==DORT)return;const A=b.ap_,n=b.na_;for(let i=0;i<n;i++)if(A[i*4]==o)return;const p=o.position,k=n*4;A[k]=o;A[k+1]=p.x;A[k+2]=p.y;A[k+3]=p.z;b.na_=n+1}
function lache(b){const A=b.ap_;for(let i=0,n=b.na_;i<n;i++){const o=A[i*4],p=o.position;if(!o.world||!o.collisionFilterMask||(p.x-A[i*4+1])**2+(p.y-A[i*4+2])**2+(p.z-A[i*4+3])**2>1e-4)return true}return false}
// ce que chaque objet a senti pendant l'image : le plus gros choc (vitesse d'approche, masse entraînée) et le frottement
function note(c,f){const v=-c.vn_;for(let s=0;s<2;s++){const b=s?c.bj:c.bi,o=s?c.bi:c.bj;if(!b.objet||b.type!=DYN||o.type==CIN)continue;
  if(v>.75){const e=.5*c.me_*v*v,k=chocs.get(b);if(!k||e>k.e)chocs.set(b,{e,v,o})}
  const q=frotte.get(b);if(q){q.f+=f;if(c.vt_>q.g){q.g=c.vt_;q.o=o}}else frotte.set(b,{g:c.vt_,f,o})}}
{const s=new Solveur();s.iterations=W.solver.iterations;s.tolerance=W.solver.tolerance;W.solver=s}
// rien ne traverse une tablette ou une cloison : un objet qui va parcourir plus que sa demi-épaisseur en un pas regarde devant lui ;
// s'il y a un corps fixe sur le trajet, il s'arrête juste au contact, et retrouve sa vitesse au pas suivant, où le choc se calcule normalement
const _ray=new CANNON.RaycastResult(),_de=V3(),_vers=V3(),freins=[],OPT={skipBackfaces:true};
const epais=b=>{let m=0;for(const s of b.shapes)m=Math.max(m,s.halfExtents?Math.min(s.halfExtents.x,s.halfExtents.y,s.halfExtents.z):s.height!==undefined?Math.min(s.height/2,s.radiusTop,s.radiusBottom):s.radius||s.boundingSphereRadius*.5);return b.ep_=m||.05};
W.addEventListener('preStep',()=>{const h=W.dt;for(const b of W.bodies){if(b.type!=DYN)continue;if(b.sleepState==DORT){if(b.na_&&lache(b)){b.na_=0;b.wakeUp()}continue}const v=b.velocity,l=v.length()*h;if(l<.03)continue;const e=b.ep_||epais(b);if(l<e)continue;
  const p=b.position,k=(l+e)/l*h;_de.copy(p);_vers.set(p.x+v.x*k,p.y+v.y*k,p.z+v.z*k);_ray.reset();W.raycastClosest(_de,_vers,OPT,_ray);if(!_ray.hasHit||_ray.body.type!=STA)continue;
  const d=Math.max(0,_ray.distance-e*.9);if(d>=l)continue;freins.push(b,v.x,v.y,v.z);v.scale(d/l,v)}});
W.addEventListener('postStep',()=>{for(let i=0;i<freins.length;i+=4)freins[i].velocity.set(freins[i+1],freins[i+2],freins[i+3]);freins.length=0;
 for(const b of W.bodies)if(b.type==DYN&&b.sleepState!=DORT){const p=b.position;b.px_=p.x;b.py_=p.y;b.pz_=p.z;b.pw_=b.quaternion.w}});
// où dessiner un objet : la physique avance par pas de 1/120 s, l'écran à son rythme ; entre deux pas on dessine la position intermédiaire, sinon le mouvement saccade.
// Un objet endormi, ou que le jeu vient de déplacer lui-même (tenu dans la gueule, porté, rangé), se dessine là où il est.
function vue(b,m){const p=b.position;if(b.sleepState!=DORT&&b.px_===p.x&&b.py_===p.y&&b.pz_===p.z&&b.pw_===b.quaternion.w){m.position.copy(b.interpolatedPosition);m.quaternion.copy(b.interpolatedQuaternion)}else{m.position.copy(p);m.quaternion.copy(b.quaternion)}}

/* ---------- 3. Masse, centre de gravité, inertie : lus sur le modèle 3D ---------- */
// creux : parois (kg par unité carrée, chaque face compte) ; plein : volume (kg par unité cube, 1 = 15,6 litres)
const PAROI={verre:.27,porc:.36,metal:.3,plast:.1,balle:.3},MASSE={peluche:1.3,bois:9.5,papier:3.2};
const _v=[0,1,2].map(()=>new THREE.Vector3()),_m=new THREE.Matrix4(),_i=new THREE.Matrix4();
function mesure(mesh,plein){let S=0,x=0,y=0,z=0,xx=0,yy=0,zz=0;const Pt=[];mesh.updateMatrixWorld(true);_i.copy(mesh.matrixWorld).invert();
 mesh.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry?.attributes.position||/^(Circle|Ring|Plane)/.test(o.geometry.type))return; // surfaces d'eau, ronds : sans matière
  _m.multiplyMatrices(_i,o.matrixWorld);const p=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:p.count;
  for(let k=0;k<n;k+=3){for(let q=0;q<3;q++){_v[q].fromBufferAttribute(p,I?I.getX(k+q):k+q).applyMatrix4(_m);if(!(k%9))Pt.push(_v[q].x,_v[q].y,_v[q].z)}const[a,b,c]=_v;let w,d;
   if(plein){w=(a.x*(b.y*c.z-b.z*c.y)+a.y*(b.z*c.x-b.x*c.z)+a.z*(b.x*c.y-b.y*c.x))/6;d=4}
   else{const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z;w=.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);d=3}
   const sx=a.x+b.x+c.x,sy=a.y+b.y+c.y,sz=a.z+b.z+c.z,e=w/(plein?20:12);S+=w;x+=w*sx/d;y+=w*sy/d;z+=w*sz/d;xx+=e*(a.x*a.x+b.x*b.x+c.x*c.x+sx*sx);yy+=e*(a.y*a.y+b.y*b.y+c.y*c.y+sy*sy);zz+=e*(a.z*a.z+b.z*b.z+c.z*c.z+sz*sz)}});
 return{S,x:x/S,y:y/S,z:z/S,xx:xx/S,yy:yy/S,zz:zz/S,Pt}}
// objet de révolution : rayons du bas et du haut, épaule s'il y en a une (bouteille, bol), et ce qui dépasse (anses, poignées)
function profil(P,h,r){const lim=.08*h+.004,A=[];let b=0,t=0,E=null,D=r*.06;for(let i=0;i<P.length;i+=3){const y=P[i+1],R=Math.hypot(P[i],P[i+2]);if(R>r*1.12)continue;if(y<lim-h/2)b=Math.max(b,R);if(y>h/2-lim)t=Math.max(t,R)}
 b=clamp(b||r,r*.3,r*1.02);t=clamp(t||r,r*.3,r*1.02);
 for(let i=0;i<P.length;i+=3){const y=P[i+1],R=Math.hypot(P[i],P[i+2]);if(R>r*1.12||Math.abs(y)>h/2-.02)continue;const d=R-b-(t-b)*(y/h+.5);if(d>D){D=d;E=[y,R]}}
 for(const s of[-1,1])for(const ax of[0,2]){const B=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let i=0;i<P.length;i+=3){const v=[P[i],P[i+1],P[i+2]],o=v[ax]*s,R=Math.hypot(v[0],v[2]);if(R<r*1.16||R>r*2.4||o<R*.72||Math.abs(v[1])>h*.6)continue;for(let k=0;k<3;k++){B[k*2]=Math.min(B[k*2],v[k]);B[k*2+1]=Math.max(B[k*2+1],v[k])}}if(B[1]>B[0])A.push(B)}
 return{b,t,E,A}}
// un verre couché roule rond, et en arc s'il est plus large en haut : deux sphères inscrites dans le tronc de cône ; le contour à facettes l'assoit
function tronc(b,rb,rt,y0,y1){const h=y1-y0;if(h<.012)return;b.addShape(new CANNON.Cylinder(rt*.985,rb*.985,h,16),V3(0,(y0+y1)/2,0));const s=(rt-rb)/h,c=1/Math.hypot(1,s),m=(rt+rb)/2,o=c*(m+s*h/2)/(1+c*s),u=c*(m-s*h/2)/(1-c*s);if(Math.max(o,u)<h*.51){b.addShape(new CANNON.Sphere(o),V3(0,y1-o,0));b.addShape(new CANNON.Sphere(u),V3(0,y0+u,0))}}
function pese(d){const b=d.b,k=d.kind,s=b.shapes[0],cyl=s.type==CANNON.Shape.types.CYLINDER,M=mesure(d.mesh,!!MASSE[k]&&!cyl||k=='bois'),dy=d.dy||0;if(!(Math.abs(M.S)>1e-4)||!isFinite(M.y))return;
 // un boîtier plein d'électronique garde la masse prévue ; pour le reste, matière x épaisseur
 let m=k=='plast'&&!cyl?b.mass:clamp(Math.abs(M.S)*(MASSE[k]&&(!cyl||k=='bois')?MASSE[k]:PAROI[k]||.12),.012,4),cy=M.y+dy,Ix=M.yy+M.zz,Iy=M.xx+M.zz,Iz=M.xx+M.yy;
 if(dy){const e=dy*(2*M.y+dy);Ix+=e;Iz+=e}Ix*=m;Iy*=m;Iz*=m;
 if(cyl){const h=s.height,r=s.radiusTop,p=profil(M.Pt,h,r);while(b.shapes.length)b.removeShape(b.shapes[0]);if(p.E){tronc(b,p.b,p.E[1],-h/2,p.E[0]);tronc(b,p.E[1],p.t,p.E[0],h/2)}else tronc(b,p.b,p.t,-h/2,h/2);
  for(const q of p.A)b.addShape(new CANNON.Box(V3(Math.max(.02,(q[1]-q[0])/2),Math.max(.02,(q[3]-q[2])/2),Math.max(.02,(q[5]-q[4])/2))),V3((q[0]+q[1])/2,(q[2]+q[3])/2,(q[4]+q[5])/2));
  // flacons, bouilloire, gobelet : à moitié pleins, donc bien plus stables
  if(k=='plast'&&h>.5){const l=h*.46,w=15.6*Math.PI*p.b*p.b*l*.72,yl=-h/2+l/2,t=w*(p.b*p.b/4+l*l/12);Ix+=t+w*yl*yl;Iz+=t+w*yl*yl;Iy+=w*p.b*p.b*.12;cy=(cy*m+w*yl)/(m+w);m+=w}}
 // l'origine du corps devient son centre de gravité ; le modèle est décalé d'autant (le long de son axe, seul décalage que le jeu connaît)
 const o=V3(0,cy,0);for(const q of b.shapeOffsets)q.y-=cy;const w=b.quaternion.vmult(o);b.position.vadd(w,b.position);d.home=[d.home[0]+w.x,d.home[1]+w.y,d.home[2]+w.z];d.dy=dy-cy;
 b.ep_=0;b.mass=m;b.updateMassProperties();b.inertia.set(Math.max(1e-5,Ix-m*cy*cy),Math.max(1e-5,Iy),Math.max(1e-5,Iz-m*cy*cy));b.invInertia.set(1/b.inertia.x,1/b.inertia.y,1/b.inertia.z);b.updateInertiaWorld(true);b.updateBoundingRadius();b.aabbNeedsUpdate=true}
// amorti de l'air : le reste, c'est le frottement qui s'en charge
const AIR={balle:[.04,.05],peluche:[.22,.35],papier:[.2,.15]};
function prepare(dyn,{garde=[]}={}){for(const d of dyn){d.b.objet=d;if(garde.includes(d))continue;pese(d);const[l,a]=AIR[d.kind]||[.03,.06];d.b.linearDamping=l;d.b.angularDamping=a}}

/* ---------- 4. Bruits : chaque matière a ses modes, la surface touchée répond, la force du choc fait le volume et la brillance ---------- */
const MODES={verre:[[2650,.26,1],[4180,.18,.6],[6320,.11,.4],[8900,.07,.25]],porc:[[1420,.13,1],[2870,.09,.7],[4350,.06,.45],[6100,.04,.25]],metal:[[830,.6,.6],[1730,.45,.55],[2960,.32,.42],[4480,.2,.28]],plast:[[430,.05,1],[910,.034,.6],[1380,.02,.3]],bois:[[250,.07,1],[520,.045,.6],[940,.028,.3]],balle:[[175,.07,1],[350,.035,.4]]};
const DUR={verre:1,porc:.95,metal:.9,plast:.6,bois:.5,balle:.3,papier:.12,peluche:.05},TAILLE={verre:.38,porc:.4,metal:.68,plast:.55,bois:.6,balle:.32};
let dit=0,nd=0,now=0;const voix={};
const fond=(b,p)=>b.material==PM.mou?'mou':b.material==PM.bois?'table':b.objet?b.objet.kind:ctx.piece?.(p.x,p.z)||'parquet';
const REP={parquet:[[118,.085,1],[230,.05,.5]],table:[[205,.06,1],[410,.035,.5]],vinyle:[[95,.05,.8]],pierre:[[1650,.02,.5],[140,.03,.5]],mou:[[72,.07,1]]};
function frappe(d,q){const k=d.b.material.name,s=fond(q.o,d.b.position),mou=s=='mou',b=d.b,a=clamp(.088*Math.pow(q.e,.42),.003,.4)*(ctx.ecoute?.(b.position)??1);if(a<.0028)return;
 const t=clamp(q.v/9,.1,1),z=TAILLE[k]?Math.pow(TAILLE[k]/clamp(2*b.boundingRadius,.15,2),.55):1,H=(DUR[k]??.4)*(mou?.12:s=='vinyle'?.75:1),u=.95+Math.random()*.1;
 ctx.snd((c,T)=>{const O=ctx.sortie(),mode=(f,g,D)=>{if(g<.0015||f>14000)return;const o=c.createOscillator(),v=c.createGain();o.frequency.value=f*u;v.gain.setValueAtTime(g,T);v.gain.exponentialRampToValueAtTime(.0004,T+D*2.2);o.connect(v).connect(O);o.start(T);o.stop(T+D*2.3)};
  // la surface touchée répond : son enregistrement (parquet, table, vinyle, carrelage, coussin), d'autant plus fort et clair que le choc est violent ; à défaut ses modes
  const surf=()=>{if(!(ctx.enr&&ctx.enr(c,T,'s'+s,a*(mou?1.1:Math.min(1.5,.5+q.e*.35)),u*(s=='table'?1.08:1),mou?1200:900+9000*t)))(REP[s]||[]).forEach(([f,D,g])=>mode(f,a*.75*g*(mou?.6:Math.min(1,.35+q.e*.25)),D))};
  // un enregistrement de la matière s'il y en a un (plus aigu si l'objet est petit, plus sourd si le choc est lent ou le sol mou) ; la surface répond toujours
  if(ctx.enr&&ctx.enr(c,T,k,a*(mou?.7:1.4),clamp(z,.75,1.4)*u,mou?700:1400+10000*t)){surf();return}
  // sinon l'attaque : un clic d'autant plus aigu que c'est dur et rapide
  ctx.noise(c,T,mou||H<.15?.07:.012+.02*(1-H),mou?150:240+H*H*4200*(.35+.65*t),mou?.8:1.1,a*(mou?.7:.35+.4*H),mou?'lowpass':'bandpass');
  if(!mou)(MODES[k]||[]).forEach(([f,D,g],i)=>mode(f*z,a*.5*g*Math.pow(t,.35*i),D));
  surf()})}
// roulement et glisse : deux voix tenues, réglées à chaque image ; elles se taisent seules si le jeu s'arrête
function tient(n,g,f,Q){let v=voix[n];if(!v&&g<.002)return;ctx.snd((c,T)=>{if(!v){const L=c.sampleRate*2|0,b=c.createBuffer(1,L,c.sampleRate),x=b.getChannelData(0);let l=0;for(let i=0;i<L;i++){const w=Math.random()*2-1;l+=(w-l)*.4;x[i]=(n=='roule'?l*1.6*(.6+.4*Math.sin(i/L*6.283*23)*Math.sin(i/L*6.283*9)):w)}
   const s=c.createBufferSource(),F=c.createBiquadFilter(),A=c.createGain();s.buffer=b;s.loop=true;F.type='bandpass';A.gain.value=0;s.connect(F).connect(A).connect(ctx.sortie());s.start(T);v=voix[n]={s,F,A,z:0}}
  const p=v.A.gain;p.cancelScheduledValues(T);p.setTargetAtTime(g,T,.03);p.setTargetAtTime(0,T+.13,.05);v.F.frequency.setTargetAtTime(f,T,.04);v.F.Q.value=Q;if(g<.002){if((v.z+=1)>90){v.s.stop(T+.3);voix[n]=null}}else v.z=0})}
let vu=0;
function tick(dt,t){now=t;if(!vu){vu=1;for(const b of W.bodies)if(!b.material)b.material=PM.sol} // l'escalier, bâti après les autres murs
 if(t<2){chocs.clear();frotte.clear();return}if((dit-=dt)<0){dit=.06;nd=0}
 for(const[b,q]of chocs){const d=b.objet;if(!d.b||d.gone||t-(d.tS||0)<.055||q.v<(d.tV||0)*.3&&t-(d.tS||0)<.13)continue;d.tS=t;d.tV=q.v;if(q.v>.95&&nd<6){nd++;frappe(d,q)}ctx.choc?.(d,q.v,q.o.material==PM.mou)}
 let r=0,rf=0,g=0,gf=0,gs='',gv=0,gD=0;for(const[b,q]of frotte){const d=b.objet;if(!d.b||d.gone||q.o.material==PM.mou)continue;const D=DUR[d.kind]??.4,v=Math.hypot(b.velocity.x,b.velocity.z),k=(ctx.ecoute?.(b.position)??1)*Math.min(1,.35+b.mass);if(v<.12)continue;
  if(q.g>.25){const F=clamp(q.f/(b.mass*G+1e-6),.3,3),s=.14*D*k*Math.min(1,q.g/3.5)*(.45+.55*Math.sqrt(F));if(s>g){g=s;gf=500+D*900+q.g*260;gs=fond(q.o,b.position);gv=q.g;gD=D}}else if(b.angularVelocity.length()>.8){const s=.17*(.25+D)*k*Math.min(1,v/3);if(s>r){r=s;rf=130+D*260+v*70}}}
 tient('roule',r,rf||300,.9);// la glisse : l'enregistrement de la surface (parquet ou table), plus fort si l'objet est appuyé, plus aigu s'il va vite ou s'il est dur
 if(!(ctx.boucle&&ctx.boucle('glisse',gs=='table'?'frottetable':'frotteparquet',g*3.2,{taux:clamp(.72+gv*.13,.72,1.5)*(gs=='pierre'?1.2:gs=='vinyle'?.88:1),lp:1100+gD*3500+gv*1200})))tient('glisse',g,gf||900,1.3);chocs.clear();frotte.clear()}

/* ---------- 5. Le bord : combien il reste avant que le centre de gravité passe dans le vide ---------- */
function bord(d,e){const p=d.b.position,l=Math.hypot(e[0],e[1])||1,x=e[0]/l,z=e[1]/l;let B=null;d.b.updateAABB();const y=d.b.aabb.lowerBound.y;for(const s of ctx.solids)if(p.x>s.x0&&p.x<s.x1&&p.z>s.z0&&p.z<s.z1&&Math.abs(s.y1-y)<.14&&(!B||s.y1>B.y1))B=s;if(!B)return null;
 return Math.min(Math.abs(x)>1e-4?((x>0?B.x1:B.x0)-p.x)/x:99,Math.abs(z)>1e-4?((z>0?B.z1:B.z0)-p.z)/z:99)}
const mu=d=>{const c=W.getContactMaterial(d.b.material,PM.bois);return c?.mu??.35};
return{Solveur,regle,prepare,pese,mesure,tronc,tick,bord,vue,mu,chocs,frotte,frappe,G,voix};
};
