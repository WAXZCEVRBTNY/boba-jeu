/* ============================================================================
   LE CORPS DE BOBA QUAND ELLE PERD LE CONTRÔLE
   Un squelette de points reliés par des os, des articulations à butées et des muscles plus ou moins tendus.
   Tant qu'il est actif, il commande les os ; l'animation reprend peu à peu la main quand elle se relève.
   Tout est en unités du monde (4 = 1 m, 39 = la pesanteur).
   RAGDOLL(ctx) rend :
     on              actif ou non
     part(o)         o : {v:[x,y,z] vitesse, tourne:[x,y,z] rotation en rad/s, mou: durée sans tonus}
     tick(dt,t)      une fois par image, avant la pose
     os(n)           position et rotation voulues pour l'os n, dans le repère de la chatte, ou null
     w               part du ragdoll dans la pose (1 : tout, 0 : rien)
     mesure          choc le plus fort, durée, tours : pour décider de la suite
   ============================================================================ */
window.RAGDOLL=function(ctx){
const{THREE,R,S,cat,pos,solides,dyn}=ctx,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),G=39,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(x,a,b)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ---------- 1. Points : [nom, rayon, inverse de la masse] ---------- */
const N=[['hips',.2,.22],['spine',.2,.22],['chest',.2,.22],['neck',.12,.4],['head',.19,.4],['nez',.05,1.6],['orL',.05,1.8],['orR',.05,1.8]];
for(const k of['L','R'])N.push(['fu'+k,.1,.7],['fl'+k,.06,1.3],['fp'+k,.05,1.7],['pa'+k,.045,2],['hu'+k,.12,.6],['hl'+k,.08,1.1],['hm'+k,.05,1.6],['hp'+k,.045,2]);
const n=N.length,ID={},P=new Float64Array(n*3),Q=new Float64Array(n*3),U=new Float64Array(n*3),L0=new Float64Array(n*3),RA=N.map(q=>q[1]),W=N.map(q=>q[2]),TC=new Uint8Array(n);
N.forEach((q,i)=>ID[q[0]]=i);
const TORSE=[ID.hips,ID.spine,ID.chest],TETE=[ID.head,ID.nez,ID.orL,ID.orR],MEMBRES=[];for(const k of['L','R'])for(const m of['fl','fp','pa','hl','hm','hp'])MEMBRES.push(ID[m+k]);
// repos : l'avant se rapporte au poitrail, l'arrière au bassin
const AV=N.map(([k])=>/^(fu|fl|fp|pa|neck|head|nez|or|chest)/.test(k));

/* ---------- 2. Liens : [a, b, mini, maxi, raideur], en part de la longueur au départ ---------- */
const E=[],lien=(a,b,mi=1,ma=1,k=1)=>E.push([ID[a],ID[b],mi,ma,k,0]);
lien('hips','spine');lien('spine','chest');lien('chest','neck');lien('neck','head');
// le dos plie, mais ne se casse pas
lien('hips','chest',.66,1.02);lien('spine','neck',.7,1.06);lien('chest','head',.62,1.12);
for(const[a,b]of[['head','nez'],['head','orL'],['head','orR'],['nez','orL'],['nez','orR'],['orL','orR']])lien(a,b);
lien('nez','chest',.55,1.15);lien('orL','chest',.7,1.22);lien('orR','chest',.7,1.22);
lien('fuL','fuR');lien('huL','huR');
for(const k of['L','R']){lien('fu'+k,'chest');lien('hu'+k,'hips');lien('fu'+k,'spine',.9,1.1);lien('hu'+k,'spine',.92,1.08);lien('fu'+k,'neck',.75,1.2);
 lien('fu'+k,'fl'+k);lien('fl'+k,'fp'+k);lien('fp'+k,'pa'+k);lien('hu'+k,'hl'+k);lien('hl'+k,'hm'+k);lien('hm'+k,'hp'+k)}
