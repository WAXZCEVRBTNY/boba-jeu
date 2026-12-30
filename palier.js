/* ============================================================================
   LE PALIER ET L'ESCALIER DE L'IMMEUBLE DE BOBA
   Relevé au mètre près sur deux vidéos (4,03 unités = 1 m, l'appartement s'arrête à x = -26).
   Repère du relevé : X vers la cage d'escalier, Z vers la porte du fond ; gx/gz le convertissent en unités du jeu.
   creePalier(ctx) construit le décor et rend une petite interface (porte, minuterie, sol des marches) au jeu.
   ============================================================================ */
window.creePalier=function(ctx){
const{THREE,scene,add,std,tex,photo,creuse,solid,walls,mergeGeometries,RoundedBoxGeometry,brass,glassM,ironT,sky,snd,noise}=ctx;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{lerp,clamp,smoothstep}=THREE.MathUtils,PI=Math.PI;
let gr=41;const al=()=>(gr=(gr*16807)%2147483647)/2147483647,ale=(a,b)=>a+al()*(b-a);

/* ---------- 1. Relevé ---------- */
const M=4.03,gx=X=>-26.45+(X-.7)*M,gz=Z=>9.44+(Z-.495)*M;
const NM=17,h=2/3,F=NM*h;               // 17 marches de 16,5 cm : 2,81 m d'un palier à l'autre
const XO=gx(-.317),XE=gx(.965),XW=gx(2.61),XD=-26.45,ZA=4.06,ZN=gz(.53),ZF=gz(3.85),ZP=ZN+.2,XP0=gx(.65),XP1=gx(.955),HC=10; // murs, piliers, plafond
const JO={x0:.965,x1:1.69,z0:1.335,z1:2.725,r0:.07,r1:.24};   // le jour central
// nez de marche côté mur, de haut en bas (0 = bord du palier)
const NEZ=[[1.05,.53],[1.28,.53],[1.6,.53],[2.04,.53],[2.61,.75],[2.61,1.116],[2.61,1.497],[2.61,1.837],[2.61,2.149],[2.61,2.465],[2.61,2.755],[2.61,3.068],[2.61,3.439],[2.05,3.85],[1.6,3.85],[1.3,3.85],[1,3.85]].map(([a,b])=>[gx(a),gz(b)]);
const COINS=[[3,[XW,ZN]],[12,[XW,ZF]]]; // angles de la cage : dans la marche 4 et dans la marche 13

/* ---------- 2. Contour du jour : une courbe continue, abscisse en unités ---------- */
function contour(o,d=0){const x0=gx(o.x0)+d,x1=gx(o.x1)-d,z0=gz(o.z0)+d,z1=gz(o.z1)-d,r0=Math.max(.16,o.r0*M-d*.3),r1=o.r1*M-d*.6,P=[],q=PI/4;
 const arc=(cx,cz,r,a,b)=>P.push({L:Math.abs(b-a)*r,f:u=>{const t=a+(b-a)*u,c=Math.cos(t),s=Math.sin(t);return[cx+c*r,cz+s*r,-c,-s]}}),lig=(ax,az,bx,bz,nx,nz)=>P.push({L:Math.hypot(bx-ax,bz-az),f:u=>[lerp(ax,bx,u),lerp(az,bz,u),nx,nz]});
 // volée : du coin proche du palier au coin du fond, par la fenêtre
 arc(x0+r0,z0+r0,r0,-3*q,-2*q);lig(x0+r0,z0,x1-r1,z0,0,1);arc(x1-r1,z0+r1,r1,-2*q,0);lig(x1,z0+r1,x1,z1-r1,-1,0);arc(x1-r1,z1-r1,r1,0,2*q);lig(x1-r1,z1,x0+r0,z1,0,-1);arc(x0+r0,z1-r0,r0,2*q,3*q);
 const n=P.length;arc(x0+r0,z1-r0,r0,3*q,4*q);lig(x0,z1-r0,x0,z0+r0,1,0);arc(x0+r0,z0+r0,r0,-4*q,-3*q); // bord du palier, du fond vers la porte
 const S=[0];for(const p of P)S.push(S.at(-1)+p.L);
 return{L:S[n],T:S.at(-1),at(s){let i=0;while(i<P.length-1&&s>S[i+1])i++;return P[i].f(clamp((s-S[i])/(P[i].L||1),0,1))}}}
const cL=contour(JO),cR=contour(JO,.08*M),dS=cL.L/16;            // limon ; rampe et balustres à 8 cm dans le vide
// point de la rampe correspondant à une abscisse du limon
const surR=s=>s<=cL.L?cR.at(s/cL.L*cR.L):cR.at(cR.L+(s-cL.L)/(cL.T-cL.L)*(cR.T-cR.L));

/* ---------- 3. Lignes de nez : pour une marche k (réelle), le point côté jour et le point côté mur ---------- */
const mur=[];{let w=0;const push=(k,p)=>{if(mur.length)w+=Math.hypot(p[0]-mur.at(-1).p[0],p[1]-mur.at(-1).p[1]);mur.push({k,p,w})};NEZ.forEach((p,k)=>{push(k,p);const c=COINS.find(c=>c[0]==k);if(c)push(null,c[1])});
 for(let i=0;i<mur.length;i++)if(mur[i].k==null){const a=mur[i-1],b=mur[i+1];mur[i].k=a.k+(mur[i].w-a.w)/(b.w-a.w)}}
const surMur=k=>{k=clamp(k,0,16);let i=1;while(i<mur.length-1&&mur[i].k<k)i++;const a=mur[i-1],b=mur[i],u=(k-a.k)/(b.k-a.k);return[lerp(a.p[0],b.p[0],u),lerp(a.p[1],b.p[1],u)]};
const surJour=k=>cL.at(clamp(k,0,16)*dS);
const ks=n=>{const o=[];for(let i=0;i<=16*n;i++)o.push(i/n);for(const m of mur)if(!Number.isInteger(m.k))o.push(m.k);return o.sort((a,b)=>a-b)};
// dessous du limon : parallèle à la pente, il rejoint la tranche du palier en haut comme en bas
const EP=1.333,sous=k=>{const b=-(k+1)*h-.4,m=(a,b,r)=>{const q=Math.max(r-Math.abs(a-b),0)/r;return Math.min(a,b)-q*q*r*.25};const y=m(b,-EP,.5);return lerp(y,Math.min(y,-F-EP),smoothstep(k,14.2,16))};

/* ---------- 4. Atelier : on accumule par matière, puis un seul maillage chacune ---------- */
const atelier=()=>{const B=new Map();const A={
 g(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0){if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')));if(x||y||z)g.translate(x,y,z);if(!g.index){const n=g.attributes.position.count;g.setIndex(Array.from({length:n},(_,i)=>i))}for(const a in g.attributes)if(!/^(position|normal|uv|color)$/.test(a))g.deleteAttribute(a);if(m.vertexColors&&!g.attributes.color)g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));if(!m.vertexColors&&g.attributes.color)g.deleteAttribute('color');(B.get(m)||B.set(m,[]).get(m)).push(g);return g},
 b(m,x0,x1,y0,y1,z0,z1,r){const w=x1-x0,H=y1-y0,d=z1-z0,n=Math.min(w,H,d);r??=Math.min(.022,n*.28);return A.g(m,n>.035&&r>0?new RoundedBoxGeometry(w,H,d,2,r):new THREE.BoxGeometry(w,H,d),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)},
 // surface réglée : f(i,j) -> [x,y,z], uv(i,j)
 n(m,ni,nj,f,uv,col){const p=[],u=[],ix=[],c=[];for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){p.push(...f(i,j));u.push(...(uv?uv(i,j):[i,j]));if(m.vertexColors)c.push(...(col?col(i,j):[1,1,1]))}for(let i=0;i<ni-1;i++)for(let j=0;j<nj-1;j++){const a=i*nj+j;ix.push(a,a+nj,a+1,a+1,a+nj,a+nj+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(m.vertexColors)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return A.g(m,g)},
 // polygone à plat (plan horizontal) ; pts en [x,z]
 p(m,pts,y,uv,bas,col){const g=new THREE.ShapeGeometry(new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1])))),a=g.attributes.position,n=a.count,u=[],N=[],c=[];for(let i=0;i<n;i++){const x=a.getX(i),z=a.getY(i);a.setXYZ(i,x,y,z);N.push(0,bas?-1:1,0);u.push(...(uv?uv(x,z):[x/4,z/4]));if(m.vertexColors)c.push(...(col?col(x,z):[1,1,1]))}g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(m.vertexColors)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));if(!bas){const q=g.index.array;for(let i=0;i<q.length;i+=3)[q[i],q[i+1]]=[q[i+1],q[i]]}return A.g(m,g)},
 fin(par,o={}){const r=[];for(const[m,l]of B){const g=mergeGeometries(l);let e;if(o.y){e=new THREE.InstancedMesh(g,m,o.y.length);o.y.forEach((y,i)=>e.setMatrixAt(i,new THREE.Matrix4().makeTranslation(0,y,0)));e.computeBoundingSphere()}else e=new THREE.Mesh(g,m);e.castShadow=(o.ombre??true)&&!m.userData.sansOmbre;e.receiveShadow=true;par.add(e);r.push(e)}return r}};return A};

/* ---------- 5. Matières ---------- */
const peau=(c,o={})=>{const m=std(c,o);m.defines={...m.defines,MICRO:''};return m};
const mMur=peau('#f0ebdf',{roughness:.76,envMapIntensity:.62,side:2}),mPlat=peau('#f1eee6',{roughness:.86,envMapIntensity:.6,side:2});
// un plafond n'éblouit pas autour de sa lampe : la lumière directe y est adoucie, le plafonnier reste lisible
mPlat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse/=1.+reflectedLight.directDiffuse/.42;')};mPlat.customProgramCacheKey=()=>'plafond';
const mBleu=peau('#5d7082',{roughness:.46,envMapIntensity:.7,side:2}),mClair=peau('#8dabb9',{roughness:.36,envMapIntensity:.8,side:2}),mContre=peau('#71889a',{roughness:.42,envMapIntensity:.75,side:2});
const mFonte=std('#0c0c0e',{roughness:.26,metalness:.45,envMapIntensity:1.5});
const pq=photo('palParquet',1,1,true,false),pqh=photo('palParquetH',1,1,false,false);
const mSol=std('#8d8f86',{map:pq,bumpMap:pqh,bumpScale:.3,roughness:.24,envMapIntensity:.5,vertexColors:true,side:2});
const mr=photo('palMarche',1,1),mMarche=std('#84867f',{map:mr,bumpMap:photo('palMarche',1,1,false),bumpScale:.7,roughness:.3,envMapIntensity:.6,vertexColors:true,side:2});
const mRampe=std('#7c7880',{map:photo('palRampe',1,1),roughness:.24,envMapIntensity:1.1});
const mBlanc=peau('#f1efe9',{roughness:.34,envMapIntensity:.6}),mNoir=std('#1b1b1d',{roughness:.62,envMapIntensity:.7}),mFil=new THREE.MeshBasicMaterial({color:'#8b857a'}),mTrou=std('#141210',{roughness:.9}),mAcier=std('#b9bbbd',{metalness:.95,roughness:.28,envMapIntensity:1.3});
const mSeuil=std('#c9c0ae',{map:photo('palMarche',1,1),roughness:.55});
const mLampe=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#fff1da',emissiveIntensity:5,roughness:.4});
const teint=(k)=>{const a=ale(.78,1.16),b=ale(-.05,.05);return[a*(1+b),a,a*(1-b)]};

