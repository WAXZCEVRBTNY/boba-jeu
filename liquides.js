/* ============================================================================
   L'EAU DE L'APPARTEMENT : le gobelet, la gamelle, les flaques et les pattes mouillées
   Surface : modes propres d'un récipient rond (théorie linéaire du ballottement), chacun à sa vraie fréquence.
   Flaque : film mince sur une grille ; il avance là où il dépasse le seuil du support, coule par-dessus le bord, puis sèche par les côtés.
   Unités : 4 = 1 m, donc 39 = la pesanteur.
   LIQUIDES(ctx) rend une petite interface au jeu :
     tick(dt,t)        à chaque image, une fois les objets à leur place
     lape(p,f)         coup de langue ou de patte à la surface du récipient le plus proche du point p (f : force, 1 = une langue)
     secousse(x,z,v)   quelque chose de lourd retombe près de là : l'eau frémit
     verse(x,z,y,q)    q (1 = un gobelet plein) tombe en x,z sur le support de hauteur y
     essuie()          tout le monde a rangé : plus une goutte nulle part
     eponge(x,z,y,a)   l'éponge passe à plat sur le support de hauteur y, tournée de a : elle boit ce qu'elle couvre ; rend l'eau bue (1 = un gobelet plein)
     aEssuyer()        les flaques qui valent le déplacement ; bande(x,z,y,a,vm) : où celui qui se tient en x,z, tourné vers a, doit passer ensuite
   ============================================================================ */
window.LIQUIDES=function(ctx){
const{THREE,scene,gob,bol,solides}=ctx,G=39,PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- 1. Matière : l'eau ne se voit que par ses reflets et par ce qu'elle assombrit ---------- */
// la couleur est dosée par l'opacité, les reflets non : un film d'eau presque invisible brille quand même
const eau=(o,avant,normale)=>{const m=new THREE.MeshPhysicalMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,roughness:.04,ior:1.33,envMapIntensity:1.5,...o});m.customProgramCacheKey=()=>'eau'+avant+normale;m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u||{});
 if(m.userData.sommet)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+m.userData.sommet[0]).replace('#include <begin_vertex>','#include <begin_vertex>\n'+m.userData.sommet[1]);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nfloat eR=1.,eL=0.;\n'+avant).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normale).replace('#include <premultiplied_alpha_fragment>','gl_FragColor.rgb=totalDiffuse*gl_FragColor.a+totalSpecular*eR+(eL>0.?totalDiffuse/max(diffuseColor.rgb,vec3(.01))*eL:vec3(0.));')};return m};
const rasant='float eF=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);';