// la torsion du dos : chaque épaule garde ses distances avec chaque hanche
for(const a of['L','R'])for(const b of['L','R'])lien('fu'+a,'hu'+b,.72,1.1);
// butées des articulations, en longueur absolue des deux os
const B=[],butee=(a,b,c,mi,ma)=>B.push([ID[a],ID[b],ID[c],mi,ma,0,0]);
for(const k of['L','R']){butee('fu'+k,'fl'+k,'fp'+k,.5,.985);butee('fl'+k,'fp'+k,'pa'+k,.62,1);butee('hu'+k,'hl'+k,'hm'+k,.45,.97);butee('hl'+k,'hm'+k,'hp'+k,.5,.97)}

/* ---------- 3. État ---------- */
const fr={v:0,pt:0,m:0,q:''},rd={on:0,w:0,t:0,mesure:{choc:0,tours:0,duree:0,coups:0},frot:fr}; // frot : ce qui glisse pendant l'image (vitesse, nombre de points du corps, contre quoi)
let mou=.5,ph=0,tPh=0,air=0,leve=0,sonT=0,boites=[],vit=0,haut=1,roulis=0;
const A=V(),B_=V(),C=V(),D=V(),X=V(),Y=V(),Z=V(),M=new THREE.Matrix4(),QH=new THREE.Quaternion(),QC=new THREE.Quaternion(),QT=new THREE.Quaternion(),QI=new THREE.Quaternion(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion();
const lit=(v,i,a=P)=>v.set(a[i*3],a[i*3+1],a[i*3+2]);
// repère d'un segment du tronc : direction avant, puis d'une épaule (ou hanche) à l'autre ; rapporté au repos
const base=(av,la,o)=>{Z.copy(av).normalize();X.copy(la).addScaledVector(Z,-la.dot(Z)).normalize();Y.crossVectors(Z,X);return o.setFromRotationMatrix(M.makeBasis(X,Y,Z))};
const R0={h:base(A.subVectors(R.spine,R.hips),B_.subVectors(R.huL,R.huR),new THREE.Quaternion()).invert(),c:base(A.subVectors(R.chest,R.spine),B_.subVectors(R.fuL,R.fuR),new THREE.Quaternion()).invert(),t:null};
const NEZ=V(0,-.06,.2),OR=s=>V(s*.13,.1,-.02);R0.t=base(A.copy(NEZ),B_.set(1,0,0),new THREE.Quaternion()).invert();
const reperes=()=>{base(lit(A,ID.spine).sub(lit(C,ID.hips)).clone(),lit(B_,ID.huL).sub(lit(D,ID.huR)).clone(),QH).multiply(R0.h);base(lit(A,ID.chest).sub(lit(C,ID.spine)).clone(),lit(B_,ID.fuL).sub(lit(D,ID.fuR)).clone(),QC).multiply(R0.c)};

function part(o={}){
 if(rd.on&&rd.w>.6){// déjà par terre : une nouvelle bourrade
  if(o.v)for(let i=0;i<n;i++){U[i*3]+=o.v[0];U[i*3+1]+=o.v[1];U[i*3+2]+=o.v[2]}return}
 cat.updateMatrixWorld();const qTete=ctx.quat.head;
 for(let i=0;i<n;i++){const k=N[i][0];
  if(k=='nez')A.copy(NEZ).applyQuaternion(qTete).add(pos.head);else if(k=='orL'||k=='orR')A.copy(OR(k=='orL'?1:-1)).applyQuaternion(qTete).add(pos.head);
  else if(k[0]=='p')A.set((k=='paL'?1:-1)*.122,.05,.43).sub(R['fp'+k[2]]).applyQuaternion(ctx.quat['fp'+k[2]]).add(pos['fp'+k[2]]);else A.copy(pos[k]);
  L0[i*3]=A.x;L0[i*3+1]=A.y;L0[i*3+2]=A.z;cat.localToWorld(A);P[i*3]=A.x;P[i*3+1]=Math.max(RA[i]*.6,A.y);P[i*3+2]=A.z}
 // elle entrait déjà un peu dans le mur : tout le corps recule d'abord, sans prendre de vitesse
 if(o.n){let d=0;for(let i=0;i<n;i++)for(const b of solides){if(b.fin||b.y0>P[i*3+1]||b.y1<P[i*3+1])continue;const x=P[i*3],z=P[i*3+2],r=RA[i];if(x<b.x0-r||x>b.x1+r||z<b.z0-r||z>b.z1+r)continue;const q=o.n[0]>0?b.x1+r-x:o.n[0]<0?x-b.x0+r:o.n[1]>0?b.z1+r-z:z-b.z0+r;if(q<1.4)d=Math.max(d,q)}for(let i=0;i<n;i++){P[i*3]+=o.n[0]*d;P[i*3+2]+=o.n[1]*d}}
 const v=o.v||[0,0,0],w=o.tourne||[0,0,0],cx=(P[0]+P[6])/2,cy=(P[1]+P[7])/2,cz=(P[2]+P[8])/2;
 for(let i=0;i<n;i++){const x=P[i*3]-cx,y=P[i*3+1]-cy,z=P[i*3+2]-cz;U[i*3]=v[0]+w[1]*z-w[2]*y;U[i*3+1]=v[1]+w[2]*x-w[0]*z;U[i*3+2]=v[2]+w[0]*y-w[1]*x}
 for(const e of E)e[5]=Math.hypot(P[e[0]*3]-P[e[1]*3],P[e[0]*3+1]-P[e[1]*3+1],P[e[0]*3+2]-P[e[1]*3+2]);
 // le dos : longueurs au repos, pour que la butée ne dépende pas de la foulée en cours
 for(const e of E)if(e[2]<1){const a=N[e[0]][0],b=N[e[1]][0];if(R[a]&&R[b]&&a!='head'&&b!='head')e[5]=R[a].distanceTo(R[b])}
 const d=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]);for(const b of B)b[5]=d(b[0],b[1])+d(b[1],b[2]);
 // la pose de course est ramenée dans les butées avant de lancer le mouvement : pas de détente parasite
 for(let k=0;k<14;k++)liens();
 Object.assign(rd,{on:1,w:1,t:0});rd.mesure={choc:o.choc||0,tours:0,duree:0,coups:0};mou=o.mou??.55;ph=0;tPh=0;air=0;leve=0;roulis=0;haut=1;vit=Math.hypot(...v)}