/* ---------- 6. Une volée d'escalier (du palier y=0 au palier y=-F), répétée à chaque étage ---------- */
const G=new THREE.Group();G.name='palier';scene.add(G);
const vo=atelier(),EPM=.16,DEB=.12;
const dirL=k=>{const a=surJour(k),b=NEZ[k]||surMur(k);const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return{a,b,t:[x/l,z/l],l}};
// perpendiculaire tournée vers le bas de l'escalier
const bas=(k)=>{const d=dirL(k),e=dirL(Math.min(16,k+1)),p=dirL(Math.max(0,k-1));let n=[-d.t[1],d.t[0]];const m=[(e.a[0]+e.b[0]-p.a[0]-p.b[0])/2,(e.a[1]+e.b[1]-p.a[1]-p.b[1])/2];if(n[0]*m[0]+n[1]*m[1]<0)n=[-n[0],-n[1]];return n};
const PRO=[[0,0,1],[.5,0,.6],[1,0,0,-.075],[1,-.022,0,-.032],[1,-.055,0,-.008],[1,-.08,0,0],[1,-.105,0,-.008],[1,-.138,0,-.032],[1,-EPM,0,-.075],[1,-EPM,0,-.2]]; // coupe : fond -> nez arrondi -> dessous
for(let k=1;k<=16;k++){const A=dirL(k),B=dirL(k-1),na=bas(k),nb=bas(k-1),y=-k*h,c=teint(k),r=al(),mi=al()<.5,nu=9,ba=cL.at(clamp((k-1)*dS-DEB-.05,0,cL.L));
 const pt=(u,j)=>{const q=PRO[j],e=u*1.0,ax=lerp(A.a[0],A.b[0],e),az=lerp(A.a[1],A.b[1],e),bx=lerp(ba[0],B.b[0]-nb[0]*(DEB+.05),e),bz=lerp(ba[1],B.b[1]-nb[1]*(DEB+.05),e),d=q[3]||0,s=q[0];return[lerp(bx,ax,s)+na[0]*d*s,y+q[1],lerp(bz,az,s)+na[1]*d*s]};
 vo.n(mMarche,nu,PRO.length,(i,j)=>pt(i/(nu-1),j),(i,j)=>{const u=i/(nu-1),s=PRO[j][0]-(j>2?(j-2)*.012:0);return[(mi?.03+.94*u:.97-.94*u)*(.86+.14*r),.97-.93*(1-s)-.02*r]},(i,j)=>{const u=i/(nu-1),w=1+.12*Math.exp(-((u-.42)**2)*14)*(j<9?1:0);return[c[0]*w*1.03,c[1]*w,c[2]*w*.96]});
 const co=COINS.find(q=>q[0]==k-1);if(co)vo.p(mMarche,[[B.b[0]-nb[0]*.17,B.b[1]-nb[1]*.17],co[1],A.b],y-.002,(x,z)=>[.3+(x-A.b[0])*.12,.5+(z-A.b[1])*.12],0,()=>c.map(v=>v*.82));
 // retour du nez, côté jour, peint avec le limon
 {const a=B.a,b=A.a,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=cL.at((k-.5)*dS),ry=-Math.atan2(dz,dx);vo.g(mClair,new RoundedBoxGeometry(l+.13,EPM-.004,.32,4,.076),(a[0]+b[0])/2-n[2]*.025+dx/l*.03,y-EPM/2-.003,(a[1]+b[1])/2-n[3]*.025+dz/l*.03,ry);
  vo.g(mClair,new THREE.BoxGeometry(l,.05,.1),(a[0]+b[0])/2+n[2]*.0,y-EPM-.022,(a[1]+b[1])/2+n[3]*.0,ry)}}
// bord du palier au départ de la volée : même nez arrondi
{const A=dirL(0),n=bas(0);vo.n(mMarche,9,PRO.length-1,(i,j)=>{const q=PRO[j+1],u=i/8,b=q[0]<1?-.42:0;return[lerp(A.a[0],A.b[0],u)+n[0]*(b+(q[3]||0)),q[1]+.003,lerp(A.a[1],A.b[1],u)+n[1]*(b+(q[3]||0))]},(i,j)=>[.05+.9*i/8,j?.97-.012*j:.8],()=>[1,.98,.95])}
// contremarches, avec leur petite moulure sous le nez
for(let k=0;k<=16;k++){const A=dirL(k),n=bas(k),y=-k*h,e=DEB,i0=cL.at(clamp(k*dS-e,0,cL.L)),P=u=>[lerp(i0[0],A.b[0]-n[0]*e,u),lerp(i0[1],A.b[1]-n[1]*e,u)];vo.n(mContre,2,2,(i,j)=>{const p=P(i);return[p[0],j?y-h-.01:y-EPM*.6,p[1]]},(i,j)=>[i*4,j]);
 const p=P(.5),L=A.l-.03;vo.g(mContre,new RoundedBoxGeometry(L,.055,.06,2,.02),p[0]+n[0]*.028,y-EPM-.022,p[1]+n[1]*.028,-Math.atan2(A.t[1],A.t[0]))}
// face du limon (bleu clair) et sa sous-face sombre
for(let k=1;k<=16;k++){const q=5;vo.n(mClair,q,2,(i,j)=>{const s=clamp(((k-1)+i/(q-1))*dS-(k>0?DEB:0),0,cL.L),p=cL.at(s);return[p[0],j?sous(s/dS):-k*h-.004,p[1]]},(i,j)=>[(k+i/4)*.6,j])}
vo.n(mClair,3,2,(i,j)=>{const s=lerp(cL.L-DEB,cL.L,i/2),p=cL.at(s);return[p[0],j?sous(s/dS):-F+.02,p[1]]});
{const K=ks(4),LB=.27;vo.n(mBleu,K.length,2,(i,j)=>{const a=cL.at(K[i]*dS),d=j?LB:0;return[a[0]-a[2]*d,sous(K[i])-(j?0:.004),a[1]-a[3]*d]});
 vo.n(mBleu,K.length,2,(i,j)=>{const a=cL.at(K[i]*dS),d=LB;return[a[0]-a[2]*d,sous(K[i])+(j?.07:0),a[1]-a[3]*d]});
 // paillasse : dessous lissé au plâtre
 const nj=7;vo.n(mPlat,K.length,nj,(i,j)=>{const k=K[i],a=cL.at(k*dS),o=surMur(k),ix=a[0]-a[2]*LB,iz=a[1]-a[3]*LB,u=j/(nj-1),y=sous(k)+.055;return[lerp(ix,o[0],u),y,lerp(iz,o[1],u)]},(i,j)=>[K[i]*.5,j]);
 // plinthe rampante, le long des murs
 const pl=[];for(const k of K){const p=surMur(k);pl.push([p[0],p[1],k])}
 const off=(i)=>{const p=pl[i],k=p[2],n=[0,0];if(p[1]<ZN+.01)n[1]=1;if(p[0]>XW-.01)n[0]=-1;if(p[1]>ZF-.01)n[1]=-1;return n},ht=k=>-k*h+.6+.05*Math.sin(k*.4);
 for(const[d0,d1,y0,y1]of[[.055,.055,null,0],[.055,0,0,0]])vo.n(mBleu,pl.length,2,(i,j)=>{const n=off(i),d=j?d1:d0,p=pl[i],y=ht(p[2])+(j?y1:(y0??-(1.9*h+.62)));return[p[0]+n[0]*d,y,p[1]+n[1]*d]})}

/* ---------- 7. Balustres en fonte et main courante ---------- */
const fus=(p,n)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);
const socle=fin=>{const L=[],s=fin?12:7;L.push(fus([[.041,.42],[.05,.4],[.066,.375],[.066,.345],[.05,.325],[.062,.3],[.05,.27],[.056,.2],[.08,.12],[.094,.05],[.088,-.02],[.06,-.07],[.05,-.09],[.07,-.105],[.07,-.125],[.045,-.14]].reverse(),s));
 // pomme de pin
 const p=new THREE.SphereGeometry(1,fin?12:7,fin?9:5),a=p.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.atan2(z,x),w=fin?1+.1*Math.sin(t*6+y*9)*Math.cos(y*11):1,f=1-.35*Math.max(0,-y);a.setXYZ(i,x*.078*w*f,-.25+y*.125,z*.078*w*f)}p.computeVertexNormals();L.push(p);
 // rosace moulée, plaquée sur le limon (vers -z du balustre)
 const r=new THREE.SphereGeometry(1,fin?22:9,fin?14:6),b=r.attributes.position;for(let i=0;i<b.count;i++){const x=b.getX(i),y=b.getY(i),z=b.getZ(i),d=Math.hypot(x,y),t=Math.atan2(y,x),w=fin?1+.13*Math.cos(t*8)*smoothstep(d,.35,.9)+.09*Math.cos(d*9):1;b.setXYZ(i,x*.17*w,.05+y*.17*w,-.225+z*.105*w)}r.computeVertexNormals();L.push(r);
 const c=new THREE.CylinderGeometry(.045,.055,.2,fin?9:6);c.rotateX(PI/2);c.translate(0,.05,-.13);L.push(c);
 if(fin)for(let i=0;i<6;i++){const f=new THREE.SphereGeometry(.036,7,5);f.scale(1,1.5,1);f.translate(Math.cos(i*PI/3)*.075,.09+.02*Math.sin(i*2),Math.sin(i*PI/3)*.075);L.push(f)}
 return mergeGeometries(L.map(g=>{g.index||g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));return g}))};