/* ---------- 2. Surface libre dans un récipient rond ---------- */
const bessel=(m,x)=>{let t=1,s=0;for(let k=1;k<=m;k++)t*=x/2/k;for(let k=0;k<34;k++){s+=t;t*=-x*x/4/((k+1)*(k+1+m))}return s};
// [nombre de diamètres immobiles, zéro de la dérivée de Bessel] ; le premier mode (1.841) est la surface qui penche, traitée à part
const MODES=[[0,3.8317],[0,7.0156],[0,10.1735],[1,5.3314],[2,3.0542],[2,6.7061],[3,4.2012],[4,5.3176]].flatMap(([m,x])=>(m?[0,1]:[0]).map(s=>({m,x,s,n:(m?PI:2*PI)*.5*(1-m*m/(x*x))*bessel(m,x)**2}))),NM=MODES.length;
const phi=(o,r,a)=>bessel(o.m,o.x*r)*(o.m?o.s?Math.sin(o.m*a):Math.cos(o.m*a):1);
const RH=[.17,.34,.5,.65,.78,.885,.95,.985,1],NA=48,NV=1+RH.length*NA,FORME=new Float32Array(NV*NM),CS=Float32Array.from({length:NA*2},(_,i)=>i%2?Math.sin((i>>1)/NA*2*PI):Math.cos((i>>1)/NA*2*PI));
MODES.forEach((o,j)=>{FORME[j]=phi(o,0,0);RH.forEach((r,k)=>{for(let a=0;a<NA;a++)FORME[(1+k*NA+a)*NM+j]=phi(o,r,a/NA*2*PI)})});
const INDEX=[];for(let a=0;a<NA;a++){const b=(a+1)%NA;INDEX.push(0,1+b,1+a);for(let k=0;k<RH.length-1;k++){const p=1+k*NA+a,q=1+k*NA+b;INDEX.push(p,q,p+NA,q,q+NA,p+NA)}}
// par : groupe qui la porte (axe y = axe du récipient) ; niv : hauteur de l'eau ; fond, haut : du récipient ; mur(y) : rayon intérieur
function nappe(par,{niv,fond,haut,mur,mat,corps}){
 const P=new Float32Array(NV*3),ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(P,3));ge.setIndex(INDEX);const K=new Float32Array(NV);ge.setAttribute('aC',new THREE.BufferAttribute(K,1));const m=new THREE.Mesh(ge,mat);m.frustumCulled=false;m.renderOrder=2;m.receiveShadow=true;par.add(m);
 let B=null,bm=null;if(corps){B=new Float32Array(NA*6);const g=new THREE.BufferGeometry(),I=[];for(let a=0;a<NA;a++){const b=(a+1)%NA;I.push(a,NA+a,b,b,NA+a,NA+b)}g.setAttribute('position',new THREE.BufferAttribute(B,3));g.setIndex(I);bm=new THREE.Mesh(g,corps);bm.frustumCulled=false;bm.renderOrder=1;par.add(bm)}
 const q=new Float32Array(NM),v=new Float32Array(NM),w2=new Float32Array(NM),N={par,niv,sx:0,sz:0,ux:0,uz:0,q,v,vit:9,vu:null,m,bm};let nv=-9,R=.2,W2=100;
 const accorde=()=>{if(Math.abs(N.niv-nv)<.002)return;nv=N.niv;R=mur(nv);const p=Math.max(.03,nv-fond);W2=1.841*G/R*Math.tanh(1.841*p/R);MODES.forEach((o,j)=>w2[j]=o.x*G/R*Math.tanh(o.x*p/R))};
 // ex, ez : pente d'équilibre dans le repère du récipient ; dx, dz : changement de vitesse du récipient depuis l'image d'avant
 N.pas=(dt,ex,ez,dx,dz)=>{accorde();N.ux-=W2*dx/G;N.uz-=W2*dz/G;const n=Math.max(1,Math.ceil(dt/.005)),h=dt/n,W=Math.sqrt(W2);let E=0;
  for(let i=0;i<n;i++){N.ux+=(-W2*(N.sx-ex)-.055*W*N.ux)*h;N.uz+=(-W2*(N.sz-ez)-.055*W*N.uz)*h;N.sx+=N.ux*h;N.sz+=N.uz*h;for(let j=0;j<NM;j++){const w=w2[j];v[j]+=(-w*q[j]-.1*Math.sqrt(w)*v[j])*h;q[j]+=v[j]*h}}
  // une vague trop haute déferle : elle perd son élan, et une partie passe aux petites rides
  const l=Math.hypot(N.sx-ex,N.sz-ez);if(l>.75){const k=.75/l;N.sx=ex+(N.sx-ex)*k;N.sz=ez+(N.sz-ez)*k;N.ux*=.72;N.uz*=.72;for(let j=0;j<NM;j++)v[j]+=rnd(-.05,.05)}
  for(let j=0;j<NM;j++){const L=.03;if(Math.abs(q[j])>L){q[j]=Math.sign(q[j])*L;v[j]*=.5}E+=Math.abs(v[j])+Math.abs(q[j])*20}
  N.vit=E+Math.hypot(N.ux,N.uz)*R+l*4;return Math.hypot(N.sx,N.sz)};
 // coup donné en x,z (repère du récipient) sur un disque de rayon r, à la vitesse f
 N.coup=(x,z,f,r=.035)=>{accorde();const a=Math.atan2(z,x),d=Math.min(.95,Math.hypot(x,z)/R),s=r/R;for(let j=0;j<NM;j++){const o=MODES[j];v[j]-=f*PI*s*s*phi(o,d,a)/o.n*Math.exp(-((o.x*s)**2)/4)}};
 N.dessine=()=>{const cle=N.niv+N.sx*7+N.sz*13;if(N.vit<.004&&N.vu!=null&&Math.abs(cle-N.vu)<2e-4)return;N.vu=N.vit<.004?cle:null;accorde();
  let y=N.niv;for(let j=0;j<NM;j++)y+=q[j]*FORME[j];P[0]=P[2]=0;P[1]=Math.max(fond+.002,y);const nr=RH.length;
  for(let a=0;a<NA;a++){const c=CS[a*2],s=CS[a*2+1],e=N.sx*c+N.sz*s,o=1+(nr-1)*NA+a;let yb=0,b=R;for(let j=0;j<NM;j++)yb+=q[j]*FORME[o*NM+j];for(let i=0;i<3;i++)b=mur(clamp(N.niv+e*b+yb,fond,haut));
   for(let k=0;k<nr;k++){const i=1+k*NA+a,r=RH[k]*b;let h=N.niv+e*r+.006*Math.exp(-(b-r)/.012);for(let j=0;j<NM;j++)h+=q[j]*FORME[i*NM+j];P[i*3]=r*c;P[i*3+1]=clamp(h,fond+.002,haut+.01);P[i*3+2]=r*s}
   if(B){const i=o*3,f=mur(fond);B[a*3]=P[i];B[a*3+1]=P[i+1];B[a*3+2]=P[i+2];B[(NA+a)*3]=f*c;B[(NA+a)*3+1]=fond;B[(NA+a)*3+2]=f*s}}
  {const u=.25*Math.max(.02,N.niv-fond)/(R*R);for(let i=0;i<NV;i++){let c=0;for(let j=0;j<NM;j++)c-=q[j]*MODES[j].x*MODES[j].x*FORME[i*NM+j];K[i]=clamp(c*u,-.4,.4)}ge.attributes.aC.needsUpdate=true}
  ge.attributes.position.needsUpdate=true;ge.computeVertexNormals();if(B){bm.geometry.attributes.position.needsUpdate=true;bm.geometry.computeVertexNormals()}};
 N.montre=o=>{m.visible=o;if(bm)bm.visible=o};return N}