// torsion : le dos se vrille jusqu'à une butée, la tête aussi ; au-delà, chaque moitié est ramenée vers l'autre sans gagner de vitesse
const ARR=[],AVA=[],CRA=[ID.nez,ID.orL,ID.orR];N.forEach(([k],i)=>{if(/^(hu|hl|hm|hp)[LR]/.test(k))ARR.push(i);else if(/^(fu|fl|fp|pa)/.test(k)||i>=ID.nez&&i<=ID.orR)AVA.push(i)});
const vrille=(L,o,ax,w)=>{const c=Math.cos(w),q=Math.sin(w),k=1-c;for(const T of[P,Q]){const cx=P[o*3],cy=P[o*3+1],cz=P[o*3+2];for(const i of L){const x=T[i*3]-cx,y=T[i*3+1]-cy,z=T[i*3+2]-cz,d=(x*ax.x+y*ax.y+z*ax.z)*k;T[i*3]=cx+x*c+(ax.y*z-ax.z*y)*q+ax.x*d;T[i*3+1]=cy+y*c+(ax.z*x-ax.x*z)*q+ax.y*d;T[i*3+2]=cz+z*c+(ax.x*y-ax.y*x)*q+ax.z*d}}};
const QTe=new THREE.Quaternion(),tU=V(),tV=V(),tA=V(),tC=V();
const angle=(u,v,ax)=>{u.addScaledVector(ax,-u.dot(ax));v.addScaledVector(ax,-v.dot(ax));return Math.atan2(tC.crossVectors(u,v).dot(ax),u.dot(v))};
const torsion=()=>{reperes();tA.set(P[6]-P[0],P[7]-P[1],P[8]-P[2]).normalize();let a=angle(tU.set(0,1,0).applyQuaternion(QH),tV.set(0,1,0).applyQuaternion(QC),tA),e=Math.abs(a)-.6;
 if(e>0){const w=Math.sign(a)*Math.min(e,.5)*.5;vrille(ARR,0,tA,w);vrille(AVA,2,tA,-w)}
 // la tête, autour de l'axe du cou
 base(lit(A,ID.nez).sub(lit(C,ID.head)).clone(),lit(B_,ID.orL).sub(lit(D,ID.orR)).clone(),QTe).multiply(R0.t);tA.set(P[12]-P[9],P[13]-P[10],P[14]-P[11]).normalize();a=angle(tU.set(1,0,0).applyQuaternion(QC),tV.set(1,0,0).applyQuaternion(QTe),tA);e=Math.abs(a)-1;if(e>0)vrille(CRA,4,tA,-Math.sign(a)*Math.min(e,.5)*.8);
 // et le menton ne passe pas derrière la nuque
 tU.set(0,0,1).applyQuaternion(QC);tV.set(0,0,1).applyQuaternion(QTe);const c=tU.dot(tV);if(c<.1){tA.crossVectors(tV,tU);const l=tA.length();if(l>1e-4)vrille(CRA,4,tA.divideScalar(l),Math.min(.4,(.1-c)*.6))}};