const chap=fin=>fus([[.04,-.5],[.052,-.485],[.052,-.465],[.04,-.45],[.045,-.4],[.062,-.385],[.062,-.365],[.045,-.35],[.052,-.32],[.075,-.27],[.08,-.24],[.066,-.205],[.05,-.19],[.062,-.175],[.062,-.155],[.045,-.14],[.056,-.11],[.078,-.075],[.074,-.045],[.055,-.02],[.075,-.005],[.075,.03]],fin?14:8),bague=fus([[.04,-.06],[.056,-.045],[.07,-.015],[.07,.015],[.056,.045],[.04,.06]],12);
const mainY=s=>{const k=s/dS;if(s>cL.L)return 3.83;const l=-k*h+3.22;return lerp(3.83,l,smoothstep(k,-1.4,2.7))}; // hauteur du dessus de la rampe
const pose=[];                                                 // [x,z,cap,bas,haut,bague?]
for(let i=0;i<10;i++){const s=cL.L+(cL.T-cL.L)*(.055+.89*i/9),p=surR(s);pose.push([p[0],p[1],Math.atan2(p[2],p[3]),-.95,3.70,i%3==1])}
for(let k=1;k<=16;k++){const s=(k-.42)*dS,p=surR(s);pose.push([p[0],p[1],Math.atan2(p[2],p[3]),-k*h-.67,mainY(s)-.13,k%3==0])}
function balustres(niv,fin){const n=pose.length*niv.length,mk=g=>{const m=new THREE.InstancedMesh(g,mFonte,n);m.castShadow=fin;m.receiveShadow=true;return m},A=mk(socle(fin)),C=mk(chap(fin)),T=mk(new THREE.CylinderGeometry(.036,.043,1,fin?10:6,1,true)),R=new THREE.InstancedMesh(bague,mFonte,n),o=new THREE.Object3D();let i=0,r=0;
 for(const y of niv)for(const[x,z,a,b,t,q]of pose){o.position.set(x,y+b,z);o.rotation.set(0,a,0);o.scale.set(1,1,1);o.updateMatrix();A.setMatrixAt(i,o.matrix);o.position.y=y+t;o.updateMatrix();C.setMatrixAt(i,o.matrix);const l=t-b-.8;o.position.y=y+b+.36+l/2+.02;o.scale.y=l+.06;o.updateMatrix();T.setMatrixAt(i,o.matrix);i++;if(q){o.scale.y=1;o.position.y=y+b+.36+l*.3;o.updateMatrix();R.setMatrixAt(r++,o.matrix)}}
 R.count=r;for(const m of[A,C,T,R]){m.computeBoundingSphere();G.add(m)}}
balustres([F,0],true);balustres([2*F,-F],false);
// main courante : un profil balayé le long de la courbe, palier compris
{const ra=atelier(),S=[],pas=.11;for(let s=cL.L;s<cL.T;s+=pas)S.push([s,0]);for(let s=0;s<=cL.L+1e-3;s+=pas)S.push([Math.min(s,cL.L),1]);S.push([cL.L,1]);
 let q=S.map(([s,v])=>{const p=surR(s);return V(p[0],v?mainY(s):3.83,p[1])});for(let n=0;n<3;n++)q=q.map((p,i)=>i&&i<q.length-1?p.clone().multiplyScalar(2).add(q[i-1]).add(q[i+1]).multiplyScalar(.25):p);
 const PR=[];for(let i=0;i<14;i++){const a=i/14*2*PI,c=Math.cos(a),s=Math.sin(a);PR.push([Math.sign(c)*Math.abs(c)**.8*.122,Math.sign(s)*Math.abs(s)**.85*(s>0?.085:.07)-.085])}PR.push(PR[0]);
 const T=q.map((p,i)=>q[Math.min(q.length-1,i+1)].clone().sub(q[Math.max(0,i-1)]).normalize());let L=0;const Ls=q.map((p,i)=>L+=i?p.distanceTo(q[i-1]):0);
 ra.n(mRampe,q.length,PR.length,(i,j)=>{const t=T[i],l=V(-t.z,0,t.x).normalize(),u=t.clone().cross(l).normalize();if(u.y<0)u.negate();const p=q[i].clone().addScaledVector(l,PR[j][0]).addScaledVector(u,PR[j][1]);return[p.x,p.y,p.z]},(i,j)=>[Ls[i]/3.4,j/14*1.6]);
 mRampe.side=2;ra.fin(G,{y:[2*F,F,0,-F],ombre:true})}
vo.fin(G,{y:[2*F,F,0,-F],ombre:true}).forEach(m=>{m.castShadow=false});

/* ---------- 8. Les paliers : dalle, tranche, plafond ---------- */
const uvS=(x,z)=>[(x-XO)/(XE-XO),(z-ZA)/7.75],usure=(x,z)=>{const u=(x-XO)/(XE-XO),w=.74+.42*smoothstep(u,.15,.95)+.1*Math.exp(-((u-.55)**2)*9);return[w*1.02,w,w*.95]};
const bord=[];for(let i=0;i<=26;i++){const s=lerp(cL.L,cL.T,i/26),p=cL.at(s);bord.push([p[0]+p[2]*.09,p[1]+p[3]*.09])}
const dalle=(A,o={})=>{const n0=dirL(0),n16=dirL(16);// contour : mur d'en face, fond, départ de la volée montante, jour, départ de la volée descendante, pilier
 const c=[[XO,o.z0??ZA],[XO,ZF],[n16.b[0]+.24,ZF],[n16.a[0]+.24,n16.a[1]+.03],...bord,[n0.b[0],ZN-.05],[XP1,ZN-.05],[XD,ZN-.05],[XD,o.z0??ZA]];
 A.p(mSol,c,0,uvS,0,usure);
 // nez du palier : baguette de chêne arrondie, puis tranche peinte
 A.n(mMarche,bord.length,5,(i,j)=>{const s=lerp(cL.L,cL.T,i/26),p=cL.at(s),e=[[.09,0],[.125,-.03],[.135,-.075],[.12,-.12],[.02,-.15]][j];return[p[0]+p[2]*e[0],e[1],p[1]+p[3]*e[0]]},(i,j)=>[i*.12,.1+j*.03]);
 A.n(mBleu,27,2,(i,j)=>{const p=cL.at(lerp(cL.L,cL.T,i/26));return[p[0],j?-EP:-.1,p[1]]});
 A.n(mBleu,27,2,(i,j)=>{const p=cL.at(lerp(cL.L,cL.T,i/26)),d=j?.24:0;return[p[0]-p[2]*d,-EP-(j?0:.004),p[1]-p[3]*d]});
 // plafond du dessous, éclairé par sa lampe
 A.p(mPlat,[[XO,o.z0??ZA],[XO,ZF],[n16.b[0]+.16,ZF],[n16.a[0]+.16,n16.a[1]+.3],...bord.map(([x,z],i)=>{const p=cL.at(lerp(cL.L,cL.T,i/26));return[p[0]-p[2]*.2,p[1]-p[3]*.2]}),[n0.a[0]+.2,n0.a[1]-.3],[n0.b[0]+.2,ZN],[XD,ZN],[XD,o.z0??ZA]],-EP+.03,null,1)};
const da=atelier();dalle(da);da.fin(G,{y:[2*F,F,-F],ombre:false});
const sol0=atelier();dalle(sol0);for(const m of sol0.fin(G)){m.castShadow=false}
// rez-de-chaussée : mosaïque de petits carreaux beige, ocre et gris (relevé des vidéos de l'escalier, notes/escalier-cour.md)
const mosaique=(c,w,H)=>{c.fillStyle='#b9ab8e';c.fillRect(0,0,w,H);const n=40,q=w/n,C=['#e2d8c2','#e8dfcb','#d8cdb4','#c2985a','#b08a55','#9c9a94','#8d8a83','#ece5d4'],P=[.25,.21,.17,.09,.06,.09,.06,.07];
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){let r=al(),k=0;while(k<7&&r>P[k])r-=P[k++];c.fillStyle=C[k];c.fillRect(i*q+.9+al()*.6,j*q+.9+al()*.6,q-1.9,q-1.9);if(al()<.3){c.fillStyle=`rgba(${al()<.5?'255,250,235':'70,58,40'},.1)`;c.fillRect(i*q+1,j*q+1,q-2,q-2)}}},
 frise=(c,w,H)=>{c.fillStyle='#e6dcc4';c.fillRect(0,0,w,H);c.fillStyle='#4a4136';c.fillRect(0,0,w,5);c.fillRect(0,H-5,w,5);for(let i=0;i<4;i++){const x=i*w/4+7;c.fillStyle='#4a4136';c.fillRect(x,13,w/4-14,H-26);c.fillStyle=al()<.5?'#c9973f':'#c18c3a';c.fillRect(x+4,17,w/4-22,H-34)}};
const mMos=std('#fff',{map:tex(512,512,mosaique),roughness:.4}),mFri=std('#fff',{map:tex(256,64,frise),roughness:.4});
{const a=atelier();a.p(mMos,[[XO,ZA],[XO,ZF],[XW,ZF],[XW,ZN],[XD,ZN],[XD,ZA]],-2*F,(x,z)=>[x/4,z/4]);a.fin(G,{ombre:false})}

/* ---------- 9. Murs de la cage, sur toute la hauteur ---------- */
const mu=atelier(),YB=-2*F,YH=2*F+HC,FE={z0:gz(1.885)-.3,z1:gz(2.74)+.3,y0:-.885*M-.3,y1:.775*M+.3};
const pan=(ax,at,a0,a1,y0,y1,m=mMur)=>mu.n(m,2,2,(i,j)=>{const a=i?a1:a0,y=j?y1:y0;return ax=='z'?[a,y,at]:[at,y,a]},(i,j)=>[(i?a1:a0)/4,(j?y1:y0)/4]);
pan('z',ZN,XP1-.02,XW,YB,YH);pan('z',ZF,XO,XW,YB,YH);
pan('x',XW,ZN,FE.z0,YB,YH);pan('x',XW,FE.z1,ZF,YB,YH);{let y=YB;for(const e of[-F,0,F,2*F]){pan('x',XW,FE.z0,FE.z1,y,e+FE.y0);y=e+FE.y1}pan('x',XW,FE.z0,FE.z1,y,YH)}
// mur d'en face : la partie haute avance de 4 cm, sur une lèvre arrondie à 1,80 m
{const p=[[0,0],[0,7.02],[.035,7.05],[.1,7.07],[.165,7.12],[.185,7.2],[.17,7.28],[.16,7.34],[.16,HC+.02]];for(const e of[-2*F,-F,0,F,2*F])mu.n(mMur,2,p.length,(i,j)=>[XO+p[j][0],e+p[j][1],i?ZF:ZA],(i,j)=>[i*5,p[j][1]/4])}
// autres étages : le côté des portes, simplement fermé
for(const e of[-2*F,-F,F,2*F]){if(e!=-2*F){pan('x',XD,ZA,ZN,e,e+HC);pan('z',ZA,XO,XD,e,e+HC)}mu.b(mMur,XP0,XP1,e,e+HC,ZN-1.2,ZP)}