/* ---------- 3. Les deux récipients ---------- */
for(const o of[gob.w,gob.c,gob.o])o?.removeFromParent();for(const o of[...bol.mesh.children])if(/^(Circle|Ring)/.test(o.geometry?.type||''))o.removeFromParent();
const GH=.32,GF=-.293,murG=y=>.171+.085*clamp((y+GH)/.64,0,1),nivG=e=>-.27+.4*e;
const verre=nappe(gob.mesh,{niv:nivG(gob.eau),fond:GF,haut:GH,mur:murG,mat:eau({color:'#8fa9b0',side:2,envMapIntensity:2.4},'',rasant+'diffuseColor.a=.06+.42*eF;'),corps:eau({color:'#1b2a2e',side:2,roughness:.08,envMapIntensity:1.1},'','diffuseColor.a=.09+.68*pow(1.-abs(dot(normalize(vViewPosition),normal)),1.7);eR=.8;')});
const BF=.05,murB=y=>{const c=clamp(1-Math.pow(clamp((y-.04)/.3456,0,1),1/.92),0,1);return .4*(.45+.55*Math.pow(Math.max(0,1-c*c),.4))-.024},nivB=e=>.1+.1*e;
// au fond de la porcelaine, chaque ride concentre la lumière ou l'écarte
const matB=eau({color:'#35494f',side:2,envMapIntensity:3},'varying float vC;',rasant+'diffuseColor.a=clamp(.24+.3*eF-min(vC,0.)*1.3,0.,.7);eL=max(vC,0.)*1.1;');matB.userData={sommet:['attribute float aC;varying float vC;','vC=aC;']};
const gamelle=nappe(bol.mesh,{niv:nivB(1),fond:BF,haut:.35,mur:murB,mat:matB});
let eauB=1,repas=1;

/* ---------- 4. Flaques ---------- */
const N=60,C=.042,FI=.011,LA=N*C,PLEIN=1150; // grille, maille, épaisseur d'une flaque au repos ; contenu d'un gobelet plein, en mailles mouillées
const ALEA=(()=>{const h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},l=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};return(x,y)=>.65*l(x,y)+.35*l(x*2.7+9,y*2.7+4)})();
const PLAN=(()=>{const g=new THREE.PlaneGeometry(LA,LA);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,p.getX(i)/LA+.5,p.getZ(i)/LA+.5);return g})();
const FILM=`uniform sampler2D fH;uniform float fA,fT;varying vec2 vF;
float fB(vec2 u){vec2 p=u*${N}.-.5,i=floor(p),f=p-i,g=1.-f,w0=g*g*g/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3,s0=w0+w1,s1=w2+w3,a=(i-.5+w1/s0)/${N}.,b=(i+1.5+w3/s1)/${N}.;
return (texture2D(fH,a).r*s0.x+texture2D(fH,vec2(b.x,a.y)).r*s1.x)*s0.y+(texture2D(fH,vec2(a.x,b.y)).r*s0.x+texture2D(fH,b).r*s1.x)*s1.y;}
float fP(float d){return sqrt(clamp((d-.26)/.7,0.,1.))+.12*max(d-1.,0.);}`;
const FNOR=`{float d=fB(vF);if(d<.03)discard;const float e=.0058;float h=fP(d);vec2 g=vec2(fP(fB(vF+vec2(e,0.)))-h,fP(fB(vF+vec2(0.,e)))-h)*${(FI/(.0058*LA)).toFixed(4)};
if(fA>.01){vec2 q=vF*${LA.toFixed(2)};g+=fA*.05*vec2(sin(q.x*31.+q.y*17.+fT*19.)+sin(q.x*-23.+q.y*37.-fT*15.),sin(q.y*29.-q.x*13.+fT*17.)+sin(q.x*41.+q.y*19.-fT*21.));}
normal=normalize((viewMatrix*vec4(-g.x,1.,-g.y,0.)).xyz);diffuseColor.a=.13*smoothstep(.03,.24,d)+.3*smoothstep(.2,.45,d);eR=smoothstep(.22,.4,d);}`;
const flaques=[0,1,2].map(()=>{const H=new Uint16Array(N*N),tx=new THREE.DataTexture(H,N,N,THREE.RedFormat,THREE.HalfFloatType);tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.needsUpdate=true;
 const mt=eau({color:'#0d0a08',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},FILM,FNOR);mt.userData={u:{fH:{value:tx},fA:{value:0},fT:{value:0}},sommet:['varying vec2 vF;','vF=uv;']};
 const m=new THREE.Mesh(PLAN,mt);m.visible=false;m.receiveShadow=true;m.renderOrder=1;scene.add(m);return{d:new Float32Array(N*N),e:new Float32Array(N*N),s:new Float32Array(N*N),k:new Uint8Array(N*N),w:new Uint8Array(N*N),c:new Uint8Array(N*N),H,tx,m,u:mt.userData.u,on:0,act:0,ag:0,t:0,y:0,x:0,z:0,ess:0,bas:null}});