/* ---------- 4. Un sous-pas ---------- */
function touche(i,nx,ny,nz,pen,mu,h,quoi){const k=i*3;P[k]+=nx*pen;P[k+1]+=ny*pen;P[k+2]+=nz*pen;
 const vn=U[k]*nx+U[k+1]*ny+U[k+2]*nz,trop=pen-Math.max(0,-vn*h)-.003;if(trop>0){Q[k]+=nx*trop;Q[k+1]+=ny*trop;Q[k+2]+=nz*trop}
 // frottement : le glissement du sous-pas est rogné selon l'appui
 let dx=P[k]-Q[k],dy=P[k+1]-Q[k+1],dz=P[k+2]-Q[k+2];const dn=dx*nx+dy*ny+dz*nz;dx-=dn*nx;dy-=dn*ny;dz-=dn*nz;const l=Math.hypot(dx,dy,dz);if(l>1e-9){const f=Math.min(1,mu*(pen+(TC[i]?0:G*h*h))/l);P[k]-=dx*f;P[k+1]-=dy*f;P[k+2]-=dz*f;if(i<16){const vs=l*(1-f)/h;if(vs>fr.v){fr.v=vs;fr.q=quoi}if(vs>.2&&!(fr.m>>i&1)){fr.m|=1<<i;fr.pt++}}}
 TC[i]=1;if(vn<-.6){REB.push(i,nx,ny,nz,-vn);if(-vn>1.6&&i<16&&sonT<=0){sonT=.09;rd.mesure.coups++;ctx.coup?.(P[k],P[k+1],P[k+2],-vn,quoi,i)}}}
const liens=()=>{
  for(const e of E){const a=e[0]*3,b=e[1]*3,dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,c=clamp(l,e[5]*e[2],e[5]*e[3]);if(c==l)continue;const wa=W[e[0]],wb=W[e[1]],f=(l-c)/l/(wa+wb)*e[4];P[a]+=dx*f*wa;P[a+1]+=dy*f*wa;P[a+2]+=dz*f*wa;P[b]-=dx*f*wb;P[b+1]-=dy*f*wb;P[b+2]-=dz*f*wb}
  for(const e of B){const a=e[0]*3,b=e[2]*3,dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,c=clamp(l,e[5]*e[3],e[5]*e[4]);if(c==l)continue;const wa=W[e[0]],wb=W[e[2]],f=(l-c)/l/(wa+wb)*.8;P[a]+=dx*f*wa;P[a+1]+=dy*f*wa;P[a+2]+=dz*f*wa;P[b]-=dx*f*wb;P[b+1]-=dy*f*wb;P[b+2]-=dz*f*wb}};