for(const m of mu.fin(G))m.castShadow=false;

/* ---------- 10. Notre palier : alcôve, poutre, pilier technique, plinthes ---------- */
const PO={z0:4.75,z1:7.5,h:8.2},ic=atelier(),HA=9.39,ZL0=ZP-.85;
// mur de notre porte, percé
for(const[a,b,c,d]of[[ZA,PO.z0-.05,0,HC],[PO.z1+.05,ZP-.1,0,HC],[PO.z0-.05,PO.z1+.05,PO.h+.05,HC]])ic.n(mMur,2,2,(i,j)=>[XD,j?d:c,i?b:a]);
ic.n(mMur,2,2,(i,j)=>[i?XD:XO,j?HC:0,ZA]);
// embrasure, seuil de bois usé
for(const z of[PO.z0-.05,PO.z1+.05])ic.n(mBleu,2,2,(i,j)=>[i?-26:XD,j?PO.h+.05:0,z]);ic.n(mBleu,2,2,(i,j)=>[i?-26:XD,PO.h+.05,j?PO.z1+.05:PO.z0-.05]);
ic.g(mSeuil,new RoundedBoxGeometry(.62,.07,PO.z1-PO.z0+.1,3,.03),-26.2,.018,(PO.z0+PO.z1)/2);
// plafond bas de l'alcôve, poutre et sa trappe
ic.p(mPlat,[[XO,ZA],[XO,ZL0+.02],[XD,ZL0+.02],[XD,ZA]],HA,null,1);
ic.b(mMur,XO,XP0+.02,8.38,HC,ZL0,ZP-.17,.02);ic.b(mMur,XO,XP0+.02,8.66,HC,ZP-.2,ZP,.02);
{const x0=gx(.045),x1=gx(.341),y=9.06,z=ZP+.004;for(const[a,b,c,d]of[[x0,x1,y,y+.014],[x0,x0+.014,y,HC],[x1-.014,x1,y,HC]])ic.b(mFil,a,b,c,d,z-.004,z,0)}
// pilier : trappes vissées
ic.b(mMur,XP0,XP1,0,HC,ZN-1.25,ZP,.03);for(const y of[7.33,1.48])ic.b(mFil,XP0+.02,XP1-.02,y,y+.016,ZP-.003,ZP+.003,0);for(const y of[6.5,2.26,9.3])ic.g(mTrou,new THREE.CylinderGeometry(.018,.018,.012,10).rotateX(PI/2),XP0+.12,y,ZP+.003);
ic.g(mMur,new THREE.CylinderGeometry(.09,.09,8.4,14),XP0-.02,4.2,ZN-1.22);
// plinthes : 12 cm, bord supérieur adouci
const HP=.5,plX=(x,d,z0,z1)=>{ic.b(mBleu,Math.min(x,x+d*.07),Math.max(x,x+d*.07),0,HP,z0,z1,.02)},plZ=(z,d,x0,x1)=>{ic.b(mBleu,x0,x1,0,HP,Math.min(z,z+d*.07),Math.max(z,z+d*.07),.02)};
plX(XO,1,ZA,ZF);plX(XD,-1,ZA,PO.z0-.42);plX(XD,-1,PO.z1+.42,ZN-1.2);plX(XP0,-1,ZN-1.27,ZP+.07);plZ(ZP,1,XP0-.07,XP1+.03);plZ(ZN,1,XP1,dirL(0).b[0]);
const FD={x0:gx(-.219),x1:gx(.606),h:2.12*M},VD={x0:gx(-.291),x1:gx(.554),h:8.54};
plZ(ZF,-1,XO,FD.x0);plZ(ZF,-1,FD.x1,dirL(16).b[0]);plZ(ZA,1,XO,VD.x0);plZ(ZA,1,VD.x1,XD);

/* ---------- 11. Portes palières : chambranle à moulures, trois panneaux ---------- */
// dessinée dans le plan (u,y), épaisseur w ; f(u,y,w) la pose dans le monde
function porte(A,L,HT,mP,opt={}){const T=[],b=(m,u0,u1,y0,y1,w0,w1,r)=>T.push([m,u0,u1,y0,y1,w0,w1,r]),c=.46,H=HT-.32;
 if(!opt.nu){for(const[u0,u1]of[[0,c],[L-c,L]])b(mP,u0,u1,0,HT,0,.07);b(mP,0,L,HT-c*.8,HT,0,.07);
  for(const[e,w,t]of[[0,.09,.13],[.12,.05,.1],[.36,.1,.11]]){b(mP,e,e+w,0,HT-e*.8,0,t,.02);b(mP,L-e-w,L-e,0,HT-e*.8,0,t,.02);b(mP,e,L-e,HT-e*.8-w,HT-e*.8,0,t,.02)}
  for(const[u0,u1]of[[-.02,c+.02],[L-c-.02,L+.02]])b(mP,u0,u1,0,.52,0,.12,.02);if(opt.cadre)return{T}}
 const a=opt.nu?0:c,z=opt.nu?L:L-c,w0=opt.w??-.03,w1=w0+.09;b(mP,a,z,.03,H,w0,w1,.01);
 const e=(z-a),m=.36*(opt.k||1);for(const[y0,y1]of[[H*.488,H*.945],[H*.372,H*.446],[H*.045,H*.335]]){const i0=a+m*.86,i1=z-m*.86,s=y1-y0<1?.06:.1;
  for(const[d,t,W]of[[0,.045,.075],[s,.028,.045]]){b(mP,i0+d,i1-d,y0+d,y0+d+W,w1-.01,w1+t,.014);b(mP,i0+d,i1-d,y1-d-W,y1-d,w1-.01,w1+t,.014);b(mP,i0+d,i0+d+W,y0+d,y1-d,w1-.01,w1+t,.014);b(mP,i1-d-W,i1-d,y0+d,y1-d,w1-.01,w1+t,.014)}
  if(s>.08)b(mP,i0+s+.05,i1-s-.05,y0+s+.05,y1-s-.05,w1-.01,w1+.012,.006)}
 return{T,a,z,w:w1,H}}
const poser=(A,P,f)=>{for(const[m,u0,u1,y0,y1,w0,w1,r]of P.T){const q=f((u0+u1)/2,(y0+y1)/2,(w0+w1)/2),d=f.d,g=Math.min(u1-u0,y1-y0,w1-w0)>.03?new RoundedBoxGeometry(d?w1-w0:u1-u0,y1-y0,d?u1-u0:w1-w0,2,r??.018):new THREE.BoxGeometry(d?w1-w0:u1-u0,y1-y0,d?u1-u0:w1-w0);A.g(m,g,...q)}};
const bouton=(A,x,y,z,ax,s=1,m=brass)=>{const g=new THREE.SphereGeometry(.115*s,20,14);g.scale(1,1.2,.8);const c=new THREE.CylinderGeometry(.045*s,.06*s,.16,14).rotateX(PI/2),r=new THREE.CylinderGeometry(.11*s,.12*s,.03,20).rotateX(PI/2),R=ax=='x+'?PI/2:ax=='x-'?-PI/2:ax=='z-'?PI:0,d=ax[0]=='x'?[ax[1]=='+'?1:-1,0]:[0,ax[1]=='+'?1:-1];A.g(m,r,x+d[0]*.015,y,z+d[1]*.015,R);A.g(m,c,x+d[0]*.09,y,z+d[1]*.09,R);A.g(m,g,x+d[0]*.2,y,z+d[1]*.2,R)};
// porte du fond, la même à chaque étage
const pf=atelier();{const f=(u,y,w)=>[FD.x0+u,y,ZF-w],P=porte(pf,FD.x1-FD.x0,FD.h,mBleu);poser(pf,P,f);const x=(FD.x0+FD.x1)/2;bouton(pf,x,.93*M,ZF-P.w-.01,'z-',.95);pf.g(mAcier,new THREE.CylinderGeometry(.085,.085,.05,20).rotateX(PI/2),FD.x0+.46+.12,.95*M,ZF-P.w-.02);pf.g(mTrou,new THREE.CylinderGeometry(.022,.022,.02,10).rotateX(PI/2),x,1.32*M,ZF-P.w-.005)}
// plafonnier rond, un par étage
pf.g(mLampe,new THREE.SphereGeometry(.62,30,12,0,2*PI,PI/2,PI/2).scale(1,.42,1),gx(.28),HC-.03,gz(2.1));pf.g(mBlanc,new THREE.CylinderGeometry(.66,.68,.07,36),gx(.28),HC-.035,gz(2.1));
pf.fin(G,{y:[F,0,-F],ombre:false});
// porte voisine, au bout du palier
{const f=(u,y,w)=>[VD.x0+u,y,ZA+w],P=porte(ic,VD.x1-VD.x0,VD.h,mBleu),x=(VD.x0+VD.x1)/2;poser(ic,P,f);bouton(ic,x,3.85,ZA+P.w+.01,'z+',.95);ic.g(mTrou,new THREE.CylinderGeometry(.022,.022,.02,10).rotateX(PI/2),x,5.4,ZA+P.w+.005);ic.b(mBlanc,x-.14,x+.14,6.5,6.68,ZA+P.w,ZA+P.w+.012,0);}
// notre chambranle, côté palier
{const f=(u,y,w)=>[XD-w,y,PO.z0-.40+u];f.d=1;const L=PO.z1-PO.z0+.8,P=porte(ic,L,8.55,mBleu,{cadre:1});poser(ic,P,f);ic.b(mNoir,XD-.1,XD+.02,3.55,4.2,PO.z0-.16,PO.z0-.045)}

/* ---------- 12. Petites choses vues dans les vidéos ---------- */
// coffret électrique blanc et sa goulotte
ic.b(mBlanc,XO+.16,XO+.42,1.74*M,2.06*M,gz(3.42),gz(3.72),.03);ic.b(mBlanc,XO+.16,XO+.23,2.06*M,HC,gz(3.55),gz(3.6),.01);
// panneaux noirs appuyés contre le mur
const PN={z0:gz(1.12),z1:gz(1.95),x:XO+1.02};{for(let i=0;i<3;i++){const g=new RoundedBoxGeometry(.085,1.36*M,(PN.z1-PN.z0)*(1-.04*i),2,.012);g.translate(0,1.36*M/2,0);const a=.165-.008*i;ic.g(mNoir,g,PN.x-.13*i,.01,(PN.z0+PN.z1)/2+.05*i,0,0,a)}for(const d of[-.17,.17])ic.g(peau('#a9abad',{roughness:.5}),new THREE.CylinderGeometry(.13,.13,.12,20).rotateZ(PI/2),XO+.13,2.5,gz(1.03)+d);ic.b(mBlanc,XO,XO+.07,2.33,2.67,gz(1.03)-.34,gz(1.03)+.34,.03)}
// bouton de minuterie, avec son voyant orange
const mVoy=new THREE.MeshStandardMaterial({color:'#ff8a2a',emissive:'#ff7a18',emissiveIntensity:2.4,roughness:.4}),MB=V(XO+.03,1.28*M,ZA+1.05);
ic.g(mBlanc,new RoundedBoxGeometry(.05,.34,.34,3,.03),MB.x,MB.y,MB.z);ic.g(mBlanc,new THREE.CylinderGeometry(.1,.1,.05,22).rotateZ(PI/2),MB.x+.035,MB.y,MB.z);ic.g(mVoy,new THREE.CylinderGeometry(.028,.028,.02,12).rotateZ(PI/2),MB.x+.062,MB.y,MB.z);
for(const m of ic.fin(G))m.castShadow=m.material==mNoir||m.material==brass;