const demi=THREE.DataUtils.toHalfFloat,VX=[1,-1,N,-N];
// où l'eau peut aller : 1 le support, 0 le vide au-delà du bord, 2 un meuble ou un mur
function installe(f,x,z,y){f.on=1;f.act=1;f.ag=1;f.t=0;f.ess=0;f.sec=0;f.chute=0;f.ep=0;f.non=0;f.d.fill(0);f.w.fill(0);f.rc=0;f.bo=[N,0,N,0];place(f,x,z,y)}
// la grille suit la flaque quand elle approche de son bord
function recadre(f){const b=f.bo,W=b[1]-b[0],H=b[3]-b[2];if(b[0]>3&&b[1]<N-4&&b[2]>3&&b[3]<N-4||f.rc>12)return;const i=W<N-9?Math.round((b[0]+b[1]-N)/2):0,j=H<N-9?Math.round((b[2]+b[3]-N)/2):0;if(Math.abs(i)<2&&Math.abs(j)<2)return;f.rc=(f.rc||0)+1;for(const A of[f.d,f.w]){const d=A.slice();A.fill(0);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=d[y*N+x],u=x-i,w=y-j;if(v&&u>=0&&w>=0&&u<N&&w<N)A[w*N+u]=v}}f.bo=[b[0]-i,b[1]-i,b[2]-j,b[3]-j];place(f,f.x+i*C,f.z+j*C,f.y)}
function place(f,x,z,y){f.x=x;f.z=z;f.y=y;f.m.position.set(x,y+.005,z);const L=solides.filter(b=>b.x1>x-LA/2&&b.x0<x+LA/2&&b.z1>z-LA/2&&b.z0<z+LA/2),S=L.filter(b=>Math.abs(b.y1-y)<.06),O=L.filter(b=>b.nav&&!b.hum&&b.y0<y+.05&&b.y1>y+.12),D=L.filter(b=>!b.hum&&b.y0>y+.3&&b.y0<y+4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=x+(i+.5)*C-LA/2,Z=z+(j+.5)*C-LA/2,n=j*N+i;f.s[n]=.72+.85*ALEA(X*4.3+y*7,Z*4.3);let k=y<.02?1:0;if(!k)for(const b of S){const u=Math.min(X-b.x0,b.x1-X),v=Math.min(Z-b.z0,b.z1-Z);if(u>.03&&v>.03&&(u>.17||v>.17||Math.hypot(.17-u,.17-v)<.15)){k=1;break}}for(const b of O)if(X>b.x0-.01&&X<b.x1+.01&&Z>b.z0-.01&&Z<b.z1+.01){k=2;break}f.k[n]=i&&j&&i<N-1&&j<N-1?k:2;f.c[n]=D.some(b=>X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1)?1:0}} // c : sous un meuble, la main n'y va pas
function verse(x,z,y,q){if(!(q>0)||ctx.absorbe(x,z,y))return;let f=flaques.find(f=>f.on&&!f.ess&&Math.abs(f.y-y)<.06&&Math.abs(f.x-x)<LA*.42&&Math.abs(f.z-z)<LA*.42);if(!f){f=flaques.find(f=>!f.on)||flaques.reduce((a,b)=>a.t>b.t?a:b);installe(f,x,z,y)}
 const n=q*PLEIN,i0=clamp(Math.round((x-f.x+LA/2)/C-.5),2,N-3),j0=clamp(Math.round((z-f.z+LA/2)/C-.5),2,N-3);let S=0;const L=[];for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const k=(j0+j)*N+i0+i,w=Math.exp(-(i*i+j*j)*.5);if(f.k[k]==1){S+=w;L.push([k,w])}}
 if(!S){f.chute+=n;f.cx=x;f.cz=z}else for(const[k,w]of L)f.d[k]+=n*w/S;const b=f.bo;b[0]=Math.min(b[0],i0-2);b[1]=Math.max(b[1],i0+2);b[2]=Math.min(b[2],j0-2);b[3]=Math.max(b[3],j0+2);f.act=1;f.ag=Math.min(1,f.ag+.3);f.sec=0;f.non=0;f.w.fill(0);f.id=++nF}