const REB=[],EP=[ID.fuL,ID.fuR,ID.huL,ID.huR];
function pas(h,t){REB.length=0;TC.fill(0);
 const om_=ph==0?2.6:ph==1?9:lerp(10,19,ss(leve,0,.5)),o2=om_*om_*h*h,oa=1.8*om_*h*h;
 for(let i=0;i<n*3;i++){Q[i]=P[i]}for(let i=0;i<n;i++){U[i*3+1]-=G*h;P[i*3]+=U[i*3]*h;P[i*3+1]+=U[i*3+1]*h;P[i*3+2]+=U[i*3+2]*h}
 // muscles : chaque point est rappelé vers sa place sur le tronc ; le tronc encaisse la réaction
 reperes();let rx=0,ry=0,rz=0;for(let i=3;i<n;i++){const av=AV[i],o=av?ID.chest:ID.hips,q=av?QC:QH,b=av?R.chest:R.hips;const k=N[i][0];
  if(k=='nez'||k[0]=='o')continue;const r=k[0]=='p'?A.set((k=='paL'?1:-1)*.122,.05,.43):k=='head'?A.subVectors(R.head,R.neck).multiplyScalar(.6).add(R.neck):A.copy(R[k]);
  // en l'air ou sur le dos, elle pédale
  if(ph<2&&i>7&&/^(fp|pa|hm|hp)/.test(k)){const s=k[2]=='L'?0:Math.PI,g=k[0]=='h'?1.7:0,am=ph==0?.07:.13;r.z+=am*Math.sin(t*15+s+g);r.y+=am*.8*Math.max(0,Math.cos(t*15+s+g))+(haut<.2?.14:0)}
  r.sub(b).applyQuaternion(q).add(lit(B_,o));const kk=i<8?1.7:1;for(let a=0;a<3;a++){const d=((r.getComponent(a)-P[i*3+a])*o2-(U[i*3+a]-U[o*3+a])*oa)*kk;P[i*3+a]+=d;const m=d/W[i];a==0?rx-=m:a==1?ry-=m:rz-=m}}
 {const s=3/W[0];for(const i of TORSE){P[i*3]+=rx/s;P[i*3+1]+=ry/s;P[i*3+2]+=rz/s}}
 // réflexe : elle cherche à remettre le ventre vers le sol, en l'air surtout
 {Y.set(0,1,0).applyQuaternion(QH);D.set(0,1,0).applyQuaternion(QC);haut=(Y.y+D.y)/2;const f=ph==0?(air>.1?30:3):ph==1?120:150;if(haut<.93){Z.subVectors(lit(A,ID.chest),lit(C,ID.hips)).normalize();
   // autour de l'axe du dos seulement : elle se vrille, elle ne fait pas la roue
   X.addVectors(Y,D).normalize();const up=B_.set(0,1,0).addScaledVector(Z,-Z.y).normalize(),s=C.crossVectors(X,up).dot(Z),c=X.dot(up),a=Math.atan2(s,c);let om=0,rr=0;for(const i of EP){const x=P[i*3]-P[3],y=P[i*3+1]-P[4],z=P[i*3+2]-P[5];om+=(y*U[i*3+2]-z*U[i*3+1])*Z.x+(z*U[i*3]-x*U[i*3+2])*Z.y+(x*U[i*3+1]-y*U[i*3])*Z.z;rr+=x*x+y*y+z*z-(x*Z.x+y*Z.y+z*Z.z)**2}om/=rr||1;const w=clamp(Math.abs(a)>2.9&&!roulis?(roulis=Math.random()<.5?1:-1,roulis*3):Math.abs(a)>2.6&&roulis?roulis*3:a,-2.4,2.4)*f*h*h-om*Math.min(1,(ph==0?.4:14)*h)*h;
   lit(C,ID.spine);const cx=C.x,cy=C.y,cz=C.z,zx=Z.x,zy=Z.y,zz=Z.z;for(let i=0;i<n;i++){const x=P[i*3]-cx,y=P[i*3+1]-cy,z=P[i*3+2]-cz;P[i*3]+=(zy*z-zz*y)*w;P[i*3+1]+=(zz*x-zx*z)*w;P[i*3+2]+=(zx*y-zy*x)*w}}else roulis=0}
 // en se relevant, le tronc remonte à sa hauteur
 if(ph==2){const y=lerp(.3,.62,ss(leve,.05,.5));for(const i of TORSE){const d=((y-P[i*3+1])*300-U[i*3+1]*26)*h*h+G*h*h*.9;if(P[i*3+1]<y&&d>0)P[i*3+1]+=d}}
 for(let it=0;it<5;it++){
  liens();
  // les pattes ne traversent pas le ventre
  if(it%2==0){const hx=P[0],hy=P[1],hz=P[2],vx=P[6]-hx,vy=P[7]-hy,vz=P[8]-hz,vv=vx*vx+vy*vy+vz*vz||1e-6;for(const i of MEMBRES){const x=P[i*3]-hx,y=P[i*3+1]-hy,z=P[i*3+2]-hz,u=clamp((x*vx+y*vy+z*vz)/vv,-.1,1.15),dx=x-vx*u,dy=y-vy*u,dz=z-vz*u,l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;if(l<.15){const f=(.15-l)/l*.7;P[i*3]+=dx*f;P[i*3+1]+=dy*f;P[i*3+2]+=dz*f}}}
  // le monde
  for(let i=0;i<n;i++){const k=i*3,r=RA[i]*(ph==2&&i<3?lerp(1,.7,ss(leve,.2,.6)):1);
   for(const b of boites){const x=P[k],y=P[k+1],z=P[k+2];if(x<b.x0-r||x>b.x1+r||z<b.z0-r||z>b.z1+r||y<b.y0-r||y>b.y1+r)continue;const cx=clamp(x,b.x0,b.x1),cy=clamp(y,b.y0,b.y1),cz=clamp(z,b.z0,b.z1);let dx=x-cx,dy=y-cy,dz=z-cz,l=Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(l<1e-6){const o=[x-b.x0,b.x1-x,b.y1-y,z-b.z0,b.z1-z];let j=0;for(let q=1;q<5;q++)if(o[q]<o[j])j=q;touche(i,j==0?-1:j==1?1:0,j==2?1:0,j==3?-1:j==4?1:0,o[j]+r,.3,h,'mur')}
    else if(l<r)touche(i,dx/l,dy/l,dz/l,r-l,.3,h,dy>l*.7?'dessus':'mur')}
   const g=ctx.sol?ctx.sol(P[k],P[k+2]):0;if(P[k+1]<g+r)touche(i,0,1,0,g+r-P[k+1],i<5?MU:MU*(ph==2?3:1.4),h,'sol')}}
 torsion();
 const i_=1/h,am=Math.exp(-h*(ph==2?5:ph==1?1.6:.5));for(let i=0;i<n*3;i++)U[i]=clamp((P[i]-Q[i])*i_*am,-14,14);
 // rebond, une fois par contact
 for(let j=0;j<REB.length;j+=5){const k=REB[j]*3,nx=REB[j+1],ny=REB[j+2],nz=REB[j+3],v=REB[j+4],u=U[k]*nx+U[k+1]*ny+U[k+2]*nz,e=REB[j]<5?.3:.12;if(u<v*e){const d=v*e-u;U[k]+=nx*d;U[k+1]+=ny*d;U[k+2]+=nz*d}}}