/* ---------- 13. Paillassons ---------- */
const coco=(w,H,f)=>tex(w,H,(c,W_,H_)=>{f(c,W_,H_);for(let i=0;i<W_*H_/9;i++){const x=al()*W_,y=al()*H_,v=al();c.fillStyle=`rgba(${v>.5?'255,226,170':'60,34,12'},${.05+al()*.16})`;c.fillRect(x,y,1+al()*2,1+al()*2)}});
const tapis=(x0,x1,z0,z1,y,t,o={})=>{const m=std('#fff',{map:t,bumpMap:t,bumpScale:2.2,roughness:1,envMapIntensity:.25}),g=new RoundedBoxGeometry(x1-x0,.1,z1-z0,3,.035),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,o.rot?p.getZ(i)/(z1-z0)+.5:.5-p.getX(i)/(x1-x0),o.rot?.5+p.getX(i)/(x1-x0):.5+p.getZ(i)/(z1-z0));const e=new THREE.Mesh(g,m);e.position.set((x0+x1)/2,y+.035,(z0+z1)/2);e.rotation.y=o.ry||0;e.receiveShadow=true;e.castShadow=false;G.add(e);return e};
const uni_=(a,b)=>coco(384,224,(c,w,H)=>{c.fillStyle=a;c.fillRect(0,0,w,H);c.strokeStyle=b;c.lineWidth=5;c.strokeRect(5,5,w-10,H-10)});
tapis(gx(-.12),gx(.53),ZF-.12-1.42,ZF-.12,0,uni_('#735a38','#574226'));
// devant chez Boba : motif de carreaux usé, avec bordure
const NP=tapis(XD-1.78,XD-.16,PO.z0-.05,PO.z1+.12,0,coco(448,256,(c,w,H)=>{c.fillStyle='#3d3022';c.fillRect(0,0,w,H);c.strokeStyle='#8f764b';c.lineWidth=6;c.strokeRect(12,12,w-24,H-24);c.lineWidth=2;c.strokeRect(24,24,w-48,H-48);for(let i=0;i<9;i++)for(let j=0;j<5;j++){const x=48+i*44,y=44+j*42;c.fillStyle=(i+j)%2?'#93794c':'#75603c';c.beginPath();for(let q=0;q<4;q++){const a=q*PI/2;c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a-.6)*16,y+Math.sin(a-.6)*16,x+Math.cos(a)*19,y+Math.sin(a)*19);c.quadraticCurveTo(x+Math.cos(a+.6)*16,y+Math.sin(a+.6)*16,x,y)}c.fill();c.fillStyle='#33261a';c.beginPath();c.arc(x,y,3.4,0,7);c.fill()}}),{rot:1});
// étage du dessous : bienvenue ; étage du dessus : rayures
tapis(gx(-.12),gx(.53),ZF-.12-1.5,ZF-.12,-F,coco(448,256,(c,w,H)=>{c.fillStyle='#7c623e';c.fillRect(0,0,w,H);c.fillStyle='#1d1610';for(let i=0;i<w;i+=32)for(const y of[14,H-14]){c.beginPath();for(let q=0;q<5;q++){const a=q*1.257;c.moveTo(i+16,y);c.arc(i+16+Math.cos(a)*7,y+Math.sin(a)*7,4.4,0,7)}c.fill()}for(let j=46;j<H-30;j+=32)for(const x of[16,w-16]){c.beginPath();for(let q=0;q<5;q++){const a=q*1.257;c.moveTo(x,j);c.arc(x+Math.cos(a)*7,j+Math.sin(a)*7,4.4,0,7)}c.fill()}c.fillRect(36,38,w-72,4);c.fillRect(36,H-42,w-72,4);c.font='700 74px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('WELCOME',w/2,H/2+3,w-96)}),{});
tapis(gx(-.12),gx(.53),ZF-.12-1.5,ZF-.12,F,coco(384,224,(c,w,H)=>{for(let i=0;i<9;i++){c.fillStyle=i%2?'#93563a':'#a98350';c.fillRect(0,i*H/9,w,H/9+1)}}));

/* ---------- 14. Fenêtres du demi-palier, sur la cour ---------- */
// la cour change avec l'heure : murs clairs le jour, puits sombre et quelques fenêtres allumées le soir
const cour={T:{},m:''},toile=()=>{cour.c=document.createElement('canvas');cour.c.width=768;cour.c.height=1024;cour.t=new THREE.CanvasTexture(cour.c);cour.t.colorSpace=THREE.SRGBColorSpace;cour.t.anisotropy=4};toile();
cour.peint=m=>{if(m==cour.m)return;cour.m=m;if(cour.T[m]){cour.mur.material.map=cour.T[m];return}const x=cour.c.getContext('2d'),W=768,H=1024;gr=77;const p={day:['#b3aa98','#a39985','#4d5963','#e4dfd2',.0,'#8f8674'],gold:['#c2a27c','#a98a66','#5a5450','#ecd9b8',.06,'#94785a'],eve:['#15171d','#101218','#090b10','#2c2f37',.17,'#0c0e13'],night:['#10131c','#0c0f17','#070910','#232734',.05,'#090b12']}[m];
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);x.fillStyle=g;x.fillRect(0,0,W,H);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${al()>.5?'255,255,255':'0,0,0'},.022)`;x.fillRect(al()*W,al()*H,4+al()*16,2+al()*5)}
 for(let r=0;r<6;r++)for(let q=0;q<5;q++){const X=46+q*150+(q>2?26:0),Y=30+r*168,w=62,h=104,lit=al()<p[4];x.fillStyle=p[5];x.fillRect(X-9,Y-8,w+18,h+18);if(lit){const k=x.createLinearGradient(X,Y,X,Y+h);k.addColorStop(0,'#c58a42');k.addColorStop(1,'#7d4f22');x.fillStyle=k}else x.fillStyle=p[2];x.fillRect(X,Y,w,h);x.fillStyle=p[3];x.fillRect(X+w/2-3,Y,6,h);for(const f of[.34,.67])x.fillRect(X,Y+h*f,w,3);x.strokeStyle=p[3];x.lineWidth=5;x.strokeRect(X,Y,w,h);x.fillStyle=p[5];x.fillRect(X-12,Y+h+6,w+24,7)}
 x.fillStyle=p[5];x.fillRect(478,0,15,H);x.fillStyle=p[3];x.globalAlpha=.35;x.fillRect(481,0,4,H);for(let y=60;y<H;y+=170)x.fillRect(472,y,27,8);x.globalAlpha=1;cour.t.needsUpdate=true};cour.peint('eve');
// les quatre heures peintes et envoyées à la carte au chargement : sinon l'envoi tombait en jeu, à la première image où la fenêtre se voit
cour.toutes=async(ren,souffle)=>{const m0=cour.m;cour.T[m0]=cour.t;for(const m of['day','gold','eve','night'])if(!cour.T[m]){toile();cour.peint(m);cour.T[m]=cour.t;ren.initTexture(cour.t);await souffle()}cour.peint(m0)};
{const f=atelier(),x=XW,{z0,z1,y0,y1}=FE,a=.3,g0=z0+a,g1=z1-a,b0=y0+a,b1=y1-a,mid=(g0+g1)/2,B=(z,Z,y,Y,p,q)=>f.b(mBlanc,x+p,x+q,y,Y,z,Z,.016);
 for(const[z,Z,y,Y]of[[z0,z0+.17,y0,y1],[z1-.17,z1,y0,y1],[z0,z1,y1-.17,y1],[z0,z1,y0,y0+.15]])B(z,Z,y,Y,-.06,.2);
 for(const[z,Z]of[[z0+.13,mid],[mid,z1-.13]]){for(const q of[[z,z+.21,y0+.1,y1-.12],[Z-.21,Z,y0+.1,y1-.12],[z,Z,y0+.1,y0+.34],[z,Z,y1-.36,y1-.12]])B(...q,-.02,.12);for(const y of[.218*M,-.337*M])B(z+.16,Z-.16,y-.045,y+.045,.0,.1)}
 B(mid-.07,mid+.07,y0+.1,y1-.12,-.06,.02);f.b(mBlanc,x-.1,x-.0,y1-.31,y1-.2,g0+.12,mid-.3,.02);for(const q of[0,1])f.b(mTrou,x-.105,x-.095,y1-.275,y1-.235,g0+.2+q*.42,g0+.55+q*.42,0);
 f.b(mBlanc,x-.14,x-.04,b0+2.4,b0+2.52,mid-.05,mid+.05,.02);f.b(mBlanc,x-.2,x-.12,b0+2.05,b0+2.5,mid-.035,mid+.035,.02);
 f.b(mMur,x-.02,x+.5,y0-.05,y0+.02,z0,z1,.01);for(const z of[z0,z1])f.n(mMur,2,2,(i,j)=>[x+i*.6,j?y1:y0,z]);f.n(mMur,2,2,(i,j)=>[x+i*.6,y1,j?z1:z0]);
 const L=[-F,0,F];for(const m of f.fin(G,{y:L}))m.castShadow=false;
 const ir=new THREE.MeshStandardMaterial({map:ironT,transparent:true,alphaTest:.3,side:2,roughness:.6});
 for(const e of L){const v=new THREE.Mesh(new THREE.PlaneGeometry(z1-z0,y1-y0),glassM);v.rotation.y=-PI/2;v.position.set(x+.06,e+(y0+y1)/2,(z0+z1)/2);G.add(v);const i=new THREE.Mesh(new THREE.PlaneGeometry(z1-z0+.5,2.2),ir);i.rotation.y=-PI/2;i.position.set(x+.75,e+y0+1.15,(z0+z1)/2);G.add(i)}
 const c=new THREE.Mesh(new THREE.PlaneGeometry(21,30),new THREE.MeshBasicMaterial({map:cour.t,toneMapped:false}));c.rotation.y=-PI/2;c.position.set(x+5.4,1,19.2);G.add(c);cour.mur=c}

const PV_={o:0,v:0,but:0,max:.78,g:null};
/* ---------- 14 bis. Rez-de-chaussée : hall, couloir de la rue, porte vitrée de la cour, porte du local ----------
   D'après les deux vidéos (notes/escalier-cour.md). La rue est vers -z, la cour vers +x : le couloir prolonge l'alcôve vers -z,
   la porte vitrée est dans le mur est de l'alcôve, sous notre porte d'entrée. Reste à faire : les trois marches de pierre du bas. */
{const E=-2*F,ZR=ZA-16,HR=9.2,a=atelier(),gd={z0:PO.z0+.1,z1:PO.z1-.1,h:8.3},zc=(gd.z0+gd.z1)/2,
  mur=(f)=>a.n(mMur,2,2,f),mPierre=std('#cfc3ab',{roughness:.7}),mBoite=std('#3b3f45',{roughness:.45,metalness:.45}),mFente=std('#15171a',{roughness:.6}),mPapier=std('#f4f1e8',{roughness:.9}),mRouge=std('#b3261e',{roughness:.5}),mCadre=std('#1d1b1a',{roughness:.5}),mImage=std('#cdbf9f',{roughness:.9}),mJour=new THREE.MeshBasicMaterial({color:'#cfdcf0'}),mPlafR=new THREE.MeshStandardMaterial({color:'#f1eee6',emissive:'#f1eee6',emissiveIntensity:.42,roughness:.9,side:2});
 // sols : le couloir, puis la frise le long des deux murs
 a.p(mMos,[[XO,ZR],[XO,ZA],[XD,ZA],[XD,ZR]],E,(x,z)=>[x/4,z/4]);
 a.p(mFri,[[XO+.28,ZR+.28],[XO+.28,ZF-.28],[XO+.83,ZF-.28],[XO+.83,ZR+.28]],E+.006,(x,z)=>[z/2,(x-XO-.28)/.55]);
 a.p(mFri,[[XD-.83,ZR+.28],[XD-.83,ZN-1.5],[XD-.28,ZN-1.5],[XD-.28,ZR+.28]],E+.006,(x,z)=>[z/2,(XD-.28-x)/.55]);
 // murs du couloir, fond, plafond, retombée entre le couloir et le hall
 mur((i,j)=>[XO,j?E+HR:E,i?ZA:ZR]);mur((i,j)=>[XD,j?E+HR:E,i?ZA:ZR]);mur((i,j)=>[i?XD:XO,j?E+HR:E,ZR]);mur((i,j)=>[i?XD:XO,j?E+HC:E+HR,ZA]);
 /* le plafond ne reçoit presque rien des lampes du jeu : il porte un peu de sa propre clarté */a.p(mPlafR,[[XO,ZR],[XO,ZA],[XD,ZA],[XD,ZR]],E+HR,null,true);
 // mur est de l'alcôve, percé pour la porte vitrée
 mur((i,j)=>[XD,j?E+HC:E,i?gd.z0:ZA]);mur((i,j)=>[XD,j?E+HC:E,i?ZN:gd.z1]);mur((i,j)=>[XD,j?E+HC:E+gd.h,i?gd.z1:gd.z0]);
 for(const z of[gd.z0,gd.z1])mur((i,j)=>[XD+i*.9,j?E+gd.h:E,z]);mur((i,j)=>[XD+i*.9,E+gd.h,j?gd.z1:gd.z0]);a.b(mPierre,XD-.06,XD+.9,E-.05,E+.035,gd.z0,gd.z1,0);
 // plinthes bleu-gris
 const pl=(x0,x1,z0,z1)=>a.b(mBleu,Math.min(x0,x1),Math.max(x0,x1),E,E+HP,Math.min(z0,z1),Math.max(z0,z1),.02);
 pl(XO,XO+.07,ZR,ZF);pl(XD-.07,XD,ZR,ZA-4.4);pl(XD-.07,XD,ZA-1.1,gd.z0-.02);pl(XD-.07,XD,gd.z1+.02,ZN-1.2);pl(XO,XO+.5,ZR,ZR+.07);pl(XD-.5,XD,ZR,ZR+.07);pl(XO,XW,ZF-.07,ZF);pl(XW-.07,XW,ZN,ZF);
 // porte de la rue : deux battants bleus sous une imposte vitrée
 {const L=XD-XO-1,f=(u,y,w)=>[XO+.5+u,E+y,ZR+w],P=porte(a,L,7.9,mBleu);poser(a,P,f);a.b(mNoir,XO+.5+L/2-.02,XO+.5+L/2+.02,E+.05,E+7.5,ZR+P.w-.005,ZR+P.w+.012,0);bouton(a,XO+.5+L/2+.3,E+3.9,ZR+P.w+.01,'z+',.8);
  a.b(mBlanc,XO+.5,XD-.5,E+7.9,E+8.05,ZR,ZR+.1,.01);a.b(mBlanc,XO+.5,XD-.5,E+8.85,E+9,ZR,ZR+.1,.01);a.b(mJour,XO+.6,XD-.6,E+8.05,E+8.85,ZR+.01,ZR+.03,0);a.b(mBlanc,(XO+XD)/2-.03,(XO+XD)/2+.03,E+8.05,E+8.85,ZR+.02,ZR+.08,0)}
 // boîtes aux lettres : un bloc gris anthracite, cinq colonnes de trois portes
 {const z0=ZR+4.2,z1=ZR+9.4,y0=E+4.1,y1=E+7.7,nc=5,nl=3;a.b(mBoite,XO,XO+.42,y0,y1,z0,z1,.02);
  for(let i=0;i<nc;i++)for(let j=0;j<nl;j++){const a0=z0+.06+i*(z1-z0-.12)/nc,a1=a0+(z1-z0-.12)/nc-.05,b0=y0+.06+j*(y1-y0-.12)/nl,b1=b0+(y1-y0-.12)/nl-.05;a.b(mBoite,XO+.42,XO+.45,b0,b1,a0,a1,.008);a.b(mFente,XO+.45,XO+.455,b1-.19,b1-.13,a0+.1,a1-.1,0);a.b(mPapier,XO+.45,XO+.455,b1-.4,b1-.29,a0+.14,a0+.62,0);a.g(mAcier,new THREE.CylinderGeometry(.035,.035,.02,10).rotateZ(PI/2),XO+.46,b0+.3,a1-.16)}}
 // un cadre sur le mur d'en face, des panneaux moulurés
 a.b(mCadre,XD-.06,XD,E+4.6,E+7,ZR+5.2,ZR+7,.01);a.b(mImage,XD-.068,XD-.058,E+4.78,E+6.82,ZR+5.38,ZR+6.82,0);
 const moulure=(x,d,z0,z1,y0,y1)=>{const t=.06,e=.035;for(const[u0,u1,v0,v1]of[[z0,z1,y0,y0+t],[z0,z1,y1-t,y1],[z0,z0+t,y0,y1],[z1-t,z1,y0,y1]])a.b(mMur,Math.min(x,x+d*e),Math.max(x,x+d*e),E+v0,E+v1,u0,u1,.012)};
 moulure(XO,1,ZR+.9,ZR+3.7,1.2,8.2);moulure(XO,1,ZR+10,ZA-.8,1.2,8.2);moulure(XD,-1,ZR+.9,ZR+4.6,1.2,8.2);moulure(XD,-1,ZR+7.6,ZA-4.9,1.2,8.2);
 // porte du local : bleu-gris, cinq trous d'aération en quinconce, poignée de laiton
 {const z0=ZA-4.2,L=2.9,f=(u,y,w)=>[XD-w,E+y,z0+u];f.d=1;const P=porte(a,L,8,mBleu);poser(a,P,f);for(const[u,y]of[[-.42,.42],[.42,.42],[0,0],[-.42,-.42],[.42,-.42]])a.g(mTrou,new THREE.CylinderGeometry(.065,.065,.02,12).rotateZ(PI/2),XD-P.w-.006,E+5.75+y,z0+L/2+u);bouton(a,XD-P.w-.01,E+3.7,z0+L-.85,'x-',.8)}
 // porte vitrée de la cour : cadre blanc, panneau plein en bas, grand vitrage, ferme-porte, poignée, une affichette (sans texte lisible)
 {const x0=XD+.3,x1=XD+.42,g0=gd.z0+.02,g1=gd.z1-.02,a0=a;{const a=atelier();PV_.g=new THREE.Group();PV_.g.position.set(x0+.06,0,g0);G.add(PV_.g);for(const z of[g0,g1-.22])a.b(mBlanc,x0,x1,E+.03,E+gd.h,z,z+.22,.015);a.b(mBlanc,x0,x1,E+gd.h-.28,E+gd.h,g0,g1,.015);a.b(mBlanc,x0,x1,E+.03,E+.3,g0,g1,.015);a.b(mBlanc,x0,x1,E+3,E+3.22,g0,g1,.015);
  a.b(mBlanc,x0+.03,x1-.03,E+.3,E+3,g0+.22,g1-.22,0);for(const[u0,u1,v0,v1]of[[g0+.42,g1-.42,.55,.62],[g0+.42,g1-.42,2.68,2.75],[g0+.42,g0+.49,.55,2.75],[g1-.49,g1-.42,.55,2.75]])a.b(mBlanc,x0-.012,x0+.02,E+v0,E+v1,u0,u1,.008);
  a.b(mAcier,x0-.16,x0,E+gd.h-.62,E+gd.h-.4,g0+.3,g0+1.25,.02);a.b(mAcier,x0-.1,x0-.07,E+gd.h-.5,E+gd.h-.46,g0+1.2,g1-.5,0);
  a.b(mBlanc,x0-.03,x0,E+3.7,E+4.5,g1-.5,g1-.32,.01);a.b(mBlanc,x0-.16,x0-.03,E+4.1,E+4.2,g1-.84,g1-.36,.02);
  a.b(mPapier,x0+.045,x0+.052,E+5.2,E+5.85,zc-.55,zc+.35,0);for(let i=0;i<4;i++)a.b(mFente,x0+.04,x0+.046,E+5.68-i*.1,E+5.7-i*.1,zc-.45,zc+(i==3?-.1:.25),0);
  const v=new THREE.Mesh(new THREE.PlaneGeometry(g1-g0-.44,gd.h-3.5),glassM);v.rotation.y=-PI/2;v.position.set(0,E+3.22+(gd.h-3.5)/2,zc-g0);PV_.g.add(v);for(const e of a.fin(PV_.g,{ombre:false}))e.geometry.translate(-x0-.06,0,-g0)}
  const c=new THREE.Mesh(new THREE.PlaneGeometry(7.4,9),cour.mur.material),u=c.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.26+u.getX(i)*.46,.04+u.getY(i)*.44);c.rotation.y=-PI/2;c.position.set(XD+2.75,E+4.4,zc);G.add(c);for(const z of[gd.z0-2.4,gd.z1+2.4])a0.b(mPierre,XD+.9,XD+2.75,E,E+gd.h+.6,Math.min(z,z+.05),Math.max(z,z+.05),0)}
 // petits détails du relevé : boîtier rouge d'alarme, grille ronde, plafonniers
 a.b(mRouge,XO,XO+.1,E+7.3,E+7.75,12.6,13.1,.02);a.g(mBlanc,new THREE.CylinderGeometry(.36,.36,.03,24).rotateZ(PI/2),XO+.02,E+8.4,14);
 for(const z of[ZR+3.5,ZR+11])a.g(mLampe,new THREE.SphereGeometry(.5,24,10,0,2*PI,PI/2,PI/2).scale(1,.42,1),(XO+XD)/2,E+HR-.03,z);
 a.g(mLampe,new THREE.SphereGeometry(.62,30,12,0,2*PI,PI/2,PI/2).scale(1,.42,1),gx(.28),E+HC-.03,gz(2.1));
 a.fin(G,{ombre:false})}

/* ---------- 15. La porte de Boba : elle s'ouvre vers l'intérieur, gonds côté +z ---------- */
const DR=new THREE.Group();DR.position.set(-26,0,PO.z1);G.parent.add(DR);
{const a=atelier(),hall=std('#ebe4e2',{roughness:.5}),ir=std('#2a2422',{metalness:.6,roughness:.45}),L=PO.z1-PO.z0;// repère local : la feuille s'étend vers -z
 a.b(hall,.0,.12,.03,8.2,-L,0,.012);
 for(let i=0;i<9;i++)for(const z of[-L+.1,-.1])a.g(hall,new THREE.SphereGeometry(.03,8,6),.13,.5+i*.9,z);
 for(const[p,q]of[[.05,2.95],[4.1,8.15]])a.g(ir,new THREE.CylinderGeometry(.045,.045,q-p,12),.24,(p+q)/2,-L+.27);a.b(ir,.12,.34,3.125,3.875,-L-.175+.0,-L+.675,.04);for(const y of[3.62,3.36])a.g(brass,new THREE.CylinderGeometry(.07,.07,.08,18).rotateZ(PI/2),.36,y,-L+.3);for(const y of[1.2,5.4,8.0])a.b(ir,.16,.28,y-.06,y+.06,-L+.17,-L+.37,.02);
 a.g(brass,new THREE.CylinderGeometry(.05,.05,.04,16).rotateZ(PI/2),.14,5.1,-1.4);
 // côté palier : bleu, trois panneaux, bouton de laiton au centre ; tranche au vieux rouge
 const f=(u,y,w)=>[-.05-w,y,-L+u];f.d=1;const P=porte(a,L,8.2+.32,mBleu,{nu:1,w:-.05,k:.8});poser(a,P,f);bouton(a,-.05-P.w-.005,3.85,-L/2,'x-');a.g(brass,new THREE.CylinderGeometry(.035,.035,.03,14).rotateZ(PI/2),-.05-P.w-.01,5.1,-L/2);
 const ro=std('#5a1c1d',{roughness:.6});a.b(ro,-.085,.115,.03,8.19,-L-.006,-L+.004,0);a.b(ro,-.085,.115,.03,8.19,-.004,.006,0);
 for(const m of a.fin(DR)){m.castShadow=true}}
const P_={o:0,v:0,but:0,max:1.17,lib:true}; // ouverture, en radians

/* ---------- 16. Marches : hauteur vraie (pour les pattes) et pente douce (pour le corps) ---------- */
const lignes=NEZ.map((b,k)=>{const a=surJour(k);return[a[0],a[1],b[0],b[1]]});
const cote=(k,x,z)=>{const[ax,az,bx,bz]=lignes[k],l=Math.hypot(bx-ax,bz-az),n=bas(k);const d=((x-ax)*n[0]+(z-az)*n[1]);return d};
const DEMI=gz(2.24); // la carte est coupée ici : avant, on descend ; après, on monte
const dansCage=(x,z)=>x>XE-.6&&x<XW+.2&&z>ZN-.2&&z<ZF+.2;
const frac=(x,z)=>{let k;if(z<DEMI){k=0;while(k<=16&&cote(k,x,z)>0)k++;if(k==0)return clamp(cote(0,x,z),-1,0);if(k>16)return 16.5;k--}else{k=16;while(k>=0&&cote(k,x,z)<=0)k--;if(k<0)return 0;if(k==16)return 16+clamp(cote(16,x,z)/1.1,0,1)}const a=cote(k,x,z),b=-cote(k+1,x,z);return k+a/Math.max(1e-4,a+b)}; // au pied comme en tête, on cherche depuis notre palier
const jour=(x,z)=>x>gx(JO.x0)+.02&&x<gx(JO.x1)-.02&&z>gz(JO.z0)+.02&&z<gz(JO.z1)-.02;
// y du dessus de la marche ; la partie du fond appartient à la volée qui monte
const sol=(x,z)=>{if(!dansCage(x,z))return 0;const f=frac(x,z);if(z<DEMI)return f<=0?0:-Math.min(16,Math.ceil(f))*h;return f>=16?0:F-Math.max(1,Math.ceil(f))*h};
const pente=(x,z)=>{if(!dansCage(x,z))return 0;const f=frac(x,z);return z<DEMI?-h*clamp(f+.5,0,16.5):F-h*clamp(f+.5,.5,17)};

/* ---------- 17. Obstacles ---------- */
const n0=ctx.solids.length,VUE=o=>{o.vue=1;return o},HB=3.95; // vue : on voit au travers (balustres, jour)
walls.push(solid(XO-1,XO,YB,YH,ZA-1,ZF+1),solid(XO-1,XD,-1,HC+1,ZA-1,ZA),solid(XO-1,XW+1,YB,YH,ZF,ZF+1),solid(XP1-.05,XW+1,YB,YH,ZN-.35,ZN),solid(XW,XW+1,YB,YH,ZN-1,ZF+1));
solid(XP0,XP1,0,HC,ZN-1.25,ZP);solid(XO,XP0,8.38,HC,ZL0,ZP,false);
VUE(solid(XE-.02,gx(JO.x1),-2*F,HB,gz(JO.z0),gz(JO.z1)));solid(XO,PN.x+.12,0,1.3*M,PN.z0-.05,PN.z1+.05).vue=0;
const barre=solid(XE+3.1,XW,-F,F,DEMI-.22,DEMI+.22);barre.vue=1;barre.b.collisionFilterMask=0; // coupe la carte entre la volée qui descend et celle qui monte
// marches : une boîte orientée chacune, pour les objets qui dégringolent
{const C=ctx.CANNON,W=ctx.W;for(const[y0,k0,k1]of[[0,1,16],[F,8,16]])for(let k=k0;k<=k1;k++){const a=lignes[k-1],b=lignes[k],ix=(a[0]+b[0])/2,iz=(a[1]+b[1])/2,ox=(a[2]+b[2])/2,oz=(a[3]+b[3])/2,l=Math.hypot(ox-ix,oz-iz),w=Math.hypot((a[0]+a[2]-b[0]-b[2])/2,(a[1]+a[3]-b[1]-b[3])/2)+.12,B=new C.Body({mass:0,shape:new C.Box(new C.Vec3(l/2+.1,.45,w/2))});B.position.set((ix+ox)/2,y0-k*h-.45,(iz+oz)/2);B.quaternion.setFromEuler(0,-Math.atan2(oz-iz,ox-ix),0);B.collisionFilterGroup=5;B.aabbNeedsUpdate=true;W.addBody(B)}
 const B=new C.Body({mass:0,shape:new C.Box(new C.Vec3((XE-XO)/2,.4,(ZF-ZA)/2)),position:new C.Vec3((XO+XE)/2,-F-.4,(ZA+ZF)/2)});B.collisionFilterGroup=5;W.addBody(B)}
for(const w of ctx.solids.slice(n0))w.b.collisionFilterGroup=5;
// battant ouvert : trois fins poteaux le long de la feuille
const feu=[.7,1.6,2.5].map(d=>{const x=-26+Math.sin(1.17)*d,z=PO.z1-Math.cos(1.17)*d,b=solid(x-.09,x+.09,0,8.2,z-.09,z+.09);b.fin=1;b.vue=1;b.y0=99;b.y1=100;b.b.position.y=-60;return b});
const porteC=solid(-26.12,-26,0,8.3,PO.z0,PO.z1);walls.push(porteC);porteC.porte=1;porteC.y0=99;porteC.y1=100;

/* ---------- 17 bis. Les étages de Boba ----------
   La carte des marches n'a qu'une couche, coupée à mi-volée (DEMI). Boba porte donc son étage (0 : le nôtre, -1 : le 1er, -2 : le rez-de-chaussée)
   et le côté de la coupe où elle se trouve ; franchir la coupe dans la volée change l'étage, sans saut de hauteur. */
const EB={e:0,c:0};
const gardeP=solid(XD-.1,XD+.35,0,8.3,PO.z0-.15,PO.z1+.15);gardeP.vue=1;gardeP.y0=99;gardeP.y1=100;gardeP.b.collisionFilterMask=0;gardeP.b.collisionFilterGroup=5; // aux autres étages, cette porte n'est pas la nôtre
const nivB=(x,z)=>{if(x<XE+2.9)return EB.e;const c=z<DEMI?0:1;return c==EB.c?EB.e:EB.e+(c?-1:1)};
const solE=(x,z,e)=>{if(!dansCage(x,z))return e*F;const f=frac(x,z);if(z<DEMI)return e<=-2?e*F:e*F+(f<=0?0:-Math.min(16,Math.ceil(f))*h);return e*F+(f>=16?0:F-Math.max(1,Math.ceil(f))*h)};
const solB=(x,z)=>solE(x,z,nivB(x,z));
const reglB=()=>{const b=EB.e==0&&EB.c==1||EB.e==-2&&EB.c==0;barre.y0=b?-F:99;barre.y1=b?F:100;const g=EB.e<0;gardeP.y0=g?0:99;gardeP.y1=g?8.3:100};
const suitB=(x,z)=>{const c=z<DEMI?0:1;if(c!=EB.c){if(x>XE+2.9&&dansCage(x,z)){const n=EB.e+(c?-1:1);if(n<=0&&n>=-2)EB.e=n}EB.c=c}reglB();return EB.e};
// points de passage pour changer d'étage depuis (x,z) : d=-1 descend, d=1 monte ; e : où rejoindre la volée par le palier, p : les girons puis le palier d'arrivée
const trajetB=(x,z,d)=>{const g=k=>{const q=giron(k,.58);return[q.x,q.z]},ext=(a,b,m)=>[a[0]+(a[0]-b[0])*m,a[1]+(a[1]-b[1])*m],haut=ext(g(1),g(2),1.5),pied=ext(g(16),g(15),1.6);
 const f=x>XE-.6&&z>ZN-.2&&dansCage(x,z)?frac(x,z):-1,vol=f>.2&&f<15.8&&!(EB.e==-2&&z<DEMI),k0=Math.ceil(f),p=[];
 if(d<0){if(!vol&&EB.e<=-2)return null;for(let k=vol?k0+1:1;k<=16;k++)p.push(g(k));p.push(pied);return{e:vol?null:haut,p}}
 if(!vol&&EB.e>=0)return null;for(let k=vol?k0-1:16;k>=1;k--)p.push(g(k));p.push(haut);return{e:vol?null:pied,p}};

/* ---------- 18. Lumière : la minuterie ---------- */
const MI={on:1,f:1,t:70,dur:75};
const clac=()=>snd((c,t)=>{noise(c,t,.03,1900,2.5,.12);noise(c,t+.018,.05,420,1.6,.14)});
const allume=(v=1)=>{MI.t=v?MI.dur:4+Math.random()*4;if(MI.on!=v){MI.on=v;clac()}};

/* ---------- 19. Interface rendue au jeu ---------- */
// milieu d'un giron (u : 0 côté jour, 1 côté mur), avec les caps utiles ; haut=1 : volée qui monte
const giron=(k,u=.5,haut=0)=>{const p=q=>[lerp(q[0],q[2],u),lerp(q[1],q[3],u)],A=p(lignes[k-1]),B=p(lignes[k]),a=lignes[k-1],b=lignes[k],dx=a[0]+b[0]-a[2]-b[2],dz=a[1]+b[1]-a[3]-b[3];return{x:(A[0]+B[0])/2,z:(A[1]+B[1])/2,y:(haut?F:0)-k*h,jour:Math.atan2(dx,dz),descend:Math.atan2(B[0]-A[0],B[1]-A[1])}};
const api={EB,solB,suitB,reglB,trajetB,cour,giron,G,DR,MI,P:P_,M,F,h,XO,XE,XW,XD,ZA,ZN,ZF,ZP,HC,PO,DEMI,gx,gz,sol,pente,frac,jour,porteC,MB,allume,lampe:[gx(.28),HC-.42,gz(2.1)],
 box:[XO,XW,ZA,ZF,HC],dansCage,
 // la caméra peut-elle se tenir là ? (au-dessus d'une volée et sous la suivante, dans le jour, ou sur le palier)
 libre(p,m=.35){const{x,y,z}=p;
  /* rez-de-chaussée : le couloir de la rue, puis le hall (sous la volée qui descend du 1er, au-dessus de celle qui y arrive) */
  {const E=-2*F;if(y>E+.22&&y<E+HC-m){if(z<ZA+m)return x>XO+m&&x<XD-m&&z>ZA-16+m&&y<E+9.2-m;if(x>XO+m&&x<XW-m&&z<ZF-m&&!(x>XD-m&&z<ZN+m)&&!(x>XE-.1&&jour(x,z))){if(!(x>XE-.6&&z>ZN-.2))return true;const f=frac(x,z);return z<DEMI?y<-F-f*h-1.5-m:f>=16?true:y>E+F-Math.ceil(f)*h+.22&&y<E+F-f*h+7}}}
  return this.lib0(x,y,z,m)||this.lib0(x,y+F,z,m)},
 lib0(x,y,z,m){if(x<XO+m||x>XW-m||z<ZA+m||z>ZF-m)return false;if(x<XD+m&&z<ZP+m&&y>HA-m)return false;if(x>XE-.1&&jour(x,z))return y>-F+.3&&y<F+5;const f=x>XE-.6&&z>ZN-.2?frac(x,z):-1;if(f<=0||f>=16)return x>XD-m&&z<ZN+m?false:y>.22&&y<HC-m;
  const a=-Math.ceil(f)*h;return y>a+m&&y<F+sous(f)-m||y>F+a+m&&y<F+a+8},
 // hauteur des marches de la volée qui descend, sur toute sa longueur (pour les humains qui sortent)
 solBas:(x,z)=>dansCage(x,z)?-Math.min(NM,Math.max(0,Math.ceil(frac(x,z)-1e-4)))*h:0,
 penteBas:(x,z)=>dansCage(x,z)?-h*clamp(frac(x,z)+.5,0,NM):0,
 // premier point du sol ou des marches touché par un rayon
 vise(r,max){const p=V();for(let t=.3;t<Math.min(max,60);t+=.1){r.at(t,p);if(p.x<XO||p.x>XW||p.z<ZA||p.z>ZF||p.x>XE&&jour(p.x,p.z))continue;if(p.x>XD&&p.z<ZN)continue;if(p.y<=sol(p.x,p.z)&&p.y>-6.4)return p.clone()}return null},
 loinFonte(p){const a=gx(JO.x0),b=gx(JO.x1),c=gz(JO.z0),d=gz(JO.z1),x=p.x,z=p.z,i=x>a&&x<b&&z>c&&z<d,e=i?Math.min(x-a,b-x,z-c,d-z):Math.hypot(x-clamp(x,a,b),z-clamp(z,c,d));return e>(i?.95:.7)},
 // point pris dans une dalle ou une volée : il cache ce qui est derrière
 plein(x,y,z){if(x<XO||x>XW||z<ZA||z>ZF||x>XE&&jour(x,z))return false;const f=x>XE-.6&&z>ZN-.2?frac(x,z):-1;if(f<=0||f>=16){for(const e of[0,F,-F])if(y<e-.01&&y>e-EP)return true;return false}const a=-Math.ceil(f)*h,b=sous(f);for(const e of[0,F,2*F])if(y<e+a-.02&&y>e+b)return true;return false},
 feuille(p,q){if(P_.o<.05)return false;const x0=-26,z0=PO.z1,x1=x0+Math.sin(P_.o)*2.75,z1=z0-Math.cos(P_.o)*2.75,D=(q.x-p.x)*(z1-z0)-(q.z-p.z)*(x1-x0);if(Math.abs(D)<1e-6)return false;const t=((x0-p.x)*(z1-z0)-(z0-p.z)*(x1-x0))/D,u=((x0-p.x)*(q.z-p.z)-(z0-p.z)*(q.x-p.x))/D;return t>0&&t<1&&u>0&&u<1&&lerp(p.y,q.y,t)<8.2},
 masque(p,q){const d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z),n=Math.ceil(d/.22);for(let i=1;i<n;i++){const u=i/n;if(api.plein(lerp(p.x,q.x,u),lerp(p.y,q.y,u),lerp(p.z,q.z,u)))return true}return false},
 // un objet est perdu s'il quitte la cage
 perdu:p=>!(p.x>XO-.3&&p.x<XW+.3&&p.z>ZA-.3&&p.z<ZF+.3&&p.y>-F-1&&p.y<HC+4),
 // la porte : cible, vitesse amortie, collision
 /* porte vitrée du hall (vers la cour) : v = 1 l'ouvre, 0 la laisse au ferme-porte ; net : sans mouvement */
 courP(v=1,net=0){PV_.but=v?PV_.max:0;if(net){PV_.o=PV_.but;PV_.v=0;if(PV_.g)PV_.g.rotation.y=PV_.o}},PV:PV_,
 ouvre(v=1,vite=1){P_.but=v?P_.max:0;P_.k=vite;if(v&&!MI.on)allume(1)},
 ouverte:()=>P_.o>.62,fermee:()=>P_.o<.02,
 // une porte lourde sur ses gonds : on la lance, elle file sur son élan, touche la butée et revient un peu ; p.air : poussée du courant d'air, p.vent : c'est lui qui la ferme
 tick(dt,t){if(dt>0&&PV_.g&&(PV_.but||PV_.o>0||PV_.v)){const q=PV_,n=Math.max(1,Math.ceil(dt/.01)),h=dt/n;for(let i=0;i<n;i++){const c=q.but?(q.but-q.o)*26-q.v*7.5:-1.5-q.v*(q.o<.2?7:2.6);q.v+=c*h;q.o+=q.v*h;if(q.o>q.max){q.o=q.max;q.v*=-.25}if(q.o<=0){q.o=0;q.v=0;break}}q.g.rotation.y=q.o}{const p=P_,n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n,k=p.k||1,m=p.max;if(p.but!=p.b0){p.b0=p.but;p.plein=0;if(p.but)p.vent=0}
  for(let i=0;i<n;i++){if(!p.but&&!p.o&&p.v<=0){p.v=0;break}let c=p.air||0;
   if(p.but>0){if(p.plein)c+=Math.max(0,m*.8-p.o)*14;else if(p.o<m*.5)c+=8*k*(1-p.v/(2.1*Math.sqrt(k)));else if(p.v<.5&&p.o<m*.985)c+=(.5-p.v)*11}
   else c+=p.vent?-1.1-2.6*(1-p.o/m):p.o>m*.4?-6*k*(1+p.v/(1.7*Math.sqrt(k))):p.v>-.6?-(p.v+.6)*12:0;
   if(!p.v&&Math.abs(c)<.45)continue;p.v+=c*h;const f=(.3+.45*Math.abs(p.v))*h;p.v=Math.abs(p.v)<=f?0:p.v-Math.sign(p.v)*f;p.o+=p.v*h;
   if(p.o>=m){p.o=m;if(p.v>.25)p.heurt=p.v;p.v*=-.28;p.plein=1}else if(p.o<=0){p.o=0;if(p.v<-.15)p.heurt=p.v;p.v=p.v<-1.6?-p.v*.1:0}}
  if(p.but>0&&p.o>m*.975)p.plein=1;DR.rotation.y=-p.o}
  const f=P_.o>.35;if(f!=P_.lib){P_.lib=f;const b=porteC.b;b.position.y=f?-60:4.15;porteC.y0=f?99:0;porteC.y1=f?100:8.3;for(const p of feu){p.y0=f?0:99;p.y1=f?8.2:100;p.b.position.y=f?4.1:-60}if(api.surPorte)api.surPorte(f)}
  MI.f+=(MI.on-MI.f)*(1-Math.exp(-dt*(MI.on?16:9)));const s=MI.on?1:0;mLampe.emissiveIntensity=.02+5*MI.f;mVoy.emissiveIntensity=MI.on?.5:2.8}};
return api};