let nF=0; // de l'eau versée, même au même endroit, fait une flaque neuve pour celui qui éponge
function coule(f){const{d,e,s,k,w,bo:b}=f;let M=0,px=0,pz=0,pv=0;const i0=Math.max(1,b[0]),i1=Math.min(N-2,b[1]),j0=Math.max(1,b[2]),j1=Math.min(N-2,b[3]);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=j*N+i,a=d[n];if(a<=.001)continue;for(const v of VX){const o=n+v,t=k[o];if(t==2)continue;if(w[o]&&t){if(a<=s[o]+.35)continue;w[o]=0}let q;if(!t){if(a<.62)continue;q=.24*(a-.5);pv+=q;px+=q*(i+(v==1?1:v==-1?-1:0));pz+=q*(j+(v==N?1:v==-N?-1:0));e[n]-=q;continue}
   const c=d[o];if(c>.03){if(a<=c)continue;q=.19*(a-c)}else{if(a<=s[o])continue;q=.2*(a-s[o]*.5)}e[n]-=q;e[o]+=q;if(q>M)M=q}}
 let a0=N,a1=0,c0=N,c1=0;for(let j=j0-1;j<=j1+1;j++)for(let i=i0-1;i<=i1+1;i++){const n=j*N+i;if(e[n]){d[n]=Math.max(0,d[n]+e[n]);e[n]=0}if(d[n]>.001){if(i<a0)a0=i;if(i>a1)a1=i;if(j<c0)c0=j;if(j>c1)c1=j}}
 f.bo=[a0,a1,c0,c1];if(pv){f.chute+=pv;f.cx=f.x+(px/pv+.5)*C-LA/2;f.cz=f.z+(pz/pv+.5)*C-LA/2}return M}
const essuie=()=>{for(const f of flaques)if(f.on)f.ess=1};
// l'éponge laisse derrière elle un support humide, sans reflet, où l'eau d'à côté ne revient que si elle est haute ; il sèche en une douzaine de secondes
const HUMIDE=.19,mouille_=(f,n)=>f.d[n]>.24&&f.k[n]==1&&!f.c[n];
function eponge(x,z,y,a){let bu=0;const c=Math.cos(a),s=Math.sin(a);for(const f of flaques){if(!f.on||Math.abs(f.y-y)>.1)continue;const I=v=>clamp(Math.floor((v+LA/2)/C),1,N-2);let t=0;
 for(let j=I(z-f.z-.19);j<=I(z-f.z+.19);j++)for(let i=I(x-f.x-.19);i<=I(x-f.x+.19);i++){const n=j*N+i;if(f.d[n]<=.03||f.k[n]!=1)continue;const X=f.x+(i+.5)*C-LA/2-x,Z=f.z+(j+.5)*C-LA/2-z;if(Math.abs(X*c-Z*s)>.165||Math.abs(X*s+Z*c)>.1)continue;if(f.d[n]>HUMIDE){bu+=f.d[n]-HUMIDE;f.d[n]=HUMIDE;t=1}f.w[n]=1}
 if(t){f.act=1;f.ep=1;f.ag=Math.min(1,f.ag+.2)}}return bu/PLEIN}
const aEssuyer=()=>{const L=[];for(const f of flaques){if(!f.on||f.ess||f.non||f.t<1.6)continue;const b=f.bo;let n=0,X=0,Z=0;for(let j=b[2];j<=b[3];j++)for(let i=b[0];i<=b[1];i++)if(mouille_(f,j*N+i)){n++;X+=i;Z+=j}if(n>80)L.push({f,n,y:f.y,x:f.x+(X/n+.5)*C-LA/2,z:f.z+(Z/n+.5)*C-LA/2})}return L};
// la bande mouillée la plus éloignée en deçà de vm, dans son repère à lui (u vers sa gauche, v devant) ; rien quand sa main droite a tout passé
function bande(x,z,y,a,vm){const c=Math.cos(a),s=Math.sin(a),P=[];let v1=-9;for(const f of flaques){if(!f.on||f.ess||Math.abs(f.y-y)>.1)continue;const b=f.bo;for(let j=b[2];j<=b[3];j++)for(let i=b[0];i<=b[1];i++){if(!mouille_(f,j*N+i))continue;const X=f.x+(i+.5)*C-LA/2-x,Z=f.z+(j+.5)*C-LA/2-z,u=X*c-Z*s,v=X*s+Z*c;if(v<.7||v>=vm||Math.hypot(u+.45,v-(y<2.6?1.2:.8))>(y<2.6?1.5:1.25))continue;P.push(u,v);if(v>v1)v1=v}}
 if(P.length<16)return null;let u0=9,u1=-9;for(let i=0;i<P.length;i+=2)if(P[i+1]>v1-.18){u0=Math.min(u0,P[i]);u1=Math.max(u1,P[i])}return{v:v1-.07,u0:u0-.05,u1:u1+.05,n:P.length/2}}
