/* ============================================================================
   LA QUEUE DE BOBA
   Une chaîne de vertèbres : l'animation donne l'intention (la courbure voulue), des muscles la suivent,
   le décor a le dernier mot. Chaque segment part de la direction RÉELLE du précédent : si la base est
   poussée par un mur, tout le reste suit, glisse, traîne ou s'enroule.
   Unités du monde (4 = 1 m, 39 = la pesanteur). QUEUE(ctx) rend { tick(o), P, touche, choc }.
     ctx.boites(x,y,z,r)  solides proches : {x0,x1,y0,y1,z0,z1, fin}
     ctx.battants()       portes et fenêtres : {x,z,ux,uz,L,y0,y1,e} (paumelle, direction, longueur, demi-épaisseur)
     ctx.gens()           jambes et bras des humains : {a,b,r}
     ctx.sol(x,z,y)       hauteur du dessus sous ce point
     ctx.coup(x,y,z,v,quoi)  un choc de la queue contre quelque chose
   ============================================================================ */
window.QUEUE=function(ctx){
const{THREE,TN,TL}=ctx,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),N=TN+1,G=39,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(x,a,b)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const P=[],Q=[],U=[],D=[],DV=[],M=[];for(let i=0;i<N;i++){P.push(V());Q.push(V());U.push(V());D.push(V(0,0,-1));DV.push(V(0,0,-1));M.push({t:9,n:V(),mince:0,ref:0,rn:V(),son:0})}
// plus fine et plus légère vers le bout
const RA=i=>.062-.018*i/TN,W=i=>i?.55+1.1*i/TN:0,a_=V(),b_=V(),c_=V(),n_=V(),q_=new THREE.Quaternion(),q2=new THREE.Quaternion(),ax=V();
const st={P,touche:0,choc:0,enroule:0,pret:0,contacts:M,pire:0};
let bo=[],ba=[],ge=[],co=[];
// un contact : on sort du solide, on frotte, on note la normale
function contact(i,nx,ny,nz,pen,mu,quoi,mince,part=1){const p=P[i],q=Q[i];p.x+=nx*pen*part;p.y+=ny*pen*part;p.z+=nz*pen*part;
 let dx=p.x-q.x,dy=p.y-q.y,dz=p.z-q.z;const dn=dx*nx+dy*ny+dz*nz;dx-=dn*nx;dy-=dn*ny;dz-=dn*nz;const l=Math.hypot(dx,dy,dz);if(l>1e-9){const f=Math.min(1,mu*Math.abs(pen)*part*1.6/l);p.x-=dx*f;p.y-=dy*f;p.z-=dz*f}
 const m=M[i];if(quoi!='sol'){const vn=-(U[i].x*nx+U[i].y*ny+U[i].z*nz);if(m.t>.12&&vn>st.choc)st.choc=vn,st.ou=i,st.quoi=quoi;if(m.t>.12&&vn>1.1){m.ref=Math.min(1,.25+vn*.16);m.rn.set(nx,ny,nz)}m.n.set(nx,ny,nz);m.t=0;m.mince=mince}else m.s=1}
// boîte droite ; la face de sortie est celle par où le point est entré, même contre une paroi mince
function boite(i,b,p,r,part){if(p.x<b.x0-r||p.x>b.x1+r||p.y<b.y0-r||p.y>b.y1+r||p.z<b.z0-r||p.z>b.z1+r)return;
 const cx=cl(p.x,b.x0,b.x1),cy=cl(p.y,b.y0,b.y1),cz=cl(p.z,b.z0,b.z1),dx=p.x-cx,dy=p.y-cy,dz=p.z-cz,l=Math.hypot(dx,dy,dz),mi=b.x1-b.x0<.7&&b.z1-b.z0<.7?1:0;
 if(l>1e-6){if(l<r)contact(i,dx/l,dy/l,dz/l,r-l,dy>l*.7?.4:.3,dy>l*.7?'sol':'mur',mi,part);return}
 const q=Q[i];if(b.saute==2){const j=b.fe;contact(i,j==0?-1:j==1?1:0,0,j==2?-1:j==3?1:0,(j==0?p.x-b.x0:j==1?b.x1-p.x:j==2?p.z-b.z0:b.z1-p.z)+r,.25,'mur',0,part*.5);return}
 const e=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z,b.y1-p.y,b.y0>.15?p.y-b.y0:99],d=[q.x<=b.x0,q.x>=b.x1,q.z<=b.z0,q.z>=b.z1,q.y>=b.y1,b.y0>.15&&q.y<=b.y0];let j=-1;for(let k=0;k<6;k++)if(d[k]&&(j<0||e[k]<e[j]))j=k;
 if(j<0){ // déjà dedans : on rejoint le côté où se trouve la vertèbre d'avant, sans à-coup
  const o=P[i-1]||p,D=[b.x0-o.x,o.x-b.x1,b.z0-o.z,o.z-b.z1,o.y-b.y1,b.y0>.15?b.y0-o.y:-99];for(let k=0;k<6;k++)if(D[k]>-.02&&(j<0||D[k]>D[j]))j=k;if(j<0)for(let k=0;k<6;k++)if(j<0||e[k]<e[j])j=k;part*=.35}
 contact(i,j==0?-1:j==1?1:0,j==4?1:j==5?-1:0,j==2?-1:j==3?1:0,e[j]+r,.3,j==4?'sol':'mur',mi,part)}