let MU=.3;

/* ---------- 5. Une image ---------- */
function tick(dt,t){if(!rd.on||!(dt>0))return;fr.v=0;fr.pt=0;fr.m=0;const m=rd.mesure;rd.t+=dt;tPh+=dt;sonT-=dt;m.duree=rd.t;
 const cx=(P[0]+P[6])/2,cz=(P[2]+P[8])/2;MU=ctx.glisse(cx,cz)?.2:.62;boites=solides.filter(b=>b.x1>cx-2.4&&b.x0<cx+2.4&&b.z1>cz-2.4&&b.z0<cz+2.4&&b.y0<3.4&&b.y1>.02&&!b.fin);
 // objets et personnes : elle les bouscule (corps cinématiques de la chatte), ils la freinent
 for(const d of dyn){if(d.gone||d.b.mass<=0)continue;const p=d.b.position,x=p.x-cx,z=p.z-cz;if(x*x+z*z>4)continue;const r=Math.min(.4,d.b.boundingRadius*.7);for(const i of[0,1,2,4]){const dx=P[i*3]-p.x,dy=P[i*3+1]-p.y,dz=P[i*3+2]-p.z,l=Math.hypot(dx,dy,dz);if(l>r+RA[i]||l<1e-5)continue;const nx=dx/l,nz=dz/l,vn=(U[i*3]-d.b.velocity.x)*nx+(U[i*3+2]-d.b.velocity.z)*nz;if(vn<0){const f=-vn*d.b.mass/(d.b.mass+4);for(const j of TORSE){U[j*3]+=nx*f*.6;U[j*3+2]+=nz*f*.6}d.b.wakeUp()}}}
 for(const c of ctx.gens()){for(const i of[0,1,2,4]){A.set(P[i*3],P[i*3+1],P[i*3+2]);B_.subVectors(c.b,c.a);const u=clamp(C.subVectors(A,c.a).dot(B_)/(B_.lengthSq()||1),0,1);D.copy(c.a).addScaledVector(B_,u).sub(A).negate();const l=D.length(),r=c.r+RA[i]*.8;if(l<r&&l>1e-5){D.divideScalar(l);const vn=U[i*3]*D.x+U[i*3+1]*D.y+U[i*3+2]*D.z;P[i*3]+=D.x*(r-l);P[i*3+2]+=D.z*(r-l);if(vn<0){U[i*3]-=D.x*vn*1.2;U[i*3+2]-=D.z*vn*1.2;if(vn<-1.8&&sonT<=0){sonT=.2;m.coups++;m.choc=Math.max(m.choc,-vn);ctx.coup?.(A.x,A.y,A.z,-vn,'jambe',i)}}}}}
 for(const[i,id]of[[2,'t'],[0,'h'],[4,'e']]){const q=ctx.porte?.(P[i*3],P[i*3+2],RA[i],id,dt);if(q){U[i*3]+=q[0];U[i*3+2]+=q[1]}}
 const ns=Math.max(1,Math.ceil(dt/.0042)),h=dt/ns;for(let i=0;i<ns;i++)pas(h,t);
 for(let i=0;i<n*3;i++)if(!Number.isFinite(P[i])){rd.on=0;rd.w=0;rd.casse=(rd.casse||0)+1;return}
 let e=0;for(const i of TORSE)e+=Math.hypot(U[i*3],U[i*3+1],U[i*3+2])/3;vit+=(e-vit)*(1-Math.exp(-dt*12));rd.vit=vit;rd.haut=haut;const appui=TC[0]|TC[1]|TC[2]|TC[4];air=appui?0:air+dt;
 // phases : molle, puis elle se débat pour se remettre sur ses pattes, puis elle se relève
 if(ph==0&&(rd.t>mou&&(vit<2.2||rd.t>mou+.9))){ph=1;tPh=0}
 if(ph==1&&(haut>.72&&vit<1.7&&tPh>.12||tPh>1.15)){ph=2;tPh=0}
 if(ph==2){leve+=dt;rd.w=1-ss(leve,.34,.86);if(leve>=.86){rd.on=0;rd.w=0;ctx.debout?.(m)}}rd.ph=ph;
 // la chatte suit son tronc
 reperes();A.set(0,0,1).applyQuaternion(QH).add(B_.set(0,0,1).applyQuaternion(QC));const l=Math.hypot(A.x,A.z);if(l>.25){const a=Math.atan2(A.x,A.z),d=Math.atan2(Math.sin(a-S.yaw),Math.cos(a-S.yaw));S.yaw+=d*Math.min(1,ss(l,.25,1.2)*(1-Math.exp(-dt*30)))}
 const x=(P[0]+P[6])/2,z=(P[2]+P[8])/2;S.x=x+Math.sin(S.yaw)*.135;S.z=z+Math.cos(S.yaw)*.135;
 // rotations des os
 const Lo=ctx.local;QI.setFromAxisAngle(Y.set(0,1,0),-S.yaw);const co=Math.cos(S.yaw),si=Math.sin(S.yaw),loc=(i,o)=>{const X_=P[i*3]-S.x,Z_=P[i*3+2]-S.z;return o.set(X_*co-Z_*si,P[i*3+1]-(S.y||0),X_*si+Z_*co)};
 for(const k in O)if(ID[k]!=null)loc(ID[k],O[k].p);
 O.hips.q.copy(QI).multiply(QH);O.chest.q.copy(QI).multiply(QC);O.spine.q.copy(O.hips.q).slerp(O.chest.q,.5);
 base(lit(A,ID.nez).sub(lit(C,ID.head)).clone(),lit(B_,ID.orL).sub(lit(D,ID.orR)).clone(),QT).multiply(R0.t);O.head.q.copy(QI).multiply(QT);
 O.neck.q.copy(tourne('neck','head',O.chest.q,A.subVectors(O.head.p,O.neck.p)));
 for(const k of['L','R']){O['fu'+k].q.copy(tourne('fu'+k,'fl'+k,O.chest.q,A.subVectors(O['fl'+k].p,O['fu'+k].p)));O['fl'+k].q.copy(tourne('fl'+k,'fp'+k,O['fu'+k].q,A.subVectors(O['fp'+k].p,O['fl'+k].p)));
  loc(ID['pa'+k],PT);O['fp'+k].q.copy(tourne('fp'+k,null,O['fl'+k].q,A.subVectors(PT,O['fp'+k].p),k=='L'?1:-1));
  O['hu'+k].q.copy(tourne('hu'+k,'hl'+k,O.hips.q,A.subVectors(O['hl'+k].p,O['hu'+k].p)));O['hl'+k].q.copy(tourne('hl'+k,'hm'+k,O['hu'+k].q,A.subVectors(O['hm'+k].p,O['hl'+k].p)));O['hm'+k].q.copy(tourne('hm'+k,'hp'+k,O['hl'+k].q,A.subVectors(O['hp'+k].p,O['hm'+k].p)));O['hp'+k].q.copy(O['hm'+k].q)}}
const PT=V(),O={};for(const[k]of N)if(R[k])O[k]={p:V(),q:new THREE.Quaternion()};
// plus petite rotation qui amène l'os, tel que son parent le porte, dans la direction voulue
const tourne=(a,b,pq,dir,s)=>{(b?C.copy(R[b]):C.set(s*.122,.05,.43)).sub(R[a]).normalize().applyQuaternion(pq);D.copy(dir).normalize();return q1.setFromUnitVectors(C,D).multiply(q2.copy(pq))};
return Object.assign(rd,{part,tick,os:k=>O[k]||null,points:P,vitesses:U,noms:N.map(q=>q[0]),arrete(){rd.on=0;rd.w=0}})};