// profondeur de l'eau sous un point (en épaisseurs de film), sur le support de hauteur y
const fond_=(x,z,y)=>{for(const f of flaques)if(f.on&&Math.abs(f.y-y)<.1){const i=Math.floor((x-f.x+LA/2)/C),j=Math.floor((z-f.z+LA/2)/C);if(i>0&&j>0&&i<N&&j<N&&f.d[j*N+i]>.25)return f}return null};

/* ---------- 5. Pattes mouillées : chaque pas pose une empreinte plus pâle que la précédente ---------- */
const NE=56,EMP=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.filter='blur(1.2px)';const r=(a,b,u,v,t)=>{x.beginPath();x.ellipse(a,b,u,v,t,0,7);x.fill()};x.beginPath();x.moveTo(32,31);x.bezierCurveTo(45,31,51,47,43,51);x.bezierCurveTo(37,53,27,53,21,51);x.bezierCurveTo(13,47,19,31,32,31);x.fill();r(12,28,5.6,7.4,-.45);r(24,16,5.8,8.2,-.14);r(40,16,5.8,8.2,.14);r(52,28,5.6,7.4,.45);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t})();
const pas=(()=>{const g=new THREE.PlaneGeometry(.17,.17);g.rotateX(-PI/2);const a=new THREE.InstancedBufferAttribute(new Float32Array(NE),1);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aO',a);
 const mt=eau({color:'#0d0a08',polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},'uniform sampler2D pT;varying vec2 vP;varying float vO;','{float a=texture2D(pT,vP).r*vO;if(a<.01)discard;diffuseColor.a=.5*a;eR=a;}');mt.userData={u:{pT:{value:EMP}},sommet:['attribute float aO;varying vec2 vP;varying float vO;','vP=uv;vO=aO;']};
 const m=new THREE.InstancedMesh(g,mt,NE);m.count=0;m.frustumCulled=false;m.renderOrder=1;scene.add(m);return{m,a,L:Array.from({length:NE},()=>({o:0,v:1})),i:0,n:0}})();
const patte={},O3=new THREE.Object3D();
function empreinte(x,y,z,ry,o){const i=pas.i;pas.i=(i+1)%NE;pas.n=Math.max(pas.n,i+1);O3.position.set(x,y+.006,z);O3.rotation.set(0,ry+PI+rnd(-.12,.12),0);O3.scale.setScalar(rnd(.94,1.06));O3.updateMatrix();pas.m.setMatrixAt(i,O3.matrix);pas.m.instanceMatrix.needsUpdate=true;pas.L[i].o=o;pas.L[i].v=rnd(20,34);pas.m.count=pas.n}
function marche(dt,S,FT){const y=ctx.appui(S.x,S.z,S.y+.1),dur=!S.air&&!S.rel&&Math.abs(y-S.y)<.14&&!ctx.mou();for(const k in FT){const f=FT[k],w=patte[k]||(patte[k]={h:0,m:0}),p=f.m;if(!p)continue;const l=p.y-S.y;if(l>.09||S.air){w.h=1;continue}if(l>.066)continue;
  if(dur){const q=fond_(p.x,p.z,y);if(q){if(w.h||w.m<.5){q.ag=Math.min(1,q.ag+.35);ctx.snd((c,t)=>ctx.noise(c,t,.05,1700+Math.random()*900,2,.05));ctx.puff(2,V(p.x,y+.03,p.z),'#cfe3ea',.007,.7,.35,16)}w.m=1}else if(w.h&&w.m>.07){empreinte(p.x,y,p.z,S.yaw,w.m);w.m*=k[0]=='f'?.8:.84}}w.h=0}
 if(S.wet>.35)for(const k in patte)patte[k].m=Math.max(patte[k].m,.8);
 let vif=0;for(let i=0;i<pas.n;i++){const e=pas.L[i];if(e.o>0){e.o=Math.max(0,e.o-dt/e.v);vif=1}pas.a.array[i]=e.o}if(vif)pas.a.needsUpdate=true;else if(pas.n){pas.n=pas.i=0;pas.m.count=0}}