// battant : une planche verticale tournée
function battant(i,b,p,r,part){if(p.y<b.y0||p.y>b.y1)return;const x=p.x-b.x,z=p.z-b.z,u=x*b.ux+z*b.uz;if(u<-r||u>b.L+r)return;const v=-x*b.uz+z*b.ux,k=b.e+r;if(Math.abs(v)>=k)return;const o=b.co[i]||(Math.abs(v)>1e-4?Math.sign(v):1),s=b.co[i]=o;
 if(u>b.L){const f=u-b.L,l=Math.hypot(f,v);if(l<k&&l>1e-6)contact(i,(b.ux*f-b.uz*v)/l,0,(b.uz*f+b.ux*v)/l,Math.min(k-l,r),.3,'battant',1,part);return}
 contact(i,-b.uz*s,0,b.ux*s,k-v*s,.25,'battant',0,part)}
function capsule(i,c,p,r,part,quoi){b_.subVectors(c.b,c.a);const u=cl(a_.subVectors(p,c.a).dot(b_)/(b_.lengthSq()||1),0,1);n_.copy(c.a).addScaledVector(b_,u).sub(p).negate();const l=n_.length(),R=c.r+r;if(l<R&&l>1e-5)contact(i,n_.x/l,n_.y/l,n_.z/l,Math.min(R-l,.06),quoi=='corps'?.12:.38,quoi,1,part)}
function monde(i,p,r,part){for(const b of bo)if(!(b.saute&&i<3))boite(i,b,p,r,part);for(const b of ba)battant(i,b,p,r,part);for(const c of ge)capsule(i,c,p,r,part,'jambe');if(i>2)for(const c of co)capsule(i,c,p,r,part,'corps')}