/* ---------- 6. Ce qui se passe à chaque image ---------- */
const Q=new THREE.Quaternion(),U=V(),A=V(),p0=V(),v0=V(),v1=V();let pret=0,glou=0,verT=-9,verOn=0;
const ploc=(g=.12)=>ctx.snd((c,t)=>{const o=c.createOscillator(),v=c.createGain(),f=rnd(420,640);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.1,t+.05);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0005,t+.09);o.connect(v).connect(ctx.sortie());o.start(t);o.stop(t+.1)});
function tick(dt,t){if(dt<=0)return;const{S,FT,nourri,piece}=ctx.etat;
 // --- le gobelet : la surface cherche l'horizontale, le choc la fait ballotter, ce qui passe le bord tombe
 const g=gob,m=g.mesh;Q.copy(m.quaternion).invert();U.set(0,1,0).applyQuaternion(Q);v1.copy(m.position).sub(p0).divideScalar(dt);if(!pret||p0.distanceTo(m.position)>.9)v1.set(0,0,0),v0.set(0,0,0);A.copy(v1).sub(v0).clampLength(0,3.2).applyQuaternion(Q);v0.copy(v1);p0.copy(m.position);pret=1;
 const libre=m.visible&&!g.gone;
 if(libre&&g.eau>.025){const couche=U.y<.16;let ex=0,ez=0;if(couche){const l=Math.hypot(U.x,U.z)||1;ex=-U.x/l*2.2;ez=-U.z/l*2.2}else{ex=-U.x/U.y;ez=-U.z/U.y;const l=Math.hypot(ex,ez);if(l>2.2){ex*=2.2/l;ez*=2.2/l}}
  verre.niv=nivG(g.eau);if(g.rt===0){const p=m.worldToLocal(ctx.gueule());verre.coup(clamp(p.x,-.17,.17),clamp(p.z,-.17,.17),1.6);g.rt=1}
  const s=verre.pas(dt,ex,ez,A.x,A.z),r=murG(GH),trop=verre.niv+s*r-GH;if(couche||trop>0){const q=Math.min(g.eau,couche?g.eau*(1-Math.exp(-dt*8))+.02*dt:Math.min(.5,trop*5)*dt*3.2);g.eau-=q;if(g.eau<.03)g.eau=.02;
   const l=couche?Math.hypot(U.x,U.z)||1:s||1,x=couche?-U.x/l:verre.sx/l,z=couche?-U.z/l:verre.sz/l,p=m.localToWorld(V(x*r,GH,z*r)),y=ctx.appui(p.x,p.z,p.y),T=Math.sqrt(Math.max(0,p.y-y)*2/G),o=V(x,0,z).applyQuaternion(m.quaternion);p.x+=(v1.x+o.x*.9)*T;p.z+=(v1.z+o.z*.9)*T;const y2=ctx.appui(p.x,p.z,p.y);if(isFinite(p.x+p.z))verse(p.x,p.z,y2,q);
   if(S.hold==g)S.wet=Math.max(S.wet||0,.75);if((glou-=dt)<0&&q>.0006){glou=.07;const w=Math.min(1,q/dt*.6);ctx.puff(1+w*3|0,m.localToWorld(V(x*r,GH,z*r)),'#cfe3ea',.012,.6+w,.45,30);
    // le verre se renverse : une giclée au départ, puis le filet tant que ça coule (plus sourd si l'eau reste sur la table)
    const ht=m.position.y-y2;if(t-verT>1.2)verOn=0;verT=t;if(w>.3&&!verOn){verOn=1;ctx.enr?.('renverse',.3+.6*w,{taux:.95+Math.random()*.15})}
    if(!ctx.boucle?.('filet','filet',(.12+.5*w)*(ht>.3?1:.55),{taux:.9+.25*w,lp:ht>.3?9000:3200}))ctx.snd((c,q)=>ctx.noise(c,q,.12,650+Math.random()*950,1.3,.05+.11*w))}}
  verre.montre(g.eau>.03);if(g.eau>.03)verre.dessine()}else verre.montre(false);
 // --- la gamelle : elle descend quand elle boit, on la remplit en même temps que les croquettes
 if(nourri>.98&&repas<.9&&eauB<.95)gamelle.pl=1;repas=nourri;if(gamelle.pl){eauB=Math.min(1,eauB+dt*.5);if(Math.random()<dt*30)gamelle.coup(rnd(-.08,.08),rnd(-.08,.08),2.2);if(eauB>=1)gamelle.pl=0}
 {const y=nivB(eauB);gamelle.niv+=clamp(y-gamelle.niv,-dt*.05,dt*.05);gamelle.pas(dt,0,0,0,0);const b=piece=='k'||piece=='h'||piece=='s';gamelle.montre(true);if(b)gamelle.dessine()}
 // --- flaques
 for(const f of flaques){if(!f.on)continue;f.t+=dt;f.u.fT.value=t%60;f.ag*=Math.exp(-dt*2.2);f.u.fA.value=f.ag;let neuf=0;
  if(f.act){recadre(f);let M=0;for(let i=0;i<3;i++)M=coule(f);neuf=1;if(M<.0015&&f.chute<1)f.act=0}
  // ce qui passe le bord goutte sur ce qu'il y a dessous
  if(f.chute>0&&(f.gt=(f.gt||0)-dt)<0){f.gt=.05;const n=Math.min(f.chute,14);f.chute=f.chute<.4?0:f.chute-n;const x=f.cx+rnd(-.05,.05),z=f.cz+rnd(-.05,.05),y=ctx.appui(x,z,f.y-.3),T=Math.sqrt(2*Math.max(0,f.y-y)/G);if(y<f.y-.2){ctx.puff(2,V(x,f.y-.03,z),'#cfe3ea',.013,.12,T,G);f.go=(f.go||[]).concat([[T,x,z,y,n/PLEIN]])}}
  if(f.go?.length){for(const q of f.go)q[0]-=dt;const q=f.go[0];if(q[0]<=0){f.go.shift();const n_=q[4]*PLEIN,sec=!fond_(q[1],q[2],q[3]),bu=ctx.absorbe(q[1],q[2],q[3]);verse(q[1],q[2],q[3],q[4]);
   // ce qui tombe de la table : un filet s'il en tombe beaucoup, sinon des gouttes, sèches sur le bois nu, claires dans la flaque, étouffées sur un tissu
   if(n_>=7){if(!ctx.boucle?.('ruisselle','filet',bu?.06:.1+.025*n_,{taux:1.1,lp:bu?700:8000})&&Math.random()<.45)ploc(.05+.06*Math.random())}
   else if(Math.random()<.75&&!ctx.enr?.(sec?'goutte':'gouttef',bu?.12:.3+.05*n_+.2*Math.random(),{taux:(.9+.25*Math.random())*(q[3]>.3?1.12:1),lp:bu?650:0})&&Math.random()<.6)ploc(.05+.06*Math.random());if(Math.random()<.4)ctx.puff(2,V(q[1],q[3]+.02,q[2]),'#cfe3ea',.007,.6,.3,18)}}
  // elle sèche par les bords, ou disparaît sous l'éponge
  f.ep=Math.max(0,f.ep-dt);if(!f.act||f.ess||f.ep){f.sec+=dt;const h=f.ess?.03:.4;if(f.sec>h){const e=f.sec*(f.ess?1.7:.0115),e2=f.sec*.014;f.sec=0;let r=0;const d=f.d;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const n=j*N+i;if(d[n]>0){let b=0;for(const v of VX)if(d[n+v]<.2)b++;d[n]=Math.max(0,d[n]-(f.ess?e:f.w[n]&&d[n]<=HUMIDE?e2:e*(.55+b*1.9)));if(d[n]>.03)r++}}neuf=1;if(!r&&!f.go?.length){f.on=0;f.ess=0}}}
  if(neuf){for(let i=0;i<N*N;i++)f.H[i]=f.d[i]>.002?demi(Math.min(6,f.d[i])):0;f.tx.needsUpdate=true}f.m.visible=!!f.on}
 marche(dt,S,FT)}
// la surface la plus proche du point p
function lape(p,f=1){const b=bol.mesh.position,a=gob.mesh.position,n=Math.hypot(p.x-b.x,p.z-b.z)<Math.hypot(p.x-a.x,p.z-a.z)?gamelle:verre,l=n.par.worldToLocal(p.clone()),r=n==verre?.17:.26,d=Math.hypot(l.x,l.z),k=d>r?r/d:1;n.coup(l.x*k,l.z*k,1.6*f,.035+.02*(f-1));if(n==gamelle&&ctx.boit())eauB=Math.max(0,eauB-.006)}
// l'onde de choc d'un saut, d'autant plus faible que c'est loin ; plus vive si le meuble est le même
function secousse(x,z,v,y=0){for(const n of[verre,gamelle]){const p=n.par.position,d=Math.hypot(p.x-x,p.z-z),k=Math.max(0,1-d/3.2)*(Math.abs(p.y-y)<.7?1:.35)*Math.min(12,v);if(k>.2){const a=rnd(0,6.28);n.v[0]+=k*.02*(Math.random()<.5?-1:1);n.v[1]+=k*.022;n.coup(Math.cos(a)*.1,Math.sin(a)*.1,k*.35);n.ux+=rnd(-1,1)*k*.12;n.uz+=rnd(-1,1)*k*.12}}}
return{tick,lape,secousse,verse,essuie,eponge,aEssuyer,bande,verre,gamelle,flaques,pas,patte,mouille:(k,v=1)=>{(patte[k]||(patte[k]={h:0,m:0})).m=v},empreinte,get niveau(){return eauB},set niveau(v){eauB=v}};
};