/* o : { dt, base (monde), dirs [TN directions voulues, monde], ton (0 molle, 1 ferme), calin (0 à 1), corps [capsules] } */
st.tick=o=>{const dt=Math.min(o.dt,.05),B=o.base;st.choc=0;
 if(!st.pret||P[0].distanceTo(B)>1.2||!Number.isFinite(P[TN].x+P[TN].y+P[TN].z)){P[0].copy(B);for(let i=0;i<TN;i++){D[i].copy(o.dirs[i]);DV[i].copy(o.dirs[i]);P[i+1].copy(P[i]).addScaledVector(o.dirs[i],TL)}for(const u of U)u.set(0,0,0);for(const m of M){m.t=9;m.ref=0}st.pret=1}
 if(!(dt>0))return st;
 bo=ctx.boites(B.x,B.y,B.z,TN*TL+.25);for(const b of bo){b.saute=0;const r=RA(0);if(B.x>b.x0-r&&B.x<b.x1+r&&B.y>b.y0-r&&B.y<b.y1+r&&B.z>b.z0-r&&B.z<b.z1+r)b.saute=B.x>b.x0+.01&&B.x<b.x1-.01&&B.y<b.y1-.01&&B.y>b.y0+.01&&B.z>b.z0+.01&&B.z<b.z1-.01?2:1}
 for(const b of bo)if(b.saute==2){const e=[B.x-b.x0,b.x1-B.x,B.z-b.z0,b.z1-B.z];b.fe=0;for(let k=1;k<4;k++)if(e[k]<e[b.fe])b.fe=k;if(e[b.fe]>.5)b.saute=3}bo=bo.filter(b=>b.saute<3);ba=ctx.battants();for(const b of ba){const x=B.x-b.x,z=B.z-b.z,v=-x*b.uz+z*b.ux;(b.co=[]).fill(0);for(let i=0;i<N;i++){const X=P[i].x-b.x,Z=P[i].z-b.z,u=X*b.ux+Z*b.uz;b.co[i]=u>0&&u<b.L?Math.sign(v)||1:0}}
 ge=ctx.gens().filter(c=>{b_.subVectors(c.b,c.a);const u=cl(a_.subVectors(B,c.a).dot(b_)/(b_.lengthSq()||1),0,1);const l=n_.copy(c.a).addScaledVector(b_,u).distanceTo(B);return l>c.r+.02&&l<TN*TL+c.r+.1});co=o.corps||[];
 const ns=Math.max(1,Math.ceil(dt/.0042)),h=dt/ns,b0=a_.copy(P[0]).clone(),ton=o.ton,Y=new Float64Array(N);for(let i=1;i<N;i++)Y[i]=ctx.sol(P[i].x,P[i].z,P[i].y);
 // où la queue touche-t-elle quelque chose ? au-delà, elle épouse l'obstacle
 let k0=-1;for(let i=1;i<N;i++){const m=M[i];m.t+=dt;m.ref*=Math.exp(-dt*9);if(k0<0&&m.t<.1)k0=i}
 const en=k0>0?o.calin*(M[k0].mince?1:.16):0;st.enroule+=(en-st.enroule)*(1-Math.exp(-dt*(en>st.enroule?5:2.2)));if(k0>0){st.kn=(st.kn||V()).lerp(M[k0].n,1-Math.exp(-dt*12));st.k0=k0}st.touche=k0;
 // un mur tout près, d'un côté : la queue dressée s'y penche et y fait traîner son crochet
 {let m=9;const mx=st.mx||(st.mx=V()),dv=c_.copy(o.dirs[2]);for(const b of bo){if(b.y1<B.y+.45||b.y0>B.y+.9||b.x1-b.x0<.7&&b.z1-b.z0<.7)continue;const X=cl(B.x,b.x0,b.x1)-B.x,Z=cl(B.z,b.z0,b.z1)-B.z,l=Math.hypot(X,Z);if(l<m&&l>.02){m=l;ax.set(X/l,0,Z/l)}}
  const bt=m<1.05?ss(1.05-m,0,.45)*o.calin*ss(dv.y,.25,.7):0;st.mur=(st.mur||0)+(bt-(st.mur||0))*(1-Math.exp(-dt*(bt>(st.mur||0)?3:2)));if(m<1.05)mx.lerp(ax,1-Math.exp(-dt*4))}
 for(let s=1;s<=ns;s++){for(let i=0;i<N;i++)Q[i].copy(P[i]);P[0].lerpVectors(b0,B,s/ns);
  for(let i=0;i<TN;i++){const w=(i+.5)/TN,j=i+1;
   // direction voulue, portée par la direction réelle du segment d'avant
   const d=DV[i].copy(o.dirs[i]);if(i){const f=.5+.42*w;q_.setFromUnitVectors(o.dirs[i-1],D[i-1]);q2.identity().slerp(q_,f);d.applyQuaternion(q2)}
   if(st.mur>.02&&i>0){ax.crossVectors(d,st.mx);const l=ax.length();if(l>1e-3)d.applyAxisAngle(ax.divideScalar(l),Math.min(Math.atan2(l,d.dot(st.mx)),st.mur*(i<3?.05:.17+.05*(i-3))))}
   if(st.enroule>.02&&i>=st.k0-1&&st.kn){ // le bout se referme autour de ce qu'il touche
    c_.copy(st.kn).negate();ax.crossVectors(d,c_);const l=ax.length(),a=Math.min((i-st.k0+2)*.34,1.5)*st.enroule;if(l>1e-3){const mx=Math.atan2(l,d.dot(c_));d.applyAxisAngle(ax.divideScalar(l),Math.min(a,mx))}}
   {const m=M[j];if(m.ref>.02)d.addScaledVector(m.rn,m.ref*.7).normalize()}
   const K=(330-225*w)*ton*ton+9,z=.62+.12*(1-w),C=2*z*Math.sqrt(K),p=P[j],u=U[j],up=U[i],o_=P[i];
   // muscle, amorti par rapport à la vertèbre précédente, un peu d'air, et le poids que le tonus ne porte pas
   const tx=o_.x+d.x*TL-p.x,ty=o_.y+d.y*TL-p.y,tz=o_.z+d.z*TL-p.z;
   u.x+=(tx*K-(u.x-up.x)*C-u.x*1.1)*h;u.y+=(ty*K-(u.y-up.y)*C-u.y*1.1-G*(1-ton*.93)*.55)*h;u.z+=(tz*K-(u.z-up.z)*C-u.z*1.1)*h;
   p.x+=u.x*h;p.y+=u.y*h;p.z+=u.z*h}
  for(const m of M)m.s=0;
  for(let it=0;it<5;it++){
   for(let i=0;i<TN;i++){const a=P[i],b=P[i+1],wa=W(i),wb=W(i+1);c_.subVectors(b,a);const l=c_.length()||1e-6,f=(l-TL)/l/(wa+wb);a.addScaledVector(c_,f*wa);b.addScaledVector(c_,-f*wb)}
   // une vertèbre ne plie pas à plus de 55 degrés
   for(let i=1;i<TN;i++){const a=P[i-1],b=P[i+1];c_.subVectors(b,a);const l=c_.length()||1e-6,m=TL*1.774;if(l<m){const f=(m-l)/l*.4;b.addScaledVector(c_,f);if(i>1)a.addScaledVector(c_,-f*.4)}}
   if(it%2==0)for(let i=1;i<N;i++){monde(i,P[i],RA(i),1);if(P[i].y<Y[i]+RA(i))contact(i,0,1,0,Y[i]+RA(i)-P[i].y,.32,'sol',0);
    // le milieu du segment touche aussi : un angle de meuble ne passe pas entre deux vertèbres
    if(i>1){c_.addVectors(P[i],P[i-1]).multiplyScalar(.5);const m=c_.clone(),x=P[i].x,y=P[i].y,z=P[i].z;for(const b of bo)if(!b.saute)boiteMi(i,b,m);for(const c of ge)capMi(i,c,m)}}}
  // le bout ne s'étire jamais, même coincé
  for(let i=0;i<TN;i++){c_.subVectors(P[i+1],P[i]);const l=c_.length()||1e-6;if(Math.abs(l-TL)>TL*.02)P[i+1].copy(P[i]).addScaledVector(c_,TL/l)}
  const i_=1/h;for(let i=0;i<N;i++){U[i].subVectors(P[i],Q[i]).multiplyScalar(i_);const l=U[i].length();if(l>16)U[i].multiplyScalar(16/l);if(i<TN)D[i].subVectors(P[i+1],P[i]).normalize()}}
 if(st.choc>1.1){const i=st.ou,m=M[i];if((m.son||0)<=0){m.son=.16;ctx.coup?.(P[i].x,P[i].y,P[i].z,st.choc,st.quoi)}}for(const m of M)m.son-=dt;
 return st};
const pousseMi=(i,nx,ny,nz,pen)=>{const a=P[i-1],b=P[i],f=i>2?.6:0,g=i>2?1.3:1.9;a.x+=nx*pen*f;a.y+=ny*pen*f;a.z+=nz*pen*f;b.x+=nx*pen*g;b.y+=ny*pen*g;b.z+=nz*pen*g;const m=M[i];m.t=0;m.n.set(nx,ny,nz)};
function boiteMi(i,b,p){const r=RA(i);if(p.x<b.x0-r||p.x>b.x1+r||p.y<b.y0-r||p.y>b.y1+r||p.z<b.z0-r||p.z>b.z1+r)return;const cx=cl(p.x,b.x0,b.x1),cy=cl(p.y,b.y0,b.y1),cz=cl(p.z,b.z0,b.z1),dx=p.x-cx,dy=p.y-cy,dz=p.z-cz,l=Math.hypot(dx,dy,dz);if(l>1e-6&&l<r)pousseMi(i,dx/l,dy/l,dz/l,(r-l)*.7);if(l<1e-6){const e=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z,b.y1-p.y,b.y0>.15?p.y-b.y0:99];let j=0;for(let k=1;k<6;k++)if(e[k]<e[j])j=k;if(e[j]<.09)pousseMi(i,j==0?-1:j==1?1:0,j==4?1:j==5?-1:0,j==2?-1:j==3?1:0,e[j]*.7)}if(l<r)M[i].mince=b.x1-b.x0<.7&&b.z1-b.z0<.7?1:0}
function capMi(i,c,p){b_.subVectors(c.b,c.a);const u=cl(a_.subVectors(p,c.a).dot(b_)/(b_.lengthSq()||1),0,1);n_.copy(p).sub(c.a).addScaledVector(b_,-u);const l=n_.length(),R=c.r+RA(i);if(l<R&&l>1e-5){pousseMi(i,n_.x/l,n_.y/l,n_.z/l,Math.min(R-l,.05)*.6);M[i].mince=1}}
return st};
