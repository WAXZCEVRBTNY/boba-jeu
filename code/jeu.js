// GENERE depuis index.html par outils/livrer.py : ne pas modifier. Ligne N ici = ligne N de index.html.

























































import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* soude en un seul maillage les enfants directs de p qui ont la matière m (ou que m, fonction, accepte) : un appel de dessin au lieu de plusieurs */
function soude(p,m){const L=p.children.filter(o=>o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.children.length&&!Array.isArray(o.material)&&(typeof m=='function'?m(o.material):o.material===m));if(L.length<2)return null;const G=L.map(o=>{o.updateMatrix();let g=o.geometry.clone();if(g.index)g=g.toNonIndexed();g.applyMatrix4(o.matrix);for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);g.morphAttributes={};return g});if(!G.every(g=>g.attributes.uv))for(const g of G)g.deleteAttribute('uv');if(!G.every(g=>g.attributes.normal))return null;const g=mergeGeometries(G);if(!g)return null;const q=new THREE.Mesh(g,L[0].material),a=L[0];q.castShadow=a.castShadow;q.receiveShadow=a.receiveShadow;q.renderOrder=a.renderOrder;q.layers.mask=a.layers.mask;q.frustumCulled=a.frustumCulled;q.name=a.name;for(const o of L)p.remove(o);p.add(q);return q}
import * as CANNON from 'cannon-es';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const fac_=(r,m)=>Math.min(m,Math.max(10,Math.ceil(Math.PI/Math.acos(1-Math.min(.5,.0011/Math.max(r,1e-3))))));
function cyl_(a,b,h,n=32,...q){return new THREE.CylinderGeometry(a,b,h,n>6?fac_(Math.max(a,b),Math.round(n*2.6)):n,...q)}
function sph_(r,a=32,b=16,...q){return new THREE.SphereGeometry(r,a>9?r<.12?Math.min(Math.round(a*2.3),fac_(r,99)+4):Math.round(a*2.3):a,b>7?r<.12?Math.min(Math.round(b*2.3),Math.ceil(fac_(r,99)*.6)+2):Math.round(b*2.3):b,...q)}
function tor_(r,t,a=12,b=48,...q){return new THREE.TorusGeometry(r,t,Math.round(a*2.2),Math.round(b*2.3),...q)}
function lat_(p,n=32,...q){return new THREE.LatheGeometry(p,Math.round(n*2.6),...q)}
// matières photographiques : chargées avant de bâtir le décor
const PH={};await Promise.all(Object.entries(window.MATIERES||{}).map(async([k,u])=>{const i=new Image();i.src=u;await i.decode();PH[k]=i}));
// sur téléphone la mémoire de la carte est comptée : aucune photo au-dessus de 1280 points
if(matchMedia('(pointer:coarse)').matches){const c=document.createElement('canvas'),g=c.getContext('2d');for(const k in PH){const i=PH[k],q=1280/Math.max(i.naturalWidth,i.naturalHeight);if(q>=1)continue;c.width=Math.round(i.naturalWidth*q);c.height=Math.round(i.naturalHeight*q);g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);try{const j=new Image();j.src=c.toDataURL(/^data:image\/png/.test(i.src)?'image/png':'image/jpeg',.93);await j.decode();PH[k]=j}catch{}}c.width=c.height=1}
// une même photo employée par plusieurs matières n'est envoyée qu'une fois à la carte
const SRC_={};
const photo=(n,rx=1,ry=1,color=true,mir=true)=>{const t=new THREE.Texture(PH[n]);t.source=SRC_[n]??=t.source;t.wrapS=t.wrapT=mir?THREE.MirroredRepeatWrapping:THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=16;if(color)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{lerp,clamp,smoothstep}=THREE.MathUtils,D=Math.PI/180;
const $=i=>document.getElementById(i),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647; // hasard reproductible pour le décor

let now=0;const B0_=BOBA({THREE,V,lerp,clamp,smoothstep,D,sph_,photo,VIF:()=>({cur,S,pos,quat})});for(const k of['HS','PEAU','peauRendu','skinC','shellC','langue','moustaches','griffes','bouche'])globalThis[k]=B0_[k];const{FP,J,R,TL,TN,bone,bones,buildMesh,cat,coat,ell,eyeMat,eyeU,eyes,face,furMaterial,geo,headB,idx,ig,lidGeo,lidMat,mouthM,names,onHead,prims,sdf,shells,skel,skin,uni,yawnG}=B0_;seed=1196944453;
const ancien_=()=>{ // premier corps, gardé pour mémoire
/* ---------- 1. Squelette : positions au repos (avant = +z, 1 unité = 25 cm) ---------- */
const J={hips:[0,.8,-.55],spine:[0,.83,-.12],chest:[0,.8,.28],neck:[0,.92,.52],head:[0,1.16,.76]};
for(const[s,k]of[[1,'L'],[-1,'R']]){
 J['fu'+k]=[s*.13,.72,.42];J['fl'+k]=[s*.135,.45,.33];J['fp'+k]=[s*.125,.16,.39];
 J['hu'+k]=[s*.13,.75,-.5];J['hl'+k]=[s*.165,.47,-.33];J['hm'+k]=[s*.14,.22,-.66];J['hp'+k]=[s*.14,.05,-.55];
}
const TN=8,TL=.17;for(let i=0;i<TN;i++)J['t'+i]=[0,.88,-.78-i*TL];
J.earL=[.122,1.335,.85];J.earR=[-.122,1.335,.85];
const names=Object.keys(J),idx=Object.fromEntries(names.map((n,i)=>[n,i])),R=Object.fromEntries(names.map(n=>[n,V(...J[n])]));
const FP=s=>V(s*.125,.05,.43);

/* ---------- 2. Volume du chat : formes fondues les unes dans les autres ---------- */
const prims=[];
const ell=(b,c,r,k=.08)=>prims.push({b:idx[b],k,c,r,t:0});
const cone=(b,a,e,ra,rb,k=.06)=>prims.push({b:idx[b],k,a,d:[e[0]-a[0],e[1]-a[1],e[2]-a[2]],ra,rb,t:1});
ell('hips',[0,.765,-.54],[.236,.262,.33]);ell('spine',[0,.725,-.14],[.262,.285,.42],.12);ell('spine',[0,.63,-.2],[.2,.205,.36],.14);ell('hips',[0,.6,-.4],[.13,.13,.18],.12);ell('chest',[0,.755,.28],[.228,.285,.34],.12);ell('chest',[0,.96,.3],[.12,.085,.2],.1);ell('chest',[0,.8,.52],[.135,.17,.14],.1);
cone('neck',[0,.88,.44],[0,1.1,.74],.24,.194,.12);
ell('head',[0,1.22,.84],[.218,.185,.215],.06);
for(const s of[1,-1]){ell('head',[s*.1,1.15,.885],[.108,.104,.135],.055);ell('head',[s*.04,1.128,1.055],[.06,.046,.056],.025)}
for(const s of[1,-1]){ell('head',[s*.09,1.268,.975],[.056,.017,.034],.03);ell('head',[s*.135,1.175,.93],[.07,.06,.09],.05)}cone('head',[0,1.25,.96],[0,1.165,1.075],.062,.036,.04);ell('head',[0,1.083,1.035],[.052,.036,.06],.035);
for(let i=0;i<TN;i++)cone('t'+i,[0,.88,-.74-i*TL],[0,.88,-.74-(i+1)*TL],.072-i*.003,.069-i*.003,i?.02:.1);
for(const[s,k]of[[1,'L'],[-1,'R']]){
 const f=FP(s);
 ell('fu'+k,[s*.145,.8,.36],[.1,.17,.14],.09);cone('fu'+k,[s*.125,.74,.4],J['fl'+k],.138,.088,.09);cone('fl'+k,J['fl'+k],J['fp'+k],.083,.058,.04);cone('fp'+k,J['fp'+k],[f.x,.062,f.z],.057,.058,.03);
 cone('hu'+k,[s*.115,.72,-.5],J['hl'+k],.205,.125,.1);cone('hl'+k,J['hl'+k],J['hm'+k],.108,.056,.05);cone('hm'+k,J['hm'+k],J['hp'+k],.05,.051,.03);
 for(const[b,z]of[['fp',f.z],['hp',-.55]])for(let i=0;i<4;i++){const o=(i-1.5)/1.5;ell(b+k,[f.x*(b=='hp'?1.12:1)+o*.041,.036,z+.055-Math.abs(o)*.02],[.0225,.034,.044],.016)}
}
function pd(p,x,y,z){
 if(p.t){const a=p.a,d=p.d,px=x-a[0],py=y-a[1],pz=z-a[2],h=clamp((px*d[0]+py*d[1]+pz*d[2])/(d[0]**2+d[1]**2+d[2]**2),0,1);
  return Math.hypot(px-d[0]*h,py-d[1]*h,pz-d[2]*h)-lerp(p.ra,p.rb,h)}
 const px=x-p.c[0],py=y-p.c[1],pz=z-p.c[2],r=p.r,k0=Math.hypot(px/r[0],py/r[1],pz/r[2]),k1=Math.hypot(px/r[0]**2,py/r[1]**2,pz/r[2]**2);
 return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1;
}
function sdf(x,y,z){let d=9;for(const p of prims){const e=pd(p,x,y,z),h=Math.max(p.k-Math.abs(d-e),0)/p.k;d=Math.min(d,e)-h*h*p.k*.25}return d}
// profondeur de la surface du visage à (x,y)
function face(x,y){let z=1.4;for(let i=0;i<60;i++){const d=sdf(x,y,z);if(d<.0008)break;z-=d*.8}return z}

function buildMesh(){
 const h=.0148,o=[-.487,-.03,-2.26],n=[66,103,236],[nx,ny,nz]=n,id=(i,j,k)=>i+nx*(j+ny*k),f=new Float32Array(nx*ny*nz).fill(1);
 const B=4; // survol grossier pour ne calculer finement que près de la surface
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
  const c=sdf(o[0]+(i+1.5)*h,o[1]+(j+1.5)*h,o[2]+(k+1.5)*h),far=Math.abs(c)>.12;
  for(let c3=k;c3<Math.min(nz,k+B);c3++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)f[id(a,b,c3)]=far?c:sdf(o[0]+a*h,o[1]+b*h,o[2]+c3*h);
 }
 const vi=new Int32Array(f.length).fill(-1),P=[],I=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let m=0,sx=0,sy=0,sz=0,c=0;const g=[];for(let q=0;q<8;q++){g[q]=f[id(i+(q&1),j+(q>>1&1),k+(q>>2))];if(g[q]<0)m|=1<<q}
  if(!m||m==255)continue;
  for(let q=0;q<8;q++)for(const a of[1,2,4])if(!(q&a)&&(g[q]<0)!=(g[q|a]<0)){const t=g[q]/(g[q]-g[q|a]);sx+=(q&1)+(a==1?t:0);sy+=(q>>1&1)+(a==2?t:0);sz+=(q>>2)+(a==4?t:0);c++}
  vi[id(i,j,k)]=P.length/3;P.push(o[0]+(i+sx/c)*h,o[1]+(j+sy/c)*h,o[2]+(k+sz/c)*h);
 }
 const st=[1,nx,nx*ny];
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const p=id(i,j,k);
  for(let a=0;a<3;a++){const u=st[(a+1)%3],v=st[(a+2)%3],s0=f[p]<0,s1=f[p+st[a]]<0;if(s0==s1)continue;
   const A=vi[p],Bq=vi[p-u],C=vi[p-u-v],E=vi[p-v];if(Math.min(A,Bq,C,E)<0)continue;s0?I.push(A,Bq,C,A,C,E):I.push(A,C,Bq,A,E,C)}}
 const N=P.length/3,NB=names.length,Nn=[],W=new Float32Array(N*NB),fur=[],comb=[],kind=[];
 const e=.004;
 for(let v=0;v<N;v++){let[x,y,z]=P.slice(v*3,v*3+3);
  const g=V();for(let r=0;r<2;r++){g.set(sdf(x+e,y,z)-sdf(x-e,y,z),sdf(x,y+e,z)-sdf(x,y-e,z),sdf(x,y,z+e)-sdf(x,y,z-e)).normalize();const d=sdf(x,y,z);x-=g.x*d;y-=g.y*d;z-=g.z*d}
  P[v*3]=x;P[v*3+1]=y;P[v*3+2]=z;Nn.push(g.x,g.y,g.z);
  const bd=new Float32Array(NB).fill(9);let mn=9;for(const p of prims){const d=pd(p,x,y,z);bd[p.b]=Math.min(bd[p.b],d);mn=Math.min(mn,d)}
  let s=0;for(let b=0;b<NB;b++)s+=W[v*NB+b]=Math.exp(-(bd[b]-mn)/.035);for(let b=0;b<NB;b++)W[v*NB+b]/=s;
  // longueur et sens du poil
  let L=.058,c=V(0,-.3,-1);if(z>.4&&y<1.02)L=.068;
  const headK=smoothstep(z,.62,.8)*smoothstep(y,.95,1.08);
  L=lerp(L,.034,headK);if(headK>.5){L=lerp(L,.011,smoothstep(z,.93,1.04));c.set(Math.sign(x)*.35,.25,-1);if(y<1.13)c.y=-.6}
  if(z<-.8)L=lerp(.07,.088,smoothstep(-z,1.85,2.1));
  if(y<.55&&z>-.8){L=lerp(.014,L,smoothstep(y,.1,.55));c.set(0,-1,-.35)}
  const eye=Math.hypot(Math.abs(x)-.088,y-1.222,(z-1.0)*.6);if(headK>.5)L*=smoothstep(eye,.046,.066);
  fur.push(L);c.addScaledVector(g,-c.dot(g)).normalize();comb.push(c.x,c.y,c.z);kind.push(0);
 }
 // lissage des influences pour des articulations souples
 const nb=Array.from({length:N},()=>[]);for(let i=0;i<I.length;i+=3)for(let q=0;q<3;q++)nb[I[i+q]].push(I[i+(q+1)%3]);
 let Wc=W;for(let r=0;r<5;r++){const Q=new Float32Array(N*NB);for(let v=0;v<N;v++){const a=nb[v],m=1/(a.length+1);for(let b=0;b<NB;b++){let s=Wc[v*NB+b];for(const u of a)s+=Wc[u*NB+b];Q[v*NB+b]=s*m}}Wc=Q}
 const SI=[],SW=[];
 for(let v=0;v<N;v++){const t=Array.from(Wc.subarray(v*NB,v*NB+NB),(w,b)=>[w,b]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=t.reduce((a,q)=>a+q[0],0);t.forEach(q=>{SI.push(q[1]);SW.push(q[0]/s)})}
 // oreilles : cornet extérieur gris, intérieur rose
 for(const s of[1,-1])for(const inner of[0,1]){
  const base=P.length/3,U=12,Vv=12,q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-6*D,s*28*D,-s*27*D,'YXZ'));
  const pt=(a,b)=>{const w=.096*Math.pow(1-Math.pow(clamp(b,0,1),2.05),.6)*(b<0?1:1),y=b*.176,cup=.07*(1-a*a)*(1-.75*Math.max(b,0));
   return V(a*w,y,-cup+(inner?.007:0)*(1-Math.abs(a)**4)*(1-Math.max(b,0)**6)).applyQuaternion(q).add(V(s*.122,1.335,.85))};
  for(let j=0;j<=Vv;j++)for(let i=0;i<=U;i++){const a=i/U*2-1,b=j/Vv*1.25-.25,p=pt(a,b),nb=Math.min(b,.93),du=pt(a+.02,nb).sub(pt(a-.02,nb)),dv=pt(a*.9,nb+.02).sub(pt(a*.9,nb-.02)),m=du.cross(dv).normalize().multiplyScalar(inner?1:-1);
   P.push(p.x,p.y,p.z);Nn.push(m.x,m.y,m.z);fur.push(inner?.001:.02);const c=V(s*(inner?.5:.1),1,0).normalize();comb.push(c.x,c.y,c.z);kind.push(inner?2:1);const eb=smoothstep(b,-.05,.2);SI.push(idx['ear'+(s>0?'L':'R')],idx.head,0,0);SW.push(eb,1-eb,0,0)}
  for(let j=0;j<Vv;j++)for(let i=0;i<U;i++){const a=base+j*(U+1)+i,b=a+1,c=a+U+1,d=c+1;inner?I.push(a,b,d,a,d,c):I.push(a,d,b,a,c,d)}
 }
 const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));
 A('position',P,3);A('normal',Nn,3);A('aFur',fur,1);A('aComb',comb,3);A('aKind',kind,1);A('skinWeight',SW,4);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setIndex(I);
 return g;
}

/* ---------- 3. Pelage : couleurs relevées sur les photos ---------- */
const coat=`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
#ifdef STANDARD
#ifndef BRUIT
#define BRUIT
uniform highp sampler3D bruT;
#endif
float vn(vec3 p){vec3 i=floor(p),f=fract(p);return textureLod(bruT,(i+f*f*(3.-2.*f)+.5)/64.,0.).r;}
#else
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
#endif
float sst(float a,float b,float x){return smoothstep(a,b,x);}
vec3 coatColor(vec3 p,float kind,float tip){
 vec3 dark=vec3(.04,.034,.028),mid=vec3(.2,.175,.147),lite=vec3(.42,.365,.3),white=vec3(1.05,.99,.9);
 float n=vn(p*vec3(9.,9.,6.)),n2=vn(p*31.),ax=abs(p.x);
 if(kind>1.5){float e=vn(vec3(p.x*150.,p.y*16.,p.z*30.));vec3 k=mix(vec3(.4,.25,.17),vec3(.52,.35,.25),n);k*=.5+.5*sst(1.33,1.44,p.y);return k;}
 if(kind>.5)return mix(mid,dark,.35+.3*n);
 vec3 c=mix(mid,lite,.22+.25*n2*tip);
 float head=sst(.66,.8,p.z)*sst(.97,1.07,p.y),leg=(1.-sst(.42,.62,p.y))*step(-.85,p.z);
 // rayures verticales floues du corps
 float s=sin(p.z*37.+n*5.+sin(p.y*8.)*1.1+ax*4.);
 float flank=(1.-head)*(1.-leg)*sst(-1.1,-.85,p.z);
 c=mix(c,dark*1.35,flank*(.62*sst(-.5,1.,s))*(1.-.45*sst(-.35,-.6,p.z)));
 c=mix(c,lite,flank*.3*sst(.35,.95,-s)*tip);
 c=mix(c,dark*1.5,flank*.6*sst(.12,.02,ax+n*.05)*sst(.8,.95,p.y));
 c=mix(c,dark*1.5,leg*.5*sst(-.1,.8,sin(p.y*58.+n*4.)));
 c=mix(c,mix(vec3(.05,.042,.035),lite*.66,.72*sst(-.45,.95,sin(p.z*40.+n*3.4))*sst(-2.,-1.2,p.z)*(.5+.5*n2)+.1*n2),sst(-.84,-1.08,p.z+n*.08-.04));
 // ventre, poitrail, chaussettes
 float w=0.;
 w=max(w,(1.-sst(.55,.6,p.y+n*.05+ax*.3))*sst(.42,.52,p.y)*sst(-.55,-.35,p.z)*(1.-sst(.09,.17,ax)));
 w=max(w,sst(.47,.55,p.z+n*.05)*sst(.5,.58,p.y)*(1.-sst(1.04,1.12,p.y))*(1.-sst(.125,.19,ax+n*.05))*(1.-head));
 float sock=p.x>0.?.17:.43;w=max(w,step(.1,p.z)*(1.-sst(sock,sock+.03,p.y+n2*.03)));
 w=max(w,step(p.z,.0)*step(-.85,p.z)*(1.-sst(.42,.47,p.y+n2*.04+n*.05)));
 w=max(w,sst(-.75,-.6,p.z)*(1.-sst(-.3,-.15,p.z))*(1.-sst(.58,.66,p.y+n2*.03))*(1.-sst(.13,.17,ax+n2*.02)));
 w=max(w,1.-sst(-2.07,-2.02,p.z+n2*.05));
 c=mix(c,vec3(.5,.42,.33),.6*sst(-.5,-.35,p.z)*(1.-sst(.1,.3,p.z))*(1.-sst(.56,.68,p.y+n*.06)));
 float col=abs((p.z-.62)-(p.y-.98)*.35);c=mix(c,vec3(.6,.52,.43),.75*sst(.13,.2,ax)*(1.-sst(.015,.05,col+n2*.02))*sst(.84,.95,p.y)*(1.-sst(1.1,1.2,p.y))*(1.-head));
 // visage
 if(head>.01){
  float y=p.y,f=sst(.86,.95,p.z);
  vec3 h=mix(mid,lite,.3+.25*n2);
  float m=sin((ax+.004)*98.+(y-1.3)*9.+n*1.2);
  h=mix(h,dark,.85*sst(.0,.65,m)*sst(1.255,1.3,y)*(1.-sst(.1,.15,ax)));
  h=mix(h,dark*1.2,.6*sst(1.34,1.4,y));
  float b1=abs(y-(1.2-(ax-.12)*.35)),b2=abs(y-(1.145-(ax-.1)*.25));
  float side=sst(.1,.135,ax);
  h=mix(h,dark,.85*side*(1.-sst(.012,.03,b1+n2*.008)));
  h=mix(h,lite*1.25,.6*side*(1.-sst(.006,.02,abs(b1-.032))));
  h=mix(h,dark*1.2,.7*side*(1.-sst(.008,.022,b2+n2*.008)));
  float eye=length(vec2(ax-.088,(y-1.222)*1.15));
  h=mix(h,lite*1.3,.55*f*(1.-sst(.004,.014,abs(eye-.06))));
  h=mix(h,dark,.8*f*(1.-sst(.045,.051,eye)));
  c=mix(c,h,head);
  // triangle blanc du museau, tache brune à côté du nez et sur le menton
  float ed=(n2-.5)*.012,wd=y>1.17?mix(.034,.0,sst(1.17,1.285,y)):mix(.125,.034,sst(1.115,1.17,y));
  float bl=(1.-sst(-.004,.006,ax-wd+ed))*f*(1.-sst(1.27,1.29,y));
  bl=max(bl,(1.-sst(1.115,1.135,y+ed+ax*.15))*sst(.8,.88,p.z));
  float sp=length((p-vec3(.05,1.136,1.1))*vec3(1.,1.25,.7));bl*=1.-.85*(1.-sst(.018,.032,sp+ed));
  float ch=length((p-vec3(.006,1.062,1.08))*vec3(1.,1.4,.5));bl*=1.-.55*(1.-sst(.008,.024,ch+ed));
  w=max(w*(1.-head),bl);
 }
 white*=1.+.38*sst(.42,.52,p.z)*sst(.5,.6,p.y)*(1.-head);return mix(c,white*(.93+.07*n2),clamp(w,0.,1.));
}`;
let now=0;
const uni={uN:{value:18},uTime:{value:0},uRim:{value:new THREE.Color(.2,.2,.2)},uWet:{value:0},uMain:{value:[new THREE.Vector4(0,-99,0,.1),new THREE.Vector4(0,-99,0,.1)]},uSol:{value:-9},uOmb:{value:1},tFace:{value:photo('visage',1,1,true,false)},tFlank:{value:photo('flanc',1,1,true)},tSide:{value:photo('profil',1,1,true)}};
function furMaterial(shell){
 const m=new THREE.MeshStandardMaterial({roughness:.82,metalness:0,side:shell?THREE.FrontSide:THREE.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float aFur,aKind;attribute vec3 aComb;uniform float uN,uTime,uWet,uSol;uniform vec4 uMain[2];varying vec3 vR;varying float vH,vK,vF;varying vec3 vC;`)
  .replace('#include <skinning_vertex>',`#include <skinning_vertex>
vR=position;vK=aKind;vF=aFur;vC=aComb;vH=${shell?'(float(gl_InstanceID)+1.)/uN':'0.'};
vec3 cb=(skinMatrix*vec4(aComb,0.)).xyz,on=normalize(objectNormal);
cb+=.12*vec3(sin(uTime*1.3+position.z*7.),0.,cos(uTime*1.1+position.y*6.));
vec3 wq_=(modelMatrix*vec4(transformed,1.)).xyz;float pr_=min(smoothstep(uMain[0].w,uMain[0].w+.13,distance(wq_,uMain[0].xyz)),smoothstep(uMain[1].w,uMain[1].w+.13,distance(wq_,uMain[1].xyz)));pr_=min(pr_,smoothstep(uSol-.03,uSol+.09,wq_.y));
transformed+=aFur*mix(.22,1.,pr_)*(on*vH*.72+cb*vH*vH*.85+vec3(0.,-.18,0.)*vH*vH)*(1.-.55*uWet);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uRim;uniform float uWet,uOmb;varying vec3 vR;varying float vH,vK,vF;varying vec3 vC;float gR;uniform sampler2D tFace,tFlank,tSide;${coat}
vec3 real(vec3 c,vec3 p,float k,float h){if(k>.5)return c;float ax=abs(p.x),hd=sst(.7,.84,p.z)*sst(1.0,1.08,p.y);
float w=(1.-hd)*sst(-.86,-.7,p.z)*(1.-sst(.44,.6,p.z))*sst(.5,.6,p.y)*sst(.02,.09,ax)*(1.-sst(.44,.5,p.z)*(1.-sst(.08,.13,ax)));if(w>.01){vec3 f=texture2D(tFlank,vec2((.6-p.z)/1.5,(p.y-.42)/.64)).rgb;w*=1.-sst(.93,1.0,p.y+max(0.,p.z)*.12);c=mix(c,f*vec3(1.5,1.44,1.36)*(.8+.4*h),w*.95);}
float sd=sst(.66,.76,p.z)*sst(1.075,1.12,p.y)*(1.-sst(1.33,1.38,p.y))*sst(.11,.16,ax);if(sd>.01){vec3 f=texture2D(tSide,vec2((p.z-.66)/.48,(p.y-1.)/.4)).rgb;c=mix(c,f*vec3(1.3,1.26,1.2)*(.8+.3*h),sd*.95);}
float z0=mix(.9,.84,sst(1.2,1.34,p.y));float g=hd*sst(z0,z0+.1,p.z+.0)*(1.-sst(.15,.19,ax))*sst(1.0,1.03,p.y)*(1.-sst(1.37,1.41,p.y));if(g>.01){vec3 f=texture2D(tFace,vec2(p.x/.48+.5,(p.y-1.)/.44)).rgb;c=mix(c,f*vec3(1.2,1.18,1.14)*(.84+.24*h),g);}return c;}`)
  .replace('#include <color_fragment>',`
vec3 st=vC*dot(vR,vC);float dn=vK>1.5?230.:vF>.03?118.:165.;float px=length(fwidth(vR))*dn;dn*=exp2(-ceil(max(0.,log2(px*1.5))));
vec3 q=(vR-st*.72)*dn,ci=floor(q),cf=fract(q)-.5;gR=h13(ci);
vec3 jit=(vec3(h13(ci+7.),h13(ci+13.),h13(ci+29.))-.5)*.35;
${shell?`if(vF<.004||vK>1.5)discard;float len=.45+.55*gR;float rad=.62*(1.-vH/len);float a=(rad-length(cf-jit))/.3+.5;a*=vK>1.5?step(.7,gR):1.;if(vH>len||a<.1)discard;diffuseColor.a=clamp(a,0.,1.);`:''}
vec3 cc=coatColor(vR+(vec3(gR,h13(ci+3.),h13(ci+5.))-.5)*.012,vK,vH);
cc=mix(cc,vec3(.62,.55,.46),.32*step(.9,gR)*sst(.45,.9,vH)*step(.03,vF)*step(-.9,vR.z));
cc=real(cc,vR,vK,vH);
float clump=vn(vR*vec3(26.,26.,14.));
diffuseColor.rgb=uOmb*cc*mix(vK>.5?.8:.55+.3*sst(.35,.6,cc.g),1.12,pow(vH,.8)*.75+.25*clump)*(vK>.5?1.:.86+.28*gR)*(1.-.5*uWet*(.6+.4*vn(vR*vec3(16.,9.,16.))));${shell?'':'diffuseColor.rgb*=vF<.012?2.1:1.25;'}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
normal=normalize(normal+(vec3(gR,h13(ci+17.),.5)-.5)*(vK>.5?.05:.3));`)
  .replace('#include <opaque_fragment>',`float rm=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=uRim*rm*(.35+cc)*vH;
#include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'fur'+shell;m.alphaToCoverage=shell;return m;
}

/* ---------- 4. Assemblage du chat ---------- */
const cat=new THREE.Group(),bones=names.map(n=>{const b=new THREE.Bone();b.position.copy(R[n]);cat.add(b);return b}),bone=n=>bones[idx[n]];
cat.updateMatrixWorld(true);const skel=new THREE.Skeleton(bones),geo=buildMesh();
const skin=new THREE.SkinnedMesh(geo,furMaterial(false));skin.castShadow=skin.receiveShadow=true;
const ig=new THREE.InstancedBufferGeometry();ig.index=geo.index;for(const k in geo.attributes)ig.setAttribute(k,geo.attributes[k]);ig.instanceCount=18;
const shells=new THREE.SkinnedMesh(ig,furMaterial(true));shells.receiveShadow=true;
for(const m of[skin,shells]){m.frustumCulled=false;m.bind(skel,new THREE.Matrix4());cat.add(m)}
const headB=bone('head'),onHead=(m,x,y,z)=>{m.position.set(x,y,z).sub(R.head);headB.add(m);return m};
const eyeU={open:{value:.5},lum:{value:1},ecl:{value:0}};
const eyeMat=new THREE.ShaderMaterial({uniforms:eyeU,vertexShader:`varying vec3 o,n;void main(){o=normalize(position);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 o,n;uniform float open,lum,ecl;${coat}
void main(){vec2 p=o.xy;float r=length(p),a=atan(p.y,p.x);
float fib=vn(vec3(a*16.,r*3.,1.))*.5+vn(vec3(a*34.,r*7.,4.))*.35+.35;vec3 c=mix(vec3(.30,.265,.115),vec3(.38,.27,.07),smoothstep(.62,.36,r))*fib*.95;c=mix(c,vec3(.2,.18,.075),.5*smoothstep(.5,.78,r));
c*=1.-.93*smoothstep(.7,.84,r);vec2 q=p/vec2(mix(.17,.6,open),mix(.6,.58,open));float pu=length(q);c=mix(vec3(.0025),c,smoothstep(.95,1.1,pu));if(o.z<0.)c=vec3(.012);
c*=lum*(.34+.66*smoothstep(.62,-.25,p.y));vec3 nn=normalize(n);
float f=pow(1.-max(0.,nn.z),3.);c+=vec3(.55,.62,.7)*f*.16*lum;
float w1=smoothstep(.9,.97,dot(nn,normalize(vec3(-.34,.52,.8))));vec2 wq=(nn.xy-vec2(-.34,.52)*1.0)*vec2(9.,7.);float win=step(.12,abs(wq.x))*step(.1,abs(wq.y));c+=vec3(1.,.97,.92)*w1*win*(.05+.2*lum);c+=vec3(.5,.55,.6)*smoothstep(.93,1.,dot(nn,normalize(vec3(.42,-.35,.8))))*.1*lum;
c+=ecl*step(0.,o.z)*(vec3(.5,.62,.22)*smoothstep(1.15,.2,pu)+vec3(.2,.2,.07)*smoothstep(.8,.5,r));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const eyes=[],lidMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});
function lidGeo(up){const g=sph_(.0508,28,12,0,Math.PI*2,up?0:Math.PI/2,Math.PI/2),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const e=Math.abs(p.getY(i))/.0508,k=smoothstep(e,.02,.13),q=(.75+.5*Math.abs(Math.sin(p.getX(i)*900+p.getY(i)*300)*Math.sin(p.getX(i)*410+1)))*(1-.45*smoothstep(e,.35,.9));c.push(lerp(.01,.034*q,k),lerp(.008,.027*q,k),lerp(.007,.021*q,k))}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}
for(const s of[1,-1]){
 const g=new THREE.Group(),x=s*.088,y=1.222;onHead(g,x,y,face(x,y)-.0405);g.rotation.set(-4*D,s*17*D,s*13*D,'YXZ');
 const e=new THREE.Mesh(sph_(.048,48,36),eyeMat),u=new THREE.Mesh(lidGeo(1),lidMat),l=new THREE.Mesh(lidGeo(0),lidMat);g.add(e,u,l);eyes.push({e,u,l,s});
}
let mouthM,yawnG;
{ // nez, bouche, moustaches
 const y0=1.158,z0=face(0,y0),ng=sph_(1,24,18),p=ng.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i),w=lerp(.35,1,smoothstep(y,-.9,.35));p.setX(i,p.getX(i)*w*.027);p.setY(i,y*.018);p.setZ(i,p.getZ(i)*.017*lerp(.75,1,(y+1)/2))}
 ng.computeVertexNormals();
 const nc=[];for(let i=0;i<p.count;i++){const k=smoothstep(p.getX(i)*1.0-p.getY(i)*.35,.006,.013);nc.push(lerp(.52,.03,k),lerp(.235,.024,k),lerp(.2,.022,k))}ng.setAttribute('color',new THREE.Float32BufferAttribute(nc,3));
 const nose=onHead(new THREE.Mesh(ng,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42})),0,y0,z0-.001);nose.rotation.x=-.25;
 const dk=new THREE.MeshStandardMaterial({color:'#4b2622',roughness:.8});
 for(const s of[1,-1]){const n=new THREE.Mesh(sph_(.006,10,8),dk);onHead(n,s*.016,y0-.006,z0+.0095);n.scale.set(1.2,.7,.6);
  const c=new THREE.CatmullRomCurve3([[0,1.138],[0,1.12],[s*.012,1.109],[s*.026,1.102],[s*.04,1.0965]].map(([x,y])=>V(x,y,face(x,y)+.007)));onHead(new THREE.Mesh(new THREE.TubeGeometry(c,24,.0012,6),dk),0,0,0);
 }
 mouthM=onHead(new THREE.Mesh(sph_(1,20,14),new THREE.MeshStandardMaterial({color:'#5a1f22',roughness:.6})),0,1.092,face(0,1.095)-.012);mouthM.scale.set(.028,.001,.022);mouthM.visible=false;mouthM.material=new THREE.MeshBasicMaterial({color:'#1d0708'});const yw=new THREE.Group();yawnG=yw;yw.visible=false;headB.add(yw);{const zz=face(0,1.095),tg=new THREE.Mesh(sph_(1,18,12),new THREE.MeshStandardMaterial({color:'#b5615f',roughness:.45})),fm=new THREE.MeshStandardMaterial({color:'#e9e2d2',roughness:.35});tg.scale.set(.014,.013,.006);tg.position.set(0,1.074,zz+.002).sub(R.head);yw.add(tg);for(const s of[1,-1]){const f=new THREE.Mesh(new THREE.ConeGeometry(.0028,.014,8),fm);f.rotation.x=Math.PI;f.position.set(s*.0125,1.111,zz+.007).sub(R.head);yw.add(f);const l=new THREE.Mesh(new THREE.ConeGeometry(.002,.009,8),fm);l.position.set(s*.0105,1.071,zz+.006).sub(R.head);yw.add(l)}}
 const wm=new THREE.MeshStandardMaterial({color:'#efe8da',roughness:.5,emissive:'#1c1a17',transparent:true,opacity:.42});
 const wh=(x,y,dx,dy,dz,L,sag)=>{const a=V(x,y,face(x,y)),d=V(dx,dy,dz).normalize(),g=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,a.clone().addScaledVector(d,L*.55).add(V(0,sag*.1,0)),a.clone().addScaledVector(d,L).add(V(0,-sag,-L*.25))),20,L<.17?.0004:.00055,5);onHead(new THREE.Mesh(g,wm),0,0,0)};
 for(const s of[1,-1]){for(let r=0;r<3;r++)for(let i=0;i<3;i++)wh(s*(.042+i*.011),1.142-r*.013,s,.22-r*.2+sr()*.12,.28-i*.1,.2+sr()*.13+(1-Math.abs(r-1))*.03,.03+r*.02);
  for(let i=0;i<2;i++)wh(s*(.072+i*.02),1.283,s*(.55+i*.25),1,.45,.09+sr()*.04,.02)}
}

};
/* ---------- 5. Postures ---------- (angles en degrés, positif = vers le haut / vers sa gauche) */
const base={hy:.8,hz:-.55,hU:0,sU:0,cU:0,nU:0,dU:0,hY:0,sY:0,cY:0,nY:0,dY:0,rl:0,dR:0,flx:.12,fly:.05,flz:.43,frx:-.12,fry:.05,frz:.43,hlx:.14,hly:.05,hlz:-.55,hrx:-.14,hry:.05,hrz:-.55,m:0,tU:-38,tC:13,tY:0,tW:0,tH:0,lid:.0,fold:0,pf:0,rp:0,kn:0,dr:0,cR:0,co:.54};
const P=(o)=>({...base,...o});
const poses={
 stand:P({nU:-17,dU:13,hy:.835,hlz:-.75,hrz:-.75,flz:.41,frz:.41,flx:.08,frx:-.08,hlx:.105,hrx:-.105,tU:46,tC:3,tH:26}),
 walk:P({hy:.86,hU:-4,sU:-3,cU:-2,nU:-27,dU:15,flz:.47,frz:.47,hlz:-.65,hrz:-.65,tU:66,tC:1.6,tH:26}),
 alert:P({nU:8,tU:62,tC:3}),
 sit:P({hy:.29,hz:-.4,hU:58,sU:40,cU:18,nU:10,dU:0,kn:.45,flz:.41,frz:.415,flx:.052,frx:-.052,hlx:.185,hrx:-.185,hlz:.0,hrz:.0,m:1,tU:-9,tC:1.5,tY:-25,tW:-22}),
 lavabo:P({hy:.3,hz:-.36,hU:13,sU:15,cU:8,nU:0,dU:-15,hY:5,cY:-6,nY:-9,dY:-9,dR:7,flx:.15,fly:.22,flz:.87,frx:-.2,fry:.18,frz:.85,dr:1,hlx:.21,hrx:-.21,hlz:-.2,hrz:-.2,m:1,kn:1,tU:-6,tC:1.2,tY:-50,tW:-34,lid:.78}),
 loaf:P({hy:.27,hz:-.5,hU:2,sU:2,cU:5,nU:8,flz:.66,frz:.63,flx:.1,frx:-.1,pf:1,hlx:.21,hrx:-.21,hlz:-.34,hrz:-.34,m:1,kn:1,tU:-8,tC:1.2,tY:-34,tW:-24,lid:.25}),
 tuck:P({hy:.27,hz:-.48,hU:4,sU:4,cU:6,nU:12,dU:-4,flz:.5,frz:.47,flx:.07,frx:-.07,pf:1,hlx:.2,hrx:-.2,hlz:-.33,hrz:-.33,m:1,kn:1,tU:-8,tC:1.2,tY:-46,tW:-27,lid:.55}),
 side:P({hy:.2,hz:-.5,rl:74,hU:0,cU:-2,nU:-8,dU:-6,hY:-10,cY:8,nY:14,dY:20,dR:26,flx:.62,fly:.1,flz:.42,frx:.55,fry:.06,frz:.62,pf:.6,hlx:.66,hly:.12,hlz:-.52,hrx:.6,hry:.06,hrz:-.32,m:.25,kn:.4,tU:-6,tC:1,tY:-18,tW:-6,lid:1}),
 curl:P({hy:.25,hz:-.42,hY:-48,sY:-6,cY:42,nY:80,dY:110,sU:0,cU:-9,nU:-58,dU:-10,dR:14,rl:-16,flx:.46,flz:.24,fly:.06,frx:.36,frz:.36,fry:.05,pf:1,hlx:.3,hlz:-.2,hrx:.12,hrz:-.24,hly:.05,m:1,kn:1,tU:-9,tC:1.5,tY:-46,tW:-34,lid:1}),
 sprawl:P({hy:.265,hz:-.5,cU:8,nU:6,dU:-2,hY:7,rl:6,flz:.72,frz:.68,flx:.09,frx:-.1,pf:1,hlx:.26,hlz:-1.12,hrx:-.2,hrz:-.36,m:.97,kn:1,tU:-9,tC:1.2,tY:34,tW:-3,lid:.35}),
 eat:P({hy:.76,hU:-9,sU:-15,cU:-26,nU:-60,dU:-34,flz:.4,frz:.44,flx:.15,frx:-.15,tU:-14,tC:6}),
 reach:P({hy:.72,hz:-.4,hU:64,sU:60,cU:52,nU:16,dU:-6,flx:.12,fly:2.0,flz:.72,frx:-.12,fry:1.8,frz:.66,hlx:.17,hrx:-.17,hlz:-.12,hrz:-.2,m:.75,tU:-12,tC:2,fold:.4}),
 press:P({hy:.27,hz:-.42,hU:44,sU:26,cU:8,nU:-6,dU:-14,flx:.05,fly:.12,flz:.86,frx:-.09,frz:.42,hlx:.2,hrx:-.2,hlz:-.02,hrz:-.02,m:1,tU:-9,tC:1.5,tY:-25,tW:-22}),
 flat:P({hy:.27,hz:-.5,hU:-1,sU:0,cU:-4,nU:-52,dU:-6,dR:8,flz:.62,frz:.74,flx:.17,frx:-.06,pf:1,hlx:.25,hlz:-1.18,hrx:-.24,hrz:-1.14,m:.97,kn:.7,tU:-9,tC:1.2,tY:18,tW:9,lid:.5}),
 chin:P({hy:.27,hz:-.5,hU:2,sU:1,cU:-4,nU:-50,dU:-2,flz:.66,frz:.58,flx:.17,frx:-.17,pf:1,hlx:.24,hrx:-.24,hlz:-.34,hrz:-.34,m:1,kn:1,tU:-8,tC:1.2,tY:-34,tW:-24,lid:.42}),
 gauge:P({hy:.56,hz:-.52,hU:12,sU:12,cU:14,nU:24,dU:4,flz:.42,frz:.4,hlz:-.34,hrz:-.4,m:.7,tU:-16,tC:4}),
 load:P({hy:.4,hz:-.62,hU:16,sU:14,cU:8,nU:16,dU:2,flz:.36,frz:.36,hlz:-.36,hrz:-.4,m:.95,tU:-24,tC:6}),
 fly1:P({hy:.8,hU:2,sU:-2,cU:2,nU:0,dU:-2,fly:.36,fry:.42,flz:.66,frz:.6,hly:.36,hry:.4,hlz:-.72,hrz:-.66,tU:14,tC:5,fold:.5}),
 land:P({hy:.82,hU:4,sU:-2,cU:-6,nU:14,dU:4,fly:.1,fry:.14,flz:.66,frz:.62,hly:.34,hry:.38,hlz:-.36,hrz:-.32,tU:34,tC:5}),
 absorb:P({hy:.55,hz:-.5,hU:10,sU:-4,cU:-14,nU:18,dU:6,flz:.5,frz:.46,hlz:-.36,hrz:-.4,m:.45,tU:30,tC:3}),
 skid:P({hy:.5,hz:-.62,hU:16,sU:12,cU:4,nU:6,dU:4,flz:.78,frz:.7,flx:.17,frx:-.17,hlz:-.12,hrz:-.2,hlx:.2,hrx:-.2,m:.7,tU:34,tC:7}),
 settle:P({hy:.4,hz:-.46,hU:20,sU:12,cU:2,nU:6,dU:-6,flz:.56,frz:.5,hlz:-.2,hrz:-.22,hlx:.18,hrx:-.18,m:.95,kn:.4,tU:-8,tC:3,tY:-12,tW:-9}),
 rise:P({hy:.52,hz:-.5,hU:-6,sU:-2,cU:8,nU:16,dU:2,flz:.5,frz:.42,hlz:-.36,hrz:-.42,m:.6,kn:.15,tU:4,tC:4}),
 half:P({hy:.5,hz:-.44,hU:30,sU:16,cU:-2,nU:-12,dU:8,flz:.6,frz:.42,hlz:-.2,hrz:-.26,m:.75,kn:.2,tU:-6,tC:3,tY:-8,tW:-6}),
 flop1:P({hy:.36,hz:-.5,rl:30,hU:6,sU:0,cU:-12,nU:-8,dU:-6,dR:18,flx:.36,flz:.62,frx:.12,frz:.6,hlx:.34,hlz:-.36,hrx:.1,hrz:-.4,m:.8,kn:.4,pf:.4,tU:-4,tC:2,tY:-10,tW:-6,lid:.3}),
 crawl:P({hy:.46,hz:-.5,hU:-2,sU:0,cU:-5,nU:-34,dU:22,flz:.55,frz:.46,flx:.13,frx:-.13,hlx:.19,hrx:-.19,hlz:-.36,hrz:-.43,m:.7,kn:.4,tU:-14,tC:1.8,lid:.12}),
 nudge:P({hy:.5,hz:-.5,hU:-12,sU:-12,cU:-18,nU:-40,dU:26,flz:.5,frz:.5,flx:.15,frx:-.15,hlz:-.38,hrz:-.44,m:.5,tU:12,tC:4}),
 robi:P({hy:.6,hz:-.4,hU:12,sU:8,cU:4,nU:4,dU:2,dR:32,dY:10,flz:.36,frz:.3,hlz:-.36,hrz:-.4,m:.6,tU:8,tC:5,lid:.3}),
 playbow:P({hy:.73,hz:-.55,hU:-17,sU:-27,cU:-20,nU:-2,dU:-6,flz:.78,frz:.72,flx:.19,frx:-.19,pf:.85,hlx:.17,hrx:-.17,hlz:-.55,hrz:-.6,m:.15,kn:.1,tU:64,tC:.5,tW:3}),
 over:P({hy:.7,hz:-.54,hU:4,sU:-6,cU:-17,nU:-34,dU:-20,flz:.5,frz:.44,flx:.1,frx:-.1,hlx:.15,hrx:-.15,hlz:-.42,hrz:-.5,m:.2,tU:44,tC:4}),
 dab:P({hy:.4,hz:-.42,hU:30,sU:8,cU:-26,nU:-34,dU:-12,flz:.6,frz:.5,flx:.09,frx:-.1,hlx:.19,hrx:-.19,hlz:-.06,hrz:-.1,m:1,kn:.45,tU:-7,tC:1.5,tY:12,tW:8}),
 wrestle:P({hy:.24,hz:-.45,rl:80,hU:6,sU:-2,cU:-10,hY:-16,sY:-4,cY:14,nU:-20,dU:-22,nY:14,dY:12,dR:62,flx:.34,fly:.32,flz:.86,frx:.3,fry:.2,frz:.8,hlx:.56,hly:.34,hlz:.02,hrx:.5,hry:.16,hrz:-.06,m:.25,kn:.2,fold:.2,tU:4,tC:3,tY:-10,tW:7}),
 onback:P({hy:.25,hz:-.46,rl:142,hU:8,sU:0,cU:-6,hY:12,cY:-10,nU:-6,dU:-16,nY:-10,dY:-14,dR:118,flx:.16,fly:.62,flz:.74,frx:-.06,fry:.6,frz:.72,hlx:.3,hly:.68,hlz:-.12,hrx:-.12,hry:.74,hrz:-.18,m:.15,fold:.3,tU:-4,tC:2,tY:14,tW:-8}),
 fish:P({hy:.2,hz:-.52,rl:70,hU:0,cU:-6,hY:-12,cY:10,nU:-16,dU:-8,nY:8,dY:6,dR:52,flx:.36,fly:.12,flz:1.02,frx:.2,fry:.06,frz:.9,hlx:.62,hly:.16,hlz:-.36,hrx:.55,hry:.06,hrz:-.56,m:.2,kn:.3,tU:2,tC:1,tY:8,tW:6}),
 // d'après la vidéo : menton tendu vers le montant, joue appuyée, flanc qui glisse, puis appui à l'arrêt
 hume:P({hy:.81,hU:4,sU:4,cU:12,nU:30,dU:10,nY:24,dY:26,cY:6,dR:-16,rl:-3,flz:.47,frz:.4,flx:.07,frx:-.05,hlz:-.5,hrz:-.6,lid:.95,tU:80,tC:.6,tH:62}),
 joue:P({hy:.8,hU:1,cU:0,nU:4,dU:-10,nY:20,dY:22,cY:9,dR:-34,rl:-7,flx:.06,frx:-.05,lid:.95,tU:82,tC:.5,tH:70}),
 flanc:P({hy:.79,hU:1,cU:-4,nU:-24,dU:8,nY:-8,dY:-12,cY:-9,hY:5,dR:6,rl:-10,flx:.05,frx:-.05,lid:.45,tU:80,tC:.5,tH:80}),
 appui:P({hy:.8,hU:2,sU:1,cU:2,nU:4,dU:0,cY:-6,nY:-6,hY:7,rl:-8,flx:.075,frx:-.085,flz:.42,frz:.4,hlx:.09,hrx:-.1,hlz:-.52,hrz:-.62,tU:78,tC:1.5,tH:98}),
 part:P({hy:.36,hz:-.42,hU:30,sU:18,cU:-3,nU:-18,dU:12,flz:.68,frz:.44,flx:.05,frx:-.05,hlx:.18,hrx:-.18,hlz:-.02,hrz:-.04,m:1,kn:.42,tU:-2,tC:2,tY:-12,tW:-9}),
 salut:P({nU:10,dU:2,flx:.055,frx:-.055,flz:.44,frz:.42,hlx:.09,hrx:-.1,hlz:-.5,hrz:-.6,tU:80,tC:.6,tH:72}),
 slow2:P({nU:12,dU:4,flx:.055,frx:-.055,flz:.44,frz:.42,hlx:.09,hrx:-.1,hlz:-.5,hrz:-.6,tU:80,tC:.6,tH:72,lid:1}),
 tirer:P({hy:.62,hz:-.6,hU:9,sU:-2,cU:-9,nU:-8,dU:-2,flz:.64,frz:.52,flx:.14,frx:-.14,hlz:-.5,hrz:-.62,hlx:.17,hrx:-.17,m:.5,kn:.2,tU:28,tC:5,lid:.12}),
 rub:P({nU:-6,dU:4,dY:34,dR:34,nY:16,cY:8,rl:7,tU:58,tC:-3,lid:.75}),
 rub2:P({nU:-2,dU:2,dY:-14,dR:-10,rl:9,hY:-6,tU:64,tC:-5,tY:-20,lid:.6}),
 yawn:P({hy:.27,hz:-.42,hU:50,sU:32,cU:22,nU:26,dU:20,flz:.46,frz:.46,flx:.085,frx:-.085,hlx:.2,hrx:-.2,hlz:-.02,hrz:-.02,m:1,tU:-9,tC:1.5,tY:-25,tW:-22,lid:1}),
 slow:P({hy:.27,hz:-.42,hU:50,sU:32,cU:20,nU:22,dU:2,flz:.46,frz:.46,flx:.085,frx:-.085,hlx:.2,hrx:-.2,hlz:-.02,hrz:-.02,m:1,tU:-9,tC:1.5,tY:-25,tW:-22,lid:1}),
 chaseT:P({hy:.72,hY:-22,sY:0,cY:26,nY:52,dY:84,nU:-26,dU:-6,tU:-6,tC:3,tY:-34,tW:-13}),
 run:P({hy:.81,hlz:-.6,hrz:-.6,flz:.47,frz:.47,nU:-22,dU:10,tU:6,tC:4}),
 stalk:P({hy:.58,hU:-2,cU:-4,nU:-28,dU:15,flz:.52,frz:.46,hlz:-.5,hrz:-.57,m:.45,tU:-14,tC:3}),
 peek:P({hy:.7,hU:-16,sU:-20,cU:-24,nU:-52,dU:20,dR:14,flz:.5,frz:.5,flx:.17,frx:-.17,tU:25,tC:3}),
 alert2:P({nU:12,dU:4,tU:55,tC:3}),
 squat:P({hy:.42,hz:-.5,hU:20,sU:22,cU:16,nU:14,dU:-2,flz:.32,frz:.32,hlx:.2,hrx:-.2,hlz:-.4,hrz:-.4,m:.9,tU:34,tC:4,lid:.35}),
 scratch:P({hy:.72,hz:-.4,hU:64,sU:60,cU:52,nU:4,dU:-10,flx:.13,fly:2.05,flz:.74,frx:-.13,fry:2.05,frz:.74,hlx:.18,hrx:-.18,hlz:-.12,hrz:-.18,m:.75,tU:-12,tC:2,fold:.2,lid:.4}),
 knead:P({hy:.5,hU:4,sU:2,cU:2,nU:0,dU:-10,flz:.55,frz:.55,hlz:-.35,hrz:-.35,m:.8,tU:-12,tC:3,lid:.7}),
 fight:P({hy:.3,rl:52,hU:0,cU:6,nU:6,dU:-6,dR:16,flx:.42,fly:.55,flz:.72,frx:.05,fry:.3,frz:.8,hlx:.35,hly:.42,hlz:.12,hrx:.12,hry:.2,hrz:.15,m:.2,tU:-6,tC:1,fold:.25}),
 belly:P({hy:.3,rl:128,nU:10,dU:-4,dR:36,flx:.2,fly:.72,flz:.5,frx:-.1,fry:.7,frz:.55,hlx:.3,hly:.62,hlz:-.35,hrx:-.05,hry:.7,hrz:-.3,m:.1,tU:-6,tC:1,fold:.7,lid:.55}),
 bow:P({hy:.82,hU:-24,sU:-26,cU:-10,nU:32,dU:12,flz:.95,frz:.95,hlz:-.62,hrz:-.62,tU:58,tC:-4,lid:.65}),
 grimpe:P({hy:.5,hz:-.5,hU:2,sU:0,cU:3,nU:16,dU:10,flz:.62,frz:.5,flx:.17,frx:-.17,hlx:.19,hrx:-.19,hlz:-.3,hrz:-.52,m:.35,kn:.2,tU:-24,tC:4}),
 mur:P({hy:.62,hz:-.42,hU:10,sU:8,cU:8,nU:22,dU:4,fly:.06,fry:.05,flz:.62,frz:.52,flx:.17,frx:-.17,hlx:.17,hrx:-.17,hlz:-.22,hrz:-.36,m:.5,tU:-12,tC:5,fold:.2}),
 wcp:P({hy:.7,hz:-.4,hU:-6,sU:-12,cU:-20,nU:-46,dU:-16,flx:.5,frx:-.5,flz:.42,frz:.42,hlx:.42,hrx:-.42,hlz:-.16,hrz:-.16,m:.2,tU:30,tC:5}),
 plouf:P({hy:.36,hz:-.3,hU:34,sU:26,cU:14,nU:18,dU:6,flx:.2,frx:-.2,fly:.3,fry:.42,flz:.4,frz:.34,hlx:.2,hrx:-.2,hlz:-.02,hrz:-.06,m:.8,kn:.3,tU:84,tC:3}),
 penche:P({hy:.72,hz:-.6,hU:-20,sU:-22,cU:-24,nU:-14,dU:4,flz:.62,frz:.55,flx:.09,frx:-.09,hlz:-.6,hrz:-.66,m:.35,tU:34,tC:3}),
 rampe:P({hy:.31,hz:-.5,hU:-1,sU:0,cU:-3,nU:-40,dU:30,flz:.55,frz:.46,flx:.16,frx:-.16,hlx:.21,hrx:-.21,hlz:-.34,hrz:-.42,m:.95,kn:.6,tU:-16,tC:1.6,lid:.08}),
 crouch:P({hy:.5,hz:-.5,hU:8,sU:4,cU:6,nU:22,dU:8,flz:.4,frz:.4,hlz:-.3,hrz:-.3,m:.8,tU:-20,tC:5}),
 leap:P({hy:.8,hU:18,sU:12,cU:0,nU:4,dU:-6,fly:.42,fry:.42,flz:.95,frz:.95,hly:.3,hry:.3,hlz:-1.1,hrz:-1.1,tU:-8,tC:6,fold:.6}),
 groom:P({hy:.27,hz:-.42,hU:50,sU:32,cU:18,nU:-6,dU:-28,dY:14,nY:8,flx:.1,fly:.8,flz:.79,frx:-.07,frz:.46,hlx:.2,hrx:-.2,hlz:-.02,hrz:-.02,m:1,tU:-9,tC:1.5,tY:-25,tW:-22,lid:.6,fold:1}),
 pet:P({hy:.29,hz:-.4,hU:58,sU:40,cU:20,nU:20,kn:.45,dU:16,dR:14,flz:.46,frz:.46,flx:.085,frx:-.085,hlx:.2,hrx:-.2,hlz:-.02,hrz:-.02,m:1,tU:-9,tC:1.5,tY:-25,tW:-22,lid:.93}),
 bat:P({hy:.66,hU:3,sU:-4,cU:-13,nU:-28,dU:-14,flz:.7,fly:.25,flx:.03,hlz:-.45,hrz:-.45,m:.4,tU:20,tC:6}),
};
const assise={hy:.29,hz:-.33,hU:71,sU:19,cU:6,kn:.45,flz:.38,frz:.385,flx:.062,frx:-.062,hlx:.2,hrx:-.2,hlz:.16,hrz:.16,m:1,tU:-9,tC:1.5,tY:-25,tW:-22};
for(const[k,o]of Object.entries({
 sit:{...assise,nU:8,dU:0,co:.4},slow:{...assise,nU:14,dU:4,co:.44,lid:1},yawn:{...assise,nU:20,dU:20,co:.48,lid:1},pet:{...assise,nU:14,dU:16,dR:14,co:.44,lid:.93},
 // toilette, d'après la vidéo : la patte, le poitrail, l'épaule, l'avant-bras tendu
 groom:{...assise,nU:-12,dU:-30,dY:14,nY:8,co:.5,flx:.09,fly:.74,flz:.72,lid:.6,fold:1},
 lechP:{...assise,nU:-52,dU:-88,co:.5,cU:12,lid:.62},lechE:{...assise,nU:-22,dU:-50,nY:40,dY:74,cY:10,sY:5,dR:-10,co:.5,lid:.6},lechJ:{...assise,nU:-34,dU:-60,nY:6,dY:12,co:.52,flx:.075,fly:.3,flz:.6,fold:.5,lid:.55},
 // d'après la vidéo : assise sur les fesses, les deux pattes arrière allongées devant elle, la queue ramenée, elle se lave le ventre
 // assise devant le pompon, puis la patte tendue, puis la patte dressée
 guetP:{...assise,nU:6,dU:-4,hU:66,sU:22,cU:4,flz:.42,frz:.42,co:.5,tY:0,tW:0,tU:-10,tC:1},tapP:{...assise,hy:.31,hz:-.36,hU:58,sU:10,cU:-6,nU:0,dU:-6,co:.5},hautP:{...assise,hU:82,sU:44,cU:26,nU:24,dU:16,hz:-.26,co:.48},
 lechA:{...assise,hy:.25,hz:-.44,hU:80,sU:38,cU:2,nU:-46,dU:-92,co:.48,flx:.2,frx:-.1,flz:.3,frz:.34,hlx:.25,hly:.075,hlz:.4,hrx:-.17,hry:.075,hrz:.45,lv:1,tU:-6,tY:-62,tW:-27,lid:.55},
 // couchée en sphinx, un jouet entre les pattes
 mache:{hy:.265,hz:-.42,hU:9,sU:0,cU:2,nU:-26,dU:-30,rp:.6,flz:.72,frz:.7,flx:.075,frx:-.075,fly:.07,fry:.07,hlx:.2,hrx:-.2,hlz:-.1,hrz:-.1,m:1,kn:.45,tU:-9,tC:1.5,tY:-25,tW:-18,lid:.3},
 loaf:{hU:9,sU:0,cU:0,nU:6,hy:.265,rp:1,flz:.5,frz:.475,flx:.085,frx:-.09},tuck:{hU:12,sU:0,cU:-2,nU:8,hy:.265,rp:1,flz:.44,frz:.42,flx:.075,frx:-.08},
 land:{hly:.2,hry:.24,hlz:-.5,hrz:-.45},
}))poses[k]=Object.assign(poses[k]||{...poses.sit},o);
for(const k in poses)poses[k].hx=0;poses.joue.hx=.05;poses.flanc.hx=.1;poses.appui.hx=.09;
for(const k in poses)poses[k].lv??=0;
const cur={...poses.stand},S={under:0,uw:0,mouth:0,hold:null,hug:0,startle:0,x:-5.2,y:0,z:.5,yaw:-.6,v:0,turn:0,ph:0,pose:'stand',k:5,air:0,lookY:0,lookU:0,blink:0,nb:2,amp:0,sq:0,sv:0,dn:0,pit:0,vx:0,vz:0};
const Xq=new THREE.Quaternion(),EU=new THREE.Euler(),qe=(u,y,r=0)=>new THREE.Quaternion().setFromEuler(EU.set(-u*D,y*D,r*D,'YXZ'));
const pos={},quat={};
let RAG=null; // le corps désarticulé (ragdoll.js)
const PAR_={};for(const s_ of'LR')Object.assign(PAR_,{['fl'+s_]:'fu'+s_,['fp'+s_]:'fl'+s_,['hl'+s_]:'hu'+s_,['hm'+s_]:'hl'+s_,['hp'+s_]:'hm'+s_});
function chain(n,p,q){if(RAG&&RAG.w>0){const o=RAG.os(n);if(o){p=p.clone().lerp(o.p,RAG.w);q=q.clone().slerp(o.q,RAG.w);
  // pendant le fondu vers l'animation, chaque os de patte garde sa longueur
  const pa=PAR_[n];if(pa&&RAG.w<1&&pos[pa]&&R[pa]){const l0=R[n].distanceTo(R[pa]),d=p.clone().sub(pos[pa]),l=d.length();if(l>1e-5&&Math.abs(l-l0)>.004)p=pos[pa].clone().addScaledVector(d,l0/l)}}}const b=bone(n);b.position.copy(p);b.quaternion.copy(q);pos[n]=p;quat[n]=q}
const rel=(n,parent)=>R[n].clone().sub(R[parent]).applyQuaternion(quat[parent]).add(pos[parent]);
function seg(n,next,p,to,parentQ){const rd=(next.isVector3?next:R[next]).clone().sub(R[n]).normalize().applyQuaternion(parentQ),q=new THREE.Quaternion().setFromUnitVectors(rd,to.clone().sub(p).normalize()).multiply(parentQ);chain(n,p,q)}
function ik(a,c,l1,l2,pole){ // articulation intermédiaire d'une patte
 const d=c.clone().sub(a);let L=d.length();const mx=(l1+l2)*.995,mi=Math.abs(l1-l2)*1.05+.01;L=clamp(L,mi,mx);d.normalize();c.copy(a).addScaledVector(d,L);
 const x=(L*L+l1*l1-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return a.clone().addScaledVector(d,x).addScaledVector(n,h)}
const len=(a,b)=>R[a].distanceTo(R[b]);
// de quel côté plie l'articulation : perpendiculaire au membre dans le plan du tronc, donc juste aussi couchée ou sur le dos ; av : -1 coude (vers l'arrière), 1 genou (vers l'avant)
const PO_={},pli_=(a,w,q,av,x,k,dt)=>{const d=w.clone().sub(a).applyQuaternion(q.clone().invert()).normalize(),n=V(x,av*d.z,-av*d.y),m=PO_[k]||(PO_[k]=n.clone());m.lerp(n,1-Math.exp(-dt*(4+26*(d.y*d.y+d.z*d.z)**2)));return m.clone().applyQuaternion(q)},
 // l'articulation déplacée par une contrainte est ramenée là où les deux os gardent leur longueur
 replie=(a,w,l1,l2,e)=>ik(a,w,l1,l2,e.clone().sub(a)),
 // trop près du sol pour plier davantage : l'omoplate (ou la hanche, à peine) remonte, comme chez un chat à l'affût ; an : angle le plus fermé
 epaule_=(a,w,l1,l2,an,mx)=>{const L=a.distanceTo(w),m=Math.sqrt(l1*l1+l2*l2-2*l1*l2*Math.cos(an*D)),e=m-L,x=.5*(e+Math.sqrt(e*e+.0009));if(L>1e-4&&x>.002)a.addScaledVector(a.clone().sub(w).normalize(),mx*Math.tanh(x/mx));return a},PW={L:{w:0,T:V(),ex:0},R:{w:0,T:V(),ex:0}};
const FT={},cv_={};
// la queue physique : ce qu'elle peut toucher
let QU=null,CP=null,GES=null;const QD=[],CPL={},decor_=()=>({THREE,TN,TL,
 boites:(x,y,z,r)=>{const L=[];for(const b of solids)if(!b.hum&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r&&y>(b.y0??0)-r&&y<(b.y1??9)+r)L.push({x0:b.x0,x1:b.x1,y0:b.y0??0,y1:b.y1??9,z0:b.z0,z1:b.z1});return L},
 battants:()=>{const L=[],pres=(x,z)=>Math.hypot(x-S.x,z-S.z)<5.5;if(pres(PCH.x,PCH.z))L.push({x:PCH.x,z:PCH.z,ux:Math.cos(PCH.o),uz:-Math.sin(PCH.o),L:PCH.L,y0:.05,y1:8.5,e:.09});
  for(const k in FEN){const F=FEN[k];if(!F.G||!pres(F.mid,F.z))continue;F.G.forEach(([g],i)=>{const s=i?-1:1,a=g.rotation.y;L.push({x:g.position.x,z:g.position.z,ux:s*Math.cos(a),uz:-s*Math.sin(a),L:(F.b[1]-F.b[0])/2-.16,y0:F.b[2]+.14,y1:F.b[3]-.16,e:.07})})}return L},
 gens:()=>capsules(),
 sol:(x,z,y)=>{if(S.rel)return PAL.solB(x,z);if(S.air)return Math.max(0,appui_(x,z,y-.1));if(S.on||S.flow){const P_=S.on&&perch[S.on],B=P_&&P_.box;if(B&&x>=B[0]&&x<=B[1]&&z>=B[4]&&z<=B[5])return cat.position.y+(P_.h?clamp(P_.h(P_.ax=='z'?z:x)-S.y,-.6,.6):0);return S.on&&!B?S.y:appui_(x,z,y+.02)}return 0},
 coup:(x,y,z,v,quoi)=>{const g=clamp(.012+v*.012,.015,.1);snd((c,q)=>{noise(c,q,.05,quoi=='battant'?300:quoi=='jambe'?170:240,1.1,quoi=='battant'?g*.45:g);if(quoi=='battant')noise(c,q+.004,.06,900,2,g*.06)})}}),PERCH0=new Set(),creeQueue=()=>QUEUE(decor_());
const step_=v=>snd((c,t)=>noise(c,t,.035,340+Math.random()*160,1.1,Math.min(.05,.012*v)));
/* Le corps suit avec un temps de retard : assiette du tronc sur ses pattes, ventre, nuque, oreilles, moustaches. */
const CO={r:{},a:{},t:{},e:{a:0,v:0,k:0,n:1,q:0,g:null}},ress=(o,but,f,z,dt)=>{const w=f*6.2832,n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n;o.x??=but;o.v??=0;for(let i=0;i<n;i++){o.v+=((but-o.x)*w*w-2*z*w*o.v)*h;o.x+=o.v*h}return o.x};
// un point retenu à sa place par un ressort (fréquence f, amortissement z) : son écart, dans le repère de la chatte ; o est à l'échelle du monde
const retard=(k,w,f,z,dt,mx)=>{const o=CO[k]||(CO[k]={p:w.clone(),v:V(),w:w.clone(),d:V()});if(o.w.distanceTo(w)>.6)o.p.add(w).sub(o.w),o.w.copy(w);const W_=(f*6.2832)**2,C_=2*z*f*6.2832,n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n,i_=1/Math.max(dt,1e-4);
 for(const a of['x','y','z']){const u=(w[a]-o.w[a])*i_;let p=o.p[a],v=o.v[a];for(let i=1;i<=n;i++){v+=((lerp(o.w[a],w[a],i/n)-p)*W_+(u-v)*C_)*h;p+=v*h}o.p[a]=p;o.v[a]=v}
 o.w.copy(w);const d=o.d.copy(o.p).sub(w).applyAxisAngle(V(0,1,0),-S.yaw),l=d.length();if(l>1e-5)d.multiplyScalar(mx*Math.tanh(l/mx)/l);return d};
// le vent du dehors, par bouffées (0 à 1)
const rafale=t=>clamp(.34+.3*Math.sin(t*.37)+.24*Math.sin(t*.83+1.7)+.2*Math.sin(t*1.9+.4),0,1);
// parquet et carrelage : ça glisse ; sur le plaid ou l'escalier, non
const plaidSol=()=>PLD.c.y<.6&&Math.hypot(S.x-PLD.c.x,S.z-PLD.c.z)<1.7; // elle est sur le plaid étalé par terre : tout y est étouffé
const glissant=()=>!S.on&&!S.rel&&!S.trou&&!(PLD.c.y<.6&&Math.hypot(S.x-PLD.c.x,S.z-PLD.c.z)<1.7);
// choc à l'arrivée : les pattes avant encaissent d'abord, l'arrière descend ensuite
const recoit=(vi,av=1)=>{CO.t.v=(CO.t.v||0)-clamp(Math.abs(vi),2,17)*(av?17:7);{const m=S.on?perch[S.on]&&perch[S.on].soft:plaidSol(),k=m?'atterritmou':S.on?'atterritbois':'atterrit',g=clamp(Math.abs(vi)/20,.12,.7);if(!bJoue(k,g*(m?.8:1),{lp:1400+Math.abs(vi)*700}))sBruit('atterrit',g)}};
const RAS_=new Set(['crawl','rampe','load','nudge','crouch','stalk']); // basse, mais sur ses quatre pattes : elle fait de vrais pas
// sursaut : un petit bond réflexe sur place, les quatre pattes décollent, la queue se dresse ; couchée, un simple tressaillement
const COUCHE_=new Set(['curl','side','belly','loaf','pet','onback','sprawl','flanc','flop1','settle','rise','fight','wrestle','tuck','half']);
function sursaute_(c){
 // réception au sol : les pattes avant se posent et restent posées pendant que le corps finit de descendre, au lieu de s'enfoncer
 if(S.air&&!S.on&&S.pose=='land'&&S.y<.19&&!(RAG&&RAG.on)){const l=Math.min(.26,.24-1.3*S.y);c.fly=(c.fly||0)+l;c.fry=(c.fry||0)+l}
 if(S.stT==null||S.stT>=.3||S.air||S.flow||S.on=='bras'||RAG&&RAG.on)return c;const a=Math.sin(S.stT/.3*Math.PI)*S.stA;if(COUCHE_.has(S.pose)){c.hy+=.05*a;c.nU=(c.nU||0)+9*a;return c}
 c.hy+=.2*a;for(const k of['fly','fry','hly','hry'])c[k]=(c[k]||0)+.16*a;c.nU=(c.nU||0)+8*a;c.tU=(c.tU||0)+30*a;c.tC=(c.tC||0)*(1-.5*Math.min(1,a));return c}
/* en boule, une patte sur les yeux (vidéo IMG_6418) : variante de « curl », tirée au sort quand elle se met en boule.
   S.cch : la variante est choisie ; S.ccw, de 0 à 1 : la patte est venue sur les yeux (après que le corps s'est enroulé ; elle repart avant qu'il ne se déroule) */
/* o : où se pose le bout de la patte, of : vers où part le poignet (repère de la tête : x vers sa gauche, y vers le crâne, z vers le museau ; yeux en ±.073,.076,.209) ; n, d, r : tête rentrée */
const CCH={s:1,o:[-.05,.115,.26],of:[.95,-.12,.1],n:12,d:18,r:14};
function cache_(c,dt){const v=S.pose=='curl'&&S.cch&&!S.air&&!S.hold&&S.on!='bras'?1:0;S.cct=v?(S.cct||0)+dt:0;const but=v&&S.cct>1.4?1:0;S.ccw=(S.ccw||0)+(but-(S.ccw||0))*(1-Math.exp(-dt*(but?1.7:4)));if(S.ccw<.003)S.ccw=0;
 const w=S.ccw;if(w){const e=w*w*(3-2*w);c.nU-=CCH.n*e;c.dU-=CCH.d*e;c.dR+=CCH.r*e}return c}
/* ---------- La tête et les oreilles ne traversent ni mur ni meuble ----------
   Chaque image, on regarde où sont arrivés le bout du museau et la pointe des oreilles (pose de l'image d'avant). S'ils entrent dans une boîte du décor,
   le cou et la tête se détournent du côté où il y a de la place (S.tdy, en degrés) et se lèvent ou se baissent (S.tdu) jusqu'à ne plus toucher ; ils reviennent
   quand il y a de nouveau 6 cm de marge. s : 0 coupe tout (essais) ; g : degrés par seconde et par unité d'enfoncement ; r : rayons museau et oreilles. */
const MUR={s:1,av:.11,g:2600,max:82,rn:.1,ro:.05,nez:[0,.0,.3],or:[0,.17,0]},MURP=[['head','nez','rn'],['earL','or','ro'],['earR','or','ro']];
function mur_(c,dt){if(!MUR.s||!(dt>0)||typeof solids=='undefined'||S.hold||S.on=='bras'||/^(eat|drink|mange|boit|curl)/.test(S.pose||'')){S.tdy=(S.tdy||0)*Math.exp(-dt*4);S.tdu=(S.tdu||0)*Math.exp(-dt*4)}
 else{let px=0,py=0,pz=0,e1=0,vr=0,pres=0;const q=MUR.q||(MUR.q=V());
  for(const[bn,o,rk]of MURP){const r=MUR[rk];q.set(...MUR[o]);bone(bn).localToWorld(q);if(!S.air&&S.v>.05){q.x+=(S.vx||0)*MUR.av;q.z+=(S.vz||0)*MUR.av}/* en marchant, elle voit le mur venir */
   for(const b of solids){if(b.hum||b.fin)continue;const m=r+.06;if(q.x<b.x0-m||q.x>b.x1+m||q.z<b.z0-m||q.z>b.z1+m)continue;const y0=b.y0??0,y1=b.y1??9;if(q.y<y0-m||q.y>y1+m)continue;
    const cx=clamp(q.x,b.x0,b.x1),cy=clamp(q.y,y0,y1),cz=clamp(q.z,b.z0,b.z1);let X=q.x-cx,Y=q.y-cy,Z=q.z-cz,d=Math.hypot(X,Y,Z);
    if(d<1e-5){/* on ne ressort que du côté où est son corps : jamais à travers une cloison mince */const o_=[S.x<b.x0?q.x-b.x0:9,S.x>b.x1?b.x1-q.x:9,S.z<b.z0?q.z-b.z0:9,S.z>b.z1?b.z1-q.z:9,S.y>y1-.4?y1-q.y:9],i=o_.indexOf(Math.min(...o_));if(o_[i]>8)continue;X=i==0?-1:i==1?1:0;Z=i==2?-1:i==3?1:0;Y=i==4?1:0;d=-o_[i]}else{X/=d;Y/=d;Z/=d}
    pres=1;const e=r-d;if(e>0){px+=X*e;py+=Y*e;pz+=Z*e;e1=Math.max(e1,e);vr=Math.max(vr,e-r*.8)}}}
  if(e1>0){const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),l=px*cy-pz*sy,n=Math.hypot(px,py,pz)||1;
   /* de face, rien ne dit de quel côté tourner : elle garde le côté où elle regardait déjà */
   if(Math.abs(l)>.3*n)S.tds=Math.sign(l);else if(!S.tds)S.tds=Math.sign((c.nY||0)+(c.dY||0)+(S.tdy||0))||(Math.random()<.5?-1:1);
   S.tdy=clamp((S.tdy||0)+S.tds*MUR.g*Math.min(e1,.12)*dt*(1-.6*Math.abs(py)/n),-MUR.max,MUR.max);
   /* le bout touche pour de bon (la marge est mangée), ou la tête est déjà tournée à fond : le corps recule, vite s'il le faut ; perchée, elle rentre le cou */
   {const vrai=vr>0,fond=Math.abs(S.tdy)>MUR.max*.8;if(vrai||fond){if(!S.on&&!S.air&&!S.rel){const k=Math.min(vrai?vr:e1,(vrai?2.2:.5)*dt),h=Math.hypot(px,pz)||1;S.x+=px/h*k;S.z+=pz/h*k}else S.tdc=Math.min(1,(S.tdc||0)+dt*3)}}S.tdu=clamp((S.tdu||0)+MUR.g*.6*py/n*Math.min(e1,.12)*dt,-40,40)}
  else if(!pres){S.tdy=(S.tdy||0)*Math.exp(-dt*2.6);S.tdu=(S.tdu||0)*Math.exp(-dt*2.6);if(Math.abs(S.tdy)<.5)S.tds=0;S.tdc=(S.tdc||0)*Math.exp(-dt*2.6)}}
 if(S.tdy||S.tdu){c.nY=(c.nY||0)+S.tdy*.5;c.dY=(c.dY||0)+S.tdy*.5;c.nU=(c.nU||0)+S.tdu*.5;c.dU=(c.dU||0)+S.tdu*.5;if(S.tdc>.01)c.co=(c.co||.54)*(1-.3*S.tdc)}return c}
function applyPose(t,dt){
 const c=mur_(cache_(sursaute_({...cur}),dt),dt),g=S.amp,rn=clamp((S.ga||0)-1,0,1),tr_=1-Math.abs((S.ga||0)-1),br=(GES||(GES=GESTES({S,N,E,croc:()=>snd((c,q)=>noise(c,q,.035,rnd(700,1300),1.4,.014))}))).souffle(S.bp||0,cur.lid>.9,dt),ph=S.ph,du=S.du||.66,fx_=Math.cos(ph*2*Math.PI+.35),flex=fx_>0?fx_:fx_*.38;
 if(S.pose=='scratch'){const o=Math.sin(t*11);c.fly+=.3*o-.1;c.fry-=.3*o+.1;c.dR=4*o}else if(S.pose=='gratte'){const o=Math.sin(t*44),w=smoothstep(Math.sin(t*2.4+.6),-.75,-.3);c.hry+=.075*o*w;c.hrz+=.05*Math.cos(t*44)*w;c.dR+=3.5*o*w;c.dY+=2.5*o*w;c.rl+=1.4*o*w}else if(S.pose=='knead'){const o=Math.sin(t*4.4);c.fly+=.13*Math.max(0,o);c.fry+=.13*Math.max(0,-o);c.cU+=2*o}else if(S.pose=='fight'){c.hlz+=.24*Math.sin(t*21);c.hrz-=.24*Math.sin(t*21);c.dU+=8*Math.sin(t*9);c.fly+=.06*Math.sin(t*12)}else if(S.pose=='belly'){c.fly+=.07*Math.sin(t*2.6);c.fry-=.07*Math.sin(t*2.1);c.hlz+=.08*Math.sin(t*1.9);c.dR+=14*Math.sin(t*1.3)}
 if(S.pose=='grimpe'){const o=S.y*4.6;c.flz+=.2*Math.sin(o);c.frz-=.2*Math.sin(o);c.hlz-=.15*Math.sin(o);c.hrz+=.15*Math.sin(o);c.sY+=4*Math.sin(o)}else if(S.pose=='plouf'){c.flz+=.24*Math.sin(t*19);c.frz-=.24*Math.sin(t*19);c.fly+=.2*Math.cos(t*19);c.fry-=.2*Math.cos(t*19);c.hlz+=.14*Math.sin(t*21);c.dR+=12*Math.sin(t*15)}else if(S.pose=='tirer'){const w=smoothstep(Math.sin(t*2.6),-.2,.5);c.dY+=15*w*Math.sin(t*15);c.dR+=9*w*Math.sin(t*15+.8);c.nY+=6*w*Math.sin(t*15-.5);c.hx+=.014*w*Math.sin(t*15);c.hz-=.05*w;c.tY+=14*Math.sin(t*3.3)}else if(S.pose=='joue'){c.dY+=9*Math.sin(t*3.6);c.dU+=8*Math.sin(t*3.6+1.2);c.nU+=4*Math.sin(t*3.6+.6)}else if(S.pose=='hume'){c.dU+=5*Math.sin(t*2.6);c.dY+=5*Math.sin(t*1.9)}else if(S.pose=='appui'){c.hx+=.012*Math.sin(t*.9);c.rl+=1.6*Math.sin(t*.7);c.nU+=2.5*Math.sin(t*.8)}
 {const k=S.yawn>0||S.hold?0:Math.min(1,S.mouth*5);S.mk=(S.mk||0)+(k-(S.mk||0))*(1-Math.exp(-dt*11));c.dU+=11*S.mk;c.nU+=7*S.mk;c.lid=Math.max(c.lid,.5*S.mk,.42*(S.lq||0));c.dU+=5*(S.lq||0)}
 if(S.pose=='wrestle'||S.pose=='onback'){const k=S.kick||0,o=t*17;c.hlz+=k*.2*Math.sin(o);c.hrz+=k*.2*Math.sin(o-1.1);c.hly+=k*.09*Math.cos(o);c.hry+=k*.09*Math.cos(o-1.1);c.hY+=9*Math.sin(t*2.1);c.cY-=9*Math.sin(t*2.1+.5);c.rl+=9*Math.sin(t*1.6);c.dR+=9*Math.sin(t*2.7);c.cU-=4*k;c.tW+=5*Math.sin(t*2.4);c.tU+=16*Math.sin(t*1.5)}
 else if(S.pose=='fish'){const o=t*4.6,q=Math.sin(t*.9)>-.35?1:.15;c.flz+=q*.2*Math.sin(o);c.flx+=q*.2*Math.sin(o*.5+.6);c.fly+=q*.06*Math.max(0,Math.cos(o));c.frz+=q*.17*Math.sin(o+2.4);c.frx+=q*.12*Math.sin(o*.5);c.rl+=6*Math.sin(t*1.1);c.dR+=6*Math.sin(t*1.7);c.nY+=5*Math.sin(t*1.2);c.hY+=4*Math.sin(t*1.1)}
 else if(S.pose=='playbow'){const w=smoothstep(Math.sin(t*1.25),.1,.75);c.hY+=6*w*Math.sin(t*16);c.hx+=.018*w*Math.sin(t*16);c.tY+=16*Math.sin(t*3.1);c.nY+=3*Math.sin(t*2.2)}
 if(S.pose[0]=='l'&&S.pose.startsWith('lech')){const o=t*(S.pose=='lechP'?7:6.2),k=Math.sin(o);c.dU+=8*k;c.nU+=4*Math.sin(o-.5);if(S.pose=='guetP'){c.tW+=11*Math.sin(t*6.5)*smoothstep(Math.sin(t*.9),.15,.8);c.hz-=.012*Math.sin(t*5.3)*smoothstep(Math.sin(t*.61+1),.55,.9)}if(S.pose=='lechA'){const q=t%12.5,h=smoothstep(q,8.6,9.2)*(1-smoothstep(q,11.6,12.3)),l=1-h;c.nY+=(13*Math.sin(t*.47)+5*Math.sin(o-.4))*l;c.dY+=(17*Math.sin(t*.47)+7*Math.sin(o-.4))*l;c.nU+=62*h;c.dU+=96*h;c.cU+=6*h;c.lid=lerp(c.lid,.12,h);S.lv_=h}if(S.pose=='lechE'){c.dY+=3*Math.sin(o-.4);c.nY+=3*Math.sin(t*.5)}if(S.pose=='lechJ'){c.fly+=.03*Math.sin(t*.8);c.dY+=5*Math.sin(t*.7)}}if(S.pose=='groom'){const q=t%7.5;if(q>4.4){const u=Math.sin((q-4.4)/3.1*Math.PI*3);c.fly+=.2+.16*u;c.flz-=.14;c.flx+=.05;c.dR-=16+8*u;c.dU+=8}}if(S.pose=='crouch'&&S.v<.1){c.hY+=4.5*Math.sin(t*15)*smoothstep(Math.sin(t*1.1),.1,.7);c.hx+=.012*Math.sin(t*15)*smoothstep(Math.sin(t*1.1),.1,.7)}if(c.lid>.92&&S.pose!='pet'){const q=(t%19);if(q<.9){const u=Math.sin(q*26)*Math.sin(q/.9*Math.PI);c.flz+=.025*u;c.hlz+=.02*u;c.nY+=2*u}}if(S.pose=='sit'||S.pose=='stand'){c.hx+=.012*Math.sin(t*.42);c.rl+=1.4*Math.sin(t*.37+1);c.nY+=2*Math.sin(t*.9)*Math.sin(t*.23)}
 {const sit_=S.pose=='sit'||S.pose=='groom'||S.pose.startsWith('lech');if(sit_&&!S.wasSit)S.tExt=Math.random()<.65?1:0;S.wasSit=sit_;S.tx=(S.tx||0)+((sit_&&S.tExt?1:0)-(S.tx||0))*(1-Math.exp(-dt*3));c.tY=lerp(c.tY,22+6*Math.sin(t*.31),S.tx);c.tW=lerp(c.tW,4+2.5*Math.sin(t*.47),S.tx)}
 // marche de funambule : les pattes viennent se poser presque sur une seule ligne
 const ras=1-smoothstep(c.hy,.44,.66),nar=g*(1-rn)*smoothstep(S.v,.2,.7)*(1-ras);c.flx=lerp(c.flx,.022,nar);c.frx=lerp(c.frx,-.022,nar);c.hlx=lerp(c.hlx,.05,nar);c.hrx=lerp(c.hrx,-.05,nar);
 // au pas, la croupe est au plus haut quand la patte arrière passe sous elle, et l'avant monte quand elle descend ; au trot, tout le corps rebondit ensemble
 const pas_=g*(1-Math.min(1,S.ga||0)),bp_=pas_*Math.cos((ph-.33)*4*Math.PI),bt_=g*(.013+.02*Math.max(0,tr_))*Math.cos(ph*4*Math.PI)*(1-rn)*Math.min(1,S.ga||0)+g*rn*.06*Math.sin(ph*4*Math.PI-.6),bob=bt_+.013*bp_,plat=c.m*(1-lerp(.85,.5,ras)*g*smoothstep(S.v,.08,.3)), // plat : le pied arrière ne se pose à plat qu'à l'arrêt, en marche elle est sur ses doigts, même au ras du sol
  bobA=bt_-.01*bp_,sway=g*Math.sin(ph*2*Math.PI),
  hanche=lerp(sway,-g*Math.cos((ph-.08)*2*Math.PI),1-Math.min(1,S.ga||0)); // la hanche avance avec sa patte
 for(const[s,k]of[[1,'L'],[-1,'R']]){const o=PW[k],ici=S.paw&&S.paw.s==s,b=ici?S.paw.w:0;if(ici){const q=S.paw.o.b.position,T=cat.worldToLocal(V(q.x,q.y,q.z));T.y=Math.max(.05,T.y+S.paw.up);T.x+=S.paw.side;if(o.w<.02)o.T.copy(T);else o.T.lerp(T,1-Math.exp(-dt*24))}o.w+=(b-o.w)*(1-Math.exp(-dt*(b>o.w?26:11)));if(o.w<.004&&!b)o.w=0;
  const w=o.w*(c.rl<20?1:.3);o.ex*=Math.exp(-dt*5);c.hx-=s*.035*w;c.rl-=s*3.5*w;c.cY+=s*5*w;c.sY+=s*2.5*w;c.hz+=w*Math.min(.16,o.ex*.8);c.cU-=w*Math.min(9,o.ex*50)}
 const bend=clamp(S.turn*(S.v>1.7?8:13),-30,30),up0_=c.hy>.44&&c.rl<20;
 // inertie : il se penche dans les virages, pique au freinage, se cabre à l'accélération
 {const lean=ress(CO.r,clamp(-S.turn*S.v*2.6,-15,15),2.5,.42,dt),ac=ress(CO.a,clamp(S.ac||0,-9,9),2.7,.38,dt),pl=clamp(ress(CO.t,0,2.5,.36,dt),-15,9);if(up0_){c.hy-=.42*Math.sin(pl*D);c.hU+=pl;c.sU+=pl;c.cU+=pl;c.nU-=pl*.35}c.rl+=lean;c.hz+=ac*.007;c.cU+=clamp(ac*.8,-8,5);c.sU+=clamp(ac*.5,-5,4);c.hU+=clamp(ac*.45,-4,4);c.nU-=clamp(ac*.8,-8,5);c.sY+=(S.slip||0)*14}
 // bord étroit : elle tient en équilibre ; les hanches et la queue rattrapent chaque écart, et parfois une patte ripe
 {const P_=S.on&&!S.air&&!S.flow?perch[S.on]:null,E_=CO.e,et=P_&&P_.fin&&up0_?1:0;E_.k+=(et-E_.k)*(1-Math.exp(-dt*3));if(E_.k>.01){const deh=P_&&P_.deh,w=4.9;
   if((E_.n-=dt)<0){E_.n=rnd(.7,2.6);E_.v+=rnd(-1,1)*(7+(deh?20*rafale(t):0)+14*smoothstep(S.v,.1,.7))}
   E_.v+=(-w*w*E_.a-2*.24*w*E_.v)*dt;E_.a=clamp(E_.a+E_.v*dt,-13,13);
   if(!E_.g&&P_&&!P_.soft&&E_.k>.9&&!(S.fpas>t-1.5)&&Math.random()<dt*(P_.glisse?2.4:1)*PATTES.essai*(.003+.022*smoothstep(S.v,.15,.6)+.04*smoothstep(Math.abs(E_.a),6,11))){const s=E_.a?-Math.sign(E_.a):1,av=P_.route&&Math.random()<.4?1:0,f=Math.random()<(P_.route?.42:deh?0:.15)?1:0;E_.g={k:(av?'f':'h')+(s>0?'L':'R'),s,t:0,f,av,d:f?1.15:.62,tb:f&&P_.f&&!deh&&Math.random()<(PATTES.chute??.3)?1:0};E_.v-=s*(f?50:34);S.sv-=f?1.05:.75;E_.q=f?1.4:.8;snd((c,q)=>BRU.joue(c,out,q,'griffe',f?.4:.25)||noise(c,q,.13,2100,1.6,f?.2:.12));puff(2,cat.localToWorld(V(s*.12,.02,av?.4:-.5)),'#cfc4b2',.006,.5,.3,2);if(f){S.fpas=t+.95;S.startle=Math.max(S.startle||0,.45);if(Math.random()<.5)meow('Mrrp !',1.25,.3)}}
   if(E_.g){const g_=E_.g;g_.t+=dt/g_.d;if(g_.f){const w_=Math.sin(Math.min(1,g_.t)*Math.PI);c.hy-=.07*w_;if(g_.av){c.cU-=9*w_;c.sU-=5*w_;c.nU+=10*w_}else{c.hU+=7*w_;c.sU+=3*w_;c.nU-=5*w_}}if(g_.tb&&g_.t>.42){E_.g=null;degringole(g_.s)}else if(g_.t>1)E_.g=null}E_.q=Math.max(0,E_.q-dt);const a=E_.a*E_.k;c.rl+=a;c.hx-=c.hy*Math.sin(a*D)*.6;c.hy-=.05*smoothstep(Math.abs(E_.v),14,40)*E_.k}else{E_.a=E_.v=0;E_.g=null}}
 // en l'air, tout le corps suit la trajectoire
 if(Math.abs(S.pit)>.005&&!S.flow){const a=S.pit,ca=Math.cos(a),sa=Math.sin(a),py=c.hy,pz=c.hz+.42,R_=(y,z)=>{const y0=y-py,z0=z-pz;return[py+y0*ca+z0*sa,pz+z0*ca-y0*sa]};for(const k of['fl','fr','hl','hr'])[c[k+'y'],c[k+'z']]=R_(c[k+'y'],c[k+'z']);[c.hy,c.hz]=R_(c.hy,c.hz);const g_=a/D;c.hU+=g_;c.sU+=g_;c.cU+=g_;c.nU+=g_*.45;c.dU+=g_*.12;c.tU-=g_*.6;if(!S.air)for(const k of['fl','fr','hl','hr'])c[k+'y']=Math.max(.05,c[k+'y'])}
 // dans l'escalier, tout le corps prend la pente ; la tête reste presque de niveau
 if(S.tp||Math.abs(S.tq||0)>.004){const a=(S.tp||0)+(S.tq||0),ca=Math.cos(a),sa=Math.sin(a),py=c.hy;c.hz=c.hz+.42-.42*ca;c.hy=py-.42*sa;const g_=a/D;c.hU+=g_;c.sU+=g_;c.cU+=g_*.96;c.nU+=g_*.45;c.dU+=g_*.08;c.tU-=g_*(a>0?.55:.2)}
 if(S.shk>0){const k=Math.min(1,S.shk*3)*Math.sin(clamp((.9-S.shk)/.9,0,1)*Math.PI),o=t*46;c.dR+=26*k*Math.sin(o);c.rl+=9*k*Math.sin(o-1.1);c.dY+=8*k*Math.sin(o+.6);c.tW+=9*k*Math.sin(o-2.4);c.lid=Math.max(c.lid,.8*k)}
 {const k=S.pch=(S.pch||0)+((PCH.tete>0?1:0)-(S.pch||0))*(1-Math.exp(-dt*7));if(k>.01){c.nU-=20*k;c.dU-=10*k;c.hU-=2*k;c.cU-=4*k;c.hz+=.03*k}}
 if(S.snf>0){c.dU+=2.6*Math.sin(t*19)*Math.min(1,S.snf);c.nU+=1.6*Math.sin(t*3.1)}
 // le corps suit ses appuis : il pèse dans le coussin, tangue et roule selon ce que chaque patte trouve sous elle
 {const F=k=>FT[k]?.pg||0,on=S.on&&!S.air&&!S.flow&&!S.tp?1:0,av=(F('fL')+F('fR'))/2,ar=(F('hL')+F('hR'))/2,ga_=(F('fL')+F('hL'))/2,dr_=(F('fR')+F('hR'))/2,K_=1-Math.exp(-dt*12),Z=S.ap_||(S.ap_={y:0,a:0,r:0});
  Z.y+=(on*(av+ar)/2*.85-Z.y)*K_;Z.a+=(on*clamp(Math.atan2(av-ar,.84),-.3,.3)-Z.a)*K_;Z.r+=(on*clamp(Math.atan2(ga_-dr_,.34),-.12,.12)*.7-Z.r)*K_;
  if(up0_){c.hy+=Z.y;const g_=Z.a/D;c.hy-=.42*Math.sin(Z.a)*.6;c.hU+=g_*.8;c.sU+=g_*.8;c.cU+=g_*.7;c.nU+=g_*.3;c.rl-=Z.r/D}}
 S.re=br;S.som=GES.som;GES.avant(c,t,dt); // souffle, regards, hochements (gestes.js)
 // le décor : hanches, poitrail et tête cèdent, la colonne se courbe (corps.js)
 {if(!CP&&window.CORPS){CP=CORPS(decor_());for(const k in perch)PERCH0.add(k)}if(CP&&dt>0){const libre=!S.air&&!S.flow&&!(RAG&&RAG.on)&&!S.duv&&!S.skid&&!['grimpe','mur','plouf','rampe','leap','reach','lavabo','penche'].includes(S.pose)?1:0,n=CP.n,iq=cat.quaternion.clone().invert(),L=k=>(CPL[k+'l']||(CPL[k+'l']=V())).copy(n[k].o).applyQuaternion(iq);
  const pts=CPL.pts||(CPL.pts={hips:V(),chest:V(),head:V()});if(pos.head){for(const k in pts){pts[k].copy(pos[k]);if(k=='head')pts[k].add(V(0,.03,.1).applyQuaternion(quat.head));cat.localToWorld(((CPL.reel||(CPL.reel={}))[k]||(CPL.reel[k]=V())).copy(pts[k]));pts[k].sub(CPL[k+'a']||V());cat.localToWorld(pts[k])}
   CP.tick({dt,y:S.y,centre:cat.position,pts,reel:CPL.reel,actif:S.ct_=(S.ct_??0)+(libre-(S.ct_??0))*(1-Math.exp(-dt*8)),gens:!S.on||PERCH0.has(S.on)?1:0});
   const H=L('hips'),C=L('chest'),E_=L('head'),th=Math.atan2(C.x-H.x,.83)/D,ph_=clamp(Math.atan2(E_.x-C.x,.6)/D,-34,34);
   c.hx+=H.x;c.hz+=H.z;c.hlx+=H.x;c.hrx+=H.x;c.hlz+=H.z*.8;c.hrz+=H.z*.8;c.flx+=C.x*.8;c.frx+=C.x*.8;c.hY+=th*.6;c.sY+=th*1.4;c.cY+=th+ph_*.35;c.nY+=th*.6+ph_*1.3;c.dY+=th*.4+ph_*.8;
   const rec=Math.max(0,-E_.z);c.hz-=rec*.45;c.cU+=rec*16;c.nU+=rec*70;c.dU-=rec*34;c.rl+=clamp((H.x+C.x)*22,-6,6);
   (CPL.hipsa||=V()).set(H.x,0,H.z-rec*.45);(CPL.chesta||=V()).set(C.x,0,H.z-rec*.45);(CPL.heada||=V()).set(E_.x,0,Math.min(0,E_.z)*.9);
   {const X=(n.hips.o.x+n.chest.o.x)/2,Z=(n.hips.o.z+n.chest.o.z)/2,l=Math.hypot(X,Z);if(l>.1&&!S.on&&libre){const q=(l-.1)*Math.min(1,dt*6)/l;S.x+=X*q;S.z+=Z*q}} // elle ne reste pas enfoncée : elle s'écarte
   if(CP.choc>1.4&&!(S.heurt_>0)){S.heurt_=.8;S.blink=1;for(const k of['L','R'])if(S['e'+k])S['e'+k].v=.8}S.heurt_=Math.max(0,(S.heurt_||0)-dt)}}}
 chain('hips',V(c.hx+sway*.014,c.hy+bob+S.sq*.9,c.hz),qe(c.hU-1.6*bp_+(g-pas_)*(1-rn)*1.6*Math.sin(ph*4*Math.PI)+rn*(19*flex-1),c.hY-bend*.5+hanche*(1-rn)*6.5,c.rl+sway*(1-rn)*4.2));
 chain('spine',rel('spine','hips'),qe(c.sU+rn*3*flex,c.sY+sway*(1-rn)*1.2,c.rl));
 chain('chest',rel('chest','spine'),qe(c.cU-rn*(16*flex-2)-g*(1-rn)*1.3*Math.sin(ph*4*Math.PI+1.2),c.cY+bend*.6-sway*(1-rn)*4.2,c.rl*(S.rw=(S.rw??.6)+((['wrestle','onback','fish'].includes(S.pose)?.94:.6)-(S.rw??.6))*Math.min(1,dt*6))+c.cR-sway*(1-rn)*3.2));
 const q_=S.pose=='flat'||S.pose=='chin'?.12:S.pose=='groom'||S.pose.startsWith('lech')?0:1,ly=S.lookY*q_,lu=S.lookU*q_;
 {const d=retard('nu',cat.localToWorld(V(0,.28,.45).applyQuaternion(quat.chest).add(pos.chest)),4.6,.58,dt,.1),n_=clamp(d.y*q_*62,-9,6);c.nU+=n_;c.dU-=n_*.3}
 if(BARQ()){const k=S.duck||0,q=Math.max(0,S.tq||0);c.nU-=24*k+40*q;c.dU=lerp(c.dU,5-lu-6*q,.9*Math.max(S.sb_||0,k*.6))} // la marche côté cuisine : le corps monte, la tête reste sous la traverse
 chain('neck',rel('neck','chest').lerp(pos.chest,.1),qe(c.nU+lu*.35,c.nY+bend+ly*.4,(S.rw-.6)/.34*(c.rl*.45+c.dR*.4)));
 {const h_=R.head.clone().sub(R.neck).multiplyScalar(c.co||.54).applyQuaternion(quat.neck).add(pos.neck);h_.y-=bobA*.65;if(BARQ()){const P_=BARQ(),w_=cat.localToWorld(h_.clone()),k=1-smoothstep(Math.abs((P_.bx?w_.x:w_.z)-P_.barre),.3,.66),e=w_.y-(P_.sousY-.265*HS);S.sb_=k;if(e>0)h_.y-=e*k}else S.sb_=0;pos.head0=h_}chain('head',pos.head0,qe(c.dU+lu-g*1.5*Math.sin(ph*4*Math.PI+1),c.dY+bend*1.1+ly,c.dR));headB.scale.setScalar(HS);
 {const st=S.startle>0||S.pose=='fight'||S.v>2.4||S.dv>.3?1:0,al=['playbow','over','dab','alert2','stalk','peek','crouch'].includes(S.pose)?1:0;for(const[k,s]of[['L',1],['R',-1]]){const e=S['e'+k]||(S['e'+k]={t:rnd(1,5),v:0});e.t-=dt;if(e.t<0){e.v=1;e.t=rnd(1.5,c.lid>.9?14:7)}e.v*=Math.exp(-dt*9);const tw=e.v*Math.sin(t*42)*16;S.eb=(S.eb||0)+(((CO.e.q>0?-20:st*-38)+al*8-64*(S.sb_||0))-(S.eb||0))*Math.min(1,dt*7);const eb_=R['ear'+k].clone().sub(R.head).multiplyScalar(HS).applyQuaternion(quat.head).add(pos.head),d=retard('o'+k,cat.localToWorld(V(s*.06,.17,-.03).applyQuaternion(quat.head).add(eb_)),7.4,.2,dt,.075).clone().applyQuaternion(quat.head.clone().invert());if(CP&&S.ct_>.5){const o=S['oc'+k]||(S['oc'+k]=V()),q=CP.oreille(cat.localToWorld(V(s*.05,.15,-.02).applyQuaternion(quat.head).add(eb_)),CPL.o||(CPL.o=V())).applyQuaternion(cat.quaternion.clone().invert()).applyQuaternion(quat.head.clone().invert());q.clampLength(0,.11);o.lerp(q,1-Math.exp(-dt*(q.length()>o.length()?30:9)));d.add(o)}const eb=S.eb+(GES?GES.or[s>0?0:1]:0);chain('ear'+k,eb_,quat.head.clone().multiply(qe(eb*.7+Math.sin(t*.61+s)*2-d.z*480,s*(-eb*.75+tw+7*Math.sin(t*.43+s*2)),s*tw*.4-d.x*480-s*d.y*260)))}}
 {const q=c.kn*(c.rl<40?1:.3),dp=c.lid>.9?1.7:1;bone('hips').scale.set(1+.13*q,1-.05*q,1);bone('spine').scale.set(1+.018*br*dp+.17*q,1+.014*br*dp-.06*q,1);bone('chest').scale.set(1+.01*br*dp+.1*q,1+.008*br*dp-.04*q,1)}
 {const hw=S.dv>.02?cat.localToWorld(pos.head.clone().add(V(0,.1,.1).applyQuaternion(quat.head))).x:9,k=S.dv>.02?lerp(1,.34,smoothstep(XE+.12-hw,0,.22)*S.dv):1-.5*smoothstep(S.duck||0,.6,.95);S.es=(S.es||1)+(k-(S.es||1))*Math.min(1,dt*14);bone('earL').scale.setScalar(S.es*HS);bone('earR').scale.setScalar(S.es*HS)}
 // ce qui pend sous elle se balance ; couchée, la peau s'affaisse vers le sol
 {const d=retard('ve',cat.localToWorld(V(0,-.22,-.02).applyQuaternion(quat.spine).add(pos.spine)),3.1,.2,dt,.075),u=V(0,1,0).applyQuaternion(quat.spine),v=S.vb||(S.vb=V());v.set(d.x+.042*u.x,d.y+.042*(u.y-1),d.z+.042*u.z);if(CP)v.x+=clamp((CPL.hipsl?.x||0)+(CPL.chestl?.x||0),-.2,.2)*.28;const m=retard('mo',cat.localToWorld(V(0,-.03,.42).applyQuaternion(quat.head).add(pos.head)),9.5,.2,dt,.05).clone().applyQuaternion(quat.head.clone().invert());S.my=m.y*7;S.mz=m.z*7}
 const vg=S.pat>0?Math.max(S.v,2.3):S.v,gliss=S.skid>0&&S.pose=='skid'&&S.v>.45&&!S.on,Lk=Math.min(.82,vg*S.T*du),still=S.v<.07&&Math.abs(S.turn)<.2&&!S.air&&!S.flow&&!(S.pat>0),up_=c.rl<20&&!!BARQ()||c.rl<20&&c.hy>(RAS_.has(S.pose)?.34:.44),cou=smoothstep(c.rl,24,62),th=S.turn*S.T*du*.5,ct_=Math.cos(th),st_=Math.sin(th);let nst=0;for(const k in FT)if(FT[k].st>0)nst++;
 const Pc=S.on&&!S.air&&!S.flow?perch[S.on]:null,bx_=Pc&&up_&&S.on!='bras'?Pc.box:null,mou_=Pc&&Pc.soft&&!S.duv?1:0,pin1=(v,a,b)=>b-a<.16?(a+b)/2:clamp(v,a+.07,b-.07),rt_=Pc&&(Pc.appui||Pc.route)||null,pose_=v=>{if(rt_)rt_.pose(v);else if(bx_){if(Pc.h2&&S.hy==null)for(let i=0;i<3&&Pc.h2(v.x,v.z)>S.y+.95;i++){v.x+=(S.x-v.x)*.35;v.z+=(S.z-v.z)*.35}v.x=pin1(v.x,bx_[0],bx_[1]);v.z=pin1(v.z,bx_[4],bx_[5])}else if(!S.on){const q=barreDe(v.x,v.z,.085);if(q){const l=Math.hypot(q.X,q.Z),n=Math.hypot(q.ux,q.uz),k=.09+q.b[4];if(l>1e-3){v.x+=q.X/l*(k-l);v.z+=q.Z/l*(k-l)}else{v.x+=-q.uz/n*k;v.z+=q.ux/n*k}}for(const b of presP_()){const m=.055,x0=b.x0-m,x1=b.x1+m,z0=b.z0-m,z1=b.z1+m;if(v.x<=x0||v.x>=x1||v.z<=z0||v.z>=z1)continue;const e=[v.x-x0,x1-v.x,v.z-z0,z1-v.z];let j=0;for(let i=1;i<4;i++)if(e[i]<e[j])j=i;if(e[j]>.4)continue;if(j==0)v.x=x0;else if(j==1)v.x=x1;else if(j==2)v.z=z0;else v.z=z1}}return v},presP_=()=>{if(!presP_.l)presP_.l=solids.filter(b=>!b.hum&&(b.y0??0)<S.y+.2&&(b.y1??9)>S.y+.12&&S.x>b.x0-1.5&&S.x<b.x1+1.5&&S.z>b.z0-1.5&&S.z<b.z1+1.5);return presP_.l};
 for(const[s,k,l]of[[1,'L','l'],[-1,'R','r']]){
  // chaque patte posée reste ancrée au sol dans le monde, puis se soulève vers son prochain appui
  const foot=(key,off,x,y,z)=>{const p=(ph+off)%1,f=FT[key]||(FT[key]={w:cat.localToWorld(V(x,0,z)),a:V(),sw:0});let sw=0,dy=0,gd=0;if(f.ar&&!S.air&&!S.flow){f.ar=0;if(rt_)pose_(f.w)}
   if(S.air||S.flow){f.w.copy(cat.localToWorld(V(x,0,z)));f.sw=0;f.st=0;f.ar=1}
   // dérapage : les quatre pattes calées glissent avec elle, griffes sorties
   else if(gliss){f.sw=f.st=0;f.w.x+=S.vx*dt*.94;f.w.z+=S.vz*dt*.94;f.w.lerp(cat.localToWorld(V(x*1.12,0,z)),1-Math.exp(-dt*11));sw=(f.ls||0)*Math.exp(-dt*16);dy=(f.ld||0)*Math.exp(-dt*16)+.007*Math.max(0,Math.sin(t*43+off*9))*smoothstep(S.v,.6,2)}
   else if(still||f.st>0){
    // à l'arrêt : il replace ses pattes une par une, d'un vrai petit pas, au lieu de les faire glisser
    f.sw=0;const but=pose_(cat.localToWorld(V(x,0,z))),d=Math.hypot(f.w.x-but.x,f.w.z-but.z);
    if(!(f.st>0)&&up_&&d>.055&&nst<(d>.3?2:1)){f.st=1e-4;f.a.copy(f.w);nst++}
    if(f.st>0){f.st+=dt/(.19+.1*Math.min(1,d));const u=Math.min(1,f.st),e=u*u*(3-2*u);f.w.lerpVectors(f.a,but,e);sw=Math.sin(u*Math.PI)*.45;dy=Math.sin(u*Math.PI)*(.035+.09*Math.min(1,d));if(f.st>=1)f.st=0}
    else if(!up_)f.w.lerp(pose_(cat.localToWorld(V(x,0,z))),1-Math.exp(-dt*lerp(9,32,cou)))}
   else if(p<du){if(f.sw){f.sw=0;f.td=1}if(S.pat>0){const q=(vg-S.v)*dt;f.w.x-=Math.sin(S.yaw)*q;f.w.z-=Math.cos(S.yaw)*q}const l=cat.worldToLocal(f.w.clone()),d=Math.hypot(l.x-x,l.z-z),mx=.6;if(d>mx){l.x=x+(l.x-x)*mx/d;l.z=z+(l.z-z)*mx/d;f.w.copy(pose_(cat.localToWorld(l)))}}
   else{const u_=(p-du)/(1-du);if(!f.sw){f.sw=1;f.a.copy(f.w);f.u0=u_>.12?Math.min(u_,.8):0}const u=clamp((u_-(f.u0||0))/(1-(f.u0||0)),0,1),e=u*u*(3-2*u),tx=x*ct_+z*st_+Math.sign(x)*.05*Math.sin(u*Math.PI)*nar,tz=z*ct_-x*st_+Lk*.5;f.w.lerpVectors(f.a,pose_(cat.localToWorld(V(tx,0,tz))),rt_?Math.min(1,e*1.2):e);if(rn>0){const k=-.17*rn*Math.sin(u*2*Math.PI)*smoothstep(S.v,2.3,3.6);f.w.x+=Math.sin(S.yaw)*k;f.w.z+=Math.cos(S.yaw)*k}const q=Math.sin(Math.pow(u,.82)*Math.PI),gl=Math.max(g,.4);sw=q*gl;dy=q*gl*lerp(.105,.2,clamp(S.v/4,0,1))*(z<0?.85:1)*(rt_?1.3:1)}
   if(f.td){f.td=0;if(S.v>1.5&&!S.on)step_(S.v);if(CO.e.k>.3)CO.e.v+=rnd(-1,1)*11}if(!S.on&&!S.air&&sw>0){const q=barreDe(f.w.x,f.w.z,.2);if(q)dy=Math.max(dy,(q.b[5]+.05)*(1-Math.max(0,q.l-.05)/.15))}f.ls=sw;f.ld=dy;
   if(CO.e.g&&CO.e.g.k==key){const g_=CO.e.g,w=Math.pow(Math.sin(Math.min(1,g_.t)*Math.PI),.7);dy-=(g_.f?.4:.24)*w;f.gx=g_.s*(g_.f?.17:.09)*w}else f.gx=0;
   if(S.rel){// marches : la patte en l'air anticipe la contremarche, la patte posée épouse le giron
    let g=PAL.solB(f.w.x,f.w.z);if(sw>.03){const q=.3/Math.max(.2,Math.hypot(S.vx||0,S.vz||0));g=Math.max(g,PAL.solB(f.w.x+(S.vx||0)*q,f.w.z+(S.vz||0)*q));if(S.tp)dy+=.06*sw}
    f.g=f.g==null?g:f.g+(g-f.g)*(1-Math.exp(-dt*(sw>.03?19:36)));gd=f.g-S.y}else f.g=null;
   // sur un meuble : hauteur du dessus à cet endroit précis, et tissu qui cède sous la charge, avec un peu de rebond
   {const h=Pc&&Pc.h&&up_?clamp((Pc.h2?Pc.h2(f.w.x,f.w.z):Pc.h(Pc.ax=='z'?f.w.z:f.w.x))-S.y,-.85,.85):0,ch=mou_?(up_?.05:.02)*(sw>.03?0:1)*(1+.5*clamp(S.v/2,0,1)):0,n=Math.max(1,Math.ceil(dt/.009));f.e??=0;f.ev??=0;for(let i=0;i<n;i++){f.ev+=((ch-f.e)*260-f.ev*(ch>f.e?17:24))*dt/n;f.e+=f.ev*dt/n}f.h=(f.h||0)+(h-(f.h||0))*(1-Math.exp(-dt*(sw>.03?16:40)));f.pg=Pc?f.h-f.e:0;if(!Pc)f.e=f.ev=f.h=0;gd+=f.pg}
   const l=cat.worldToLocal(f.w.clone());return[V(l.x+f.gx,y+dy+gd,l.z),sw]};
  // avant
  {let[t0,sw]=foot('f'+k,S.ga<1?lerp(s>0?.75:.25,s>0?.5:0,S.ga||0):lerp(s>0?.5:1,s>0?.52:.64,rn),c['f'+l+'x'],c['f'+l+'y'],c['f'+l+'z']);
   if(c.fold>.5&&s>0&&S.pose=='groom')t0.y+=Math.sin(t*5.5)*.035;
   if(PW[k].w>.005){t0.lerp(PW[k].T,PW[k].w);sw=Math.max(sw,.3*PW[k].w*(1-PW[k].w)*4)}
   {const o_=PW[k];let w=0;if(S.grip&&S.hold){const o=S.hold.b.position,T=cat.worldToLocal(V(o.x,o.y,o.z)).add(V(s*.05,.0,-.02).applyQuaternion(quat.chest));w=Math.min(1,(S.hold.hb??1)*1.2)*(1-.55*(s>0&&S.gx>.2?smoothstep(Math.sin(t*2.3),.5,.9):0));if(!(o_.g>.02))(o_.G??=V()).copy(T);else o_.G.lerp(T,1-Math.exp(-dt*24))}else if(S.ccw>.003&&s==CCH.s&&pos.head){const T=V(...CCH.o).multiplyScalar(globalThis.HS||1).applyQuaternion(quat.head).add(pos.head);w=S.ccw;if(!(o_.g>.02))(o_.G??=V()).copy(T);else o_.G.lerp(T,1-Math.exp(-dt*24))}o_.g=(o_.g||0)+(w-(o_.g||0))*(1-Math.exp(-dt*(w>(o_.g||0)?14:9)));if(o_.g>.005&&o_.G)t0.lerp(o_.G,o_.g)}
   const up=clamp((t0.y-.05)*4,0,1)*c.fold,a=rel('fu'+k,'chest'),of=V(0,.11,-.04).applyAxisAngle(V(1,0,0),sw*.9+g*(sw>0?0:clamp((c['f'+l+'z']-t0.z)*1.25,-.4,.55))).lerp(V(0,-.09,.02),up).lerp(V(0,.074,-.09),c.pf).lerp(V(0,.05,.1),c.rp).lerp(V(0,.12,-.012),c.dr).normalize();if(cou>.01)of.lerp(a.clone().sub(t0).normalize().add(V(0,0,-.35).applyQuaternion(quat.chest)).normalize(),cou*.8).normalize();if(S.ccw>.003&&s==CCH.s&&CCH.of&&pos.head)of.lerp(V(...CCH.of).applyQuaternion(quat.head),PW[k].g||0).normalize();of.multiplyScalar(.117);
   a.add(V(0,g*(1-rn)*(sw>0?-.036*sw:.034),clamp((t0.z-c['f'+l+'z'])*.17,-.065,.065)).applyQuaternion(quat.chest));
   const w=t0.clone().add(of),l1=len('fu'+k,'fl'+k),l2=len('fl'+k,'fp'+k);{const x=w.distanceTo(a)-(l1+l2)*.97;if(PW[k].w>.3&&x>PW[k].ex)PW[k].ex+=(x-PW[k].ex)*(1-Math.exp(-dt*14))}epaule_(a,w,l1,l2,52,.15);const po=pli_(a,w,quat.chest,-1,s*(.25+.35*c.pf+.12*ras),'f'+k,dt);if(c.dr>.001)po.lerp(V(s*.12,1,.55).applyAxisAngle(V(0,1,0),c.cY*D),c.dr);let e=ik(a,w,l1,l2,po);const ey=lerp(e.y,Math.max(e.y,.075),1-cou),e1=c.dr>.001?lerp(ey,Math.max(ey,.52),smoothstep(c.dr,.3,.7)):ey;if(e1!==e.y){e.y=e1;e=replie(a,w,l1,l2,e)}t0.copy(w).sub(of);{const f=FT['f'+k];(f.m??=V()).copy(cat.localToWorld(t0.clone()))}
   seg('fu'+k,'fl'+k,a,e,quat.chest);seg('fl'+k,'fp'+k,e,w,quat['fu'+k]);seg('fp'+k,FP(s),w,t0,quat['fl'+k]);}
  {const[t0,sw]=foot('h'+k,lerp(s>0?0:.5,s>0?0:.13,rn),c['h'+l+'x'],c['h'+l+'y'],c['h'+l+'z']);
   const a=rel('hu'+k,'hips'),of=V(0,.17,lerp(-.11,-.045,S.dr_=(S.dr_||0)+((c.hy>.74&&S.v<2.2?1:0)-(S.dr_||0))*(1-Math.exp(-dt*3)))).normalize().lerp(V(0,.16,-1),plat).normalize().applyAxisAngle(V(1,0,0),sw*.55-g*.1+g*(sw>0?0:clamp((c['h'+l+'z']-t0.z)*.95,-.3,.5))).applyAxisAngle(V(0,1,0),c.hY*D);if(c.lv>.01)of.lerp(a.clone().sub(t0).add(V(0,-.1,.12)).normalize(),c.lv).normalize();if(cou>.01)of.lerp(a.clone().sub(t0).normalize().add(V(0,0,-.6).applyQuaternion(quat.hips)).normalize(),cou*.9).normalize();of.multiplyScalar(len('hm'+k,'hp'+k));
   const w=t0.clone().add(of),l1=len('hu'+k,'hl'+k),l2=len('hl'+k,'hm'+k);epaule_(a,w,l1,l2,40,.07);let e=ik(a,w,l1,l2,pli_(a,w,quat.hips,1,s*(.3+.28*c.kn),'h'+k,dt)),mv_=0;{const wk=smoothstep(c.kn,.2,.6)*(1-smoothstep(c.rl,18,45)),y=lerp(e.y,clamp(e.y,.09,.3),wk),y2=!S.air&&!S.flow?lerp(y,Math.min(y,a.y-.07),g*(1-wk)*(1-cou)*(1-smoothstep(c.hy,.6,.7))):y;if(y2!==e.y){e.y=y2;mv_=1}}{const q=e.clone().sub(pos.hips).applyQuaternion(quat.hips.clone().invert()).add(R.hips),m=lerp(.158,.255,smoothstep(q.y,.48,.68))*smoothstep(q.z,-.66,-.42);if(Math.abs(q.x)<m||q.x*s<0){q.x=s*m;e.copy(q.sub(R.hips).applyQuaternion(quat.hips).add(pos.hips));mv_=1}}if(mv_)e=replie(a,w,l1,l2,e);if(BARQ()){const P_=BARQ();for(let i=0;i<4;i++){const w_=cat.localToWorld(e.clone()),kb=1-smoothstep(Math.abs((P_.bx?w_.x:w_.z)-P_.barre),.24,.52),ex=w_.y-(P_.sousY-.115);if(!(ex>.002&&kb>0))break;e.y-=ex*kb*1.5;e.x+=s*(.04+ex*1.8)*kb;e=replie(a,w,l1,l2,e)}}t0.copy(w).sub(of);{const f=FT['h'+k];(f.m??=V()).copy(cat.localToWorld(t0.clone()))}
   seg('hu'+k,'hl'+k,a,e,quat.hips);seg('hl'+k,'hm'+k,e,w,quat['hu'+k]);seg('hm'+k,'hp'+k,w,t0,quat['hl'+k]);
   chain('hp'+k,t0,qe(68*c.lv+7*c.lv*Math.sin(t*1.7+s)-sw*35-g*(sw>0?0:clamp((c['h'+l+'z']-t0.z-.16)*110,0,26)),c.hY).slerp(quat['hm'+k],cou*.85));}
 }
 // queue : chaque segment prolonge le précédent, sans traverser le sol
 /* La queue traduit l'humeur et sert de balancier :
    contente → dressée, bout en crochet, base qui vibre ; neutre → portée à mi-hauteur ; inquiète ou lasse → basse, bout relevé ;
    à l'affût → basse et droite, seul le bout tressaille ; agacée ou en plein jeu → elle fouette ; effrayée → hérissée ;
    au galop → à l'horizontale, contre le virage ; en saut → elle suit puis contrebalance ; sur un bord étroit → balancier ; au bord d'un meuble → elle pend. */
 const tq=[],tp=[],gyA=[],Q=S.q||(S.q={ph:0}),qs=(k,v,q=5)=>Q[k]=(Q[k]??v)+(v-(Q[k]??v))*(1-Math.exp(-dt*q)),ps=S.pose,en=(...a)=>a.includes(ps);
 const deb=en('walk','stand','alert2','alert'),sal=S.sal||0,dort=c.lid>.9,jeu_=en('dab','playbow','over','bat','wrestle','onback','fight','tirer','fish'),affut=en('stalk','crouch','gauge','load','peek','press'),assis=en('sit','loaf','tuck','groom','lechP','lechE','lechJ','lechA','mache','pet','chin','flat','sprawl'),course=smoothstep(S.v,1.9,3.2),fin=S.on&&perch[S.on].fin?1:0;
 const vy=S.air?clamp((S.y-(Q.py??S.y))/Math.max(dt,1e-3),-14,14):0;Q.py=S.y;const peur=S.startle>0?1:0,agace=dort?0:clamp((.38-E.v)*3,0,1),conf=clamp(.52+(E.v-.52)*1.7+(E.a-.4)*.25+sal*.6,0,1);
 let uT=c.tU,cT=c.tC;if(deb){const h=smoothstep(conf,.12,.78);uT=lerp(-34,c.tU,h);cT=lerp(11,c.tC,h);if(!affut)uT-=8*h;cT+=2.6*h*(1-course);uT=lerp(uT,76,sal);cT=lerp(cT,1.4,sal);uT=lerp(uT,5,course);cT=lerp(cT,2.2,course);if(fin){uT=lerp(uT,14,.8);cT=2}}if(S.air)uT+=clamp(-vy*3,-34,30);if(peur&&!dort){uT=Math.max(uT,62);cT=1}
 const u=qs('u',uT,peur?13:S.air?11:4.5),cu=qs('c',cT,4.5),pf=qs('pf',peur,peur?15:1.1);
 const bal=fin?clamp(CO.e.a*4.6+CO.e.v*1.25,-78,78)*CO.e.k+4*Math.sin(t*1.9):0,yB=qs('y',-bend*1.5-course*S.turn*11+(S.air?-S.turn*6:0),7)+c.hY*.6+c.tY+bal-c.rl*(fin||course>.2?.5:0);
 const fouet=Math.max(jeu_?.75:0,agace*(.1+.9*smoothstep(Math.sin(t*.9)+.5*Math.sin(t*.37+1),.55,1.1))),A=qs('A',dort?.35:lerp(lerp(S.v<.2?2.2:5,2.6,sal),jeu_?17:12,fouet)*(assis?.55:1)*(affut?.25:1),5);Q.ph+=dt*qs('F',dort?.5:lerp(S.v<.2?.9:1.3,jeu_?7.2:5.2,fouet),4);
 const bout=qs('b',affut?1:0,5)*20*smoothstep(Math.sin(t*2.3)+Math.sin(t*3.7),.5,1.3)*Math.sin(t*9.5)+(assis&&!dort?10*smoothstep(Math.sin(t*.41+2),.8,.96)*Math.sin(t*4.1):0)+(dort?9*smoothstep(Math.sin(t*.23),.93,.98)*Math.sin(t*9):0);
 const vib=sal>.55&&S.v<.35?1.4*smoothstep(Math.sin(t*.8),.72,.95)*Math.sin(t*36):0,cro=c.tH*(1-course)*(deb?lerp(.25,1,smoothstep(conf,.4,.8)):1)+(deb?16*smoothstep(conf,.4,.8)+34*sal:0)+7*Math.sin(t*.8);S.hs=(S.hs??1)+((sal>.4||Math.sin(t*.09)>-.2?1:-1)-(S.hs??1))*(1-Math.exp(-dt*1.6));
 let p=rel('t0','hips'),pend_=0;
 for(let i=0;i<TN;i++){const w=i/TN,hk=deb?Math.max(0,w-.5)*2*(1-course)*(1-.85*sal):0;
  // au-delà du bord du meuble plus rien ne la porte : elle pend
  let sol=0;if((S.on||S.flow)&&!S.air){const q=cat.localToWorld(p.clone()),B_=S.on&&perch[S.on].box;if(B_&&(q.x<B_[0]||q.x>B_[1]||q.z<B_[4]||q.z>B_[5])){sol=appui_(q.x,q.z,S.y-.02)-S.y;if(sol<-.3)pend_+=deb?6:24}}else if(S.air)sol=-S.y;else if(S.rel){const q=cat.localToWorld(p.clone());sol=PAL.solB(q.x,q.z)-S.y}gyA.push(sol+.062);
  const uu=u+cu*i+vib*(1-w)-pend_-hk*(9+16*Math.sin(t*.7))+rn*9*Math.sin(ph*2*Math.PI-i*.5)*w+(ps=='sit'||ps=='loaf'?Math.max(0,i-5)*(6+9*Math.sin(t*1.7)):0),yy=yB+c.tW*i+A*(.3+1.1*w)*Math.sin(Q.ph-i*.6)+bout*smoothstep(w,.45,.9)-g*(1-rn)*Math.sin(ph*2*Math.PI-i*.42)*(3+5*w)+(deb?hk*30*Math.sin(t*.43+1.3*Math.sin(t*.17)):0);
  let q=qe(-Math.max(uu+(deb?(1-course)*(.5+.5*Math.sin(t*.23+1))*62*smoothstep(w,.4,1):0),-88),yy);{const a=cro*S.hs*smoothstep(w,.3,.88)*smoothstep(uu,15,60);if(Math.abs(a)>.5)q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),a*D))}const d=V(0,0,-TL).applyQuaternion(q),y0=gyA[i];if(p.y+d.y<y0){d.y=y0-p.y;d.normalize().multiplyScalar(TL);q=new THREE.Quaternion().setFromUnitVectors(V(0,0,-1).applyQuaternion(q),d.clone().normalize()).multiply(q)}
  bone('t'+i).scale.set(1+.8*pf,1+.8*pf,1);tq.push(q);p=p.clone().add(d);tp.push(p)}
 // les muscles suivent cette courbure, le décor a le dernier mot (queue.js)
 {const a=rel('t0','hips'),mw=n=>cat.localToWorld(pos[n].clone()),bag=RAG&&RAG.on?1:0;if(!QU&&window.QUEUE)QU=creeQueue();
  if(QU){for(let i=0;i<TN;i++)(QD[i]??=V()).set(0,0,-1).applyQuaternion(tq[i]).applyQuaternion(cat.quaternion);
   const caresse=doing=='frotter'||S.rubn>0?1:0,ton=qs('ton',bag?.22:dort?.34:peur||S.air?1:lerp(assis?.62:.8,1,Math.max(fouet,course,fin*.8,sal*.6)),bag?20:4),calin=(deb||assis)&&!bag&&!S.air?lerp(.25,1,Math.max(conf*.8,sal,caresse))*(1-course)*(1-.8*fouet)*(dort?.2:1):0;
   QU.tick({dt,base:cat.localToWorld(a.clone()),dirs:QD,ton,calin,corps:[{a:mw('hips'),b:mw('chest'),r:.16},...['L','R'].map(k=>({a:mw('hl'+k),b:mw('hm'+k),r:.06}))]});
   let l0=cat.worldToLocal(QU.P[0].clone());for(let i=0;i<TN;i++){const l=cat.worldToLocal(QU.P[i+1].clone()),dir=l.clone().sub(l0).normalize();chain('t'+i,l0,new THREE.Quaternion().setFromUnitVectors(V(0,0,-1).applyQuaternion(tq[i]),dir).multiply(tq[i]));l0=l}}}
 GES.fin(c,t,dt);for(let i=0;i<12;i++)PEAU.mi[i]=GES.mi2[i];PEAU.dg.set(GES.dg);
 // paupières
 S.nb-=dt;if(S.nb<0){S.blink=1;S.nb=rnd(2.5,7)*(1.3-E.a*.6)}S.blink=Math.max(0,S.blink-dt*6);
 const wide=['playbow','over','dab','wrestle','onback','fish','alert2','stalk','crouch','fight','peek'].includes(S.pose)||S.startle>0?0:.1;S.wl=(S.wl??.3)+(wide-(S.wl??.3))*Math.min(1,dt*4);const cl=clamp(Math.max(c.lid,S.wl,Math.sin(S.blink*Math.PI)),0,1);
 {const ef=GES.eff;for(const e of eyes){const c1=clamp(Math.max(cl,GES.oe[e.s>0?0:1]),0,1),j=GES.joie*Math.sin(Math.min(1,c1*1.15)*Math.PI),cu=clamp(c1-.2*j+ef*(1-c1),0,1),cb=clamp(c1+.62*j+ef*(1-c1),0,1.12);e.u.rotation.set(-lerp(33,-13,cu)*D,0,-e.s*20*j*D);e.l.rotation.set(lerp(33,9,cb)*D,0,-e.s*5*j*D);e.e.rotation.set(-lu*.12*D,clamp(ly*.2,-9,9)*D,-e.s*13*D)}}
}

/* ---------- 6. La pièce, d'après la photo (4 unités = 1 m) ---------- */
{const C=THREE.ShaderChunk,sw=(k,a,b)=>{if(!C[k].includes(a))console.warn('chunk',k,a);C[k]=C[k].split(a).join(b)};
C.common+=`
vec2 rOf=vec2(0.);float rAo=1.;
#ifdef FIN
uniform sampler2D finT;float fd_=0.,fk_=0.,fw_=1.;
#endif
#ifdef MICRO
#ifndef BRUIT
#define BRUIT
uniform highp sampler3D bruT;
#endif
float mn_(vec3 x){vec3 i=floor(x),f=fract(x);return textureLod(bruT,(i+f*f*(3.-2.*f)+.5)/64.,0.).r;}
vec3 mw_;float mf_,mg_;
#endif`;
C.bumpmap_pars_fragment=C.bumpmap_pars_fragment.split('vBumpMapUv').join('(vBumpMapUv+rOf)').replace('dFdx( (vBumpMapUv+rOf) )','dFdx( vBumpMapUv )').replace('dFdy( (vBumpMapUv+rOf) )','dFdy( vBumpMapUv )');
C.map_fragment=`
#if defined(RELIEF)&&defined(USE_BUMPMAP)&&PAS>0
{float di=length(vViewPosition),fa=1.-smoothstep(6.,17.,di);vec3 N=normalize(vNormal),E=vViewPosition/di;float nv=dot(E,N);if(nv<0.){N=-N;nv=-nv;}
if(fa>.01){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vBumpMapUv),s1=dFdy(vBumpMapUv);vec3 a=cross(q1,N),b=cross(N,q0);float dt=dot(q0,a);dt=abs(dt)<1e-12?1e-12:dt;vec3 gU=(a*s0.x+b*s1.x)/dt,gV=(a*s0.y+b*s1.y)/dt;
vec3 w=-(E-N*nv)/max(nv,.3)*RELIEF*fa;vec2 st=vec2(dot(w,gU),dot(w,gV));float n=mix(float(PAS),float(PAS)*.5,nv),z=0.,h=0.,h0=0.,k=1./n;vec2 o=vec2(0.);
#define RH(p) (1.-textureGrad(bumpMap,vBumpMapUv+(p),s0,s1).x)
h=RH(o);for(int i=0;i<PAS;i++){if(z>=h||z>=1.)break;h0=h-z;z+=k;o=st*z;h=RH(o);}
float d1=z-h,t=d1/max(d1+h0,1e-4);if(z>0.)o=st*(z-k*t);h=RH(o);rOf=o;rAo=1.-fa*.42*smoothstep(.25,.95,h);}}
#endif
`+C.map_fragment.split('vMapUv').join('(vMapUv+rOf)')+`
diffuseColor.rgb*=rAo;
#ifdef FIN
// ce que la photo n'a pas assez de pixels pour montrer : fibres du bois, fils du tissu, grain de la pierre. N'apparaît que de près.
#ifdef FINUV
{vec2 u_=vMapUv FINX*FINUV,x_=dFdx(u_),y_=dFdy(u_);fw_=max(length(x_),length(y_))*512.;fk_=1.-smoothstep(1.,3.6,fw_);if(fk_>.01)fd_=dot(textureGrad(finT,u_+rOf FINX*FINUV,x_,y_)-.5,FIN);}
#else
{vec3 p_=(transpose(mat3(viewMatrix))*(-vViewPosition)+cameraPosition)*FINS,x_=dFdx(p_),y_=dFdy(p_);fw_=max(length(x_),length(y_))*512.;fk_=1.-smoothstep(1.,3.6,fw_);
if(fk_>.01){vec3 b_=abs(cross(x_,y_));b_=pow(b_/max(1e-20,max(b_.x,max(b_.y,b_.z))),vec3(6.));b_/=b_.x+b_.y+b_.z;fd_=dot(textureGrad(finT,p_.zy,x_.zy,y_.zy)*b_.x+textureGrad(finT,p_.xz,x_.xz,y_.xz)*b_.y+textureGrad(finT,p_.xy,x_.xy,y_.xy)*b_.z-.5,FIN);}}
#endif
fd_*=fk_*2.;diffuseColor.rgb*=max(.25,1.+fd_*FINA);
#endif
#ifdef MICRO
mw_=transpose(mat3(viewMatrix))*(-vViewPosition)+cameraPosition;mf_=1.-smoothstep(3.,13.,length(vViewPosition));mg_=mn_(mw_*1.35)*.6+mn_(mw_*4.3+7.)*.4;diffuseColor.rgb*=1.+(mg_-.5)*.085;
#endif
`;
sw('roughnessmap_fragment','float roughnessFactor = roughness;',`float roughnessFactor = roughness;
#ifdef MICRO
roughnessFactor=clamp(roughnessFactor*(.8+.44*mg_)+(mn_(mw_*vec3(31.,29.,33.))-.5)*.07*mf_,.04,1.);
#endif
roughnessFactor=min(1.,roughnessFactor+(1.-rAo)*.5);`);
// peau de peinture, pores, micro-rayures : une bosse minuscule qui accroche la lumière de près
C.normal_fragment_maps+=`
#ifdef MICRO
if(mf_>.02){const vec2 e=vec2(.012,0.);vec3 q=mw_*13.;float n0=mn_(q)+.5*mn_(q*3.1);vec3 g=vec3(mn_(q+e.xyy*13.)+.5*mn_((q+e.xyy*13.)*3.1),mn_(q+e.yxy*13.)+.5*mn_((q+e.yxy*13.)*3.1),mn_(q+e.yyx*13.)+.5*mn_((q+e.yyx*13.)*3.1))-n0;normal=normalize(normal-mat3(viewMatrix)*g*.055*mf_);}
#endif`;
C.normal_fragment_maps+=`
#if defined( FIN ) && defined( USE_BUMPMAP )
if(fk_>.01)normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(fd_),dFdy(fd_))*FINB/max(fw_,.12),faceDirection);
#endif`;
sw('roughnessmap_fragment','roughnessFactor=min(1.,','\n#ifdef FIN\nroughnessFactor*=1.-fd_*.22;\n#endif\nroughnessFactor=min(1.,');
// reflets : là où le relief est plus fin qu'un pixel, on adoucit au lieu de scintiller
sw('lights_physical_fragment','vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );','vec3 dxy = max(max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) ),.6*max(abs(dFdx(normal)),abs(dFdy(normal))));');}
let PAS_=12;const RELM=[],creuse=(m,h)=>{m.defines={...m.defines,RELIEF:h.toFixed(4),PAS:PAS_};RELM.push(m);return m};
// hasard tiré d'avance (64×64×64 valeurs, les mêmes que h13) : les nuanceurs le lisent au lieu de le recalculer, ils se fabriquent et s'exécutent plus vite
{const N=64,d=new Uint8Array(N**3),f=Math.fround,fr=x=>f(x-Math.floor(x)),k=f(.1031);for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=v=>v>31?v-64:v,a=fr(f(s(x)*k)),b=fr(f(s(y)*k)),c=fr(f(s(z)*k)),t=f(f(f(a*f(c+31.32))+f(b*f(b+31.32)))+f(c*f(a+31.32)));d[x+N*(y+N*z)]=Math.min(255,fr(f(f(f(a+t)+f(b+t))*f(c+t)))*256)}
 const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RedFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;t.clone=()=>t;for(const m of['standard','physical'])THREE.ShaderLib[m].uniforms.bruT={value:t}}
const scene=new THREE.Scene(),ren=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
document.body.prepend(ren.domElement);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.toneMapping=THREE.NoToneMapping;
/* ---------- Ombres : nettes au contact, de plus en plus douces en s'éloignant de ce qui les porte (sur ordinateur ; le téléphone garde les ombres simples) ----------
   On cherche d'abord ce qui cache la lumière, on en déduit la largeur de la pénombre, puis on moyenne sur cette largeur. */
const soi_=o=>{o.clone=()=>o;return o},DOUX=!matchMedia('(pointer:coarse)').matches,OM={P:soi_(new THREE.Vector4(10,0,.026,14)),L:soi_(new THREE.Vector4(.95,32,.7,3.34)),F:soi_(new THREE.Vector4(0,0,0,0)),B:soi_(new THREE.Vector4(0,0,0,0))};
{const C=THREE.ShaderChunk,i=C.shadowmap_pars_fragment.indexOf('float getShadow('),j=C.shadowmap_pars_fragment.indexOf('vec2 cubeToUV(');if(i<0||j<i)console.warn('ombres douces : texte introuvable');
 for(const k of['standard','physical','lambert','phong','toon'])Object.assign(THREE.ShaderLib[k].uniforms,{omP:{value:OM.P},omL:{value:OM.L},omS:{value:OM.F},omB:{value:OM.B}});
 if(DOUX&&i>0&&j>i)C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.slice(0,i)+`
uniform vec4 omP,omL,omS,omB;float omF=1.;
// points bien répartis quel que soit leur nombre : si les cinq premiers sont tous d'accord, inutile d'en regarder plus
vec2 vogel(float i,float a){float r=sqrt(fract(.5+i*.7548777)),t=fract(i*.5698403)*6.2831853+a;return vec2(cos(t),sin(t))*r;}
float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord){
 vec3 c=shadowCoord.xyz/shadowCoord.w,dx=dFdx(c),dy=dFdy(c);bool sp=abs(shadowCoord.w-1.)>1e-4;
 if(c.x<=0.||c.x>=1.||c.y<=0.||c.y>=1.||c.z>1.)return 1.;
 // pente de la surface vue de la lampe : sans elle, une ombre large se poserait sur l'objet lui-même
 float dt=dx.x*dy.y-dx.y*dy.x;vec2 gz=abs(dt)>1e-14?clamp(vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/dt,-4.,4.):vec2(0.);
 float n1=omP.x,n2=omP.w,a=fract(52.9829189*fract(dot(gl_FragCoord.xy+omP.y*5.588238,vec2(.06711056,.00583715))))*6.2831853,mi=1.4/shadowMapSize.x,rs=sp?clamp(omL.z*.0125,.004,.03):clamp(omP.z*.25,.003,.012),z0=c.z+shadowBias,zb=0.,nb=0.;
#if defined( VERRE )
 n1=min(n1,5.);n2=min(n2,5.);
#elif defined( POIL )
 n1=min(n1,6.);n2=min(n2,8.);
#endif
 float nn=0.;for(int i=0;i<16;i++){if(float(i)>=n1||i==5&&(nb<.5||nb>4.5))break;nn+=1.;vec2 o=vogel(float(i),a)*rs;float z=unpackRGBAToDepth(textureLod(shadowMap,c.xy+o,0.));if(z<z0+dot(gz,o)-length(o)*.12){zb+=z;nb+=1.;}}
 if(nb<.5)return 1.;if(nb>nn-.5){if(sp)omF=0.;return 1.-shadowIntensity;}zb/=nb;float w;
 if(sp){float d=shadowCoord.w,db=omL.x*omL.y/(omL.y-zb*(omL.y-omL.x));w=omL.z*max(0.,d-db)/db/(2.*d*omL.w);}else w=max(0.,z0-zb)*omP.z;
 w=clamp(w,mi,rs*1.15);float s=0.;nn=0.;
 for(int i=0;i<32;i++){if(float(i)>=n2||i==5&&(s<.5||s>4.5))break;nn+=1.;vec2 o=vogel(float(i),a+1.7)*w;s+=step(z0+dot(gz,o)-length(o)*.12,unpackRGBAToDepth(textureLod(shadowMap,c.xy+o,0.)));}
 s/=nn;if(sp)omF=s;return mix(1.,s,shadowIntensity);}
`+C.shadowmap_pars_fragment.slice(j)}
/* ---------- Reflets : la pièce est photographiée depuis un point ; on recale cette image sur les murs pour que lampes et fenêtres se reflètent à leur vraie place ----------
   Verre : ce qu'il reflète s'ajoute en entier, seule sa teinte est transparente (three.js affaiblit aussi les reflets). */
const RFL={a:soi_(new THREE.Vector3()),b:soi_(new THREE.Vector3()),c:soi_(new THREE.Vector4())},verre=(m,o)=>{m.defines={...m.defines,VERRE:''};m.premultipliedAlpha=true;m.transparent=true;m.depthWrite=false;if(o!=null)m.opacity=o;m.needsUpdate=true;return m};
{const C=THREE.ShaderChunk,k='reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',e='envmap_physical_pars_fragment';
 for(const m of['standard','physical'])Object.assign(THREE.ShaderLib[m].uniforms,{rfA:{value:RFL.a},rfB:{value:RFL.b},rfC:{value:RFL.c}});
 if(C[e].includes(k))C[e]=`uniform vec3 rfA,rfB;uniform vec4 rfC;
vec3 boite_(vec3 d){if(rfC.w<.5)return d;vec3 w=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;if(any(lessThan(w,rfA-.4))||any(greaterThan(w,rfB+.4)))return d;
d+=vec3(1e-5);vec3 m=max((rfA-w)/d,(rfB-w)/d);return w+d*max(0.,min(m.x,min(m.y,m.z)))-rfC.xyz;}
`+C[e].replace(k,k+'\nreflectVec=boite_(reflectVec);');else console.warn('reflets : texte introuvable');
 C.opaque_fragment+=`
#if defined( VERRE ) && defined( STANDARD )
{vec3 sp_=totalSpecular;
#ifdef USE_CLEARCOAT
sp_=sp_*(1.-material.clearcoat*Fcc)+(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat;
#endif
float f_=.04+.96*pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),5.);gl_FragColor=vec4((outgoingLight-sp_)*diffuseColor.a+sp_,1.-(1.-diffuseColor.a)*(1.-f_));}
#endif
`;C.premultiplied_alpha_fragment=C.premultiplied_alpha_fragment.replace('#ifdef PREMULTIPLIED_ALPHA','#if defined( PREMULTIPLIED_ALPHA ) && !defined( VERRE )')}
/* ---------- Lumière indirecte de l'appartement : calculée à l'avance par lancer de rayons (une grille de points, six directions, une couche par source).
   Chaque heure de la journée mélange les couches : ciel, soleil, lampes, télé. Remplace l'ambiance uniforme de chaque pièce. ---------- */
const VOL=await(async()=>{const A=window.APPART;if(!A)return null;window.APPART=null;const[nx,ny,nz]=A.n,N=nx*ny*nz*6,NS=A.k.length,soi=o=>{o.clone=()=>o;return o};
 const T_=Array.from({length:NS},()=>new Uint8Array(N));for(let b=0;b<A.im.length;b++){const i=new Image();i.src=A.im[b];await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data;for(let r=0;r<c.height;r++){const q=T_[b*5+(r/(6*nz)|0)],l=r%(6*nz),ax=l/nz|0,iz=l%nz;for(let u=0;u<c.width;u++)q[u%nx+nx*(ax*ny+(u/nx|0)+6*ny*iz)]=d[(r*c.width+u)*4]}}
 const B=window.PALIER_LUM,ND=nz+(B?52:0),D3=new Uint16Array(nx*ny*6*ND*4),t=soi(new THREE.Data3DTexture(D3,nx,ny*6,ND));t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
 const P=soi(new THREE.Vector4(0,1/A.pas,.12,.1)),O=soi(new THREE.Vector4(...A.o,.3)),C=soi(new THREE.Vector4(0,0,0,0)),NV=soi(new THREE.Vector3(nx,ny,nz)),LUT=Float32Array.from({length:256},(_,i)=>(i/255)**4),F=new Float32Array(N*3),H=THREE.DataUtils.toHalfFloat,PC=soi(new THREE.Vector3()),PM=soi(new THREE.Vector4(0,0,0,.3)); if(B){window.PALIER_LUM=null;const[bx,by,bz]=B.n,i=new Image();i.src=B.im;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data,T2=B.e.map((e,s)=>Uint16Array.from(LUT,v=>H(s?v*e:v*e/(1+v*e/.07)))); /* palier : x en profondeur, y en largeur, z en hauteur ; rouge = jour des fenêtres, alpha = minuterie */ for(let s=0;s<2;s++)for(let a=0;a<6;a++)for(let iz=0;iz<bz;iz++)for(let iy=0;iy<by;iy++)for(let ix=0;ix<bx;ix++)D3[4*(iy+nx*((a%3)*44+iz+6*ny*(nz+(a/3|0)*26+ix)))+3*s]=T2[s][d[4*(((s*6+a)*bz+iz)*bx*by+iy*bx+ix)]]}
 for(const k of['standard','physical'])Object.assign(THREE.ShaderLib[k].uniforms,{volT:{value:t},volP:{value:P},volO:{value:O},volC:{value:C},volN:{value:NV},palC:{value:PC},palM:{value:PM}});
 THREE.ShaderChunk.lights_physical_pars_fragment+=`
uniform highp sampler3D volT;uniform vec4 volP,volO,volC,palM;uniform vec3 volN,palC;
vec3 volA(vec3 c,float a){vec4 t=texture(volT,vec3((c.x+.5)/volN.x,(c.y+a*volN.y+.5)/(volN.y*6.),(c.z+.5)/${ND}.));return t.rgb+t.a*volC.rgb;}
${B?`vec2 palA(vec3 c,float a){float k=a>2.5?1.:0.;return texture(volT,vec3((c.y+.5)/${nx}.,((a-3.*k)*44.+c.z+.5)/${ny*6}.,(${nz}.+k*26.+c.x+.5)/${ND}.)).ra;}
vec3 palier_(vec3 w,vec3 n){vec3 c=clamp((w+n*.3-vec3(${B.o.map(v=>v.toFixed(2))}))*${(1/B.pas).toFixed(1)},vec3(0.),vec3(${B.n.map(v=>v-1+'.')})),q=n*n;vec2 v=q.x*palA(c,n.x>0.?0.:1.)+q.y*palA(c,n.y>0.?2.:3.)+q.z*palA(c,n.z>0.?4.:5.);return v.x*palC+v.y*palM.rgb;}`:''}
// lumière reçue en ce point par une surface tournée vers n ; ce qui vient d'en bas a pris la teinte du parquet, ce qui vient des côtés celle des murs
vec3 volume_(vec3 w,vec3 n){vec3 c=clamp((w+n*volO.w-volO.xyz)*volP.y,vec3(0.),volN-1.),q=n*n;return q.x*volA(c,n.x>0.?0.:1.)*vec3(1.03,1.,.95)+q.y*(n.y>0.?volA(c,2.):volA(c,3.)*vec3(1.16,.98,.79))+q.z*volA(c,n.z>0.?4.:5.)*vec3(1.03,1.,.95);}
`;
 THREE.ShaderChunk.lights_fragment_maps+=`
#if defined( RE_IndirectDiffuse ) && defined( STANDARD )
if(volP.x>.001){vec3 vw_=cameraPosition+(vec4(geometryPosition,0.)*viewMatrix).xyz,vn_=inverseTransformDirection(geometryNormal,viewMatrix);
bool va_=vw_.x>-26.2&&vw_.x<6.2&&vw_.z>-23.98&&vw_.z<9.28&&vw_.y<11.2,vb_=${B?'!va_&&vw_.x<-18.2&&vw_.x>-31.2&&vw_.z>3.4&&vw_.z<23.6':'false'};
if(va_||vb_){vec3 vv_;if(va_)vv_=volume_(vw_,vn_);${B?'else vv_=palier_(vw_,vn_);':''}
${DOUX?`#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
// ce que les meubles, Boba et les humains cachent de la fenêtre : une ombre large et douce, seulement dans la pièce éclairée
if(va_&&omS.w>.001&&omF<1.&&vw_.x>omB.x&&vw_.x<omB.y&&vw_.z>omB.z&&vw_.z<omB.w){vec3 L_=omS.xyz-vw_;float dL=length(L_);vv_*=1.-omS.w*(1.-omF)*(.3+.7*smoothstep(-.15,.55,dot(vn_,L_/dL)))*smoothstep(22.,7.,dL)*smoothstep(.28,.52,abs(L_.z)/dL);}
#endif`:''}
irradiance*=mix(1.,volP.z,volP.x);iblIrradiance=mix(iblIrradiance,PI*vv_+iblIrradiance*volP.z,volP.x);
#ifdef RE_IndirectSpecular
float vl_=dot(vv_,vec3(.2126,.7152,.0722));radiance*=mix(1.,clamp(pow(vl_/(va_?volP.w:palM.w),.6),.3,1.7),.75*volP.x);
#endif
}}
#endif
`;
 const src=k=>A.k.indexOf(k);
 // le mélange se fait par tranches : prepare() le lance, avance(ms) y travaille un moment et répond vrai quand il est prêt, pose() l'envoie à la carte ; melange() fait tout d'un coup
 let M=null;const prepare=(l,tv,nom='')=>{F.fill(0);M={nom,L:l.map(([k,...c])=>[src(k),...c]).filter(s=>s[0]>=0),tv:src(tv),i:0,q:0,fin:0}},
  avance=ms=>{const t0=performance.now();while(M&&!M.fin){const s=M.L[M.i],q1=Math.min(N,M.q+8192);if(s){const[i,a,b,c]=s,d=T_[i],e=A.e[i];for(let q=M.q;q<q1;q++){const v=d[q];if(v){const w=LUT[v]*e,z=q*3;F[z]+=w*a;F[z+1]+=w*b;F[z+2]+=w*c}}}
    else{const d=T_[M.tv],e=A.e[M.tv];for(let q=M.q;q<q1;q++){const z=q*3,y=q*4;D3[y]=H(F[z]);D3[y+1]=H(F[z+1]);D3[y+2]=H(F[z+2]);D3[y+3]=H(LUT[d[q]]*e)}}
    if((M.q=q1)==N){M.q=0;if(++M.i>M.L.length)M.fin=1}if(performance.now()-t0>ms)break}return!!M?.fin},pose=()=>{M=null;t.needsUpdate=true};
 return{P,C,PC,PM,pal:!!B,t,src,prepare,avance,pose,pret:n=>!!M?.fin&&M.nom==n,melange(l,tv){prepare(l,tv);avance(1e9);pose()}}})();
// ENV : la seule image de reflets de la scène. On en change le contenu, jamais l'objet : sinon chaque matière refait tous ses réglages à l'image suivante. env0 : un studio neutre.
const[ENV,env0]=(()=>{const pm=new THREE.PMREMGenerator(ren),s=new RoomEnvironment();return[0,1].map(()=>pm.fromScene(s,.04,.1,100,{size:DOUX?256:128}))})();scene.environment=ENV.texture;
scene.add(cat);
function tex(w,h,draw,rx=1,ry=1,color=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(color)t.colorSpace=THREE.SRGBColorSpace;return t}
/* petits objets affinés : usure et défauts écrits par FCC, peints par affinage.js */
const AFF=window.AFFINAGE?window.AFFINAGE():null,affM=(nom,fond,o,mmL,mmH)=>AFF&&AFF.D[nom]?new THREE.MeshStandardMaterial({color:'#fff',roughness:.85,...o,map:tex(512,512,AFF.peint(nom,fond,mmL,mmH))}):new THREE.MeshStandardMaterial({color:fond,roughness:.85,...o});
let OFF=0;const add=(g,m,x=0,y=0,z=0,par=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z+(par===scene?OFF:0));o.castShadow=o.receiveShadow=true;par.add(o);return o};
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
const box=(w,h,d,r,x,y,z,m,par=scene)=>add(new RoundedBoxGeometry(w,h,d,r>.06?8:r>.03?6:r>.012?4:2,r),m,x,y,z,par);
const tube=(pts,r,m,par=scene,seg=80,t=.5)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',t),Math.round(seg*2),r,r<.025?9:r<.06?14:20),m,0,0,0,par);
// monde physique
const W=new CANNON.World({gravity:new CANNON.Vec3(0,-39,0)});W.allowSleep=true;W.defaultContactMaterial.friction=.35;W.defaultContactMaterial.restitution=.35;
const solids=[];
const solid=(x0,x1,y0,y1,z0,z1,nav=true)=>{z0+=OFF;z1+=OFF;const b=new CANNON.Body({mass:0,shape:new CANNON.Box(new CANNON.Vec3((x1-x0)/2,(y1-y0)/2,(z1-z0)/2)),position:new CANNON.Vec3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)});W.addBody(b);const s={x0,x1,y0,y1,z0,z1,nav,b};solids.push(s);return s};
// pied de meuble : on passe à côté, pas à travers
const post=(x,z,q,h)=>{const o=solid(x-q,x+q,0,h,z-q,z+q);o.fin=1;return o},
// dessous d'un meuble : q = [x0,x1,z0,z1,hauteur libre] ou, tourné, [x0,x1,z0,z1 autour du centre, hauteur, cx, cz, angle]
sousPLA=(q,x,z)=>{if(q.length>5){const X=x-q[5],Z=z-q[6],c=Math.cos(q[7]),n=Math.sin(q[7]);x=X*c-Z*n;z=X*n+Z*c}return x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]},
// barres au ras du sol (patins d'un fauteuil) : le corps passe au-dessus, les pattes les enjambent et se posent à côté
BARRES=[],barreDe=(x,z,m)=>{let o=null,d=m;for(const b of BARRES){const ux=b[2]-b[0],uz=b[3]-b[1],u=Math.max(0,Math.min(1,((x-b[0])*ux+(z-b[1])*uz)/(ux*ux+uz*uz))),X=x-b[0]-ux*u,Z=z-b[1]-uz*u,l=Math.hypot(X,Z)-b[4];if(l<d){d=l;o={X,Z,l,b,ux,uz}}}return o},
PLA=[]; // PLA : dessous de meubles, avec leur hauteur libre
const WALLZ=-7,WALLX=6,XL=-8.6,ZW=9.1,ZI=-7.4,ZB=-23.8,BR=5.2,DX0=-8.2,DX1=-4.6,DH=8.6,H=11;
{const f=new CANNON.Body({mass:0,shape:new CANNON.Plane()});f.quaternion.setFromEuler(-Math.PI/2,0,0);W.addBody(f)}
const walls=[solid(DX1,WALLX+1,0,H,ZI,WALLZ),solid(XL-.4,DX0,0,H,ZI,WALLZ),solid(DX0,DX1,DH,H,ZI,WALLZ,false),solid(WALLX,WALLX+1,0,H,ZI,ZW+1),solid(XL-.4,-2.5,0,H,ZW,10.85),solid(2.3,WALLX+1,0,H,ZW,10.85),solid(-2.5,2.3,0,1.06,ZW,10.85),solid(-2.5,2.3,8.9,H,ZW,10.85,false),solid(XL-.4,XL,0,H,ZB-1,4.3),solid(XL-.4,XL,0,H,7.75,ZW+1),solid(XL-.4,XL,8.6,H,4.3,7.75,false),solid(BR,BR+1,0,H,ZB-1,ZI),solid(XL-1,-5.9,0,H,-25.6,ZB),solid(-1.4,BR+1,0,H,-25.6,ZB),solid(-5.9,-1.4,0,1.06,-25.6,ZB),solid(-5.9,-1.4,9.2,H,-25.6,ZB,false)];solid(-17.4,-15.3,-30,40,9,10.85,false);solid(-11.2,-9,-30,40,9,10.85,false);solid(-15.3,-11.2,-30,1.76,9,10.85,false);solid(-15.3,-11.2,8.5,40,9,10.85,false);solid(-15.4,11.6,-.4,1.08,10.85,12.2,false);

// parquet ancien en chêne : lames, veines, nœuds, joints sombres
function planks(kind){return tex(2048,2048,(c,w,h)=>{seed=11;const n=20,pw=w/n;for(let i=0;i<n;i++){let y=-sr()*700;while(y<h){const L=420+sr()*620,l=34+sr()*13,hu=25+sr()*6,sa=42+sr()*11;
 if(kind){c.fillStyle=kind==1?`hsl(0 0% ${54+sr()*12}%)`:`hsl(0 0% ${42+sr()*22}%)`;c.fillRect(i*pw,y,pw,L)}else{const g=c.createLinearGradient(i*pw,0,i*pw+pw,0);g.addColorStop(0,`hsl(${hu} ${sa}% ${l-4}%)`);g.addColorStop(.5,`hsl(${hu} ${sa}% ${l+2}%)`);g.addColorStop(1,`hsl(${hu-2} ${sa}% ${l-5}%)`);c.fillStyle=g;c.fillRect(i*pw,y,pw,L)}
 c.save();c.beginPath();c.rect(i*pw,y,pw,L);c.clip();const kx=i*pw+pw*(.2+sr()*.6),ky=y+L*sr(),kn=sr()>.5;
 for(let g=0;g<54;g++){const x=i*pw+g/54*pw+sr()*3,a=sr()*7-3.5;c.strokeStyle=kind?`rgba(0,0,0,${kind==1?.02+sr()*.04:.04+sr()*.08})`:`hsla(${hu-6} 55% ${l-17}% / ${.07+sr()*.22})`;c.lineWidth=.6+sr()*1.8;c.beginPath();c.moveTo(x,y);for(let q=0;q<=L;q+=30){const d=(y+q-ky)/46,push=kn?(x-kx>0?1:-1)*13*Math.exp(-d*d-Math.abs(x-kx)/30):0;c.lineTo(x+a*Math.sin(q/L*3)+push,y+q)}c.stroke()}
 if(kn&&!kind){c.fillStyle=`hsla(20 50% 15% / .75)`;c.beginPath();c.ellipse(kx,ky,6+sr()*4,11+sr()*6,0,0,7);c.fill()}
 c.restore();c.fillStyle=kind==1?'#000':kind?'#ddd':'#1a0d06';c.fillRect(i*pw,y+L-2,pw,2.2);y+=L}c.fillRect(i*pw-1.2,0,2.4,h)}},3.4,3.4,!kind)}
/* Grain fin : une seule petite image répétée, une matière par canal (bois, tissu, pierre, rayures). Sur ordinateur seulement. */
const finT=(()=>{if(!DOUX)return null;const N=512,d=new Uint8Array(N*N*4),f=[0,1,2,3].map(()=>new Float32Array(N*N).fill(.5));let q=77;const R=()=>(q=(q*1664525+1013904223)>>>0)/4294967296,W=v=>(v%N+N)%N;
 const br=(gx,gy)=>{const g=Float32Array.from({length:gx*gy},R);return(x,y)=>{const X=x/N*gx,Y=y/N*gy,i=X|0,j=Y|0,a=X-i,b=Y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),c=(k,l)=>g[(k%gx)+(l%gy)*gx];return(c(i,j)*(1-u)+c(i+1,j)*u)*(1-v)+(c(i,j+1)*(1-u)+c(i+1,j+1)*u)*v}};
 const b1=br(150,9),b2=br(60,5),b3=br(256,30),t1=br(256,40),t2=br(40,256),p1=br(256,256),p2=br(90,90),p3=br(26,26);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;f[0][i]=.5+(b1(x,y)-.5)*.42+(b2(x,y)-.5)*.3+(b3(x,y)-.5)*.2;
  const fx=x/32%1,fy=y/32%1,o=(x>>5)+(y>>5)&1,h=o?Math.sin(Math.PI*fx)*(.5+.5*Math.sin(Math.PI*fy)):Math.sin(Math.PI*fy)*(.5+.5*Math.sin(Math.PI*fx));f[1][i]=.14+h*.62+((o?t1(x+y*.22,y):t2(x,y+x*.22))-.5)*.34;
  f[2][i]=.5+(p1(x,y)-.5)*.34+(p2(x,y)-.5)*.34+(p3(x,y)-.5)*.22}
 // pores du bois, fibres qui dépassent du tissu, micro-rayures
 const tr=(k,x,y,a,l,w,v)=>{const c=Math.cos(a),s=Math.sin(a);for(let t=0;t<l;t+=.7){const e=Math.sin(Math.PI*t/l),X=x+c*t,Y=y+s*t;for(let g=-1;g<=1;g++){const z=W(Math.round(Y+g*c*w))*N+W(Math.round(X-g*s*w));f[k][z]+=v*e*(g?.3:.7)}}};
 for(let i=0;i<1500;i++)tr(0,R()*N,R()*N,Math.PI/2+(R()-.5)*.05,12+R()*60,.8,-.3-R()*.25);for(let i=0;i<900;i++)tr(1,R()*N,R()*N,R()*6.3,10+R()*34,.7,(R()-.35)*.32);for(let i=0;i<420;i++)tr(3,R()*N,R()*N,R()*6.3,40+R()*220,.6,(R()-.5)*.5);
 for(let i=0;i<N*N;i++)for(let k=0;k<4;k++)d[i*4+k]=clamp(f[k][i],0,1)*255;const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return soi_(t)})();
for(const k of['standard','physical'])THREE.ShaderLib[k].uniforms.finT={value:finT};
// canal, force sur la couleur, force sur le relief, puis soit l'échelle sur l'image (u,v), soit l'échelle dans l'espace
const fin=(m,c,a,b,o)=>{if(!finT)return m;m.defines={...m.defines,FIN:'vec4('+[0,1,2,3].map(i=>i==c?'1.':'0.')+')',FINA:a.toFixed(3),FINB:b.toFixed(3),FINX:''};if(o.uv)Object.assign(m.defines,{FINUV:'vec2('+o.uv.map(v=>v.toFixed(3))+')',FINX:o.sw?'.yx':''});else m.defines.FINS=o.s.toFixed(3);return m};
const flM=(c)=>creuse(fin(new THREE.MeshStandardMaterial({color:c,map:plM,bumpMap:plB,bumpScale:1.5,roughness:.46,envMapIntensity:.8}),0,.34,.5,{uv:[19,6]}),.022);
const plM=photo('floor',34/9.6,34/9.6,true,false),plB=photo('floorh',34/9.6,34/9.6,false,false);
const flo=(x0,x1,z0,z1,c)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/34,(-p.getY(i)+(z0+z1)/2)/34);const m=add(g,flM(c),(x0+x1)/2,0,(z0+z1)/2);m.rotation.x=-Math.PI/2;m.castShadow=false;return m};
flo(XL-.05,WALLX,WALLZ-.05,ZW,'#ffffff');flo(XL,BR,ZB,ZI+.05,'#b2a29c');
// murs en toile de verre blanche
const paper=(rx,ry)=>tex(512,512,(c,w,h)=>{seed=3;c.fillStyle='#808080';c.fillRect(0,0,w,h);for(let y=-8;y<=h;y+=8)for(let x=-16;x<=w;x+=16){const o=(((y+h)/8)%2)*8,v=100+75*Math.abs(Math.sin(((x+w)%w)*12.9898+((y+h)%h)*78.233)*43758.5453%1)|0;c.save();c.translate(x+o+8,y+4);c.rotate(-.32);c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(-7,-2.4,13,5);c.restore()}},rx,ry,false);
const wallM=(rx,ry)=>creuse(std('#e4dfd6',{bumpMap:photo('wall',1,2.1,false),bumpScale:.9,roughness:.92,envMapIntensity:.5}),.011),white=std('#ece8df',{roughness:.5,envMapIntensity:.6});
// murs percés de portes et fenêtres
const wM=wallM(1,1),wM2=wallM(1,1);wM2.color.set('#e4dccb');const flat=(g,s=.62)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*s,p.getY(i)*s);return g};
const wq=(ax,at,dir,a0,a1,y0,y1,m)=>{const o=add(flat(new THREE.PlaneGeometry(a1-a0,y1-y0)),m,ax=='z'?(a0+a1)/2:at,(y0+y1)/2,ax=='z'?at:(a0+a1)/2);o.rotation.y=ax=='z'?(dir>0?0:Math.PI):dir*Math.PI/2;o.castShadow=false;return o};
const hole=(ax,at,dir,a0,a1,h0,h1,b0,b1,m)=>{wq(ax,at,dir,a0,h0,0,H,m);wq(ax,at,dir,h1,a1,0,H,m);wq(ax,at,dir,h0,h1,b1,H,m);if(b0>0)wq(ax,at,dir,h0,h1,0,b0,m)};
const LW=[-2.5,2.3,1.15,8.9],BW=[-5.9,-1.4,1.15,9.2],ED=[4.3,7.75]; // fenêtre salon, fenêtre chambre, porte d'entrée
hole('z',WALLZ,1,XL,WALLX,DX0,DX1,0,DH,wM);hole('z',ZI,-1,XL,BR,DX0,DX1,0,DH,wM2);wq('x',WALLX,-1,WALLZ,ZW,0,H,wM);hole('z',ZW,-1,XL,WALLX,LW[0],LW[1],LW[2],LW[3],wM);
hole('x',XL,1,WALLZ,ZW,ED[0],ED[1],0,8.6,wM);wq('x',XL,1,ZB,ZI,0,H,wM2);wq('x',BR,-1,ZB,ZI,0,H,wM2);hole('z',ZB,1,XL,BR,BW[0],BW[1],BW[2],BW[3],wM2);
const cM=std('#ebe7dd',{side:2,envMapIntensity:.4});for(const[x0,x1,z0,z1]of[[XL,WALLX,WALLZ,ZW],[XL,BR,ZB,ZI]]){const c=add(new THREE.PlaneGeometry(x1-x0,z1-z0),cM,(x0+x1)/2,H,(z0+z1)/2);c.rotation.x=Math.PI/2;c.castShadow=false}
const bar=(x0,x1,y0,y1,z0,z1,m=white,par=scene)=>{const w=x1-x0,h=y1-y0,d=z1-z0,n=Math.min(w,h,d),big=Math.max(w,h,d);return add(n>.02&&big<8&&!m.isMeshBasicMaterial?new RoundedBoxGeometry(w,h,d,3,Math.min(.016,n*.3)):new THREE.BoxGeometry(w,h,d),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,par)};
// plinthes hautes moulurées
const skZ=(x0,x1,z,d)=>{bar(x0,x1,0,.68,Math.min(z,z+d*.09),Math.max(z,z+d*.09));bar(x0,x1,.66,.74,Math.min(z,z+d*.13),Math.max(z,z+d*.13))},skX=(z0,z1,x,d)=>{bar(Math.min(x,x+d*.09),Math.max(x,x+d*.09),0,.68,z0,z1);bar(Math.min(x,x+d*.13),Math.max(x,x+d*.13),.66,.74,z0,z1)};
skZ(DX1+.35,WALLX,WALLZ,1);skX(WALLZ,ZW,WALLX,-1);skZ(-5,WALLX,ZW,-1);skX(WALLZ,ED[0]-.35,XL,1);skX(ZB,ZI,XL,1);skZ(XL,BR,ZB,1);skX(ZB,ZI,BR,-1);
// corniche haussmannienne
{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(1.3,0);s.lineTo(1.3,-.1);s.lineTo(1.18,-.12);s.lineTo(1.14,-.22);s.quadraticCurveTo(.4,-.3,.27,-1);s.lineTo(.18,-1.04);s.lineTo(.16,-1.14);s.lineTo(.09,-1.17);s.lineTo(.07,-1.32);s.lineTo(0,-1.34);
 const co=(L,x,z,r)=>{const m=add(new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false,curveSegments:32}),white,x,H,z);m.rotation.y=r;m.castShadow=false};
 co(ZW-WALLZ,XL,WALLZ,0);co(ZW-WALLZ,WALLX,ZW,Math.PI);co(WALLX-XL,XL,ZW,Math.PI/2);co(WALLX-XL,WALLX,WALLZ,-Math.PI/2)}
// chambranles
const cas=(ax,at,d,a0,a1,h)=>{for(const[o,w,t]of[[0,.5,.1],[.16,.1,.18],[-.15,.09,.16]]){const lo=d>0?at:at-t,hi=d>0?at+t:at,f=(p0,p1,y0,y1)=>ax=='z'?bar(p0,p1,y0,y1,lo,hi):bar(lo,hi,y0,y1,p0,p1);f(a0-.25-o-w/2,a0-.25-o+w/2,0,h+.5);f(a1+.25+o-w/2,a1+.25+o+w/2,0,h+.5);f(a0-.5,a1+.5,h+.25+o-w/2,h+.25+o+w/2)}};
cas('z',WALLZ,1,DX0+.12,DX1,DH);cas('z',ZI,-1,DX0+.12,DX1,DH);cas('x',XL,1,ED[0],ED[1],8.6);
for(const x of[DX0,DX1])bar(x-.03,x+.03,0,DH,ZI,WALLZ);bar(DX0,DX1,DH-.05,DH,ZI,WALLZ);bar(DX0,DX1,0,.02,ZI-.1,WALLZ+.1,std('#7a6048',{roughness:.55}));
// portes à panneaux, bouton en laiton
const brass=std('#a98545',{metalness:.9,roughness:.32});
function leaf(w,h){const g=new THREE.Group(),m=std('#f0ebda',{roughness:.45,envMapIntensity:.6});scene.add(g);bar(0,w,0,h,-.09,.09,m,g);
 for(const[y0,y1]of[[.5,h*.33],[h*.36,h*.45],[h*.49,h-.4]])for(const s of[-1,1])for(const[i,t]of[[0,.045],[.13,.03]]){const a=.42+i,b=w-.42-i,c=y0+i,d=y1-i,z=s*(.09+t/2)-t/2;for(const q of[[a,b,c,c+.06],[a,b,d-.06,d],[a,a+.06,c,d],[b-.06,b,c,d]])bar(q[0],q[1],q[2],q[3],z,z+t,m,g)}
 for(const s of[-1,1]){const k=add(sph_(.12,24,16),brass,w-.22,h*.47,s*.3,g);k.scale.set(1,1.25,.8);const r=add(cyl_(.045,.07,.2,14),brass,w-.22,h*.47,s*.17,g);r.rotation.x=Math.PI/2}return g}
{const e=leaf(3.4,8.45);e.position.set(XL+.12,.05,ZW-.55);e.rotation.y=.03;
 }
// porte de la chambre : elle bouge (voir porteCh) ; o : ouverture en radians, elle frotte et s'arrête avant de fermer
const PCH={g:leaf(3.45,8.45),x:DX0-.15,z:ZI-.12,L:3.45,o:Math.PI/2-.03,max:Math.PI/2-.03,min:.42,v:0,but:0,tete:0,co:{},gr:0};
{const g=PCH.g,M=new Map();g.position.set(PCH.x,.05,PCH.z);for(const m of[...g.children]){m.updateMatrix();const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();q.applyMatrix4(m.matrix);for(const a in q.attributes)if(!/^(position|normal|uv)$/.test(a))q.deleteAttribute(a);q.morphAttributes={};(M.get(m.material)||M.set(m.material,[]).get(m.material)).push(q);g.remove(m)}
 for(const[t,l]of M){const m=new THREE.Mesh(mergeGeometries(l),t);m.castShadow=m.receiveShadow=true;g.add(m)}g.rotation.y=PCH.o;
 const b=PCH.b=new CANNON.Body({mass:0,type:CANNON.Body.KINEMATIC,shape:new CANNON.Box(new CANNON.Vec3(PCH.L/2,4.2,.1))});b.position.set(PCH.x+PCH.L/2*Math.cos(PCH.o),4.25,PCH.z-PCH.L/2*Math.sin(PCH.o));b.quaternion.setFromEuler(0,PCH.o,0);W.addBody(b)}
solid(XL,-5.1,0,8,ZW-.75,ZW);solid(XL,DX0+.3,0,8,-11,ZI);
// porte-fenêtre à petits bois, balcon en fer forgé, façade d'en face
const sky=[document.createElement('canvas'),document.createElement('canvas')].map(c=>{c.width=768;c.height=1024;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return{c,t}});
const ironT=tex(1024,320,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#0c0c0e';c.lineCap='round';c.lineWidth=11;for(const y of[12,h-14]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.lineWidth=6;for(let i=0;i<8;i++){const x=64+i*128;for(const s of[-1,1]){c.beginPath();for(let a=0;a<10;a+=.2){const r=46*Math.exp(-a*.16),X=x+s*(50-Math.cos(a)*r),Y=95+Math.sin(a)*r;c[a?'lineTo':'moveTo'](X,Y)}c.stroke();c.beginPath();for(let a=0;a<10;a+=.2){const r=46*Math.exp(-a*.16);c[a?'lineTo':'moveTo'](x+s*(50-Math.cos(a)*r),220-Math.sin(a)*r)}c.stroke()}c.beginPath();c.moveTo(x,12);c.lineTo(x,h-14);c.stroke();c.beginPath();c.arc(x,157,15,0,7);c.stroke()}});
const glassM=new THREE.MeshPhysicalMaterial({color:'#8fa0b0',transparent:true,opacity:.1,roughness:.04,metalness:0,envMapIntensity:1.2,depthWrite:false});
const pvc=std('#eef0f2',{roughness:.35,envMapIntensity:.6});
/* ---------- Dehors : la cour et la rue relevées sur les vidéos, et des fenêtres qui s'ouvrent ---------- */
const DEH=creeDehors(THREE),OUT={c:await DEH.monte(DEH.cour(),window.LUMIERE.cour,{}),r:await DEH.monte(DEH.rue(),window.LUMIERE.rue,{RUE:''})},FEN={};for(const k in OUT){scene.add(OUT[k]);const c=OUT[k].c;c.o=null;for(const a of['p','n','u','d','i'])c.v[a]=null}window.LUMIERE=null;
// dormant fixe, deux battants à petits bois montés sur leurs paumelles, vitres, chambranle
function windowAt(k,b,z,d,panes,ang){const[x0,x1,y0,y1]=b,mid=(x0+x1)/2,Z=(a,c)=>[Math.min(z+d*a,z+d*c),Math.max(z+d*a,z+d*c)],G=[];
 const[r0,r1]=Z(-.45,.02);bar(x0-.02,x0+.06,y0,y1,r0,r1);bar(x1-.06,x1+.02,y0,y1,r0,r1);bar(x0,x1,y1-.06,y1,r0,r1);bar(x0-.1,x1+.1,y0-.12,y0+.04,...Z(-.45,.14));
 const fr=(a,b2,c,e,t0,t1)=>bar(a,b2,c,e,...Z(t0,t1),pvc);fr(x0,x0+.18,y0,y1,-.28,-.05);fr(x1-.18,x1,y0,y1,-.28,-.05);fr(x0,x1,y1-.18,y1,-.28,-.05);fr(x0,x1,y0,y0+.16,-.28,-.05);
 [[x0+.16,mid,x0+.16,1],[mid,x1-.16,x1-.16,-1]].forEach(([a,c,h,s],i)=>{const g=new THREE.Group();g.position.set(h,0,z+d*.02);scene.add(g);const f=(p,q,u,v,t0,t1,m=pvc)=>{const[e,w]=Z(t0,t1);return bar(p-h,q-h,u,v,e-g.position.z,w-g.position.z,m,g)};
  for(const q of[[a,a+.24,y0+.14,y1-.16],[c-.24,c,y0+.14,y1-.16],[a,c,y0+.14,y0+.42],[a,c,y1-.4,y1-.16]])f(...q,-.24,.02);for(let j=1;j<panes;j++){const y=lerp(y0+.4,y1-.4,j/panes);f(a+.2,c-.2,y-.045,y+.045,-.2,-.03)}
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(c-a-.4,y1-y0-.7),glassM);gl.position.set((a+c)/2-h,(y0+y1)/2,-d*.14);gl.rotation.y=d>0?0:Math.PI;g.add(gl);
  if(i==(d<0?0:1)){const e=s>0?c-.12:a+.12;box(.09,.34,.07,.02,e-h,y0+2.85,d*.05,pvc,g);box(.08,.08,.42,.02,e-h,y0+2.95,d*.18,pvc,g)}
  for(const y of[y0+.6,y0+(y1-y0)*.5,y1-.6])f(h-.03,h+.03,y-.12,y+.12,-.02,.05,pvc);soude(g,pvc);G.push([g,-d*s*ang[i]*D])});
 for(const[o,w2,t]of[[.2,.4,.07],[.38,.08,.12]]){const[a,c]=Z(0,t);bar(x0-o-w2/2,x0-o+w2/2,y0-.2,y1+.45,a,c);bar(x1+o-w2/2,x1+o+w2/2,y0-.2,y1+.45,a,c);bar(x0-.4,x1+.4,y1+o-w2/2,y1+o+w2/2,a,c)}
 // une vitre reste une vitre pour les objets : rien ne tombe dans la cour
 const B_=new CANNON.Body({mass:0,shape:new CANNON.Box(new CANNON.Vec3((x1-x0)/2,(y1-y0)/2,.12))});B_.position.set(mid,(y0+y1)/2,z-d*.16);W.addBody(B_);
 FEN[k]={b,z,d,G,o:0,t:0,v:0,mid,box:[x0,x1,y0,y1,Math.min(z,z-d*.4),Math.max(z,z-d*.4)],ferme:0,sort:0}}
/* ---------- Tissus simulés : rideaux que Boba bouscule ---------- */
const cloths=[];
function Cloth(x,w,z,h,mat,NX,NY,room,yb=.06){const n=NX*NY,p=new Float32Array(n*3),q=new Float32Array(n*3),dx=w*1.75/(NX-1),dy=(h-yb)/(NY-1),g=new THREE.PlaneGeometry(1,1,NX-1,NY-1),u=g.attributes.uv;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3;p[k]=x-w/2+w*i/(NX-1);p[k+1]=h-j*dy;p[k+2]=z+Math.sin(i*2.1)*.13+Math.sin(i*.7)*.05}q.set(p);
 const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=false;m.frustumCulled=false;scene.add(m);
 const cH=new Uint8Array(n),cV=new Uint8Array(n),IX0=Array.from(g.index.array);const c={m,p,q,NX,NY,dx,dy,room,z,cH,cV,abime:0,wake:0,top:p.slice(0,NX*3),e:[x-w/2,x+w/2],w,lim:room=='b'?ZB+.16:room=='k'?7.94:ZW-.16,rail:null,pin:null,over:0};
 // déchirure : on rompt de vrais liens entre mailles ; l'ouverture bâille ensuite toute seule
 const refait=()=>{const I=[];for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const k=j*NX+i;if(cH[k]&&cH[k+NX]||cV[k]&&cV[k+1])continue;const o=(j*(NX-1)+i)*6;for(let e=0;e<6;e++)I.push(IX0[o+e])}g.setIndex(I)};
 c.coupe=(i,j)=>{if(i<0||i>=NX-1||j<1||j>=NY)return;const k=j*NX+i;if(!cH[k]){cH[k]=1;c.abime++;refait()}};c.detache=(i0,i1,j)=>{if(j<1||j>=NY-1)return;for(let i=Math.max(0,i0);i<=Math.min(NX-1,i1);i++)cV[j*NX+i]=1;refait()};c.recoud=()=>{if(!c.abime)return;cH.fill(0);cV.fill(0);c.abime=0;g.setIndex(IX0);for(let j=1;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3;p[k]=q[k]=c.top[i*3];p[k+1]=q[k+1]=h-j*dy;p[k+2]=q[k+2]=z+Math.sin(i*2.1)*.13}};
 // un point tenu dans la gueule entraîne les mailles voisines, qui se froncent
 const tient=()=>{const g=c.pin;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const i=g.i+a,j=g.j+b;if(i<0||j<1||i>=NX||j>=NY)continue;const k=(j*NX+i)*3,d=Math.hypot(a,b),f=d<.1?1:.55*Math.exp(-d*d*.35);p[k]+=(g.v.x+a*dx*.22-p[k])*f;p[k+1]+=(g.v.y-b*dy*.45-p[k+1])*f;p[k+2]+=(g.v.z-p[k+2])*f}};
 // les anneaux coulissent sur la tringle quand on tire de côté
 c.coulisse=dt=>{const g=c.pin;if(!g||!c.rail)return;const ex=g.v.x-c.top[g.i*3];if(Math.abs(ex)<.45)return;const m=clamp((ex-Math.sign(ex)*.45)*1.5,-1.7,1.7)*dt,s=g.i<NX/2?0:1,E_=c.e;let n=clamp(E_[s]+m,c.rail[0],c.rail[1]),o=E_[1-s];const W=s?n-o:o-n,mx=c.w*1.6,mn=c.w*.45;if(W>mx||W<mn){o+=n-E_[s];o=clamp(o,c.rail[0],c.rail[1]);const V_=s?n-o:o-n;if(V_>mx||V_<mn)return}if(Math.abs(n-E_[s])<1e-5)return;E_[s]=n;E_[1-s]=o;for(let i=0;i<NX;i++)c.top[i*3]=E_[0]+(E_[1]-E_[0])*i/(NX-1);c.cr=(c.cr||0)+Math.abs(m);if(c.cr>.13){c.cr=0;snd((a,t)=>noise(a,t,.05,4200,3,.09))}};
 c.step=(dt,t,sph,W_)=>{const a=dt*dt,wx=W_?W_[0]*a:0,wz=W_?W_[1]*a:0;for(let j=1;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3,d=.985;for(let e=0;e<3;e++){const v=(p[k+e]-q[k+e])*d;q[k+e]=p[k+e];p[k+e]+=v}p[k+1]-=30*a;p[k+2]+=a*(.5*Math.sin(t*.6+i*.4+j*.2)+.35*Math.sin(t*1.7+j*.5))*(j/NY);if(W_){const f=(.62+.5*Math.sin(t*2.7+i*.31-j*.23+z)+.32*Math.sin(t*5.3-i*.47+j*.39))*(.35+.65*j/NY);p[k]+=wx*f;p[k+2]+=wz*f}}
  const con=(A,B,L,s)=>{const X=p[B]-p[A],Y=p[B+1]-p[A+1],Z=p[B+2]-p[A+2],d=Math.sqrt(X*X+Y*Y+Z*Z)||1e-6,f=(d-L)/d*s;if(A>=NX*3){p[A]+=X*f;p[A+1]+=Y*f;p[A+2]+=Z*f}if(B>=NX*3){p[B]-=X*f;p[B+1]-=Y*f;p[B+2]-=Z*f}};
  for(let it=0;it<4;it++){for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3;const m_=k/3;if(i<NX-1&&!cH[m_])con(k,k+3,dx,.42);if(j<NY-1&&!cV[m_])con(k,k+NX*3,dy,j?.5:1);if(i<NX-2&&!cH[m_]&&!cH[m_+1])con(k,k+6,Math.min(dx*1.72,dx*2),.05)}
   for(const s of sph)for(let k=NX*3;k<p.length;k+=3){const X=p[k]-s[0],Y=p[k+1]-s[1],Z=p[k+2]-s[2],d=X*X+Y*Y+Z*Z,r=s[3]+.05;if(d<r*r&&d>1e-6){const e=r/Math.sqrt(d);p[k]=s[0]+X*e;p[k+1]=s[1]+Y*e;p[k+2]=s[2]+Z*e}}
   for(let k=NX*3;k<p.length;k+=3){if(p[k+1]<.02){p[k+1]=.02;q[k]+=(p[k]-q[k])*.35;q[k+2]+=(p[k+2]-q[k+2])*.35}const lim=c.lim;if(room=='b'?p[k+2]<lim:p[k+2]>lim)p[k+2]=lim}if(c.pin)tient()}
  for(let j=1;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3,A=k-NX*3;if(cV[A/3])continue;const X=p[k]-p[A],Y=p[k+1]-p[A+1],Z=p[k+2]-p[A+2],d=Math.sqrt(X*X+Y*Y+Z*Z),L=dy*1.015;if(d>L){const f=L/d;p[k]=p[A]+X*f;p[k+1]=p[A+1]+Y*f;p[k+2]=p[A+2]+Z*f}}
  if(c.pin){const g=c.pin,k=((g.j-1)*NX+g.i)*3;const e=Math.hypot(p[k]-g.v.x,p[k+1]-g.v.y,p[k+2]-g.v.z);c.over=e>dy*3.2?c.over+dt:0;tient()}
  p.set(c.top)};
 c.flush=()=>{const o=g.attributes.position;o.array.set(p);o.needsUpdate=true;g.computeVertexNormals()};c.hit=(pt,v,r=.7)=>{for(let k=NX*3;k<p.length;k+=3){const d=Math.hypot(p[k]-pt.x,p[k+1]-pt.y,p[k+2]-pt.z);if(d<r){const f=(1-d/r)*.02;q[k]-=v.x*f;q[k+1]-=v.y*f;q[k+2]-=v.z*f}}};
 for(let i=0;i<170;i++)c.step(1/45,i*.02,[]);c.flush();cloths.push(c);return m}
const kz=8;windowAt('s',LW,ZW,-1,3,[100,58]);windowAt('b',BW,ZB,1,1,[82,86]);
function curtain(x,w,z,h,col,seedv,op){const g=new THREE.PlaneGeometry(w,h,90,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),v=.5-p.getY(i)/h;p.setXYZ(i,X*(1-.13*Math.sin(v*3.1)),p.getY(i),Math.sin(X*(17/w)*1.15+seedv+Math.sin(v*2.6+seedv)*.7)*(.13+.09*v)+Math.sin(X*(41/w)+v*3)*.035)}g.computeVertexNormals();const m=add(g,std(col,{side:2,roughness:.95,...(op?{transparent:true,opacity:op}:{})}),x,h/2+.06,z);return m}
const steel=std('#b9b7b2',{metalness:.95,roughness:.28});
const rod=(x0,x1,y,z)=>{const r=add(cyl_(.05,.05,x1-x0,14),steel,(x0+x1)/2,y,z);r.rotation.z=Math.PI/2;for(const x of[x0,x1])add(sph_(.13,20,14),steel,x,y,z)};
rod(-4.3,4.3,9.55,ZW-.5);Cloth(3.25,1.6,ZW-.5,9.45,std('#a1948a',{side:2,roughness:.95,bumpMap:photo('sofa',3,14,false),bumpScale:.25}),30,30,'s');cloths[0].rail=[-4.1,4.1];rod(-7.9,.2,9.75,ZB+.5);Cloth(-6.3,.95,ZB+.55,9.65,std('#8f7f7c',{side:2,roughness:.95,bumpMap:photo('sofa',3,14,false),bumpScale:.25}),22,30,'b');Cloth(-7.15,.95,ZB+.6,9.65,std('#e9e1cc',{side:2,roughness:.95}),22,30,'b');cloths[1].rail=cloths[2].rail=[-7.7,.05];cloths[2].leg=1.45;
// radiateurs
const rad=(x0,x1,y0,y1,z,d,n)=>{const m=std('#f1efe9',{roughness:.4});for(let i=0;i<n;i++){const w=(x1-x0)/n;box(w-.035,y1-y0,.3,.04,x0+w*(i+.5),(y0+y1)/2,z+d*.3,m)}bar(x0,x1,y0+.2,y1-.2,Math.min(z+d*.2,z+d*.35),Math.max(z+d*.2,z+d*.35),m)};
rad(-4.55,-3.05,.55,3.0,ZW,-1,4);rad(.3,3.0,.6,3.2,ZB,1,8);
box(.42,.42,.06,.05,DX1+.95,4.55,WALLZ+.03,std('#f6f4ee',{roughness:.3}));box(.22,.3,.05,.02,DX1+.95,4.55,WALLZ+.07,std('#ffffff',{roughness:.25}));box(.2,.34,.06,.03,-2.98,4.6,ZW-.04,std('#d8cda6',{roughness:.5}));

/* --- tissus --- */
const weave=(k)=>tex(512,512,(c,w,h)=>{seed=5;c.fillStyle=k?'#777':'#2c2d33';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=6){const o=(y/4%2)*3,v=sr();c.fillStyle=k?`hsl(0 0% ${36+v*38}%)`:v>.985?'#45454b':`hsl(${235+v*25} ${3+v*2}% ${24+v*10}%)`;c.fillRect(x+o,y,5,3)}
 if(!k)for(let i=0;i<260;i++){c.strokeStyle=`rgba(170,165,160,${.08+sr()*.14})`;c.lineWidth=.8;const x=sr()*w,y=sr()*h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+sr()*16-8,y+sr()*16-8,x+sr()*24-12,y+sr()*24-12);c.stroke()}},1,1,!k);
const wc=weave(0),wb=weave(1),dent={value:new THREE.Vector4(0,0,0,0)},patA={value:Array.from({length:6},()=>new THREE.Vector4(0,0,0,.1))};
const CREUX=`uniform vec4 dent,pat[6];
float creux(vec2 p,float y0){float g=step(y0,dent.y+.35)*smoothstep(dent.y-.9,dent.y-.15,y0);if(g<.001)return 0.;float dd=length(p-dent.xz),s=dent.w*(exp(-dd*dd*1.6)-.12*exp(-(dd-1.5)*(dd-1.5)*4.));
for(int i=0;i<6;i++){vec2 e=p-pat[i].xy;float q=dot(e,e)/(pat[i].w*pat[i].w);s+=pat[i].z*(exp(-q)-.22*exp(-(sqrt(q)-1.9)*(sqrt(q)-1.9)*3.));}return s*g;}`;
const cloth=std('#ffffff',{map:photo('sofa',.85,2.4),bumpMap:photo('sofa',.85,2.4,false),bumpScale:.8,roughness:1,envMapIntensity:.35});
const LITB=[[3.7,.3,.36],[1.9,.26,.42],[.2,.32,.36],[-1.55,.2,.36]];
const huV={value:Array.from({length:8},()=>new THREE.Vector4(0,-9,0,0))},huW={value:0},lump={value:new THREE.Vector4(0,0,0,0)},drape={value:Array.from({length:8},()=>new THREE.Vector4(0,-9,0,.1))};const dentable=m=>{m.onBeforeCompile=s=>{s.uniforms.dent=dent;s.uniforms.pat=patA;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+CREUX).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
vec3 wp=(modelMatrix*vec4(position,1.)).xyz;float cr0=dent.w>.003?creux(wp.xz,wp.y):0.;if(dent.w>.003&&objectNormal.y>.3){float e=.03;objectNormal=normalize(objectNormal+vec3((creux(wp.xz+vec2(e,0.),wp.y)-cr0)/e,0.,(creux(wp.xz+vec2(0.,e),wp.y)-cr0)/e));}`).replace('#include <begin_vertex>',`#include <begin_vertex>
transformed.y-=cr0;`);
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float l_=dot(diffuseColor.rgb,vec3(.3333));diffuseColor.rgb*=min(1.,pow(.095/max(l_,1e-3),.6));}').replace('#include <opaque_fragment>','float fz=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5);outgoingLight+=diffuseColor.rgb*fz*1.1*reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.01));\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'dent'};dentable(cloth);creuse(fin(cloth,1,.55,.9,{s:3.2}),.017);
const N3=(x,y,z)=>Math.sin(x*2.1+Math.sin(y*1.7+z)*1.3)*Math.sin(z*2.3+Math.sin(x*1.3)*1.5+y*1.9);
function soft(w,h,d,r,{puff=0,wr=.02,fz=0,sag=0,dn=20}={}){ // coussin rembourré, plis compris
 const s=(a)=>Math.max(8,Math.round(a*dn)),g=new THREE.BoxGeometry(w,h,d,s(w),s(h),s(d)),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,v=V(),q=V(),I=V(w/2-r,h/2-r,d/2-r);
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const ax=Math.abs(n.getX(i))>.5?0:Math.abs(n.getY(i))>.5?1:2;u.setXY(i,(ax==0?v.z:v.x)*.8,(ax==1?v.z:v.y)*.8);
  q.set(clamp(v.x,-I.x,I.x),clamp(v.y,-I.y,I.y),clamp(v.z,-I.z,I.z));v.sub(q).normalize().multiplyScalar(r);const o=v.clone().normalize();v.add(q);
  const a=v.x/w*2,b=v.y/h*2,c=v.z/d*2,e=wr*(N3(v.x*1.6+w,v.y*2,v.z*1.4)+.55*N3(v.x*4+3,v.y*5,v.z*2.1+w)+.3*N3(v.x*9,v.y*4,v.z*8));
  v.addScaledVector(o,e);if(puff)v.y+=Math.sign(b)*puff*(1-a*a)*(1-c*c)*Math.min(1,Math.abs(b)*1.5);if(fz)v.z+=Math.sign(c)*fz*(1-a**4)*(1-b*b)*Math.min(1,Math.abs(c)*1.5);if(sag&&b>.5)v.y-=sag*(1-(1-a*a)**.5)*(.5+.5*Math.abs(a));p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();const M=new Map(),K=i=>`${Math.round(p.getX(i)*500)},${Math.round(p.getY(i)*500)},${Math.round(p.getZ(i)*500)}`;
 for(let i=0;i<p.count;i++){const k=K(i),m=M.get(k)||M.set(k,V()).get(k);m.x+=n.getX(i);m.y+=n.getY(i);m.z+=n.getZ(i)}
 for(let i=0;i<p.count;i++){const m=M.get(K(i)).clone().normalize();n.setXYZ(i,m.x,m.y,m.z)}return g}
const piping=(w,d,r,y,m,par,rad=.02)=>{const s=[];for(const[cx,cz,a]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=5;i++){const t=(a+i/5)*Math.PI/2;s.push(V(cx*(w/2-r)+Math.cos(t)*r,y,cz*(d/2-r)+Math.sin(t)*r))}return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s,true,'centripetal'),260,rad,12,true),m,0,0,0,par)};
// un passepoil suit vraiment le tissu bosselé : chaque anneau du boudin est ramené sur la surface la plus proche
const colle_=(t,a,rad)=>{t.updateMatrixWorld(true);a.updateMatrixWorld(true);const p=t.geometry.attributes.position,R=t.geometry.parameters.radialSegments+1,n=p.count/R,m=new THREE.Matrix4().copy(a.matrixWorld).invert().multiply(t.matrixWorld),im=m.clone().invert(),A=a.geometry.attributes.position.array,N=a.geometry.attributes.normal.array,D_=[],c=V(),v=V(),q=V();
 for(let i=0;i<n;i++){c.set(0,0,0);for(let j=0;j<R-1;j++)c.add(v.fromBufferAttribute(p,i*R+j));c.multiplyScalar(1/(R-1)).applyMatrix4(m);let b=1e9,k=0;for(let e=0;e<A.length;e+=3){const d=(A[e]-c.x)**2+(A[e+1]-c.y)**2+(A[e+2]-c.z)**2;if(d<b){b=d;k=e}}q.set(N[k],N[k+1],N[k+2]);D_.push(q.clone().multiplyScalar(-((c.x-A[k])*q.x+(c.y-A[k+1])*q.y+(c.z-A[k+2])*q.z)+rad*.4))}
 const bo=t.geometry.parameters.closed,o=V();for(let i=0;i<n;i++){v.set(0,0,0);let w=0;for(let j=-3;j<=3;j++){let e=i+j;if(bo)e=(e%(n-1)+n-1)%(n-1);else if(e<0||e>=n)continue;v.add(D_[e]);w++}v.multiplyScalar(1/w);o.copy(v);const l=o.length();if(l>0)o.transformDirection(im).multiplyScalar(l);for(let j=0;j<R;j++)p.setXYZ(i*R+j,p.getX(i*R+j)+o.x,p.getY(i*R+j)+o.y,p.getZ(i*R+j)+o.z)}p.needsUpdate=true;t.geometry.computeBoundingSphere()};
/* --- canapé deux places --- */
OFF=.7;
const SY=1.74,seam=std('#4d4f55',{roughness:1});
const S0=(g,x,y,z,rx=0,ry=0,rz=0)=>{const o=add(g,cloth,x,y,z);o.rotation.set(rx,ry,rz);return o};
S0(soft(8.9,1.05,3.3,.1,{wr:.012,dn:12}),1.22,.66,2.1);
for(const[x,k]of[[-.6,0],[2.95,1]]){const s=S0(soft(3.52,.62,2.75,.2,{puff:.06,wr:.022}),x,1.42,1.5);for(const y of[.2,-.2])colle_(piping(3.54,2.77,.2,y,seam,s,.016),s,.016);
 const b=S0(soft(3.55,2.1,.9,.34,{fz:.18,wr:.05,sag:.12}),x+(k?-.02:.03),2.72,2.98,.17,k?-.03:.02,k?-.012:.015);}
for(const x of[-2.9,5.28]){const a=S0(soft(1.08,2.3,3.75,.17,{wr:.018}),x,1.21,2.0);{const t=piping(1.03,2.24,.17,-1.855,seam,a,.013);t.rotation.x=Math.PI/2;colle_(t,a,.013)}for(const s of[-1,1])colle_(tube([[x+s*.5,2.33,.25],[x+s*.5,2.35,1.6],[x+s*.5,2.33,3.7]],.015,seam),a,.015)}
S0(soft(9.2,2.75,.55,.16,{wr:.02}),1.2,1.48,3.62);
for(const x of[-3.2,5.6])for(const z of[.4,3.6])add(cyl_(.07,.06,.2,12),std('#151515'),x,.1,z);
solid(-3.45,5.84,.42,1.72,.1,3.92);solid(-3.45,5.84,0,.42,2.75,2.95,false);solid(-3.45,-2.9,0,.42,.3,2.9,false);solid(5.3,5.84,0,.42,.3,2.9,false);solid(-3.45,-2.36,1.72,2.36,.12,3.9,false);solid(4.74,5.84,1.72,2.36,.12,3.9,false);solid(-3.4,5.8,1.72,3.7,2.6,3.9,false);
// coussins côtelés gris
function cushion(w,h,th,ribs,col){
 const g=new THREE.Group(),mat=std('#d2cabd',{roughness:1,side:2,envMapIntensity:.4,map:photo('cotele',5,14),bumpMap:photo('cotele',5,14,false),bumpScale:1.6});creuse(fin(mat,1,.32,.6,{uv:[1.5,1.9]}),.022);ribs=14;
 for(const d of[1,-1]){const q=new THREE.PlaneGeometry(2,2,150,ribs*18),p=q.attributes.position;
  for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),e=Math.pow((1-X**4)*(1-Y**4),.45),wv=.02*Math.sin(X*4+Y*2)+.012*Math.sin(X*11+Y*5),rib=Math.pow(Math.abs(Math.sin(((Y+wv)*.5+.5)*ribs*Math.PI)),.55);
   p.setXYZ(i,X*w*(.9+.1*Y*Y),Y*h*(.87+.13*X*X)-.05*(1-X*X)*(Y>0?Y:0),d*(th*e+rib*.024*Math.min(1,e*3)+.03*N3(X*2,Y*2,d)*e))}
  q.computeVertexNormals();const m=new THREE.Mesh(q,mat);m.castShadow=m.receiveShadow=true;g.add(m)}scene.add(g);return g}
{const b=cushion(1.0,.66,.2,15,'#85827a');b.position.set(5.05,2.6,1.82);b.rotation.set(0,-Math.PI/2+.1,0);b.rotateX(-1.1)}
OFF=0;const pilM=cushion(.92,.6,.24,14,'#8c8980');
/* --- table basse en chêne --- */
const grain=(hu,sa,li,rx=1,ry=1)=>tex(1024,512,(c,w,h)=>{seed=17;c.fillStyle=`hsl(${hu} ${sa}% ${li}%)`;c.fillRect(0,0,w,h);for(let i=0;i<520;i++){const y=sr()*h,a=sr()*10-5;c.strokeStyle=`hsla(${hu-5} ${sa}% ${li-14+sr()*20}% / ${.08+sr()*.2})`;c.lineWidth=.5+sr()*2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+a,w*.6,y-a,w,y+a*.5);c.stroke()}for(let i=0;i<900;i++){c.fillStyle=`hsla(${hu-8} ${sa}% ${li-22}% / .28)`;c.fillRect(sr()*w,sr()*h,6+sr()*22,1)}},rx,ry);
const tbl=photo('table',1/4.6,1/1.75),oak=fin(std('#fff',{map:tbl,bumpMap:tbl,bumpScale:.12,roughness:.42}),0,.3,.4,{uv:[3.5,3],sw:1}),oakL=std('#b5824c',{roughness:.45});
const TX=2.0,TZ=-2.05,TW=4.6,TD=1.75,TY=1.72;
const slab=(w,d,r,h,m,x,y,z)=>{const s=new THREE.Shape(),a=w/2,b=d/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
 const g=new THREE.ExtrudeGeometry(s,{depth:h-.03,bevelSize:.015,bevelThickness:.015,bevelSegments:5,curveSegments:32});g.rotateX(-Math.PI/2);return add(g,m,x,y-h+.015,z)};
slab(TW,TD,.26,.1,oak,TX,TY,TZ);slab(TW-.75,TD-.55,.08,.06,oak,TX,.72,TZ);
for(const a of[-1,1])for(const b of[-1,1]){const g=cyl_(.13,.07,TY-.1,4,1);g.rotateY(Math.PI/4);const l=add(g,oakL,TX+a*(TW/2-.36),(TY-.1)/2,TZ+b*(TD/2-.26));l.rotation.set(b*.07,0,-a*.07)}
{const cr=std('#1c1b1c',{roughness:.8});box(1.9,.42,.9,.03,TX-.7,.93,TZ+.15,cr);box(1.5,.05,.7,.01,TX-.7,1.17,TZ+.12,std('#8a8378'));box(1.1,.06,.75,.01,TX-.5,1.23,TZ+.1,std('#dcd8ce'))}
solid(TX-TW/2,TX+TW/2,TY-.1,TY,TZ-TD/2,TZ+TD/2);solid(TX-TW/2+.3,TX+TW/2-.3,0,.72,TZ-TD/2+.2,TZ+TD/2-.2);

const blk=std('#101012',{roughness:.5,metalness:.4});
/* --- meuble TV --- */
const cabW=std('#fff',{map:grain(30,13,47,.25,.6),roughness:.7}),door=std('#eceae4',{roughness:.45});
const CX=1.75,CW=7.2,CZ=WALLZ+.92,CD=1.65,CT=1.62,CB=.42;
box(CW,.1,CD,.01,CX,CT-.05,CZ,cabW);box(CW,.1,CD,.01,CX,CB+.05,CZ,cabW);box(CW,CT-CB,.06,.01,CX,(CT+CB)/2,CZ-CD/2+.05,cabW);
for(const x of[-CW/2+.05,-1.03,1.03,CW/2-.05])box(.1,CT-CB,CD,.01,CX+x,(CT+CB)/2,CZ,cabW);
for(const y of[.86,1.2])box(2,.05,CD-.1,.005,CX,y,CZ,cabW);
for(const s of[-1,1])box(2.5,CT-CB-.03,.07,.012,CX+s*2.33,(CT+CB)/2,CZ+CD/2+.03,door);
for(const x of[-3.3,-1,1,3.3])for(const z of[-.6,.62])box(.2,CB,.2,.01,CX+x,CB/2,CZ+z,cabW);
{seed=8;for(let i=0;i<4;i++)box(.9,.085,.6,.01,CX+.42+sr()*.1,1.265+i*.088,CZ+.3,std(['#2f2a26','#7b2f2a','#c9c0ae','#26323b'][i]));
 add(lat_([[0,0],[.16,0],[.27,.16],[.25,.17],[.15,.03],[0,.03]].map(a=>new THREE.Vector2(...a)),30),std('#a04a35',{side:2}),CX-.55,1.225,CZ+.35);
 add(cyl_(.62,.62,.07,40),std('#c9a878'),CX,.56,CZ+.25);box(.9,.12,.5,.03,CX-.4,.95,CZ+.3,std('#17171a',{roughness:.4}));
 box(1.9,.05,1.15,.02,CX+2.35,CT+.03,CZ+.16,std('#1b1b1e'));box(1.6,.04,1.0,.02,CX+2.5,CT+.075,CZ+.13,std('#232327'));box(.8,.06,.5,.01,CX+2.1,CT+.12,CZ+.33,std('#e8e2d2')).rotation.y=.2;
 const co=new THREE.IcosahedronGeometry(.17,5),p=co.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1+.09*Math.sin(v.x*70+Math.sin(v.y*50)*2)*Math.sin(v.z*60+v.y*40));p.setXYZ(i,v.x,v.y*.75,v.z)}co.computeVertexNormals();add(co,std('#efe9dc'),CX+.85,CT+.12,CZ+.45);
 for(const z of[.1,.42])for(let i=0;i<2;i++){const d=add(cyl_(.09,.09,.62,18),std('#2f8c95',{roughness:.6}),CX-3.05,CT+.16+i*.2,CZ+z-.05*i);d.rotation.z=Math.PI/2}
 for(const s of[-.36,.36])box(.06,.5,.75,.02,CX-3.05+s,CT+.25,CZ+.24,std('#141416'));
 const pn=add(cyl_(.022,.022,1.2,8),std('#c2452b'),CX-1.7,CT+.03,CZ+.55);pn.rotation.set(0,.25,Math.PI/2)}
solid(CX-CW/2,CX+CW/2,0,CT,WALLZ,CZ+CD/2+.07);
// téléviseur : image d'eau vive générée en direct
const TVX=1.8,TVY=3.62,TVW=6.0,TVH=3.38,tv=new THREE.Group();tv.position.set(TVX,TVY,CZ-.12);tv.rotation.y=.035;scene.add(tv);
box(TVW,TVH,.09,.02,0,0,-.05,std('#0c0c0e',{roughness:.3}),tv);
const tvU={t:{value:0},b:{value:1},ch:{value:7},sp:{value:0},sm:{value:null},mo:{value:null},fx:{value:0},neg:{value:0},lk:{value:0}};
const scr=add(new THREE.PlaneGeometry(TVW-.07,TVH-.09),new THREE.ShaderMaterial({uniforms:tvU,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float t,b,fx,neg,lk;uniform sampler2D sm,mo;
${coat}
vec3 im(vec2 q){return min(texture2D(mo,q).rgb,vec3(1.15));}
vec3 ec(vec2 q){vec4 o=texture2D(sm,q);return mix(im(q),o.rgb,o.a);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 q=u;float n=h13(vec3(floor(u.y*34.),floor(t*21.),1.));q.x+=fx*(n-.5)*.2*step(.6,n);vec3 c;vec2 px=vec2(1./854.,1./480.);float g=h13(vec3(floor(u*vec2(427.,240.)),floor(t*24.)));vec2 w=u-.5;float vg=dot(w,w);
if(lk>.9&&lk<1.2){float f=floor(t*16.);q+=vec2(h13(vec3(f,1.,2.))-.5,h13(vec3(f,5.,3.))-.5)*.006;float l=sqrt(lu(ec(q)));l=smoothstep(.04,.96,l)*(.9+.14*h13(vec3(f,9.,1.)))+(g-.5)*.13;float x=h13(vec3(floor(u.x*240.),floor(t*7.),4.));l+=step(.9965,x)*.35;l*=1.-1.5*vg;c=vec3(l*l)*vec3(1.05,1.,.9);}
else if(lk>1.2&&lk<1.7){float l=lu(im(q));vec4 o=texture2D(sm,q);l=smoothstep(.0,.9,l)+(g-.5)*.012;c=mix(vec3(max(l,0.)),o.rgb,o.a)*(1.-.7*vg);}
else if(lk>1.7&&lk<2.5){float y=floor(u.y*240.);q.x+=.0008*sin(y*.13+t*9.)+.0009*(h13(vec3(y,floor(t*25.),2.))-.5);float tr=smoothstep(.05,.0,abs(fract(u.y*.8+t*.07)-.5));q.x+=tr*.018*(h13(vec3(y,floor(t*30.),7.))-.3);vec3 a=ec(q),d=(ec(q+px*vec2(5.,0.))+ec(q+px*vec2(9.,0.))+ec(q-px*vec2(3.,0.)))/3.;c=vec3(lu(a))+(d-vec3(lu(d)))*1.35;c=max(c,0.)+vec3((g-.5)*.05)+tr*.07;c*=.9+.1*step(.5,fract(u.y*240.));c=c*1.05+vec3(.012,.004,.02);}
else if(lk>2.5&&lk<3.5){vec4 o=texture2D(sm,q);c=im(q)+vec3((g-.5)*.022);c*=.95+.05*sin(u.y*1500.);c*=1.-1.1*vg;c=mix(c,o.rgb,o.a);}
else if(lk>3.5&&lk<4.5){vec2 r=vec2(214.,120.),k=(floor(q*r)+.5)/r;vec2 r2=vec2(427.,240.),k2=(floor(q*r2)+.5)/r2;vec4 o=texture2D(sm,k2);vec3 a=sqrt(im(k));vec2 m=mod(floor(q*r),2.);float d=(m.x*2.+m.y*3.-2.*m.x*m.y*2.)/4.-.4;a=floor(a*7.+.5+d*.7)/7.;c=mix(a*a,o.rgb,step(.5,o.a));c*=.92+.08*step(.5,fract(q.y*240.));}
else if(lk>4.5&&lk<5.5){float l=sqrt(lu(im(q)+im(q+px*2.)+im(q-px*2.))/3.);l=clamp(l*1.05+(g-.5)*.04,0.,1.);c=l<.33?mix(vec3(.01,.01,.06),vec3(.28,.02,.42),l*3.):l<.66?mix(vec3(.28,.02,.42),vec3(.95,.22,.06),(l-.33)*3.):mix(vec3(.95,.22,.06),vec3(1.,.95,.55),(l-.66)*3.);vec4 o=texture2D(sm,q);c=mix(c,o.rgb,o.a);}
else if(lk>5.5&&lk<6.5){float f=floor(t*5.);vec2 o2=vec2(vn(vec3(u*22.,f))-.5,vn(vec3(u*22.,f+9.))-.5)*.006;vec2 k=q+o2;vec3 a=im(k);float l=sqrt(lu(a)),e=abs(sqrt(lu(im(k+px*vec2(1.8,0.))))-sqrt(lu(im(k-px*vec2(1.8,0.)))))+abs(sqrt(lu(im(k+px*vec2(0.,1.8))))-sqrt(lu(im(k-px*vec2(0.,1.8)))));float h=smoothstep(.35,.75,abs(fract((u.x*1.78+u.y)*72.)-.5)*2.);float ink=smoothstep(.07,.26,e);vec3 pa=vec3(.88,.82,.68)*(.95+.07*vn(vec3(u*160.,1.)));c=mix(pa,pa*mix(vec3(1.),a/max(l*l,.08),.42),.75);c*=1.-.42*h*smoothstep(.62,.2,l);c*=1.-.45*smoothstep(.35,.1,l);c=mix(c,vec3(.03,.022,.018),ink*.9);vec4 o=texture2D(sm,q);c=mix(c,o.rgb,o.a);}
else if(lk>6.5&&lk<7.5){float l=pow(lu(im(q)),.55)*1.25+(g-.5)*.16;l*=1.-2.*vg;c=vec3(.12,.95,.3)*max(l,0.)*max(l,0.);c*=.88+.12*sin(u.y*1500.);vec4 o=texture2D(sm,q);c=mix(c,o.rgb,o.a);}
else if(lk>8.5&&lk<9.5){vec3 a=im(q),d=vec3(0.);for(int i=0;i<8;i++){float r=float(i)*.785;d+=im(q+vec2(cos(r),sin(r)*1.78)*.011);}d/=8.;a=mix(a,max(a,d),.6)+d*d*.16;vec4 o=texture2D(sm,q);c=mix(a*vec3(1.03,1.,.96),o.rgb,o.a);}
else if(lk>9.5&&lk<10.5){float f=floor(t*18.);q+=vec2(0.,h13(vec3(f,5.,3.))-.5)*.0028;vec3 a=ec(q);float l=lu(a);a=mix(vec3(l),a,.8);a=a*vec3(1.1,.98,.74)+vec3(.022,.012,.012);a*=1.-1.15*vg;c=a+vec3((g-.5)*.045);c*=.95+.06*h13(vec3(f,9.,1.));}
else if(lk>10.5){c=ec(q);c*=.9+.1*step(.5,fract(u.y*240.));}
else{vec2 e=vec2(.0008+.012*fx,0.);c=vec3(im(q+e).r,im(q).g,im(q-e).b);vec4 o=texture2D(sm,u);c=mix(c,o.rgb,o.a);}
c=max(c,0.);c=mix(c,max(vec3(0.),vec3(.8)-c),neg);if(fx>.95)c=ec(u);
c*=1.-.35*vg;gl_FragColor=vec4(c*b*.74,1.);
#include <colorspace_fragment>
}`}),0,0,.002,tv);scr.castShadow=false;
const sansEclat=h=>{h.fragmentShader=h.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=vec3(0.);reflectedLight.directDiffuse=vec3(0.);')};
{const vm=verre(new THREE.MeshPhysicalMaterial({color:'#000000',roughness:.17,envMapIntensity:.9}),0);
 // la vitre reflète la pièce, pas les lampes d'appoint invisibles placées devant elle (elles y faisaient un point brillant)
 vm.onBeforeCompile=sansEclat;vm.customProgramCacheKey=()=>'vitreTele';
 const v=new THREE.Mesh(scr.geometry,vm);v.position.z=.0045;v.renderOrder=1;tv.add(v)}
box(1.6,.05,.75,.02,TVX,CT+.03,CZ+.02,std('#131315',{roughness:.4}));box(.5,.4,.12,.02,TVX,CT+.2,CZ-.2,std('#131315'));

/* --- enseigne néon « boba » --- */
const NX=.35,NY=6.55,neon=new THREE.Group();neon.position.set(NX,NY,WALLZ+.13);scene.add(neon);
const letters=[[[-1.02,-.28],[-.86,-.1],[-.68,.32],[-.62,.72],[-.72,.84],[-.82,.66],[-.88,.2],[-.9,-.26],[-.78,-.44],[-.6,-.36],[-.52,-.12],[-.6,.06],[-.76,.0],[-.66,-.06],[-.46,-.02],[-.3,.04]],
 [[-.3,.04],[-.44,-.08],[-.46,-.28],[-.32,-.4],[-.17,-.28],[-.16,-.06],[-.28,.05],[-.2,-.04],[-.02,-.02],[.14,.26],[.25,.66],[.2,.86],[.09,.74],[.03,.3],[0,-.24],[.12,-.42],[.3,-.34],[.38,-.12],[.3,.05],[.15,-.0],[.26,-.06],[.44,-.03],[.6,.06]],
 [[.86,.02],[.72,.08],[.56,-.04],[.52,-.26],[.64,-.38],[.78,-.26],[.88,.04],[.86,-.22],[.94,-.36],[1.08,-.24],[1.3,.06]]];
const neonM=new THREE.MeshBasicMaterial({color:new THREE.Color(3.4,.35,2.5),toneMapped:false}),neonB=std('#1d0a50',{emissive:'#3a0cff',emissiveIntensity:.75,roughness:.4});
const curves=letters.map(l=>new THREE.CatmullRomCurve3(l.map(([x,y])=>V(x*1.02,y*.85,0)),false,'centripetal'));
for(const c of curves){const a=add(new THREE.TubeGeometry(c,260,.03,14),neonM,0,0,.045,neon),b=add(new THREE.TubeGeometry(c,260,.045,14),neonB,0,0,0,neon);a.castShadow=b.castShadow=false}
const glowT=tex(768,512,(c,w,h)=>{c.globalCompositeOperation='lighter';c.lineCap=c.lineJoin='round';for(const[bl,lw,col]of[[60,26,'rgba(60,10,255,.55)'],[26,16,'rgba(90,20,255,.8)'],[10,8,'rgba(190,40,255,.7)']]){c.filter=`blur(${bl}px)`;c.strokeStyle=col;c.lineWidth=lw;for(const k of curves){c.beginPath();k.getPoints(160).forEach((p,i)=>c[i?'lineTo':'moveTo'](w/2+p.x*175,h/2-p.y*175));c.stroke()}}c.filter='none'});
const glow=new THREE.Mesh(new THREE.PlaneGeometry(768/175,512/175),new THREE.MeshBasicMaterial({map:glowT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));glow.position.z=-.11;neon.add(glow);
{const pg=new THREE.Shape();[[-1.25,-.62],[-1.2,.75],[-.75,1.0],[-.45,.45],[-.05,.95],[.35,.95],[.6,.4],[1.5,.2],[1.4,-.2],[1.1,-.6]].forEach((q,i)=>pg[i?'lineTo':'moveTo'](...q));const m=add(new THREE.ShapeGeometry(pg),new THREE.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.13,roughness:.1,depthWrite:false}),0,0,-.06,neon);m.material.onBeforeCompile=sansEclat;m.material.customProgramCacheKey=()=>'vitreTele';m.castShadow=false}
tube([[NX+.05,NY-.4,WALLZ+.05],[NX-.02,NY-.8,WALLZ+.03],[NX+.03,NY-1.3,WALLZ+.03]],.012,std('#e8e4da'));

/* --- lampadaire à vasque --- */
const LP=V(-3.35,0,-6.0);
const lampP=affM('lampadaire','#101012',{roughness:.5,metalness:.4},140,1725),lampV=affM('lampadaire','#101012',{roughness:.5,metalness:.4},360,40),lampI=affM('lampadaire','#101012',{roughness:.5,metalness:.4},32,125);
add(cyl_(.56,.58,.1,48),lampV,LP.x,.05,LP.z);add(cyl_(.055,.055,6.9,16),lampP,LP.x,3.5,LP.z);add(cyl_(.03,.03,.3,12),std('#ccc',{metalness:1,roughness:.25}),LP.x,7.05,LP.z);
add(cyl_(.72,.68,.09,56),lampV,LP.x,7.22,LP.z);const disc=add(new THREE.CircleGeometry(.66,48),new THREE.MeshStandardMaterial({color:'#fff',emissive:'#ffeec4'}),LP.x,7.275,LP.z);disc.rotation.x=-Math.PI/2;
box(.13,.5,.06,.02,LP.x+.02,4.3,LP.z+.07,lampI);solid(LP.x-.5,LP.x+.5,0,7,LP.z-.5,LP.z+.5);
tube([[LP.x+.4,.03,LP.z+.3],[LP.x+.9,.02,LP.z+.5],[LP.x+.6,.02,LP.z-.2],[LP.x-.2,.05,WALLZ+.2],[LP.x-.2,1.1,WALLZ+.06]],.02,blk);

/* --- fauteuil tubulaire, skaï brun à passepoil crème --- */
const CH={x:-1.95,z:-2.0,a:1.57},chair=new THREE.Group();chair.position.set(CH.x,0,CH.z);chair.rotation.y=CH.a;scene.add(chair);
{const chrome=std('#c9c6c0',{metalness:1,roughness:.24,envMapIntensity:1.6}),sk=std('#4d2723',{roughness:.42,envMapIntensity:.8}),cream=std('#d9c7a4',{roughness:.6});
 for(const s of[-1,1]){const x=s*.93;
  tube([[x*.86,3.5,-1.08],[x*.93,2.7,-.98],[x,1.75,-.78],[x*1.02,.7,-.98],[x*1.02,.2,-1.1],[x*1.02,.07,-.92],[x*1.02,.07,-.3],[x*1.02,.07,.55],[x*1.02,.09,.82],[x*1.02,.3,.9],[x,1.1,.8],[x*.98,1.62,.68],[x*.8,1.7,.5]],.062,chrome,chair,140);
  tube([[x*.94,2.35,-.92],[x*1.08,2.5,-.6],[x*1.12,2.52,0],[x*1.12,2.5,.45],[x*1.1,2.3,.68],[x*1.02,1.95,.74],[x,1.66,.7]],.055,chrome,chair,90);
  box(.24,.17,1.15,.075,x*1.12,2.63,-.05,sk,chair)}
 tube([[-.93,.07,-.5],[-.5,.075,-.52],[.5,.075,-.52],[.93,.07,-.5]],.05,chrome,chair);
 const seat=add(soft(1.78,.26,1.7,.12,{puff:.05,wr:.006}),sk,0,1.77,-.02,chair);for(const y of[.09,-.1])piping(1.8,1.72,.13,y,cream,seat,.017);
 const bk=add(soft(1.66,.98,.16,.075,{fz:.045,wr:.005}),sk,0,3.02,-1.0,chair);bk.rotation.x=-.12;const q=piping(1.68,1.0,.09,0,cream,bk,.016);q.rotation.x=Math.PI/2}
solid(CH.x-1.25,CH.x-.75,2.4,3.6,CH.z-.9,CH.z+.9,false);for(const s of[-1,1])solid(CH.x-.64,CH.x+.54,2.42,2.74,CH.z+s*1.04-.13,CH.z+s*1.04+.13,false);solid(2.3,4.2,0,9.4,ZW-.7,ZW,false);
solid(CH.x-.95,CH.x+.95,1.56,1.9,CH.z-.95,CH.z+.95);for(const q of[-.95,.95]){post(CH.x+.86,CH.z+q,.08,1.6);post(CH.x-1.06,CH.z+q,.09,1.6)}PLA.push([CH.x-.9,CH.x+.9,CH.z-.9,CH.z+.9,1.56]);for(const q of[-.965,.965])BARRES.push([CH.x-1.12,CH.z+q,CH.x+.86,CH.z+q,.062,.135]);BARRES.push([CH.x-.51,CH.z-.93,CH.x-.51,CH.z+.93,.05,.125]);

/* --- tableau (composition originale) --- */
{const gw=4.5,gh=2.95,fr=std('#fff',{map:grain(22,33,30,.3,.3),roughness:.5}),G=new THREE.Group();G.position.set(WALLX-.1,6.25,-1.35);G.rotation.y=-Math.PI/2;scene.add(G);
 for(const s of[-1,1]){box(gw+.3,.17,.16,.02,0,s*(gh/2+.07),0,fr,G);box(.17,gh+.3,.16,.02,s*(gw/2+.07),0,0,fr,G)}
 const t=tex(1024,672,(c,w,h)=>{seed=31;c.fillStyle='#e9e4d6';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=`rgba(${sr()>.5?'255,252,240':'190,180,155'},.12)`;c.beginPath();c.ellipse(sr()*w,sr()*h,20+sr()*50,3+sr()*7,-.4,0,7);c.fill()}
  const crowns=[];for(let i=0;i<120;i++){const x=sr()*1060-20,k=.5+.5*Math.sin(x*.0061+.6)+.25*Math.sin(x*.019),top=560-k*250;const y=top+sr()*(690-top);crowns.push([x,y,26+sr()*46,top])}crowns.sort((a,b)=>a[1]-b[1]);
  for(const[x,y,q]of crowns){const hue=78+sr()*34,sa=22+sr()*20,b0=9+sr()*7;c.fillStyle=`hsla(${hue+10} 30% 5% / .8)`;for(let i=0;i<26;i++){const a=sr()*6.28,d=Math.sqrt(sr())*q;c.beginPath();c.ellipse(x+Math.cos(a)*d,y+q*.3+Math.sin(a)*d*.7,q*.2,q*.12,0,0,7);c.fill()}
   for(let i=0;i<q*6;i++){const a=sr()*6.28,d=Math.sqrt(sr())*q,dx=Math.cos(a)*d,dy=Math.sin(a)*d*.72,li=Math.max(0,(-dy*.8-dx*.35)/q);c.strokeStyle=`hsla(${hue-li*14+sr()*10} ${sa+li*14}% ${b0+li*26+sr()*7}% / .92)`;c.lineWidth=1.1+sr()*1.9;const an=-.5+sr()*.9+dx/q*.8,l=3+sr()*6;c.beginPath();c.moveTo(x+dx-Math.cos(an)*l,y+dy-Math.sin(an)*l);c.quadraticCurveTo(x+dx,y+dy-2.5,x+dx+Math.cos(an)*l,y+dy+Math.sin(an)*l);c.stroke()}}
  for(let i=0;i<70;i++){const w0=crowns[sr()*crowns.length|0];c.strokeStyle=`hsla(${8+sr()*14} 52% ${30+sr()*14}% / .75)`;c.lineWidth=1.4;const X=w0[0]+sr()*40-20,Y=w0[1]+sr()*24-12;c.beginPath();c.moveTo(X,Y);c.lineTo(X+5+sr()*5,Y-2);c.stroke()}
  for(let i=0;i<14000;i++){c.fillStyle=`rgba(${sr()>.5?'255,250,235':'60,50,35'},.035)`;c.fillRect(sr()*w,sr()*h,1+sr()*3,1)}});
 add(new THREE.PlaneGeometry(gw,gh),std('#fff',{map:t,bumpMap:t,bumpScale:1.2,roughness:.7}),0,0,.02,G)}

/* --- chaise coque blanche, au bureau --- */
{const g=new THREE.Group();g.position.set(2.7,0,7.0);g.rotation.y=Math.PI/2-.18;scene.add(g);const c=new THREE.CatmullRomCurve3([[0,1.72,.88],[0,1.78,.6],[0,1.68,.1],[0,1.7,-.45],[0,2.0,-.78],[0,2.7,-.95],[0,3.35,-1.05]].map(a=>V(...a)));
 const q=new THREE.PlaneGeometry(2,1,30,40),p=q.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i)+.5,k=c.getPoint(v),w=.9*(1-.3*Math.pow(v,3))*(1-.25*Math.pow(Math.max(0,.12-v)/.12,2)),e=Math.abs(u)**3.2;p.setXYZ(i,u*w,k.y+e*(v<.55?.3*(1-v):.02)-(v>.9?e*(v-.9)*3:0),k.z+(v>.5?e*.34*(1-v*.4):0))}
 q.computeVertexNormals();add(q,std('#efeee9',{side:2,roughness:.35}),0,0,0,g);const wd=std('#c59a6b',{roughness:.55});for(const a of[-1,1])for(const b of[-1,1]){const l=add(cyl_(.075,.045,1.75,14),wd,a*.62,.85,b*.55-.02,g);l.rotation.set(-b*.2,0,a*.17)}}
solid(1.85,3.6,1.62,1.95,6.15,7.85);solid(1.65,2.05,1.95,3.3,6.15,7.55,false);for(const a of[-1,1])for(const b of[-1,1]){const u=Math.PI/2-.18,X=a*.77,Z=b*.73-.02;post(2.7+X*Math.cos(u)+Z*Math.sin(u),7-X*Math.sin(u)+Z*Math.cos(u),.06,1.6)}PLA.push([1.95,3.5,6.25,7.75,1.64]);
solid(-10.12,-9.5,0,.92,7.5,7.98);solid(3.36,4.2,.72,1.28,-2.5,-1.85,false); // balai et pelle de l'entrée, vase du bas de la table

/* --- bureau, écrans, globe --- */
OFF=.6;
const form=std('#8fb0c4',{roughness:.35}),DY=3.02;
box(2.0,.05,3.7,.02,4.9,DY,6.35,form);box(2.04,.07,3.74,.02,4.9,DY-.06,6.35,blk);box(1.5,.45,1.7,.03,4.75,DY-.36,6.6,form);for(const x of[4.1,5.7])for(const z of[4.75,7.95])add(cyl_(.055,.055,DY-.1,14),steel,x,(DY-.1)/2,z);
{const mo=new THREE.Group();mo.position.set(5.35,DY+.02,7.35);mo.rotation.y=-Math.PI/2-.1;scene.add(mo);box(1.1,.04,.8,.02,0,.03,0,blk,mo);const f=box(.5,.75,.08,.02,0,.38,-.1,blk,mo);f.rotation.x=-.1;box(2.45,1.45,.07,.02,0,1.35,0,blk,mo);
 const sc=add(new THREE.PlaneGeometry(2.36,1.34),new THREE.MeshBasicMaterial({map:tex(512,288,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#4d4fc4');g.addColorStop(1,'#3a3d9c');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#dfe3ff';c.fillRect(0,h-9,w,9);c.fillStyle='#23255c';c.fillRect(w*.4,8,w*.2,16)}),toneMapped:false}),0,1.36,.04,mo);sc.castShadow=false;
 const la=new THREE.Group();la.position.set(4.95,DY+.03,5.7);la.rotation.y=-Math.PI/2+.3;scene.add(la);box(1.35,.06,.95,.02,0,.14,0,blk,la).rotation.x=.12;box(1.35,.92,.04,.02,0,.66,-.55,blk,la).rotation.x=-.2;
 const kb=box(.42,.07,1.25,.02,4.3,DY+.06,6.75,blk);for(let i=0;i<12;i++)for(let j=0;j<4;j++)box(.075,.03,.075,.008,4.16+j*.095,DY+.11,6.22+i*.096,std('#1d1f22'));
 const gg=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.9),new THREE.MeshBasicMaterial({map:tex(64,64,c=>{const g=c.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(60,255,120,.8)');g.addColorStop(1,'rgba(20,200,80,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));gg.rotation.x=-Math.PI/2;gg.position.set(4.3,DY+.035,7.35);scene.add(gg);
 const vg=new THREE.Mesh(new THREE.PlaneGeometry(6,3.6),new THREE.MeshBasicMaterial({map:tex(128,128,c=>{const g=c.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(90,60,255,.6)');g.addColorStop(1,'rgba(60,40,220,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));vg.rotation.y=-Math.PI/2;vg.position.set(WALLX-.015,DY+.7,6.9);scene.add(vg);
 const po=add(cyl_(.13,.12,.34,20),blk,5.6,DY+.2,7.85);for(let i=0;i<4;i++)add(cyl_(.015,.015,.45,8),std(['#c2452b','#e8e4da','#2f8c95','#d9b13a'][i]),(i-1.5)*.05,.2,.03*i-.04,po).rotation.z=(i-1.5)*.12;
}
solid(3.85,5.95,2.4,DY+.027,4.45,8.2);for(const x of[4.1,5.7])for(const z of[4.75,7.95])post(x,z,.07,2.4);OFF=0;
const GP=V(5.3,2.93,3.4),globe=add(sph_(.58,48,32),new THREE.MeshStandardMaterial({color:'#fff6df',emissive:'#ffe08a',roughness:.3}),GP.x,GP.y,GP.z);globe.castShadow=false;solid(GP.x-.42,GP.x+.42,2.36,3.45,GP.z-.42,GP.z+.42,false);

/* --- petits objets de la table --- */
{ const hu=add(sph_(.24,28,20),affM('vase','#efeee8',{roughness:.4},180,160),TX+1.95,.98,TZ-.25);hu.scale.y=.95;add(cyl_(.05,.13,.16,18),hu.material,0,.25,0,hu)}

/* =============== LA CHAMBRE =============== */
// penderie coulissante taupe
{const m=std('#a79c8b',{roughness:.38,envMapIntensity:.6});for(let i=0;i<3;i++){const w=(BR+4.25)/3,x=-4.25+w*(i+.5);box(w-.02,H-.35,.1,.015,x,H/2,-9.75-(i==1?0:.09),m);bar(x-.004,x+.004,.18,H-.18,-9.85-(i==1?-.04:.05),-9.79-(i==1?-.04:.05),std('#8f8576'))}bar(-4.32,-4.22,0,H,-9.85,ZI,m);bar(-4.3,BR,0,.17,-9.72,-9.6,white);bar(-4.3,BR,H-.18,H,-9.95,ZI,white)}
solid(-4.35,BR,0,H,-9.95,ZI);
// étagère noire, livres, lampe en céramique, cadre
{const k=std('#17171a',{roughness:.55}),X0=3.6,Z0=-13.05,Z1=-9.98,YT=3.15;for(const y of[.08,YT/2,YT-.08])bar(X0,BR-.02,y-.08,y+.08,Z0,Z1,k);for(const z of[Z0+.08,(Z0+Z1)/2,Z1-.08])bar(X0,BR-.02,0,YT,z-.07,z+.07,k);bar(BR-.06,BR-.02,0,YT,Z0,Z1,k);
 seed=44;for(const[z0,y0]of[[Z0+.2,YT/2+.08],[Z0+1.75,YT/2+.08],[Z0+1.75,.16]]){let z=z0;while(z<z0+1.05){const t=.07+sr()*.09,h=.85+sr()*.35,d=.8+sr()*.2;bar(X0+.12,X0+.12+d,y0,y0+h,z,z+t,std(['#ece6d8','#7d1f2b','#22344a','#d8cfbe','#1c1c1e','#a8402f','#38605f','#c9b48a'][sr()*8|0],{roughness:.6}));z+=t+.006}}
 for(let i=0;i<4;i++)box(.95,.09,.72,.01,X0+.62,.21+i*.095,Z0+.75,std(['#e9e3d6','#1f4d63','#c23b2a','#efeadd'][i])).rotation.y=sr()*.2;
 const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push(new THREE.Vector2(.16+.27*Math.sin(Math.PI*Math.min(1,t*.93+.07))**.7,t*.72))}const lg=lat_(pts,64),p=lg.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),s=1+.035*Math.sign(Math.sin(a*32))*Math.abs(Math.sin(y*22));p.setX(i,p.getX(i)*s);p.setZ(i,p.getZ(i)*s)}lg.computeVertexNormals();add(lg,std('#1a2630',{roughness:.3}),4.35,YT,Z0+.75);
 const sh=add(cyl_(.52,.58,.95,48,1,true),std('#e8dfca',{side:2,bumpMap:wb,bumpScale:1}),4.35,YT+1.35,Z0+.75);add(cyl_(.03,.03,.3),steel,4.35,YT+.8,Z0+.75);
 const f=new THREE.Group();f.position.set(4.85,YT+.78,Z0+2.0);f.rotation.y=-Math.PI/2+.1;f.rotateX(-.12);scene.add(f);box(1.3,1.55,.06,.01,0,0,0,affM('cadre_photo','#17171a',{roughness:.55},325,388),f);add(new THREE.PlaneGeometry(1.2,1.45),std('#fff',{map:tex(256,310,(c,w,h)=>{c.fillStyle='#efece4';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,60,0,250);g.addColorStop(0,'#c9c9c6');g.addColorStop(1,'#3c3c3c');c.fillStyle=g;c.fillRect(50,60,156,190);seed=6;for(let i=0;i<14;i++){c.fillStyle=`rgba(${20+sr()*50|0},${20+sr()*50|0},${22+sr()*50|0},.85)`;const x=50+sr()*140,k=40+sr()*110;c.fillRect(x,250-k,12+sr()*10,k)}}),roughness:.3}),0,0,.035,f);
 add(lat_([[0,.03],[.18,.03],[.3,.13],[.32,.13],[.2,0],[0,0]].map(a=>new THREE.Vector2(...a)),30),std('#8d6a2e',{metalness:.7,roughness:.35,side:2}),4.0,YT,Z0+1.7);box(.5,.1,.4,.04,4.0,YT+.05,Z0+1.25,std('#a83226'))}
solid(3.55,BR,0,3.15,-13.05,-9.95);
// lit et housse de couette à bandes griffonnées
const BX0=-2.8,BZ0=-19.7,BZ1=-13.3,BY=2.28,XE=3.0,ZL=-16.5,bw=BR-BX0,bd=BZ1-BZ0;
{const wd=std('#ffffff',{map:grain(29,45,52,.3,.3),roughness:.6});bar(BX0+.15,BR-.1,.9,1.15,BZ0+.15,BZ1-.15,wd);for(const x of[BX0+.5,BR-.5])for(const z of[BZ0+.5,BZ1-.5])add(cyl_(.17,.17,.92,20),wd,x,.45,z);
 add(soft(bw-.25,.95,bd-.2,.2,{wr:.01,dn:8}),std('#4a4448',{roughness:1}),(BX0+BR)/2,1.6,(BZ0+BZ1)/2);
 const dT=photo('duvet',1,1);
 const dr=1.15,bw_=XE-BX0,g=new THREE.PlaneGeometry(1,1,260,250),p=g.attributes.position,u=g.attributes.uv;
 for(let i=0;i<p.count;i++){const a=(p.getX(i)+.5)*(bw_+dr)-dr,b=p.getY(i)*(bd+2*dr);let x=BX0+a,z=(BZ0+BZ1)/2-b,y=BY;const ox=Math.max(0,BX0-x),oz=Math.max(0,Math.abs(b)-bd/2),o=Math.max(ox,oz),sg=-Math.sign(b);
  y+=.05*N3(x*1.1,1,z*.9)+.035*N3(x*2.7+2,3,z*2.2)+.016*N3(x*6,2,z*5.2);{const q=smoothstep(x,XE-.75,XE-.1),c=smoothstep(x,XE-.13,XE);y+=(.07*q*(1+.5*Math.sin(z*2.3))-.15*c*c)*(oz>0?.4:1);x+=.09*q*Math.sin(z*1.15+.6)}
  if(o>0){const k=Math.min(o,.22)/.22;y-=.12*k*k+Math.max(0,o-.16)*(.96+.1*Math.sin(x*2+z*1.7));const wv=.07*Math.sin((oz>ox?x:z)*3.1)*Math.min(1,o)+.035*Math.sin((oz>ox?x:z)*7.3)*o,out=Math.min(o,.2)*.85+wv+.05;if(ox>0)x=BX0-Math.min(ox,1)*(ox>=oz?out/Math.max(o,.01):.25);if(oz>0)z=(BZ0+BZ1)/2+sg*(bd/2+(oz>=ox?out:.12))}
  p.setXYZ(i,Math.min(x,BR-.03),y,z);u.setXY(i,(a+dr)/6.95,(b+3.48)/6.96)}
 g.computeVertexNormals();const dm=std('#f4f0e8',{map:dT,bumpMap:dT,bumpScale:.5,roughness:.95,side:2,envMapIntensity:.4});fin(dm,1,.14,.35,{s:7});dm.onBeforeCompile=s=>{s.uniforms.dent=dent;s.uniforms.pat=patA;s.uniforms.lump=lump;s.uniforms.dr_=drape;s.uniforms.hu_=huV;s.uniforms.huw=huW;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
${CREUX}uniform vec4 lump,dr_[8],hu_[8];uniform float huw;
float dH(vec2 p,float y0){float y=y0-(dent.w>.003?creux(p,y0):0.);
if(lump.w>0.){float m=0.,k=smoothstep(${(BY-.55).toFixed(2)},${(BY-.15).toFixed(2)},y0)*lump.w;for(int i=0;i<7;i++){vec3 a=dr_[i].xyz,b=dr_[i+1].xyz;vec2 e=b.xz-a.xz;float h=clamp(dot(p-a.xz,e)/max(dot(e,e),1e-4),0.,1.),r=mix(dr_[i].w,dr_[i+1].w,h),d=length(p-a.xz-e*h),t=1.-smoothstep(r*.72,r*.95+.52,d),u=max(0.,mix(a.y,b.y,h)+r-y0)*t*(.55+.45*t);m=max(m,u)+.06*min(m,u);}
m*=1.+.07*sin(p.x*9.+p.y*3.)*(1.-m)+.05*sin(p.y*13.-p.x*4.);y+=m*k;}
if(huw>0.){float m=0.;for(int j=0;j<2;j++)for(int i=0;i<3;i++){vec4 A=hu_[j*4+i],B=hu_[j*4+i+1];if(A.w<=0.)continue;vec2 e=B.xz-A.xz;float h=clamp(dot(p-A.xz,e)/max(dot(e,e),1e-4),0.,1.),r=mix(A.w,B.w,h),d=length(p-A.xz-e*h),t=1.-smoothstep(r+.45,r+1.35,d);m=max(m,max(0.,mix(A.y,B.y,h)+r+.05-y0)*t);}y+=m*(1.+.06*sin(p.x*7.+p.y*2.))*smoothstep(${(BY-.55).toFixed(2)},${(BY-.15).toFixed(2)},y0);}return y;}
float tireX(vec3 w){if(huw<=0.)return 0.;float m=0.;for(int j=0;j<2;j++){vec4 A=hu_[j*4];if(A.w>0.)m=max(m,1.-smoothstep(1.5,2.5,abs(w.z-A.z)));}return .8*huw*m*smoothstep(${(XE-2.6).toFixed(2)},${(XE-.1).toFixed(2)},w.x)*smoothstep(${(BY-.5).toFixed(2)},${(BY-.1).toFixed(2)},w.y);}`).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
vec3 wq=(modelMatrix*vec4(position,1.)).xyz;wq.x+=tireX(wq);float h0=dH(wq.xz,wq.y);if(lump.w>0.||huw>0.||dent.w>.003){float e=.045;objectNormal=normalize(objectNormal*sign(objectNormal.y+1e-5)-vec3((dH(wq.xz+vec2(e,0.),wq.y)-h0)/e,0.,(dH(wq.xz+vec2(0.,e),wq.y)-h0)/e))*sign(objectNormal.y+1e-5);}`).replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 w_=(modelMatrix*vec4(position,1.)).xyz;float tx_=tireX(w_);transformed.x+=tx_;transformed.y=dH(w_.xz+vec2(tx_,0.),w_.y);}')};dm.customProgramCacheKey=()=>'dentDrap2';creuse(dm,.02);const d=add(g,dm);d.frustumCulled=false;
 // le drap-housse et deux oreillers dépassent : c'est par là qu'il se glisse
 add(soft(bw-.16,.46,bd-.12,.14,{wr:.012,dn:9}),std('#e9e3d7',{roughness:1}),(BX0+BR)/2,1.885,(BZ0+BZ1)/2);
 const pT=photo('duvet',.24,.24),pm_=std('#f1ece2',{map:pT,bumpMap:pT,bumpScale:.4,roughness:.95,envMapIntensity:.4});creuse(fin(pm_,1,.14,.35,{s:7}),.018);for(const s of[-1,1]){const o=add(soft(1.5,.36,2.5,.16,{puff:.1,wr:.03}),pm_,BR-.84,2.36,(BZ0+BZ1)/2+s*1.8);o.rotation.set(0,s*.05,.1)}}
solid(BX0-.12,BR,.9,BY-.02,BZ0-.12,BZ1+.12);for(const x of[BX0+.5,BR-.5])for(const z of[BZ0+.5,BZ1-.5])post(x,z,.17,.9);PLA.push([BX0+.1,BR,BZ0+.1,BZ1-.1,.9]);
// fauteuil scandinave
const AC={x:-6.45,z:-20.55,a:.95};
{const g=new THREE.Group();g.position.set(AC.x,0,AC.z);g.rotation.y=AC.a;scene.add(g);const wd=std('#d9b594',{roughness:.45,map:grain(26,45,36,.4,.4)}),fa=std('#c9c6bc',{roughness:1,bumpMap:wb,bumpScale:1.4}),pi=std('#dedbd2',{roughness:1});creuse(fa,.012);
 for(const s of[-1,1]){tube([[s*1.08,2.35,.95],[s*1.1,1.4,.9],[s*1.12,.02,1.0]],.07,wd,g,30);tube([[s*1.08,2.35,-.6],[s*1.08,1.3,-.85],[s*1.1,.02,-1.25]],.07,wd,g,30);const a=box(.24,.09,1.95,.04,s*1.1,2.4,.1,wd,g);a.rotation.x=-.05;bar(s*1.08-.05,s*1.08+.05,1.05,1.2,-.9,.9,wd,g)}
 bar(-1.05,1.05,1.05,1.2,.8,.9,wd,g);bar(-1.05,1.05,1.0,1.15,-.95,-.85,wd,g);
 const st=add(soft(1.95,.42,1.95,.12,{puff:.06,wr:.008}),fa,0,1.42,.08,g);st.rotation.x=-.07;piping(1.97,1.97,.13,.14,pi,st,.018);const bk=add(soft(1.9,2.3,.36,.14,{fz:.07,wr:.008}),fa,0,2.6,-1.05,g);bk.rotation.x=-.3;piping(1.92,2.32,.15,.1,pi,bk,.018).rotation.x=Math.PI/2}
solid(AC.x-1.5,AC.x-.4,1.7,3.6,AC.z-1.5,AC.z-.5,false);
solid(AC.x-1,AC.x+1,1.02,1.68,AC.z-1,AC.z+1);for(const[X,Z]of[[-1.12,1],[1.12,1],[-1.1,-1.25],[1.1,-1.25]])post(AC.x+X*Math.cos(AC.a)+Z*Math.sin(AC.a),AC.z-X*Math.sin(AC.a)+Z*Math.cos(AC.a),.08,2.3);PLA.push([-1.22,1.22,-1.25,1.2,.98,AC.x,AC.z,AC.a]);
// lampe serpentine et projecteur sur trépied
const B1=V(-6.75,5.0,-23.05),B2=V(3.7,5.15,-22.3);
{const pts=[];for(let i=0;i<=40;i++)pts.push([B1.x+Math.sin(i/40*15)*.13,.08+i/40*4.4,B1.z+Math.cos(i/40*15)*.03]);tube(pts,.05,blk,scene,200);add(cyl_(.42,.44,.09,40),blk,B1.x,.05,B1.z);add(cyl_(.09,.09,.3,16),blk,B1.x,4.6,B1.z)}
const bulb1=add(sph_(.27,32,24),new THREE.MeshStandardMaterial({color:'#fff3d6',emissive:'#ffd27a',roughness:.2}),B1.x,B1.y,B1.z);bulb1.castShadow=false;
let bulb2;{const g=new THREE.Group();g.position.copy(B2);g.rotation.y=-.75;g.rotateX(.1);scene.add(g);const dg=sph_(.8,48,24,0,Math.PI*2,0,Math.PI/2);dg.rotateX(-Math.PI/2);add(dg,std('#1a1a1d',{roughness:.45,side:THREE.FrontSide}),0,0,0,g);const di=add(dg.clone().scale(.97,.97,.97),std('#d9a53a',{metalness:.55,roughness:.4,side:THREE.BackSide,emissive:'#a86c10',emissiveIntensity:.5}),0,0,0,g);di.castShadow=false;const ri=add(tor_(.79,.02,10,60),blk,0,0,0,g);
 bulb2=add(sph_(.15,24,18),new THREE.MeshStandardMaterial({color:'#fff',emissive:'#fff0cf'}),0,.12,-.25,g);bulb2.castShadow=false;add(tor_(.92,.022,8,50,Math.PI),steel,0,0,-.1,g).rotation.z=Math.PI;
 add(cyl_(.05,.05,.6),blk,B2.x,B2.y-1.2,B2.z);for(let i=0;i<3;i++){const a=i*2.1+.4,L=3.85,l=add(new THREE.BoxGeometry(.13,L,.09),std('#151517',{roughness:.6}),B2.x+Math.cos(a)*.42,L/2,B2.z+Math.sin(a)*.42);l.rotation.set(Math.sin(a)*-.2,0,Math.cos(a)*.2,'XYZ')}}
solid(B2.x-.6,B2.x+.6,0,5.6,B2.z-.6,B2.z+.6);solid(B1.x-.4,B1.x+.4,0,5,B1.z-.4,B1.z+.4);solid(.2,3.1,0,3.2,ZB,ZB+.5);
// marine posée sur le radiateur
{const f=box(1.75,1.25,.05,.01,1.6,3.825,ZB+.3,std('#fff',{roughness:.4,map:tex(512,360,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d6b78');g.addColorStop(.42,'#a9b2b4');g.addColorStop(.43,'#29434f');g.addColorStop(1,'#132a33');c.fillStyle=g;c.fillRect(0,0,w,h);seed=12;for(let i=0;i<500;i++){c.fillStyle=`rgba(170,195,200,${sr()*.2})`;c.fillRect(sr()*w,h*.44+sr()*h*.56,10+sr()*30,1.5)}})}));f.rotation.x=-.13}

/* =============== CUISINE, ENTRÉE, SALLE DE BAIN =============== */
const XK=XL-.4,KX=-17.5,KZ0=.2,KZ1=8,KH=10,HX0=-26,HX1=-17.9,HZ0=3.9,HZ1=8.2,BZT=3.5,BZM=-3.5,BH=9.2;
const KO=[4.7,7.65],BDR=[-25.3,-22.9],KW=[-15.3,-11.2,1.9,8.3];
const kW=wallM(1,1);kW.color.set('#ece5d2');const hW=wallM(1,1);hW.color.set('#e6dfd6');
hole('x',XK,-1,KZ0,KZ1,ED[0],ED[1],0,8.6,kW);wq('z',KZ0,1,KX,XK,0,KH,kW);hole('z',KZ1,-1,KX,XK,KW[0],KW[1],KW[2],KW[3],kW);hole('x',KX,1,KZ0,KZ1,KO[0],KO[1],0,8.1,kW);
hole('x',HX1,-1,HZ0,HZ1,KO[0],KO[1],0,8.1,hW);wq('z',HZ1,-1,HX0,HX1,0,KH,hW);hole('x',HX0,1,HZ0,HZ1,4.75,7.5,0,8.2,hW);hole('z',HZ0,1,HX0,HX1,BDR[0],BDR[1],0,8,hW);
// carrelage gris pierre et frise métallique
const tileT=photo('tile',1,1,true,false);
const bTile=std('#fff',{map:tileT,bumpMap:photo('tileh',1,1,false,false),bumpScale:1.4,roughness:.36,envMapIntensity:.8}),tq0=creuse(fin(bTile,2,.14,.25,{uv:[6,6]}),.02),tq=(...a)=>{const o=wq(...a,bTile),u=o.geometry.attributes.uv,p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/4.8,(p.getY(i)+o.position.y)/4.8);return o};
tq('z',BZM,1,HX0,HX1,0,BH);tq('x',HX0,1,BZM,BZT,0,BH);tq('x',HX1,-1,BZM,BZT,0,BH);tq('z',BZT,-1,HX0,BDR[0],0,BH);tq('z',BZT,-1,BDR[1],HX1,0,BH);tq('z',BZT,-1,BDR[0],BDR[1],8,BH);
const chr=std('#c4c6c8',{metalness:1,roughness:.16,envMapIntensity:1.6});
bar(HX0,HX1,4.55,4.68,BZM,BZM+.015,chr);bar(HX0,HX0+.015,4.55,4.68,BZM,BZT,chr);bar(HX1-.015,HX1,4.55,4.68,BZM,BZT,chr);bar(BDR[1],HX1,4.55,4.68,BZT-.015,BZT,chr);
for(const[x0,x1,z0,z1,h]of[[KX,XK,KZ0,KZ1,KH],[HX0,HX1,HZ0,HZ1,KH],[HX0,HX1,BZM,BZT,BH]]){const c=add(new THREE.PlaneGeometry(x1-x0,z1-z0),cM,(x0+x1)/2,h,(z0+z1)/2);c.rotation.x=Math.PI/2;c.castShadow=false}
// sols : vinyle anthracite, carreaux d'ardoise
const pf=(x0,x1,z0,z1,m,s)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+x0)/s,(p.getY(i)+z0)/s);const o=add(g,m,(x0+x1)/2,.001,(z0+z1)/2);o.rotation.x=-Math.PI/2;o.castShadow=false};
const vin=std('#fff',{roughness:.4,envMapIntensity:.7,map:photo('vinyl',2.4,5),bumpMap:photo('vinyl',2.4,5,false),bumpScale:.35});fin(vin,2,.2,.3,{s:1.1});
creuse(vin,.011);pf(KX-.45,XK+.45,KZ0,KZ1,vin,6);pf(HX0,HX1+.05,HZ0-.45,HZ1,vin,6);
const sla=std('#fff',{roughness:.4,envMapIntensity:.7,map:photo('slate',1,1,true,false),bumpMap:photo('slate',1,1,false,false),bumpScale:.5});fin(sla,2,.2,.35,{s:1.1});
creuse(sla,.018);pf(HX0,HX1,BZM,BZT,sla,5);bar(BDR[0],BDR[1],0,.03,BZT-.05,HZ0+.02,blk);bar(XK-.02,XL+.02,0,.035,ED[0],ED[1],std('#7a5c44',{roughness:.55}));
// encadrements et plinthes
cas('x',XK,-1,ED[0],ED[1],8.6);for(const z of ED)bar(XK,XL,0,8.6,z-.03,z+.03);bar(XK,XL,8.55,8.62,ED[0],ED[1]);
for(const z of KO)bar(HX1-.08,KX+.08,0,8.1,z-.1,z+.1);bar(HX1-.08,KX+.08,8,8.2,KO[0]-.1,KO[1]+.1);for(const x of BDR)bar(x-.12,x+.12,0,8,BZT-.08,HZ0+.08);bar(BDR[0]-.12,BDR[1]+.12,7.95,8.12,BZT-.08,HZ0+.08);
skZ(KX,XK,KZ1,-1);skX(KZ0,ED[0]-.35,XK,-1);skZ(HX0,HX1,HZ1,-1);skZ(BDR[1]+.15,HX1,HZ0,1);skZ(HX0,BDR[0]-.15,HZ0,1);
walls.push(solid(KX,XK+.4,0,KH,KZ0-1,KZ0),solid(KX,KW[0],0,KH,KZ1,KZ1+1),solid(KW[1],XK+.4,0,KH,KZ1,KZ1+1),solid(KW[0],KW[1],0,KW[2],KZ1,KZ1+1),solid(KW[0],KW[1],KW[3],KH,KZ1,KZ1+1,false),solid(HX1,KX,0,KH,BZM,KO[0]),solid(HX1,KX,0,KH,KO[1],KZ1+1),solid(HX1,KX,8.1,KH,KO[0],KO[1],false),solid(HX0-.45,HX1,0,KH,HZ1,HZ1+1),solid(HX0-.45,HX0,0,KH,BZM-1,4.75),solid(HX0-.45,HX0,0,KH,7.5,HZ1+1),solid(HX0-.45,HX0,8.2,KH,4.75,7.5,false),solid(HX0,BDR[0],0,KH,BZT,HZ0),solid(BDR[1],HX1,0,KH,BZT,HZ0),solid(BDR[0],BDR[1],8,KH,BZT,HZ0,false),solid(HX0-1,HX1+1,0,KH,BZM-1,BZM));

/* --- cuisine --- */
const lacq=std('#efeee6',{roughness:.4,envMapIntensity:.6}),rib=std('#f1f0e8',{roughness:.42,bumpScale:2.4,bumpMap:tex(256,256,(c,w,h)=>{seed=71;c.fillStyle='#808080';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=6){c.strokeStyle='#dadada';c.lineWidth=3.2;c.beginPath();const a=sr()*2;for(let x=0;x<=w;x+=16)c.lineTo(x,y+Math.sin(x/w*6.283*2+a)*1.6);c.stroke()}},1,1,false)}),top_=std('#7f8487',{roughness:.45,map:tex(256,256,(c,w,h)=>{seed=72;c.fillStyle='#dcdcdc';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=`rgba(${sr()>.5?'255,255,255':'60,60,60'},.13)`;c.beginPath();c.ellipse(sr()*w,sr()*h,2+sr()*16,1+sr()*7,sr()*3,0,7);c.fill()}})}),inox=std('#c3c5c5',{metalness:.62,roughness:.38,envMapIntensity:1.5}),wap=std('#f3f3f1',{roughness:.3});
const CY=3.45,cF=KX+2.4,cS=KZ0+2.4;
const grip=(x,y,z,l,ax)=>{const m=std('#8c8e90',{metalness:.9,roughness:.35});ax=='x'?box(l,.15,.05,.015,x,y,z,m):box(.05,.15,l,.015,x,y,z,m);ax=='x'?box(l-.08,.08,.055,.01,x,y-.01,z,blk):box(.055,.08,l-.08,.01,x,y-.01,z,blk)};
// meubles bas : tiroirs, évier, lave-linge
const EV={x0:-16.98,x1:-15.55,z0:1.85,z1:3.17,y:CY-.7,jx:-16.72,jz:2.2}; // cuve de l'évier
bar(KX,cF-.12,.57,CY-.86,cS,4.35,lacq);bar(KX,cF-.12,CY-.87,CY-.12,EV.z1+.13,4.35,lacq);bar(cF-.17,cF-.12,CY-.87,CY-.12,cS,EV.z1+.14,lacq);bar(KX,cF-.4,.0,.56,3.08,4.25,std('#5d5f60',{roughness:.6}));bar(-15.22,-14.99,.57,CY-.13,2.34,2.62,lacq);
{const n=std('#0d0d0e',{roughness:1,envMapIntensity:.15});bar(KX+.01,-15.01,.95,.97,KZ0+.02,2.56,n);bar(KX+.01,KX+.03,0,.95,KZ0,3.08,n);bar(KX,-15.01,0,.95,KZ0+.01,KZ0+.03,n);bar(KX,cF-.4,0,.56,3.05,3.075,n);bar(KX,cF-.13,.555,.568,2.58,3.08,n);bar(-15.02,-15.005,0,.95,KZ0,2.44,n);bar(KX,-15.75,.004,.008,KZ0,2.5,n)}
for(let i=0;i<5;i++){const y=.58+i*.548;box(.09,.53,.98,.015,cF-.07,y+.265,3.86,rib);grip(cF-.01,y+.42,3.86,.55,'z')}
for(const[y,h]of[[.58,1.32],[1.91,1.4]]){box(.09,h-.02,.7,.015,cF-.07,y+h/2,3.0,rib);grip(cF-.01,y+h-.16,3.0,.6,'z')}
{const b=(a,c,d,e)=>add(new THREE.BoxGeometry(c-a,.13,e-d),top_,(a+c)/2,CY-.065,(d+e)/2),m=.02;b(KX,cF,KZ0,EV.z0-m);b(KX,cF,EV.z1+m,4.45);b(KX,EV.x0-m,EV.z0-m,EV.z1+m);b(EV.x1+m,cF,EV.z0-m,EV.z1+m)}bar(cF,-12.55,CY-.13,CY,KZ0,cS+.02,top_);bar(-12.66,-12.55,0,CY-.13,KZ0,cS,lacq);
// évier en résine crème : rebord arrondi, cuve profonde, égouttoir creusé
{const RZ=(x0,x1,z0,z1,d,rad)=>{const o=[],q=Math.max(.03,rad),a=x0+d,b=x1-d,c=z0+d,e=z1-d;for(const[X,Z,t]of[[b-q,e-q,0],[a+q,e-q,1],[a+q,c+q,2],[b-q,c+q,3]])for(let i=0;i<=10;i++){const u=(t+i/10)*Math.PI/2;o.push([X+q*Math.cos(u),Z+q*Math.sin(u)])}return o};
 const loft=(R_,prof,rad,m,out)=>{const P=[],U=[],I=[],n=44;for(const[d,y,k]of prof)for(const[x,z]of RZ(...R_,d,rad+(k??0)-(out?d:0)))P.push(x,CY+y,z),U.push((x-R_[0])/(R_[1]-R_[0]),(z-R_[2])/(R_[3]-R_[2]));for(let a=0;a<prof.length-1;a++)for(let i=0;i<n;i++){const j=(i+1)%n,A=a*n+i,B=a*n+j,C=A+n,E=B+n;out?I.push(A,C,B,B,C,E):I.push(A,B,C,B,E,C)}
  if(!out){const c=P.length/3,L=(prof.length-1)*n;P.push((R_[0]+R_[1])/2,CY+prof.at(-1)[1]-(prof.dn||0),(R_[2]+R_[3])/2);U.push(.5,.5);for(let i=0;i<n;i++)I.push(L+i,L+(i+1)%n,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return add(g,m)};
 const res=std('#ebe4d4',{roughness:.42,side:2}),cuve=std('#ffffff',{roughness:.46,side:2,map:tex(512,512,(c,w,h)=>{seed=91;c.fillStyle='#ebe4d4';c.fillRect(0,0,w,h);const k=c.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.52);k.addColorStop(0,'rgba(203,170,122,.42)');k.addColorStop(.6,'rgba(214,190,150,.26)');k.addColorStop(1,'rgba(235,228,212,0)');c.fillStyle=k;c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.strokeStyle=`rgba(110,104,98,${.05+sr()*.13})`;c.lineWidth=.5+sr();const x=90+sr()*330,y=90+sr()*330,a=sr()*6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*20,y+Math.sin(a)*20+6,x+Math.cos(a)*(20+sr()*40),y+Math.sin(a)*(20+sr()*40));c.stroke()}})});
 const O=[-17.22,-15.33,.95,3.36],B=[EV.x0,EV.x1,EV.z0,EV.z1],E=[-16.98,-15.55,1.1,1.68];
 const sh=new THREE.Shape(RZ(...O,.03,.13).map(p=>new THREE.Vector2(p[0],-p[1])));for(const[q,rd]of[[B,.17],[E,.1]])sh.holes.push(new THREE.Path(RZ(...q,0,rd).map(p=>new THREE.Vector2(p[0],-p[1]))));const tg=new THREE.ShapeGeometry(sh);tg.rotateX(-Math.PI/2);add(tg,res,0,CY+.055,0);
 loft(O,[[0,0],[0,.03],[.008,.046],[.03,.055]],.16,res,true);
 const pf=[[0,.055],[.012,.05],[.026,.034],[.036,0],[.05,-.3],[.066,-.55],[.09,-.63],[.14,-.68],[.21,-.697],[.3,-.7]];pf.dn=.02;loft(B,pf,.17,cuve);
 const pe=[[0,.055],[.012,.05],[.03,.036],[.06,.03]];loft(E,pe,.1,res);for(let i=0;i<7;i++)box(1.12,.018,.03,.008,-16.26,CY+.036,1.17+i*.073,res);
 // bonde inox à panier et trop-plein
 const bx=(B[0]+B[1])/2,bz=(B[2]+B[3])/2,by=CY-.712;const a=add(tor_(.15,.02,12,48),inox,bx,by+.004,bz);a.rotation.x=Math.PI/2;add(cyl_(.15,.15,.012,40),inox,bx,by-.004,bz);add(cyl_(.115,.1,.02,36),std('#8f9191',{metalness:.8,roughness:.4}),bx,by+.008,bz);for(let i=0;i<18;i++){const u=i/18*6.283,k=box(.045,.006,.009,.002,bx+Math.cos(u)*.078,by+.02,bz+Math.sin(u)*.078,blk);k.rotation.y=-u}add(cyl_(.022,.028,.03,18),chr,bx,by+.028,bz);
 const tp=add(tor_(.05,.011,10,30),chr,bx+.12,CY-.2,B[2]+.052);const td=add(cyl_(.045,.045,.01,24),blk,bx+.12,CY-.2,B[2]+.05);td.rotation.x=Math.PI/2;box(.075,.012,.012,.004,bx+.12,CY-.2,B[2]+.058,chr);
 // mitigeur : corps rond, bec court, large manette
 const fx=-17.1,fz=2.0,y=CY+.055;add(cyl_(.09,.1,.04,28),chr,fx,y+.02,fz);add(cyl_(.078,.082,.5,30),chr,fx,y+.26,fz);add(cyl_(.084,.08,.13,30),chr,fx,y+.57,fz);const dx=EV.jx-fx,dz=EV.jz-fz,L=Math.hypot(dx,dz),sp=box(L+.06,.1,.115,.045,(fx+EV.jx)/2,y+.335,(fz+EV.jz)/2,chr);sp.rotation.set(0,-Math.atan2(dz,dx),-.1,'YXZ');add(cyl_(.05,.047,.12,24),chr,EV.jx,y+.26,EV.jz);const lv=add(sph_(.1,28,18),chr,fx+.13,y+.665,fz+.07);lv.scale.set(2.5,.34,.85);lv.rotation.set(0,-Math.atan2(dz,dx),.12,'YXZ');
 // pot à couverts, deux éponges, distributeur
 {const px=-17.33,pz=2.42;add(cyl_(.125,.12,.27,30),std('#3f6257',{roughness:.45}),px,CY+.245,pz);add(cyl_(.12,.112,.11,30),std('#e9e2d2',{roughness:.5}),px,CY+.055,pz);for(let i=0;i<7;i++){const u=i*.9,k=add(cyl_(.009,.011,.34+(i%3)*.05,8),i==3?std('#d8437c'):i==5?std('#28356b'):chr,px+Math.cos(u)*.06,CY+.48,pz+Math.sin(u)*.06);k.rotation.set(Math.sin(u)*.2,0,-Math.cos(u)*.2);if(i%2==0){const c=add(sph_(.034,14,10),chr,px+Math.cos(u)*.1,CY+.68+(i%3)*.025,pz+Math.sin(u)*.1);c.scale.set(.9,1.5,.35)}}const w=box(.05,.55,.03,.012,px+.02,CY+.58,pz-.08,std('#7a3f22',{roughness:.6}));w.rotation.set(-.35,.3,.12)}
 const ep=(x,z,ry,vert)=>{const g=new THREE.Group();g.position.set(x,CY+.055,z);g.rotation.y=ry;scene.add(g);const s=new THREE.Shape();s.moveTo(-.15,-.09);s.quadraticCurveTo(-.05,-.05,.0,-.085);s.quadraticCurveTo(.07,-.11,.15,-.08);s.lineTo(.15,.085);s.quadraticCurveTo(.06,.05,0,.085);s.quadraticCurveTo(-.07,.11,-.15,.08);s.lineTo(-.15,-.09);const f=(d,y,c)=>{const e=new THREE.ExtrudeGeometry(s,{depth:d,bevelSize:.006,bevelThickness:.006,bevelSegments:3,curveSegments:10});e.rotateX(-Math.PI/2);add(e,std(c,{roughness:1}),0,y,0,g)};f(.055,.006,'#d9b45c');if(vert)f(.018,.07,'#2f5a45')};ep(-16.72,1.765,.25,1);ep(-16.32,1.77,-.1,0);
 // deux assiettes blanches festonnées qui sèchent
 for(let q=0;q<2;q++){const g=lat_([[0,.02],[.24,.02],[.27,.035],[.44,.085],[.452,.095],[.44,.1],[.26,.052],[.23,.038],[0,.038]].map(a=>new THREE.Vector2(...a)),96),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),d=Math.hypot(X,Z),u=Math.atan2(Z,X),k=1+.035*smoothstep(d,.3,.44)*Math.pow(Math.abs(Math.cos(u*4)),.6);p.setX(i,X*k);p.setZ(i,Z*k)}g.computeVertexNormals();const m=add(g,std('#f3f0e8',{roughness:.18,side:2}),-16.7,CY+.62,1.02+q*.17);m.rotation.set(Math.PI/2-.2,0,0)}}
box(2.3,3.28,2.2,.05,-13.85,1.66,KZ0+1.15,wap);{const z=KZ0+2.27;box(2.24,.52,.03,.01,-13.85,2.98,z,std('#e9eaea',{roughness:.3}));const d=add(tor_(.72,.11,16,60),std('#f7f7f6',{roughness:.22}),-13.8,1.72,z);const g=add(sph_(.62,40,16,0,6.3,0,1),std('#25282b',{roughness:.12,envMapIntensity:1.5}),-13.8,1.72,z-.3);g.rotation.x=Math.PI/2;box(.16,.42,.12,.04,-13.12,1.7,z+.07,wap);for(const[x,r]of[[-14.0,.1],[-13.55,.1],[-13.25,.05],[-13.1,.05]]){const k=add(cyl_(r,r,.09,20),wap,x,2.98,z+.05);k.rotation.x=Math.PI/2}box(.24,.14,.02,.005,-13.82,3.06,z+.03,blk);box(.6,.28,.02,.005,-14.6,2.98,z+.02,std('#dcdfe2'))}
// crédence, plaque, électroménager
bar(KX+.01,KX+.03,CY,5.8,KZ0,4.35,inox);bar(KX,-10.1,CY,6.1,KZ0+.01,KZ0+.03,inox);
box(1.35,.04,1.55,.01,-14.05,CY+.02,1.35,std('#0b0b0d',{roughness:.12,envMapIntensity:1.4}));for(const z of[.95,1.75]){const r=add(tor_(.27,.008,6,40),std('#55565a'),-14.15,CY+.042,z);r.rotation.x=Math.PI/2}
{box(.55,.95,.75,.1,-15.05,CY+.5,.75,blk);box(.55,.12,.55,.05,-15.05,CY+.07,1.25,blk);box(.4,.12,.4,.05,-15.05,CY+.83,1.2,blk);
 const w=std('#141416',{metalness:.5,roughness:.4});for(let i=0;i<7;i++)tube([[KX+.4,CY+.57,.8+i*.14],[KX+.4,CY+.1,.8+i*.14],[KX+1.1,CY+.1,.8+i*.14],[KX+1.1,CY+.57,.8+i*.14]],.014,w,scene,20,0);for(const y of[.1,.34,.57])tube([[KX+.4,CY+y,.77],[KX+1.1,CY+y,.77],[KX+1.1,CY+y,1.67],[KX+.4,CY+y,1.67],[KX+.4,CY+y,.77]],.017,w,scene,40,0)}
// meubles hauts
box(1.35,2.6,1.35,.015,KX+.68,7.05,3.6,rib);box(1.35,2.6,1.05,.015,KX+.68,7.05,2.38,rib);box(1.4,2.62,2.5,.01,KX+.64,7.05,3.0,lacq);
{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(2.6,0);s.lineTo(2.6,-1.38);s.lineTo(1.38,-1.62);s.lineTo(0,-1.62);const g=new THREE.ExtrudeGeometry(s,{depth:2.6,bevelEnabled:false});g.rotateX(-Math.PI/2);add(g,lacq,KX,5.75,KZ0);const a=Math.atan2(1.22,.24);const p=box(1.24,2.56,.04,.01,KX+1.99,7.05,KZ0+1.52,rib);p.rotation.y=.19}
box(2.3,1.45,1.35,.015,-13.75,7.6,KZ0+.68,lacq);box(2.26,1.42,.05,.01,-13.75,7.6,KZ0+1.38,rib);grip(-13.75,7.02,KZ0+1.42,1.6,'x');for(const z of[3.6,2.38])grip(KX+1.37,5.86,z,.7,'z');
// ce qui s'entasse au-dessus
const bottle=(x,y,z,r,h,col,cap,o={},par=scene)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);add(lat_([[0,0],[r,0],[r*1.02,h*.06],[r,h*.62],[r*.85,h*.74],[r*.36,h*.84],[r*.34,h*.9],[0,h*.9]].map(a=>new THREE.Vector2(...a)),24),std(col,{roughness:.3,...o}),0,0,0,g);add(cyl_(r*.4,r*.4,h*.11,16),std(cap,{roughness:.4}),0,h*.94,0,g);return g};
const bowlG=(r,h,t=.02)=>{const p=[[0,0],[r*.42,0],[r*.45,.015]];for(let i=0;i<=22;i++){const u=i/22;p.push([r*(.45+.55*Math.sin(u*Math.PI/2)**.8),.015+h*(1-Math.cos(u*Math.PI/2))**.92*.985])}for(let i=22;i>=0;i--){const u=i/22;p.push([Math.max(0,r*(.45+.55*Math.sin(u*Math.PI/2)**.8)-t),t+.01+h*(1-Math.cos(u*Math.PI/2))**.92*.96])}p.push([0,t+.01]);return lat_(p.map(a=>new THREE.Vector2(...a)),52)};
{const pl=std('#f0efe8',{roughness:.5,side:2}),cl=new THREE.MeshPhysicalMaterial({color:'#dfe6e8',transparent:true,opacity:.28,roughness:.15,depthWrite:false});add(bowlG(.68,.62),pl,KX+.75,8.37,3.1);const b2=add(bowlG(.7,.68),pl,KX+.75,8.86,3.05);b2.rotation.z=.12;box(.8,.55,.62,.05,KX+.7,8.62,3.95,pl);
 bottle(KX+.8,8.36,2.1,.2,.95,'#dfeaf3','#2b6fc2');bottle(KX+.7,8.36,1.7,.09,.7,'#cfd6dc','#8aa8d8');for(let i=0;i<4;i++)bottle(KX+1.0+i*.24,8.37,.7+(i%2)*.18,.11,.95,'#a9cbe0','#3c74c0',{transparent:true,opacity:.55});box(.28,.6,.2,.01,KX+1.0,8.67,1.25,std('#d9b13a'));
 for(const[x,w,h]of[[-14.35,1.2,.85],[-13.1,1.35,1.25]]){box(w,h,1.1,.05,x,8.34+h/2,KZ0+.75,cl);seed=x*-7|0;for(let i=0;i<14;i++)box(.2+sr()*.16,.2+sr()*.22,.2,.04,x+(sr()-.5)*(w-.4),8.5+sr()*(h-.4),KZ0+.45+sr()*.6,std(['#c2372c','#e2c04a','#7da34a','#d9cdb4','#a86a3c','#e8e2d2'][sr()*6|0],{roughness:.6}))}}
// réfrigérateur, tablette, mini-four, poubelle
{const x=-11.35,z=KZ0+1.2;box(2.25,3.75,2.25,.07,x,1.95,z,wap);box(2.25,1.75,2.25,.07,x,4.74,z,wap);bar(x-1.05,x+1.05,3.83,3.88,z,z+1.1,std('#8d8f90'));const f=z+1.14;seed=83;
 for(let i=0;i<17;i++){const c=['#c8a23a','#256d72','#b7402f','#1d1f24','#5c7fc0','#d97fae','#6f8f45','#e6dfcf'][sr()*8|0],X=x-.95+sr()*1.9,Y=4.08+sr()*1.3,r=.07+sr()*.12;const m=std(c,{roughness:.5});const k=sr()>.45?box(r*2.2,r*1.6,.02,.008,X,Y,f+i*.0022,m):add(cyl_(r,r,.02,22),m,X,Y,f+i*.0022);if(k.geometry.type=='CylinderGeometry')k.rotation.x=Math.PI/2;else k.rotation.z=(sr()-.5)*.6}
 box(2.55,.13,2.5,.01,x-.05,6.12,z+.05,top_);box(1.9,1.25,1.5,.09,x+.1,6.82,z-.1,std('#e9e8e4',{roughness:.35}));box(1.35,.8,.04,.02,x-.1,6.85,z+.66,std('#1b1d20',{roughness:.1,envMapIntensity:1.4}));const hb=box(1.3,.05,.06,.02,x-.1,7.32,z+.72,chr);bottle(x-1.12,6.19,z-.75,.13,.5,'#b98d4e','#8b2a22');box(1.7,.07,1.3,.03,x+.1,7.49,z-.1,std('#b5804a'));{const pr=[[0,0],[.42,0],[.52,.14],[.535,.14],[.43,-.015],[0,-.015]].map(a=>new THREE.Vector2(a[0],a[1]+.02));add(lat_(pr,48),std('#1b1b1d',{roughness:.45,side:2}),-14.15,CY+.045,.98);const h=box(.62,.05,.1,.02,-14.88,CY+.17,.98,blk);h.rotation.z=-.08}}
{const tx=-9.95,tz=3.25;const b=add(cyl_(.72,.58,2.0,4,1),std('#141415',{roughness:.5}),tx,1.0,tz);b.rotation.y=Math.PI/4;const gr=std('#a3a5a6',{roughness:.5});const h=add(cyl_(.7,.8,.42,4,1,true),std('#a3a5a6',{roughness:.5,side:2}),tx,2.2,tz);h.rotation.y=Math.PI/4;box(1.15,.06,.22,.02,tx,2.4,tz-.42,gr);const bg=add(cyl_(.62,.7,.3,20,1,true),std('#2c4f7c',{side:2,roughness:.3}),tx,2.12,tz);const fl=box(.32,.9,.06,.02,tx+.1,2.75,tz-.1,std('#2b2c2e'));fl.rotation.x=-.4}
// ampoule nue suspendue
const KB=V(-13.6,8.0,4.0);tube([[KB.x,KH,KB.z],[KB.x,KB.y+.35,KB.z]],.02,std('#9a958c'));add(cyl_(.1,.1,.3,16),std('#e8e4d8'),KB.x,KB.y+.25,KB.z);const kbulb=add(sph_(.17,24,18),new THREE.MeshStandardMaterial({color:'#fff6e0',emissive:'#ffd27a',roughness:.3}),KB.x,KB.y,KB.z);kbulb.castShadow=false;
windowAt('k',KW,KZ1,-1,3,[80,80]);{const rd=add(cyl_(.025,.025,4.2),steel,-13.25,8.15,KZ1-.14);rd.rotation.z=Math.PI/2}
for(const x of[-14.25,-12.2]){Cloth(x,1.7,KZ1-.17,8.1,std('#f3eee0',{side:2,roughness:.95,transparent:true,opacity:.78}),22,24,'k',1.0);cloths.at(-1).rail=[-15.3,-11.2];cloths.at(-1).leg=1.5}
solid(KX,cF,0,CY-.72,KZ0,4.45);solid(KX,cF,CY-.72,CY,KZ0,EV.z0);solid(KX,cF,CY-.72,CY,EV.z1,4.45);solid(KX,EV.x0,CY-.72,CY,EV.z0,EV.z1);solid(EV.x1,cF,CY-.72,CY,EV.z0,EV.z1);solid(cF,-12.55,0,CY,KZ0,cS+.02);solid(-12.5,-10.15,0,7.5,KZ0,KZ0+2.35);solid(-10.6,-9.3,0,2.4,2.6,3.95);
solid(KX,KX+1.4,5.75,8.4,KZ0,4.3,false);solid(KX,-12.6,6.9,8.4,KZ0,KZ0+1.4,false);solid(KX,KX+.55,CY,CY+.9,.3,1.4,false);solid(-15.35,-14.75,CY,CY+1,.35,1.5,false);
// double gamelle (posée contre le meuble)
{const m=std('#b3aea6',{roughness:.45});for(const x of[-17.0,-16.35]){add(lat_([[.4,0],[.36,.06],[.3,.26],[.26,.3],[.23,.28],[.2,.1],[0,.09]].map(a=>new THREE.Vector2(...a)),36),m,x,0,4.86).castShadow=true}box(.5,.12,.5,.05,-16.68,.07,4.86,m)}

/* --- entrée --- */
const hall=std('#ebe4e2',{roughness:.5});
{const X=HX0;for(const[a,b,c,d]of[[4.4,4.68,0,8.5],[7.57,7.85,0,8.5],[4.4,7.85,8.25,8.55]])bar(X,X+.2,c,d,a,b,white)}// la porte elle-même s'ouvre sur l'immeuble : voir palier.js
// patère, veste marine, casquette, compteurs
{const z=HZ1;box(1.9,.55,.12,.03,-19.9,7.15,z-.08,std('#a07a5a',{map:grain(24,30,55,.4,.4),roughness:.7}));for(const x of[-20.6,-19.9,-19.2]){tube([[x,7.15,z-.12],[x,7.2,z-.4],[x,7.45,z-.62]],.028,blk,scene,24);const b=add(sph_(.085,18,14),std('#efe8d6',{roughness:.2}),x,7.5,z-.66);b.scale.y=1.2;tube([[x,7.1,z-.12],[x,6.85,z-.35],[x,6.98,z-.5]],.026,blk,scene,20);add(sph_(.07,16,12),std('#efe8d6',{roughness:.2}),x,7.0,z-.52)}
 const g=cyl_(.2,.62,4.6,60,40,false),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/4.6+.5,x=p.getX(i),Z=p.getZ(i),a=Math.atan2(Z,x),bul=1+.42*Math.sin(Math.min(1,(1-y)*1.15)*2.6)*(y<.98?1:0),f=1+.1*Math.sin(a*7+y*4)*(1-y)+.05*Math.sin(a*13+y*9);p.setXYZ(i,x*bul*f,p.getY(i),Z*bul*f*.55)}g.computeVertexNormals();add(g,std('#141a2c',{roughness:.6,envMapIntensity:.7}),-19.95,5.05,z-.68);add(cyl_(.16,.2,.6,20),std('#0e0f14',{roughness:.7}),-19.8,2.6,z-.62);
 const cap=add(sph_(.34,24,14,0,6.3,0,1.6),std('#b8ab98',{side:2,roughness:.9}),-20.75,6.55,z-.42);cap.rotation.x=1.3;
 box(.62,.95,.36,.04,-22.6,6.9,z-.18,std('#e9ebe6',{roughness:.4}));box(.6,.95,.12,.03,-22.6,6.9,z-.4,std('#b9d532',{roughness:.45}));box(.3,.2,.02,.005,-22.6,7.05,z-.47,std('#cfd8c8'));box(.42,.85,.3,.02,-22.6,5.75,z-.15,blk);box(.1,.12,.06,.01,-22.6,5.8,z-.32,std('#e0672a'));box(.75,.95,.3,.05,-22.6,4.6,z-.15,wap);box(.6,.2,.04,.01,-22.6,4.6,z-.31,std('#9aa0a4'));for(let i=0;i<8;i++)box(.045,.1,.04,.006,-22.86+i*.074,4.62,z-.34,blk)}
// étagère à chaussures
{const pw=std('#efeee9',{roughness:.45}),Z=7.72;for(const x of[-20.85,-18.75]){const s=new THREE.Shape();s.moveTo(-.48,0);s.lineTo(-.4,.12);s.lineTo(-.42,1.45);s.lineTo(-.5,1.5);s.quadraticCurveTo(-.3,2.05,0,2.05);s.quadraticCurveTo(.3,2.05,.5,1.5);s.lineTo(.42,1.45);s.lineTo(.4,.12);s.lineTo(.48,0);s.lineTo(.3,0);s.lineTo(.24,.14);s.lineTo(-.24,.14);s.lineTo(-.3,0);for(const[a,b]of[[.26,.72],[.86,1.32]]){const h=new THREE.Path();h.moveTo(-.28,a);h.lineTo(.28,a);h.lineTo(.28,b);h.lineTo(-.28,b);s.holes.push(h)}const h=new THREE.Path();h.absellipse(0,1.68,.26,.14,0,7);s.holes.push(h);const g=new THREE.ExtrudeGeometry(s,{depth:.1,bevelSize:.012,bevelThickness:.012,bevelSegments:4});g.rotateY(Math.PI/2);add(g,pw,x-.05,0,Z)}
 for(const y of[.22,.8,1.42])for(const z of[-.3,0,.3]){const r=add(cyl_(.028,.028,2.1,10),pw,-19.8,y,Z+z);r.rotation.z=Math.PI/2}
 const shoe=(x,y,z,ry,col,sole,kind)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);const S=(l,w)=>{const s=new THREE.Shape();s.moveTo(-l/2,0);s.bezierCurveTo(-l/2,w*.62,-l*.1,w*.42,l*.12,w*.5);s.bezierCurveTo(l*.5,w*.62,l*.55,-w*.5,l*.12,-w*.5);s.bezierCurveTo(-l*.1,-w*.4,-l/2,-w*.62,-l/2,0);return s};const so=new THREE.ExtrudeGeometry(S(1.12,.42),{depth:.09,bevelSize:.015,bevelThickness:.015,bevelSegments:4});so.rotateX(-Math.PI/2);add(so,std(sole,{roughness:.8}),0,0,0,g);
  const m=std(col,{roughness:kind=='boot'?.38:.8,side:2});if(kind=='sandal'||kind=='slide'){const st=(x0,w)=>{const q=cyl_(.23,.25,w,24,1,true,-Math.PI/2,Math.PI);q.rotateZ(Math.PI/2);q.rotateX(0);const o=add(q,m,x0,.09,0,g);o.rotation.x=Math.PI/2-Math.PI/2;o.scale.set(1,.85,1);return o};kind=='slide'?st(.2,.42):(st(.24,.14),st(.02,.14))}
  else{const u=sph_(.5,28,18),p=u.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),y=p.getY(i),b=p.getZ(i);p.setXYZ(i,a*1.08,Math.max(0,y+.5)*(a<0?.52:.52-.36*a)*1.0,b*.4)}u.computeVertexNormals();add(u,m,0,.09,0,g);const sh=add(cyl_(.19,.21,kind=='boot'?.62:.18,24,1,true),m,-.27,kind=='boot'?.72:.52,0,g);sh.scale.x=1.25;if(kind=='boot'){box(.2,.42,.42,.05,-.24,.62,0,std('#0a0a0b',{roughness:.95}),g);tube([[-.5,.98,0],[-.55,1.15,0],[-.48,1.02,0]],.025,blk,g,16)}else for(let i=0;i<4;i++)box(.03,.02,.24,.008,.02+i*.08,.5-i*.055,0,std('#c9c2b4'),g)}return g};
 shoe(-19.35,1.47,7.55,1.45,'#17171a','#0d0d0e','boot');shoe(-19.0,1.47,7.6,1.6,'#17171a','#0d0d0e','boot');shoe(-20.45,1.47,7.55,1.35,'#6e3d1e','#2a1a12','sandal');shoe(-20.0,1.47,7.6,1.5,'#6e3d1e','#2a1a12','sandal');shoe(-20.3,.84,7.6,-1.5,'#a9a49a','#d8cdb4','snk');shoe(-19.75,.84,7.55,-1.65,'#a9a49a','#d8cdb4','snk');
 globalThis.mkShoe=shoe;globalThis.mkSlide=(x,z,ry)=>shoe(x,0,z,ry,'#e9e2cd','#e9e2cd','slide')}
const mkSlide=globalThis.mkSlide,mkShoe=globalThis.mkShoe;delete globalThis.mkSlide;delete globalThis.mkShoe;
solid(-20.95,-18.6,0,1.5,7.2,8.2);
// tour de jeu orange à étages : les balles tournent quand Boba les frappe
const TWR={x:-23.4,z:7.35,b:[]};{const o=new THREE.MeshPhysicalMaterial({color:'#f6cf16',roughness:.3,transparent:true,opacity:.93});for(let i=0;i<3;i++){const R=.6-i*.13,y=.06+i*.24;for(const[r,yy]of[[R,y],[R*.93,y+.17]]){const t=add(tor_(r,.035,10,50),o,TWR.x,yy,TWR.z);t.rotation.x=Math.PI/2}add(cyl_(R*.62,R*.7,.2,40,1,true),std('#e6b90a',{side:2,roughness:.35}),TWR.x,y+.1,TWR.z);const d=add(new THREE.RingGeometry(R*.6,R,40),std('#f7d63a',{side:2,roughness:.35}),TWR.x,y,TWR.z);d.rotation.x=-Math.PI/2;const b=add(sph_(.075,18,14),std(['#e23a6a','#3aa0e2','#5ec24a'][i],{roughness:.3}),0,y+.09,0);TWR.b.push({m:b,R:R*.81,y:y+.09,a:i*2,w:0})}}
solid(TWR.x-.55,TWR.x+.55,0,.75,TWR.z-.55,TWR.z+.55);

/* --- salle de bain --- */
const cer=std('#f4f3ef',{roughness:.14,envMapIntensity:1.1});
// chauffe-eau
{const g=new THREE.Group();g.position.set(HX0+.95,6.4,-.85);scene.add(g);const b=box(1.75,4.2,1.75,.5,0,.2,0,std('#f0edf2',{roughness:.16,envMapIntensity:1.1}),g);box(1.68,.8,1.68,.4,0,-2.15,0,std('#9fa8a8',{roughness:.4}),g);
 add(new THREE.PlaneGeometry(.72,1.1),std('#fff',{roughness:.4,map:tex(180,280,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.strokeStyle='#2a6fb0';c.lineWidth=6;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#2a6fb0';c.fillRect(8,8,w-16,42);['#1f9d48','#58b947','#b5d334','#fdf036','#f9b233','#ec6726','#e2231a'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(20,70+i*18,44+i*9,14)});c.fillStyle='#111';c.fillRect(130,82,30,18);c.strokeRect(20,212,60,44);c.strokeRect(90,212,70,44)})}),.885,.75,.15,g).rotation.y=Math.PI/2;
 tube([[.2,-2.5,.2],[.2,-2.9,.25],[-.1,-3.15,.2],[-.5,-3.0,0],[-.85,-3.1,-.1]],.05,std('#55585a',{metalness:.7,roughness:.4}),g)}
solid(HX0,HX0+1.85,3.8,8.6,-1.75,.05,false);
// meuble vasque, miroir, tablette
const VX=-21.8,VY=3.3;{const z0=BZM;box(2.6,2.35,1.55,.02,VX,1.7,z0+.8,lacq);for(const s of[-1.2,1.2])for(const z of[.2,1.4])box(.12,.5,.12,.02,VX+s,.25,z0+z,wap);for(const[x,w]of[[-.52,1.52],[.79,1.0]])box(w,2.28,.06,.01,VX+x,1.72,z0+1.6,lacq);tube([[VX-.6,2.55,z0+1.63],[VX-.6,2.55,z0+1.72],[VX-.1,2.55,z0+1.72],[VX-.1,2.55,z0+1.63]],.03,chr,scene,20,0);tube([[VX+.42,2.65,z0+1.63],[VX+.42,2.65,z0+1.72],[VX+.42,2.1,z0+1.72],[VX+.42,2.1,z0+1.63]],.03,chr,scene,20,0);
 {const X0=-1.4,X1=1.4,Z0=.02,Z1=1.8,NX_=112,NZ_=76,pr=(x,z)=>{const cx=.17,cz=.99,qx=Math.abs(x-cx)-(1.03-.26),qz=Math.abs(z-cz)-(.56-.26),d=Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-.26,k=smoothstep(-d,-.035,.2),e=Math.min(x-X0,X1-x,z-Z0,Z1-z);return{y:VY+.012-.4*k-.045*(1-smoothstep(e,0,.055))*(1-smoothstep(e,0,.055))-.018*k*(1-Math.min(1,Math.hypot(x-cx,z-cz)*1.2)),k,d}},P_=[],U_=[],I_=[],ao=tex(280,178,(c,w,h)=>{const im=c.createImageData(280,178);for(let j=0;j<178;j++)for(let i=0;i<280;i++){const q=pr(lerp(X0,X1,i/279),lerp(Z0,Z1,1-j/177)),a=255*(1-.34*q.k*smoothstep(-q.d,-.02,.1)*(1-.5*smoothstep(-q.d,.12,.5))),k=(j*280+i)*4;im.data[k]=a;im.data[k+1]=a*.995;im.data[k+2]=a*.982;im.data[k+3]=255}c.putImageData(im,0,0)});
  for(let j=0;j<=NZ_;j++)for(let i=0;i<=NX_;i++){const x=lerp(X0,X1,i/NX_),z=lerp(Z0,Z1,j/NZ_),q=pr(x,z);P_.push(VX+x,q.y,z0+z);U_.push(i/NX_,j/NZ_);if(i<NX_&&j<NZ_){const b=j*(NX_+1)+i;I_.push(b,b+NX_+1,b+1,b+1,b+NX_+1,b+NX_+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setIndex(I_);g.computeVertexNormals();
  const cv_=new THREE.MeshPhysicalMaterial({color:'#efeeea',map:ao,roughness:.16,clearcoat:.5,clearcoatRoughness:.08});add(g,cv_,0,0,0);
  for(const[w,d,x,z]of[[2.8,.03,0,1.79],[2.8,.03,0,.035],[.03,1.78,-1.385,.91],[.03,1.78,1.385,.91]])box(w,.42,d,.014,VX+x,3.07,z0+z,cer);box(2.7,.03,1.7,.01,VX,2.87,z0+.91,cer);
  add(cyl_(.1,.1,.02,26),chr,VX+.17,2.9,z0+.99);add(cyl_(.055,.055,.02,20),std('#2b2d30',{roughness:.6}),VX+.17,2.903,z0+.99)}
 tube([[VX+.95,3.3,z0+.35],[VX+.95,3.62,z0+.36],[VX+.88,3.72,z0+.55],[VX+.8,3.6,z0+.82]],.075,chr);box(.12,.06,.36,.03,VX+.93,3.82,z0+.5,chr).rotation.x=-.3;
 box(3.1,.35,.75,.02,VX+.05,7.55,z0+.38,wap);for(const x of[-.95,.9]){const l=add(cyl_(.11,.11,.03,24),new THREE.MeshStandardMaterial({color:'#fff',emissive:'#ffe9c4',emissiveIntensity:2}),VX+x,7.37,z0+.5);l.castShadow=false}
 const bg=std('#e6e3dc',{roughness:.7});const k=soft(1.1,1.35,.5,.1,{wr:.03});add(k,bg,VX-.75,8.4,z0+.36);box(1.0,.6,.55,.06,VX+.75,8.03,z0+.36,new THREE.MeshPhysicalMaterial({color:'#e8ecec',transparent:true,opacity:.5,roughness:.3}));add(sph_(.22,16,12),std('#c9a24a',{roughness:.9}),VX+.5,8.35,z0+.36);
 bar(VX-1.4,VX+1.35,4.3,7.36,z0+.005,z0+.05,std('#8fa3a0',{roughness:.2}));for(const x of[-.75,-.45]){const r=add(tor_(.09,.012,8,24),wap,VX+x,3.95,z0+.13);r.rotation.x=Math.PI/2;add(cyl_(.015,.02,.55,8),std(x<-.5?'#b9a3cf':'#1d3f7a'),VX+x,4.05,z0+.13).rotation.z=.12}}
const mirror=new Reflector(new THREE.PlaneGeometry(2.7,3.0),{textureWidth:768,textureHeight:850,clipBias:.003,color:0xc8d0cd});mirror.position.set(VX-.025,5.83,BZM+.06);scene.add(mirror);
solid(VX-1.42,VX+1.42,0,VY,BZM,BZM+1.8);
// sèche-serviettes
{const X=HX1-.18,m=std('#f1efea',{roughness:.35});for(const z of[-2.9,-1.0])box(.12,5.0,.14,.04,X,4.1,z,m);for(const[a,b]of[[1.75,3.4],[3.75,4.9],[5.3,6.4]])for(let y=a;y<=b;y+=.17){const r=add(cyl_(.045,.045,1.9,10),m,X-.05,y,-1.95);r.rotation.x=Math.PI/2}const t=soft(.2,1.75,1.65,.06,{wr:.035});add(t,std('#a89d90',{roughness:1,bumpMap:wb,bumpScale:3}),X-.12,5.75,-1.85);box(.13,.6,.5,.05,X-.12,4.55,-2.55,std('#c9c1b4',{roughness:1}));box(.14,.22,.45,.04,X-.02,1.5,-1.15,m);tube([[X,1.4,-1.1],[X-.05,.9,-1.3],[X+.05,.8,-2.0],[X+.1,1.1,-2.5]],.018,wap)}
// douche d'angle : receveur arrondi, parois de verre, colonne
const SH={x:HX1,z:BZT,r:3.2};{const q=(r)=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(-r,0);s.lineTo(-r,-.9);s.absarc(-r+(r-.9),-.9,r-.9,Math.PI,Math.PI*1.5,false);s.lineTo(0,-r);return s};
 const ex=(r,h,y,m)=>{const g=new THREE.ExtrudeGeometry(q(r),{depth:h,bevelEnabled:false,curveSegments:56});g.rotateX(Math.PI/2);return add(g,m,SH.x,y+h,SH.z)};ex(SH.r,.4,0,bTile);ex(SH.r+.02,.1,.38,cer);
 const pt=t=>{const r=SH.r,k=r-.9;return t<.2?[-r,-t/.2*.9]:t>.8?[-(1-t)/.2*.9,-r]:[-r+k-Math.cos((t-.2)/.6*Math.PI/2)*k,-.9-Math.sin((t-.2)/.6*Math.PI/2)*k]};
 const pth=(a,b,n=30)=>Array.from({length:n+1},(_,i)=>pt(lerp(a,b,i/n)));for(const y of[.55,7.75])tube(pth(.0,1).map(([x,z])=>[SH.x+x,y,SH.z+z]),.075,chr,scene,90);
 const gm=new THREE.MeshPhysicalMaterial({color:'#9fc0bb',transparent:true,opacity:.24,roughness:.06,side:2,envMapIntensity:1.4,depthWrite:false});
 for(const[a,b,o]of[[0,.3,0],[.12,.36,.07],[.7,1,0],[.66,.9,.07]]){const P=pth(a,b,16),v=[],ix=[];P.forEach(([x,z])=>{const s=1-o/3.2;v.push(SH.x+x*s,.55,SH.z+z*s,SH.x+x*s,7.75,SH.z+z*s)});for(let i=0;i<16;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,gm);scene.add(m);for(const e of[P[0],P[16]]){const s=1-o/3.2;bar(SH.x+e[0]*s-.025,SH.x+e[0]*s+.025,.55,7.75,SH.z+e[1]*s-.025,SH.z+e[1]*s+.025,chr)}}
 for(const t of[.35,.67]){const[x,z]=pt(t);tube([[SH.x+x*1.0,3.6,SH.z+z*1.0],[SH.x+x*1.06,3.6,SH.z+z*1.06],[SH.x+x*1.06,4.5,SH.z+z*1.06],[SH.x+x,4.5,SH.z+z]],.035,chr,scene,24,0)}
 const cx=SH.x-1.5,cz=SH.z;bar(cx-.05,cx+.05,4.2,8.3,cz-.14,cz-.05,chr);tube([[cx,8.25,cz-.1],[cx,8.5,cz-.3],[cx,8.5,cz-1.2]],.05,chr);box(.9,.05,.9,.02,cx,8.42,cz-1.3,chr);box(1.0,.12,.45,.02,cx,4.05,cz-.25,chr);box(.95,.03,.42,.01,cx,4.13,cz-.25,wap);const hs=add(cyl_(.07,.05,.95,16),chr,cx+.25,6.6,cz-.3);hs.rotation.x=-.35;tube([[cx+.25,6.15,cz-.15],[cx+.3,5,cz-.12],[cx+.25,3.0,cz-.2],[cx-.05,2.8,cz-.2],[cx-.1,3.9,cz-.2]],.028,chr);bottle(cx+.2,4.15,cz-.25,.13,.85,'#ecdcc6','#e8902a');bottle(cx-.15,4.15,cz-.25,.13,.8,'#dfe8ee','#c62f35');
 const dr=add(cyl_(.16,.16,.02,24),chr,SH.x-.8,.485,SH.z-.8)}
solid(-20.1,HX1,0,.48,1.3,BZT);
// toilettes, abattant relevé
{const x=-21.9,z=BZT;box(1.5,1.45,.75,.09,x,2.35,z-.42,cer);box(1.56,.12,.8,.04,x,3.1,z-.42,cer);add(cyl_(.1,.1,.03,20),chr,x,3.17,z-.42);
 const s=new THREE.Shape();s.absellipse(0,0,.72,.98,0,6.284);const h=new THREE.Path();h.absellipse(0,-.05,.46,.68,0,6.284);s.holes.push(h);const g=new THREE.ExtrudeGeometry(s,{depth:.1,bevelSize:.03,bevelThickness:.03,bevelSegments:5,curveSegments:72});g.rotateX(-Math.PI/2);add(g,cer,x,1.65,z-1.7);
 const b=add(lat_([[.42,0],[.45,.3],[.62,1.1],[.7,1.64],[.46,1.64],[.42,1.2],[.2,.95],[0,.93]].map(a=>new THREE.Vector2(...a)),48),std('#f2f1ed',{roughness:.14,side:2}),x,0,z-1.65);b.scale.z=1.35;const wt=add(new THREE.CircleGeometry(.3,24),std('#b9cdd2',{roughness:.03}),x,1.02,z-1.65);wt.rotation.x=-Math.PI/2;box(.9,1.4,.9,.1,x,.75,z-.85,cer);
 const ls=new THREE.Shape();ls.absellipse(0,.95,.7,.98,0,6.284);const l=add(new THREE.ExtrudeGeometry(ls,{depth:.06,bevelSize:.02,bevelThickness:.02,curveSegments:72}),cer,x,1.8,z-.92);l.rotation.x=.1;
 for(const d of[-.35,-.05]){const r=add(cyl_(.15,.15,.36,24),std('#f3f1ec',{roughness:.95}),x+.55+d*.8,3.35,z-.42);add(cyl_(.06,.06,.365,16),std('#8d7252'),0,0,0,r)}
 tube([[x-.95,2.6,z-.35],[x-1.05,3.6,z-.3]],.03,wap);const bl=soft(.45,1.15,.7,.1,{wr:.06});add(bl,std('#2d3d63',{roughness:.5}),x+1.0,.6,z-1.0)}
solid(-22.65,-21.15,0,1.8,.75,2.66);solid(-22.65,-21.15,0,3.1,2.62,BZT);
{const g=new THREE.Group();g.position.set(BDR[1]+.02,0,BZT-.1);g.rotation.y=Math.PI/2+.06;scene.add(g);const m=std('#cfc8b6',{roughness:.45});bar(0,2.35,.05,7.9,-.08,.08,m,g);for(const s of[-1,1]){box(.13,.7,.03,.02,2.15,3.9,s*.1,chr,g);tube([[2.15,4.0,s*.12],[2.15,4.0,s*.26],[1.75,4.0,s*.27]],.03,chr,g,20)}}
solid(BDR[1]-.12,BDR[1]+.22,0,7.9,1.1,BZT);
// bac à litière et sa pelle
const LB={x:-24.95,z:-2.45};{const m=affM('bac_litiere','#c3c4c2',{roughness:.45,side:2},450,300),sh=(w,d,r)=>{const s=new THREE.Shape(),a=w/2,b=d/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s};
 const wal=(w,d,r,h0,h1,low)=>{const P=sh(w,d,r).getPoints(16),v=[],ix=[],n=P.length;P.forEach(p=>{const f=low&&-p.y>d*.3?.45:1;v.push(p.x*.93,h0,p.y*.93*-1,p.x,h0+(h1-h0)*f,-p.y)});for(let i=0;i<n;i++){const a=i*2,b=((i+1)%n)*2;ix.push(a,a+1,b,a+1,b+1,b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const uv=new Float32Array(v.length/3*2);for(let i=0;i<v.length;i+=3){uv[i/3*2]=v[i]/.9+.5;uv[i/3*2+1]=v[i+1]/1.2}g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(g,m,LB.x,0,LB.z)};
 wal(1.62,1.95,.35,0,1.15,true);wal(1.75,2.08,.4,.42,1.17,true);const lt=new THREE.PlaneGeometry(1.45,1.75,50,60),p=lt.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.05*N3(p.getX(i)*3,1,p.getY(i)*3)+.01*Math.sin(i*7.3));lt.computeVertexNormals();const q=add(lt,std('#fff',{roughness:1,map:tex(256,256,(c,w,h)=>{seed=95;c.fillStyle='#cfc4ab';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=`hsl(${36+sr()*10} ${15+sr()*20}% ${52+sr()*36}%)`;c.beginPath();c.arc(sr()*w,sr()*h,1+sr()*1.6,0,7);c.fill()}})}),LB.x,.26,LB.z);q.rotation.x=-Math.PI/2;const pe=box(.13,.95,.08,.03,LB.x+.1,1.35,LB.z-1.0,std('#6f7274',{roughness:.5}));pe.rotation.z=.12}
solid(LB.x-.85,LB.x+.85,0,.42,LB.z-1.0,LB.z+1.0);

/* --- détails : prises, charnières, câbles, bougie, livres ouverts, éponge --- */
{const wp=std('#f4f2ec',{roughness:.35});const pr=(x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);box(.4,.4,.05,.05,0,0,.02,wp,g);const c=add(cyl_(.13,.13,.03,28),std('#e6e3db'),0,0,.05,g);c.rotation.x=Math.PI/2;for(const s of[-1,1]){const h=add(cyl_(.018,.018,.032,12),blk,s*.05,0,.052,g);h.rotation.x=Math.PI/2}};
 pr(XL+.01,1.05,2.4,Math.PI/2);pr(XL+.01,1.05,1.85,Math.PI/2);pr(-2.6,1.05,WALLZ+.01,0);pr(WALLX-.01,1.05,4.9,-Math.PI/2);pr(BR-.01,1.05,-21.4,-Math.PI/2);pr(KX+.02,4.3,4.2,Math.PI/2);pr(XL+.01,1.05,-13,Math.PI/2);
 for(const y of[1,4.2,7.6]){add(cyl_(.045,.045,.34,14),steel,XL+.1,y,ZW-.55);add(cyl_(.045,.045,.34,14),steel,DX0-.1,y,ZI-.06)}
 tube([[5.6,2.9,6.2],[5.75,1.6,6.0],[5.6,.25,6.3],[5.3,.05,5.6],[5.7,.06,5.0],[5.92,1.0,4.92]],.022,blk);tube([[5.4,2.9,7.2],[5.7,1.2,7.4],[5.5,.08,7.0],[5.75,.06,5.4],[5.92,1.05,4.88]],.018,std('#dedbd2'));
 for(let i=0;i<5;i++){const x=-13.0+i*.0;}
 const jar=(x,z,c)=>{const g=new THREE.MeshPhysicalMaterial({color:'#eef3f2',transparent:true,opacity:.32,roughness:.05,envMapIntensity:2});add(cyl_(.13,.13,.36,28),g,x,CY+.2,z);add(cyl_(.115,.115,.24,24),std(c,{roughness:1}),x,CY+.14,z);add(cyl_(.135,.135,.07,28),steel,x,CY+.41,z)};jar(-13.0,.5,'#a8622c');jar(-13.35,.48,'#d8c9a0');jar(-13.7,.5,'#6d3b1f');
 const bkk=(x,y,z,c,r)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=r;scene.add(g);const cov=AFF&&AFF.D.pile_livres?affM('pile_livres',c,{roughness:.6},155,205):std(c);box(.62,.05,.82,.012,0,.025,0,cov,g);box(.58,.05,.78,.006,.01,.055,0,std('#ece5d3'),g);box(.62,.012,.82,.006,0,.088,0,cov,g)};bkk(TX+1.5,.75,TZ-.3,'#31506b',.3);bkk(CX+3.1,CT+.12,CZ-.1,'#9a3b2c',-.2);
 const bouT=AFF&&AFF.D.bougie?tex(512,512,AFF.peint('bougie','#d9b08a',85,60)):null,cd=add(cyl_(.17,.16,.24,36),new THREE.MeshPhysicalMaterial({color:bouT?'#fff':'#d9b08a',map:bouT,transparent:true,opacity:.75,roughness:.15}),CX-.9,CT+.12,CZ+.5);add(cyl_(.14,.14,.12,28),std('#f0e6d2'),0,-.03,0,cd);add(cyl_(.008,.008,.06,8),blk,0,.06,0,cd)}
/* --- ombres de contact et occlusion des angles --- */
const blobT=tex(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.5,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const blob=(w,d,o,x=0,z=0,y=.008)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:blobT,transparent:true,opacity:o,depthWrite:false}));m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);return m};
const edgeT=tex(4,128,(c)=>{const g=c.createLinearGradient(0,128,0,0);g.addColorStop(0,'rgba(20,12,6,.62)');g.addColorStop(.35,'rgba(20,12,6,.2)');g.addColorStop(1,'rgba(20,12,6,0)');c.fillStyle=g;c.fillRect(0,0,4,128)});
edgeT.wrapS=edgeT.wrapT=THREE.ClampToEdgeWrapping;
const edge=(w,h,x,y,z,rx,ry,rz,o=.8)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:edgeT,transparent:true,opacity:o,depthWrite:false}));m.rotation.order='YXZ';m.position.set(x,y,z);m.rotation.set(rx,ry,rz);scene.add(m)};
edge(10.4,1.7,.8,.012,WALLZ+.85,Math.PI/2,0,Math.PI,.9);edge(15.4,1.6,WALLX-.8,.012,.7,-Math.PI/2,-Math.PI/2,0,.8);
for(const[x,z,r]of[[WALLX-1,WALLZ+.012,0],[WALLX-1,ZW-.012,1],[BR-1,ZB+.012,0]])edge(H,2,x,H/2,z,0,r?Math.PI:0,r?-Math.PI/2:Math.PI/2,.42);
blob(8.6,2.9,1,CX,CZ+.1);blob(8.6,2.9,.8,CX,CZ);blob(12,5.6,1,1.2,2.8);blob(11,4.6,.9,1.2,2.8);blob(6,2.9,.85,TX,TZ);blob(2.9,2.9,.6,CH.x,CH.z);blob(1.7,1.7,.7,LP.x,LP.z);blob(2.4,2.4,.7,2.7,7.0);blob(3,4.6,.8,4.9,6.9);
blob(5.5,4,1,-14.8,1.6);blob(3.6,6,1,-16.3,2.4);blob(3.6,3.4,1,-11.4,1.5);blob(1.9,1.9,.8,-9.95,3.25);blob(3,1.7,.8,-19.8,7.7);blob(1.7,1.7,.7,TWR.x,TWR.z);blob(3.8,2.8,.9,VX,-2.6);blob(2.4,2.7,.8,LB.x,LB.z);blob(2.2,3.6,.8,-21.9,2.0);blob(4.6,4.6,.7,-19.4,2.0);blob(10,8.6,1,1.1,-16.5);blob(10,8.4,1,1.1,-16.5);blob(3.4,3.4,.75,AC.x,AC.z);blob(2,2,.6,B2.x,B2.z);blob(1.3,1.3,.7,B1.x,B1.z);blob(10,1.8,.8,-.2,-10);
for(const a of[-1,1])for(const b of[-1,1])blob(.5,.5,.7,TX+a*(TW/2-.3),TZ+b*(TD/2-.2),.01);
const cb=blob(.95,2.3,.55),bb=blob(.5,.5,.6);

/* --- objets mobiles, soumis à la physique --- */
const dyn=[];
function body(mesh,shape,mass,home,o={}){const b=new CANNON.Body({mass,shape,position:new CANNON.Vec3(...home),linearDamping:.12,angularDamping:.25,allowSleep:true,sleepSpeedLimit:.12,sleepTimeLimit:.6,...o});W.addBody(b);const d={mesh,b,home,away:0};dyn.push(d);return d}
const ball=add(sph_(.16,32,24),std('#fff',{map:tex(256,128,(c,w,h)=>{c.fillStyle='#c8482f';c.fillRect(0,0,w,h);c.fillStyle='#f1dfb8';for(let i=0;i<4;i++)c.fillRect(i*64,0,20,h);if(AFF&&AFF.pose)AFF.pose(c,w,h,'balle','#c8482f',251,126)}),roughness:.6}));
const dBall=body(ball,new CANNON.Sphere(.16),.12,[-5.2,.3,2.2]);
const rem=new THREE.Group();scene.add(rem);box(.62,.075,.17,.03,0,0,0,affM('telecommande','#17171a',{roughness:.45},155,42),rem);for(let i=0;i<4;i++)for(let j=0;j<2;j++)add(cyl_(.018,.018,.012,10),std('#77777c'),-.2+i*.1,.04,-.035+j*.07,rem);soude(rem,m=>m.color&&m.color.getHexString()=='77777c');
const dRem=body(rem,new CANNON.Box(new CANNON.Vec3(.31,.04,.085)),.15,[TX-.5,TY+.05,TZ+.35]);dRem.b.quaternion.setFromEuler(0,-.35,0);
{const g=sph_(.2,48,28),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=.9+.1*Math.abs(Math.cos(a*4)),y=p.getY(i);p.setXYZ(i,p.getX(i)*k,y*.78-(Math.hypot(p.getX(i),p.getZ(i))<.06?Math.sign(y)*.025:0),p.getZ(i)*k)}g.computeVertexNormals();
 const m=add(g,std('#d9682a',{roughness:.6}));add(cyl_(.018,.028,.1,8),std('#5d6b35'),0,.16,0,m);body(m,new CANNON.Sphere(.16),.2,[TX+1.35,.9,TZ+.3])}
const catB=[['chest',.25],['spine',.23],['hips',.25,[0,-.02,.02]],['head',.19,[0,.05,.1]],['fpL',.075,[0,-.09,.05]],['fpR',.075,[0,-.09,.05]],['hmL',.075,[0,-.1,.06]],['hmR',.075,[0,-.1,.06]],['flL',.07],['flR',.07],['hlL',.09],['hlR',.09],['neck',.16],['t1',.06],['t3',.055],['t5',.05],['t7',.05]].map(([n,r,o])=>{const b=new CANNON.Body({mass:0,type:CANNON.Body.KINEMATIC,shape:new CANNON.Sphere(r),collisionFilterGroup:2});b.allowSleep=false;W.addBody(b);return{b,n,r,o}});


const occ_=new THREE.Group();scene.add(occ_);
/* --- objets que Boba peut pousser, faire tomber ou casser --- */
const GS=1,GC=2,GO=4,GE=8;for(const b of W.bodies)if(b.mass==0){b.collisionFilterGroup=b.type==CANNON.Body.KINEMATIC?GC:GS;b.collisionFilterMask=-1}
const toBreak=[],shards=[],shapes={cyl:(r,h)=>new CANNON.Cylinder(r,r,h,12),box:(a,b,c)=>new CANNON.Box(new CANNON.Vec3(a,b,c))};
// brk : vitesse de choc qui brise l'objet ; pr : {perch, spot, edge} pour qu'il sache d'où le pousser
function thing(mesh,shape,mass,home,{brk=0,mat,n=12,pr,name,q=0,dy=0}={}){const d=body(mesh,shape,mass,home);Object.assign(d,{brk,mat,n,pr,name,q0:q,dy,gone:0});d.b.quaternion.setFromEuler(0,q,0);if(brk)d.b.addEventListener('collide',e=>{if(!d.gone&&now>1&&e.body.type!=CANNON.Body.KINEMATIC&&e.body.material!=PM.mou&&d.b.position.y<d.home[1]-.25&&Math.abs(e.contact.getImpactVelocityAlongNormal())>brk)toBreak.push(d)});return d}
function shatter(d){if(d.gone)return;d.gone=1e-3;d.mesh.visible=false;const p=d.b.position,v=d.b.velocity;W.removeBody(d.b);
 for(let i=0;i<d.n;i++){const s=new THREE.Shape(),k=3+(Math.random()*3|0),r=rnd(.05,.16),a0=Math.random()*6;for(let j=0;j<k;j++){const a=a0+j/k*6.283+rnd(-.25,.25),q=r*rnd(.6,1.15);s[j?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const g=new THREE.ExtrudeGeometry(s,{depth:.028,bevelEnabled:false});g.translate(0,0,-.014);g.rotateX(Math.PI/2);
  const m=add(g,d.mat[i%d.mat.length]);const b=new CANNON.Body({mass:.02,shape:shapes.box(r*.7,.016,r*.7),collisionFilterGroup:GE,collisionFilterMask:GS|GC,position:new CANNON.Vec3(p.x+rnd(-.12,.12),Math.max(p.y,.08)+rnd(0,.15),p.z+rnd(-.12,.12)),linearDamping:.25,angularDamping:.35,allowSleep:true,sleepSpeedLimit:.2,sleepTimeLimit:.5});
  const a=Math.random()*6.28,q=rnd(1.2,5.2);b.velocity.set(v.x*.4+Math.cos(a)*q,rnd(1,4.5),v.z*.4+Math.sin(a)*q);b.angularVelocity.set(rnd(-16,16),rnd(-16,16),rnd(-16,16));b.quaternion.setFromEuler(Math.random()*6,Math.random()*6,0);W.addBody(b);shards.push({m,b,d})}
 S.startle=.9;sBreak();if(Math.random()<.6)mem.next=pick(['folie','couette']);say('!',.8)}
function restore(d){if(d.roll){rubn.p=[];rubn.m.geometry.setDrawRange(0,0)}if(d.gone){for(let i=shards.length;i--;)if(shards[i].d==d){W.removeBody(shards[i].b);scene.remove(shards[i].m);shards[i].m.geometry.dispose();shards.splice(i,1)}d.gone=0;d.mesh.visible=true;W.addBody(d.b)}
 d.away=0;d.b.position.set(...d.home);d.b.velocity.setZero();d.b.angularVelocity.setZero();d.q_?d.b.quaternion.copy(d.q_):d.eul?d.b.quaternion.setFromEuler(...d.eul,'YXZ'):d.b.quaternion.setFromEuler(0,d.q0||0,0);d.b.wakeUp();if(d==dGob)d.eau=1;if(S.hold==d)S.hold=null;d.b.collisionFilterMask=-1}
const sacPlein=()=>{Object.assign(dSac,{o:0,ot:0,n:140,tr:0,age:0});dSac.forme();CRQ.length=0};
const tidy=()=>{AIR.range();PLD.maison();cloths.forEach(c=>c.recoud());sacPlein();dyn.forEach(restore);cleanLitter();food=1;rubn.p=[];rubn.m.geometry.setDrawRange(0,0);VIE.range();LIQ.essuie()};
const glassy=new THREE.MeshPhysicalMaterial({color:'#e8f1f0',roughness:.06,transparent:true,opacity:.42,envMapIntensity:2.2,side:2}),porc=std('#f3f1ec',{roughness:.2,side:2}),grey_=std('#8f8f8d',{roughness:.3,side:2}),pat=std('#fff',{roughness:.3,side:2,map:tex(256,128,(c,w,h)=>{c.fillStyle='#f1eee6';c.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<8;x++){c.fillStyle=['#c43a32','#25262a','#8d9094','#e7e3da'][(x+y*2)%4];c.beginPath();c.moveTo(x*32,y*32);c.lineTo(x*32+16,y*32+32);c.lineTo(x*32+32,y*32);c.fill()}})});
const cup=(r,h,m,t=.018)=>{const g=lat_([[0,-h/2],[r*.82,-h/2],[r,h/2],[r-t,h/2],[r*.82-t,-h/2+t*1.6],[0,-h/2+t*1.6]].map(a=>new THREE.Vector2(...a)),30);return add(g,m)};
const grp=()=>{const g=new THREE.Group();scene.add(g);return g};
dRem.pr={p:'table',s:[TX+.45,TZ-.1],e:[-.1,1]};dRem.q0=-.35;
// salon : cendrier en verre sur la table, tasse du bureau
{const g=grp();box(.6,.05,.6,.02,0,-.07,0,glassy,g);for(const s of[-1,1]){box(.6,.17,.1,.03,0,.02,s*.25,glassy,g);box(.1,.17,.6,.03,s*.25,.02,0,glassy,g)}thing(g,shapes.box(.3,.1,.3),.45,[TX-1.75,TY+.11,TZ+.2],{brk:8.5,mat:[glassy],n:16,q:.2,pr:{p:'table',s:[TX-.75,TZ-.05],e:[-1,.25]}})}
{const fg=window.FORME&&window.FORME(THREE,'tasse'),tm=affM('tasse','#f3f1ec',{roughness:.2,side:2},267,230),m=fg?add(fg,tm):cup(.17,.38,tm);if(!fg)add(tor_(.1,.026,10,24,Math.PI*1.1),porc,-.17,.02,0,m).rotation.z=Math.PI/2-.15;thing(m,shapes.cyl(.17,.38),.2,[4.14,DY+.24,6.22],{brk:7,mat:[porc],n:13,pr:{p:'desk',s:[4.6,7.05],e:[-1,-.15]}})}
// cuisine : verre, mug à motifs, assiettes, passoire, casserole, flacons
const K=(x,z,h)=>[x,CY+h/2+.012,z];
thing(cup(.15,.38,glassy,.02),shapes.cyl(.15,.38),.14,K(-15.3,3.55,.38),{brk:6,mat:[glassy],n:14,pr:{p:'counter',s:[-15.2,2.5],e:[1,.05]}});
thing(cup(.17,.42,pat),shapes.cyl(.17,.42),.18,K(-15.3,3.93,.42),{brk:7,mat:[porc,pat],n:13,pr:{p:'counter',s:[-15.2,2.5],e:[1,.1]}});
{const g=grp(),pg=lat_([[0,0],[.26,0],[.46,.05],[.47,.065],[.25,.02],[0,.02]].map(a=>new THREE.Vector2(...a)),40);for(let i=0;i<4;i++)add(pg,porc,0,-.075+i*.035,0,g);thing(g,shapes.cyl(.46,.16),.6,K(-15.98,3.9,.16),{brk:8,mat:[porc],n:20});const co=grp();add(bowlG(.42,.32),inox.clone(),0,-.16,0,co).material.side=2;for(const s of[-1,1])add(tor_(.09,.02,8,18,Math.PI),chr,s*.42,.12,0,co).rotation.x=Math.PI/2;thing(co,shapes.cyl(.36,.32),.25,[-15.98,CY+.36,3.9],{pr:{p:'counter',s:[-15.2,2.5],e:[.35,1]}})}
{const g=grp();add(cyl_(.33,.3,.32,32,1,true),std('#19191b',{side:2,roughness:.6}),0,0,0,g);add(cyl_(.3,.3,.02,32),blk,0,-.15,0,g);thing(g,shapes.cyl(.33,.32),.5,K(-16.82,3.95,.32))}
const bt=(x,z,r,h,c,cap,o)=>{const g=grp();bottle(0,-h/2,0,r,h,c,cap,o,g);return thing(g,shapes.cyl(r,h*.95),.2,K(x,z,h))};
{const s=bt(-17.33,3.5,.14,.95,'#e8dfd0','#d23a34');box(.22,.09,.1,.02,.08,.5,0,std('#d23a34'),s.mesh);bt(-17.36,2.95,.1,.65,'#e9eef0','#f4f4f2');bt(-15.75,1.4,.1,.75,'#d5dde0','#a9adb0',{transparent:true,opacity:.6})}
{const g=grp();add(cyl_(.25,.3,.8,30),std('#141416',{roughness:.3}),0,0,0,g);tube([[.2,.35,0],[.48,.3,0],[.5,-.15,0],[.28,-.25,0]],.045,blk,g,30);thing(g,shapes.cyl(.29,.8),.9,K(-13.05,.95,.8))}
{const g=grp();const a=add(sph_(.3,26,20),std('#eeeeea',{roughness:.35}),0,0,0,g);a.scale.set(.8,1,.7);box(.12,.14,.4,.05,-.05,.25,.1,wap,g);thing(g,shapes.box(.23,.28,.2),.35,K(-13.0,2.05,.56),{q:.5,pr:{p:'counter',s:[-13.9,1.75],e:[.15,1]}})}
// bols blancs au sol : croquettes et eau
const bowl1=thing(add(bowlG(.36,.32,.03),affM('bol_croquettes','#f3f1ec',{roughness:.2,side:2},565,330)),shapes.cyl(.33,.3),3.2,[-15.5,.02,4.95],{dy:-.15}),bowl2=thing(add(bowlG(.4,.36,.03),affM('gamelle_eau','#f3f1ec',{roughness:.2,side:2},628,360)),shapes.cyl(.37,.34),3.6,[-14.8,.02,4.9],{dy:-.17});
// sachet souple (marque inventée) : il bascule, glisse, se déchire en haut, puis se vide selon son inclinaison
const SACW=.37,SACH=.94,dSac=(()=>{const g=grp(),NX=22,NY=24,P=new Float32Array(2*(NX+1)*(NY+1)*3),U_=[],I=[];for(let f=0;f<2;f++)for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const x=i/NX,o=f*(NX+1)*(NY+1);U_.push(f?1-x*.5:x*.5,j/NY);if(i<NX&&j<NY){const a=o+j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;f?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}}for(let i=0;i<NX;i++){const a=i,b=i+1,o=(NX+1)*(NY+1);I.push(a,o+a,b,b,o+a,o+b)}
 const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));ge.setIndex(I);
 const T=tex(1024,640,(c,w,h)=>{seed=131;const k=c.createLinearGradient(0,0,0,h);k.addColorStop(0,'#f6b9c6');k.addColorStop(1,'#ec94aa');c.fillStyle=k;c.fillRect(0,0,w,h);c.fillStyle='#efe19a';c.fillRect(0,0,w,h*.1);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(0,h*.1,w,5);c.strokeStyle='rgba(255,255,255,.35)';for(let i=0;i<4;i++){c.lineWidth=2;c.beginPath();c.moveTo(0,12+i*13);c.lineTo(w,12+i*13);c.stroke()}
  c.save();c.translate(256,300);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(0,0,172,0,7);c.fill();c.lineWidth=15;c.strokeStyle='#fff';c.beginPath();c.arc(0,0,158,0,7);c.stroke();c.fillStyle='#8a2743';c.textAlign='center';c.font='800 92px Georgia,serif';c.fillText('Miam',0,-38);c.font='600 29px sans-serif';c.fillText('chat d’intérieur',0,6);
  c.fillStyle='#5b4a4a';c.beginPath();c.ellipse(-22,96,46,34,0,0,7);c.fill();c.beginPath();c.arc(34,66,27,0,7);c.fill();c.beginPath();c.moveTo(14,50);c.lineTo(16,22);c.lineTo(36,42);c.moveTo(38,42);c.lineTo(58,24);c.lineTo(58,56);c.fill();c.lineWidth=11;c.strokeStyle='#5b4a4a';c.lineCap='round';c.beginPath();c.moveTo(-62,100);c.quadraticCurveTo(-104,84,-88,44);c.stroke();c.restore();
  for(let i=0;i<9;i++){c.fillStyle=['#8a5a34','#a56d3f','#7b4c2b'][i%3];c.beginPath();c.ellipse(70+i*46,530+sr()*36,17,13,sr()*3,0,7);c.fill()}c.fillStyle='#f4c542';c.beginPath();c.roundRect(388,410,88,58,10);c.fill();c.fillStyle='#8a2743';c.font='700 28px sans-serif';c.textAlign='center';c.fillText('800 g',432,449);
  c.fillStyle='rgba(255,255,255,.8)';c.fillRect(570,330,170,96);c.fillStyle='#22262c';c.fillRect(582,342,70,42);for(let i=0;i<26;i++)c.fillRect(840+i*4.6,340,1+sr()*2.6,82);c.fillStyle='rgba(140,60,80,.55)';for(let i=0;i<9;i++)c.fillRect(570,120+i*20,300+sr()*90,5);for(const[i,q]of['#f0c33c','#e58a6a','#7fb7c9'].entries()){c.fillStyle=q;c.beginPath();c.arc(610+i*70,490,24,0,7);c.fill()}});
 const a=new THREE.Mesh(ge,std('#fff',{map:T,roughness:.36,envMapIntensity:.9})),b=new THREE.Mesh(ge,std('#f1efea',{roughness:.5,side:THREE.BackSide}));for(const m of[a,b]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m)}
 const d=thing(g,shapes.box(SACW,SACH/2,.14),.5,[-14.1,SACH/2+.01,6.15],{q:.6});d.o=0;d.ot=0;d.n=140;d.tr=0;d.age=0;d.hv=V();
 // forme : ventre rebondi quand il est plein, plat et froissé quand il est vide, gueule béante une fois déchiré
 d.forme=()=>{const f=clamp(d.n/140,0,1),o=d.o;for(let s=0;s<2;s++)for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=(s*(NX+1)*(NY+1)+j*(NX+1)+i)*3,x=i/NX*2-1,v=j/NY,sg=s?-1:1,cr=(.007+.016*(1-f))*(Math.sin(x*7+v*11+s*2)*Math.sin(v*17-x*5+s)+.5*Math.sin(x*19+v*23+s*4)),bas_=.13*Math.pow(1-v,.35)*(.45+.55*f)+.06*f*Math.sin(Math.min(1,v*1.25)*Math.PI),z=(lerp(bas_,.012,smoothstep(v,.35,.97))+o*.115*smoothstep(v,.5,1))*Math.pow(Math.max(0,1-x*x),.42)+cr*(v>.95&&!o?0:1);
   P[k]=x*(SACW-.018*Math.sin(v*Math.PI)-o*.035*v);P[k+1]=(v-.5)*SACH+(v>.97?o*.035*Math.sin(x*9+s*3)-o*.02:0)-.02*(1-v)*x*x*0;P[k+2]=sg*Math.max(z,.004)}ge.attributes.position.needsUpdate=true;ge.computeVertexNormals()};d.forme();return d})();
// croquettes : petites pièces qui roulent, rebondissent, s'entassent et que ses pattes dispersent
const KN=150,CRQ=[],kM=new THREE.InstancedMesh(sph_(.043,12,8),std('#fff',{roughness:.85}),KN),kO=new THREE.Object3D(),kC=new THREE.Color();kM.count=0;kM.castShadow=kM.receiveShadow=true;kM.frustumCulled=false;scene.add(kM);
const croq=(p,v)=>{if(CRQ.length>=KN)CRQ.shift();CRQ.push({p:p.clone(),v,r:new THREE.Euler(rnd(0,6),rnd(0,6),rnd(0,6)),w:rnd(-9,9),s:rnd(.85,1.15),c:pick(['#5e4330','#6d4f38','#523a2a','#785a42']),z:0,e:0})};
for(const b of[bowl1,bowl2])b.home[1]=.18;{seed=14;for(let i=0;i<16;i++)add(sph_(.035,8,6),std('#6b4225',{roughness:.95}),(sr()-.5)*.26,.1+sr()*.05,(sr()-.5)*.26,bowl1.mesh);const w=add(new THREE.CircleGeometry(.31,30),std('#cfe0e4',{roughness:.03,transparent:true,opacity:.75}),0,.2,0,bowl2.mesh);w.rotation.x=-Math.PI/2}
// entrée : claquettes ; salle de bain : hydropulseur, rouleau tombé
for(const[x,z,r]of[[-22.0,6.9,1.3],[-21.55,6.75,1.5]])thing(mkSlide(0,0,0),shapes.box(.5,.09,.2),.25,[x,.1,z],{dy:-.09,q:r});
{const g=grp();bottle(0,-.45,0,.17,.95,'#f1f1ef','#e9e9e6',{},g);thing(g,shapes.cyl(.16,.88),.3,[VX-1.13,VY+.48,BZM+.27],{pr:{p:'vanity',s:[VX+.02,-2.62],e:[-1,.12]}})}
{const g=add(cyl_(.17,.17,.36,26),std('#f4f2ed',{roughness:.95}));add(cyl_(.065,.065,.366,16),std('#8d7252'),0,0,0,g);const d=thing(g,shapes.cyl(.17,.36),.05,[-20.7,.2,-.9]);d.roll=1}
// souris d'ordinateur : coque galbée, deux boutons, molette
const dSou=(()=>{const g=grp(),n=std('#1b1c1f',{roughness:.42}),k=new THREE.SphereGeometry(1,56,40),p=k.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const sq=v=>Math.sign(v)*Math.pow(Math.abs(v),.8);x=sq(x);z=sq(z);y=y>0?Math.pow(y,.85):Math.max(y,-.28);p.setXYZ(i,x*.225,y*(.12+.022*Math.sin(-x*2+.4))-.03,z*(.125-.016*Math.cos(x*3)))}k.computeVertexNormals();add(k,n,0,0,0,g);
 const f=std('#060607',{roughness:.9});box(.2,.006,.006,.002,.12,.083,0,f,g).rotation.z=-.2;tube([[.01,.093,-.115],[.015,.1,-.06],[.015,.101,0],[.015,.1,.06],[.01,.093,.115]],.003,f,g,20);const w=add(cyl_(.034,.034,.03,20),std('#3a3c40',{roughness:.7}),.12,.078,0,g);w.rotation.x=Math.PI/2;const l=add(new THREE.BoxGeometry(.03,.004,.008),new THREE.MeshBasicMaterial({color:'#5cff9a'}),-.05,.1,0,g);l.castShadow=false;
 return thing(g,shapes.box(.215,.062,.12),.09,[4.32,DY+.1,8.3],{q:.12,pr:{p:'desk',s:[4.55,7.75],e:[-1,.05]}})})();
// ce qui traînait figé sur les meubles devient de vrais objets
const prend=(x,y,z,m,k,o={})=>{scene.updateMatrixWorld(true);let q=null,bd=.3;const B=new THREE.Box3(),c=V();for(const e of scene.children){if(!(e.isMesh||e.isGroup)||dyn.some(d=>d.mesh==e))continue;B.setFromObject(e);if(B.isEmpty())continue;B.getCenter(c);const s=B.getSize(V());if(Math.max(s.x,s.y,s.z)>1.4)continue;const d=c.distanceTo(V(x,y,z));if(d<bd){bd=d;q=e}}
 if(!q){console.warn('introuvable',x,y,z);return}const g=grp(),Q=q.quaternion.clone();q.quaternion.identity();q.position.set(0,0,0);q.updateMatrixWorld(true);B.setFromObject(q);B.getCenter(c);const s=B.getSize(V()),w=c.clone().applyQuaternion(Q);
 const e0=o.at||[x,y,z];q.position.sub(c);g.add(q);const d=thing(g,o.cyl?shapes.cyl(s.x/2,s.y):shapes.box(s.x/2,s.y/2,s.z/2),m,e0,o);d.b.quaternion.set(Q.x,Q.y,Q.z,Q.w);d.kd=k;return d};
prend(CX+.85,CT+.12,CZ+.45,.12,'porc',{cyl:1,pr:{p:'tvm',s:[2.3,-5.52],e:[.15,1]}});
prend(CX-1.7,CT+.03,CZ+.55,.02,'bois',{cyl:1});
{const d=prend(CX-.9,CT+.12,CZ+.5,.3,'verre',{cyl:1,brk:8,mat:[glassy],n:12,pr:{p:'tvm',s:[1.1,-5.52],e:[-.1,1]}})}
prend(4.0,3.15+.07,-11.35,.25,'metal',{cyl:1,pr:{p:'etagere',s:[4.2,-10.7],e:[-1,-.2]}});
prend(4.0,3.15+.05,-11.8,.2,'papier');
const EPS=[prend(-16.32,CY+.08,1.77,.02,'peluche',{at:[-16.32,CY+.12,1.77]}),prend(-16.72,CY+.09,1.765,.02,'peluche',{at:[-16.72,CY+.12,1.765]})].filter(Boolean); // les éponges de l'évier, la plus proche d'abord
// grand gobelet en plastique transparent, à moitié plein d'eau
const dGob=(()=>{const g=grp(),R0=.18,R1=.265,H_=.64,gobT=AFF&&AFF.D.gobelet?tex(512,512,AFF.peint('gobelet','#f4fafb',120,160)):null,m=new THREE.MeshPhysicalMaterial({color:gobT?'#fff':'#f4fafb',map:gobT,roughness:gobT?.12:.07,transparent:true,opacity:gobT?.3:.2,envMapIntensity:2.6,side:2,depthWrite:false,clearcoat:.6}),pts=[[0,-H_/2],[R0-.01,-H_/2],[R0,-H_/2+.012]];for(let i=1;i<=22;i++){const u=i/22;pts.push([lerp(R0,R1,u)+(u>.2&&u<.55?.0035*Math.sin(u*150):0),-H_/2+H_*u])}pts.push([R1+.012,H_/2-.004],[R1+.014,H_/2+.006],[R1+.004,H_/2+.012],[R1-.006,H_/2+.004]);
 const a=add(lat_(pts.map(q=>new THREE.Vector2(...q)),40),m,0,0,0,g);a.castShadow=false;a.renderOrder=3;const l=add(tor_(R1+.006,.0085,10,48),new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.08,transparent:true,opacity:.5,envMapIntensity:2.6}),0,H_/2+.004,0,g);l.rotation.x=Math.PI/2;l.castShadow=false;const f=add(cyl_(R0-.012,R0-.012,.012,30),m,0,-H_/2+.012,0,g);f.castShadow=false;
 const c=new THREE.Group();c.position.y=-H_/2+.03;g.add(c);const k=.5*.115/H_+0,cy=new THREE.CylinderGeometry(R0+(R1-R0)*.82-.01,R0-.008,.5,48,1,true);cy.translate(0,.25,0);const e=add(cy,new THREE.MeshPhysicalMaterial({color:'#bfd9e0',roughness:.05,transparent:true,opacity:.2,envMapIntensity:1.4,depthWrite:false}),0,0,0,c);e.castShadow=false;e.renderOrder=1;
 const w=add(new THREE.CircleGeometry(.97,48),new THREE.MeshPhysicalMaterial({color:'#d5e8ec',roughness:.03,transparent:true,opacity:.42,envMapIntensity:2.2,side:2}),0,0,0,g);w.rotation.x=-Math.PI/2;w.castShadow=false;w.renderOrder=2;const o=new THREE.Mesh(new THREE.RingGeometry(.86,1,40),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,side:2}));o.position.z=.004;o.renderOrder=3;w.add(o);
 const d=thing(g,shapes.cyl(.235,H_),.42,[TX+.98,TY+H_/2+.012,TZ-.12],{pr:{p:'table',s:[TX+.35,TZ-.1],e:[.2,1]}});Object.assign(d,{eau:1,w,c,o,kd:'plast'});return d})();
// coussin mobile, souris en feutrine, poisson bleu
const dPil=thing(pilM,shapes.box(.84,.52,.2),.35,[3.95,2.42,2.0]);dPil.eul=[-.42,-Math.PI/2-.2,0];dPil.b.angularDamping=.6;dPil.b.linearDamping=.4;
const dMou=(()=>{const g=grp(),f=affM('souris_jouet','#8d8a88',{roughness:1},120,80);const b=add(sph_(.13,22,16),f,0,0,0,g);b.scale.set(1.5,.85,.95);for(const s of[-1,1]){const e=add(sph_(.05,12,10),std('#d79a9a',{roughness:1}),.1,.09,s*.07,g);e.scale.set(.5,1,1);add(sph_(.013,8,6),blk,.17,.03,s*.045,g)}tube([[-.18,0,0],[-.32,.03,.04],[-.46,-.03,-.03]],.014,std('#d79a9a',{roughness:1}),g,16);return thing(g,shapes.box(.18,.1,.11),.08,[-6.6,.14,-1.2],{q:.7})})();
const dFis=(()=>{const g=grp(),f=std('#2f8fb8',{roughness:1});const b=add(sph_(.13,22,16),f,0,0,0,g);b.scale.set(1.5,1,.6);const q=add(new THREE.ConeGeometry(.12,.17,4),f,-.25,0,0,g);q.rotation.z=-Math.PI/2;q.scale.z=.35;for(const s of[-1,1])add(sph_(.022,10,8),porc,.12,.03,s*.07,g);return thing(g,shapes.box(.22,.11,.09),.08,[-5.6,.14,-14.2],{q:2})})();
const dSpr=(()=>{const g=grp(),f=std('#4d6b3a',{roughness:1,side:2}),f2=std('#6f8f4c',{roughness:1,side:2}),w=std('#ece6d8',{roughness:1});const b=add(sph_(.03,14,10),w,.02,.035,0,g);b.scale.set(1.5,1,1);b.rotation.z=.9;for(let i=0;i<11;i++){const a=i/11*6.283+(i%3)*.2,u=i%3,l=add(sph_(.05,14,10),i%2?f:f2,Math.cos(a)*(.055+.012*u),-.015+u*.026,Math.sin(a)*(.055+.012*u),g);l.scale.set(1.45-.2*u,.26,.55);l.rotation.set(.25*Math.sin(i*2.3),-a,-.45+u*.75)}return thing(g,shapes.box(.09,.06,.09),.06,[-5.7,.1,2.9],{q:.4})})();
const POM=POMPON({THREE,CANNON,W,scene,grp,thing,maison:[-7.7,.05,2.6],sol:(x,z)=>S.rel?PAL.solB(x,z):0,boites:(x,y,z,r)=>decor_().boites(x,y,z,r),chat:()=>catB.filter(c=>c.r>.15).map(c=>({p:c.b.position,r:c.r}))}),dPom=POM.dP;
for(const d of[dBall,dRem,dyn[2],dMou,dFis,dSpr])d.toy=1;dyn.find(d=>d.roll).toy=1;
// objets suspendus : pendules amortis
const pends=[];function pend(px,py,pz,len,build,o={}){const g=new THREE.Group();g.position.set(px,py,pz);scene.add(g);build(g);const p={g,len,a:0,b:0,va:0,vb:0,x:px,y:py-len,z:pz,...o};pends.push(p);return p}
const pToy=pend(-5.42,3.95,ZW-.92,1.55,g=>{tube([[0,0,0],[0,-.7,0],[0,-1.38,0]],.018,std('#a5583a'),g,20);const t=add(sph_(.17,20,14),std('#1f7a52',{roughness:1}),0,-1.55,0,g);t.scale.set(1,1.15,.7);add(sph_(.08,14,10),std('#c79a5e',{roughness:1}),0,-1.36,0,g);tube([[.08,-1.68,0],[.18,-1.85,.02],[.1,-1.98,0]],.02,std('#1f7a52',{roughness:1}),g,16)},{free:[1,-1]});
const pDuck=pend(DX0+.34,4,-10.6,3.25,g=>{tube([[0,0,0],[.02,-1.6,0],[0,-3.1,0]],.035,std('#138a76',{roughness:.9}),g,30);const y=std('#e0a92e',{roughness:1});add(sph_(.19,20,14),y,0,-3.3,0,g);add(sph_(.13,20,14),y,.05,-3.07,.03,g);add(new THREE.ConeGeometry(.05,.12,10),std('#d2622a'),.19,-3.08,.03,g).rotation.z=-Math.PI/2},{free:[1,1]});
const pBag=pend(-16.2,4.35,KZ1-.42,1.2,g=>{const wh=std('#f3f1ed',{roughness:.45}),rd=std('#cf1f2c',{roughness:.5});const b=add(soft(1.5,1.35,.62,.16,{wr:.034,fz:.05}),wh,0,-1.35,-.05,g);b.rotation.z=.08;const b2=add(soft(1.0,1.3,.5,.2,{wr:.04}),std('#dcd6c6',{roughness:.8}),.1,-2.5,0,g);for(const z of[-.2,.12])tube([[-.45,-.75,z],[-.3,-.2,z*.6],[0,0,0],[.3,-.2,z*.6],[.45,-.75,z]],.04,rd,g,40);const c=add(new THREE.CircleGeometry(.17,24),rd,.1,-1.35,-.44,g);c.rotation.y=Math.PI},{free:[1,-1]});
box(.08,.3,.12,.03,-16.2,4.5,KZ1-.1,wap);

/* ---------- Matériaux physiques et bruits de choc ---------- */
const PM={};for(const k of['sol','verre','porc','metal','plast','peluche','balle','bois','papier','chat','mou'])PM[k]=new CANNON.Material(k);
const FR={sol:.5,verre:.16,porc:.22,metal:.24,plast:.34,peluche:.85,balle:.55,bois:.42,papier:.6,chat:.5,mou:.95},RE={sol:.3,verre:.22,porc:.2,metal:.32,plast:.3,peluche:.04,balle:.74,bois:.24,papier:.08,chat:.12,mou:.01};
{const n=Object.keys(PM);n.forEach((a,i)=>n.slice(i).forEach(b=>W.addContactMaterial(new CANNON.ContactMaterial(PM[a],PM[b],{friction:Math.sqrt(FR[a]*FR[b]),restitution:a=='mou'||b=='mou'?(a=='balle'||b=='balle'?.22:.01):a=='balle'||b=='balle'?.7*Math.max(.35,Math.min(RE[a],RE[b])*2.6):Math.sqrt(RE[a]*RE[b])*.8,contactEquationStiffness:a=='mou'||b=='mou'?4e6:4e7,contactEquationRelaxation:a=='mou'||b=='mou'?6:3}))))}
W.solver.iterations=16;W.broadphase=new CANNON.SAPBroadphase(W);
// deux corps dont aucun n'est libre ne peuvent rien se faire : on ne calcule pas leur contact (les sphères du corps de la chatte contre les meubles, les mains contre les murs)
{const nb=W.broadphase.needBroadphaseCollision;W.broadphase.needBroadphaseCollision=function(a,b){return(a.type==1||b.type==1)&&nb.call(this,a,b)}}
// frottement réel, masses, centres de gravité, roulement et bruits : physique.js
const PHY=PHYSIQUE({THREE,CANNON,W,PM,solids,snd:f=>snd(f),noise:(...a)=>noise(...a),sortie:()=>out,enr:(c,t,k,v,taux,lp)=>BRU.joue(c,out,t,k,v,{taux,lp}),boucle:(n,k,g,o)=>bTenu(n,k,g,o),ecoute:p=>1/(1+(cam.position.distanceTo(p)/15)**2),piece:(x,z)=>({s:'parquet',b:'parquet',k:'vinyle',h:'vinyle'})[roomOf(x,z)]||'pierre',choc:(d,v,mou)=>{if((v*=mou?.4:1)>4.5&&d.home[1]>.6)heard(d,v)}});
for(const b of W.bodies)if(!b.material)b.material=b.type==CANNON.Body.KINEMATIC?PM.chat:PM.sol;
// assises, lit et coussins amortissent ; tables et étagères sonnent comme du bois
for(const q of solids){const x=(q.x0+q.x1)/2,y=q.y1,z=(q.z0+q.z1)/2,m=x>-3.6&&x<5.9&&z>.8&&z<4.7&&y<3.8||x>-2.95&&z<-13.1&&z>-19.9&&y<2.4||Math.hypot(x-AC.x,z-AC.z)<1.5&&y>1||Math.hypot(x-CH.x,z-CH.z)<1.6&&y<2.6;if(m)q.b.material=PM.mou;else if(y>.6&&y<3.2&&x>-8&&q.x1-q.x0<7.5)q.b.material=PM.bois}
const kind=(d,k)=>{k=d.kd||k;d.kind=k;if(d==dSac)k='papier';d.b.material=PM[k];const s=d.b.shapes[0];const V0=s.halfExtents?s.halfExtents.x*s.halfExtents.y*s.halfExtents.z*8:s.radius?4.19*s.radius**3:Math.PI*.05;d.b.linearDamping=k=='peluche'?.35:k=='papier'?.4:k=='balle'?.16:.06;d.b.angularDamping=k=='balle'?.4:k=='peluche'?.5:.2};
const HZ={verre:[2900,9,.2],porc:[1900,7,.16],metal:[1250,16,.4],plast:[620,3,.07],balle:[230,2,.08],bois:[380,3,.09],papier:[900,1,.04],peluche:[160,1,.05]};
function noiseHit(k,v){const[f,q,d]=HZ[k]||HZ.bois,g=Math.min(.5,v*.035)*(k=='peluche'||k=='papier'?.35:1);snd((c,t)=>{noise(c,t,d,f,q,g);if(k=='metal'||k=='verre'||k=='porc'){const o=c.createOscillator(),a=c.createGain();o.frequency.value=f*rnd(.94,1.06);a.gain.setValueAtTime(g*.4,t);a.gain.exponentialRampToValueAtTime(.0005,t+d*1.8);o.connect(a).connect(out);o.start(t);o.stop(t+d*2)}})}
// livres empilés sur la table basse : chaque volume est un corps
const books=[['#7a2f2a',.62,.09,.46],['#d9d2c0',.56,.07,.42],['#2d4a5c',.5,.1,.36]].map(([c,w,h,d],i)=>{const g=grp();box(w,h,d,.01,0,0,0,std(c,{roughness:.6}),g);box(w-.03,h-.03,d-.02,.004,.02,0,0,std('#ece6d6'),g);let y=TY+.012;[.09,.07,.1].slice(0,i).forEach(q=>y+=q+.004);return thing(g,shapes.box(w/2,h/2,d/2),.45-.08*i,[TX+1.72,y+h/2,TZ+.32],{q:.18*i-.1})});
// papier toilette qui se dévide derrière le rouleau
const roll=dyn.find(d=>d.roll),RB_=140,rubn={p:[],m:null};{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(RB_*6),3));const ix=[];for(let i=0;i<RB_-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);g.setDrawRange(0,0);rubn.m=new THREE.Mesh(g,std('#f3f1ea',{roughness:1,side:2}));rubn.m.receiveShadow=true;rubn.m.frustumCulled=false;scene.add(rubn.m)}
function ribbon(){const p=roll.b.position;if(p.y>.35||S.hold==roll)return;const l=rubn.p.at(-1);if(l&&Math.hypot(p.x-l[0],p.z-l[1])<.09)return;if(l&&Math.hypot(p.x-l[0],p.z-l[1])>1)rubn.p=[];if(rubn.p.length>=RB_)rubn.p.shift();rubn.p.push([p.x,p.z,l?Math.atan2(p.x-l[0],p.z-l[1]):0]);const a=rubn.m.geometry.attributes.position;rubn.p.forEach(([x,z,h],i)=>{const y=.012+.018*Math.max(0,Math.sin(i*1.9)*Math.sin(i*.53));a.setXYZ(i*2,x+Math.cos(h)*.16,y,z-Math.sin(h)*.16);a.setXYZ(i*2+1,x-Math.cos(h)*.16,y+.006,z+Math.sin(h)*.16)});a.needsUpdate=true;rubn.m.geometry.setDrawRange(0,Math.max(0,(rubn.p.length-1)*6));rubn.m.geometry.computeVertexNormals()}
// coup de langue ou de patte dans la gamelle : l'eau ondule vraiment (liquides.js)
const splash=()=>{const p=S.pose=='press';LIQ.lape(p&&FT.fL?.m?FT.fL.m:gueule(),p?2.4:1);if(p)LIQ.mouille('fL')};
// coussinets roses sous les pattes
{const pad=std('#c98d86',{roughness:.55});for(const[s,k]of[[1,'L'],[-1,'R']])for(const[b,cx,cz]of[['fp',s*.122,.437],['hp',s*.14,-.54]]){const bb=bone(b+k),A=(x,y,z,a,c,e)=>{const m=new THREE.Mesh(sph_(1,16,12),pad);m.scale.set(a,c,e);m.position.set(x,y,z).sub(R[b+k]);bb.add(m)};A(cx,.012,cz,.026,.012,.022);for(let i=0;i<4;i++){const o=(i-1.5)/1.5;A(cx+o*.034,.012,cz+.045-Math.abs(o)*.014,.0105,.009,.013)}soude(bb,pad)}}
// longs poils clairs à l'intérieur des oreilles, plus denses vers le bord avant
if(0){const hm=new THREE.MeshStandardMaterial({color:'#8f8474',roughness:.95,transparent:true,opacity:.6,depthWrite:false});seed=57;for(const[s,k]of[[1,'L'],[-1,'R']]){const gs=[];for(let i=0;i<90;i++){const u=sr(),in_=i<58,x=s*(in_?.052+u*.045:.165+u*.03),y=(in_?1.33+u*.125:1.33+u*.05)+sr()*.02,z=in_?.888-u*.03:.86-u*.02,a=V(x,y,z),d=V(s*(in_?.5+sr()*.7:-.35-sr()*.3),.35+sr()*.7,.3+sr()*.25).normalize(),L=.045+sr()*.05;gs.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,a.clone().addScaledVector(d,L*.6),a.clone().addScaledVector(d,L).add(V(0,-.012,-.014))),5,.00042+sr()*.0003,3))}const m=new THREE.Mesh(mergeGeometries(gs),hm);m.position.copy(R['ear'+k]).negate();bone('ear'+k).add(m)}}
/* --- visiteuse : une mouche --- */
const fly={on:0,p:V(),v:V(),next:rnd(60,160),m:null};{const g=grp();const b=add(sph_(.022,12,8),blk,0,0,0,g);b.scale.z=1.5;const w=new THREE.MeshBasicMaterial({color:'#cfd6da',transparent:true,opacity:.4,side:2});for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.CircleGeometry(.03,10),w);q.position.set(s*.026,.012,-.008);q.rotation.x=-1.4;g.add(q)}g.visible=false;fly.m=g}

const dot={on:0,p:V(),mv:0,m:new THREE.Mesh(new THREE.CircleGeometry(.055,20),new THREE.MeshBasicMaterial({color:new THREE.Color(5,.25,.2),transparent:true}))};dot.m.rotation.x=-Math.PI/2;dot.m.visible=false;scene.add(dot.m);
/* ---------- La vie qui laisse des traces (vie.js) : objets du quotidien, usures, désordre qui suit la journée ---------- */
const VIE=QUOTIDIEN({THREE,CANNON,W,scene,add,std,box,tube,tex,fin,photo,thing,shapes,solid,post,steel,chr,inox,blk,porc,glassy,cup,mkShoe,mergeGeometries,RoundedBoxGeometry,S,catB,restore,k:{XL,WALLX,WALLZ,ZW,ZB,ZI,DX0,DX1,BR,TX,TY,TZ,DY,CY,cF,KX,KZ0,KZ1,XK,EV,VX,VY,BZM,BZT,HX0,HX1,HZ0,HZ1},
 get cam(){return cam},jourR:(...a)=>jourR(...a),hour:()=>hour(),dodo:i=>dodo(i),humains:()=>PERS.map(p=>p.Hu),mains:i=>avec(i,()=>[hw('haL'),hw('haR')]),pieds:h=>avec(PERS.findIndex(p=>p.Hu===h),()=>[hw('ftL'),hw('ftR')].map(v=>[v.x,v.z])),
 visible:(x,z,r)=>VIS[room||'s'].includes(roomOf(x,z))&&enVue(x,z,r),neuf:d=>{if(d.y<.9&&rm(d.x,d.z)==rm()&&champVue(d.x,d.y,d.z,8,2))intrigue({n:'q_'+d.id,d:d.d,f:.2,r:1.15,p:()=>[d.x,d.y+.1,d.z]},.9)}});
/* ---------- Tabouret, corbeille, livres et quilles que ses courses renversent (objets.js) ---------- */
const OBJ=RENVERSE({piece:(x,z)=>roomOf(x,z),THREE,CANNON,scene,std,tex,body,mergeGeometries,RoundedBoxGeometry,S,restore,get GR(){return GR},humains:()=>PERS.map(p=>p.Hu),mains:i=>avec(i,()=>[hw('haL'),hw('haR')])});
for(const[q,k]of[[dBall,'balle'],[dRem,'plast'],[dyn[2],'peluche'],[dPil,'peluche'],[dMou,'peluche'],[dPom,'peluche'],[dFis,'peluche'],[dSpr,'peluche'],[roll,'papier'],[bowl1,'porc'],[bowl2,'porc']])kind(q,k);for(const q of[bowl1,bowl2]){q.b.collisionFilterMask=1;q.b.angularDamping=.995;q.b.linearDamping=.6}for(const d of dyn)if(!d.kind)kind(d,books.includes(d)?'bois':d.brk?(d.mat[0]==glassy?'verre':'porc'):d.home[0]>-17&&d.home[1]>CY&&Math.abs(d.home[2]-3.9)<.2?'metal':'plast');
PHY.prepare(dyn,{garde:[bowl1,bowl2,dSac,dPil,...OBJ.garde]});
const jet=add(new THREE.CylinderGeometry(.02,.016,.95,14),new THREE.MeshPhysicalMaterial({color:'#e8f4f8',transparent:true,opacity:.55,roughness:.05}),EV.jx,CY-.21,EV.jz);jet.visible=false;jet.castShadow=false;
/* --- regrouper les décors fixes par pièce et par matière : bien moins d'appels au processeur graphique --- */
const roomOf=(x,z)=>z<-24.4?'r':z>9.75&&x>-17.7?'c':x<-26.22||z>9.3&&x<-18.6?'p':x>-8.85?(z<-7.2?'b':'s'):x>-17.7?'k':z>3.7?'h':'d',VIS={s:'sbkh',b:'bs',k:'kshd',h:'hkds',d:'dh',p:'p',c:'sbk',r:'bs'},tagged=[];
/* ---------- L'humain de Boba : personnage sculpté (surfaces implicites), articulé, veste polaire camouflage, jean clair, chaussettes ---------- */
const lss=(x,a,b)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// têtes détaillées (visages.js et tetes.js) ; sans elles, l'ancienne tête sculptée ci-dessous sert de secours
const TT_=window.TETES?await window.TETES():null;
const mkHum=creeFabriqueHumain({D,DOUX,RoundedBoxGeometry,THREE,TT_,V,clamp,coat,fin,lerp,lss,mergeGeometries,get AIR(){return AIR},get now(){return now}});
let HUM=mkHum(0);const HUM0=HUM,HUM1=mkHum(1);

// matières unies : couleur, rugosité et métal passent dans les sommets, tout ce qui est uni dans une pièce se dessine en une fois
const UNI_={},unie=(s,e)=>UNI_[s+'|'+e]??=(()=>{const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:1,metalness:1,vertexColors:true,side:s,envMapIntensity:e});m.defines={...m.defines,MICRO:''};m.customProgramCacheKey=()=>'unie';
 m.onBeforeCompile=h=>{h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 rm;varying vec2 vRm;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRm=rm;');h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRm;').replace('#include <roughnessmap_fragment>',THREE.ShaderChunk.roughnessmap_fragment.replace('float roughnessFactor = roughness;','float roughnessFactor = vRm.x;')).replace('#include <metalnessmap_fragment>',THREE.ShaderChunk.metalnessmap_fragment.replace('float metalnessFactor = metalness;','float metalnessFactor = vRm.y;'))};return m})(),
 estUnie=t=>t.type=='MeshStandardMaterial'&&!t.map&&!t.bumpMap&&!t.roughnessMap&&!t.metalnessMap&&!t.normalMap&&!t.aoMap&&!t.emissiveMap&&!t.envMap&&!t.displacementMap&&!t.lightMap&&!t.vertexColors&&!t.flatShading&&!t.wireframe&&!t.emissive.getHex()&&!Object.hasOwn(t,'onBeforeCompile')&&!Object.hasOwn(t,'customProgramCacheKey')&&Object.keys(t.defines||{}).every(k=>k=='STANDARD'||k=='MICRO');
function bake(){scene.updateMatrixWorld(true);const skip=new Set([cat,occ_,kM,PCH.g,...dyn.map(d=>d.mesh),...pends.map(p=>p.g),...TWR.b.map(b=>b.m),mirror,rubn.m,...POM.mobiles,dot.m,...VIE.mobiles,...cloths.map(c=>c.m),disc,globe,bulb1,bulb2,kbulb,scr,cb,bb,OUT.c,OUT.r,...Object.values(FEN).flatMap(f=>f.G.map(g=>g[0]))]),bins=new Map(),bx=new THREE.Box3(),c=V(),rmv=[];
 for(const o of[...scene.children]){if(skip.has(o)||o.isLight||(o.isObject3D&&!o.isMesh&&!o.isGroup))continue;bx.setFromObject(o);bx.getCenter(c);const r=roomOf(c.x,c.z);
  o.traverse(m=>{if(!m.isMesh||skip.has(m))return;const t=m.material;if(!t.isMeshStandardMaterial||t.transparent||t.alphaTest||m.children.some(q=>skip.has(q)))return;const un=estUnie(t),cu=t.customProgramCacheKey?.(),k=un?[r,m.castShadow,m.receiveShadow,'uni',t.side,t.envMapIntensity].join():[r,m.castShadow,m.receiveShadow,/^dent/.test(cu)||t.vertexColors?t.uuid:[t.color.getHex(),t.roughness,t.metalness,t.side,t.envMapIntensity,t.map?.uuid,t.bumpMap?.uuid,t.bumpScale,t.roughnessMap?.uuid,t.emissive.getHex(),t.emissiveIntensity,t.type]].join();
   let g=m.geometry.clone();for(const a in g.attributes)if(!/^(position|normal|uv)$/.test(a))g.deleteAttribute(a);const n=g.attributes.position.count;if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*2),2));if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i));g.applyMatrix4(m.matrixWorld);if(m.matrixWorld.determinant()<0){const q=g.index.array;for(let i=0;i<q.length;i+=3)[q[i],q[i+1]]=[q[i+1],q[i]]}g.morphAttributes={};if(un){const c=new Float32Array(n*3),q=new Float32Array(n*2);for(let i=0;i<n;i++){c[i*3]=t.color.r;c[i*3+1]=t.color.g;c[i*3+2]=t.color.b;q[i*2]=t.roughness;q[i*2+1]=t.metalness}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('rm',new THREE.BufferAttribute(q,2));g.deleteAttribute('uv')}
   (bins.get(k)||bins.set(k,{r,t:un?unie(t.side,t.envMapIntensity):t,cs:m.castShadow,rs:m.receiveShadow,g:[]}).get(k)).g.push(g);rmv.push(m)});tagged.push([o,r])}
 for(const m of rmv){for(const q of[...m.children])if(!rmv.includes(q)&&q.isMesh){scene.attach(q);tagged.push([q,roomOf(q.position.x,q.position.z)])}}
 for(const m of rmv)m.removeFromParent();
 for(const b of bins.values()){let t_=b.t;if(!Object.hasOwn(t_,'onBeforeCompile')){t_=b.t.clone();t_.defines={...b.t.defines};if(RELM.includes(b.t))RELM.push(t_)}t_.defines={...t_.defines,MICRO:''};const m=new THREE.Mesh(mergeGeometries(b.g),t_);m.castShadow=b.cs;m.receiveShadow=b.rs;scene.add(m);tagged.push([m,b.r])}}

for(const k in FEN)for(const[g]of FEN[k].G)tagged.push([g,k]);
/* --- lumières : cinq sources réaffectées selon la pièce où se trouve la caméra --- */
const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:60});sun.shadow.bias=-.0011;sun.shadow.normalBias=.075;sun.shadow.radius=3.2;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight('#fff','#a77',1),PL=[0,1,2,3,4].map(()=>{const l=new THREE.PointLight('#fff',1,20,1.7);scene.add(l);return l});scene.add(hemi);
// en journée, murs et plafond arrêtent le soleil : il n'entre que par les fenêtres
const occ={};{const m=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
 for(const[k,x0,x1,z0,z1,w,zz]of[['s',XL,WALLX,WALLZ,ZW,LW,ZW+.3],['b',XL,BR,ZB,ZI,BW,ZB-.5],['k',KX,XK,KZ0,KZ1,KW,KZ1+.35]]){const gp=occ[k]=new THREE.Group();occ_.add(gp);const o=(...a)=>{bar(...a,m,gp).receiveShadow=false};o(x0-2,x1+2,H+.1,H+.4,z0-1,z1+1);o(x0-12,w[0],0,H+8,zz,zz+.2);o(w[1],x1+12,0,H+8,zz,zz+.2);o(w[0],w[1],w[3],H+8,zz,zz+.2);o(w[0],w[1],0,w[2],zz,zz+.2)}}
const lU=[LP.x,8.7,LP.z+.6],lG=[GP.x-.45,GP.y+.72,GP.z-.45],lT=[TVX,3.3,CZ+1.8],lN=[NX,NY-.2,WALLZ+.9],lB=[-5.5,7,-15],l1=[B1.x+.45,B1.y+.2,B1.z+.7],l2=[B2.x-1.2,B2.y+.1,B2.z+1.1];
const L={
 day:{hs:'#dfe9ff',hg:'#a07a58',hi:.66,ex:1.08,lum:.95,pu:.6,env:.5,bg:'#cfd6da',rim:'#8a8f9a',on:0,
  sun:['#fff0d2',7.5],li:[[[-.1,6.4,ZW+2.2],'#e6efff',44,24],[[-7,8,2],'#fff3e2',9,16],[lT,'#3d6dff',5,9],[lN,'#a51dff',3,8],[[-3.6,6.4,ZB-2],'#e6efff',30,18]],
  lb:[[[-3.6,6.4,ZB-2.2],'#e6efff',44,24],[[-6,8,-12],'#fff3e2',9,16],[[-6.4,7,-4],'#fff3e2',10,10],[[0,8,-13],'#fff3e2',8,12],[[0,0,0],'#000',0,1]]},
 eve:{hs:'#8ea4cf',hg:'#6a4226',hi:.36,ex:1.12,lum:.85,pu:.82,env:.13,bg:'#0b0e16',rim:'#b58a5c',on:1,
  sun:['#ffdfb8',1.7],li:[[lU,'#ffefcf',46,24],[lG,'#ffd98a',12,11],[lT,'#3d6dff',9,11],[lN,'#c026e0',8,9],[lB,'#ffcf8f',30,13]],
  lb:[[l2,'#ffe0b4',28,20],[l1,'#ffd99e',19,17],[[-2,9.6,-14.5],'#ffe6c4',16,18],[[-6.4,7.5,-5],'#ffefcf',16,12],[[0,0,0],'#000',0,1]]},
 night:{hs:'#4d63a8',hg:'#231c1e',hi:.44,ex:1.6,lum:.66,pu:.95,env:.12,bg:'#0b0d14',rim:'#6a5a9c',on:0,
  sun:['#9fb6ff',2.6],li:[[[-.1,6.6,ZW+2],'#7f93d6',14,22],[lG,'#ffcf73',16,12],[lT,'#3d6dff',13,12],[lN,'#a51dff',11,10],[lB,'#ffb765',8,12]],
  lb:[[[-3.6,6.6,ZB-2],'#7f93d6',18,22],[l1,'#ffb765',17,17],[[-6.4,6,-5.5],'#5a5cff',7,11],[[0,0,0],'#000',0,1],[[0,0,0],'#000',0,1]]}};
{for(const c of catB)c.b.position.set(0,-50,0);for(let i=0;i<420;i++)W.step(1/120);for(const d of dyn){const p=d.b.position;if(p.y<-.5||Math.hypot(p.x-d.home[0],p.z-d.home[2])>1.6)continue;d.home=[p.x,p.y,p.z];d.q_=d.b.quaternion.clone();d.b.velocity.setZero();d.b.angularVelocity.setZero();d.b.sleep()}}
let mood='',room='';VIE.place(tagged);bake();
/* --- le palier et l'escalier de l'immeuble (palier.js) --- */
const PAL=creePalier({THREE,CANNON,W,scene,add,std,tex,photo,creuse,solid,solids,walls,mergeGeometries,RoundedBoxGeometry,brass,glassM,ironT,sky,snd:f=>snd(f),noise:(...a)=>noise(...a)});tagged.push([PAL.G,'p']);
// porte ouverte, on voit le palier depuis l'enfilade entrée-cuisine-salon, et l'inverse
// (on ne dessine l'autre côté que si la caméra regarde dans l'axe des portes)
const enfilade=v=>{Object.assign(VIS,{s:v&1?'sbkhp':'sbkh',k:v&1?'kshdp':'kshd',h:v&1?'hkdsp':'hkds',p:v&2?'phks':v&4?'ph':'p'});for(const[o,q]of tagged)o.visible=VIS[room||'s'].includes(q);OBJ.voit(VIS[room||'s']);PAL.DR.visible=VIS[room||'s'].includes('h')||room=='p'};
const NL=[[0,0,0],'#000',0,1],kB=[KB.x,KB.y-.25,KB.z+.1];
Object.assign(L.day,{lk:[[[-13.2,6.2,KZ1+2],'#e6efff',24,20],[kB,'#ffeccb',9,13],[[-6,7,5],'#fff3e2',9,10],[[-21,8.4,6],'#ffe9cf',9,9],NL],lh:[[[-21.5,9,6.2],'#ffeedd',22,14],[[-14,7,5],'#eef2ff',14,11],[[-23.6,7,0],'#fff6ea',8,9],NL,NL],ld:[[[VX,6.9,BZM+1.1],'#fff1dc',11,9],[[-21.5,8.4,.8],'#fff6ea',22,14],[[-23.8,7,6],'#ffeedd',8,9],NL,NL]});
Object.assign(L.eve,{lk:[[kB,'#ffe6bf',28,18],[[-13.5,9.4,4.6],'#ffe6bd',11,14],[[-6,7.5,4],'#ffe6c4',12,11],[[-21.5,8.6,6],'#ffdfc4',10,10],NL],lh:[[[-21.8,9.1,6.1],'#ffe4cc',24,15],[[-15,7.6,4.8],'#ffdc9e',18,11],[[-23.6,7,0],'#fff0dc',8,9],NL,NL],ld:[[[VX,6.9,BZM+1.1],'#fff0d8',13,10],[[-21.5,8.5,.8],'#fff3e4',24,14],[[-23.8,7,6],'#ffe4cc',9,9],NL,NL]});
Object.assign(L.night,{lk:[[[-13.2,6.2,KZ1+2],'#7f93d6',17,20],[[-6,6,4],'#6a5cff',7,11],[[-21.5,8,6],'#8f97c8',4,10],NL,NL],lh:[[[-15,7,5],'#7f93d6',12,14],[[-22,9,6],'#8f97c8',6,13],[[-23.6,6,0],'#ffcf8f',5,8],NL,NL],ld:[[[VX,6.9,BZM+1.1],'#ffd9a0',12,12],[[-23.8,7,6],'#7f93d6',6,9],[[-21,8,1],'#8f97c8',5,12],NL,NL]});
L.gold={...L.day,ex:1.05,hi:.42,env:.3,hs:'#b9c4ea',hg:'#8a5a38',rim:'#d08a50',pu:.7,sun:['#ff9d4a',9],bg:'#d9a878'};for(const k of['li','lb','lk'])L.gold[k]=L.gold[k].map(q=>q===NL?q:[q[0],q[1]=='#e6efff'?'#ffcf9c':q[1],q[2]*.75,q[3]]);for(const m in L)L[m].ls=L[m].li;
{const cour={day:[[[1,13,18],'#dfeaff',62,42],[[-7,7,19],'#efe6d6',26,34]],gold:[[[1,12,18],'#d9c6d6',42,42],[[-7,7,19],'#ffcf9c',22,34]],eve:[[[3.2,7.5,18],'#ffd9ae',58,34],[[-7,4.5,16.5],'#d8c8e0',24,28]],night:[[[1,12,17],'#8fa6e6',34,40],[[-7,4,17],'#8f97c8',12,28]]},
 rue={day:[[[-3,14,-33],'#e6efff',60,46],[[-9,3,-34],'#fff0dc',26,40]],gold:[[[-3,13,-33],'#dccad6',40,46],[[-9,4,-34],'#ffbf80',34,40]],eve:[[[1.5,8,-35],'#ffc480',46,44],[[-9,-6,-37],'#ffe9cf',34,46]],night:[[[1.5,9,-35],'#ffb970',26,44],[[-9,10,-34],'#8fa6e6',13,40]]};
 for(const m in L){const a=L[m].li,b=L[m].lb,e=m=='eve',Z=[[0,0,0],'#000',0,1];L[m].lc=[e?a[0]:a[1],e?a[1]:m=='night'?a[4]:a[3],a[2],...cour[m]];L[m].lr=[...(e?b.slice(0,3):[b[1],b[2],b[3]||Z]),...rue[m]]}}
{const lp=PAL.lampe,F=PAL.F,x=(c,j)=>[[lp,'#fff3e2',62,34],[[PAL.XW-1.6,3,16.8],...j],[[-26.6,F+8.9,15.5],'#fff3e2',46,26],[[-22.6,-F+5.6,15.4],'#fff3e2',52,14],[[-24.4,6.6,6.1],c,0,14]];
 L.day.lp=x('#ffdca8',['#dfe9ff',20,17]);L.gold.lp=x('#ffc98a',['#ffcf9c',18,17]);L.eve.lp=x('#ffc46e',['#46558a',3,12]);L.night.lp=x('#ffb765',['#7f93d6',7,14])}
// la lampe principale de chaque pièce porte de vraies ombres ; elle prend l'essentiel de l'éclat de la lampe d'origine
const LS=new THREE.SpotLight('#fff',0,30,1.28,.5,1.7);LS.castShadow=true;LS.shadow.mapSize.set(2048,2048);LS.shadow.camera.near=.95;LS.shadow.bias=-.0006;LS.shadow.normalBias=.045;LS.shadow.radius=4.5;LS.shadow.autoUpdate=false;sun.shadow.autoUpdate=false;scene.add(LS,LS.target);
const LO={s:{eve:[0,-1.4,-.2,1.28],night:[1,-1.5,-.4,1.2]},b:{eve:[0,-1.6,-15.6,1.28],night:[1,-1.2,-14,1.2]},k:{eve:[0,-13.2,4.1,1.32]},h:{day:[0,-21.6,6,1.32],gold:[0,-21.6,6,1.32],eve:[0,-21.8,6,1.32]},d:{day:[1,-21.8,.4,1.3],gold:[1,-21.8,.4,1.3],eve:[1,-21.8,.4,1.3]}};
// taille apparente de chaque lampe (plus elle est large, plus l'ombre est douce)
const LT={s:{eve:1.5,night:.62},b:{eve:.8,night:.45},k:{eve:.4}},FENL={s:[-.1,5.3,ZW-.12,-1,2.3,XL,WALLX,WALLZ-.2,ZW],b:[-3.65,5.4,ZB+.12,1,2.2,XL,BR,ZB,ZI+.2],k:[-13.25,6,KZ1-.12,-1,1.6,KX,XK,KZ0-.2,KZ1]};
const lampePort=r=>{const o=LO[r]?.[mood],f=FENL[r];OM.F.w=0;OM.P.z=mood=='eve'?.2:.026;
 // le jour, la fenêtre est la grande lampe de la pièce : elle ne fait que porter les ombres, sa lumière est déjà dans la grille calculée
 if(!o&&f&&DOUX&&VOL){LS.position.set(f[0],f[1],f[2]);LS.color.set('#fff');LS.intensity=.02;LS.distance=34;LS.angle=1.3;LS.target.position.set(f[0],2.2,f[2]+f[3]*9);LS.target.updateMatrixWorld();OM.F.set(f[0],f[1],f[2],{day:.62,gold:.5,night:.4}[mood]||0);OM.B.set(f[5],f[6],f[7],f[8]);OM.L.set(.95,34,f[4],Math.tan(1.3));return}
 if(!o){LS.intensity=0;return}OM.L.set(.95,PL[o[0]].distance*1.35,LT[r]?.[mood]||.6,Math.tan(o[3]));const q=PL[o[0]];LS.position.copy(q.position);LS.color.copy(q.color);LS.intensity=q.intensity*1.3;LS.distance=q.distance*1.35;LS.angle=o[3];LS.target.position.set(o[1],0,o[2]);LS.target.updateMatrixWorld();q.intensity*=.26;q.userData.i=q.intensity;if(mood=='eve')sun.intensity*=.1};
// dosage de la lumière calculée : chaque lampe du jeu nourrit sa couche ; les lampes d'appoint qui imitaient les rebonds s'effacent
const VS=[['source1',-3.35,8.7,-5.4],['source2',4.85,3.65,2.95],['source3',1.8,3.3,-4.28],['source4',.35,6.35,-6.1],['source5',2.5,5.25,-21.2],['source6',-6.3,5.2,-22.35],['source7',-13.6,7.75,4.1],['source8',-21.8,9.1,6.1],['source9',-21.8,6.9,-2.4],['source10',-21.5,8.5,.8]],VK={ciel:{day:135,gold:80,eve:.6,night:30},ap:{f:.4,x:.16}};
const doseVol=(m,l)=>{const c=new THREE.Color(),R=[],w=new Map();c.set({day:'#fbf5ea',gold:'#ffcf9f',eve:'#8ea4cf',night:'#7f93d6'}[m]);const k=VK.ciel[m];R.push(['ciel',c.r*k,c.g*k,c.b*k]);
 if(m!='eve'){c.set(l.sun[0]);const i=l.sun[1]*.8/Math.PI*(m=='night'?3:5),b=m=='gold'?'_or':'_jour';for(const q of['soleil','chambre'])R.push([q+b,c.r*i,c.g*i,c.b*i])}
 for(const n of['li','lb','lk','lh','ld'])for(const q of l[n]){const s=VS.find(v=>Math.hypot(v[1]-q[0][0],v[2]-q[0][1],v[3]-q[0][2])<.7);if(s&&s[0]!='source3'&&!w.has(s[0])){w.set(s[0],1);c.set(q[1]);const i=q[2]*1.3;R.push([s[0],c.r*i,c.g*i,c.b*i])}}return R};
if(VOL){const vu=new Set();for(const m in L)for(const n of['li','lb','lk','lh','ld'])for(const q of L[m][n]){if(vu.has(q)||!q[2])continue;vu.add(q);if(VS.some(v=>Math.hypot(v[1]-q[0][0],v[2]-q[0][1],v[3]-q[0][2])<.7))continue;const fen=q[0][2]>7.9||q[0][2]<ZB+.1||n=='lb'&&q[0][2]<ZB-1||q[0][2]==KZ1+2;q.b0=q[2];q[2]*=fen?VK.ap.f:VK.ap.x}}
// l'œil s'adapte à la pièce : côté cour, le jour, il fait plus sombre
const VX_={s:{day:1.36,gold:1.24,night:1.1},k:{day:1.12,gold:1.1},b:{day:1.04},h:{day:1.05}};
// le palier : le jour des fenêtres suit l'heure, les lampes suivent la minuterie en direct ; la fausse lampe de fenêtre s'efface
const VKP={ciel:{day:60,gold:42,eve:.5,night:8},lampe:62,sol:.2},palLum=()=>{if(!VOL?.pal)return;const m=mood||'eve',c=new THREE.Color({day:'#e6eefb',gold:'#ffd9ae',eve:'#8ea4cf',night:'#8b9ccf'}[m]),k=VKP.ciel[m],i=VKP.lampe*PAL.MI.f;VOL.PC.set(c.r*k,c.g*k,c.b*k);c.set('#fff3e2');VOL.PM.set(c.r*i,c.g*i,c.b*i,.04+.26*PAL.MI.f)};
if(VOL?.pal)for(const m in L){const l=L[m].lp;l[1][2]*=.12;l[2][2]*=.6;l[3][2]*=.5}
let volM='';const volHeure=()=>{if(!VOL||volM==mood||!mood)return;volM=mood;if(VOL.pret(mood))VOL.pose();else VOL.melange(doseVol(mood,L[mood]),'source3');VOL.P.x=1;VOL.P.w={day:.2,gold:.16,eve:.2,night:.09}[mood]},telC=new THREE.Color();
// les lampes, le soleil et ce qui est visible depuis la pièce r
const eclaire=r=>{const l=L[mood],cs={s:[-1.2,.6],b:[-2.4,-14.7],k:[-13.3,4],h:[-22,5],d:[-22,1],p:[-25.4,14.6],c:[-1.2,10],r:[-3.6,-24.7]}[r],day=mood!='eve';l['l'+r].forEach(([p,col,i,rg],k)=>{const q=PL[k];q.position.set(...p);q.color.set(col);q.intensity=q.userData.i=i;q.distance=rg});
 const win='sbkr'.includes(r);sun.color.set(l.sun[0]);sun.intensity=l.sun[1]*.8*(r=='c'?.02:day&&!win?.16:1);for(const k in occ)occ[k].visible=day&&k==(r=='r'?'b':r);const p=r=='p'?[-5.6,17,.5]:day?((q=>r=='b'||r=='r'?[-3,q,-17]:win?[-4,q,17]:[3,18,5])({day:15,gold:7.5,night:12}[mood])):r=='b'?[9,14,-8]:r=='s'?[-5,14,-9]:[1.5,18,2];sun.position.set(cs[0]+p[0],p[1],cs[1]+p[2]);sun.target.position.set(cs[0],0,cs[1]);
 for(const[o,q]of tagged)o.visible=VIS[r].includes(q);OBJ.voit(VIS[r]);PAL.DR.visible=VIS[r].includes('h')||r=='p';hemi.color.set(r=='p'?'#cdd8e8':l.hs);hemi.groundColor.set(r=='p'?'#a79c8c':l.hg);if(r=='p'){sun.color.set('#fff0dc');sun.intensity=1.6*(VOL?.pal?VKP.sol:1)}mirror.visible=r=='d'||r=='h';lampePort(r)};
function setLights(){volHeure();palLum();const r=room||'s';eclaire(r);sun.shadow.needsUpdate=true;LS.shadow.needsUpdate=LS.intensity>0;ren.toneMappingExposure=r=='p'?1.42:L[mood].ex*(VOL?VX_[r]?.[mood]??1:1);tvOn();atmos();if(room)roomLight()}
// toutes les matières transparentes et lisses deviennent du vrai verre ; les vitres sont presque incolores
glassM.opacity=.035;let nVer=0;scene.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))if(m.isMeshStandardMaterial&&m.transparent&&m.opacity<.6&&m.roughness<=.3&&!m.map&&!m.alphaMap&&!('VERRE'in(m.defines||{}))){verre(m,m==glassM?m.opacity:m.opacity*.62);nVer++}});
const cubeRT=new THREE.WebGLCubeRenderTarget(DOUX?256:192,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),cubeC=new THREE.CubeCamera(.1,260,cubeRT),pmG=new THREE.PMREMGenerator(ren),envC=new Map();
const poseCap=(r=room||'s')=>{const q=RB[r];cubeC.position.set((q[0]+q[1])/2,q[4]*.42,(q[2]+q[3])/2);if(r=='b')cubeC.position.x=-2;if(r=='s')cubeC.position.set(-2.2,3.9,1.2);if(r=='c')cubeC.position.set(-.2,3.6,13.4);if(r=='r')cubeC.position.set(-3.65,3.6,-27.4);if(r=='p')cubeC.position.set(-28,4.2,13.5);
 RFL.a.set(q[0],0,q[2]);RFL.b.set(q[1],q[4],q[3]);RFL.c.set(...cubeC.position,r=='c'||r=='r'?0:1)};
/* Reflets d'une pièce : six vues éclairées par le studio neutre, un flou, six vues éclairées par ce premier résultat, un flou. Quatorze étapes.
   Pendant l'écran d'attente (REF.tout), d'un coup. En jeu, quand l'heure change, une étape par image : les reflets de l'heure passée servent en attendant ;
   les autres pièces suivent, une étape toutes les trois images, pour être prêtes avant que la caméra n'y aille. envC : un résultat par pièce, sous la clé pièce + heure. */
const REF={tout:1,j:null,n:0,fait:0,tmp:null,vu:null},envDe=r=>{for(const q of envC)if(q[0][0]==r)return q},
 envMet=e=>{const a=ren.getRenderTarget();mCp.uniforms.t.value=e.texture;pass(mCp,ENV);ren.setRenderTarget(a)};
// une prise de vue change les lumières et cache les personnages : tout est noté avant, et remis en place aussitôt après
const garde_=()=>{const A=[],n=(o,...K)=>{for(const k of K)A.push([o,k,o[k]])},v=(...O)=>{for(const o of O)A.push([o,'',o.toArray()])};
 for(const l of PL){v(l.position,l.color);n(l,'intensity','distance');n(l.userData,'i')}v(sun.color,sun.position,sun.target.position,LS.color,LS.position,LS.target.position,hemi.color,hemi.groundColor,OM.P,OM.L,OM.F,OM.B,RFL.a,RFL.b,RFL.c);
 n(sun,'intensity');n(LS,'intensity','distance','angle');n(hemi,'intensity');n(rimL,'intensity');n(scene,'environmentIntensity');for(const o of[...Object.values(occ),...tagged.map(t=>t[0]),PAL.DR,OUT.c,OUT.r,cat,HUM0.G,HUM1.G,mirror,dust,...Object.values(beams),...halos.map(h=>h[0])])n(o,'visible');
 return()=>{for(const[o,k,x]of A)if(k)o[k]=x;else o.fromArray(x)}};
const refPas=()=>{const j=REF.j,{r,i}=j,p=i>6,f=i%7,l=L[mood];j.i++;
 if(f==6){if(!p){REF.tmp=pmG.fromCubemap(cubeRT.texture,REF.tmp);return}const a=envDe(r),e=pmG.fromCubemap(cubeRT.texture,a?.[1]);if(a)envC.delete(a[0]);envC.set(r+mood,e);REF.j=null;if(!REF.tout&&r==room)roomLight();return}
 const rend=garde_(),mi=PAL.MI.f;try{eclaire(r);if(r=='s'||r=='c')PL[2].color.set(j.tv);poseCap(r);if(!p)RFL.c.w=0;for(const o of[cat,HUM0.G,HUM1.G,mirror,dust,...Object.values(beams),...halos.map(h=>h[0])])o.visible=false;OUT.c.visible='skhc'.includes(r);OUT.r.visible='br'.includes(r);
  if(mi<.995){PAL.MI.f=1;PAL.tick(0,0);palLum()}rimL.intensity=0;hemi.intensity=l.hi*(p?.3:1);scene.environmentIntensity=p?.85:l.env;if(!REF.tout||i%7==0)envMet(p?REF.tmp:env0);
  if(!REF.tout||!i){sun.shadow.needsUpdate=true;LS.shadow.needsUpdate=LS.intensity>0;ren.shadowMap.needsUpdate=true}
  if(cubeC.coordinateSystem!==ren.coordinateSystem){cubeC.coordinateSystem=ren.coordinateSystem;cubeC.updateCoordinateSystem()}cubeC.updateMatrixWorld();
  const a=ren.getRenderTarget(),t=cubeRT.texture;t.generateMipmaps=f==5;ren.setRenderTarget(cubeRT,f);ren.render(scene,cubeC.children[f]);t.generateMipmaps=true;ren.setRenderTarget(a)}
 finally{rend();if(mi<.995){PAL.MI.f=mi;PAL.tick(0,0);palLum()}if(!REF.tout){envMet(REF.vu);sun.shadow.needsUpdate=true;LS.shadow.needsUpdate=LS.intensity>0}}};
const refJob=r=>({r,m:mood,i:0,tv:cab.col()});
function roomLight(){const k=room+mood;poseCap();if(!envC.has(k)&&REF.tout){REF.j=refJob(room);while(REF.j)refPas();sun.shadow.needsUpdate=true;LS.shadow.needsUpdate=LS.intensity>0}
 envMet(REF.vu=envC.get(k)||envDe(room)?.[1]||env0);scene.environmentIntensity={day:.9,gold:1,eve:1,night:1.1}[mood]*({k:.66,d:.78,h:.86,p:.8}[room]||1.12);PAL.env=scene.environmentIntensity;hemi.intensity=L[mood].hi*.55}
// après chaque image du jeu ; répond vrai s'il y a eu du travail
const refSuite=()=>{if(REF.tout||REF.ok==mood||!room)return 0;const vu=envC.has(room+mood);if(REF.j&&(REF.j.m!=mood||!vu&&REF.j.r!=room))REF.j=null;
 if(!REF.j){const r=vu?[...'skbhdcrp'].find(r=>!envC.has(r+mood)):room;if(!r){REF.ok=mood;return 0}REF.j=refJob(r)}if(REF.j.r!=room&&++REF.n%(avg>.02?6:3))return 0;refPas();return 1};
function tvOn(){const on=opt.tv!='off';tvU.b.value=on?(mood=='day'?.8:1):0;if(!room||room=='s'||room=='c'){PL[2].userData.i=on?L[mood].li[2][2]*1.25:0;PL[2].color.set(cab.col())}else PL[2].userData.i=null}
function setMood(m){if(m==mood)return;mood=m;const l=L[m];hemi.color.set(l.hs);hemi.groundColor.set(l.hg);hemi.intensity=l.hi;disc.material.emissiveIntensity=l.on?5:.05;globe.material.emissiveIntensity=m=='night'?2:l.on?1.8:.03;bulb1.material.emissiveIntensity=m=='day'||m=='gold'?.05:3.4;bulb2.material.emissiveIntensity=l.on?3:.05;kbulb.material.emissiveIntensity=m=='eve'?4:.05;
 ren.toneMappingExposure=l.ex;eyeU.lum.value=l.lum;eyeU.open.value=l.pu;scene.background=new THREE.Color(l.bg);uni.uRim.value.set(l.rim).multiplyScalar(.3);glow.material.opacity=m=='day'||m=='gold'?.3:.85;ville(m);PAL.cour.peint(m);setLights()}

/* ---------- 7. Déplacements et comportement ---------- */
S.T=.8;S.on=null;let plan=[];
const ad=a=>Math.atan2(Math.sin(a),Math.cos(a));
// carte des passages libres et recherche de chemin
const GR={x0:-30.6,z0:-23.8,s:.2,w:184,h:234},free=new Uint8Array(GR.w*GR.h);
const wx=i=>GR.x0+(i+.5)*GR.s,wz=j=>GR.z0+(j+.5)*GR.s;
for(let j=0;j<GR.h;j++)for(let i=0;i<GR.w;i++){const x=wx(i),z=wz(j);free[i+j*GR.w]=!solids.some(b=>b.nav&&b.y0<.8&&Math.hypot(x-clamp(x,b.x0,b.x1),z-clamp(z,b.z0,b.z1))<(b.fin?.32:.46))?1:0}
const bas=new Uint8Array(free.length);for(let j=0;j<GR.h;j++)for(let i=0;i<GR.w;i++)for(const q of PLA)if(sousPLA(q,wx(i),wz(j)))bas[i+j*GR.w]=q[4]<1.3?2:1;
for(let j=0;j<GR.h;j++)for(let i=0;i<GR.w;i++){const x=wx(i),z=wz(j);if(x>PAL.XE-.2&&z>PAL.ZN&&x<PAL.XW&&Math.hypot(x-clamp(x,PAL.gx(1.05),PAL.gx(1.6)),z-clamp(z,PAL.gz(1.42),PAL.gz(2.64)))<1.75)bas[i+j*GR.w]=1}
const plafond=(x,z)=>{let y=9;for(const q of PLA)if(sousPLA(q,x,z))y=Math.min(y,q[4]);return y};
// ne garder que la zone réellement accessible
{const st=[Math.floor((-5-GR.x0)/GR.s)+Math.floor((1.8-GR.z0)/GR.s)*GR.w],ok=new Uint8Array(free.length);ok[st[0]]=1;while(st.length){const k=st.pop();for(const d of[1,-1,GR.w,-GR.w])if(free[k+d]&&!ok[k+d]){ok[k+d]=1;st.push(k+d)}}free.set(ok)}
const cell=(x,z)=>{const i=clamp(Math.floor((x-GR.x0)/GR.s),0,GR.w-1),j=clamp(Math.floor((z-GR.z0)/GR.s),0,GR.h-1);if(free[i+j*GR.w])return i+j*GR.w;let b=-1,bd=1e9;for(let r=1;r<GR.h&&r*r<=bd;r++)for(let v=Math.max(0,j-r);v<=Math.min(GR.h-1,j+r);v++)for(let u=i-r;u<=i+r;u+=v==j-r||v==j+r?1:2*r){if(u<0||u>=GR.w||!free[u+v*GR.w])continue;const d=(u-i)**2+(v-j)**2;if(d<bd){bd=d;b=u+v*GR.w}}return b};
const ci_=(x,z)=>clamp(Math.floor((x-GR.x0)/GR.s),0,GR.w-1)+clamp(Math.floor((z-GR.z0)/GR.s),0,GR.h-1)*GR.w;
const see=(a,b)=>{const ax=a[0],az=a[1],dx=b[0]-ax,dz=b[1]-az,lo=bas[ci_(ax,az)]||bas[ci_(b[0],b[1])],n=Math.ceil(Math.hypot(dx,dz)/.08);for(let i=1;i<n;i++){const k=ci_(ax+dx*i/n,az+dz*i/n);if(!free[k]||bas[k]&&!lo)return false}return true};
// recherche guidée (A*), avec un tas dans des tableaux fixes : rien à allouer, moins d'une milliseconde même d'un bout à l'autre de l'appartement
const PF={g:new Float32Array(free.length),pr:new Int32Array(free.length),vu:new Uint32Array(free.length),fin:new Uint32Array(free.length),hk:new Int32Array(free.length*3),hf:new Float32Array(free.length*3),t:0,VX:[-1,1,0,0,-1,-1,1,1],VZ:[0,0,-1,1,-1,1,-1,1]};
const heapPath=(s,e)=>{const{g,pr,vu,fin,hk,hf,VX,VZ}=PF,T=++PF.t,W_=GR.w,H_=GR.h,ei=e%W_,ej=e/W_|0;let n=0;
 const push=(k,f)=>{let i=n++;while(i){const p=(i-1)>>1;if(hf[p]<=f)break;hf[i]=hf[p];hk[i]=hk[p];i=p}hf[i]=f;hk[i]=k},pop=()=>{const r=hk[0],f=hf[--n],k=hk[n];let i=0;for(;;){let c=i*2+1;if(c>=n)break;if(c+1<n&&hf[c+1]<hf[c])c++;if(f<=hf[c])break;hf[i]=hf[c];hk[i]=hk[c];i=c}hf[i]=f;hk[i]=k;return r};
 g[s]=0;pr[s]=-1;vu[s]=T;pr[e]=s==e?-1:pr[e];push(s,Math.hypot(s%W_-ei,(s/W_|0)-ej));
 while(n){const c=pop();if(fin[c]==T)continue;fin[c]=T;if(c==e)break;const i=c%W_,j=c/W_|0;for(let q=0;q<8;q++){const u=i+VX[q],v=j+VZ[q],k=u+v*W_;if(u<0||v<0||u>=W_||v>=H_||!free[k]||fin[k]==T||!free[i+v*W_]||!free[u+j*W_])continue;const d=g[c]+(q<4?1:1.41421356)*(bas[k]==2?3.2:bas[k]?1.8:1);if(vu[k]!=T||d<g[k]){vu[k]=T;g[k]=d;pr[k]=c;if(n<hk.length)push(k,d+Math.hypot(u-ei,v-ej))}}}
 if(vu[e]!=T)pr[e]=-1;return pr};
const autourCh=f=>{if(S.z>PCH.z+.15||S.z<-23||PCH.o>1.35||S.on)return f();const P=PCH,G=[],c=Math.cos(P.o),n=Math.sin(P.o);for(let u=0;u<=P.L+.1;u+=.12)for(let a=-.4;a<=.41;a+=.1){const k=cellRaw(P.x+u*c+a*n,P.z-u*n+a*c);if(free[k]){free[k]=0;G.push(k)}}try{return f()}finally{for(const k of G)free[k]=1}};
// en marchant, elle contourne ce qui est debout ; en pleine folie ou guidée par le joueur, non
function path(x,z){return autourCh(()=>doing=='folie'||ctl()?path_(x,z):OBJ.autour(()=>path_(x,z),free,.3))}
function path_(x,z){const s=cell(S.x,S.z),e=cell(x,z),pr=heapPath(s,e);
 const r=[];for(let k=e;k!=-1;k=pr[k])r.unshift([wx(k%GR.w),wz(k/GR.w|0)]);if(free[cell(x,z)]&&Math.hypot(r.at(-1)[0]-x,r.at(-1)[1]-z)<.3)r[r.length-1]=[x,z];
 const o=[];let i=0;while(i<r.length-1){let j=r.length-1;while(j>i+1&&!see(r[i],r[j]))j--;o.push(r[j]);i=j}return o.length?o:[r[0]]}
const lazy=f=>()=>{plan.splice(1,0,...f());return true};
// toilette comme dans la vidéo : la patte, le poitrail, l'épaule, l'avant-bras, dans le désordre, la queue étalée au sol
const laver=(n=4)=>{const L=[];let av='';for(let i=0;i<n;i++){const p=pick(['groom','groom','lechP','lechP','lechE','lechJ','lechA','lechA'].filter(q=>q!=av));av=p;L.push(pose(p,p=='groom'?rnd(5,9):rnd(3,6),3.5));if(Math.random()<.45)L.push(pose('sit',rnd(.5,1.3),4))}return L};
// elle ronge : couchée, le jouet dans les molaires, calé entre les pattes avant
const mache_=T=>{let t=0;return dt=>{t+=dt;S.pose='mache';S.k=4;S.want=0;S.mach=S.hold&&t>.7&&t<T?1:0;if(t>T+.4||!S.hold&&t>1){S.mach=0;return true}return false}};
const pose=(p,dur,k=4)=>{let t=0;return dt=>{if(!t&&p=='curl')S.cch=Math.random()<.42?1:0;S.pose=p;S.k=k;S.want=0;return(t+=dt)>dur}};
// arrondit les angles du trajet tant que le passage reste libre
const curve_=(w,on)=>{const q=[[S.x,S.z],...w],o=[q[0]];for(let i=1;i<q.length-1;i++){const a=q[i-1],b=q[i],c=q[i+1],la=Math.hypot(b[0]-a[0],b[1]-a[1])||1,lc=Math.hypot(c[0]-b[0],c[1]-b[1])||1;let r=Math.min(.9,la*.48,lc*.48),P=null;for(;r>.12;r*=.7){const p0=[b[0]+(a[0]-b[0])*r/la,b[1]+(a[1]-b[1])*r/la],p1=[b[0]+(c[0]-b[0])*r/lc,b[1]+(c[1]-b[1])*r/lc];if(on||see(p0,p1)){P=[p0,p1];break}}if(P)for(let k=0;k<=7;k++){const u=k/7,v=1-u;o.push([v*v*P[0][0]+2*u*v*b[0]+u*u*P[1][0],v*v*P[0][1]+2*u*v*b[1]+u*u*P[1][1]])}else o.push(b)}o.push(q.at(-1));const l=[0];for(let i=1;i<o.length;i++)l.push(l[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));return{o,l,L:l.at(-1),at(s){let i=1;while(i<o.length-1&&l[i]<s)i++;const u=clamp((s-l[i-1])/((l[i]-l[i-1])||1),0,1);return[lerp(o[i-1][0],o[i][0],u),lerp(o[i-1][1],o[i][1],u)]}}};
const walkTo=(w,sp,ps='walk')=>{let C,q=0,tt=0,pz=0,st=0,best=1e9;return dt=>{if(!C)C=curve_(w,!!S.on);if(pz>0){pz-=dt;S.want=0;S.tr=0;if(S.v<.25){S.pose='alert2';S.k=4}return false}if(sp<1.4&&!S.hold&&!S.on&&S.under<.1&&tt>1.5&&C.L-q>1&&Math.random()<dt*.075){pz=rnd(.8,2);return false}
 tt+=dt;const e_=C.o.at(-1),d=Math.hypot(e_[0]-S.x,e_[1]-S.z);
 // avance le long de la courbe jusqu'au point le plus proche
 for(let k=0;k<12;k++){const a=C.at(q),b=C.at(Math.min(C.L,q+.05));if(q<C.L&&Math.hypot(b[0]-S.x,b[1]-S.z)<=Math.hypot(a[0]-S.x,a[1]-S.z)+1e-4)q=Math.min(C.L,q+.05);else break}
 const rem=Math.max(d,C.L-q),run=sp>2;
 if(rem<best-.02){best=rem;st=0}else st+=dt*(S.nez?4:1);
 if((run?rem<.5:d<.055)||(d<.16&&q>=C.L-.06&&S.v<.3&&st>.25)||st>3||tt>100){S.want=0;if(run&&S.v>1.9){S.skid=.45;S.pose='skid';S.k=9}return true}
 const look=.3+.24*S.v,p=C.at(Math.min(C.L,q+look)),near=d<.3,tx=near?e_:p,dd=Math.hypot(tx[0]-S.x,tx[1]-S.z),e=dd<.03?0:ad(Math.atan2(tx[0]-S.x,tx[1]-S.z)-S.yaw);
 const p2=C.at(Math.min(C.L,q+look*2.4+.3)),bend=Math.abs(ad(Math.atan2(p2[0]-p[0],p2[1]-p[1])-Math.atan2(p[0]-S.x,p[1]-S.z)))*(C.L-q>look*1.5?1:0);
 S.hd=clamp(e*1.35,-1.2,1.2);S.pose=ps;S.k=6;const mt=run?6.2:3;S.tr=clamp(e*(run?6.5:4.4),-mt,mt);
 const cruise=sp*(run||ps!='walk'||S.on||S.hold?1:sp>=.9?(1.12+.5*E.a):.9+.3*E.a)*(1+.07*Math.sin(tt*1.3)),slowT=clamp(1.12-Math.abs(e)*(sp>4?.3:run?.55:.95),.03,1),slowB=1/(1+bend*(sp>4?.07:run?.22:.4)),stop=run?9:Math.sqrt(2*2.1*Math.max(0,rem-.03))+.1;
 S.want=Math.min(cruise*slowT*slowB,stop);
 if(run&&S.v>2.1&&Math.abs(e)>.85&&!(S.skid>0))S.skid=.32;return false}};
// sur un relief (quelqu'un d'allongé sur le canapé) : tout droit si ça se monte pas à pas, sinon par la bande libre derrière ou devant lui
const large=(H_,x,z,a)=>{const lx=Math.cos(a)*.17,lz=-Math.sin(a)*.17;return Math.max(H_(x,z),H_(x+lx,z+lz),H_(x-lx,z-lz))},
 passe=(H_,x0,z0,x1,z1,y)=>{const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,z1-z0)/.16)),a=Math.atan2(x1-x0,z1-z0);for(let i=1;i<=n;i++){const t=large(H_,lerp(x0,x1,i/n),lerp(z0,z1,i/n),a);if(t-y>.8)return null;y=t}return y},
 contourne=(P_,x,z)=>{const H_=P_.h2,a=P_.area;if(passe(H_,S.x,S.z,x,z,S.y)!=null)return[[x,z]];for(const zb of[a[3]-.05,a[2]+.05]){const y1=passe(H_,S.x,S.z,S.x,zb,S.y);if(y1==null)continue;const y2=passe(H_,S.x,zb,x,zb,y1);if(y2==null)continue;if(passe(H_,x,zb,x,z,y2)!=null)return[[S.x,zb],[x,zb],[x,z]]}return[[x,z]]};
const etageVers=d=>lazy(()=>{const t=PAL.trajetB(S.x,S.z,d);return t?[...(t.e?[go(t.e[0],t.e[1],1.05)]:[]),walkTo(t.p,d<0?1.15:1.3)]:[]}),
 etageA=(n,i=0)=>lazy(()=>{const e=PAL.EB.e,vol=Math.abs(S.y-e*PAL.F)>.2;return rm()=='p'&&i<7&&(e!=n||vol)?[etageVers(e>n?-1:e<n?1:S.y>e*PAL.F?-1:1),etageA(n,i+1)]:[]});
const go=(x,z,sp=1.15,ps)=>lazy(()=>{if(PAL.EB.e<0&&rm()=='p'&&rm(x,z)!='p')return[etageA(0),lazy(()=>PAL.EB.e<0?[]:[go(x,z,sp,ps)])];const R_=S.on&&!S.hors&&perch[S.on].route;return[walkTo(R_?R_.vers(S.x,S.z,x,z):S.on?(perch[S.on].h2&&S.hy==null?contourne(perch[S.on],x,z):[[x,z]]):path(x,z),R_?Math.min(sp,.62):sp,ps)]});
const face2=(y,ps='walk')=>{let n=0;return dt=>{const e=ad(y-S.yaw);S.hd=clamp(e*1.2,-1.1,1.1);n+=dt;if((Math.abs(e)<.05&&Math.abs(S.turn)<.5)||n>5){S.want=0;return true}S.pose=S.v>1.4&&S.skid>0?'skid':ps;S.k=5.5;S.tr=Math.sign(e)*Math.min(Math.sqrt(2*7*Math.abs(e)),2.7)*clamp(Math.abs(e)*6,.25,1);S.want=0;return false}};
const GJ=31;
const jump=(x,y,z,on,qk,hi)=>{let t=0,a,hit,vk=0,T,v0,h,fr,yw;return dt=>{if(!a){a=[S.x,S.y,S.z];h=y-a[1];let ap=hi||Math.max(h,0)+(h>.2?.22+h*.05:.14);if(!hi){const D_=Math.hypot(x-a[0],z-a[2]);/* un saut tendu de chat part vers 30 degrés : flèche d'environ un septième de la portée */ap=Math.max(ap,Math.max(h,0)+D_*.145*clamp((D_-.8)/1.2,0,1));const bord=(b,X,Z,sg)=>{if(!b)return 0;let q=0;while(q<D_&&X>b[0]&&X<b[1]&&Z>b[4]&&Z<b[5]){q+=.05;X+=sg*(x-a[0])/D_*.05;Z+=sg*(z-a[2])/D_*.05}return q},ui=on?1-bord(perch[on].box,x,z,-1)/D_:1,uo=S.on?bord(perch[S.on].box,a[0],a[2],1)/D_:0;for(let k=0;k<16;k++,ap+=.1){const v=Math.sqrt(2*GJ*ap),T_=v/GJ+Math.sqrt(2*(ap-h)/GJ),Y=u=>v*u*T_-GJ*(u*T_)**2/2;if((!on||Y(ui)>=h+.04)&&(!S.on||h>=0||Y(Math.min(1,uo))>=-.3))break}}vk=S.v;v0=Math.sqrt(2*GJ*ap);T=v0/GJ+Math.sqrt(2*(ap-h)/GJ);fr=qk||(h>0?rnd(.5,.75)+h*.07:h<-1.4?rnd(.7,.95):rnd(.4,.6));yw=Math.atan2(x-S.x,z-S.z);S.att={x,y:y+.15,z,t:fr}}t+=dt;S.want=0;
 // il jauge la distance, se tasse sur l'arrière, puis détend tout le corps
 if(t<fr){const e=ad(yw-S.yaw);S.tr=clamp(e*(qk?9:5),qk?-5:-2,qk?5:2);S.pose=h<-1.4&&t>.18&&t<fr-.1?'penche':t<fr-.16?'gauge':t>fr-.05&&!qk?'leap':'load';S.k=t<fr-.16?5:qk?15:11;if(qk&&vk>1&&!S.on){S.want=vk;a=[S.x,S.y,S.z]}return false}
 const u=clamp((t-fr)/T,0,1),q=u*T;
 if(u<1){/* détente : la vitesse monte en un vingtième de seconde au lieu d'apparaître d'un coup, sans changer le point de chute */const TA=qk?.025:.05,wq=x_=>x_-TA*(1-Math.exp(-x_/TA)),qe=wq(q)*T/wq(T),ue=qe/T;S.air=1;S.x=lerp(a[0],x,ue);S.z=lerp(a[2],z,ue);S.y=a[1]+v0*qe-GJ*qe*qe/2;S.v=0;S.vx=S.vz=0;if(on&&perch[on].al){const g=cote_()*Math.PI/2;S.yaw+=ad(g-S.yaw)*Math.min(1,dt*8)}S.pose=u<.3?'leap':u<.62?'fly1':'land';S.k=u<.3?13:10;return false}
 if(!hit){hit=1;S.air=0;S.x=x;S.z=z;S.y=y;S.on=on;const vi=v0-GJ*T,vh=Math.hypot(x-a[0],z-a[2])/T;S.sv=clamp(vi*.21,-2.9,-.7);recoit(vi,h<.3);S.v=on?Math.min(.5,vh*.1):qk?Math.min(4,vh*.8):Math.min(1.3,vh*.28);S.vx=Math.sin(S.yaw)*S.v;S.vz=Math.cos(S.yaw)*S.v;shock(-vi)}
 const w=t-fr-T,am=.17+clamp((-(v0-GJ*T)-9)*.022,0,.2);S.pose=w<am?'absorb':'stand';S.k=w<am?11:5;return w>(qk?hi&&vk>1.4?.05:.2:am+.25)}};
// la réception fait trembler ce qui est posé autour
function shock(v){const sf=S.on&&perch[S.on].soft;for(const d of dyn){if(d.gone||d==S.hold||d.b.mass==0)continue;const p=d.b.position,k=1-Math.hypot(p.x-S.x,p.z-S.z)/(S.on?2.1:1.5);if(k<=0||Math.abs(p.y-S.y)>.75)continue;d.b.wakeUp();const f=v*k*(sf?.13:.07);d.b.velocity.y+=f*2;d.b.velocity.x+=(p.x-S.x)*f*.35;d.b.velocity.z+=(p.z-S.z)*f*.35;d.b.angularVelocity.x+=rnd(-1,1)*f*2;d.b.angularVelocity.z+=rnd(-1,1)*f*2}
 for(const c of cloths)if(Math.hypot((c.top[0]+c.top.at(-3))/2-S.x,c.top[2]-S.z)<2.6)c.hit(V(S.x,.6,c.top[2]),V(0,0,v*.5),1.4);
 LIQ.secousse(S.x,S.z,v,S.y);AIR.choc(S.x,S.y,S.z,v);snd((c,t)=>noise(c,t,sf?.16:.09,sf?120:210,1.2,Math.min(.4,v*.03)));if(!S.on)puff(3,fwd(.35,.04),'#cfc4b2',.008,.8,.5,2)}
// se laisse couler le long du canapé ou du lit : le corps épouse l'arête, vertèbre après vertèbre
const flow=(ex,ez,dx,dz,h)=>{let s0=0,C,L,se,s1,fv=.5,lat,t=0;const at=v=>C.getPointAt(clamp(v/L,0,1)),an=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)/D,stairs=(u,n)=>{const k=Math.floor(u/n),f=u/n-k;return(k+smoothstep(f,.35,1))*n};
 return dt=>{S.want=0;S.tr=0;t+=dt;if(!C){const q0=(S.x-ex)*dx+(S.z-ez)*dz-.55;lat=(S.x-ex)*dz-(S.z-ez)*dx;C=new THREE.CatmullRomCurve3([[q0,h+cur.hy],[lerp(q0,-.2,.55),h+.5],[-.16,h+.36],[.2,h+.2],[.37,h-.22],[.4,h*.5+.12],[.5,.66],[.85,.62],[1.35,.74],[2.4,.8]].map(p=>V(p[0],p[1],0)),false,'centripetal');C.arcLengthDivisions=240;L=C.getLength();for(let v=0;v<L;v+=.02){const p=at(v);if(se==null&&p.x>0)se=v;if(p.x>=.5&&p.y<h*.6+.2){s1=v;break}}S.yaw=Math.atan2(dx,dz)}
 const hp=at(s0),ch=at(s0+.83),tg=hp.x>.15?2.5:ch.y<h*.62?1.45:ch.x>.05?1.1:.85;fv+=((s1-s0<.45?1.7:tg)-fv)*(1-Math.exp(-dt*4.5));s0=Math.min(s1,s0+fv*dt);
 const p=at(s0),a=at(s0+.43),b=at(s0+.83),c=at(s0+1.12),gq=p.x+.55;S.air=1;S.pose='stand';S.k=6;S.v=0;S.vx=S.vz=0;S.y=h*smoothstep(p.y,.7,h+.34);S.x=ex+dx*gq+dz*lat;S.z=ez+dz*gq-dx*lat;if(p.x>0)S.on=null;
 const kf=(h+.05)/(s1-se+.55),surf=u=>u<0?[u,h]:u<h?[.05+.03*Math.sin(u*6),h-u]:[.05+u-h,0],F={},cU=an(b,c),end=smoothstep(s0/s1,.86,1);
 F.hy=p.y-S.y;F.hz=-.55;F.hU=an(p,a);F.sU=an(a,b);F.cU=cU;F.nU=lerp(cU*.75+8,-4,end);F.dU=lerp(clamp(cU*.45+16,-40,20),4,end);F.tU=lerp(26,10,end)+(p.x>.1?-F.hU*.35:0);F.tC=4;F.m=.35*(1-end);F.rl=5*Math.sin(t*2.4);
 for(const[k,sg]of[['l',1],['r',-1]]){const uf=surf(stairs((s0+.83-se)*kf+.5+sg*.13,.3)),uh=surf(stairs((s0-se)*kf-.02-sg*.13,.3));F['f'+k+'z']=lerp(uf[0]-gq,.43,end);F['f'+k+'y']=lerp(uf[1]+.05-S.y,.05,end);F['f'+k+'x']=sg*lerp(.1,.12,end);F['h'+k+'z']=lerp(uh[0]-gq,-.55,end);F['h'+k+'y']=lerp(uh[1]+.05-S.y,.05,end);F['h'+k+'x']=sg*.15}
 S.flow=F;S.att={x:S.x+dx*1.2,y:.1,z:S.z+dz*1.2,t:.2};
 if(s0>=s1-.004){S.flow=null;S.air=0;S.on=null;S.y=0;S.v=.55;S.vx=dx*.55;S.vz=dz*.55;S.sv=-.7;shock(1.6);return true}return false}};
const perch={
 counter:{y:CY+.02,box:[KX,-12.55,0,CY,KZ0,4.4],f:()=>({f:[-13.7,4.0],t:[-13.95,1.75]}),area:[-15.22,-13.6,1.75,2.5],spots:[[-14,1.8],[-14.9,2.0]]},
 evier:{y:EV.y+.01,hi:CY+.42,lo:1.15,box:[EV.x0,EV.x1,CY-.2,CY+.07,EV.z0,EV.z1],f:()=>({f:[-13.95,3.35],t:[-16.1,2.55]}),area:[-16.4,-16.06,2.36,2.66],spots:[[-16.2,2.5]]},
 desk:{y:DY+.12,box:[3.9,5.9,0,DY,5.1,8.8],f:()=>({f:[2.8,5.33],t:[4.5,6.7]}),area:[4.35,4.7,6.6,7.2],spots:[[4.55,7.0]]},
 vanity:{y:VY-.375,hi:VY+.42,lo:1.15,box:[VX-1.4,VX+1.4,0,VY,BZM,BZM+1.8],f:()=>({f:[VX+.2,-.45],t:[VX+.12,-2.5]}),area:[VX-.25,VX+.5,-2.68,-2.38],spots:[[VX+.12,-2.52]]},
 shower:{y:.5,box:[-20.2,HX1,0,1.2,1.2,BZT],f:()=>({f:[-20.95,.35],t:[-19.2,2.15]}),area:[-19.5,-18.9,1.9,2.6],spots:[[-19.2,2.2]]},
 litter:{y:.27,box:[LB.x-.9,LB.x+.9,0,1.1,LB.z-1.05,LB.z+1.05],f:()=>({f:[LB.x+.05,LB.z+2.0],t:[LB.x,LB.z+.1]}),area:[LB.x-.1,LB.x+.1,LB.z-.05,LB.z+.2],spots:[[LB.x,LB.z+.1]]},
 sofa:{y:SY,soft:1,box:[-2.4,4.7,0,SY,.8,3.3],f:()=>{const x=clamp(S.x,-.7,2.4);return{f:[x,-.2],t:[x,1.95]}},area:[-.8,3.2,1.55,2.35],spots:[[-.4,2.05],[.9,2.1],[2.2,2.0],[3,2.0]]},
 table:{y:TY,box:[TX-TW/2,TX+TW/2,TY-.1,TY,TZ-TD/2,TZ+TD/2],f:()=>{const x=clamp(S.x,TX-1.4,TX+1.4),near=S.z>TZ;return{f:[x,near?-.2:-4.1],t:[x,TZ]}},area:[TX-1.9,TX+1.9,TZ-.35,TZ+.35],spots:[[TX+1,TZ],[TX-.6,TZ]]},
 bed:{y:BY+.02,soft:1,box:[BX0,BR,0,BY,BZ0,BZ1],f:()=>{const z=clamp(S.z,-17.2,-14.4);return{f:[BX0-1.2,z],t:[BX0+1.1,z]}},area:[BX0+.8,3.95,-18.6,-14.4],spots:[[-.4,-16],[1,-15.2],[-.8,-17.6],[2.2,-16.8]]},
 chair:{y:1.72,box:[AC.x-1,AC.x+1,1.3,2.8,AC.z-1,AC.z+1],f:()=>({f:[AC.x+Math.sin(AC.a)*2.0,AC.z+Math.cos(AC.a)*2.0],t:[AC.x+Math.sin(AC.a)*.15,AC.z+Math.cos(AC.a)*.15]}),area:[AC.x-.05,AC.x+.25,AC.z-.05,AC.z+.25],spots:[[AC.x+.1,AC.z+.1]]},
 dossier:{y:3.72,soft:1,fin:1,ax:'x',h:x=>{const k=clamp(x+2,0,5.99),i=k|0,T=[3.66,3.73,3.78,3.7,3.8,3.79,3.73];return lerp(T[i],T[i+1],k-i)-.03},box:[-2.4,4.7,2.5,3.8,3.3,4.15],area:[-1.7,4.2,3.7,3.84],spots:[[-1,3.76],[.4,3.76],[1.9,3.76],[3.4,3.76]]},
 accG:{y:2.35,soft:1,fin:1,ax:'z',box:[-3.44,-2.36,1.7,2.37,1,3.4],area:[-2.98,-2.8,1.65,2.7],spots:[[-2.88,2.1]]},
 tvm:{y:CT+.01,fin:1,ax:'x',box:[-1.85,5.35,0,CT,-7,-5.18],f:()=>{const x=clamp(S.x,.7,2.7);return{f:[x,-4.35],t:[x,-5.52]}},area:[.5,2.8,-5.58,-5.46],spots:[[1.2,-5.52],[2.3,-5.52]]},
 brun:{y:1.93,box:[-2.8,-1,1.5,1.95,-2.95,-1.05],f:()=>({f:[-.55,-2.0],t:[-1.88,-2.0]}),area:[-2.0,-1.75,-2.15,-1.85],spots:[[-1.88,-2]]},
 chaise:{y:1.71,box:[1.8,3.6,1.6,1.95,6.15,7.85],f:()=>({f:[2.85,5.4],t:[2.8,6.95]}),area:[2.7,2.95,6.85,7.1],spots:[[2.8,6.98]]},
 wc:{y:1.79,fin:1,glisse:1,box:[-22.65,-21.15,0,1.8,.8,2.6],f:()=>({f:[-21.9,-.3],t:[-21.9,1.0]}),route:PATTES.route(PATTES.arc(-21.9,1.83,.59,.83,-95,95,16),0,.07),appui:PATTES.route(PATTES.arc(-21.9,1.83,.59,.83,-128,128,22),0,.07),area:[-22.5,-21.3,.99,1.92],spots:[[-21.9,1.0]]},
 bordV:{y:VY+.012,fin:1,glisse:1,hi:VY+.42,lo:.35,box:[VX-1.4,VX+1.4,0,VY,BZM,BZM+1.8],f:()=>({f:[VX-.2,-.45],t:[VX-.2,BZM+1.68]}),route:PATTES.route([[VX+1.3,BZM+.75],[VX+1.3,BZM+1.58],[VX+1.2,BZM+1.68],[VX-1.03,BZM+1.68],[VX-1.13,BZM+1.58],[VX-1.13,BZM+.9]],0,.075),appui:PATTES.route([[VX+1.3,BZM+.4],[VX+1.3,BZM+1.58],[VX+1.2,BZM+1.68],[VX-1.03,BZM+1.68],[VX-1.13,BZM+1.58],[VX-1.13,BZM+.5]],0,.075),area:[VX-1.14,VX+1.31,BZM+.74,BZM+1.69],spots:[[VX-1.13,BZM+1.2],[VX+.4,BZM+1.68]]},
 frigo:{y:6.19,fin:1,ax:'x',box:[-12.68,-10.12,5.9,6.2,2.05,2.72],area:[-12.2,-10.75,2.34,2.42],spots:[[-11.9,2.38],[-11,2.38]]},
 four:{y:7.54,box:[-12.2,-10.3,6.2,7.56,.55,2.05],area:[-11.5,-11,1.2,1.45],spots:[[-11.25,1.3]]},
 etagere:{y:3.16,ax:'x',box:[3.55,BR,2.9,3.16,-13.05,-9.95],f:()=>({f:[2.35,-10.75],t:[4.2,-10.6]}),area:[4.15,4.35,-10.7,-10.5],spots:[[4.25,-10.6]]}};
// passages directs d'un meuble à l'autre
const LIENS=[['wc','bordV',()=>[[-21.9,1.0],[VX+.1,BZM+1.68]]],['bordV','vanity',()=>[[VX+.12,BZM+1.68],[VX+.12,-2.5]]],['sofa','dossier',()=>{const x=clamp(S.x,-1.4,3.9);return[[x,2.05],[x,3.76]]}],['sofa','accG',()=>[[-.75,2.1],[-2.88,2.2]]],['accG','dossier',()=>[[-2.88,2.65],[-1.6,3.76]]],['table','tvm',()=>{const x=clamp(S.x,.7,2.7);return[[x,-2.35],[x,-5.52]]}],['table','brun',()=>[[.3,-2.05],[-1.88,-2]]],['table','sofa',()=>{const x=clamp(S.x,.3,3);return[[x,-1.75],[x,1.75]]}],['chaise','desk',()=>[[2.9,6.95],[4.5,6.9]]],['counter','frigo',()=>[[-13.62,2.3],[-12.1,2.38]]],['frigo','four',()=>[[-11.9,2.38],[-11.35,1.35]]]];
// dehors : le rebord de zinc, la main courante, la corniche, et le rebord côté rue
Object.assign(perch,{
 rebord:{y:1.13,deh:'s',get hi(){return S.on?undefined:1.95},lo:.62,box:[-2.45,2.25,.95,1.3,9.42,10.5],f:()=>{const x=clamp(S.x,-1.2,.85);return{f:[x,7.62],t:[x,9.93]}},area:[-1.5,1.25,9.86,9.98],spots:[[-.7,9.93],[.45,9.93]]},
 rampe:{y:4.08,deh:'s',fin:1,al:1,ax:'x',box:[-2.5,2.3,3.55,4.2,10.5,11],area:[-1.6,1.4,10.75,10.75],spots:[[-.9,10.75],[.6,10.75]]},
 // la cuisine donne sur la même corniche : appui profond, garde-corps à ronds ; S.fen, la fenêtre par où elle rentrera
 rebordK:{y:1.79,deh:'k',get hi(){return S.on?undefined:2.75},lo:.8,box:[-15.3,-11.2,1.6,1.95,8,10.6],f:()=>{const x=clamp(S.x,-14.1,-12.4);return{f:[x,6.5],t:[x,9.5]}},area:[-14.4,-12.1,9.3,9.95],spots:[[-13.9,9.7],[-12.7,9.7]]},
 rampeK:{y:3.72,deh:'k',fin:1,al:1,ax:'x',box:[-15.2,-11.3,3.2,3.84,10.5,11],area:[-14.3,-12.1,10.75,10.75],spots:[[-13.8,10.75],[-12.6,10.75]]},
 corn:{y:1.1,get deh(){return S.fen=='k'?'k':'s'},al:1,ax:'x',h:x=>lerp(1.1,1.52,smoothstep(x,6.35,6.75)),box:[-14.9,9.9,.6,1.62,10.96,12.25],area:[-14.0,9.2,11.45,11.58],spots:[[-4.6,11.5],[4.2,11.5],[-9,11.5]]},
 rebordR:{y:1.13,deh:'b',get hi(){return S.on?undefined:1.95},lo:.62,box:[-5.85,-1.45,.95,1.3,-25.3,-24.15],f:()=>{const x=clamp(S.x,-4.7,-2.6);return{f:[x,-22.35],t:[x,-24.72]}},area:[-4.85,-2.45,-24.78,-24.66],spots:[[-4.3,-24.72],[-3.1,-24.72]]}});
/* sous la traverse du bas des deux garde-corps il y a douze centimètres : elle s'aplatit et se faufile du rebord à la corniche. Deux zones de passage,
   qui vont du seuil de la fenêtre au bord du zinc ; côté cuisine le rebord est plus haut que la corniche, elle descend la marche en sortant. */
for(const[n,k,y,b,a,zb,sousY]of[['sous','s',1.13,[-2.45,2.25],[-1.5,1.25],10.75,1.73],['sousK','k',1.79,[-15.2,-11.3],[-14.4,-12.1],10.71,2.39]]){const h2=(x,z)=>lerp(y,1.1,smoothstep(z,10.84,10.92));perch[n]={y,deh:k,barre:zb,sousY,box:[...b,.6,y+.1,9.42,12.18],area:[...a,9.62,11.74],spots:[[(a[0]+a[1])/2,9.93]],h2,h:x=>h2(x,S.z)}}
const cote_=()=>Math.sin(S.yaw)>=0?1:-1,auBord=()=>S.on&&perch[S.on]&&perch[S.on].deh||0,coteCour=()=>{const a=auBord();return!!a&&a!='b'},
 // on ne passe d'un perchoir du dehors à l'intérieur que par sa propre fenêtre
 parFen=n=>m=>perch[m].f&&(!perch[n].deh||!perch[m].deh||perch[m].deh==perch[n].deh),
 // de la corniche, elle rentre par la fenêtre ouverte la plus proche
 choisitFen=()=>{if(S.on!='corn')return;const a=FEN.s.t&&FEN.s.o>.93,b=FEN.k.t&&FEN.k.o>.93;if(a&&b)S.fen=S.x<-6.5?'k':'s';else if(a)S.fen='s';else if(b)S.fen='k'};
const passeX=(a,b)=>()=>{let x=clamp(S.x,a,b);if(a>-5)x=clamp(Math.round((x-.3)/.8)*.8+.3,-1.3,1.1);return[[x,9.93],[x,11.5]]};LIENS.push(['rebord','corn',passeX(-1.3,1.1),'sous'],['rebordK','corn',passeX(-14.1,-12.4),'sousK'],['rebord','rampe',()=>{const s=S.x>.7?-1:S.x<-.9?1:cote_(),x=clamp(S.x,-1.15,.95);return[[x,9.93],[clamp(x+s*.5,-1.55,1.35),10.75]]}],['rampe','corn',()=>{const s=cote_(),x=clamp(S.x,-1.2,1);return[[x,10.75],[x+s*.55,11.5]]}],['rebordK','rampeK',()=>{const s=S.x>-12.8?-1:S.x<-13.7?1:cote_(),x=clamp(S.x,-14,-12.4);return[[x,9.7],[clamp(x+s*.5,-14.2,-12.2),10.75]]}],['rampeK','corn',()=>{const s=cote_(),x=clamp(S.x,-13.4,-12.4);return[[x,10.75],[x+s*.5,11.5]]}]);
const lien=(a,b)=>{for(const[p,q,f]of LIENS){if(p==a&&q==b)return f();if(p==b&&q==a){const u=f();return[u[1],u[0]]}}};
// plus court enchaînement de sauts sans repasser par le sol
// la barre sous laquelle elle passe : celle du perchoir de passage, ou celle d'un meuble (S.bar, posée le temps du passage) ; bx : barre le long de z
function BARQ(){const b=S.bar;if(b&&(S.air||S.on!=b.on||Math.abs((b.bx?S.x:S.z)-b.barre)>1.5))S.bar=null;if(S.bar)return S.bar;const P=S.on&&perch[S.on];if(!P)return null;if(P.barres){const hx=S.x+Math.sin(S.yaw)*.6,hz=S.z+Math.cos(S.yaw)*.6;let q=null,bd=.75;for(const k of P.barres){const d=Math.abs((k.bx?hx:hz)-k.barre);if(d<bd){bd=d;q=k}}return q}return P.barre!=null?P:null}
// surprise sous une barrière, elle part du bout le plus proche
const boutPassage=a=>{const l=LIENS.find(l=>l[3]==a);return l?l[S.z<perch[a].barre?0:1]:null};
const hops=(a,ok)=>{if(perch[a]&&perch[a].barre){const e=boutPassage(a);if(!e)return null;if(ok(e))return[e];const h=hops(e,ok);return h?[e,...h]:null}const Q=[[a]],V_=new Set([a]);while(Q.length){const p=Q.shift(),n=p.at(-1);if(p.length>1&&ok(n))return p.slice(1);for(const[u,v]of LIENS){const m=u==n?v:v==n?u:null;if(m&&!V_.has(m)){V_.add(m);Q.push([...p,m])}}}return null};
const passage=(a,b)=>LIENS.find(l=>l[3]&&(l[0]==a&&l[1]==b||l[0]==b&&l[1]==a))?.[3];
// elle renifle le passage, s'aplatit, rampe sous la traverse, ressort de l'autre côté et se redresse
const recule=u=>{let t=0;const z=u[0][1]+(u[1][1]>u[0][1]?-.29:.22);return dt=>{t+=dt;S.want=0;S.tr=0;S.pose='crouch';S.k=7;S.z+=clamp((z-S.z)*5*dt,-.7*dt,.7*dt);return t>.75}};
const faufile=(q,n,u)=>[go(...u[0],.75),face2(dirTo(u[0],u[1])),()=>{S.on=q;S.elan=1;return true},recule(u),()=>{S.elan=0;return true},pose('crawl',rnd(.5,.8),8),go(...u[1],.8,'crawl'),()=>{S.on=n;S.elan=0;return true}];
// le fauteuil tubulaire : elle en sort en rampant sous l'accoudoir côté canapé, ou par le creux du dossier, puis se laisse couler au sol
const rampeVers=(x,z,v=.7)=>dt=>{S.want=0;S.tr=0;S.pose='crawl';S.k=8;const dx=x-S.x,dz=z-S.z,d=Math.hypot(dx,dz),m=Math.min(d,v*dt);if(d>1e-4){S.x+=dx/d*m;S.z+=dz/d*m}S.v=d>.02?v:0;return d<.02};
const sousBras=(tx,tz)=>{if(S.on!='brun'||S.air)return null;const dz=tz-CH.z,dx=tx-CH.x,g=dz>1.1&&dz>Math.abs(dx)*.8,f=!g&&dx<-1.1&&-dx>Math.abs(dz)*.8;if(!g&&!f)return null;const y=perch.brun.y,a=perch.brun.area,x0=g?clamp(S.x,a[0],a[1]):a[0],z0=g?a[2]:clamp(S.z,a[2],a[3]);
 if(!floorOK(g?x0:CH.x-1.9,g?CH.z+1.75:z0))return null;
 return[rampeVers(x0,z0,.5),face2(g?0:-Math.PI/2),()=>{S.bar={on:'brun',barre:g?CH.z+1.04:CH.x-1.0,bx:g?0:1,sousY:g?2.44:2.5};return true},pose('crawl',rnd(.5,.8),8),rampeVers(g?x0:CH.x-.6,g?CH.z+.6:z0),lazy(()=>[flow(g?S.x:CH.x-.87,g?CH.z+.89:S.z,g?0:-1,g?1:0,y)])]};
const saute=(h)=>(h||[]).map(n=>lazy(()=>{if(perch[S.on]&&perch[S.on].barre){const l=LIENS.find(l=>l[3]==S.on);if(l&&(n==l[0]||n==l[1])){const z=l[2]()[n==l[0]?0:1][1];return[pose('crawl',.15,8),go(S.x,z,.8,'crawl'),()=>{S.on=n;S.elan=0;return true}]}}const u=lien(S.on,n);if(!u)return[];const q=passage(S.on,n);if(q)return faufile(q,n,u);return[go(...u[0],.75),face2(dirTo(u[0],u[1])),jump(u[1][0],perch[n].y,u[1][1],n,0,perch[n].hi)]}));
const turn_=y=>face2(y,'crawl');
const outDuv=()=>[lazy(()=>S.duv?[turn_(Math.PI/2),go(XE-1,ZL,.6,'crawl'),turn_(Math.PI/2),go(XE+.98,ZL,.65,'crawl'),()=>{S.duv=0;return true}]:[])];
const dirTo=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const // rien de plus haut que le saut sur son trajet (haut : saut vers le haut, tout doit rester sous l'arrivée)
degage=(x0,z0,x1,z1,h,haut)=>{for(let i=1;i<=8;i++){const u=i/9,x=lerp(x0,x1,u),z=lerp(z0,z1,u),yb=haut||u<.36?h+.3:h*(1-u*u)+.3;for(const b of solids)if(!b.hum&&x>b.x0-.18&&x<b.x1+.18&&z>b.z0-.18&&z<b.z1+.18&&(b.y1??9)>yb&&(b.y0??0)<yb+1.1&&!(!haut&&(b.y1??9)<=h+.3&&x0>b.x0-.25&&x0<b.x1+.25&&z0>b.z0-.25&&z0<b.z1+.25))return false}return true},
// jusqu'au bord de la boîte b depuis (x,z) dans la direction (dx,dz)
bordVers=(b,x,z,dx,dz)=>{let t=1e9;if(dx>1e-6)t=Math.min(t,(b[1]-x)/dx);else if(dx<-1e-6)t=Math.min(t,(b[0]-x)/dx);if(dz>1e-6)t=Math.min(t,(b[5]-z)/dz);else if(dz<-1e-6)t=Math.min(t,(b[4]-z)/dz);return t},
// descendre d'un meuble vers (tx,tz) : par le bord le plus direct où le sol est libre, sous n'importe quel angle
descente=(n,tx,tz)=>{const p=perch[n],B=p.box,a=p.area,h=S.y;if(!B||p.deh||n=='bras'||h>5.4||h<.6)return null;let best=null,bs=1e9;const a0=Math.atan2(tx-S.x,tz-S.z);
 for(const da of[0,.4,-.4,.8,-.8,1.25,-1.25,1.8,-1.8,2.4,-2.4,3.14]){const an=a0+da,dx=Math.sin(an),dz=Math.cos(an),t=bordVers(B,S.x,S.z,dx,dz);if(!(t>=0&&t<9))continue;
  const w=Math.max(0,t-.4),ex=clamp(S.x+dx*w,a[0],a[1]),ez=clamp(S.z+dz*w,a[2],a[3]),r=clamp(.65+h*.2,.8,1.45),X=S.x+dx*(t+r),Z=S.z+dz*(t+r);if(!floorOK(X,Z)||!degage(ex,ez,X,Z,h))continue;
  const c=Math.hypot(ex-S.x,ez-S.z)*1.3+Math.hypot(X-ex,Z-ez)+Math.hypot(tx-X,tz-Z)+Math.abs(da)*.15;if(c<bs){bs=c;best={ex,ez,X,Z,an}}}
 return best},
descend=d=>[...(Math.hypot(d.ex-S.x,d.ez-S.z)>.12?[go(d.ex,d.ez,.9)]:[]),face2(d.an),lazy(()=>[jump(d.X,0,d.Z,null,0,perch[S.on]?.lo)])],
// monter sur un meuble ouvert par le côté d'où elle vient, si rien ne gêne ; sinon l'accès prévu
OUVERTS=new Set(['sofa','table','bed','desk','counter','chair','chaise','brun']),
montee=(n,s)=>{const p=perch[n],B=p.box,a=p.area,h=p.y;if(!OUVERTS.has(n)||!B||S.on||rm()!=rm(s[0],s[1])||Math.hypot(S.x-s[0],S.z-s[1])>9)return null;let best=null,bs=1e9;const a0=Math.atan2(S.x-s[0],S.z-s[1]);
 for(const da of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6]){const an=a0+da,dx=Math.sin(an),dz=Math.cos(an),t=bordVers(B,s[0],s[1],dx,dz);if(!(t>=0&&t<9))continue;
  const r=clamp(.75+h*.22,.9,1.7),fx=s[0]+dx*(t+r),fz=s[1]+dz*(t+r),w=Math.max(0,t-.45),lx=clamp(s[0]+dx*w,a[0],a[1]),lz=clamp(s[1]+dz*w,a[2],a[3]);if(!floorOK(fx,fz)||!degage(fx,fz,lx,lz,h,1))continue;
  const c=Math.hypot(fx-S.x,fz-S.z)+Math.hypot(lx-fx,lz-fz)+Math.hypot(lx-s[0],lz-s[1])*1.3+Math.abs(da)*.2;if(c<bs){bs=c;best={f:[fx,fz],t:[lx,lz]}}}
 if(best&&p.f){const e=p.f(),c0=Math.hypot(e.f[0]-S.x,e.f[1]-S.z)+Math.hypot(e.t[0]-e.f[0],e.t[1]-e.f[1])+Math.hypot(e.t[0]-s[0],e.t[1]-s[1])*1.3;if(c0<bs+.6)return null}
 return best},
hPerch=(n,x,z)=>perch[n].h2?perch[n].h2(x,z):perch[n].y,
toFloor=(tx,tz)=>[...outDuv(),lazy(()=>{if(!S.on)return[];const n=S.on,p=perch[n];if(tx!=null){const m=sousBras(tx,tz);if(m)return m}if(tx!=null){const d=descente(n,tx,tz);if(d)return descend(d)}if(!p.f){choisitFen();return[...saute(hops(n,parFen(n))),...toFloor()]}const fl=S.soft_??(Math.random()<.3+.5*N.fatigue);S.soft_=null;if(n=='sofa')return[go(clamp(S.x,-.7,2.4),1.65,.8),face2(Math.PI),lazy(()=>[fl?flow(S.x,.8,0,-1,SY):jump(S.x,0,-.2,null)])];if(n=='bed')return[go(BX0+1,clamp(S.z,-17.2,-14.4),.8),face2(-Math.PI/2),lazy(()=>[fl?flow(BX0,S.z,-1,0,BY+.02):jump(BX0-1.25,0,S.z,null)])];const e=p.f();return[face2(dirTo([S.x,S.z],e.f)),lazy(()=>[jump(e.f[0],0,e.f[1],null,0,p.lo)])]})];
const toPerch_=(n,spot)=>[lazy(()=>{if(n=='evier')VIE.videEvier();const p=perch[n],s=spot||pick(p.spots);if(S.on==n)return[...outDuv(),go(s[0],s[1],.8)];if(S.on){const h=hops(S.on,m=>m==n);if(h&&h.length<3)return[...outDuv(),...saute(h),go(s[0],s[1],.8)]}
 if(!p.f){const h=hops(n,parFen(n)).slice(0),c=h.at(-1);return[...toPerch(c),...saute([...h.slice(0,-1).reverse(),n]),go(s[0],s[1],.8)]}return[...toFloor(s[0],s[1]),lazy(()=>{const e=montee(n,s)||p.f();return[go(...e.f),face2(dirTo(e.f,e.t)),jump(e.t[0],hPerch(n,e.t[0],e.t[1]),e.t[1],n,0,p.hi),go(s[0],s[1],.8)]})]})];
const front=()=>lazy(()=>[face2(Math.random()<.4?rnd(-.6,.6)+Math.atan2(cam.position.x-S.x,cam.position.z-S.z):S.yaw+rnd(-.9,.9))]);
const rm=(x=S.x,z=S.z)=>{const q=roomOf(x,z);return q=='c'?(x<-10.8&&z<11?'k':'s'):q=='r'?'b':q};
const rndFloor=(r)=>{r={c:'s',r:'b'}[r]||r;for(let i=0;;i++){const k=Math.random()*free.length|0;if(free[k]&&!bas[k]&&(r=='p'||rm(wx(k%GR.w),wz(k/GR.w|0))!='p')&&(!r||i>4000||rm(wx(k%GR.w),wz(k/GR.w|0))==r))return[wx(k%GR.w),wz(k/GR.w|0)]}};
const hit=(fn,p='bat',at=.2)=>{let t=0,done;return dt=>{S.pose=p;S.k=p=='bat'?14:8;S.want=0;t+=dt;if(t>at&&!done){done=1;fn()}return t>at+.5}};
const swat=(d,pw,edge)=>{let t=0,done;return dt=>{S.want=0;S.pose='bat';S.k=11;t+=dt;const p=d.b.position,l=cat.worldToLocal(V(p.x,p.y,p.z)),sd=l.x>=0?1:-1,wu=.17,ct=.29;
 if(!d.gone){S.att={x:p.x,y:p.y,z:p.z,t:.3};S.paw={o:d,s:done?S.paw?.s||sd:sd,w:t<wu?smoothstep(t,0,wu)*.35:t<ct?lerp(.35,1,smoothstep(t,wu,ct)):1-smoothstep(t,ct+.05,ct+.3),up:t<wu?.4*smoothstep(t,0,wu):.4*(1-smoothstep(t,wu,ct)),side:edge?0:sd*.1*(1-smoothstep(t,wu,ct))}}
 if(t>ct&&!done){done=1;const v=V(p.x-S.x,0,p.z-S.z);if(!d.gone&&v.length()<1.75&&Math.abs(p.y-S.y)<.9){v.normalize();if(edge)v.set(edge[0],0,edge[1]).normalize();else v.addScaledVector(V(Math.cos(S.yaw),0,-Math.sin(S.yaw)),-sd*rnd(.1,.45)).normalize();d.b.wakeUp();
  // coup donné au point touché par la patte : l'objet part en tournant
  const m=d.b.mass,rr=d.b.shapes[0].radius||.12,J=new CANNON.Vec3((v.x*pw-d.b.velocity.x*.5)*m,(edge?(p.y<.6?.15:.06*pw):rnd(.5,1.4))*m,(v.z*pw-d.b.velocity.z*.5)*m);d.b.applyImpulse(J,new CANNON.Vec3(-v.x*rr*.7,rr*rnd(.1,.45),-v.z*rr*.7+rnd(-.3,.3)*rr));const w=d.b.angularVelocity,wl=w.length();if(wl>16)w.scale(16/wl,w)}}
 if(t>ct+.38){S.paw=null;return true}return false}};
const upright=d=>!d.gone&&d.b.position.y>d.home[1]-.3;
const pranks=()=>dyn.filter(d=>d.pr&&upright(d));
// poussette : la patte se pose derrière l'objet et l'accompagne ; passé le bord, c'est son propre poids qui le fait basculer
const pousse=(d,e,s,vp=.8)=>{let t=0,x0,z0,sd,f=0,r;const l=Math.hypot(...e),ex=e[0]/l,ez=e[1]/l,c={x:0,y:0,z:0},T=1.3+s/vp*1.5,frein=PHY.mu(d)*PHY.G;return dt=>{const b=d.b,p=b.position;S.want=0;S.pose='bat';S.k=9;t+=dt;if(x0==null){x0=p.x;z0=p.z;sd=sideOf(d);b.updateAABB();const A=b.aabb,u=A.upperBound,w=A.lowerBound;r=Math.abs(ex)*(u.x-w.x)/2+Math.abs(ez)*(u.z-w.z)/2+.07}
 S.att={x:p.x,y:p.y,z:p.z,t:.4};if(!f){if(d.gone||far_(d)>1.9||t>T||(p.x-x0)*ex+(p.z-z0)*ez>=s||PHY.bord(d,e)==null)f=t;else{const D_=far_(d)||1;let nx=(S.x-p.x)/D_-ex,nz=(S.z-p.z)/D_-ez;const k=r/Math.max(.35,Math.hypot(nx,nz));c.x=p.x+nx*k;c.y=p.y;c.z=p.z+nz*k;if(t>.3){b.wakeUp();const q=vp*smoothstep(t,.3,.5)-b.velocity.x*ex-b.velocity.z*ez;if(q>0){const J=Math.min(q*.5+frein*dt,.9)*b.mass;b.applyImpulse(new CANNON.Vec3(ex*J,0,ez*J))}}}}
 S.paw={o:{b:{position:c}},s:sd,w:f?1-smoothstep(t-f,0,.26):smoothstep(t,0,.28),up:f?.12*smoothstep(t-f,0,.26):.22*(1-smoothstep(t,.05,.28)),side:0};if(f&&t-f>.3){S.paw=null;return true}return false}};
// elle l'attire à elle : la patte passe derrière, crochète et ramène ; masse et frottement décident du reste
const attire=(d,s=.5,vp=1.5)=>{let t=0,f=0,x0,z0,sd,r;const c={x:0,y:0,z:0},frein=(d.b.material?PHY.mu(d):.25)*PHY.G;return dt=>{const b=d.b,p=b.position;S.want=0;S.pose='bat';S.k=9;t+=dt;const D_=far_(d)||1,ux=(S.x-p.x)/D_,uz=(S.z-p.z)/D_;if(x0==null){x0=p.x;z0=p.z;sd=sideOf(d);r=Math.min(.3,b.boundingRadius||.15)+.05}
 S.att={x:p.x,y:p.y,z:p.z,t:.3};if(d.b.material){b.collisionFilterMask=1;d.mt=.5}if(!f){const k=smoothstep(t,.12,.4);c.x=p.x-ux*r*k;c.z=p.z-uz*r*k;c.y=p.y;if(d.gone||D_>1.75||D_<.8||t>2||Math.hypot(p.x-x0,p.z-z0)>=s||Math.abs(p.y-S.y)>.9)f=t;
  else if(t>.42){b.wakeUp();const q=vp*smoothstep(t,.42,.7)-b.velocity.x*ux-b.velocity.z*uz;if(q>0){const J=Math.min(q*.5+frein*dt,.9)*b.mass;b.applyImpulse(new CANNON.Vec3(ux*J,0,uz*J),new CANNON.Vec3(-ux*r*.4,.02,-uz*r*.4))}}}
 S.paw={o:{b:{position:c}},s:sd,w:f?1-smoothstep(t-f,0,.26):smoothstep(t,0,.26),up:f?.1*smoothstep(t-f,0,.26):.3*(1-smoothstep(t,.2,.42)),side:0};if(f&&t-f>.3){S.paw=null;return true}return false}};
// où se tenir : à une longueur de patte de l'objet, sans le bousculer du poitrail, au plus près de la place prévue
const poste=d=>{const A=perch[d.pr.p].area,p=d.b.position,s=d.pr.s,b=d.b;b.updateAABB();const D_=.87+Math.min(.36,(b.aabb.upperBound.x-b.aabb.lowerBound.x+b.aabb.upperBound.z-b.aabb.lowerBound.z)/4);let m=s,v=1e9;for(let i=0;i<=8;i++)for(let j=0;j<=6;j++){const x=lerp(A[0],A[1],i/8),z=lerp(A[2],A[3],j/6),q=Math.abs(Math.hypot(p.x-x,p.z-z)-D_)+.22*Math.hypot(x-s[0],z-s[1]);if(q<v){v=q;m=[x,z]}}return m};
const suit=d=>lazy(()=>{const q=poste(d);return Math.hypot(q[0]-S.x,q[1]-S.z)>.22?[go(q[0],q[1],.8),lazy(()=>[face2(dirTo([S.x,S.z],[d.b.position.x,d.b.position.z]))])]:[]});
const prank=d=>{const e=d.pr.e,reste=()=>PHY.bord(d,e)??.3,oeil=(a,b)=>()=>{const p=cam.position;S.att={x:p.x,y:p.y,z:p.z,t:rnd(a,b)};return true};return[...toPerch(d.pr.p,poste(d)),lazy(()=>[face2(dirTo([S.x,S.z],[d.b.position.x,d.b.position.z])),pose('sit',1.5,4),lazy(()=>[pousse(d,e,Math.min(.1,reste()*.3),1.3)]),pose('stand',.45,6),
 lazy(()=>upright(d)?[suit(d),lazy(()=>[pousse(d,e,reste()*rnd(.4,.6))]),oeil(.8,1.4),pose('sit',rnd(.8,1.4),5)]:[]),lazy(()=>upright(d)?[suit(d),lazy(()=>[pousse(d,e,reste()+.25,rnd(.7,1))]),pose('stand',.35,6)]:[]),
 ...[3.6,5.6,7.6].map(p=>lazy(()=>upright(d)?[swat(d,p,e),pose('stand',.35,6)]:[])),pose('sit',rnd(2.5,4),3)])]};
const kick=(p,pw)=>{p.va+=rnd(.6,1)*pw*(Math.random()<.5?-1:1);p.vb+=p.free[1]*rnd(.4,1)*pw};
const dangle=p=>[...toFloor(),lazy(()=>{const ang=p==pDuck?PCH.o-Math.PI:0;return[go(p.x-Math.sin(ang)*.95,p.z-Math.cos(ang)*.95),face2(ang),pose('sit',1,4),...Array.from({length:4},()=>[hit(()=>kick(p,p==pDuck?2.4:4),p==pDuck?'bat':'reach',.35),pose('sit',.6,5)]).flat(),pose('sit',2,4)]})];
const hunt=(d,sp,pw)=>lazy(()=>{const p=d.b.position,a=Math.atan2(p.x-S.x,p.z-S.z);return[go(p.x-Math.sin(a)*.95,p.z-Math.cos(a)*.95,sp),lazy(()=>[face2(Math.atan2(p.x-S.x,p.z-S.z))]),pose('crouch',.7,7),swat(d,pw)]});
const acts={
 wander:()=>[...toFloor(),go(...rndFloor(Math.random()<.7?rm():null)),pose('stand',rnd(1,3))],
 sit:()=>[front(),pose('sit',rnd(6,14),3)],
 groom:()=>[front(),pose('sit',1.2,3.5),...laver(3),pose('sit',2,4)],
 stretch:()=>[pose('bow',2.6,3),pose('stand',.8)],
 loaf:()=>[front(),pose('loaf',rnd(12,22),2.6)],
 sofa:()=>[...toPerch('sofa'),front(),pose(pick(['sit','loaf','loaf']),rnd(10,20),2.6)],
 lounge:()=>[...toPerch('sofa',[2.6,2.0]),face2(-1.75),pose('loaf',1.2,2.6),pose('sprawl',rnd(18,35),2)],
 bed:()=>[...toPerch('bed'),front(),pose(pick(['sit','loaf','sprawl']),rnd(12,22),2.6)],
 table:()=>[...toPerch('table'),front(),pose('sit',rnd(5,9),3)],
 chair:()=>[...toPerch('chair'),face2(AC.a),pose(pick(['sit','loaf']),rnd(9,16),3)],
 tv:()=>[...toFloor(),go(rnd(.6,3),-4.15),face2(Math.PI),pose('sit',rnd(9,15),3)],
 window:()=>[...toFloor(),...(Math.random()<.5?(rm()=='k'?[go(-13.2,6.6),face2(0)]:[go(rnd(-1.5,.4),7.75),face2(0)]):[go(rnd(-4.6,-3.2),-22.3),face2(Math.PI)]),pose('sit',rnd(10,18),3)],
 sleep:()=>[...(S.on=='sofa'||(S.on!='bed'&&Math.random()<.5)?toPerch('sofa',[2.6,2.0]):toPerch('bed',[0,-16.2])),face2(-1.1),pose('loaf',2,2.6),pose('curl',rnd(35,70),1.6),pose('loaf',2.5,2),pose('bow',2.4,3)],
 eat:()=>[...toFloor(),lazy(()=>{const b=(Math.random()<.65?bowl1:bowl2).b.position,x=b.x,z=b.z;return[go(x,z+1.12),lazy(()=>[face2(dirTo([S.x,S.z],[x,z]))]),pose('eat',rnd(6,10),4),pose('stand',.6),pose('sit',2,4)]})],
 mischief:()=>{const l=pranks();if(!l.length)return acts.play();const n=l.filter(d=>rm(...[d.home[0],d.home[2]])==rm());return prank(pick(n.length&&Math.random()<.7?n:l))},
 tower:()=>[...toFloor(),go(TWR.x-.1,TWR.z-1.35),face2(0),pose('crouch',.6,7),...Array.from({length:4},()=>[hit(()=>TWR.b.forEach(b=>b.w+=rnd(4,11)*(Math.random()<.5?-1:1))),pose('crouch',.5,7)]).flat(),pose('sit',4,4)],
 toy:()=>dangle(rm()=='b'?pDuck:pToy),
 shower:()=>[...toPerch('shower'),front(),pose('sit',rnd(7,13),3)],
 vanity:()=>[...toPerch('vanity'),lazy(()=>[go(VX+rnd(-.05,.3),-2.46,.6)]),face2(rnd(-.1,.1)),pose('sit',rnd(1,2),3),pose('lavabo',rnd(18,34),2),...(Math.random()<.45?[pose('curl',rnd(12,22),1.6)]:[]),pose('sit',1.5,3)],
 litter:()=>[...toPerch('litter'),face2(.4),pose('stand',.6),...Array.from({length:4},()=>[pose('bat',.32,14),pose('stand',.25,10)]).flat(),face2(-.3),pose('crouch',rnd(4,6),3),...Array.from({length:3},()=>[pose('bat',.32,14),pose('stand',.25,10)]).flat(),...toFloor()],
 keyboard:()=>[...toPerch('desk'),face2(-Math.PI/2),pose(pick(['sit','loaf']),rnd(9,16),3)],
 roll:()=>[...toFloor(),hunt(dyn.find(d=>d.roll),1.3,rnd(3,5)),pose('stand',.4)],
 door:()=>[...toFloor(),go(-24.4,6),face2(-Math.PI/2),pose('sit',rnd(6,11),3)],
 play:()=>[...toFloor(),hunt(dBall,1.5,rnd(3,5)),pose('stand',.4),hunt(dBall,1.6,rnd(3,5)),pose('sit',2,4)],
 call:()=>[...toFloor(),lazy(()=>{let b=rndFloor(room),bs=1e9;const d=cam.getWorldDirection(V());d.y=0;d.normalize();for(let i=0;i<160;i++){const q=rndFloor(room),e=Math.hypot(q[0]-cam.position.x-d.x*4.4,q[1]-cam.position.z-d.z*4.4);if(e<bs){bs=e;b=q}}return[go(...b,1.45)]}),lazy(()=>[face2(Math.atan2(cam.position.x-S.x,cam.position.z-S.z))]),pose('sit',9,3.5)],
};
function run(n){releaseAll();plan=acts[n]();S.want=0;doing=n;}
/* ---------- Sons synthétisés, bulle, particules ---------- */
let AC_=null,out=null;const audio=()=>{if(opt.son=='off')return null;if(!AC_){try{AC_=new AudioContext();out=AC_.createGain();out.gain.value=.5;out.connect(AC_.destination)}catch{return null}}if(AC_.state!='running')try{AC_.resume()}catch{}return AC_.state=='running'?AC_:null};
// iPhone : le bouton silence coupe le son des pages tant qu'aucun lecteur audio ne joue ; un lecteur muet en boucle, lancé au premier toucher, fait passer le son du jeu
let SIL_=null;const silence=()=>{if(SIL_||opt.son=='off')return;try{const n=2205,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,22050,true);d.setUint32(28,22050,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);let t='';for(const x of b)t+=String.fromCharCode(x);const a=document.createElement('audio');a.loop=true;a.setAttribute('playsinline','');a.src='data:audio/wav;base64,'+btoa(t);a.onerror=()=>{try{a.onerror=null;a.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));a.play().catch(()=>{})}catch{}};SIL_=a;a.play().catch(()=>{SIL_=null})}catch{}};
// sur téléphone le son ne s'ouvre qu'au doigt relevé ou au clic (pas à l'appui), et l'iPhone coupe le son des pages quand le bouton silence est mis, sauf si la page se dit lecteur
let touched=false;for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,()=>{touched=true;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}silence();audio()},{capture:true,passive:true});
const snd=f=>{if(!touched||manual||document.hidden)return;const c=audio();if(c){BRU.charge(c);f(c,c.currentTime)}};
// ses bruitages enregistrés (bruitages.js) : bruit(nom,volume) ; rend 0 tant qu'ils ne sont pas prêts, et le souffle d'avant sert
const BRU=BRUITS(),sBruit=(k,v,o)=>snd((c,t)=>BRU.joue(c,out,t,k,v,o));
// les mêmes en rendant 1 si le son est parti (sinon l'appelant garde son bruit d'avant) ; bTenu : une voix tenue, à rappeler à chaque image
const bJoue=(k,v,o)=>{let r=0;snd((c,t)=>{r=BRU.joue(c,out,t,k,v,o)});return r},bTenu=(n,k,g,o)=>{let r=0;snd((c,t)=>{r=BRU.boucle(c,out,t,n,k,g,o)});return r};
const noise=(c,t,d,fr,q,g,type='bandpass')=>{const n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n)**2;const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type=type;f.frequency.value=fr;f.Q.value=q;const v=c.createGain();v.gain.value=g;s.connect(f).connect(v).connect(out);s.start(t)};
// sa vraie voix, d'après la vidéo (voix.js)
const VOX=VOIX(),sMeow=(p=1,d=.62,w='Miaou')=>snd((c,t)=>{if(VOX.genre(w)=='feule'&&BRU.joue(c,out,t,'feule',1))return;VOX.crie(c,out,t,w,p,d)});
const sBreak=()=>snd((c,t)=>{if(BRU.joue(c,out,t,'casse',.9))return;noise(c,t,.35,3800,.8,.8,'highpass');for(let i=0;i<9;i++){const o=c.createOscillator(),g=c.createGain(),a=t+Math.random()*.28;o.frequency.value=2200+Math.random()*5200;g.gain.setValueAtTime(.09,a);g.gain.exponentialRampToValueAtTime(.0005,a+.18);o.connect(g).connect(out);o.start(a);o.stop(a+.2)}}),sScratch=()=>snd((c,t)=>BRU.joue(c,out,t,'griffe',.55)||noise(c,t,.16,2600,1.4,.35)),sZap=()=>snd((c,t)=>noise(c,t,.05,1500,3,.4)),sPurr=()=>snd((c,t)=>{for(let i=0;i<22;i++)noise(c,t+i*.042,.04,130,1.2,.5,'lowpass')}),sDig=()=>snd((c,t)=>BRU.joue(c,out,t,'litiere',.6)||noise(c,t,.2,4200,.7,.18));
const bub=$('bub');let bubT=0;const say=(w,d=1.3)=>{bub.textContent=w;bubT=d};
const meow=(w='Miaou',p=1,d=.62)=>{S.mouth=S.md=d;S.mg=VOX.genre(w);say(w,d+.7);sMeow(p,d,w)};
const PN=90,pm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:1}),PN),ps=[],pq=new THREE.Matrix4();pm.frustumCulled=false;pm.count=0;scene.add(pm);
function puff(n,p,col,r,sp,life=1.2,g=14){for(let i=0;i<n;i++){if(ps.length>=PN)ps.shift();const a=Math.random()*6.28,s=sp*rnd(.4,1);ps.push({p:p.clone().add(V(rnd(-.12,.12),0,rnd(-.12,.12))),v:V(Math.cos(a)*s,rnd(.6,1.3)*sp,Math.sin(a)*s),r:r*rnd(.6,1.3),l:life*rnd(.6,1.2),g,c:new THREE.Color(col)})}}
const fwd=(d,y=0,s=0)=>V(S.x+Math.sin(S.yaw)*d+Math.cos(S.yaw)*s,S.y+y,S.z+Math.cos(S.yaw)*d-Math.sin(S.yaw)*s);

/* --- litière : traces laissées, puis recouvertes --- */
const lit={n:[],group:grp()};
const doLitter=k=>{const x=LB.x+rnd(-.35,.35),z=LB.z+rnd(-.35,.15),g=new THREE.Group();g.position.set(x,.3,z);lit.group.add(g);if(k=='pipi'){const m=add(new THREE.CircleGeometry(.2,20),new THREE.MeshStandardMaterial({color:'#8d7c55',roughness:.8,transparent:true,opacity:.75}),0,.012,0,g);m.rotation.x=-Math.PI/2;m.scale.y=.8;m.castShadow=false}else for(let i=0;i<3;i++){const m=add(new THREE.CapsuleGeometry(.036,.1,5,10),std('#4a2f1c',{roughness:.85}),rnd(-.08,.08),.03,rnd(-.08,.08),g);m.rotation.set(Math.PI/2,0,rnd(0,3))}lit.n.push({g,k,b:0});if(lit.n.length>6)lit.group.remove(lit.n.shift().g);return lit.n.at(-1)};
const cleanLitter=()=>{lit.n.forEach(q=>lit.group.remove(q.g));lit.n=[]};
/* --- griffures sur l'accoudoir : elles s'accumulent --- */
const clawT=tex(256,256,(c,w,h)=>{seed=123;c.clearRect(0,0,w,h);for(let i=0;i<60;i++){const x=40+sr()*176,y=20+sr()*90;c.strokeStyle=`rgba(${150+sr()*60|0},${146+sr()*55|0},${142+sr()*50|0},${.35+sr()*.5})`;c.lineWidth=.8+sr()*1.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+sr()*12-6,y+50,x+sr()*18-9,y+50+sr()*80);c.stroke()}});
const claw=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.5),new THREE.MeshStandardMaterial({map:clawT,transparent:true,opacity:0,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));claw.position.set(-3.515,1.6,1.9);claw.rotation.y=-Math.PI/2;scene.add(claw);

/* ---------- Le cerveau de Boba : des besoins qui montent, une horloge de chat, une mémoire ---------- */
// chaque besoin va de 0 (comblé) à 1 (urgent) ; valeurs = hausse par minute
const RATE={faim:.042,soif:.046,pipi:.042,caca:.022,jeu:.1,curio:.12,griffes:.05,propre:.055,calin:.055,fatigue:.1};
const N={faim:.35,soif:.3,pipi:.35,caca:.2,jeu:.5,curio:.6,griffes:.4,propre:.3,calin:.3,fatigue:.25};
const mem={last:{},log:[],t:0,claw:0,mood:'calme'};
try{const m=JSON.parse(localStorage.getItem('boba')||'null');if(m){const el=Math.min(600,(Date.now()-m.at)/60000);for(const k in N)N[k]=clamp((m.N[k]??N[k])+RATE[k]*el*.25,0,.95);mem.claw=m.claw||0}}catch{}
const saveBrain=()=>{try{localStorage.setItem('boba',JSON.stringify({at:Date.now(),N,claw:mem.claw}))}catch{}};
const hour=()=>globalThis.__h??new Date().getHours()+new Date().getMinutes()/60;
// un chat est crépusculaire : très actif à l'aube et le soir, sieste l'après-midi et la nuit
const vigor=()=>{const h=hour(),g=(m,w)=>Math.exp(-(((((h-m+36)%24)-12)/w)**2));return clamp(.28+.8*g(7.5,1.8)+.85*g(20,2.6)+.35*g(12.5,1)+.3*g(3.5,.7),.2,1)};
const sat=(k,v)=>()=>{N[k]=Math.max(0,N[k]-v);return true};
const act=(...a)=>a;const $w=n=>pose('stand',n);
const sofaX=()=>rnd(-.4,3.2);
const toys=()=>dyn.filter(d=>d.toy);const hidden_=d=>d.b.position.y<.6&&d.b.position.x>-3.5&&d.b.position.x<5.9&&d.b.position.z>.75&&d.b.position.z<3.6;
const loose=()=>toys().filter(d=>!d.gone&&!(d==dPom&&POM.st.qui!=null)&&d.b.position.y<.6&&!hidden_(d)&&free[cellRaw(d.b.position.x,d.b.position.z)]);
const cellRaw=(x,z)=>clamp(Math.floor((x-GR.x0)/GR.s),0,GR.w-1)+clamp(Math.floor((z-GR.z0)/GR.s),0,GR.h-1)*GR.w;
const grab=d=>()=>{const p=d.b.position;if(!d.gone&&Math.hypot(p.x-S.x,p.z-S.z)<1.9&&p.y<S.y+.8){S.hold=d;d.hb=0;d.b.collisionFilterMask=0}return true};
const shove=d=>{let t=0;return dt=>{t+=dt;const b=d.b,p=b.position;if(d.gone||p.z>1.5||Math.hypot(p.x-S.x,p.z-S.z)>2||t>1.1){S.paw=null;return true}S.want=0;S.pose='bat';S.k=9;S.paw={o:d,s:cat.worldToLocal(V(p.x,p.y,p.z)).x>=0?1:-1,w:Math.min(1,t*6),up:0,side:0};if(t>.2){b.wakeUp();b.collisionFilterMask=1;d.mt=1.6;b.velocity.set(b.velocity.x*.8,Math.min(b.velocity.y,0),Math.max(b.velocity.z,2.4));b.angularVelocity.scale(.8,b.angularVelocity)}return false}};
// tenu par un bout : il pend de la gueule comme un pendule, balance à chaque pas, touche le sol quand elle baisse la tête, et garde son élan quand elle le lâche
const PE={d:null,o:V(),m:V(),v:V(),w:V(),c:V(),q:new THREE.Quaternion()},pq1=new THREE.Quaternion(),pv1=V(),pv2=V(),pv3=V();
const pendu=(d,dt)=>{if(d.gone){S.hold=PE.d=null;return}const b=d.b,M=headB.localToWorld(V(0,1.062,1.085).sub(R.head)),s=b.shapes[0],R_=s.radius||b.boundingRadius*.62,e=s.halfExtents||{x:R_,y:R_,z:R_},P=PE;
 if(P.d!==d||d.hb===0){P.d=d;P.q.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);P.c.set(b.position.x,b.position.y,b.position.z);P.o.copy(M).sub(P.c).applyQuaternion(pq1.copy(P.q).invert());for(const k of['x','y','z'])P.o[k]=clamp(P.o[k],-e[k]*.78,e[k]*.78);
  // un objet long est pris par le bout le plus proche
  const L=e.x>=e.y&&e.x>=e.z?'x':e.y>=e.z?'y':'z';if(Math.abs(P.o[L])<e[L]*.6)P.o[L]=(P.o[L]<0?-1:1)*e[L]*.6;P.m.copy(M);P.v.set(0,0,0);P.w.set(0,0,0)}
 d.hb=Math.min(1,(d.hb??1)+dt*4.5);const i_=1/Math.max(dt,.004);pv1.copy(M).sub(P.m).multiplyScalar(i_).clampLength(0,9);const ax=clamp((pv1.x-P.v.x)*i_,-90,90),ay=clamp((pv1.y-P.v.y)*i_,-90,90),az=clamp((pv1.z-P.v.z)*i_,-90,90);P.v.lerp(pv1,1-Math.exp(-dt*28));P.m.copy(M);
 const sol=S.on?S.y:S.rel?PAL.solB(M.x,M.z):0,k2=(e.x*e.x+e.y*e.y+e.z*e.z)*.22,n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n,w=P.w;let r;
 for(let i=0;i<n;i++){r=pv2.copy(P.o).negate().applyQuaternion(P.q);const I=k2+r.lengthSq(),gx=-ax*.55,gy=-39-ay*.45,gz=-az*.55,am=Math.exp(-h*(3.6+.35*w.length()));w.x+=(r.y*gz-r.z*gy)/I*h;w.y+=(r.z*gx-r.x*gz)/I*h;w.z+=(r.x*gy-r.y*gx)/I*h;w.multiplyScalar(am);w.y+=(S.turn-w.y)*(1-Math.exp(-h*7));if(w.length()>22)w.setLength(22);
  // le coin le plus bas ne traverse pas ce qui la porte
  let bas=9;for(let c=0;c<8;c++){pv3.set(c&1?e.x:-e.x,c&2?e.y:-e.y,c&4?e.z:-e.z).applyQuaternion(P.q).add(r);const y=M.y+pv3.y-sol-.012;if(y<0){const f=-y*900,vx=w.y*pv3.z-w.z*pv3.y+P.v.x,vz=w.x*pv3.y-w.y*pv3.x+P.v.z,fx=-vx*9,fz=-vz*9;w.x+=(pv3.y*fz-pv3.z*f)/I*h*.5;w.z+=(pv3.x*f-pv3.y*fx)/I*h*.5}bas=Math.min(bas,y)}
  const a=w.length();if(a>1e-5)P.q.premultiply(pq1.setFromAxisAngle(pv3.copy(w).divideScalar(a),a*h)).normalize();P.bas=bas}
 r=pv2.copy(P.o).negate().applyQuaternion(P.q).add(M);if(P.bas<0)r.y-=Math.max(P.bas,-.25);const k=smoothstep(d.hb,0,1);r.lerpVectors(P.c,r.clone(),k);if(!isFinite(r.x+r.y+r.z+P.q.x+w.x)){PE.d=null;d.hb=0;return}b.position.set(r.x,r.y,r.z);b.quaternion.set(P.q.x,P.q.y,P.q.z,P.q.w);b.velocity.setZero();b.angularVelocity.setZero()};
const drop=(vx=0,vz=0)=>()=>{const d=S.hold;if(d){d.b.collisionFilterMask=1;d.mt=1.6;d.b.wakeUp();if(PE.d===d){d.b.velocity.set(vx+PE.v.x*.7,clamp(PE.v.y*.5,-2,1.5),vz+PE.v.z*.7);d.b.angularVelocity.set(PE.w.x*.7,PE.w.y*.5,PE.w.z*.7);PE.d=null}else{d.b.velocity.set(vx,0,vz);d.b.angularVelocity.setZero()}S.hold=null}return true};
const fetch_=d=>[...toFloor(),lazy(()=>{const p=d.b.position,a=Math.atan2(p.x-S.x,p.z-S.z);d.b.velocity.scale(.2,d.b.velocity);d.b.angularVelocity.scale(.2,d.b.angularVelocity);d.b.collisionFilterMask=1;d.mt=9;return[go(p.x-Math.sin(a)*1.02,p.z-Math.cos(a)*1.02,1.25),lazy(()=>[face2(dirTo([S.x,S.z],[d.b.position.x,d.b.position.z]))]),pose('eat',.55,7),grab(d),$w(.3)]})];
// course folle : des buts lointains, à fond, et on freine trop tard
const folle=n=>lazy(()=>Array.from({length:n},()=>lazy(()=>{let q=Math.random()<.4?OBJ.cible(S.x,S.z,Math.random()):null,b=0;if(q)return[go(q[0],q[1],rnd(4.5,5.4),'run')];for(let i=0;i<9;i++){const p=rndFloor(Math.random()<.5?rm():pick(['s','s','b','k'])),d=Math.hypot(p[0]-S.x,p[1]-S.z);if(d>b&&d<17){b=d;q=p}}return q?[go(q[0],q[1],rnd(4.3,5.4),'run')]:[]})));
const dash=(n,sp)=>lazy(()=>Array.from({length:n},()=>{const q=rndFloor(Math.random()<.45?rm():pick(['s','s','b','k','h']));return go(q[0],q[1],sp,'run')}));
const dig=(n,col='#d8cdb2')=>Array.from({length:n},(_,i)=>[hit(()=>{puff(5,fwd(.62,.1),col,.014,1.1,.7);sDig()},'bat',.14),pose('stand',.12,12)]).flat();
const zapTV=()=>{if(opt.tv=='off')opt.tv='on';cab.next();if(!ctl()&&!LIB.on&&Math.random()<.6)cab.vue=6;spot.cut=3;say('Clic !',.8);sZap();setLights()};
const near=(d,r)=>Math.hypot(d.b.position.x-S.x,d.b.position.z-S.z)<r;
const cushionFight=()=>[...toPerch('sofa',[2.55,2.0]),lazy(()=>{const p=dPil.b.position;if(!(p.y>1.5&&p.z>.8))return[dt=>true];return[face2(dirTo([S.x,S.z],[p.x,p.z])),pose('crouch',.9,7),swat(dPil,1.4),pose('crouch',.35,9),swat(dPil,1.8),
 dt=>{S.hold=dPil;S.hug=1;dPil.b.collisionFilterMask=0;return true},...[0,1,2].flatMap(()=>[pose('fight',rnd(1.6,2.6),7),()=>{puff(5,fwd(.5,.5),'#d9d6cd',.02,1.2,1.6,3);return true}]),
 ()=>{S.hug=0;const d=S.hold;if(d){d.b.collisionFilterMask=-1;d.b.wakeUp();d.b.velocity.set(rnd(-1,2),3,rnd(-1.5,-.3));d.b.angularVelocity.set(3,2,1);S.hold=null}return true},pose('crouch',.6,7),swat(dPil,3),pose('sit',2.5,4)]})];
// liste des comportements : libellé, intérêt selon les besoins, temps de repos (s), plan
const v_=vigor;
const B={
 croquettes:['mange ses croquettes',()=>food>.05?N.faim*1.7:0,60,()=>[...toFloor(),lazy(()=>{const b=bowl1.b.position;return[go(b.x,b.z+1.2),lazy(()=>[face2(dirTo([S.x,S.z],[b.x,b.z]))]),pose('eat',rnd(7,11),4),()=>{food-=.24;E.v=Math.min(1,E.v+.12);return true},sat('faim',.8),$w(.5)]}),pose('sit',1.5,4),pose('groom',3.5,4)]],
 boire:['boit de l’eau',()=>N.soif*1.5,60,()=>[...toFloor(),lazy(()=>{const b=bowl2.b.position;return[go(b.x,b.z+1.2),lazy(()=>[face2(dirTo([S.x,S.z],[b.x,b.z]))]),pose('eat',rnd(5,8),4),sat('soif',.8)]}),$w(.6)]],
 pipi:['est à la litière (petit besoin)',()=>N.pipi**1.6*2.3,90,()=>litterPlan('pipi')],
 caca:['est à la litière (gros besoin)',()=>N.caca**1.6*2.3,150,()=>litterPlan('caca')],
 reclamer:['réclame à manger',()=>food<.05?.5+N.faim*1.6:N.faim>.6?N.faim*.8:0,130,()=>[...toFloor(),go(-14.6,6.3,1.4),front(),pose('sit',.8,4),...[1,1.08,.95].flatMap(p=>[()=>{meow('Miaou !',p);return true},pose('sit',1.7,4)])]],
 miauler:['miaule',()=>.25+N.calin*.5,110,()=>[front(),pose('sit',.8,4),()=>{meow(pick(['Miaou','Mrrraou','Miaaaou','Mia ?']),rnd(.9,1.15),rnd(.5,.9));return true},pose('sit',2,4),()=>{if(Math.random()<.6)meow('Mrrp',1.3,.3);return true},pose('sit',2,4)]],
 calin:['vient chercher un câlin',()=>N.calin*1.1,140,()=>[...acts.call().slice(0,-1),()=>{meow('Mrrp ?',1.25,.32);return true},pose('sit',2,4),pose('pet',4,3),()=>{sPurr();say('ronron',2.5);return true},pose('pet',4,3),sat('calin',.6)]],
 fenetre:['observe la rue par la fenêtre',()=>N.curio*1.05,120,()=>[...acts.window().slice(0,-1),pose('sit',rnd(7,12),3),...(mood=='day'&&Math.random()<.7?[()=>{meow('ek-ek-ek',1.7,.35);return true},pose('alert2',1.4,6),()=>{meow('ek-ek',1.8,.25);return true}]:[]),pose('sit',rnd(6,12),3),sat('curio',.55)]],
 tele:['regarde la télé',()=>(opt.tv!='off'?.55:.05)+N.curio*.4,150,()=>[...toFloor(),go(rnd(.6,3),-4.15),face2(Math.PI),pose('sit',rnd(8,13),3),...([1,2].includes(tvU.ch.value)?[pose('crouch',1,6),pose('reach',1.4,7),hit(()=>say('?!',.7),'reach',.3),pose('sit',2,4)]:[]),pose('loaf',rnd(8,16),2.4),sat('curio',.35)]],
 teleCanape:['regarde la télé depuis le canapé',()=>(opt.tv!='off'?.55:.05)+N.fatigue*.4,200,()=>[...toPerch('sofa',[sofaX(),2.0]),face2(Math.PI),pose('loaf',rnd(18,34),2.4),sat('curio',.3)]],
 zapper:['change de chaîne avec la télécommande',()=>.3+N.curio*.6+N.jeu*.2,130,()=>dRem.b.position.y>TY-.2&&!dRem.gone?[...toPerch('table',[clamp(dRem.b.position.x+.85,TX-1.7,TX+1.7),TZ-.05]),lazy(()=>[face2(dirTo([S.x,S.z],[dRem.b.position.x,dRem.b.position.z])),pose('sit',1,4),...Array.from({length:3+Math.random()*4|0},()=>[hit(zapTV,'press',.32),()=>{const w=scr.getWorldPosition(V());S.att={x:w.x,y:w.y,z:w.z,t:3.5};return true},pose('sit',rnd(2.2,5),5)]).flat(),face2(Math.PI),pose('sit',rnd(5,9),3)]),sat('curio',.4)]:[...fetch_(dRem).slice(0,-2),hit(zapTV,'press',.32),pose('sit',2,4),hit(zapTV,'press',.32),pose('sit',3,4),sat('curio',.4)]],
 griffer:['se fait les griffes sur le canapé',()=>N.griffes*1.35,150,()=>[...toFloor(),go(-3.99,rnd(1.7,2.1)),face2(Math.PI/2),pose('scratch',.5,7),()=>reagit(['Pas l’accoudoir !','Boba. Le canapé.','Il était neuf, ce canapé. Il y a longtemps.'],2,.6),...Array.from({length:3},()=>[pose('scratch',rnd(1.3,2),7),()=>{puff(3,fwd(.75,1.7),'#8d8b88',.012,.6,1.4,5);mem.claw=Math.min(1,mem.claw+.04);return true}]).flat(),pose('bow',1.6,4),sat('griffes',.85)]],
 folie:['fait son quart d’heure de folie',()=>(N.jeu*1.2-.25)*v_()*1.25,170,()=>[...toFloor(),pose('crouch',.7,8),()=>{say('!!!',.8);return true},folle(3+Math.random()*4|0),pose('crouch',.5,9),...(Math.random()<.5?toPerch(pick(['sofa','bed'])):[]),...toFloor(),folle(2+Math.random()*3|0),pose('sit',2.5,5),sat('jeu',.7),()=>{N.fatigue=Math.min(1,N.fatigue+.18);return true}]],
 etirer:['s’étire longuement',()=>.2+N.fatigue*.2,80,()=>[...acts.stretch(),pose('reach',1.4,3),$w(.6)]],
 toilette:['fait sa toilette',()=>N.propre*1.25,80,()=>[front(),pose('sit',1,3.5),...laver(5),sat('propre',.75)]],
 machouiller:['mâchouille un jouet entre ses pattes',()=>loose().length?.16+N.jeu*.45+N.griffes*.15:0,170,()=>{const d=pick(loose().length?loose():[dBall]);return[...fetch_(d),front(),pose('crouch',.5,5),mache_(rnd(7,14)),drop(),pose('mache',.8,3),()=>{S.lech=1.1;return true},pose('mache',1.6,3),...(Math.random()<.5?[swat(d,1.4)]:[]),sat('jeu',.3)]}],
 ventre:['se roule sur le dos',()=>.18+N.jeu*.3+N.calin*.3,150,()=>[front(),pose('loaf',.9,4),pose('belly',rnd(3.5,6),3.2),pose('loaf',.7,3.5),pose('sit',1,4),sat('calin',.2)]],
 coussin:['se bat avec un coussin',()=>(N.jeu*1.15-.1)*v_(),170,()=>[...cushionFight(),sat('jeu',.5),sat('griffes',.2)]],
 couette:['se glisse sous la couette',()=>.25+N.fatigue*.35+N.curio*.25,240,()=>[...toPerch('bed',[1.7,ZL]),go(XE+.98,ZL,.75),face2(-Math.PI/2),pose('peek',1.1,4),()=>{S.duv=1;return true},pose('nudge',.7,6),hit(()=>0,'bat',.25),pose('nudge',.45,7),go(XE-1.1,ZL,.5,'crawl'),
  ...pick([()=>[go(rnd(-.2,.7),ZL+rnd(-.7,.7),.6,'crawl'),pose('crawl',1.4,3),turn_(rnd(1.2,2)),pose('loaf',rnd(3,6),2),pose('curl',rnd(20,46),1.4),pose('loaf',1.6,2)],
   ()=>[go(rnd(.2,.9),ZL+rnd(-.5,.5),.7,'crawl'),turn_(Math.PI/2),...snap(4,()=>[pose('stalk',rnd(.5,1.4),5),hit(()=>0,pick(['bat','press']),.2),pose('crawl',.4,8)]),pose('loaf',rnd(3,7),2.4)],
   ()=>[go(.4,ZL,.6,'crawl'),turn_(Math.PI/2),go(XE-.62,ZL,.5,'crawl'),pose('loaf',rnd(9,16),2),pose('chin',rnd(12,24),1.6),pose('loaf',2,2)]])(),
  ...outDuv(),()=>{S.shk=.9;return true},pose('stand',1,4),pose('sit',2.5,4),sat('fatigue',.25),sat('curio',.3)]],
 cacher:['cache un objet sous le canapé',()=>loose().length?.25+N.jeu*.6:0,160,()=>{const d=pick(loose().length?loose():[dBall]),x=rnd(-1.6,3.8);return[...fetch_(d),go(x,-.3,1.05),face2(0),pose('eat',.4,8),drop(0,1.5),$w(.25),swat(d,8,[0,1]),shove(d),pose('sit',1.6,4),()=>{if(hidden_(d))say('…',1);return true},sat('jeu',.35)]}],
 recuperer:['repêche un jouet sous le canapé',()=>{const h=toys().filter(hidden_).length;return h?.35+h*.12+N.jeu*.6:0},120,()=>{const d=pick(toys().filter(hidden_));if(!d)return acts.play();return[...toFloor(),lazy(()=>[go(d.b.position.x,-.3)]),face2(0),pose('peek',1.8,5),hit(()=>0,'bat',.2),hit(()=>{const b=d.b;b.wakeUp();b.velocity.set(rnd(-1,1),.6,-6.5);b.position.y=Math.max(b.position.y,.18)}),pose('crouch',.6,8),hunt(d,1.6,3),sat('jeu',.4)]}],
 trainer:['traîne un objet dans l’appartement',()=>loose().length?.25+N.jeu*.5*v_():0,150,()=>{const d=pick(loose().length?loose():[dBall]);return[...fetch_(d),lazy(()=>[go(...rndFloor(pick(['s','b','k','h','d'].filter(r=>r!=rm()))),1.15)]),front(),pose('eat',.5,7),drop(),$w(.3),()=>{meow('Mrraou !',.85,.7);return true},pose('sit',3,4),sat('jeu',.35),sat('calin',.1)]}],
 balle:['joue à la balle',()=>N.jeu*1.0*v_()+(near(dBall,3)?.15:0),90,()=>hidden_(dBall)?B.recuperer[3]():[...toFloor(),lazy(()=>{const p=dBall.b.position,a=Math.atan2(p.x-S.x,p.z-S.z);return near(dBall,2.6)?[]:[go(p.x-Math.sin(a)*2.3,p.z-Math.cos(a)*2.3,1.3)]}),pose('stalk',1.3,5),...Array.from({length:3+Math.random()*3|0},()=>[hunt(dBall,2.1,rnd(3,5.5)),pose(pick(['crouch','playbow']),rnd(.35,.9),8)]).flat(),pose('sit',2,4),sat('jeu',.5)]],
 chasse:['chasse sa souris',()=>loose().includes(dMou)?N.jeu*.95*v_():0,130,()=>[...toFloor(),lazy(()=>{const p=dMou.b.position,a=Math.atan2(p.x-S.x,p.z-S.z);return[go(p.x-Math.sin(a)*2.6,p.z-Math.cos(a)*2.6,1),lazy(()=>[face2(dirTo([S.x,S.z],[dMou.b.position.x,dMou.b.position.z]))]),pose('stalk',2.2,4),pounce(dMou),swat(dMou,4),pose('crouch',.5,8),lazy(()=>[...fetch_(dMou),pose('fight',2,7),drop(0,0),...bout(dMou,2)])]}),pose('sit',2,4),sat('jeu',.5)]],
 tour:['joue avec la tour à balles',()=>N.jeu*.8*v_(),150,()=>[...acts.tower(),sat('jeu',.4)]],
 pendule:['frappe un jouet suspendu',()=>N.jeu*.75*v_(),150,()=>[...acts.toy(),sat('jeu',.35)]],
 rouleau:['déroule le papier toilette',()=>N.jeu*.6*v_(),240,()=>[...acts.roll(),hunt(dyn.find(d=>d.roll),1.3,4),sat('jeu',.25)]],
 betise:['prépare une bêtise',()=>pranks().length?(.2+N.jeu*.55+N.curio*.2)*v_():0,170,()=>[...acts.mischief(),sat('jeu',.35),sat('curio',.2)]],
 clavier:['s’installe sur le clavier',()=>.15+N.calin*.4,260,()=>[...toPerch('desk'),face2(-Math.PI/2),...Array.from({length:3},()=>[hit(()=>{say(pick(['azzzzert','ggggggg','jjj;;;','ppppp^']),.9);sZap()},'press',.3),pose('sit',.8,6)]).flat(),pose('loaf',rnd(10,20),2.6)]],
 patrouille:['fait sa ronde dans l’appartement',()=>.3+N.curio*.65,100,()=>[...toFloor(),...['s','k','h','d','b'].sort(()=>Math.random()-.5).slice(0,3).flatMap(r=>[lazy(()=>[go(...rndFloor(r))]),pose(pick(['alert2','stand','peek']),rnd(1.4,2.6),4)]),sat('curio',.4)]],
 porte:['attend devant la porte d’entrée',()=>.12+N.calin*.35,240,()=>[...acts.door().slice(0,-1),pose('sit',4,3),()=>{meow('Miaou ?',1.1);return true},pose('loaf',rnd(6,12),2.4)]],
 douche:['explore la douche',()=>.1+N.curio*.35,260,()=>[...acts.shower(),sat('curio',.3)]],
 lavabo:['s’installe dans le lavabo',()=>.12+N.fatigue*.15,300,()=>acts.vanity()],
 petrir:['pétrit le plaid en ronronnant',()=>.15+N.calin*.45+N.fatigue*.25,200,()=>[...toPerch('sofa',[-.5,2.1]),face2(-Math.PI/2+.4),()=>{sPurr();say('ronron',2);return true},pose('knead',rnd(5,8),5),()=>{sPurr();return true},pose('knead',3,5),pose('loaf',rnd(6,14),2.4),sat('calin',.35)]],
 fauteuil:['se prélasse sur le fauteuil',()=>.12+N.fatigue*.4,240,()=>[...acts.chair(),sat('fatigue',.15)]],
 table:['surveille depuis la table basse',()=>.15+N.curio*.25,200,()=>acts.table()],
 allonge:['est allongé de tout son long',()=>.15+N.fatigue*.6*(1.3-v_()),160,()=>[...(Math.random()<.5?acts.lounge():acts.bed()),sat('fatigue',.3)]],
 pain:['fait le pain',()=>.2+N.fatigue*.35,140,()=>[front(),pose('loaf',rnd(3,6),2.4),pose('tuck',rnd(12,22),1.8),sat('fatigue',.12)]],
 sieste:['dort en boule',()=>N.fatigue*2.1*(1.6-v_()),100,()=>{const n=mem.long?1.6:1;return[...acts.sleep().slice(0,-3),...nest(),...((q)=>[pose('tuck',rnd(5,9),1.8),pose('curl',q*.55,1.5),...(Math.random()<.6?[pose('loaf',1.2,1.8),pose('side',q*.45,1.4),pose('loaf',1,2)]:[pose('curl',q*.45,1.5)])])(rnd(60,120)*n*(1+3.2*(1-v_())**1.5)),sat('fatigue',.9),pose('loaf',2.5,2),pose('yawn',1.3,3),pose('bow',2.4,3),...(Math.random()<.4?shake_():[]),()=>{if(Math.random()<.4)meow('Mrrp',1.2,.3);return true}]}],
};
/* --- mémoire, émotions, perceptions --- */
const E={v:.6,a:.4};let food=.8;mem.pref={};try{Object.assign(mem.pref,JSON.parse(localStorage.getItem('boba-pref')||'{}'))}catch{}
// il entend tomber quelque chose : sursaut, regard, puis parfois il va voir
function heard(d,v){const p=d.b.position,D_=Math.hypot(p.x-S.x,p.z-S.z);if(D_>16)return;S.att={x:p.x,y:p.y+.2,z:p.z,t:rnd(1.4,2.6)};E.a=Math.min(1,E.a+v*.03);const own=doing=='betise'||S.hold;if(!own&&v>6&&D_<9&&S.pose!='curl'){S.startle=.7;S.sv=-1.5;E.v-=.08}if(own)return;d.moi=undefined;if(endormie()){const sd=Math.sin(Math.atan2(p.x-S.x,p.z-S.z)-S.yaw)>0?'L':'R';if(S['e'+sd])S['e'+sd].v=1.3;if(v>3.5&&libre_()&&plan.length&&Math.random()<.6)plan.unshift(pose('loaf',rnd(1.6,3.4),2.6));return}if(!S.on&&Math.random()<.5){if(p.y<.9&&Math.random()<.75)intrigue({n:'o'+dyn.indexOf(d),d,f:clamp(v/9,.2,1),p:()=>[d.b.position.x,d.b.position.y,d.b.position.z]},1.3);else{mem.obj=d;mem.next='inspecter'}}}
const sunSpot=()=>{if(mood!='day'&&mood!='gold')return null;const w={s:[LW,ZW],b:[BW,ZB],k:[KW,KZ1]}[rm()];if(!w||rm()!=room)return null;const d=sun.target.position.clone().sub(sun.position).normalize();for(const h of[3.2,4.5,2.4,6]){const T=h/-d.y,x=(w[0][0]+w[0][1])/2+d.x*T,z=w[1]+d.z*T;if(free[cellRaw(x,z)]&&rm(x,z)==rm())return[x,z]}return null};
const lazyA=f=>[lazy(f)];
const snap=(n,fn)=>Array.from({length:n},fn).flat();
Object.assign(B,{
 rideau:['se bat avec le rideau',()=>['s','b'].includes(rm())?N.jeu*.8*v_():0,220,()=>{const b=rm()=='b',c=cloths.find(q=>q.room==(b?'b':'s')),x=(c.top[0]+c.top.at(-3))/2,z=c.top[2],s=b?1:-1;return[...toFloor(),go(x,z+s*1.25),face2(b?Math.PI:0),pose('stalk',1.4,5),...snap(3+Math.random()*3|0,()=>[hit(()=>{c.hit(fwd(.75,rnd(1,1.9)),V(rnd(-9,9),rnd(-2,3),-s*rnd(5,12)),1.1);sScratch()},pick(['reach','bat']),.32),pose('crouch',.4,8)]),pose('reach',.9,7),()=>{c.hit(fwd(.7,1.8),V(rnd(-6,6),-16,s*5),1.2);return true},pose('sit',2.5,4),sat('jeu',.4),sat('griffes',.2)]}],
 mouche:['chasse une mouche',()=>fly.on?1.5*(.4+N.jeu):0,14,()=>[...toFloor(),...snap(4,()=>[lazy(()=>fly.on?[go(clamp(fly.p.x,S.x-4,S.x+4),clamp(fly.p.z,S.z-4,S.z+4),2.1)]:[]),pose('stalk',rnd(.4,1),6),lazy(()=>{if(!fly.on)return[];const near=Math.hypot(fly.p.x-S.x,fly.p.z-S.z)<2.2;return[face2(dirTo([S.x,S.z],[fly.p.x,fly.p.z])),hop(near?.95:.5),hit(()=>{if(near&&Math.random()<.34){fly.on=0;fly.m.visible=false;fly.next=rnd(260,480);say('Gloups',1);E.v+=.1;N.jeu=Math.max(0,N.jeu-.5)}else fly.v.set(rnd(-4,4),3,rnd(-4,4))},'reach',.16)]})]),pose('alert2',1.5,4),sat('jeu',.25)]],
 soleil:['prend un bain de soleil',()=>sunSpot()?.55+N.fatigue*.5:0,200,()=>{const p=sunSpot();return p?[...toFloor(),go(...p),pose('bow',1.6,3),pose('loaf',rnd(3,6),2.2),...(Math.random()<.5?[pose('belly',rnd(4,7),2.6),pose('loaf',1,2.4)]:[]),pose('side',rnd(18,40),1.5),pose('loaf',1.4,2),sat('fatigue',.3)]:[$w(1)]}],
 frotter:['marque son territoire en se frottant',()=>.22+N.calin*.4,150,()=>{const P_={s:[[-3.84,.9,0],[-3.84,1.7,0],[-9.5,4.68,Math.PI/2]],b:[[-3.32,-16.2,0],[-3.32,-15.3,0],[-4.97,-8.35,0]],k:[[-10.9,4.35,Math.PI/2],[-9.5,4.68,Math.PI/2]],h:[[-18.5,5.1,Math.PI/2]],d:[[BDR[0]+.38,HZ0+.95,Math.PI]]}[rm()]||[[-3.84,.9,0]],[x,z,y]=pick(P_);return[...toFloor(),go(x,z,1),face2(y),pose('hume',rnd(.8,1.2),4),pose('joue',rnd(.7,1.1),4.5),frolle(rnd(.5,.8)),pose('joue',rnd(.8,1.3),4.5),frolle(rnd(.35,.55)),pose('appui',rnd(1.2,2.2),3),()=>{sPurr();return true},$w(.8),sat('calin',.25)]}],
 dossier:['s’allonge sur le haut du canapé',()=>.16+N.fatigue*.5+N.curio*.2,200,()=>[...toPerch('dossier'),face2(pick([1,-1])*Math.PI/2),pose('sit',1.6,3),pose('loaf',rnd(3,6),2.2),pose('chin',rnd(12,24),1.6),pose('loaf',1.6,2),sat('fatigue',.15)]],
 four:['se chauffe sur le four',()=>.12+N.fatigue*.35+N.curio*.35,280,()=>[...toPerch('four'),...sniff(1.4),face2(pick([1,-1])*Math.PI/2),pose('sit',3,3),pose('loaf',rnd(6,10),2),...(Math.random()<.5?[pose('tuck',rnd(8,14),1.6)]:[]),pose('sit',1.6,3),sat('curio',.3)]],
 perchoir:['grimpe pour tout voir de haut',()=>.2+N.curio*.55+N.jeu*.15,130,()=>{const n=pick(['accG','tvm','brun','chaise','frigo','etagere','dossier','four'].filter(k=>k!=mem.per));mem.per=n;return[...toPerch(n),...(perch[n].ax?[face2((perch[n].ax=='x'?Math.PI/2:0)+pick([0,Math.PI]))]:[front()]),pose('alert2',rnd(1,2),4),pose('sit',rnd(4,8),3),...(Math.random()<.5?[pose('loaf',rnd(6,12),2.2)]:[]),sat('curio',.35)]}],
 sousLit:['se faufile sous le lit',()=>rm()=='b'?.35+N.curio*.4+N.fatigue*.2:.1+N.curio*.2,220,()=>{const q=[rnd(-.6,2.4),rnd(-17.6,-15.4)];return[...toFloor(),go(-4.4,q[1],1.1),face2(Math.PI/2),pose('peek',1.1,4),vue(-6.4,.62,q[1]+.9,34),go(...q,.8),lazy(()=>[face2(-Math.PI/2)]),pose('loaf',rnd(5,9),2),()=>{S.att={x:cam.position.x,y:cam.position.y,z:cam.position.z,t:4};return true},pose('loaf',rnd(4,8),2),go(-4.6,q[1]+rnd(-.5,.5),.85),()=>{S.vue=null;return true},pose('bow',2,3),sat('curio',.3)]}],
 sousChaise:['passe sous la chaise',()=>.18+N.curio*.35+N.jeu*.2,170,()=>{const o=pick(rm()=='b'?[[AC.x,AC.z]]:[[2.75,7.0],[CH.x+.05,CH.z],[AC.x,AC.z]]);return[...toFloor(),go(o[0],o[1],1),pose('crouch',1,5),pose('loaf',rnd(5,10),2.2),pose('stalk',rnd(1,2),5),lazy(()=>[go(...rndFloor(rm()),1.3)]),sat('curio',.25)]}],
 sac:['joue avec le paquet de croquettes',()=>(.12+N.faim*.75+N.jeu*.45*v_()+N.curio*.15)*(rm()=='k'?1.2:.85),230,()=>jeuSac()],
 toilettes:['tombe dans les toilettes',()=>(rm()=='d'?.5:.12)+N.curio*.25+N.soif*.2,420,()=>wcPlan()],
 mur:['court et rebondit sur les murs',()=>(N.jeu*1.1-.1)*v_()*(['s','k','b'].includes(rm())?1:.5),200,()=>[...parkour(2+Math.random()*2|0),pose('crouch',.5,8),dash(1,3.4),pose('sit',2,4),sat('jeu',.5)]],
 grimper:['grimpe aux rideaux',()=>['s','b','k'].includes(rm())?N.jeu*.75*v_()+N.curio*.1:0,210,()=>[...toFloor(),versRideau(),pose('alert2',.8,7),lazy(()=>Math.random()<.5?[dash(1,3.6)]:[pose('sit',2,4),pose('groom',2.5,4)]),sat('jeu',.45),sat('griffes',.4)]],
 tirer:['tire le rideau avec la gueule',()=>['s','b','k'].includes(rm())?N.jeu*.85*v_()+.06:0,150,()=>B_tirer()],
 bonjour:['vient vous dire bonjour',()=>.22+N.calin*1.25,170,()=>[...toFloor(),go(-11.1,6,1.15),face2(1.4),pose('sit',1.1,4),vue(-4.5,2.35,6.5,34),camLook,pose('sit',1,4),()=>{meow('Mrrp ?',1.25,.3);return true},pose('sit',.5,4),walkTo([[-10.3,5.5],[-9.5,4.7]],1.05),face2(Math.PI/2),pose('hume',1.2,4),()=>{sPurr();return true},pose('joue',.9,4.5),frolle(1.5),pose('appui',1,3),
  camLook,()=>{meow('Miaou',1.05,.55);return true},pose('appui',1.7,3),()=>{meow('Mrraou',.98,.5);S.att={x:S.x+3,y:1.1,z:S.z-1.6,t:1.5};return true},pose('appui',1.7,3),camLook,pose('appui',.6,3),()=>{meow('Mia ?',1.15,.4);return true},pose('appui',1,3),
  // il vient poser son museau sur l'objectif
  lazy(()=>{const X=S.x+2.1,Z=S.z+.75,a=Math.atan2(X-S.x,Z-S.z);return[vue(X+Math.sin(a)*1.75,1.06,Z+Math.cos(a)*1.75,46,.5),camLook,walkTo([[X,Z]],.95),camLook,()=>{S.snf=2.4;return true},pose('salut',1.5,4),walkTo([[X+Math.sin(a)*.32,Z+Math.cos(a)*.32]],.5),camLook,pose('salut',1.6,4),()=>{sPurr();say('ronron',2);return true},pose('slow2',1.6,3),pose('salut',.8,4),()=>{S.vue=null;return true}]}),sat('calin',.5)]],
 embuscade:['tend une embuscade',()=>N.jeu*.75*v_()*(rm()=='s'?1:.4),240,()=>{const t=pick(loose().length?loose():[dBall]);return[...toFloor(),go(...pick([[-4.1,5.3],[-7.4,-5.9],[.8,5.4]]),1.5),lazy(()=>[face2(dirTo([S.x,S.z],[t.b.position.x,t.b.position.z]))]),pose('stalk',rnd(3,6),4),pose('crouch',1.3,7),lazy(()=>{const p=t.b.position,a=Math.atan2(p.x-S.x,p.z-S.z);return[go(p.x-Math.sin(a)*1.9,p.z-Math.cos(a)*1.9,3.4,'run'),lazy(()=>[face2(dirTo([S.x,S.z],[p.x,p.z]))]),pounce(t),swat(t,5),pose('crouch',.4,8),hunt(t,2.4,4)]}),pose('sit',2,4),sat('jeu',.5)]}],
 inspecter:['va voir ce qui est tombé',()=>mem.obj&&!mem.obj.gone&&mem.obj.b.position.y<.8?.35+N.curio*.6:0,40,()=>{const d=mem.obj||dBall;mem.obj=null;return[...toFloor(),lazy(()=>{const p=d.b.position,a=Math.atan2(p.x-S.x,p.z-S.z);return[go(p.x-Math.sin(a)*1.9,p.z-Math.cos(a)*1.9,.8),lazy(()=>[face2(dirTo([S.x,S.z],[p.x,p.z]))]),pose('stalk',1.6,3),pose('peek',1.4,4),lazy(()=>{const q=d.b.position,b=Math.atan2(q.x-S.x,q.z-S.z);return[go(q.x-Math.sin(b)*1.05,q.z-Math.cos(b)*1.05,.6)]}),pose('eat',rnd(1.2,2.2),4),...(Math.random()<.55?[swat(d,2.2),pose('stand',.6)]:[]),pose('sit',2,4)]}),sat('curio',.35)]}],
 queue:['court après sa queue',()=>N.jeu*.45*v_(),320,()=>[...toFloor(),pose('peek',.8,5),spin(rnd(2,3.2)),pose('sit',.8,6),spin(-rnd(1.2,2)),pose('sit',2.5,4),pose('groom',3,4),sat('jeu',.3)]],
 eauPatte:['joue avec l’eau de son bol',()=>.08+N.jeu*.4+N.soif*.2,260,()=>[...toFloor(),lazy(()=>{const p=bowl2.b.position;return[go(p.x,p.z+1.05),lazy(()=>[face2(dirTo([S.x,S.z],[p.x,p.z]))]),pose('peek',1.4,4),...snap(4,()=>[hit(()=>{splash();puff(7,V(p.x,.28,p.z),'#cfe3ea',.011,1.5,.6);snd((c,t)=>BRU.joue(c,out,t,'plouf',.5)||noise(c,t,.16,1400,1,.16))},'press',.32),pose('peek',rnd(.5,1.1),5)]),pose('groom',3,4),sat('jeu',.2),sat('soif',.15)]})]],
 radiateur:['se chauffe contre le radiateur',()=>['eve','night'].includes(mood)?.2+N.fatigue*.45:.05,260,()=>[...toFloor(),...pick([[go(-4.4,7.5),face2(-1.2)],[go(1.4,-22.4),face2(1.3)]]),pose('loaf',rnd(5,9),2.2),pose(pick(['tuck','side','curl']),rnd(24,50),1.5),pose('loaf',1.4,2),sat('fatigue',.45)]],
 bailler:['bâille',()=>.1+N.fatigue*.45,60,()=>[pose('sit',.8,4),()=>{S.yawn=1.5;S.mouth=1.5;return true},pose('yawn',1.5,4),pose('sit',1,4),...(Math.random()<.4?[pose('bow',2,3)]:[])]],
 eternuer:['éternue',()=>.06,300,()=>[pose('sit',1,4),pose('yawn',.5,8),()=>{S.sv=-1.6;S.mouth=.3;say('Atchi !',.9);snd((c,t)=>noise(c,t,.14,2600,.7,.35,'highpass'));puff(4,fwd(.9,1.05),'#e8eef0',.008,1,.4,3);return true},pose('peek',.35,12),pose('sit',.8,6),pose('groom',2.5,4)]],
 regard:['vous regarde et cligne des yeux',()=>.12+N.calin*.5,130,()=>[...toFloor(),lazy(()=>[face2(Math.atan2(cam.position.x-S.x,cam.position.z-S.z))]),dt=>{S.att={x:cam.position.x,y:cam.position.y,z:cam.position.z,t:9};return true},pose('sit',2.5,3),pose('slow',1.6,2),pose('sit',1.8,2.4),pose('slow',1.8,2),pose('sit',2,2.4),sat('calin',.25)]],
 pointeur:['poursuit le point lumineux',()=>0,1,()=>[...toFloor(),...snap(5,()=>[lazy(()=>dot.on>0?[go(dot.p.x+rnd(-.3,.3),dot.p.z+rnd(-.3,.3),2.6,'run')]:[]),lazy(()=>dot.on>0?[face2(dirTo([S.x,S.z],[dot.p.x,dot.p.z])),hit(()=>0,'bat',.15)]:[])]),pose('alert2',1.6,4),sat('jeu',.25)]],
 plainte:['se plaint de sa litière',()=>lit.n.length>4?.9:0,240,()=>[...toFloor(),go(-23.6,-.9),face2(-1.9),pose('peek',1.5,4),()=>{meow('Miaaou…',.8,.8);return true},pose('sit',2.5,4),()=>{cleanLitter();return true},pose('stand',.6)]],
});
Object.assign(B,{
 sousCoussin:['dort sous le coussin',()=>.18+N.fatigue*.75*(1.35-v_()),200,()=>[...toPerch('sofa',[1.5,2.1]),lazy(()=>{const p=dPil.b.position;if(!(p.y>1.4&&p.z>.8&&p.x>-2.5))return[pose('flat',rnd(20,40),1.8)];return[go(2.1,2.05,.6),face2(-Math.PI/2),pose('crouch',.8,4),()=>{S.cov=1;dPil.b.collisionFilterMask=0;dPil.c0=dPil.b.position.clone();dPil.q0=dPil.b.quaternion.clone();return true},pose('crouch',1.2,4),pose('flat',rnd(34,75),1.6),pose('crouch',.9,4),()=>{uncover();return true},pose('sit',2.5,3),pose('bow',2,3)]}),sat('fatigue',.55),sat('calin',.15)]],
 menton:['pose sa tête et regarde dehors',()=>.2+N.fatigue*.4+N.curio*.3,190,()=>[...toPerch('bed',[BX0+1.15,-18.1]),lazy(()=>[face2(dirTo([S.x,S.z],[(BW[0]+BW[1])/2,ZB]))]),pose('loaf',2,2.4),pose('chin',rnd(12,22),1.6),pose('loaf',2,2),pose('chin',rnd(10,20),1.6),sat('curio',.3),sat('fatigue',.25)]],
 siphon:['surveille le siphon de la douche',()=>.1+N.curio*.45,230,()=>[...toPerch('shower'),lazy(()=>[face2(dirTo([S.x,S.z],[-19.35,1.2]))]),pose('sit',rnd(3,5),3),()=>{S.att={x:-19.4,y:.5,z:1.2,t:4};return true},pose('sit',2.5,3),pose('peek',rnd(2.5,4),2.4),()=>{S.att={x:cam.position.x,y:cam.position.y,z:cam.position.z,t:2.6};return true},pose('sit',2.8,3),pose('peek',rnd(2,4),2.2),hit(()=>0,'press',.3),pose('peek',1.4,3),pose('sit',3,3),sat('curio',.4)]],
});
Object.assign(B,{
 couler:['se laisse couler par terre',()=>.14+N.fatigue*.55+(S.on=='sofa'||S.on=='bed'?.5:0),170,()=>[...(S.on=='sofa'||S.on=='bed'?[]:toPerch(rm()=='b'?'bed':'sofa')),pose(pick(['loaf','flat','sprawl']),rnd(3,7),2),()=>{S.soft_=true;return true},...toFloor(),...(Math.random()<.65?[pose('stand',.35,4),pose('side',rnd(7,16),3),pose('belly',rnd(2,5),2.4),pose('loaf',1.6,2.2)]:[pose('bow',2,3),pose('stand',.8,3)]),sat('fatigue',.2)]],
 glissade:['fait des glissades sur le parquet',()=>N.jeu*.75*v_()*(['s','b'].includes(rm())?1:.5),260,()=>[...toFloor(),pose('gauge',.7,5),...[0,1,2].flatMap(()=>[lazy(()=>{let q=rndFloor('s');for(let i=0;i<30&&Math.hypot(q[0]-S.x,q[1]-S.z)<4.5;i++)q=rndFloor('s');return[go(...q,3.5,'run')]}),pose('skid',.42,8),pose('gauge',rnd(.25,.7),6)]),pose('stand',.6,4),pose('sit',2.5,4),sat('jeu',.35)]],
});
const shake_=()=>[()=>{S.shk=.9;return true},pose('stand',1,4)],sniff=(t=1.6)=>[()=>{S.snf=t;return true},pose('peek',t,4)];
// avant de dormir, il piétine et tourne sur lui-même
const nest=()=>[pose('peek',.8,3.5),...(Math.random()<.6?[pose('knead',rnd(2.5,5),3.5)]:[]),lazy(()=>[face2(S.yaw+rnd(1.6,2.2)),face2(S.yaw+rnd(3.4,4.2)),...(Math.random()<.5?[face2(S.yaw+rnd(5.2,6))]:[])])];
// rebords étroits (cuvette, lavabo) : elle les longe patte après patte, hésite, fait demi-tour ; parfois une patte ripe pour de bon
const longe=(n,u,sp=.5)=>lazy(()=>{const R_=perch[n].route,p=R_.at(R_.L*u);return[go(p[0],p[1],sp)]}),guette=(a,b)=>pose('stand',rnd(a,b),4);
// elle ne s'est pas rattrapée : elle dégringole du côté s, se reçoit comme elle peut, puis fait comme si de rien n'était
function degringole(s){const n=S.on,p=n&&perch[n];if(!p||S.air||S.flow)return;const lx=Math.cos(S.yaw)*s,lz=-Math.sin(S.yaw)*s,moi=ctl();let st;
 if(n=='wc'&&(-21.9-S.x)*lx+(1.83-S.z)*lz>0)st=[chute(),...suiteWC()];
 else{let X=null,Z=0;for(const d of[1,1.35,.75,1.7]){const x=S.x+lx*d,z=S.z+lz*d;if(floorOK(x,z)&&horsM(x,z)){X=x;Z=z;break}}if(X==null){if(!p.f)return;[X,Z]=p.f().f}
  st=[jump(X,0,Z,null,.07,.1),()=>{S.startle=Math.max(S.startle||0,.8);return true},pose('alert2',rnd(.6,1.1),7),...shake_(),...laver(2)]}
 if(moi)plan.unshift(...st);else{releaseAll();plan=st}}
Object.assign(B,{
 rebordLavabo:['longe le rebord du lavabo',()=>(rm()=='d'?.32:.07)+N.curio*.3,320,()=>[...toPerch('bordV'),guette(.6,1.4),longe('bordV',rnd(.05,.2),.5),...sniff(1.3),guette(.5,1.2),longe('bordV',rnd(.8,1),.45),pose('sit',rnd(3,8),3),lazy(()=>Math.random()<.4?[...toPerch('vanity'),pose('sit',rnd(2,4),3),pose('lavabo',rnd(8,16),2)]:[longe('bordV',rnd(.35,.6),.5),guette(.5,1)]),...toFloor(),sat('curio',.4)]],
 tourCuvette:['fait le tour de la cuvette en équilibre',()=>(rm()=='d'?.3:.06)+N.curio*.25+N.jeu*.12,320,()=>[...toPerch('wc'),guette(.5,1.2),longe('wc',0,.45),guette(.7,1.5),()=>{S.snf=1.2;return true},longe('wc',1,.45),guette(.6,1.2),longe('wc',.5,.5),lazy(()=>Math.random()<.45?[...toPerch('bordV'),guette(.5,1),longe('bordV',rnd(0,1),.5),pose('sit',rnd(3,6),3)]:[]),...toFloor(),sat('curio',.4),sat('jeu',.2)]],
 robinet:['boit au robinet de l’évier',()=>N.soif*1.1-.1+N.curio*.15,300,()=>[...toPerch('evier',[-16.06,2.66]),lazy(()=>[face2(dirTo([S.x,S.z],[EV.jx,EV.jz]))]),...sniff(1.4),()=>{S.tap=1;return true},pose('robi',rnd(4,7),3.5),pose('peek',.8,5),pose('robi',rnd(2,4),3.5),()=>{S.tap=0;return true},...shake_(),pose('groom',3,4),sat('soif',.6)]],
 evier:['se love dans l’évier',()=>.1+N.fatigue*.4+N.curio*.15,300,()=>[...toPerch('evier'),lazy(()=>[face2(dirTo([S.x,S.z],[EV.jx,EV.jz]))]),...sniff(1.8),pose('sit',2.5,3),face2(1.9),pose('sit',1.5,3),pose('loaf',2,2),pose('curl',rnd(16,30),1.6),pose('loaf',2,2),pose('sit',2,3),sat('fatigue',.2)]],
 miroir:['se découvre dans le miroir',()=>.08+N.curio*.4,340,()=>[...toPerch('vanity'),face2(Math.PI),pose('sit',1.6,3),pose('alert2',1.4,5),...sniff(1.2),hit(()=>0,'reach',.3),pose('alert2',.8,7),hit(()=>0,'reach',.25),pose('sit',2,4),pose('peek',1.4,3),()=>{if(Math.random()<.5)meow('Mrrou ?',1.1,.4);return true},pose('sit',3,3),sat('curio',.35)]],
 offrande:['vous apporte un jouet',()=>loose().length?.12+N.calin*.55:0,260,()=>{const d=pick(loose().length?loose():[dBall]);return[...fetch_(d),lazy(()=>{const a=Math.atan2(cam.position.x-S.x,cam.position.z-S.z),D_=Math.min(3.5,Math.hypot(cam.position.x-S.x,cam.position.z-S.z)*.6);return[go(S.x+Math.sin(a)*D_,S.z+Math.cos(a)*D_,1)]}),lazy(()=>[face2(Math.atan2(cam.position.x-S.x,cam.position.z-S.z))]),pose('eat',.5,7),drop(0,0),pose('sit',.8,4),()=>{S.att={x:cam.position.x,y:cam.position.y,z:cam.position.z,t:6};meow('Miaou !',1.2,.4);return true},pose('sit',3,3),pose('slow',1.6,2),pose('sit',2,3),sat('calin',.4)]}],
 chaussures:['renifle les chaussures de l’entrée',()=>.1+N.curio*.55,240,()=>[...toFloor(),go(rnd(-20.4,-19.2),6.35,1),face2(0),...sniff(rnd(2,3.4)),pose('yawn',.5,6),pose('peek',.6,5),...sniff(1.8),...(Math.random()<.5?[pose('rub',1.2,3.5),pose('rub2',1,3.5)]:[]),pose('sit',2.4,3.5),sat('curio',.45)]],
 dessous:['inspecte sous le canapé',()=>.1+N.curio*.45,200,()=>[...toFloor(),go(rnd(-1.6,3.6),-.15,.9),face2(0),pose('nudge',1.4,4),...sniff(2.2),pose('crawl',1.6,4),hit(()=>0,'press',.3),pose('nudge',1.2,4),pose('sit',2,4),sat('curio',.35)]],
 roulade:['se roule par terre',()=>.1+N.jeu*.3+N.calin*.35,190,()=>[...toFloor(),pose('bow',1.6,3),pose('side',1.6,3),pose('belly',1.5,3.4),pose('side',.9,3.4),pose('belly',rnd(2,4),3),()=>{sPurr();return true},pose('side',rnd(3,7),2.6),...lazyA(()=>shake_()),pose('sit',2,4),sat('jeu',.15),sat('calin',.2)]],
 guet:['guette caché derrière le rideau',()=>.08+N.jeu*.35+N.curio*.25,280,()=>[...toFloor(),go(3.15,7.25,.8),face2(-2.5),pose('crouch',rnd(3,5),4),pose('stalk',rnd(4,8),3),()=>{S.eR&&(S.eR.v=1);return true},pose('crouch',1.4,7),go(rnd(-1.8,.6),rnd(5.3,6.3),3.2,'run'),pose('skid',.35,8),pose('alert2',1.4,5),pose('sit',2,4),sat('jeu',.3)]],
 ebroue:['s’ébroue',()=>.05,150,()=>[...toFloor(),...shake_(),pose('groom',2.5,4),pose('stand',.6)]],
});
/* ---------- Jeu d'après la vidéo de Boba : guetter, plaquer, taper, rouler, pédaler, relâcher ---------- */
const okToy=d=>!d.gone&&Math.abs(d.b.position.y-S.y)<.75;
const by_=(d,r,sp=1.1)=>lazy(()=>{if(!okToy(d))return[];const p=d.b.position,a=Math.atan2(p.x-S.x,p.z-S.z);let x=p.x-Math.sin(a)*r,z=p.z-Math.cos(a)*r;if(S.on){const A=perch[S.on].area;x=clamp(x,A[0],A[1]);z=clamp(z,A[2],A[3])}const D_=Math.hypot(x-S.x,z-S.z);return[...(D_>.16?[go(x,z,sp)]:[]),lazy(()=>[face2(dirTo([S.x,S.z],[d.b.position.x,d.b.position.z]))])]});
const sideOf=d=>cat.worldToLocal(V(d.b.position.x,d.b.position.y,d.b.position.z)).x>=0?1:-1;
const far_=d=>Math.hypot(d.b.position.x-S.x,d.b.position.z-S.z);
// patte posée sur le jouet, il ne bouge plus et surveille ailleurs
const pin_=(d,T)=>{let t=0,s,lk;return dt=>{t+=dt;S.want=0;S.pose='playbow';S.k=5.5;if(!okToy(d)||far_(d)>1.5){S.paw=null;return true}const p=d.b.position;if(s==null){s=sideOf(d);lk=S.yaw-s*rnd(.5,1)}S.paw={o:d,s,w:smoothstep(t,0,.16),up:.05+.02*Math.max(0,Math.sin(t*5)),side:0};if(t>.16){d.b.velocity.scale(.6,d.b.velocity)}const a=t%2.3<1.5;S.att=a?{x:S.x+Math.sin(lk)*3,y:S.y+.7,z:S.z+Math.cos(lk)*3,t:.2}:{x:p.x,y:p.y,z:p.z,t:.2};if(t>T){S.paw=null;return true}return false}};
// rafale : une patte puis l'autre, un coup toutes les 0,26 s
const flurry=(d,n,ps='playbow',pw=1)=>{let t=0,k=0,h=0,s=null;return dt=>{t+=dt;S.want=0;S.pose=ps;S.k=9;if(!okToy(d)||far_(d)>1.42||k>=n){S.paw=null;return true}const p=d.b.position,P=.27,u=t/P;S.att={x:p.x,y:p.y,z:p.z,t:.2};if(s==null)s=sideOf(d);S.paw={o:d,s,w:u<.42?.25+.2*u:u<.62?smoothstep(u,.42,.6):1-.75*smoothstep(u,.68,1),up:u<.42?.34*Math.sin(u/.42*1.57):.34*(1-smoothstep(u,.42,.6)),side:s*.12*(1-smoothstep(u,.4,.62))};
 if(u>.6&&!h){h=1;const v=V(p.x-S.x,0,p.z-S.z).normalize(),pull=far_(d)>1.06?-rnd(.7,1.1):rnd(-.35,.45),lt=s*rnd(.25,.95)*pw;d.b.wakeUp();d.b.velocity.set(v.x*pull*pw*1.3+v.z*lt,rnd(.5,1.5)*pw,v.z*pull*pw*1.3-v.x*lt);d.b.angularVelocity.set(rnd(-9,9),rnd(-9,9),rnd(-9,9));if(S.on&&perch[S.on].soft)snd((c,t)=>noise(c,t,.05,260,1,.05))}
 if(u>=1){t=0;h=0;k++;s=Math.random()<.72?-s:s}return false}};
// tâtonne du bout de la patte, dos rond
const dab=(d,T)=>{let t=0,s;return dt=>{t+=dt;S.want=0;S.pose='dab';S.k=6;if(!okToy(d)||far_(d)>1.5){S.paw=null;return true}const p=d.b.position;s??=sideOf(d);const o=Math.sin(t*9)*(Math.sin(t*1.7)>-.3?1:.1);S.att={x:p.x,y:p.y,z:p.z,t:.2};S.paw={o:d,s,w:smoothstep(t,0,.25)*(.86+.14*o),up:.05+.07*Math.max(0,o),side:.05*Math.sin(t*4.3)};if(o<-.9&&far_(d)<1.2&&(d.dt_=(d.dt_||0)-dt)<0){d.dt_=.3;d.b.wakeUp();d.b.velocity.x+=rnd(-.7,.7);d.b.velocity.z+=rnd(-.5,.5);d.b.velocity.y+=.35}if(t>T){S.paw=null;return true}return false}};
// il l'attrape à deux pattes, bascule sur le flanc puis sur le dos, mordille et pédale
const wrestle=(d,T)=>{let t=0,on=0,nx=0,ps='wrestle';return dt=>{t+=dt;S.want=0;if(!on){if(!okToy(d)||far_(d)>1.5)return true;const p=d.b.position;S.pose='wrestle';S.k=7;S.att={x:p.x,y:p.y,z:p.z,t:.2};if(t<.2)return false;on=1;S.hold=d;S.grip=1;S.gx=.3;d.hb=0;d.b.collisionFilterMask=0;nx=t+rnd(.9,1.5)}
 if(t>nx){nx=t+rnd(.8,1.9);ps=ps=='wrestle'?(Math.random()<.75?'onback':'wrestle'):'wrestle'}S.pose=ps;S.k=6.5;S.kick=smoothstep(Math.sin(t*1.9-.6),.1,.6);
 // le jouet va de la gueule au bout des pattes
 S.gx=lerp(.03,.26,.5+.5*Math.sin(t*3.1+Math.sin(t*1.3)*1.6));S.mouth=S.gx<.09?.12:S.mouth;
 if(t>T){S.grip=0;S.kick=0;S.hold=null;d.b.collisionFilterMask=1;d.mt=.8;d.b.wakeUp();const f=V(Math.sin(S.yaw),0,Math.cos(S.yaw));d.b.velocity.set(f.x*rnd(.3,1.6)+rnd(-.8,.8),rnd(1.6,2.8),f.z*rnd(.3,1.6)+rnd(-.8,.8));d.b.angularVelocity.set(8,3,-6);return true}return false}};
// une manche complète, jamais dans le même ordre
const bout=(d,n=2,roll=true)=>Array.from({length:n},(_,i)=>[by_(d,.98,1.4),...(Math.random()<.6?[pose('playbow',rnd(.4,1),6)]:[dab(d,rnd(1,2.2))]),flurry(d,2+Math.random()*3|0),by_(d,.95,1.3),...(Math.random()<.5?[attire(d,rnd(.25,.5)),by_(d,.95,1.2)]:[]),...(Math.random()<.55?[pin_(d,rnd(1.2,2.6))]:[]),flurry(d,3+Math.random()*2|0,'playbow',1.1),...(roll?[by_(d,.9,1.4),wrestle(d,rnd(3,6))]:[]),pose('crouch',.35,8),...(Math.random()<.6?[by_(d,1,1.3),flurry(d,2+Math.random()*2|0,'over',1.25)]:[]),...(i<n-1&&Math.random()<.5?[pose('stand',rnd(.4,1.1),5)]:[])]).flat();
// se frotte en avançant : la joue, puis tout le flanc glisse le long du montant
const frolle=d=>{let x0,z0,y,t=0;return dt=>{if(x0==null){x0=S.x;z0=S.z;y=S.yaw}t+=dt;const u=Math.hypot(S.x-x0,S.z-z0)/d;S.pose=u<.3?'joue':'flanc';S.k=3.6;bTenu('frolle','frottepoil',.1+.25*S.v,{taux:.8+.2*S.v,lp:1700});S.want=u<.25?.38:.52;S.tr=clamp(ad(y-S.yaw)*4,-1.5,1.5);S.hd=0;if(u>=1||t>d*4+2){S.want=0;return true}return false}};
// caméra tenue à la main, à hauteur d'homme puis au ras du museau
const VUE={k:'gros',r:'s',mode:'tv',ap:.3,f:30,d:5,az:0,p:V(),dur:1e9},vue=(x,y,z,f,ap=.22)=>()=>{S.vue={p:V(x,y,z),f,ap,n:1,r:roomOf(x,z)};return true};
const camLook=()=>{S.att={x:cam.position.x,y:cam.position.y,z:cam.position.z,t:1.8};return true};
// couché sur le flanc contre le canapé, les deux pattes fouillent dessous
const fishing=(d,T)=>{let t=0,g=0;return dt=>{t+=dt;S.want=0;S.pose='fish';S.k=4.6;S.rk=1;S.att=null;{const g_=t>T-.6?.38:.52;if(t>.45)S.z+=(g_-S.z)*(1-Math.exp(-dt*(t>T-.6?7:2.2)))*(.55+.45*Math.sin(t*7))}if(d&&t>T-.45&&!g){g=1;const b=d.b;b.wakeUp();b.collisionFilterMask=1;d.mt=1.4;b.position.y=Math.max(b.position.y,.14);b.velocity.set((S.x-b.position.x)*1.5,.5,-6.2)}if(t>T){S.rk=0;return true}return false}};
Object.assign(B,{
 touffe:['se bagarre avec sa petite touffe verte',()=>loose().includes(dSpr)?N.jeu*1.25*v_()+.08:0,80,()=>[...fetch_(dSpr),...toPerch(rm()=='b'?'bed':'sofa',rm()=='b'?[.6,-16.2]:[.9,2.0]),drop(0,0),pose('dab',.5,5),...bout(dSpr,2+Math.random()*2|0),pose('sit',.7,5),camLook,pose('sit',1.7,4),...bout(dSpr,1),pose('stand',.6,5),pose('sit',2.5,4),sat('jeu',.6)]],
 peche:['pêche un jouet sous le canapé, couché sur le flanc',()=>{const h=toys().filter(hidden_).length;return N.jeu*(h?1.1:.35)*v_()+(h?.15:0)},170,()=>{const d=pick(toys().filter(hidden_))||null,x=d?clamp(d.b.position.x,-2.2,4.4):rnd(-1.6,3.4);return[...toFloor(),go(x+.45,.1),face2(-.35),pose('peek',1.3,5),face2(-.95),pose('crouch',.4,5),fishing(d,rnd(5,9)),...(d?[pose('crouch',.5,6),lazy(()=>okToy(d)&&!hidden_(d)?[...fetch_(d),pose('sit',1.6,5),drop(0,.4),...bout(d,1)]:[])]:[pose('rise',.5,5),pose('sit',2,4)]),sat('jeu',.4)]}],
 seul:['joue tout seul par terre',()=>loose().filter(d=>d!=dBall&&rm(d.b.position.x,d.b.position.z)==rm()).length?N.jeu*1.0*v_():0,110,()=>{const d=pick(loose().filter(d=>d!=dBall));return d?[...toFloor(),by_(d,2.2,1.3),pose('stalk',rnd(.8,1.8),5),pounce(d),...bout(d,2+Math.random()*2|0),pose('sit',2.5,4),sat('jeu',.5)]:acts.play()}],
});
const uncover=()=>{if(!S.cov)return;S.cov=0;S.cu=0;const b=dPil.b;b.collisionFilterMask=-1;b.wakeUp();b.velocity.set(Math.sin(S.yaw)*.2,1.6,1.3);b.angularVelocity.set(1,.5,0)};
const walkTo_=d=>lazy(()=>[walkTo([[S.x+Math.sin(S.yaw)*d,S.z+Math.cos(S.yaw)*d]],.6)]);
const spin=T=>{let t=0;return dt=>{t+=dt;S.pose='chaseT';S.k=7;S.want=.55;S.tr=Math.sign(T)*5.2*smoothstep(t,0,.4);S.hd=Math.sign(T)*1.3;if(t>Math.abs(T)){S.want=0;return true}return false}};
const hop=h=>{let t=0;return dt=>{t+=dt;const u=clamp((t-.22)/.52,0,1);S.want=0;S.pose=t<.22?'crouch':u<.85?'reach':'crouch';S.k=14;S.y=4*h*u*(1-u);S.air=u>0&&u<1;if(u>=1){S.y=0;S.sv=-1.3;S.air=false;return true}return false}};
const litterPlan=k=>[...toPerch('litter'),face2(rnd(-.4,.4)),litPropre,...dig(4),pose('squat',k=='caca'?rnd(6,8):rnd(4,6),4),()=>{S.lt=doLitter(k);N[k]=0;return true},$w(.3),face2(rnd(1.5,2.6)),...dig(5),()=>{if(S.lt)S.lt.b=1;return true},...dig(2),...toFloor(),...(Math.random()<(k=='caca'?.75:.2)?[dash(3,3.4),pose('sit',2,5)]:[pose('groom',3,4)])];
const pounce=d=>{let t=-.32,a;S.bond=0;return dt=>{const p=d.b.position;if(t<0){t+=dt;S.want=0;S.pose='load';S.k=9;return false}if(!a)a=[S.x,S.z,p.x-Math.sin(S.yaw)*.8,p.z-Math.cos(S.yaw)*.8];t+=dt;const u=clamp(t/.42,0,1);S.pose=u<.35?'leap':u<.98?'land':'absorb';S.k=13;S.want=0;const c=cellRaw(lerp(a[0],a[2],u),lerp(a[1],a[3],u));if(free[c]){S.x=lerp(a[0],a[2],u);S.z=lerp(a[1],a[3],u)}S.y=Math.sin(u*Math.PI)*.5;S.air=u<1;if(u>=1){S.y=0;if(!S.bond){S.sv=-1.2;recoit(6);S.bond=1;S.vx=S.vz=S.v=0;shock(3)}}if(t>.75){S.bond=0;return true}return false}};
let doing='';
const need=()=>Object.values(N).reduce((a,b)=>a+b*b,0);
function start(k){const b=B[k];if(!b)return;if(doing&&mem.n0!=null){const g=clamp((mem.n0-need())*.5+(E.v-.55)*.3,-.4,.6);mem.pref[doing]=clamp((mem.pref[doing]||0)*.96+g*.25,-1.2,1.6);try{localStorage.setItem('boba-pref',JSON.stringify(mem.pref))}catch{}}mem.n0=need();releaseAll();plan=[...sortTrou(),...descBras(),...(S.on=='cour'&&k!='cour'?rentreCour():[]),lazy(()=>rm()=='p'&&!S.on&&!['palier','marches','rentrer','premier','hall','cour'].includes(k)?rentre():[]),...b[3]()];S.want=0;doing=k;S.vue=null;C.wc=0;mem.last[k]=mem.t;mem.log.push(k);if(mem.log.length>12)mem.log.shift();saveBrain()}
/* ---------- Rideaux : attraper un bout dans la gueule, tirer, faire coulisser ---------- */
const gueule=()=>headB.localToWorld(V(0,1.075,1.13).sub(R.head));
const ourlet=(only,rx=1.25)=>{const m=gueule();let b=null,bs=rx;for(const c of cloths){if(only?c!=only:c.room!=rm())continue;for(let j=c.NY-3;j<c.NY;j++)for(let i=0;i<c.NX;i++){const k=(j*c.NX+i)*3,d=Math.hypot(c.p[k]-m.x,c.p[k+2]-m.z)+Math.max(0,c.p[k+1]-1.5)-(j==c.NY-1?.05:0);if(d<bs){bs=d;b={c,i,j,d}}}}return b};
const lacheR=()=>{if(S.rid){S.rid.c.pin=null;S.rid.c.over=0;S.rid=null}return true};
const mordR=(only,rx)=>{const h=ourlet(only,rx);if(!h||S.on||S.hold)return false;lacheR();const k=(h.j*h.c.NX+h.i)*3,p=h.c.p;S.rid={c:h.c,t:0,a:V(p[k],p[k+1],p[k+2])};h.c.pin={i:h.i,j:h.j,v:S.rid.a.clone()};h.c.over=0;sScratch();return true};
const ridTick=dt=>{const o=S.rid;if(!o)return;o.t+=dt;const k=smoothstep(o.t,0,.28);o.c.pin.v.lerpVectors(o.a,gueule(),k);o.c.coulisse(dt);if(S.pose=='tirer'){o.f=(o.f||0)+dt;if(o.f>1.5&&o.k==null)o.k=Math.random()<(ctl()?.6:.32)?0:-1;if(o.k>=0&&o.k<11&&(o.u=(o.u||0)-dt)<0){o.u=.07;const g=o.c.pin,i=clamp(g.i+(g.i<o.c.NX/2?2:-3),1,o.c.NX-3);o.c.coupe(i,o.c.NY-1-o.k);o.k++;if(o.k==1)say('Crrrac !',1);dechSon()}}if(o.c.over>.12||S.air||S.flow||S.on||S.startle>.3){lacheR();S.sv+=.25}};
const tire=(T,rec=.5)=>{let t=0,n=0;return dt=>{t+=dt;S.want=0;S.pose='tirer';S.k=6;if(!S.rid)return t>.25;const v=rec/T*(1+Math.sin(t*2.6*2))*1.0,x=S.x-Math.sin(S.yaw)*v*dt,z=S.z-Math.cos(S.yaw)*v*dt;if(floorOK(x,z)){S.x=x;S.z=z}if((n+=dt)>.42){n=0;snd((c,q)=>noise(c,q,.12,900,.8,.1))}return t>T}};
const traineR=(a,d)=>{let x0,z0,t=0;return dt=>{x0??=S.x;z0??=S.z;t+=dt;if(!S.rid||Math.hypot(S.x-x0,S.z-z0)>d||t>d*2.6+1.5){S.want=0;return true}const e=ad(a-S.yaw);S.pose='walk';S.k=5;S.hd=clamp(e,-.8,.8);S.tr=clamp(e*2.6,-2,2);S.want=.62*clamp(1.1-Math.abs(e)*.5,.25,1);return false}};
const B_tirer=()=>[...toFloor(),lazy(()=>{const l=cloths.filter(q=>q.room==rm()),c=rm()=='b'?l.sort((a,b)=>a.e[0]-b.e[0])[0]:pick(l);if(!c)return[];const s=c.room=='b'?1:-1,w=c.e[1]-c.e[0],sd=c.room=='k'&&c.e[0]>-13.6?1:0,ex=c.e[sd],out=sd?1:-1,large=w>c.w*1.25;
 // rideau replié : il se met à côté du bord et recule en tirant ; rideau déjà ouvert en grand : il le ramène en marchant
 return[...(large?[go(ex-out*.2,c.z+s*1.3),face2(s<0?0:Math.PI)]:[go(ex+out*1.2,c.z+s*.55),face2(-out*Math.PI/2+out*s*-.12)]),pose('peek',.8,5),pose(c.room=='k'?'hume':'eat',.45,7),()=>{mordR(c,1.7);return true},...(large?[tire(1.4,.25),lazy(()=>S.rid?[traineR(-out*Math.PI/2,rnd(1,1.7)),tire(1,.1)]:[])]:[tire(rnd(3.4,4.6),rnd(1.1,1.8)),tire(rnd(1,1.6),.15)]),lacheR,pose('crouch',.45,8),pose('sit',2.4,4)]}),sat('jeu',.4),sat('curio',.15)];
/* ---------- Paquet de croquettes : physique, déchirure, écoulement ---------- */
const froisse=(g=.12)=>snd((c,t)=>{for(let i=0;i<4;i++)noise(c,t+i*.035+Math.random()*.02,.05,5200+Math.random()*2500,.9,g*(.5+Math.random()*.5),'highpass')}),croc=()=>snd((c,t)=>{noise(c,t,.03,2300,2,.16);noise(c,t+.045,.03,1700,2,.12)});
const ouvre=()=>{if(dSac.ot)return;dSac.ot=1;dSac.age=0;snd((c,t)=>{for(let i=0;i<11;i++)noise(c,t+i*.022,.03,2600+i*320,1.4,.22,'highpass')});say('Crrrac !',1.1);for(let i=0;i<24;i++)verse(1.7)};
const sacHaut=()=>{const q=dSac.b.quaternion;return V(0,1,0).applyQuaternion(new THREE.Quaternion(q.x,q.y,q.z,q.w))};
function verse(f=.7){if(dSac.n<=0)return;const b=dSac.b,q=new THREE.Quaternion(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w),u=V(0,1,0).applyQuaternion(q),x=V(1,0,0).applyQuaternion(q),p=V(b.position.x,b.position.y,b.position.z).addScaledVector(u,SACH*.5+.02).addScaledVector(x,rnd(-.24,.24));p.y=Math.max(.05,p.y+rnd(-.03,.05));croq(p,V(b.velocity.x*.6,b.velocity.y*.5,b.velocity.z*.6).addScaledVector(u,f*rnd(.5,1.5)).add(V(rnd(-.5,.5),rnd(0,.5),rnd(-.5,.5))));dSac.n--}
const appui_=(x,z,y)=>{let h=0;for(const b of solids)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1<=y+.12&&b.y1>h)h=b.y1;return h};
function croqTick(dt,t){const d=dSac,b=d.b;if(d.ot){d.age+=dt;const u=sacHaut().y,sh=Math.min(3,b.angularVelocity.length()*.35+b.velocity.length()*.25)+(S.hold==d?S.pose=='tirer'?2.4:S.v>.35?2.6:0:0);d.fl=(d.fl||0)+dt*(Math.max(0,.42-u)*30+(u<.75?sh*7:sh*1.6))*Math.pow(clamp(d.n/140,0,1),.5);while(d.fl>1){d.fl--;verse(.55+.4*Math.max(0,-u))}}
 if(Math.abs(d.ot-d.o)>.004||d.fn!=d.n>>3){d.fn=d.n>>3;d.o+=(d.ot-d.o)*(1-Math.exp(-dt*12));d.forme();b.mass=.16+.34*d.n/140;b.updateMassProperties()}
 // oublié longtemps dans une autre pièce : quelqu'un a balayé et refermé le paquet
 if(d.ot&&d.age>330&&S.hold!=d&&rm()!=rm(b.position.x,b.position.z)&&doing!='sac'){sacPlein();restore(d)}
 let act=0;const h=Math.min(dt,1/40);const pat=catB.filter(({b})=>b.position.y<S.y+.32);
 for(let i=CRQ.length;i--;){const k=CRQ[i];if(k.e){k.e+=dt*7;if(k.e>2)CRQ.splice(i,1);continue}
  if(k.p.y<S.y+.3&&Math.abs(k.p.x-S.x)<1.2&&Math.abs(k.p.z-S.z)<1.2)for(const{b:q,r}of pat){const X=k.p.x-q.position.x,Z=k.p.z-q.position.z,D_=Math.hypot(X,Z),m=Math.min(r,.12)+.035;if(D_<m&&D_>1e-4&&q.position.y-r<k.p.y+.06){k.z=0;k.p.x+=X/D_*(m-D_);k.p.z+=Z/D_*(m-D_);k.v.x+=X/D_*.7;k.v.z+=Z/D_*.7}}
  if(k.z>.35)continue;act++;k.v.y-=39*h;k.p.addScaledVector(k.v,h);const g=appui_(k.p.x,k.p.z,k.p.y)+.024;if(k.p.y<g){if(k.v.y<-2.2&&Math.random()<.35)snd((c,q)=>noise(c,q,.018,3400+Math.random()*1800,3,.035));k.p.y=g;k.v.y=k.v.y<-1?-k.v.y*.27:0;const f=Math.exp(-h*7.5);k.v.x*=f;k.v.z*=f;k.w*=f}
  for(const b of solids)if(b.nav&&b.y0<.8&&k.p.y<b.y1-.05&&k.p.x>b.x0&&k.p.x<b.x1&&k.p.z>b.z0&&k.p.z<b.z1){const e=[k.p.x-b.x0,b.x1-k.p.x,k.p.z-b.z0,b.z1-k.p.z],i=e.indexOf(Math.min(...e));if(i<2){k.p.x+=i?e[1]:-e[0];k.v.x*=-.3}else{k.p.z+=i>2?e[3]:-e[2];k.v.z*=-.3}}
  for(let j=0;j<CRQ.length;j++)if(j!=i){const o=CRQ[j],X=k.p.x-o.p.x,Y=k.p.y-o.p.y,Z=k.p.z-o.p.z,D2=X*X+Y*Y+Z*Z;if(D2<.0042&&D2>1e-7){const D_=Math.sqrt(D2),q=(.065-D_)/D_*.5;k.p.x+=X*q;k.p.y+=Math.max(0,Y*q);k.p.z+=Z*q;if(!o.e){o.p.x-=X*q*.5;o.p.z-=Z*q*.5}k.v.multiplyScalar(.93)}}
  k.r.x+=k.v.z*h*14;k.r.z-=k.v.x*h*14;k.r.y+=k.w*h;k.z=k.v.lengthSq()<.02&&k.p.y<g+.12?k.z+dt:0}
 kM.count=CRQ.length;CRQ.forEach((k,i)=>{kO.position.copy(k.p);kO.rotation.copy(k.r);const s=k.s*(k.e?Math.max(.01,1-k.e/2):1);kO.scale.set(s,s*.56,s*.9);kO.updateMatrix();kM.setMatrixAt(i,kO.matrix);kM.setColorAt(i,kC.set(k.c))});if(CRQ.length){kM.instanceMatrix.needsUpdate=true;kM.instanceColor.needsUpdate=true}}
// tenu dans la gueule : il pend sous le museau, balance et traîne par terre
function sacTenu(dt,t){const d=dSac,m=gueule(),b=d.b,c=V(b.position.x,b.position.y,b.position.z),L_=SACH*.46,f=V(Math.sin(S.yaw),0,Math.cos(S.yaw)),sd=V(f.z,0,-f.x),h=Math.min(dt,1/40),tir=S.pose=='tirer';d.hb=Math.min(1,(d.hb??1)+dt*4);
 d.hv.y-=22*h;d.hv.addScaledVector(m.clone().addScaledVector(f,.3).addScaledVector(sd,.16+(tir?.3*Math.sin(t*15):0)).sub(c).setY(0),h*(tir?90:38));d.hv.multiplyScalar(Math.exp(-h*5));const p0=c.clone();c.addScaledVector(d.hv,h);const e=c.clone().sub(m);if(e.lengthSq()<1e-6)e.set(0,-1,0);c.copy(m).addScaledVector(e.normalize(),lerp(Math.max(L_,p0.distanceTo(m)),L_,d.hb));if(c.y<.17)c.y=.17;d.hv.copy(c).sub(p0).divideScalar(Math.max(h,1e-3)).clampLength(0,6);
 const u=m.clone().sub(c).normalize(),x=u.clone().cross(f).normalize();if(x.lengthSq()<.1)x.copy(sd);const z=x.clone().cross(u).normalize(),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,u,z));b.position.set(c.x,c.y,c.z);b.quaternion.set(q.x,q.y,q.z,q.w);b.velocity.set(d.hv.x,d.hv.y,d.hv.z);b.angularVelocity.setZero();
 if(!d.ot){d.tr+=dt*(tir?1:S.v>.25?.45:0);if(d.tr>1.5)ouvre()}if((d.fr_=(d.fr_||0)-dt)<0&&(tir||S.v>.3)){d.fr_=rnd(.18,.4);froisse(.07)}}
const poseSac=()=>{drop(Math.sin(S.yaw)*.6,Math.cos(S.yaw)*.6)();dSac.b.angularVelocity.set(Math.cos(S.yaw)*4.5,0,-Math.sin(S.yaw)*4.5);return true};
const prendSac=()=>{const p=dSac.b.position;if(Math.hypot(p.x-S.x,p.z-S.z)<1.75&&Math.abs(p.y-S.y)<1.1&&!S.on){S.hold=dSac;dSac.hb=0;dSac.hv.set(0,0,0);dSac.b.collisionFilterMask=0;froisse(.1)}return true};
const versSac=(d=1.05,sp=1)=>lazy(()=>{const p=dSac.b.position,a=Math.atan2(S.x-p.x,S.z-p.z);let x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;for(let k=1;k<9&&!floorOK(x,z);k++){const q=a+(k%2?1:-1)*(k+1>>1)*.6;x=p.x+Math.sin(q)*d;z=p.z+Math.cos(q)*d}return[go(x,z,sp),lazy(()=>[face2(dirTo([S.x,S.z],[dSac.b.position.x,dSac.b.position.z]))])]});
const tapeSac=pw=>{let s=null;return hit(()=>{const b=dSac.b,f=fwd(1).sub(V(S.x,S.y,S.z));b.wakeUp();b.collisionFilterMask=-1;b.applyImpulse(new CANNON.Vec3(f.x*pw*b.mass,.4*b.mass,f.z*pw*b.mass),new CANNON.Vec3(0,.3,0));froisse(.14)},'bat',.2)};
const frotSac=T=>{let t=0;return dt=>{t+=dt;S.want=0;S.pose='joue';S.k=4;const b=dSac.b,p=b.position;if(Math.hypot(p.x-S.x,p.z-S.z)<1.4&&p.y>.3){b.wakeUp();const f=V(Math.sin(S.yaw+.5),0,Math.cos(S.yaw+.5)),k=(.8+.8*Math.sin(t*3.6))*dt;b.applyImpulse(new CANNON.Vec3(f.x*k,0,f.z*k),new CANNON.Vec3(0,.35,0))}if((dSac.fr_=(dSac.fr_||0)-dt)<0){dSac.fr_=.5;froisse(.05)}return t>T}};
const secoue=T=>{let t=0;return dt=>{t+=dt;S.want=0;S.pose='tirer';S.k=6;if(S.hold!=dSac)return true;return t>T||dSac.ot&&dSac.o>.97&&t>1&&(S.sf=(S.sf||0)+dt)>.7&&!(S.sf=0)}};
const plusProche=(R_=9)=>{let b=null,bs=R_;for(const k of CRQ){if(k.e||k.p.y>S.y+.4)continue;const d=Math.hypot(k.p.x-S.x,k.p.z-S.z);if(d<bs){bs=d;b=k}}return b};
const mange=T=>{let t=0,n=0;return dt=>{t+=dt;S.want=0;S.pose='eat';S.k=4.5;const m=gueule();S.att=null;if(t>.5&&(n-=dt)<0){n=rnd(.16,.34);let b=null,bs=.42;for(const k of CRQ){if(k.e)continue;const d=Math.hypot(k.p.x-m.x,k.p.z-m.z);if(d<bs){bs=d;b=k}}if(b){b.e=.01;croc();N.faim=Math.max(0,N.faim-.012)}else if(t>1.1)return true}return t>T}};
const grignote=n=>snap(n,()=>[lazy(()=>{const k=plusProche();if(!k)return[];const a=Math.atan2(S.x-k.p.x,S.z-k.p.z),x=k.p.x+Math.sin(a)*1.02,z=k.p.z+Math.cos(a)*1.02;return[...(Math.abs(Math.hypot(k.p.x-S.x,k.p.z-S.z)-1.02)>.2&&floorOK(x,z)?[go(x,z,.8)]:[]),lazy(()=>[face2(dirTo([S.x,S.z],[k.p.x,k.p.z]))]),mange(rnd(2.6,4.2))]})]);
const teteSac=T=>{let t=0,n=.6;return dt=>{t+=dt;S.want=0;S.pose='nudge';S.k=4;const b=dSac.b;if((n-=dt)<0){n=rnd(.3,.6);b.wakeUp();b.velocity.x+=Math.sin(S.yaw)*rnd(-.1,.5);b.velocity.z+=Math.cos(S.yaw)*rnd(-.1,.5);b.angularVelocity.y+=rnd(-1,1);froisse(.09);if(dSac.n>0){dSac.n=Math.max(0,dSac.n-2);croc();N.faim=Math.max(0,N.faim-.015)}}return t>T||far_(dSac)>1.6}};
const jeuSac=()=>[...toFloor(),versSac(1.15),...sniff(1.3),pose('hume',.7,4),frotSac(rnd(1.3,2)),tapeSac(2.2),pose('over',rnd(.7,1.2),4),versSac(.98,.8),tapeSac(3.2),pose('crouch',.5,6),
 lazy(()=>dSac.ot?[]:[versSac(.98,.9),pose('eat',.4,7),prendSac,secoue(3.2),()=>poseSac(),()=>{S.sv-=.9;return true},pose('alert2',.7,8)]),...grignote(2),
 lazy(()=>[versSac(1.0,.9),flurry(dSac,3+Math.random()*3|0,'playbow',.8),versSac(.9,1.1),teteSac(rnd(2.4,3.6)),pose('crouch',.5,6)]),...grignote(2),pose('sit',1.4,4),pose('groom',rnd(3,5),4),sat('jeu',.35),sat('curio',.2)];
const dechSon=()=>snd((c,t)=>{for(let i=0;i<4;i++)noise(c,t+i*.016,.022,2300+Math.random()*2400,1.3,.17,'highpass')});
/* ---------- Escalade des rideaux : griffes plantées, il monte, puis glisse en lacérant le tissu ---------- */
const rideauProche=(R_=1.9)=>{let b=null,bs=R_;for(const c of cloths){if(c.room!=rm())continue;const x=clamp(S.x,c.e[0]+.2,c.e[1]-.2),d=Math.hypot(x-S.x,c.z-S.z);if(d<bs&&Math.abs(ad(Math.atan2(x-S.x,c.z-S.z)-S.yaw))<1.15){bs=d;b=c}}return b};
const grimpeR=(c,X)=>{const s=c.room=='b'?1:-1,yw=s<0?0:Math.PI,YM=Math.min(5.7,c.top[1]-2.1);let f=0,t=0,a,T_=0,pas=0,i0=0,jl=0,dech=S.dech_??Math.random()<.75,jeu=rnd(1.2,2.4),v=0;X??=clamp(S.x,c.e[0]+.3,c.e[1]-.3);
 const fin=()=>{c.pin=null;S.pitF=null;S.grimpe=0},col=()=>clamp(Math.round((S.x-c.e[0])/(c.e[1]-c.e[0])*(c.NX-1)),2,c.NX-4),rang=y=>clamp(Math.round((c.top[1]-y)/c.dy),1,c.NY-1);
 return dt=>{t+=dt;S.want=0;S.v=0;S.vx=S.vz=0;S.k=9;const Z=c.z+s*.5;
  if(f==0){const e=ad(Math.atan2(X-S.x,c.z-S.z)-S.yaw);S.tr=clamp(e*6,-4,4);S.pose=t<.22?'gauge':'load';if(t>.42&&Math.abs(e)<.5||t>1){f=1;t=0;a=[S.x,S.y,S.z,S.yaw];sScratch()}return false}
  S.air=1;S.tr=0;S.turn=0;S.on=null;
  if(f==1){const u=Math.min(1,t/.34),e=u*u*(3-2*u);S.x=lerp(a[0],X,e);S.z=lerp(a[2],Z,e);S.y=lerp(a[1],1.15,1-(1-u)**2);S.yaw=a[3]+ad(yw-a[3])*e;S.pitF=1.42*smoothstep(u,.15,.9);S.pose=u<.7?'leap':'grimpe';if(u>=1){f=2;t=0;sScratch();c.hit(V(X,S.y+.6,c.z),V(0,-5,-s*6),1.2)}return false}
  S.pose='grimpe';S.pitF=1.42;S.yaw=yw;S.z+=(Z-S.z)*Math.min(1,dt*10);S.grimpe=1;const C_=ctl(),up=C_?held('av'):S.y<YM&&f==2,dn=C_?held('ar'):f==4;
  if(C_&&(C.q=='saut'||C.q=='fin')){C.q=null;f=5}
  if(up&&S.y<YM){T_+=dt*6.4;const g=Math.max(0,Math.sin(T_));S.y+=dt*2.7*g;v=0;if(Math.floor(T_/Math.PI)!=pas){pas=Math.floor(T_/Math.PI);sScratch();c.hit(V(S.x,S.y+.9,c.z),V(rnd(-2,2),-7,-s*2),.8);if(Math.random()<.16)c.coupe(col()+(pas%2?1:-1),rang(S.y+.9))}}
  else if(dn){v=Math.min(2.6,v+dt*5);S.y-=v*dt;T_+=dt*2;const i=col(),j=rang(S.y+.95);if(j!=jl){jl=j;for(const q of[-2,0,2])c.coupe(i+q,j);dechSon();if(!i0){i0=i;if(Math.random()<.5)c.detache(i-1,i,j)}}if(S.y<.75)f=6}
  else if(!C_){v=0;if(f==2){f=3;t=0;S.att={x:S.x+rnd(-3,3),y:S.y+1,z:S.z+s*5,t:2};if(Math.random()<.6)meow(pick(['Mraou !','Miaaaou','Mrrp ?']),1.15,.4)}else if(f==3&&t>jeu)f=dech?4:5}
  if(C_&&S.y<.7&&dn)f=6;
  // les griffes tendent le tissu vers lui
  {const i=col(),j=rang(S.y+.95);if(!c.pin||c.pin.j!=j||c.pin.i!=i)c.pin={i,j,v:V()};c.pin.v.set(S.x,S.y+.95+.03*Math.sin(t*9),c.z+s*(.1+.03*Math.sin(t*5)));c.over=0}
  if(f==5){fin();S.y=Math.max(S.y,.9);plan.unshift(jump(S.x+rnd(-.4,.4),0,S.z+s*clamp(1.1+S.y*.18,1.2,2),null,.05,.25));if(!floorOK(S.x,S.z+s*1.5))plan[0]=jump(S.x-1.1,0,S.z+s*.8,null,.05,.25);return true}
  if(f==6){fin();S.air=0;S.y=0;S.sv=-1.2;shock(3);return true}return false}};
const versRideau=()=>lazy(()=>{const l=cloths.filter(q=>q.room==rm()),c=rm()=='b'?l.sort((a,b)=>a.e[0]-b.e[0])[0]:pick(l);if(!c)return[];const s=c.room=='b'?1:-1,x=c.e[0]+.42;return[go(c.e[0]-.75,c.z+s*.95,1.3),lazy(()=>[face2(Math.atan2(x-S.x,c.z-S.z))]),pose('stalk',rnd(.7,1.3),6),grimpeR(c,x)]});
/* ---------- Course contre un mur : quatre pattes à plat, il se tasse, repousse et repart ---------- */
const murDevant=(yw,R_=2.6)=>{const fx=Math.sin(yw),fz=Math.cos(yw);for(let d=.4;d<R_;d+=.06){const x=S.x+fx*d,z=S.z+fz*d;for(const b of solids)if(b.nav&&b.y0<.5&&b.y1>5&&!b.fin&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1){const e=[x-b.x0,b.x1-x,z-b.z0,b.z1-z],i=e.indexOf(Math.min(...e));return{d,x,z,n:[i==0?-1:i==1?1:0,i==2?-1:i==3?1:0]}}}return null};
const rebond=()=>{let m,t=0,f=0,a,y1,o,L,v0,T2;return dt=>{if(!m){m=murDevant(S.yaw,4.6);if(!m)return true;const dx=Math.sin(S.yaw),dz=Math.cos(S.yaw),k=dx*m.n[0]+dz*m.n[1];o=[dx-2*k*m.n[0],dz-2*k*m.n[1]];const X=m.x+m.n[0]*.62,Z=m.z+m.n[1]*.62;a=[S.x,S.z,X,Z,S.yaw];y1=rnd(1,1.5);for(L=2.3;L>.6;L-=.2)if(floorOK(X+o[0]*L,Z+o[1]*L))break}t+=dt;S.want=0;S.v=0;S.vx=S.vz=0;S.air=1;S.tr=0;S.turn=0;
  if(f==0){const T=.2+Math.min(.34,m.d*.085),u=Math.min(1,t/T);S.x=lerp(a[0],a[2],u);S.z=lerp(a[1],a[3],u);S.y=y1*(1-(1-u)**2);S.pitF=.95*u;S.pose=u<.45?'leap':'mur';S.k=16;if(u>=1){f=1;t=0;S.sv=-2.2;snd((c,q)=>BRU.joue(c,out,q,'atterrit',.7)||noise(c,q,.12,150,1.2,.5));sScratch();puff(6,V(m.x+m.n[0]*.04,S.y+.5,m.z+m.n[1]*.04),'#e9e4da',.014,1.4,.7,2);for(const c of cloths)if(c.room==rm()&&Math.hypot(clamp(m.x,...c.e)-m.x,c.z-m.z)<2)c.hit(V(m.x,2,c.z),V(rnd(-4,4),0,m.n[1]*4),2);E.a=Math.min(1,E.a+.12)}return false}
  if(f==1){S.pose='mur';S.k=18;S.pitF=1.02;if(t>.085){f=2;t=0;v0=Math.sqrt(2*GJ*.3);T2=v0/GJ+Math.sqrt(2*(y1+.3)/GJ);a=[S.x,S.z,S.x+o[0]*L,S.z+o[1]*L,S.yaw]}return false}
  const u=Math.min(1,t/T2);S.x=lerp(a[0],a[2],u);S.z=lerp(a[1],a[3],u);S.y=Math.max(0,y1+v0*t-GJ*t*t/2);S.yaw=a[4]+ad(Math.atan2(o[0],o[1])-a[4])*smoothstep(u,0,.62);S.pitF=lerp(1,-.35,smoothstep(u,0,.6));S.pose=u<.4?'fly1':'land';S.k=14;if(u>=1){S.air=0;S.y=0;recoit(9);S.pitF=null;S.v=3;S.vx=o[0]*3;S.vz=o[1]*3;S.sv=-1.5;shock(5);S.pose='absorb';return true}return false}};
const parkour=n=>[...toFloor(),...snap(n,()=>[lazy(()=>{let b=null;for(let k=0;k<60&&!b;k++){const q=rndFloor(rm()),h=Math.random()*4|0,yw=h*Math.PI/2,sx=S.x,sz=S.z;S.x=q[0];S.z=q[1];const m=murDevant(yw,7);S.x=sx;S.z=sz;if(m&&m.d>3){const e=[m.x-Math.sin(yw)*1.75,m.z-Math.cos(yw)*1.75];if(see(q,e)&&floorOK(...e))b=[q,e,yw]}}if(!b)return[];return[go(b[0][0],b[0][1],2.4,'run'),face2(b[2]),pose('crouch',.35,9),walkTo([b[1]],4.6,'run'),rebond(),lazy(()=>[go(...rndFloor(rm()),3.6,'run')])]})])];
/* ---------- Plouf : en équilibre sur la cuvette, une patte dérape ---------- */
const eauWC=(n,h=1)=>{puff(n,V(-21.9+rnd(-.3,.3),1.1,1.85+rnd(-.3,.3)),'#d5e8f0',.022,2.6*h,1.1,7);snd((c,t)=>{noise(c,t,.32,900,.7,.35*h);noise(c,t+.05,.4,2600,.8,.22*h)})};
const chute=()=>{let t=0,f=0;return dt=>{t+=dt;S.want=0;S.v=0;S.vx=S.vz=0;S.tr=0;S.air=1;S.on=null;
  if(f==0){const u=Math.min(1,t/.34);S.y=lerp(1.79,1.0,u*u);S.z+=(1.62-S.z)*Math.min(1,dt*7);S.x+=(-21.9-S.x)*Math.min(1,dt*7);S.pitF=-.55*u;S.pose='plouf';S.k=13;if(u>=1){f=1;t=0;eauWC(30,1.2);S.wet=1;S.startle=1.4;say('PLOUF !',1.4);meow('MRAAOU !',1.4,.5);S.sv=-2}return false}
  S.pose='plouf';S.k=10;S.pitF=.25+.2*Math.sin(t*13);S.y=1.0+.09*Math.sin(t*17);S.yaw+=dt*5*Math.sin(t*9);if((S.sp=(S.sp||0)-dt)<0){S.sp=.13;eauWC(5,.45)}if(t>1.15){S.pitF=null;S.yaw=Math.PI;plan.unshift(jump(-21.9+rnd(-.3,.3),0,-.45,null,.1,1.45));eauWC(14,.8);return true}return false}};
const suiteWC=()=>[dash(2,4.2),...shake_(),pose('alert2',.8,6),...shake_(),()=>{meow('Mrrrr…',.75,.5);return true},pose('sit',1,4),...laver(4)];
const wcPlan=()=>[...toPerch('wc'),guette(.4,.9),()=>{S.hors=1;return true},go(-21.9,1.42,.45),face2(0),pose('wcp',1.2,5),()=>{S.snf=1.6;return true},pose('wcp',1.8,4),lazy(()=>Math.random()<.8?[chute(),...suiteWC(),sat('soif',.3)]:[pose('wcp',2.5,4),...toFloor(),sat('soif',.5)])];
function releaseAll(){S.hors=0;S.hy=null;posePl();if(S.pitF!=null){S.pitF=null;S.grimpe=0;for(const c of cloths)c.pin=null;if(S.air&&!S.on)S.chu=1}lacheR();S.paw=null;S.skid=0;uncover();if(S.hold)drop()();S.hug=0;S.grip=0;S.kick=0;S.mach=0;S.pomp=0;POM.st.croc=null}
/* ---------- Couverture : vraie étoffe libre, qu'on froisse, qu'on mord et qu'on traîne ---------- */
const PLD=creeCouverture({DOUX,SY,THREE,V,clamp,lerp,scene,solids,std,wb,get cam(){return cam}});
/* ---------- L'humain : il vit là, il a ses propres envies, et Boba le sait ---------- */
scene.add(HUM0.G,HUM1.G);
const mkHu=o=>({x:1.55,z:1.72,yaw:-Math.PI/2,v:0,et:'couche',plan:[],po:null,k:4,t:0,ph:0,last:{},doing:'',tour:0,cil:0,dort:0,dem:0,ins:0,lien:.6,bub:0,ab:0,car:0,cible:null,tv:0,...o});
const mkBul=c=>{const hbub=document.createElement('div');hbub.className='hbub';hbub.style.cssText='position:fixed;left:0;top:0;opacity:0;transition:opacity .25s;pointer-events:none;font:600 15px/1.25 system-ui,sans-serif;color:#fff;background:'+c+';padding:5px 11px;border-radius:14px;width:max-content;max-width:min(300px,76vw);text-wrap:balance;z-index:5';document.body.append(hbub);return hbub};
// une longue réplique reste le temps d'être lue, et sa bulle passe à la ligne au lieu de sortir de l'écran
/* la réplique s'entend aussi : voix de synthèse réglée sur un modèle (tele-son.js), plus faible de loin, étouffée d'une autre pièce */
const hvoix_=s=>{try{const pr=rm(Hu.x,Hu.z),meme=room==pr,vu=meme||(VIS[room||'s']||'').includes(pr),dehors=Hu.et=='dehors',e=Math.hypot(Hu.x-cam.position.x,Hu.z-cam.position.z),v=clamp(1.15-e/26,.12,1)*(dehors?.25:meme?1:vu?.6:.3)*.6,qui=qI?'elle':'lui';snd((a,q)=>TS.parle(a,out,q,s,qui,v,dehors||!vu))}catch{}};
const hdit=(s,d=1.8)=>{const b=hbub,r=document.createRange();b.style.width='max-content';b.textContent=s;r.selectNodeContents(b);b.l=Math.ceil(r.getBoundingClientRect().width)+23;b.style.width=b.l+'px';b.h=b.offsetHeight;Hu.bub=Math.max(d,.9+s.length*.05);Hu.vo=0;hvoix_(s)};
// l'humain éveillé le plus proche la voit faire et réagit, même hors champ (vo : sa voix vient alors du bord de l'image) : reagit(['…'],durée,chance,distance)
const reagit=(L,d=2.2,p=1,loin=11)=>{if(Math.random()>p)return true;const r=rm()||'s',q=PERS.map((o,i)=>[Math.hypot(o.Hu.x-S.x,o.Hu.z-S.z),i,o.Hu]).filter(([e,,h])=>e<loin&&h.et!='dehors'&&!h.dort&&!(h.bub>0)&&VIS2[r]?.includes(rm(h.x,h.z))).sort((a,b)=>a[0]-b[0])[0];if(q)avec(q[1],()=>{hdit(pick(L),d);Hu.vo=1});return true};
// la litière vient d'être faite : c'est le moment qu'elle choisit
const litPropre=()=>{if(mem.t-(mem.litP??-999)<240){mem.litP=-999;reagit(['Je viens de la nettoyer. Je viens. De. La. Nettoyer.','Elle était propre depuis une minute…','Ah. Tu attendais que je finisse.'],3,1,26)}return true};
const mkSol=()=>{const n=W.bodies.length,a=solid(90,90.9,0,6.8,90,90.9),b=solid(90,95,SY,SY+.7,90,91,false),A=W.bodies[n],B_=W.bodies[n+1];a.hum=b.hum=1;a.fin=1;const mv=(s,b,x0,x1,z0,z1)=>{s.x0=x0;s.x1=x1;s.z0=z0;s.z1=z1;b.position.set((x0+x1)/2,b.position.y,(z0+z1)/2);b.aabbNeedsUpdate=true;b.updateAABB&&b.updateAABB()};return{deb:(x,z)=>mv(a,A,x-.45,x+.45,z-.45,z+.45),lit:(x,z)=>mv(b,B_,x-3.3,x+1.7,z-.62,z+.62)}};
let Hu,hc,hs,hbub,hTag,qI=0,par=0;const VIS2={s:['s','k','b','h','p','c'],b:['b','s','r','c'],k:['k','s','h','d','p','c'],h:['h','k','d','s','p'],d:['d','h','k'],p:['p','h','k','s']};
const PERS=[[HUM0,'rgba(20,22,28,.72)',{i:0}],[HUM1,'rgba(74,38,58,.76)',{i:1,x:-14.4,z:5.4,yaw:Math.PI,et:'debout',lien:.75}]].map(([H_,c,o])=>({HUM:H_,hc:H_.cur,Hu:mkHu(o),hs:mkSol(),hbub:mkBul(c),hTag:[H_.G,VIS2.s]}));
const qui=i=>{qI=i;const p=PERS[i];HUM=p.HUM;Hu=p.Hu;hc=p.hc;hs=p.hs;hbub=p.hbub;hTag=p.hTag};qui(0);const aut=()=>PERS[1-qI].Hu,avec=(i,f)=>{const o=qI;qui(i);const v=f();qui(o);return v},tous=f=>PERS.map((p,i)=>avec(i,()=>f(p.Hu,i)));
const hsolOff=()=>{hs.deb(90,90);hs.lit(90,90)};
// déplacements : sa propre carte, avec la place de ses épaules
const HG=(()=>{const f=new Uint8Array(GR.w*GR.h);const S_=solids.filter(b=>!b.hum&&b.y0<6.4&&b.y1>.35);for(let j=0;j<GR.h;j++)for(let i=0;i<GR.w;i++){const x=wx(i),z=wz(j);if(!free[j*GR.w+i])continue;let ok=1;for(const b of S_)if(x>b.x0-.56&&x<b.x1+.56&&z>b.z0-.56&&z<b.z1+.56){ok=0;break}if(ok)f[j*GR.w+i]=1}
 for(const[x,z]of[[-23.7,.5],[-23.5,.7],[-23.7,.7],[-23.5,.5]])f[cellRaw(x,z)]=1;return f})();
// salle de bain : 38 cm entre le chauffe-eau et la porte ouverte. On y passe au milieu, lentement, le buste de biais
const PBI={x:-23.585,z:.575,nx:.68,nz:-.733},biais=()=>1-smoothstep(Math.hypot(Hu.x-PBI.x,Hu.z-PBI.z),.75,1.5);
const parMilieu=o=>{const c=q=>(q[0]-PBI.x)*PBI.nx+(q[1]-PBI.z)*PBI.nz;for(let i=1;i<o.length;i++){const a=o[i-1],b=o[i],u=c(a),v=c(b);if(u*v>=0)continue;const t=u/(u-v);if(Math.hypot(lerp(a[0],b[0],t)-PBI.x,lerp(a[1],b[1],t)-PBI.z)>.9)continue;const s=Math.sign(v)*.5,P=[];if(Math.abs(u)>.6)P.push([PBI.x-s*PBI.nx,PBI.z-s*PBI.nz]);if(Math.abs(v)>.6)P.push([PBI.x+s*PBI.nx,PBI.z+s*PBI.nz]);o.splice(i,0,...P);break}return o};
const hcell=(x,z)=>{const c=cellRaw(x,z);if(HG[c])return c;let b=-1,bs=1e9;const i0=c%GR.w,j0=c/GR.w|0;for(let r=1;r<16&&b<0;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(i<0||j<0||i>=GR.w||j>=GR.h||!HG[j*GR.w+i])continue;const d=(i-i0)**2+(j-j0)**2;if(d<bs){bs=d;b=j*GR.w+i}}return b};
const hvue=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.12);for(let i=0;i<=n;i++)if(!HG[cellRaw(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n))])return false;return true};
const hpath=(x,z)=>{const P=PCH;if(P.o<1.2&&Hu.z<P.z-.3&&z>P.z){const a=hpath_(-4.3,-10.1);if(a){const X=Hu.x,Z=Hu.z,q=a.at(-1);Hu.x=q[0];Hu.z=q[1];const b=hpath_(x,z);Hu.x=X;Hu.z=Z;if(b)return[...a,...b.slice(1)]}}return hpath_(x,z)},hpath_=(x,z)=>OBJ.autour(()=>hpathL(x,z),HG,.38,1)||hpathL(x,z),hpathL=(x,z)=>{const s=hcell(Hu.x,Hu.z),e=hcell(x,z);if(s<0||e<0)return null;const pr=new Int32Array(GR.w*GR.h).fill(-1),Q=[s];pr[s]=s;for(let h=0;h<Q.length;h++){const c=Q[h];if(c==e)break;const i=c%GR.w,j=c/GR.w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b,k=v*GR.w+u;if(u<0||v<0||u>=GR.w||v>=GR.h||!HG[k]||pr[k]>=0)continue;if(a&&b&&(!HG[j*GR.w+u]||!HG[v*GR.w+i]))continue;pr[k]=c;Q.push(k)}}if(pr[e]<0)return null;const w=[];for(let c=e;c!=s;c=pr[c])w.push([wx(c%GR.w),wz(c/GR.w|0)]);w.push([Hu.x,Hu.z]);w.reverse();const o=[w[0]];let i=0;while(i<w.length-1){let j=w.length-1;while(j>i+1&&!hvue(w[i],w[j]))j--;o.push(w[j]);i=j}return parMilieu(o)};
// poses
const HP={debout:{p:[0,3.68,0],hL:[.9,3.4,.28],hR:[-.9,3.4,.28],cu:.15},
 assis:{p:[0,SY+.46,-2.22],r:[-9,0,0],s:[6,0,0],c:[7,0,0],n:[3,0,0],h:[2,0,0],hL:[.62,SY+1.02,-.95],hR:[-.62,SY+1.02,-.95],dL:[-.1,-.12,1],dR:[.1,-.12,1],pL:[0,-1,0],pR:[0,-1,0],eL:[.7,-.35,-.5],eR:[-.7,-.35,-.5],fL:[.52,.33,-.3],fR:[-.46,.33,-.12],kL:[.25,1,.5],kR:[-.25,1,.5],aL:[0,12,0],aR:[0,-10,0],cu:.12},
 couche:{p:[0,SY+.39,0],r:[-84,0,0],s:[7,0,0],c:[13,0,0],n:[15,0,0],h:[10,14,0],hL:[.5,SY+1.02,-1.25],hR:[-.72,SY+.42,-.25],dL:[-.75,.1,.6],dR:[.2,-.1,1],pL:[0,-1,0],pR:[0,-1,.1],eL:[.9,.35,.3],eR:[-1,.1,.2],fL:[.34,SY+.24,3.13],fR:[-.34,SY+.25,3.02],kL:[.35,1,0],kR:[-.25,1,0],aL:[-72,14,0],aR:[-66,-16,0],cu:.2},
 // un genou à terre, assise sur le talon, une main en appui sur l'autre cuisse, l'autre qui va jusqu'au sol
 accroupi:{p:[-.05,1.3,-.68],r:[27,-6,0],s:[14,-3,2],c:[14,-4,2],n:[-10,0,0],h:[-6,0,0],hL:[.72,1.98,.62],hR:[-.34,.78,1.32],dL:[-.35,-.55,.75],dR:[.12,-.5,.85],pL:[-.1,-1,-.5],pR:[.15,-1,-.5],eL:[.75,.35,-.55],eR:[-.7,.1,-.6],fL:[.6,.33,.5],fR:[-.38,.56,-1.0],kL:[.62,.45,1],kR:[-.22,-.5,1],aL:[0,22,0],aR:[52,-6,0],cu:.2}};
HP.coucheG={...HP.couche,fR:[-.4,SY+.3,1.75],kR:[-.12,1,0],aR:[-32,-10,0]};
const HB=n=>HUM.os[HUM.ID[n]],hw=(n,x=0,y=0,z=0)=>HUM.G.localToWorld(HB(n).position.clone().add(V(x,y,z).applyQuaternion(HB(n).quaternion))),
 // la main telle que le squelette l'a posée, et non telle qu'on la voulait (le poignet a ses limites) : creux de la paume c, sens des doigts d, normale de la paume n (vers ce qu'elle tient), dans le repère du groupe (g=1) ou du monde
 prise=(k='R',g)=>{const h=HB('ha'+k),m=HUM.MA[k],q=h.quaternion.clone(),o=h.position.clone(),c=h.position.clone().lerp(HB('fi'+k).position,.62);if(!g){q.premultiply(HUM.G.quaternion);HUM.G.localToWorld(c);HUM.G.localToWorld(o)}const d=m.d.clone().applyQuaternion(q).normalize(),n=m.n.clone().applyQuaternion(q);n.addScaledVector(d,-n.dot(d)).normalize();const l=k=='R'?d.clone().cross(n):n.clone().cross(d);return{c,d,n,l,x:d.clone().cross(n),q,o,at:(u,v,w)=>o.clone().addScaledVector(d,u).addScaledVector(l,v).addScaledVector(n,w),b:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(l,d,n))}},
 // une prise : où est l'objet dans la main (c : le long des doigts, vers le pouce, hors de la paume), comment il y est tourné (r), et la fermeture de chaque doigt (dg) ; trouvées au banc par outils/test/prises.js, qui ferme chaque doigt jusqu'au contact
 PRISES={tel:{c:[.35,-.05,.22],r:[1.5708,0,.2],dg:[.78,.63,0,.03,.22]}},qAx=(x,y,z,a)=>new THREE.Quaternion().setFromAxisAngle(V(x,y,z),a),qRel=K=>qAx(0,0,1,K.r[0]-1.5708).multiply(qAx(1,0,0,K.r[1])).multiply(qAx(0,1,0,K.r[2])),
 avB=k=>HB('ha'+k).position.clone().sub(HB('fa'+k).position).normalize();
const hloc=v=>HUM.G.worldToLocal(v.clone()),hdir=v=>v.clone().applyAxisAngle(V(0,1,0),-Hu.yaw);
const hlazy=f=>()=>{Hu.plan.splice(1,0,...f());return true};
const hpose=(n,d,k=3.2)=>{let t=0;return dt=>{if(!t){const a=Hu.clp||'D',b=clP(n),z=Hu.tz,c=a!=b?a+b:z&&z.t<.2&&z.k[1]==b?z.k:'';if(c&&TRZ0[c])d+=TRZ[c]-TRZ0[c]}Hu.pn=n;Hu.k=k;Hu.v=0;return(t+=dt)>d}};
const htourne=y=>()=>{Hu.v=0;const e=ad(y-Hu.yaw);Hu.want=y;return Math.abs(e)<.06};
const hfin=f=>()=>{f();return true};
// le chat est-il dans le passage ?
const chatDevant=()=>{if(S.on||S.y>.4)return 0;const dx=S.x-Hu.x,dz=S.z-Hu.z,d=Math.hypot(dx,dz);return d<1.35&&(dx*Math.sin(Hu.yaw)+dz*Math.cos(Hu.yaw))/(d||1)>.55?d:0};
const hva=(x,z,sp=2.9,yf=null)=>{let w=null,i=1,at=0,la=null;return dt=>{if(!w){w=hpath(x,z);if(!w)return true}Hu.pn='debout';Hu.k=5;if(i>=w.length){Hu.v+=(0-Hu.v)*Math.min(1,dt*7);if(la!=null){Hu.dir=la;Hu.want=yf}if(Hu.v<.12){Hu.v=0;return true}}const g=w[Math.min(i,w.length-1)],dx=g[0]-Hu.x,dz=g[1]-Hu.z,d=Math.hypot(dx,dz),last=i>=w.length-1;if(d<(last?.12:.42)){i++;return false}let a=Math.atan2(dx,dz),fr_=1;
 // quelqu'un devant, debout : on s'écarte chacun de son côté et on ralentit, au lieu de se traverser
 {const o=aut();if(o&&o!==Hu&&o.et=='debout'&&Math.abs((o.y||0)-(Hu.y||0))<1){const ox=o.x-Hu.x,oz=o.z-Hu.z,od=Math.hypot(ox,oz)||1;if(od<4.2){const f=(ox*Math.sin(a)+oz*Math.cos(a))/od,l=(ox*Math.cos(a)-oz*Math.sin(a))/od;if(f>.15){const k=clamp((4.2-od)/1.9,0,1);a+=(l>0?-1:1)*k*.95*f;if(od<2.5&&f>.5)fr_=.45}}}}
 const e=ad(a-Hu.yaw);Hu.want=a;let v=fr_*sp*clamp(1.25-Math.abs(e)*1.1,.12,1)*(last?clamp(d/.9,.28,1):1)*(1-.5*biais());
 /* derniers pas : le corps se tourne déjà vers ce qu'il vient faire, les pieds finissent le trajet de biais ou à reculons (plus court si le demi-tour est grand) */
 if(yf!=null&&last){const df=ad(yf-a),R=lerp(1.9,1.1,Math.abs(df)/Math.PI);if(d<R){const k=1-d/R;la=a;Hu.dir=a;Hu.want=a+df*k*k*(3-2*k);v=fr_*sp*clamp(d/.9,.28,1)*lerp(1,.55,Math.abs(e)/Math.PI)*(1-.5*biais())}}if(chatDevant()&&at<2.4){v=0;at+=dt;if(at-dt<=0&&Math.random()<.5)hdit(pick(['Pardon Boba','Attention…','Hop','Tu gênes, toi']),1.3)}Hu.v+=(v-Hu.v)*Math.min(1,dt*5);return false}};
const distHC=()=>Math.hypot(S.x-Hu.x,S.z-Hu.z);
const surLui=()=>S.on=='chair'&&Hu.et=='fauteuil'||S.on=='chaise'&&Hu.et=='bureau'||S.on=='bed'&&Hu.et=='lit'&&Math.abs(S.z-Hu.z)<.75||S.on=='sofa'&&(Hu.et=='couche'?S.x>-1.5:Hu.et=='assis'&&Math.abs(S.x-Hu.x)<1.1);
// il se lève : si elle est sur lui, il attend qu'elle daigne partir
const hleve=()=>Hu.et=='debout'||Hu.et=='dehors'?[]:[hlazy(()=>{if(!surLui())return[];hdit(pick(['Allez, Boba…','Je dois me lever…','Désolé ma belle','J’ai des fourmis dans les jambes, Boba']),2);Hu.lien-=.01;if(!ctl()&&!S.air){const m=S.pose;start('humDescend')}let t=0;return[dt=>{t+=dt;return!surLui()&&!S.air||t>14}]}),hfin(()=>{Hu.dort=0;HUM.tel.visible=false;Hu.phone=0}),hfin(()=>{Hu.livre=0;Hu.tape=0}),hlazy(()=>Hu.et=='couche'?[hfin(()=>{Hu.et=Hu.pn='assis';Hu.gx=1.6;Hu.gz=.3;Hu.want=Math.PI;Hu.gl=1}),hpose('assis',1.9,2.6)]:Hu.et=='lit'?[hfin(()=>{const s=Hu.z>-16.5?1:-1;Hu.et=Hu.pn='bord';Hu.gx=1.0;Hu.gz=-16.5+s*4.75;Hu.want=s>0?0:Math.PI;Hu.gl=1}),hpose('bord',1.9,2.6)]:Hu.et=='bureau'||Hu.et=='fauteuil'?[hfin(()=>{Hu.gx=Hu.sx0;Hu.gz=Hu.sz0;Hu.gl=1;Hu.pn='debout'}),hpose('debout',1.45,3)]:[]),hlazy(()=>{const c=Hu.pn=='debout';Hu.gl=0;Hu.et=Hu.pn='debout';return[hpose('debout',c?.35:1.4,3.4)]})];
const hasseoir=(x=pick([2.9,-.1]))=>[...hleve(),hlazy(()=>{const o=aut();if(o.et=='couche')return[hpose('debout',1)];if(o.et=='assis'||o.vise!=null)x=(o.vise??o.x)>1.4?-.1:2.9;Hu.vise=x;return[]}),hlazy(()=>{if(aut().et=='couche')return[];if(S.on=='sofa'&&Math.abs(S.x-x)<1.35&&aut().et!='assis')Hu.vise=x=S.x>1.4?-.2:3;return[hva(x,-.15,2.9,Math.PI),htourne(Math.PI),hfin(()=>{Hu.gx=x;Hu.gz=.3;Hu.gl=1}),hpose('debout',.6),hfin(()=>{Hu.et=Hu.pn='assis'}),hpose('assis',1.6,2.7),hfin(()=>{Hu.gl=0;Hu.x=x;Hu.z=.3;Hu.vise=null})]})];
const hallonge=()=>Hu.et=='couche'?[]:[...hasseoir(1.6),hlazy(()=>S.on=='sofa'||aut().et=='assis'||Hu.et!='assis'?[hfin(()=>{if(S.on=='sofa'&&!(Hu.bub>0)&&Math.random()<.5)hdit(pick(['Le canapé est à toi, c’est ça ?','Tu me laisses un petit coin ?','Non, ne bouge pas. Je me tasse.']),2.4)}),hpose(Hu.et=='assis'?'assis':'debout',8)]:[hfin(()=>{Hu.et=Hu.pn='couche';Hu.gx=1.55;Hu.gz=1.72;Hu.want=-Math.PI/2;Hu.gl=1}),hpose('couche',2.2,2.1),hfin(()=>{Hu.gl=0;Hu.x=1.55;Hu.z=1.72;Hu.yaw=-Math.PI/2})])];
const caresse=(T,cd)=>{let t=0;return dt=>{t+=dt;Hu.car=.3;Hu.cc=cd;if((Hu.cr=(Hu.cr||0)-dt)<0){Hu.cr=rnd(3,6);sPurr();N.calin=Math.max(0,N.calin-.12);E.v=Math.min(1,E.v+.05);Hu.lien=Math.min(1,Hu.lien+.006)}return t>T||distHC()>3.4&&Hu.et=='debout'}};
const tph=T=>[hfin(()=>{Hu.phone=1}),(()=>{let t=0;return dt=>(t+=dt)>T})(),hfin(()=>{Hu.phone=0})];
const gam=()=>{const b=bowl1.b.position,a=[[0,2.05],[2.0,0],[0,-2.0],[-2,0],[1.5,1.5],[-1.5,1.5]].map(q=>[b.x+q[0],b.z+q[1]]).filter(q=>HG[cellRaw(...q)]);return a[0]||[b.x,b.z+2]};
const nuit=()=>{const h=hour();return h>=23.4||h<7};
const HA={
 couche:[()=>aut().et=='couche'||aut().et=='assis'||aut().vise!=null||nuit()?0:Hu.et=='couche'?.5:.42,60,()=>[...hallonge(),hlazy(()=>nuit()?[hpose('couche',6),hfin(()=>{Hu.dort=1}),hpose('coucheG',rnd(90,170))]:Array.from({length:3+Math.random()*3|0},()=>Math.random()<.55?[...tph(rnd(9,18)),hpose(pick(['couche','coucheG']),rnd(3,8))]:[hpose(pick(['couche','coucheG']),rnd(9,20))]).flat()),hfin(()=>{Hu.dort=0})]],
 assis:[()=>aut().et=='couche'?0:.55+(opt.tv!='off'?.15:0)+(aut().et=='assis'?.3:0)-(nuit()?.5:0),60,()=>[...hasseoir(),...(Math.random()<.4?tph(rnd(8,16)):[]),hpose('assis',rnd(25,55))]],
 gamelle:[()=>aut().doing=='gamelle'?0:food<.12?1.6+Hu.dem*2.2+N.faim*.7:Hu.dem*(food<.6?1.8:.35),25,()=>[...hleve(),hlazy(()=>{const g=gam(),b=bowl1.b.position;return[hfin(()=>hdit(pick(['Tu as faim, Boba ?','J’arrive, j’arrive','Oui oui, les croquettes…','Un instant, Majesté']),2)),hva(...g),hlazy(()=>[htourne(Math.atan2(b.x-Hu.x,b.z-Hu.z))]),hpose('accroupi',1),hfin(()=>{Hu.verse=2.4}),hpose('accroupi',2.5),hfin(()=>{food=1;mem.vide=0;Hu.dem=0;const d=mem.t-(mem.dmd??-999);if(d<140){mem.pref.reclamer=Math.min(1.6,(mem.pref.reclamer||0)+.18);mem.dresse=(mem.dresse||0)+1}Hu.ins=0;evt('gamelle',.85)}),hpose('debout',1)]})]],
 litiere:[()=>aut().doing!='litiere'&&lit.n.length>3?1.3:0,120,()=>[...hleve(),hva(-23.55,-1.1),hlazy(()=>[htourne(Math.atan2(LB.x+.4-Hu.x,LB.z-Hu.z))]),hfin(()=>hdit(pick(['Ouh là…','Impressionnant, Boba','On respire par la bouche…']),1.6)),hpose('accroupi',3),hfin(()=>{cleanLitter();mem.litP=mem.t}),hpose('debout',1),
  // à peine propre, souvent, elle arrive : il libère la porte et la regarde faire depuis l'entrée
  hlazy(()=>Math.random()<.4||dodo(qI)?[]:[hva(-21.7,6,2.9,-2.35),htourne(-2.35),hlazy(()=>{evt('pipi');if(doing!='pipi')return[];let t=0;return[dt=>{t+=dt;Hu.pn='debout';Hu.v=0;return t>34||doing!='pipi'||mem.litP<0},hpose('debout',3.6)]})])]],
 cafe:[()=>['cafe','vaisselle','repas'].includes(aut().doing)?0:.42+(hour()>7&&hour()<11?.5:0),170,()=>[...hleve(),hva(-14.4,5.4,2.9,Math.PI),htourne(Math.PI),hfin(()=>{Hu.bras=1}),hpose('debout',rnd(7,12)),hfin(()=>{Hu.bras=0}),hpose('debout',1)]],
 fenetre:[()=>aut().doing=='fenetre'?0:.28,200,()=>[...hleve(),hva(-.3,7,2.9,0),htourne(0),hpose('debout',rnd(8,16))]],
 lavabo:[()=>aut().doing=='lavabo'?0:.25+(hour()>7&&hour()<9.5||hour()>22.3?.45:0),260,()=>[...hleve(),hva(VX,-.75,2.9,Math.PI),htourne(Math.PI),hlazy(()=>S.on=='vanity'?[hfin(()=>hdit(pick(['Boba, je peux me laver les mains ?','Bon. Je reviendrai.']),2.6)),hpose('debout',3)]:[hfin(()=>{Hu.bras=1}),hpose('debout',5),hfin(()=>{Hu.bras=0})])]],
 plaid:[()=>aut().doing!='plaid'&&PLD.c.y<1.2&&!PLD.pin&&!surPlaid()&&mem.t-(mem.plT||0)>150?1.1:0,120,()=>[...hleve(),hva(PLD.c.x,PLD.c.z+.9),hlazy(()=>{if(surPlaid())return[hfin(()=>hdit(pick(['D’accord, c’est la tienne.','Garde-la, va.','Moi j’ai froid, mais bon. Garde-la.']),2.2)),hpose('debout',1.5)];return[htourne(Math.atan2(PLD.c.x-Hu.x,PLD.c.z-Hu.z)),hfin(()=>hdit(pick(['Encore toi, avec cette couverture…','Qui a mis ça là ?','Pas besoin d’un détective, c’est clair']),2.2)),hpose('accroupi',1.1),hfin(()=>{const b=PLD.bord(hw('haR'));PLD.prend(b,hw('haR'));PLD.qui='h';PLD.hm=Hu}),hpose('debout',.9),hva(-.6,-.15,2.3,Math.PI-.2),htourne(Math.PI-.2),hfin(()=>{Hu.jete=1.2}),hpose('debout',1.3),hfin(()=>{if(PLD.qui=='h'&&PLD.hm===Hu){PLD.lache();evt('regarde',.5)}}),hpose('debout',.6)]})]],
 calin:[()=>!aut().porte&&aut().doing!='calin'&&aut().doing!='porter'&&!S.on&&distHC()<7&&S.v<.1&&['sit','loaf','stand','alert2'].includes(S.pose)&&!ctl()?.55+N.calin*.8:0,70,()=>[...hleve(),hlazy(()=>{const a=Math.atan2(Hu.x-S.x,Hu.z-S.z);return[hva(S.x+Math.sin(a)*1.75,S.z+Math.cos(a)*1.75,2.3),hlazy(()=>distHC()>2.6?[]:[htourne(Math.atan2(S.x-Hu.x,S.z-Hu.z)),hfin(()=>{hdit(pick(['Coucou toi','Boba…','Viens là','C’est qui, la plus belle ?']),1.6);if(!ctl()&&!S.air&&distHC()<2.6)start('humCaresse')}),hpose('accroupi',.9),caresse(rnd(6,11)),hpose('debout',1)])]})]],
 jouer:[()=>aut().doing!='jouer'&&N.jeu>.35&&!ctl()&&!hidden_(dBall)&&!dBall.gone&&['s','k'].includes(rm())?.3+N.jeu*.75:0,130,()=>[...hleve(),hlazy(()=>{const b=dBall.b.position,a=Math.atan2(Hu.x-b.x,Hu.z-b.z);return[hva(b.x+Math.sin(a)*1.3,b.z+Math.cos(a)*1.3),hlazy(()=>[htourne(Math.atan2(b.x-Hu.x,b.z-Hu.z)),hpose('accroupi',.9),hfin(()=>{if(Math.hypot(b.x-Hu.x,b.z-Hu.z)<2.4&&S.hold!=dBall){Hu.tient=dBall;dBall.b.collisionFilterMask=0}}),hpose('debout',.8),hfin(()=>hdit('Boba ! Attrape !',1.5)),htourne(rnd(-3,3)),hfin(()=>{Hu.lance=.5}),hpose('debout',.35),hfin(()=>{if(Hu.tient){const B_=dBall.b;Hu.tient=null;B_.collisionFilterMask=1;dBall.mt=1;B_.wakeUp();B_.velocity.set(Math.sin(Hu.yaw)*8,3.2,Math.cos(Hu.yaw)*8);evt('balle',.9)}}),hpose('debout',2)])]})]],
 sortir:[()=>doitSortir(qI)&&!mem.rappel?4:0,1,()=>[...hleve(),hva(-24.1,6,2.9,-Math.PI/2),htourne(-Math.PI/2),hfin(()=>hdit(pick(['À tout à l’heure, Boba','Sois sage…','Je reviens']),2.2)),hpose('debout',1.6),hfin(()=>{sPorte();if(room=='h')fadeReq=1;Hu.et='dehors';HUM.G.visible=false;hsolOff();evt('humAttente',.6);Hu.lien-=.01}),(()=>{let t=0,T=rnd(20,40);return dt=>{t+=dt;if(mem.rappel&&t>3)return true;return t>T&&!doitSortir(qI)}})(),hfin(()=>{Hu.arr=1;sCles();S.att={x:-25,y:3,z:6,t:3};evt('humAccueil',.9)}),(()=>{let t=0;return dt=>(t+=dt)>3.2})(),hfin(()=>{sPorte();if(room=='h')fadeReq=1;Hu.arr=0;Hu.et='debout';Hu.x=-24.1;Hu.z=6;Hu.yaw=Math.PI/2;HUM.G.visible=true}),hpose('debout',.8),hlazy(()=>distHC()<3.6?[hfin(()=>hdit(pick(['Salut Boba !','Je t’ai manqué ?',hour()<17?'Coucou ma belle':'Bonsoir ma belle']),2)),...HA.calin[2]()]:[hfin(()=>hdit('Boba ? Je suis là !',2)),hpose('debout',2)])]]};
const sPorte=()=>snd((c,t)=>{noise(c,t,.09,900,1,.3);noise(c,t+.32,.2,130,.8,.6)}),sCles=()=>snd((c,t)=>{for(let i=0;i<9;i++)noise(c,t+i*.11+Math.random()*.05,.05,5200+Math.random()*1500,9,.16)});
const hnext=()=>{let L=[],s=0;for(const k in HA){const[f,cd]=HA[k];let w=f();if(!(w>0))continue;w*=clamp((mem.t-(Hu.last[k]??-1e4))/cd,0,1)*rnd(.8,1.2);w=Math.exp(w*4)-1;L.push([k,w]);s+=w}let r=Math.random()*s;const k=(L.find(q=>(r-=q[1])<=0)||['assis'])[0];hstart(k)};
// ce que Boba a renversé : quelqu'un ramasse, rapporte à sa place et redresse
const presDe=(x,z,r)=>{const a0=Math.atan2(Hu.x-x,Hu.z-z);return[0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1,2.8].map(a=>[x+Math.sin(a0+a)*r,z+Math.cos(a0+a)*r]).find(q=>HG[cellRaw(...q)])||[x,z]},
 vers=f=>hlazy(()=>{const p=f();return[htourne(Math.atan2(p[0]-Hu.x,p[1]-Hu.z))]}),
 redresse=(g,n)=>hlazy(()=>{const d=OBJ.reste(g).sort((a,b)=>Math.hypot(a.b.position.x-Hu.x,a.b.position.z-Hu.z)-Math.hypot(b.b.position.x-Hu.x,b.b.position.z-Hu.z))[0];if(!d||n>7)return[];const i=qI,h=OBJ.groupes[g][0].home,ici=()=>[d.b.position.x,d.b.position.z];
  return[hva(...presDe(...ici(),1.2),2.6),vers(ici),hpose('accroupi',.8),hfin(()=>OBJ.prend(i,g)),hpose('accroupi',.6),hpose('debout',.6),hlazy(()=>OBJ.porte(i)?[hva(...presDe(h[0],h[2],1.3),2.3),vers(()=>[h[0],h[2]]),hpose('accroupi',.7),hfin(()=>OBJ.pose(i)),hpose('accroupi',2.1),hpose('debout',.6)]:[]),redresse(g,n+1)]});
HA.redresse=[()=>lib_('redresse')&&!dodo(qI)&&doing!='folie'&&OBJ.tombes().length?1.5:0,15,()=>[...hleve(),hlazy(()=>{const g=OBJ.tombes()[0];if(!g)return[];return[hfin(()=>hdit(pick({tabouret:['Le tabouret, maintenant…','Qui a couché le tabouret ?'],corbeille:['Et voilà, tout par terre','La corbeille. Encore.'],livres:['Mes livres, Boba…','C’était rangé, pourtant'],carton:['Le carton, évidemment…','Tout le carton par terre. Bravo.','Ah, mes pelotes…'],quilles:['Strike !','Belle partie, Boba']}[g]),2.2)),redresse(g,0),hfin(()=>{if(Math.random()<.5)hdit(pick(['Voilà. Jusqu’à la prochaine.','Et on n’y touche plus','Comme neuf']),1.8)})]})]];
const hstart=k=>{if(POM.st.qui===qI)POM.tient(null);Hu.pomv=0;if(Hu.linge)VIE.depose(Hu);if(Hu.ep)lacheEp();Hu.last[k]=mem.t;Hu.doing=k;Hu.phone=0;Hu.photo=0;Hu.cuit=0;Hu.verse=0;Hu.bras=0;if(Hu.et=='debout')Hu.gl=0;Hu.plan=HA[k][2]()};
const surPlaid=()=>Math.hypot(S.x-PLD.c.x,S.z-PLD.c.z)<1.2&&Math.abs(S.y-PLD.c.y)<1;
// hauteur du canapé là où il est allongé ou assis : elle marche sur lui
const surSofa=x=>S.hy!=null?S.hy:Math.max(...PERS.map(({Hu})=>Hu.et=='couche'&&!Hu.gl?SY+lerp(0,.6,lss(x,-1.9,-1.4))+.42*lss(x,.7,1.5):Hu.et=='assis'&&!Hu.gl?SY+.74*lss(Math.abs(x-Hu.x),1.05,.75):SY));
// au lit : elle marche sur les corps sous la couette
const surLit2=(x,z)=>{let m=0;for(const{Hu}of PERS){const o=Hu.lt||0;if(o<=.01)continue;const hz=Hu.et=='lit'?Hu.z:Hu.lz??Hu.z;for(let i=0;i<3;i++){const A=LITB[i],B=LITB[i+1],h=clamp((x-A[0])/(B[0]-A[0]),0,1),rr=A[2]+(B[2]-A[2])*h,dd=Math.hypot(x-(A[0]+(B[0]-A[0])*h),z-hz),t=1-smoothstep(dd,rr+.45,rr+1.35),ya=(A[1]+(B[1]-A[1])*h)*o-.3*(1-o);m=Math.max(m,Math.max(0,ya+rr+.05)*t)}}return surPld(x,z,BY+.02+m)},surLit=x=>surLit2(x,S.z);perch.bed.h=surLit;perch.bed.h2=surLit2;
// le dessus des gens, là où une patte peut se poser : le haut de leurs capsules (tronc, bras, cuisses, jambes ; pas la tête), jusqu'à la hauteur ym
const hautGens=(x,z,ym)=>{let h=0,i=0,tr=9;for(const c of capsules()){const j=i++%10;if(j==1)continue;if(!j)tr=Math.max(c.a.y,c.b.y)+c.r;else if((j==2||j==3||j==6||j==7)&&Math.max(c.a.y,c.b.y)+c.r>tr+.3)continue;const ux=c.b.x-c.a.x,uz=c.b.z-c.a.z,n=ux*ux+uz*uz,t=n>1e-9?clamp(((x-c.a.x)*ux+(z-c.a.z)*uz)/n,0,1):0,px=c.a.x+ux*t-x,pz=c.a.z+uz*t-z,d2=px*px+pz*pz;if(d2<c.r*c.r){const y=c.a.y+(c.b.y-c.a.y)*t+Math.sqrt(c.r*c.r-d2);if(y<=ym&&y>h)h=y}}return h},
 surPld=(x,z,y0)=>{if(PLD.qui||PLD.pin||Math.abs(x-PLD.c.x)>2.6||Math.abs(z-PLD.c.z)>2.6)return y0;const h=PLD.haut(x,z)-.06;return h>y0&&h<y0+.9?h:y0},
 surSofa2=(x,z,ym)=>S.hy!=null?S.hy:Math.max(surPld(x,z,SY),hautGens(x,z,ym??SY+1.9));
Object.defineProperty(perch.sofa,'y',{get:()=>surSofa2(S.x,S.z)});perch.sofa.h=x=>surSofa2(x,S.z);perch.sofa.h2=surSofa2;const A0=perch.sofa.area.slice();
const solH=(x,z)=>Hu.y||Hu.bas?(PAL.dansCage(x,z)?PAL.solBas(x,z):Hu.bas?-PAL.F:0):0;
const pasH=(A,dt,T,st)=>{const P=Hu.pi||(Hu.pi={}),c=Math.cos(Hu.yaw),s=Math.sin(Hu.yaw),W_=(x,z)=>[Hu.x+c*x+s*z,Hu.z-s*x+c*z],m=Hu.am,marche=Hu.v>.3,bruit=v=>snd((c,q)=>noise(c,q,.07,110,.8,v*clamp(1.3-cam.position.distanceTo(HUM.G.position)/14,0,1)));let lim=9,occ=0;for(const k in P)if(P[k].t)occ=1;
 for(const[k,sg]of[['L',1],['R',-1]]){let f=P[k];if(!f){const q=hc['f'+k],w=W_(q[0],q[2]);f=P[k]={x:w[0],z:w[1],y:q[1]-.33+Hu.y,ya:Hu.yaw+(hc['a'+k][1]||0)*D,sw:0,t:0,pi:hc['a'+k][0]||0}}
  const u=(Hu.ph+(sg>0?0:.5))%1;let pi=0,lv=0;
  if(marche){f.t=0;
   if(u<.6){if(f.sw){f.sw=0;f.y=solH(f.x,f.z);if(m>.4)bruit(.12)}
    // déroulé : talon, plante, puis les orteils poussent et la cheville monte
    pi=lerp(-14,20,lss(u,0,.6))*(u<.12?1-u/.12*.9:u>.36?1:.1);lv=Math.max(0,Math.sin(pi*D))*.5;f.y+=(solH(f.x,f.z)-f.y)*(1-Math.exp(-dt*14));
    // jamais plus loin que la jambe ne porte
    const dx=f.x-Hu.x,dz=f.z-Hu.z,d=Math.hypot(dx,dz),M=st*.62+.36;if(d>M){f.x=Hu.x+dx/d*M;f.z=Hu.z+dz/d*M}}
   else{if(!f.sw){f.sw=1;f.ox=f.x;f.oz=f.z;f.oy=f.y;f.oa=f.ya}const w=(u-.6)/.4,e=w*w*(3-2*w),L_=-.02+Hu.v*(1-w)*.4*T+st*.5,dd=Hu.dd||0,[tx,tz]=W_(sg*.25+Math.sin(dd)*L_,Math.cos(dd)*L_),y1=solH(tx,tz);f.x=lerp(f.ox,tx,e);f.z=lerp(f.oz,tz,e);f.y=lerp(f.oy,y1,y1>f.oy?lss(w,0,.55):lss(w,.4,1));f.ya=f.oa+ad(Hu.yaw+sg*.09-f.oa)*e;pi=lerp(38,-16,w);lv=Math.sin(w*Math.PI)*(.2+.2*m)+(Math.abs(y1-f.oy)>.1?.16*Math.sin(w*Math.PI):0)}}
  else{const[hx,hz]=W_(sg*(.29+.02*Math.sin(Hu.t*.07)),sg*.05*Math.sin((Hu.pose_??=rnd(0,6))+Hu.t*.013)-.02),d=Math.hypot(f.x-hx,f.z-hz),da=Math.abs(ad(Hu.yaw+sg*.14-f.ya));
   if(f.sw&&!f.t){f.t=1e-4;f.ox=f.x;f.oz=f.z;f.oy=f.y;f.oa=f.ya;f.sw=0;occ=1;f.D=d}
   if(!f.t&&!occ&&(d>.17||da>.5)&&!(Hu.tz&&Hu.tz.u<.82)){f.t=1e-4;f.ox=f.x;f.oz=f.z;f.oy=f.y;f.oa=f.ya;f.D=d;occ=1}
   if(f.t){f.t+=dt/(.27+.2*Math.min(1,f.D+da*.3));const w=Math.min(1,f.t),e=w*w*(3-2*w);f.x=lerp(f.ox,hx,e);f.z=lerp(f.oz,hz,e);f.y=lerp(f.oy,solH(hx,hz),e);f.ya=f.oa+ad(Hu.yaw+sg*.14-f.oa)*e;pi=lerp(16,-5,w)*Math.sin(w*Math.PI);lv=Math.sin(w*Math.PI)*(.07+.12*Math.min(1,f.D));if(f.t>=1){f.t=0;if(f.D>.2)bruit(.05)}}}
  f.pi+=(pi-f.pi)*(1-Math.exp(-dt*24));f.lv=(f.lv||0)+(lv-(f.lv||0))*(1-Math.exp(-dt*28));
  const dx=f.x-Hu.x,dz=f.z-Hu.z,lx=dx*c-dz*s,lz=dx*s+dz*c,y=f.y-Hu.y+f.lv;A['f'+k]=[lx,.33+y,lz];A['a'+k]=[f.pi,clamp(ad(f.ya-Hu.yaw)/D,-55,55),0];
  const h=Math.hypot(lx-sg*.36-(hc.p[0]||0),lz);lim=Math.min(lim,.5+y+Math.sqrt(Math.max(1,3.19**2-h*h)))}
 return lim};
/* Changements de posture : le buste plonge en avant, le bassin suit une courbe, les pieds restent plantés, les mains s'appuient sur les cuisses. */
const clP=n=>n=='debout'?'D':n=='accroupi'?'A':/^(assis|bureau|fauteuil|bord)$/.test(n)?'S':'C',mj=(x,a,b)=>{x=clamp((x-a)/(b-a),0,1);return x*x*x*(10+x*(6*x-15))},qY=y=>new THREE.Quaternion().setFromAxisAngle(V(0,1,0),y),E3_=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x*D,y*D,z*D,'YXZ')),TRZ0={DS:1.5,SD:1.35,DA:1.3,AD:1.4,SC:1.95,CS:1.8,AS:1.3,SA:1.3},/* durées relevées sur de vrais corps (notes/animation-humains.md) : on s'assoit et on se relève en un peu moins de deux secondes */TRZ={DS:1.9,SD:1.75,DA:1.8,AD:1.85,SC:2.3,CS:2.1,AS:1.6,SA:1.6};
const transi=A=>{const cl=clP(Hu.pn||'couche');Hu.clp??=cl;
 if(cl!=Hu.clp){const g=Hu.gp||[Hu.x,Hu.y,Hu.z,Hu.yaw],m=a=>V(...a).applyQuaternion(qY(g[3])).add(V(g[0],g[1],g[2])),p=V(...hc.p);Hu.tz={k:Hu.clp+cl,t:0,u:0,T:TRZ[Hu.clp+cl]||1.6,p:m(hc.p),q:qY(g[3]).multiply(E3_(...hc.r)),s:hc.s.slice(),c:hc.c.slice(),L:V(...hc.hL).sub(p),R:V(...hc.hR).sub(p),fL:m(hc.fL),fR:m(hc.fR),de:Hu.pnz};Hu.clp=cl}
 Hu.pnz=Hu.pn;return Hu.tz};
const bouge=(A,z,dt)=>{z.t+=dt;const u=z.u=Math.min(1,z.t/z.T),k=z.k,og=V(Hu.x,Hu.y,Hu.z),ys=Hu.want??Hu.yaw,os_=Hu.gl?V(Hu.gx,Hu.y,Hu.gz):og.clone(),ks=1-Math.exp(-dt*9),y1=z.y1=z.y1==null?ys:z.y1+ad(ys-z.y1)*ks,o1=z.o1?z.o1.lerp(os_,ks):(z.o1=os_),iv=qY(-Hu.yaw),lit=k.includes('C'),mon=k=='SD',ass=k[1]=='S'&&!lit,p0=V(...A.p),
  hx=lit?mj(u,.06,.92):mon?mj(u,.12,.86):mj(u,.05,.86),hy=lit?hx:mon?mj(u,.2,.97):mj(u,.09,.9),p1=p0.clone().applyQuaternion(qY(y1)).add(o1),w=V(lerp(z.p.x,p1.x,hx),lerp(z.p.y,p1.y,hy)+(lit?.12*Math.sin(Math.PI*hx):0),lerp(z.p.z,p1.z,hx));
 // l'assise cède sous le poids puis rend un peu
 {const a=z.t-z.T*.8;if(ass&&a>0)w.y-=.09*Math.exp(-a*6.5)*Math.sin(Math.min(Math.PI*2.5,a*13))}
 const pl=w.sub(og).applyQuaternion(iv),pen=lit?0:ass?36*mj(u,0,.42)*(1-mj(u,.55,1)):mon?42*mj(u,0,.36)*(1-mj(u,.42,.98))-(z.t>z.T*.8?5*Math.exp(-(z.t-z.T*.8)*4.5)*Math.sin((z.t-z.T*.8)*7.5)*Math.min(1,(z.t-z.T*.8)*5):0):k=='DA'?25*mj(u,0,.4)*(1-mj(u,.5,1)):k=='AD'?22*mj(u,0,.34)*(1-mj(u,.44,1)):9*Math.sin(Math.PI*u),ro=lit?(k=='CS'?mj(u,.1,.85):mj(u,.15,1)):mj(u,.12,1),e=new THREE.Euler().setFromQuaternion(z.q.clone().slerp(qY(y1).multiply(E3_(...A.r)),ro).premultiply(iv),'YXZ');
 A.r=[e.x/D+pen*.6,e.y/D,e.z/D];for(let i=0;i<3;i++){A.s[i]=lerp(z.s[i],A.s[i],ro);A.c[i]=lerp(z.c[i],A.c[i],ro)}A.s[0]+=pen*.25;A.c[0]+=pen*.15;A.n[0]-=pen*.28;A.h[0]-=pen*.22;
 const ap=ass?mj(u,.08,.42)*(1-mj(u,.72,1)):mon?mj(u,0,.22)*(1-mj(u,.4,.75)):0;
 /* Rien n'est symétrique chez un vrai corps : une main cherche l'assise (posée à plat près de la hanche le temps de s'asseoir, elle pousse au moment de se lever), l'autre s'appuie sur la cuisse. On jette un coup d'œil au siège avant de s'y poser. Seulement sur une assise large (canapé, bord du lit), les mains vides, et pas sur Boba. */
 const sm=qI?-1:1,siege=ass?p1:z.p,tmw=V(sm*1,-.36,.2).applyQuaternion(qY(y1)).add(siege),vide=!Hu.phone&&!Hu.tient&&!Hu.livre&&!Hu.linge&&!Hu.ep&&!Hu.bras&&!Hu.porte&&!Hu.dort&&POM.st.qui!==qI&&Math.hypot(S.x-tmw.x,S.z-tmw.z)>1.3,
  am=(z.vd==null?(z.vv=0,z.vd=vide?1:0):(z.vv+=(((vide?1:0)-z.vd)*64-16*z.vv)*Math.min(dt,.03),z.vd=clamp(z.vd+z.vv*Math.min(dt,.03),0,1)))*(/^(assis|bord)$/.test(ass?Hu.pn:mon?z.de||'':'')?(ass?mj(u,.2,.5)*(1-mj(u,.7,1)):mj(u,0,.27)*(1-mj(u,.4,.78))):0),tm=tmw.sub(og).applyQuaternion(iv),oe=ass?mj(u,0,.13)*(1-mj(u,.26,.5)):0;
 A.s[1]+=sm*5*am;A.c[1]+=sm*6*am;A.n[1]+=sm*12*oe;A.h[1]+=sm*26*oe;A.h[0]+=9*oe;
 for(const[q,sg]of[['L',1],['R',-1]]){if(Hu.porte&&Hu.pt!=null)continue;const ms=sg==sm?am:0,h=z[q].clone().lerp(V(...A['h'+q]).sub(p0),mj(u,.2,1)).lerp(V(sg*.44,.36,.92),ap*(1-ms)).add(pl);if(ms)h.lerp(tm,ms);A['h'+q]=h.toArray();if(ms>.3){A['d'+q]=[sg*.35,-.12,1];A['p'+q]=[0,-1,0]}else if(ap>.3){A['d'+q]=[-sg*.12,-.3,1];A['p'+q]=[0,-1,-.2]}
  if(lit){const v=k=='CS'?mj(u,0,.72):mj(u,.08,.9),f=z['f'+q].clone().lerp(V(...A['f'+q]).applyQuaternion(qY(y1)).add(o1),v);f.y+=.4*Math.sin(Math.PI*v);A['f'+q]=f.sub(og).applyQuaternion(iv).toArray()}}
 A.p=pl.toArray();if(u>=1)Hu.tz=null};
// assis ou accroupi : chaque pied reste où il est posé, et ne change de place que d'un petit pas
const plante=(A,dt)=>{const P=Hu.pi||(Hu.pi={}),c=Math.cos(Hu.yaw),s=Math.sin(Hu.yaw),W_=q=>[Hu.x+c*q[0]+s*q[2],Hu.z-s*q[0]+c*q[2]],z=Hu.tz,libre=!z||z.u>.86||z.k=='DA'&&z.u>.1||z.k=='AD'&&z.u>.3;let occ=0;for(const k in P)if(P[k].t)occ=1;
 for(const k of['L','R']){let f=P[k];const a=A['f'+k],b=A['a'+k],[hx,hz]=W_(a),ya=Hu.yaw+(b[1]||0)*D;if(!f){const q=hc['f'+k],w=W_(q);f=P[k]={x:w[0],z:w[1],y:Hu.y,ya:Hu.yaw+(hc['a'+k][1]||0)*D,sw:0,t:0,pi:0,lv:0}}f.sw=0;
  const d=Math.hypot(f.x-hx,f.z-hz),da=Math.abs(ad(ya-f.ya)),loin=V(f.x-Hu.x-A.p[0]*c-A.p[2]*s,Hu.y+.33-Hu.y-A.p[1],f.z-Hu.z+A.p[0]*s-A.p[2]*c).length()>3.12;
  /* avant de se lever, le pied le plus avancé revient sous le siège : c'est lui qui poussera */
  if(z&&z.k=='SD'&&!z.pb&&z.u>.02&&z.u<.2&&!f.t&&!occ){const o=P[k=='L'?'R':'L'],av=q=>(q.x-Hu.x)*s+(q.z-Hu.z)*c;if(!o||av(f)>=av(o)){z.pb=1;f.t=1e-4;f.ox=f.x;f.oz=f.z;f.oy=f.y;f.oa=f.ya;f.D=.4;f.bx=f.x-s*.38;f.bz=f.z-c*.38;occ=1}}
  if(!f.t&&!occ&&(d>.13||da>.45)&&(libre||loin||z.k=='DS'&&Hu.gl&&d>1.1)){f.t=1e-4;f.ox=f.x;f.oz=f.z;f.oy=f.y;f.oa=f.ya;f.D=d;occ=1}
  let lv=0,pi=0;if(f.t){f.t+=dt/(.3+.24*Math.min(1.7,f.D+da*.3));const w=Math.min(1,f.t),e=w*w*(3-2*w);f.x=lerp(f.ox,f.bx??hx,e);f.z=lerp(f.oz,f.bz??hz,e);f.ya=f.oa+ad(ya-f.oa)*e;lv=Math.sin(w*Math.PI)*(.05+.16*Math.min(1.7,f.D));pi=lerp(12,-4,w)*Math.sin(w*Math.PI);if(f.t>=1){f.t=0;f.bx=f.bz=null}}
  f.y=Hu.y;f.lv=(f.lv||0)+(lv-(f.lv||0))*(1-Math.exp(-dt*28));f.pi+=(pi-f.pi)*(1-Math.exp(-dt*24));f.hy=(f.hy??0)+(a[1]-.33-(f.hy??0))*(1-Math.exp(-dt*5));f.pp=(f.pp??0)+((b[0]||0)-(f.pp??0))*(1-Math.exp(-dt*5));
  const dx=f.x-Hu.x,dz=f.z-Hu.z;A['f'+k]=[dx*c-dz*s,.33+f.hy+f.lv,dx*s+dz*c];A['a'+k]=[f.pi+f.pp,clamp(ad(f.ya-Hu.yaw)/D,-60,60),b[2]||0]}};
let hcv={};
// souplesse des humains : [raideur, amortissement] de chaque partie (amortissement sous 1 = elle dépasse un peu puis revient)
const SOUPLE={p:[2.1,1],r:[2,.92],s:[1.8,.86],c:[1.6,.8],n:[1.9,.76],h:[1.9,.72],hL:[2.1,.68],hR:[2.1,.68],dL:[2.1,1],dR:[2.1,1],pL:[2,1],pR:[2,1],eL:[2,1],eR:[2,1]};
const humTick=(dt,t)=>{Hu.t+=dt;Hu.dem=Math.max(0,Hu.dem-dt/90);if(!Hu.plan.length)hnext();{const f=Hu.plan[0];if(f(dt)){const i=Hu.plan.indexOf(f);if(i>=0)Hu.plan.splice(i,1)}}
 Hu.bub-=dt;if(Hu.bub>0&&HUM.G.visible&&(room==rm(Hu.x,Hu.z)||VIS[room||'s'].includes(rm(Hu.x,Hu.z)))){const q=hw('hea',0,1.05,0),p=q.clone().project(cam),vu=p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1.1;if(!vu&&Hu.vo){p.x=q.applyMatrix4(cam.matrixWorldInverse).x<0?-1:1;p.y=.3}hbub.style.opacity=vu||Hu.vo?1:0;hbub.style.transform=`translate(${clamp((p.x+1)/2*innerWidth,10,innerWidth-10-(hbub.l||180))}px,${clamp((1-p.y)/2*innerHeight+9-(hbub.h||29),8,innerHeight-31-(hbub.h||29))}px)`}else hbub.style.opacity=0;
 if(Hu.et=='dehors'){hc.vis=0;Hu.gp=Hu.clp=Hu.tz=Hu.pi=null;return}if(Hu.porte&&S.on!='bras'&&!S.air&&(Hu.pq=(Hu.pq||0)+dt)>1)Hu.porte=0;else if(S.on=='bras')Hu.pq=0;
 Hu.dd=0;if(Hu.gl){const k=1-Math.exp(-dt*2.7);Hu.x+=(Hu.gx-Hu.x)*k;Hu.z+=(Hu.gz-Hu.z)*k}else if(Hu.v>0){const di=Hu.dir??Hu.yaw;Hu.dd=ad(di-Hu.yaw);Hu.x+=Math.sin(di)*Hu.v*dt;Hu.z+=Math.cos(di)*Hu.v*dt;
  // deux corps debout ne s'interpénètrent pas : celui qui marche est repoussé
  if(Hu.v>.05&&Hu.et=='debout'){const o=aut();if(o&&o!==Hu&&o.et=='debout'&&Math.abs((o.y||0)-(Hu.y||0))<1){const dx=Hu.x-o.x,dz=Hu.z-o.z,d=Math.hypot(dx,dz);if(d<2.1&&d>.01){const k=Math.min(2.1-d,dt*3.2),nx=Hu.x+dx/d*k,nz=Hu.z+dz/d*k;if(HG[cellRaw(nx,nz)]){Hu.x=nx;Hu.z=nz}}}}}
 Hu.dir=null;/* la rotation prend de l'élan et le perd (14 rad/s²) : plus de pivot qui part et s'arrête net ; sur place elle est plus lente qu'en marchant */
 if(Hu.want!=null){const e=ad(Hu.want-Hu.yaw),lm=Hu.v>.3?3.2:2.5,vc=clamp(e*(Hu.gl?2.6:4.6),-lm,lm),vm=Math.abs(e)*9+.2;Hu.vy=clamp((Hu.vy||0)+clamp(vc-(Hu.vy||0),-14*dt,14*dt),-vm,vm);Hu.yaw+=Hu.vy*dt}else Hu.vy=0;
 const deb=Hu.et=='debout';if(deb&&!Hu.porte&&!(Hu.y<-.3))hs.deb(Hu.x,Hu.z);else hs.deb(90,90);if(Hu.et=='couche'&&!Hu.gl)hs.lit(Hu.x,Hu.z);else hs.lit(90,90);
 {const o=S.on=='sofa'&&!S.air;Hu.ax=o?S.x:-9;Hu.az=o?S.z:-9}
 // jamais de saut : si elle est couchée hors de la zone de marche, elle en revient à pied
  if(qI==PERS.length-1){const c=PERS.some(p=>p.Hu.et=='couche'),as=PERS.filter(p=>p.Hu.et=='assis'),a=c?[-.8,3.1,1.5,2.75]:as.length?[-.8,3.2,1.5,as.some(p=>Math.abs(S.x-p.Hu.x)<1.15)?1.72:2.35]:A0;perch.sofa.area=[a[0],Math.max(a[1],Hu.ax),a[2],Math.max(a[3],Hu.az)]}
 {const e=Hu.x<-26.2||Hu.z>9.3&&Hu.x<-18.6,g=e&&PAL.dansCage(Hu.x,Hu.z),f=g?PAL.frac(Hu.x,Hu.z):0;if(!e||g&&f<8)Hu.bas=0;else if(g&&Hu.y<-2)Hu.bas=1;const p=!e?0:g&&(f<8||Hu.bas)?PAL.penteBas(Hu.x,Hu.z):Hu.bas?-PAL.F:0;Hu.y=p&&p-.17*smoothstep(-p,0,1.1)*(1-smoothstep(-p,PAL.F-.6,PAL.F))}HUM.G.position.set(Hu.x,Hu.y,Hu.z);HUM.G.rotation.y=Hu.yaw;HUM.G.updateMatrixWorld();
 // cibles de pose
 const g={...HUM.PD,dL:[.05,-1,.1],dR:[-.05,-1,.1],pL:[-.9,0,-.2],pR:[.9,0,-.2],...HP[Hu.pn||'couche']},A={};for(const k in g)A[k]=Array.isArray(g[k])?g[k].slice():g[k];
 const re=1+.0*t,br=Math.sin(t*(Hu.dort?1.25:1.7));A.c[0]+=br*1.3;A.s[0]-=br*.5;
 // marche
 const mv=clamp(Hu.v/1.2,0,1);Hu.am=(Hu.am||0)+(mv-(Hu.am||0))*(1-Math.exp(-dt*7));const anc=Hu.anc=deb&&(Hu.pn||'debout')=='debout',pla=Hu.pla=!anc&&(Hu.pn=='debout'||'AS'.includes(clP(Hu.pn||'couche')));if(!anc&&!pla)Hu.pi=null;if(anc){const T=lerp(1.6,1.1,clamp(Hu.v/5,0,1)),st=Math.max(.35,Hu.v*T*.6),m=Hu.am;/* pas plus longs et moins pressés : environ 90 pas par minute à l'allure de la maison */if(Hu.v>.3)Hu.ph=(Hu.ph+dt/T)%1;const lim=pasH(A,dt,T,st),s=Math.sin(Hu.ph*6.283+1.1),ac=clamp((Hu.v-(Hu.v0??Hu.v))/Math.max(dt,.004),-8,8);Hu.v0=Hu.v;Hu.ac=(Hu.ac||0)+(ac-(Hu.ac||0))*(1-Math.exp(-dt*6));
  // au repos, le poids passe d'une jambe à l'autre : bassin qui se déhanche, épaules qui compensent
  if((Hu.apT=(Hu.apT??0)-dt)<0){Hu.apT=rnd(5,15);Hu.apV=pick([-1,1,-1,1,.15,-.15])*rnd(.7,1)}Hu.app=(Hu.app||0)+((m>.1?0:Hu.apV)-(Hu.app||0))*(1-Math.exp(-dt*2));const q=Hu.app*(1-m),e=Hu.want!=null?ad(Hu.want-Hu.yaw):0;
  A.p[0]=.075*m*Math.sin(Hu.ph*6.283)+.13*q+.012*Math.sin(t*.53);A.p[1]=Math.min(A.p[1]-.02*m-.025*Math.abs(q)-.065*m*Math.cos(Hu.ph*12.566),lim);   // le bassin descend à chaque pose du talon et remonte au milieu de l'appui
  A.p[2]=(A.p[2]||0)+.02*Math.sin(t*.41)-.02;
  A.r=[3*m+Hu.ac*.9,5*m*s,1.8*m*s+2.8*q];A.s[2]-=2.4*q+1.2*m*s;A.c[2]-=1.4*q;A.c[1]-=9*m*s;A.h[1]+=clamp(e/D*.55,-38,38);
  // les bras : un balancement mesuré, qui grandit avec l'allure ; le coude se plie un peu quand la main passe devant, il ne part pas derrière le dos
  if(m>.01){const ba=.2+.2*clamp(Hu.v/4.5,0,1);A.hL=[.88,3.32+.17*Math.max(0,-s)*m+.03*Math.max(0,s)*m,.2-ba*s*m+.1*Math.max(0,-s)*m];A.hR=[-.88,3.32+.17*Math.max(0,s)*m+.03*Math.max(0,-s)*m,.2+ba*s*m+.1*Math.max(0,s)*m]}else{A.hL[0]+=.05*q;A.hR[0]+=.05*q}}
 // gestes
 const dc=distHC(),hd=headW(),yeuxTo=(v,w=1)=>{const o=hw('hea',0,.35,.2),q=hdir(v.clone().sub(o)),E_=Hu.et=='couche'||Hu.et=='lit'?null:Math.atan2(q.x,q.z)/D;if(E_!=null){const a=clamp(E_,-62,62),b=clamp(-Math.atan2(q.y,Math.hypot(q.x,q.z))/D,-32,48);A.h=[A.h[0]+b*.7*w,a*.62*w,0];A.n=[A.n[0],a*.25*w,0];A.yx=clamp(a*.25,-22,22)*w}};
 if(Hu.phone&&Hu.et!='debout'&&Hu.et!='bureau'){const sh=Hu.et=='couche'||Hu.et=='lit',he=HB('hea'),E=he.position.clone().add(V(0,.35,.3).applyQuaternion(he.quaternion)),o=HB('uaR').position,ch=HB('che'),P=ch.position.clone().add((sh?V(-.2,.15,1.3):V(-.18,.9,1.2)).applyQuaternion(ch.quaternion));
  {const r=P.clone().sub(o),l=r.length(),m=.86*(o.distanceTo(HB('faR').position)+HB('faR').position.distanceTo(HB('haR').position));if(l>m)P.copy(o).addScaledVector(r,m/l);const e=P.clone().sub(E),q=e.length();if(q<1.05)P.copy(E).addScaledVector(e,1.05/q)}
  const K=window.PRISE_TEL||PRISES.tel,n=E.clone().sub(P).normalize(),u=V(0,1,0).applyQuaternion(he.quaternion);u.addScaledVector(n,-u.dot(n)).normalize();const rel=qRel(K).invert(),q0=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(n),u,n)),v=avB('R'),d0=V(0,1,0).applyQuaternion(q0.clone().multiply(rel));
  d0.addScaledVector(n,-d0.dot(n));v.addScaledVector(n,-v.dot(n));const ps=d0.length()>.2&&v.length()>.2?clamp(Math.atan2(n.dot(d0.clone().cross(v)),d0.dot(v)),-.6,.6):0,qh=new THREE.Quaternion().setFromAxisAngle(n,ps).multiply(q0).multiply(rel),l=V(1,0,0).applyQuaternion(qh),d=V(0,1,0).applyQuaternion(qh),m=V(0,0,1).applyQuaternion(qh),w=P.clone().addScaledVector(d,-K.c[0]).addScaledVector(l,-K.c[1]).addScaledVector(m,-K.c[2]);
  A.hR=[w.x,w.y,w.z];A.dR=[d.x,d.y,d.z];A.pR=[m.x,m.y,m.z];A.eR=[-1,-.5,sh?.5:-.3];A.cu=.3;Hu.dgR=K.dg;if(sh){A.h[1]=-5;A.h[0]+=8;A.yy=-8;A.yx=-4}else yeuxTo(HUM.G.localToWorld(P.clone()),.85)}
 else if(!Hu.dort&&Hu.et!='debout'){if(Hu.et!='bureau'&&(surLui()||Hu.car>0)||Hu.et=='bureau'&&S.on=='desk')yeuxTo(hd,.9);else if(Hu.regA)yeuxTo(hwA(),.9);if(Hu.et=='couche'&&!Hu.car&&!S.hy)A.h[1]=24*Math.sin(t*.11)+8;if(Hu.et=='assis'&&!surLui()&&opt.tv!='off')yeuxTo(scr.getWorldPosition(V()),.8)}
 else if(deb&&Hu.ep&&Hu.ep.m!='porte'){if(Hu.ep.vise)yeuxTo(Hu.ep.vise,.9)}else if(deb&&Hu.regA)yeuxTo(hwA(),.95);else if(deb&&dc<8&&rm()==rm(Hu.x,Hu.z)&&!Hu.bras&&!Hu.porte)yeuxTo(hd,Hu.v>1?.35:.9);
 if(Hu.dort){A.h=[14,10,0];A.cil=1}
 // elle est lovée contre lui : un bras autour d'elle, l'autre main la caresse
 if(S.hy!=null&&S.on=='sofa'&&Hu.et=='couche'){const hp=hloc(HW('spine')),f=hdir(V(Math.sin(S.yaw),0,Math.cos(S.yaw)));A.hL=[hp.x+.18,hp.y+.27,hp.z+.35];A.eL=[1,-.5,.4];A.dL=[-.5,-.18,.85];A.pL=[-.35,-1,-.1];if(S.pose[0]=='b'){A.hL=[.72,SY+.62,-.2];A.eL=[1,-.3,.1];A.dL=[-.25,-.1,1];A.pL=[-.2,-1,0]}A.h=S.pose[0]=='b'?[A.h[0]+4,10,-7]:[A.h[0]+2,24,4];if(!Hu.phone&&!Hu.dort)Hu.car=Math.max(Hu.car,Math.sin(t*.21)>(S.pose[0]=='b'?.45:-.2)?.2:0)}
 Hu.car-=dt;if(Hu.car>0&&(surLui()||S.hy!=null||dc<3.2)&&!Hu.phone){Hu.cu_=(Hu.cu_||0)+dt*(Hu.dort?0:.42);const u=Hu.cu_%1,go_=u<.68,k=go_?lss(u,0,.68):1-lss(u,.68,1),bu_=S.pose[0]=='b'&&S.hy!=null,P_=bu_?[['flR',.2,0],['flR',.17,0],['fpR',.15,0]]:[['head',.21,-.02],['neck',.2,-.05],['chest',.27,0],['spine',.27,0],['hips',.27,.05]],f=k*(P_.length-1),i=Math.min(P_.length-2,f|0),pt=j=>{const[n,y,z]=P_[j],b=bone(n);return cat.localToWorld(b.position.clone()).add(V(0,y,0))};const side=S.rlN||0,w=pt(i).lerp(pt(i+1),f-i);w.y+=.05+(go_?0:.32*Math.sin((u-.68)/.32*Math.PI));const l=hloc(w),fd=hdir(pt(P_.length-1).sub(pt(0)).normalize());A.hR=[l.x,l.y+.04,l.z];const toward=l.clone().sub(hloc(hw('uaR'))).setY(0).normalize();A.dR=[toward.x*.8+fd.x*.4,-.12,toward.z*.8+fd.z*.4];A.pR=[0,-1,0];A.eR=S.pose[0]=='b'&&S.hy!=null?[-1,-.15,.5]:Hu.et=='couche'?[-1,.5,.4]:[-.8,.25,-.4];A.cu=.28;Hu.kh=11}else Hu.kh=0;
 if(Hu.verse>0){Hu.verse-=dt;const b=bowl1.b.position,l=hloc(V(b.x,.95,b.z));A.hR=[l.x,l.y+.18,l.z-.05];A.dR=[.1,-.6,.8];A.pR=[.75,-.6,.1];A.cu=.7;if(Hu.verse<1.9){food=Math.min(1,food+dt*.6);if((Hu.vs=(Hu.vs||0)-dt)<0){Hu.vs=.05;puff(1,V(b.x+rnd(-.08,.08),.72,b.z+rnd(-.08,.08)),'#8a5a30',.028,.15,.45,9);snd((c,q)=>noise(c,q,.04,2400,3,.22))}}}
 if(Hu.pch>.05&&!Hu.bras&&!Hu.porte&&!Hu.linge)A.hR=[-.42,3.75,lerp(.5,1.35,Hu.pch)];
 if(Hu.bras){A.hL=[.42,4.15+.05*Math.sin(t*5),1.25];A.hR=[-.38+.08*Math.sin(t*4),4.18,1.3];A.dL=[-.3,-.1,1];A.dR=[.3,-.1,1];A.pL=[0,-1,0];A.pR=[0,-1,0];A.h[0]+=16;A.s[0]+=5}
 if(Hu.tient){A.hR=[-.75,4.3,.75];A.dR=[.1,.3,1];A.pR=[0,1,.2];A.cu=.4;const g=prise('R'),p=g.c.addScaledVector(g.n,.165).addScaledVector(g.d,.07);dBall.b.position.set(p.x,p.y,p.z);dBall.b.velocity.setZero()}
 if(Hu.lance>0){Hu.lance-=dt;A.hR=[-.7,lerp(4.6,5.9,Hu.lance/.5),lerp(1.7,-.6,Hu.lance/.5)];Hu.kh=14}
 if(deb){const b=biais();if(b>.01){const a=62*D*b,C=Math.cos(a),S_=Math.sin(a),q=(x,y,z)=>[x*C+z*S_,y,z*C-x*S_],m=(k,v)=>{const w=q(...v);for(let i=0;i<3;i++)A[k][i]=lerp(A[k][i],w[i],b)};A.r[1]+=20*b;A.s[1]+=18*b;A.c[1]+=24*b;A.n[1]-=20*b;A.h[1]-=34*b;m('hL',[.74,3.3,.1]);m('hR',[-.74,3.3,.1]);m('dL',[.05,-1,.1]);m('dR',[-.05,-1,.1])}}
 gestes2(A,t,dt);if(Hu.ep)gesteEp(A,t,dt);if(POM.st.qui===qI){const a0={};for(const k in A)a0[k]=Array.isArray(A[k])?A[k].slice():A[k];gestePom(A,t,dt);const k_=Hu.pbas=clamp((Hu.pbas||0)+(Hu.pn=='accroupi'?dt*3:-dt*1.6),0,1),e_=k_*k_*(3-2*k_);if(e_>0)for(const k in A)if(Array.isArray(A[k])&&a0[k])A[k]=A[k].map((x,i)=>lerp(x,a0[k][i],e_))}else if(Hu.pomv){const l=hloc(POM.manche(V()));A.hR=[l.x,l.y+.1,l.z];A.dR=[0,-.8,.6];A.pR=[0,-.6,-.8];A.cu=.5;Hu.kh=9;A.h[0]+=14}if(PLD.qui=='h'&&PLD.hm===Hu){A.hR=[-.45,Hu.jete>0?4.4:3.9,Hu.jete>0?1.9:.95];A.hL=[.45,Hu.jete>0?4.4:3.9,Hu.jete>0?1.9:.95];A.dR=[.4,-.3,.9];A.dL=[-.4,-.3,.9];A.cu=.7;if(Hu.jete>0)Hu.jete-=dt}
 Hu.bl=(Hu.bl||3)-dt;if(Hu.bl<0){Hu.bl=rnd(2,5);Hu.cl_=.16}if(Hu.cl_>0){Hu.cl_-=dt;A.cil=1}A.cil=Math.max(A.cil||0,Hu.phone?.12:.1);
 // visage : il sourit quand elle est contre lui, hausse les sourcils en parlant, se concentre sur son téléphone
 {const pr=S.hy!=null&&par==qI||surLui()||Hu.car>0||Hu.porte||POM.st.qui===qI,pa=Hu.bub>0&&!Hu.dort;A.sm=Hu.dort?(pr?.35:.1):pr?.95:pa?.6:dc<3.5&&deb?.45:.12;A.br=Hu.dort?0:pa?.55+.45*Math.sin(t*3.1):S.air&&dc<4?.8:pr?.25:.08*Math.sin(t*.4);A.fr=Hu.dort?0:Hu.phone&&!pa?.45:Hu.verse>0?.3:0;A.eSu=!Hu.dort&&S.air&&dc<4?.8:0;A.eRi=!Hu.dort&&pr&&Math.sin(t*.35+qI*2)>.55?.7:0;A.eFa=!Hu.dort&&Hu.verse>0?.5:0;A.eSc=!Hu.dort&&Hu.phone&&!pa&&Math.sin(t*.21+qI*2)>.6?.6:0;A.eEn=Hu.dort?.6:0;A.eTr=0;A.eIq=0;A.mo=Math.max(A.mo||0,pa&&Hu.bub>.5?.55*Math.max(0,Math.sin(t*11)*Math.sin(t*4.3+1)):0);if(!Hu.dort)A.cil=Math.max(A.cil,.17*A.sm);
  if((Hu.sa=(Hu.sa||0)-dt)<0){Hu.sa=rnd(.6,2.6);Hu.sx=rnd(-5,5);Hu.sy=rnd(-3,3)}A.yx=(A.yx||0)+(Hu.sx||0);A.yy=(A.yy||0)+(Hu.sy||0)}
 if(!Hu.dort){const f=qI*1.7,v=1-.6*(Hu.am||0);A.s[1]+=.9*v*Math.sin(t*.37+f);A.s[2]+=.5*v*Math.sin(t*.23+f*2);A.c[2]+=.6*v*Math.sin(t*.29+1+f);A.c[1]+=.8*v*Math.sin(t*.19+2+f);A.h[0]+=(1.1*Math.sin(t*.31+f)+.5*Math.sin(t*.83+f))*v;A.h[2]+=1.2*v*Math.sin(t*.27+3+f)}
 {const z=transi(A);if(z)bouge(A,z,dt);if(pla)plante(A,dt);Hu.gp=[Hu.x,Hu.y,Hu.z,Hu.yaw]}
 // approche amortie de chaque paramètre
 const anc_=Hu.anc,tz_=!!Hu.tz,kk=1-Math.exp(-dt*Hu.k),kh=1-Math.exp(-dt*(Hu.kh||Hu.k*1.25)),kf=anc_||Hu.pla||tz_?1:1-Math.exp(-dt*(Hu.am>.2?26:Hu.k*1.1)),kp=anc_?1-Math.exp(-dt*(Hu.am>.05?20:Hu.k*1.4)):0,kc=1-Math.exp(-dt*16),hv=Hu.hv||(Hu.hv={}),hr=Hu.hr||(Hu.hr={}),bal=deb&&Hu.am>.2&&!Hu.kh&&!Hu.bras&&!Hu.tient&&!Hu.porte&&!Hu.linge&&!Hu.phone&&POM.st.qui!==qI;for(const k in A){const q=k=='cil'?kc:tz_&&/^([prsc]|h[LR])$/.test(k)?1:/^[hd][LR]$/.test(k)&&k!='h'?(k[1]=='R'?kh:deb&&Hu.am>.2?1-Math.exp(-dt*12):kk):/^[fa][LR]$/.test(k)?kf:k=='p'&&anc_?Math.max(kk,kp):/^[yn]|^h$/.test(k)?1-Math.exp(-dt*4.5):kk,a=A[k];if(Array.isArray(a)){const c=hc[k]||(hc[k]=a.slice()),o=SOUPLE[k];
   // chaque partie a sa masse : elle démarre sans à-coup, suit avec son propre retard (le bassin mène, le dos, la tête et les mains suivent) et se pose en douceur
   if(o&&q<1&&q>0&&dt>0){if(hr[k])hr[k][3]=0;const v=hv[k]||(hv[k]=[0,0,0]),w=Math.min(46,-Math.log(1-q)/dt*o[0]),z=k[0]=='h'&&k.length==2&&!bal?Math.max(o[1],.92):o[1],n=Math.max(1,Math.ceil(dt*w/.4)),h=dt/n;for(let i=0;i<3;i++){let x=c[i],u=v[i];for(let j=0;j<n;j++){u+=((a[i]-x)*w*w-2*z*w*u)*h;x+=u*h}if(!Number.isFinite(x)){x=a[i];u=0}c[i]=x;v[i]=u}}
   else if(o&&q>=1){const v=hv[k],r_=hr[k]||(hr[k]=[0,0,0,0]),f=Math.exp(-dt*11);if(!r_[3]){r_[3]=1;for(let i=0;i<3;i++)r_[i]=c[i]-a[i]}for(let i=0;i<3;i++){r_[i]*=f;c[i]=a[i]+r_[i];if(v)v[i]=0}}   // tenue exacte (main posée, pied ancré) : le retard restant se résorbe sans saut
   else{const v=hv[k];for(let i=0;i<3;i++){const d=(a[i]-c[i])*q;c[i]+=d;if(v)v[i]=d/Math.max(dt,.004)}}}else hc[k]=(hc[k]??a)+(a-(hc[k]??a))*q}
 // les mains restent sur le pelage : paume et bout des doigts sont repoussés hors du corps
 const tch=dc<3.6;if(tch)for(const k of['R','L']){const h=HUM.G.localToWorld(V(...hc['h'+k])),d=v_n(hc['d'+k]).applyQuaternion(HUM.G.quaternion),f=h.clone().addScaledVector(d,.33);let b=0;for(let n=0;n<3;n++)for(const c of catB)if(c.r>.15&&c.n!='neck')for(const[w,m]of[[h,.085],[f,.06]]){const v=w.clone().sub(c.b.position),e=v.length(),R_=c.r+m;if(e<R_&&e>1e-4){v.y+=.35*e;w.addScaledVector(v.normalize(),R_-e);b=1}}
  if(b){const l=hloc(h),q=hdir(f.sub(h).normalize());hc['h'+k]=[l.x,l.y,l.z];hc['d'+k]=[q.x,q.y,q.z];if(hv['h'+k])hv['h'+k].fill(0)}}
 // le long d'un meuble, la main qui pend ou se balance ne le traverse pas : elle glisse contre lui et se range près du corps
 {const E=Hu.ec||(Hu.ec={L:[0,0],R:[0,0]});for(const k of['L','R']){const c=hc['h'+k],e_=E[k],r=.11;let px=0,pz=0;
  if(deb&&!Hu.kh&&!Hu.tz&&A['h'+k]&&Math.abs(A['h'+k][1]-3.36)<.22&&Math.abs(Math.abs(A['h'+k][0])-.85)<.3){const h=HUM.G.localToWorld(V(c[0],c[1],c[2])),x0=h.x,z0=h.z;h.x+=e_[0];h.z+=e_[1];
   for(const o of solids){if(o.hum||h.x<o.x0-r||h.x>o.x1+r||h.z<o.z0-r||h.z>o.z1+r||h.y>(o.y1??9)+.02||h.y<(o.y0??0)-r)continue;const e=[h.x-o.x0+r,o.x1+r-h.x,h.z-o.z0+r,o.z1+r-h.z],i=e.indexOf(Math.min(...e));if(e[i]>.6)continue;h.x+=i==0?-e[0]:i==1?e[1]:0;h.z+=i==2?-e[2]:i==3?e[3]:0}
   px=h.x-x0;pz=h.z-z0}
  const m=Math.hypot(px-e_[0],pz-e_[1]),q=m>1e-5?Math.min(1,(px||pz?2.6:1.1)*dt/m+dt*4):1;e_[0]+=(px-e_[0])*q;e_[1]+=(pz-e_[1])*q;
  if(e_[0]||e_[1]){const l=hdir(V(e_[0],0,e_[1]));(Hu.ecl||(Hu.ecl={}))[k]=[l.x,l.z];c[0]+=l.x;c[2]+=l.z}else if(Hu.ecl)Hu.ecl[k]=null}}
 hc.dgR=Hu.dgR||null;hc.dgL=Hu.dgL||null;Hu.dgR=Hu.dgL=null;HUM.resout(hc);if(Hu.ecl)for(const k of['L','R'])if(Hu.ecl[k]){hc['h'+k][0]-=Hu.ecl[k][0];hc['h'+k][2]-=Hu.ecl[k][1]}HUM.G.updateMatrixWorld();HUM.mim.value.set(hc.sm||0,hc.br||0,hc.fr||0,hc.mo||0);
 if(tch||par==qI)for(const[i,k]of[[0,'R'],[1,'L']]){const q=uni.uMain.value[i];if(tch&&HUM.G.visible){const p=hw('fi'+k).lerp(hw('ha'+k),.35);q.set(p.x,p.y,p.z,.09)}else q.y=-99}
 {const m=(S.on=='sofa'||S.on=='bras'&&Hu.porte)&&dc<4;['chest','spine','hips','fpL','fpR','head'].forEach((n,i)=>{const c=catB.find(q=>q.n==n),p=c.b.position;HUM.appC.value[i].set(p.x,m?p.y:-99,p.z,c.r)})}
 if(POM.st.qui===qI){const g=prise('R');PJ.main.copy(g.c).addScaledVector(g.n,.034)}HUM.tel.visible=!!Hu.phone;if(HUM.tel.visible){if(Hu.et=='bureau'){const h=HB('haR'),p=HB('fiR').position.clone().lerp(h.position,.35).add(v_n(hc.pR).multiplyScalar(.12));HUM.tel.position.copy(p);const e=HB('hea').position.clone().add(V(0,.35,.3).applyQuaternion(HB('hea').quaternion)),up=v_n(hc.dR);const z=e.sub(p).normalize(),x=up.clone().cross(z).normalize(),y=z.clone().cross(x);HUM.tel.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))}
  else{const g=prise('R',1),K=window.PRISE_TEL||PRISES.tel;HUM.tel.position.copy(g.at(...K.c));HUM.tel.quaternion.copy(g.b).multiply(qRel(K))}HUM.tel.e.material.color.setHSL(.55+.12*Math.sin(t*.7),.35,.62)}
 HUM.oeM.uniforms.lum.value=eyeU.lum.value;if(HUM.tete)HUM.tete.lum.value=.55+.45*Math.min(1,eyeU.lum.value);if(PLD.qui=='h'&&PLD.hm===Hu&&PLD.pin)PLD.pin.v.copy(hw('haR',0,-.2,.05).lerp(hw('haL',0,-.2,.05),.25));
 // vêtements : moins d'épaisseurs de poils quand il est loin
 {const d=cam.position.distanceTo(hw('che')),q=(d<5?1:d<10?.7:.4)*(typeof LV!='undefined'&&LV>1?.6:1);for(const m of HUM.pcs)if(m.coque)m.geometry.instanceCount=Math.max(2,Math.round(m.coque*q))}
 if(HUM.liv)poseLivre();if(Hu.ep)poseEp(dt);
 {const r=rm(Hu.x,Hu.z);if(r&&hTag[1]!=VIS2[r]){hTag[1]=VIS2[r]}HUM.G.visible=hTag[1].includes(TAGI(room))&&V(Hu.x,3,Hu.z).sub(cam.position).dot(cam.getWorldDirection(V()))>-5}};
const v_n=a=>V(...a).normalize(),HW=n=>cat.localToWorld(bone(n).position.clone());
const TAGI=r=>r||'s';
/* ---------- Boba et lui ---------- */
// d'après les photos : le buste relevé contre sa joue, les pattes avant tendues sur sa poitrine, l'arrière-train couché sur le côté
const BU=o=>P({hy:.12,hz:-.42,rl:62,hU:20,sU:34,cU:42,nU:46,dU:4,hY:8,sY:24,cY:46,cR:-34,nY:62,dY:98,dR:-6,flx:1.02,fly:.34,flz:.12,frx:.98,fry:.38,frz:.74,pf:.8,hlx:.76,hly:.02,hlz:-.44,hrx:.72,hry:-.04,hrz:-.16,m:.5,kn:.2,tU:-14,tC:2,tY:24,tW:10,lid:.22,...o});
Object.assign(poses,{
 joueH:P({hy:.3,hz:-.52,rl:46,hU:3,sU:5,cU:10,nU:10,dU:-8,hY:-4,cY:8,nY:16,dY:26,dR:-6,flx:.5,fly:.5,flz:.82,frx:.62,fry:.46,frz:.66,pf:1,hlx:.62,hly:.3,hlz:-.78,hrx:.6,hry:.2,hrz:-1.0,m:.4,kn:.3,tU:-10,tC:1,tY:-20,tW:-8,lid:1}),
 buste:BU({}),busteD:BU({hU:8,cU:20,nU:-2,dU:-46,nY:48,dY:46,dR:-12,lid:1}),
 jamH:P({dU:6,dY:26,dR:24,nY:14,cY:10,rl:6,tU:62,tC:-4,lid:.6})});
const evt=(k,p=1)=>{if(S.on=='bras'||ctl()||S.air||S.flow||Math.random()>p)return;if((['pipi','caca','humCalin','croquettes'].includes(doing)||['air','rambarde','corniche','voitures','pigeon','airK','tourC'].includes(doing)&&(auBord()||k!='gamelle'))&&k!='humDescend')return;if(k=='gamelle'){if(N.faim>.12||Math.random()<.3)start('croquettes');else{S.att={x:bowl1.b.position.x,y:.3,z:bowl1.b.position.z,t:2.5}}return}if(k=='regarde'){S.att={x:Hu.x,y:5,z:Hu.z,t:3};return}if((S.pose=='curl'||S.pose=='side')&&Math.random()<.5)return;if(B[k]){par=qI;start(k)}};
const la=()=>Hu.et!='dehors',surC=()=>la()&&Hu.et=='couche'&&!Hu.gl;
const versH=(r=1.1,sp=1.3)=>lazy(()=>{const a=Math.atan2(S.x-Hu.x,S.z-Hu.z);if(Hu.et!='debout')return[go(clamp(Hu.et=='assis'?Hu.x:2.6,-1,3.6),-.15,sp)];return[go(Hu.x+Math.sin(a)*r,Hu.z+Math.cos(a)*r,sp)]});
const regH=(T=2)=>()=>{const p=hw('hea',0,.3,.2);S.att={x:p.x,y:p.y,z:p.z,t:T};return true};
const faceH=()=>lazy(()=>[face2(dirTo([S.x,S.z],[Hu.x,Hu.z]))]);
// elle se laisse glisser contre lui, comme sur la vidéo : joue contre joue, pattes croisées sur sa poitrine
const niche=(T,bu=Math.random()<.75)=>{let t=0,x0,z0,y0;const td=T*rnd(.35,.5);return dt=>{if(!surC()){S.hy=null;return true}if(x0==null){x0=S.x;z0=S.z;y0=S.y}t+=dt;const c=hw('che'),u=lss(t,0,1.5);S.want=0;S.tr=0;S.v=0;S.x=lerp(x0,c.x+(bu?.66:-.02),u);S.z=lerp(z0,c.z+(bu?.98:.6),u);S.hy=lerp(y0,SY+(bu?.8:.62)+.02*Math.sin(t*1.7),u);S.y=S.hy;S.yaw+=ad((bu?2.5:Math.PI/2)-S.yaw)*(1-Math.exp(-dt*4));S.turn=0;S.pose=t<.8?'loaf':!bu?'joueH':t<td?'buste':'busteD';S.k=t<.8?4:2.4;S.att=null;if((S.ron=(S.ron||0)-dt)<0){S.ron=rnd(5,9);sPurr()}N.calin=Math.max(0,N.calin-dt*.02);N.fatigue=Math.max(0,N.fatigue-dt*.008);Hu.lien=Math.min(1,Hu.lien+dt*.0012);if(t>T){S.hy=null;return true}return false}};
Object.assign(B,{
 humCalin:['s’endort contre son humain, joue contre joue',()=>surC()?.35+N.calin*.95+N.fatigue*.55+Hu.lien*.3:0,150,()=>[...toPerch('sofa',[.9,1.72]),lazy(()=>surC()?[go(1.9,1.72,.6),regH(3),pose('sit',1.2,3),pose('knead',rnd(3,6),4),()=>{sPurr();return true},niche(rnd(40,90)),()=>{S.hy=null;return true},pose('loaf',1.6,2.2),pose('sit',1.2,3)]:[pose('loaf',6,3)])]],
 humVentre:['dort sur le ventre de son humain',()=>surC()?.2+N.fatigue*.8+Hu.lien*.2:0,220,()=>[...toPerch('sofa',[1.3,1.72]),lazy(()=>surC()?[...nest(),pose('loaf',rnd(5,9),2.4),pose('curl',rnd(25,55),1.5),pose('loaf',1.5,2)]:[pose('loaf',5,3)])]],
 humJambes:['s’installe sur ses jambes',()=>surC()?.18+N.fatigue*.5:0,240,()=>[...toPerch('sofa',[-.4,1.72]),pose('sit',1.4,3),face2(-Math.PI/2),pose('loaf',rnd(12,25),2.2),pose('chin',rnd(10,20),1.6)]],
 humGenoux:['monte sur ses genoux',()=>la()&&Hu.et=='assis'&&!Hu.gl?.35+N.calin*.8+N.fatigue*.4:0,150,()=>[lazy(()=>toPerch('sofa',[Hu.x<1?.9:1.7,1.7])),lazy(()=>Hu.et!='assis'?[]:[go(clamp(Hu.x,-.7,3.1),1.62,.55),regH(2),pose('sit',1,3),pose('knead',rnd(2,4),4),turn_(rnd(1.2,1.9)),()=>{Hu.car=9;sPurr();return true},pose('loaf',rnd(9,16),2.3),pose('curl',rnd(20,45),1.5),pose('loaf',1.6,2)]),sat('calin',.45),sat('fatigue',.15)]],
 humReveil:['réveille son humain à coups de patte',()=>surC()&&(Hu.dort||N.faim>.45)?.3+N.faim*1.1+(hour()>5.5&&hour()<9.5?.6:0):0,190,()=>[...toPerch('sofa',[1.2,1.72]),lazy(()=>surC()?[go(2.65,1.75,.55),face2(Math.PI/2),pose('sit',2.2,3),regH(6),()=>{meow('Mia ?',1.2,.3);return true},pose('sit',2.4,3),...[0,1,2].flatMap(()=>[hit(()=>{Hu.cl_=.2;if(Math.random()<.5)hdit(pick(['Mmmh…','Boba… il est tôt','Encore cinq minutes','Tu as volé mon sommeil','Aïe']),1.6)},'bat',.2),pose('sit',rnd(1,2),4)]),()=>{meow('MIAOU !',1,.8);Hu.dort=0;Hu.dem=1;mem.dmd=mem.t;hdit('D’accord, d’accord…',2);return true},pose('sit',2,3),()=>{if(Hu.doing!='gamelle')hstart('gamelle');return true},pose('sit',2,3)]:[])]],
 humDescend:['se lève à contrecœur',()=>0,1,()=>[()=>{S.hy=null;meow('Mrrou…',.9,.35);return true},pose('sit',.7,5),...toFloor(),pose('bow',1.6,3),faceH(),pose('sit',2,4)]],
 humCaresse:['se fait caresser',()=>0,1,()=>[...toFloor(),faceH(),()=>{meow('Mrrp',1.25,.3);return true},(()=>{let t=0;return dt=>{t+=dt;S.want=0;S.pose=t%7<4?'pet':'stand';S.k=3;return t>11||t>2&&Hu.car<-1.5}})(),pose('rub',1.2,3.5),pose('sit',2,4),sat('calin',.5)]],
 humFrotte:['se frotte contre ses jambes',()=>la()&&Hu.et=='debout'&&rm(Hu.x,Hu.z)==rm()?.4+N.calin*.7+Hu.lien*.25+Hu.dem*.3:0,70,()=>[...toFloor(),versH(1.15,1.5),()=>{meow('Mrrp !',1.3,.28);sPurr();return true},(()=>{let a=null,s=Math.random()<.5?1:-1,t=0;return dt=>{t+=dt;if(Hu.et!='debout'||distHC()>3){S.want=0;return true}a??=Math.atan2(S.x-Hu.x,S.z-Hu.z);a+=s*dt*.85;const R_=.82,x=Hu.x+Math.sin(a+s*.35)*R_,z=Hu.z+Math.cos(a+s*.35)*R_;S.pose='jamH';S.k=3.4;S.want=.72;S.tr=clamp(ad(Math.atan2(x-S.x,z-S.z)-S.yaw)*3.6,-2.6,2.6);S.hd=-s*.3;if(t>8.5){S.want=0;return true}return false}})(),faceH(),regH(4),pose('sit',3,4),()=>{if(Hu.et=='debout'&&Hu.v<.1&&Math.random()<.6&&Hu.plan.length<3)hstart('calin');return true},sat('calin',.2)]],
 humSuit:['suit son humain partout',()=>la()&&Hu.et=='debout'&&Hu.v>.5?.55+Hu.lien*.4+N.faim*.3:0,60,()=>[...toFloor(),(()=>{let t=0,p=0,w=null;return dt=>{t+=dt;S.want=0;const d=distHC();if(Hu.et!='debout'||t>16||d<2.6&&Hu.v<.1&&t>3)return true;if(d>2.3&&(p-=dt)<0){p=.9;const a=Math.atan2(S.x-Hu.x,S.z-Hu.z),q=path(Hu.x+Math.sin(a)*1.7,Hu.z+Math.cos(a)*1.7);w=q&&q.length?walkTo(q,d>5?2.3:1.55):null}if(w&&d>1.9)w(dt);else{S.pose='stand';S.k=5}return false}})(),faceH(),pose('sit',3,4)]],
 humReclame:['réclame à son humain',()=>la()&&(food<.1||N.faim>.55)?.45+N.faim*1.2+(mem.dresse?Math.min(.35,mem.dresse*.07):0):0,75,()=>{const L=Hu.ins=Math.min(3,(Hu.ins||0)+1);mem.dmd=mem.t;const c=[...toFloor(),versH(1.5,1.6),faceH(),regH(8),pose('sit',2.5,4)];if(L==1)return[...c,regH(4),pose('sit',4,3),()=>{meow('Mia ?',1.15,.35);Hu.dem=Math.max(Hu.dem,.35);return true},pose('sit',3,3)];if(L==2)return[...c,...[1.05,1,.93].flatMap(p=>[()=>{meow('Miaaou !',p,.7);Hu.dem=Math.min(1,Hu.dem+.25);return true},pose('sit',1.8,4)]),go(-14.6,6.3,1.6),pose('sit',2,4)];return[...c,...(Hu.et=='couche'?[()=>{mem.next='humReveil';return true}]:[()=>{meow('MRRRAOU !',.85,.95);Hu.dem=1;return true},pose('stalk',1,5),versH(.75,2.2),hit(()=>{hdit(pick(['Aïe ! Mes chevilles !','Hé !']),1.5)},'bat',.2),dash(1,3.2)]),pose('sit',2,4)]}],
 humPieds:['attaque ses pieds',()=>la()&&N.jeu>.35?(surC()?.3:Hu.et=='debout'&&Hu.v>.4?.4:0)*(.5+N.jeu)*v_()*1.3:0,170,()=>Hu.et=='couche'?[...toPerch('sofa',[0,1.72]),face2(-Math.PI/2),pose('stalk',rnd(1.4,2.6),5),...snap(4,()=>[hit(()=>{HP.couche.aL[0]=-72+rnd(-25,25);if(Math.random()<.4)hdit(pick(['Mes orteils !','Aïe !','Boba !']),1.2)},'bat',.18),pose('crouch',rnd(.2,.6),7)]),pose('sit',2.4,4),sat('jeu',.35)]:[...toFloor(),pose('stalk',1.4,5),versH(.8,2.6),hit(()=>{hdit(pick(['Hé !','Ma chaussette !']),1.2)},'bat',.16),hit(()=>0,'bat',.16),dash(1,3.4),pose('sit',2,4),sat('jeu',.4)]],
 humTel:['est jalouse de son téléphone',()=>surC()&&Hu.phone?.5+N.calin*.8:0,140,()=>[...toPerch('sofa',[1.4,1.72]),lazy(()=>surC()?[go(2.5,1.75,.6),face2(Math.PI/2),regH(3),pose('sit',1.4,4),hit(()=>{Hu.phone=0;hdit(pick(['Hé, mon téléphone !','OK, j’arrête','Tu veux de l’attention ?']),2)},'bat',.2),()=>{Hu.car=8;sPurr();return true},pose('pet',5,3),pose('loaf',rnd(8,14),2.2)]:[]),sat('calin',.35)]],
 humAttente:['attend son retour devant la porte',()=>la()?0:.35+Hu.lien*.7,90,()=>[...toFloor(),go(-23.6,6,1.1),face2(-Math.PI/2),pose('sit',4,3),()=>{meow('Miaou ?',1.05,.6);return true},pose('sit',rnd(5,9),3),pose('loaf',rnd(8,20),2.2)]],
 humAccueil:['court accueillir son humain',()=>0,1,()=>[...toFloor(),pose('alert2',.35,8),go(-22.4,6,2.7),face2(-Math.PI/2),pose('sit',.8,5),()=>{meow('Miaou !',1.2,.6);return true},(()=>{let t=0;return dt=>{S.want=0;S.pose='stand';S.k=5;return(t+=dt)>6||la()}})(),()=>{meow('Mrrraou !',1.1,.7);return true},lazy(()=>la()?B.humFrotte[3]():[pose('sit',3,4)])]],
 humFixe:['fixe son humain sans cligner',()=>la()&&rm(Hu.x,Hu.z)==rm()?.16+Hu.dem*.3:0,200,()=>[...toFloor(),versH(2.4,1),faceH(),regH(12),pose('sit',rnd(8,14),3),()=>{if(Math.random()<.5)hdit(pick(['Quoi ?','Pourquoi tu me regardes comme ça ?','…Oui ?','J’ai fait quelque chose ?']),2.2);return true},regH(5),pose('slow',1.8,2),pose('sit',3,3),sat('calin',.1)]],
 // ---------- la couverture
 plaid:['traîne sa couverture jusqu’à son coin',()=>!PLD.pin?.22+N.fatigue*.7+N.calin*.25-(surPlaid()?.4:0):0,230,()=>trainer_(nidPlaid())],
 plaidDort:['dort sur sa couverture',()=>!PLD.pin&&PLD.c.y<1?.3+N.fatigue*1.1:0,170,()=>[...toFloor(),...surCouv()]],
 plaidPetrit:['pétrit sa couverture en la tétant',()=>!PLD.pin&&PLD.c.y<1?.2+N.calin*.6:0,200,()=>[...toFloor(),lazy(()=>[go(PLD.c.x,PLD.c.z,.8)]),()=>{sPurr();say('ronron',2);return true},pose('knead',rnd(8,14),4),()=>{sPurr();return true},pose('knead',4,4),pose('loaf',rnd(6,12),2.2),sat('calin',.4)]],
 plaidCache:['se bagarre avec la couverture',()=>!PLD.pin&&PLD.c.y<1?N.jeu*.85*v_():0,190,()=>[...toFloor(),lazy(()=>{const a=Math.atan2(S.x-PLD.c.x,S.z-PLD.c.z);return[go(PLD.c.x+Math.sin(a)*2.4,PLD.c.z+Math.cos(a)*2.4,1.3),lazy(()=>[face2(dirTo([S.x,S.z],[PLD.c.x,PLD.c.z]))])]}),pose('stalk',rnd(1,2),5),lazy(()=>[go(PLD.c.x,PLD.c.z,3,'run')]),...snap(5,()=>[hit(()=>{plSec(1.6)},'bat',.16),pose('crouch',rnd(.2,.5),8)]),pose('onback',rnd(2,4),5),...shake_(),pose('sit',2,4),sat('jeu',.45)]],
 // ---------- manies
 enterre:['gratte le sol autour de sa gamelle',()=>mem.t-(mem.last.croquettes??-999)<60?.7:0,120,()=>[...toFloor(),lazy(()=>{const b=bowl1.b.position;return[go(b.x+.5,b.z+1.05,.9),lazy(()=>[face2(dirTo([S.x,S.z],[b.x,b.z]))]),...sniff(1),...dig(4,'#8a7a66'),...sniff(.8),...dig(3,'#8a7a66'),pose('sit',1.5,4)]})]],
 tresor:['rapporte ses jouets à sa cachette',()=>loose().length>1?.2+N.jeu*.35+N.curio*.2:0,320,()=>{const q=mem.tres||=pick([[-4.0,5.2],[3.0,7.1],[-7.6,-5.6]]);return[...loose().slice(0,3).flatMap((d,i)=>[...fetch_(d),go(q[0]+(i-1)*.25,q[1],1.15),pose('eat',.4,7),drop(),$w(.35)]),lazy(()=>[go(q[0]+Math.sign(-3-q[0]||1)*1.3,q[1]-.6,.8),lazy(()=>[face2(dirTo([S.x,S.z],q))]),pose('sit',4,3),pose('groom',3,4)]),sat('jeu',.3),sat('curio',.2)]}],
 fantome:['suit des yeux quelque chose d’invisible',()=>.1+(nuit()?.35:0)+N.curio*.15,260,()=>{const q=RB[rm()||'s'],x=pick([q[0]+.6,q[1]-.6]),z=pick([q[2]+.6,q[3]-.6]),r=(a,b,y,t)=>()=>{S.att={x:a,y,z:b,t};return true};return[...toFloor(),pose('alert2',.8,8),lazy(()=>[face2(dirTo([S.x,S.z],[x,z]))]),r(x,z,6.5,4),pose('sit',3.5,3),r(lerp(x,S.x,.4),z,6,3),pose('alert2',2.4,4),r(lerp(x,S.x,.7),lerp(z,S.z,.4),4.5,3),pose('crouch',2.2,4),...(Math.random()<.5?[()=>{S.startle=.7;S.sv=-1.5;return true},dash(2,3.4),pose('sit',3,4)]:[pose('stalk',2,3),pose('sit',2.5,3),pose('groom',2.5,4)])]}],
 inspection:['fait son inspection du soir, toujours dans le même ordre',()=>hour()>19||hour()<3?.35:.06,420,()=>[...toFloor(),go(-24,6,1.3),...sniff(1.4),go(-14,6.2,1.3),...sniff(1.2),go(-.4,6.6,1.3),pose('alert2',1.8,4),go(-3.6,-18.6,1.3),pose('alert2',1.6,4),()=>{meow('Mrrp.',1.1,.25);return true},pose('sit',2.5,4),sat('curio',.4)]],
 coinFavori:['retourne à sa place du moment',()=>.2+N.fatigue*.75,170,()=>{if(!mem.fav||mem.t-(mem.favT??0)>1500&&Math.random()<.3){mem.fav=pick(['dossier','chaise','brun','bed','evier','vanity','etagere','accG']);mem.favT=mem.t}return[...toPerch(mem.fav),...(Math.random()<.5?nest().slice(-1):[]),pose('sit',1.4,3),pose('loaf',rnd(5,9),2.3),pose(mem.fav=='dossier'||mem.fav=='accG'?'loaf':'curl',rnd(24,50),1.5),pose('loaf',1.6,2),sat('fatigue',.35)]}],
 concert:['chante la nuit, un jouet dans la gueule',()=>nuit()&&loose().length?.5:0,300,()=>{const d=pick(loose())||dBall;return[...fetch_(d),...[0,1,2].flatMap(()=>[lazy(()=>[go(...rndFloor(pick(['s','k','h','b'])),1.1)]),()=>{meow('Mrrraaaou…',.78,.9);if(la()&&Math.random()<.5)hdit(pick(['Boba… chut…','Il est trois heures…']),2.2);return true},pose('stand',.8,5)]),drop(),pose('sit',3,4)]}]});
// attraper la couverture, tirer dessus, l'emmener
const plSec=v=>{const c=PLD.c;for(let k=0;k<PLD.p.length;k+=3){const d=Math.hypot(PLD.p[k]-S.x-Math.sin(S.yaw)*.7,PLD.p[k+2]-S.z-Math.cos(S.yaw)*.7);if(d<.8){PLD.q[k]-=rnd(-.05,.05)*v;PLD.q[k+1]-=.05*v*(1-d/.8);PLD.q[k+2]-=rnd(-.05,.05)*v}}PLD.sleep=0;snd((c,t)=>noise(c,t,.09,420,.7,.14))};
const prendPl=R_=>()=>{const b=PLD.bord(gueule(),R_);if(b&&!S.hold){PLD.prend(b,V(b.x,b.y,b.z));PLD.qui='c';S.pl=1;S.plt=0;snd((c,t)=>noise(c,t,.1,500,.7,.15))}return true},posePl=()=>{if(S.pl){S.pl=0;if(PLD.qui=='c')PLD.lache();mem.plT=mem.t}return true};
const nidPlaid=()=>{const L=[['rad',-4.6,6.2],['tele',1.4,-3.5],['fen',-.6,6.2],['ch',-2.8,-19.8],['cui',-12.8,6.2],['lui',2.2,-.25],['ent',-20.4,5.8]].filter(q=>free[cellRaw(q[1],q[2])]);if(mem.nid&&Math.random()<.6){const n=L.find(q=>q[0]==mem.nid);if(n)return n}const n=pick(L.filter(q=>Math.hypot(q[1]-PLD.c.x,q[2]-PLD.c.z)>3));if(n)mem.nid=n[0];return n||L[0]};
const surCouv=()=>[lazy(()=>[go(PLD.c.x,PLD.c.z,.75)]),...sniff(1),()=>{PLD.etale(4);return true},pose('knead',rnd(4.5,6.5),4),lazy(()=>[face2(S.yaw+2),face2(S.yaw+4),face2(S.yaw+6)]),()=>{sPurr();return true},pose('loaf',rnd(3,6),2.3),pose('curl',rnd(30,65),1.5),pose('loaf',1.6,2),sat('fatigue',.5),sat('calin',.2)];
const trainer_=q=>[...(PLD.c.y>1.2?[...toPerch('sofa',[-.6,1.75]),lazy(()=>[face2(dirTo([S.x,S.z],[PLD.c.x,PLD.c.z]))])]:[...toFloor(),lazy(()=>{const a=Math.atan2(S.x-PLD.c.x,S.z-PLD.c.z),b=PLD.bord(V(S.x,.1,S.z),99);return[go(b.x+Math.sin(a)*.95,b.z+Math.cos(a)*.95,1.2),lazy(()=>[face2(dirTo([S.x,S.z],[b.x,b.z]))])]})]),...sniff(1.2),pose('eat',.5,6),prendPl(2.6),pose('tugPl',rnd(.8,1.5),6),lazy(()=>S.pl?[...toFloor(),pose('stand',.5,5),lazy(()=>[go(q[1],q[2],.95)]),lazy(()=>S.pl?[go(S.x+Math.sin(S.yaw)*.9,S.z+Math.cos(S.yaw)*.9,.7)]:[]),pose('eat',.4,6),posePl,()=>{meow('Mrrp !',1.2,.3);return true},pose('sit',1.2,4),...surCouv()]:[pose('sit',2,4)])];
Object.assign(poses,{tugPl:P({hy:.66,hz:-.62,hU:-4,sU:-8,cU:-10,nU:-14,dU:4,flz:.72,frz:.6,hlz:-.5,hrz:-.62,m:.35,tU:20,tC:4,lid:.2})});
/* ---------- Routines : un fil conducteur selon l'heure, que les événements peuvent interrompre ---------- */
const ROUT=[['matin',5.5,10.5,['humReveil','etirer','humSuit','croquettes','enterre','toilette','fenetre','boire']],['midi',11,16,['patrouille','plaid','coinFavori','etirer','griffer']],['soir',16.5,20.5,['humAttente','griffer','folie','humReclame','croquettes','enterre','toilette']],['veillée',20.5,24,['inspection','teleCanape','humGenoux','humCalin','plaidDort']],['nuit',0,5.5,['humVentre','fantome','concert','folie','humCalin']]];
let rout=null;const routine=()=>{const h=hour(),r=ROUT.find(q=>h>=q[1]&&h<q[2]);if(!r)return null;if(!rout||rout.n!=r[0])rout={n:r[0],i:0,t:mem.t};if(rout.i>=r[3].length){if(mem.t-rout.t<900)return null;rout.i=0;rout.t=mem.t}const k=r[3][rout.i++];if(!B[k]||mem.t-(mem.last[k]??-999)<80)return null;const f=B[k][1]();return f>0?k:null};
const vieLire=()=>{try{const m=JSON.parse(localStorage.getItem('boba-vie')||'null');if(m){PERS[0].Hu.lien=clamp(m.l??.6,.1,1);PERS[1].Hu.lien=clamp(m.l1??.75,.1,1);mem.nid=m.n;mem.fav=m.f;mem.tres=m.t;mem.dresse=m.d||0}}catch{}};vieLire();
// quand elle est sur lui : quelques cadrages choisis, qui se relaient
const PLN={buste:[[1.5,4.9,1.3,40],[2.5,4.7,-.8,34],[1.0,4.5,.2,34],[3.0,5.9,.4,34]],couche:[[2.0,5.7,-.7,38],[.5,5.0,-.9,36],[3.6,6.3,.2,36],[1.4,4.3,-1.5,30],[-1.2,4.9,.6,34]],assis:[[-1.7,4.6,-2.2,38],[1.9,5.0,-2.0,38],[.2,3.9,-3.0,34]]};
// chaque patte, et le ventre quand elle est couchée, laisse sa propre marque dans la matière
const PK=['fL','fR','hL','hR'],contact=dt=>{const sf=S.on&&perch[S.on].soft&&!S.duv,lo=1-clamp((cur.hy-.25)/.4,0,1),P_=patA.value,D_=dent.value;['fpL','fpR','hpL','hpR','chest','hips'].forEach((n,i)=>{const v=P_[i],ve=i>3;let d=0,x=0,z=0;
  if(ve){const p=cat.localToWorld(bone(n).position.clone());x=p.x;z=p.z;if(sf&&!S.air)d=lo*.055}
  else{const m=FT[PK[i]]?.m;if(m){x=m.x;z=m.z;
   // profondeur exacte du creux : le tissu vient toucher le coussinet, ni au-dessus ni au travers
   if(sf&&!S.air){const q=Math.hypot(x-D_.x,z-D_.z);let s=D_.w*(Math.exp(-q*q*1.6)-.12*Math.exp(-((q-1.5)**2)*4));for(let j=0;j<6;j++)if(j!=i){const e=((x-P_[j].x)**2+(z-P_[j].y)**2)/(P_[j].w**2);if(e<9)s+=P_[j].z*(Math.exp(-e)-.22*Math.exp(-((Math.sqrt(e)-1.9)**2)*3))}d=clamp(S.y+(S.lw||0)+.006-(m.y-.05)-s,0,.13)}}}
  const k=1-Math.exp(-dt*(d>v.z?22:3));v.z+=(d-v.z)*k;if(d>.004||v.z<.002){v.x=x;v.y=z}v.w=ve?.38:.16});
 const la_=lo>.5&&!S.air;PEAU.sol=la_&&!(cur.dr>.1)&&S.on!='bras'&&S.hy==null&&!S.flow?(sf?-.04:0):-9;uni.uSol.value+=((la_?S.y+(sf?-.03:0):S.y-1)-uni.uSol.value)*(1-Math.exp(-dt*6));
 {const d=auBord()?1:0,fs=Math.max(FEN.s.o*(1-smoothstep(Math.hypot(clamp(S.x,-2,1.8)-S.x,9.1-S.z),.6,4.2)),FEN.k.o*(1-smoothstep(Math.hypot(clamp(S.x,-14.8,-11.7)-S.x,8-S.z),.6,4.2))),fb=FEN.b.o*(1-smoothstep(Math.hypot(clamp(S.x,-5.4,-1.9)-S.x,-23.8-S.z),.6,4.2)),f=d?.3+.7*rafale(now):.45*Math.max(fs,fb)*rafale(now),q=uni.uVt.value,z=d?(auBord()!='b'?-.35:.35):fs>fb?-1:1,x=d?.9:.2,w=V(x-S.vx*.12,-.15,z-S.vz*.12).applyAxisAngle(V(0,1,0),-S.yaw);q.x=w.x;q.y=w.y;q.z=w.z;q.w+=(clamp(f+.06*S.v,0,1)*.8-q.w)*(1-Math.exp(-dt*5))}
 const n_=S.trou?smoothstep(-S.x,15.05,15.95):0;uni.uOmb.value=1-.72*n_;eyeU.ecl.value=n_*n_*(.4+.35*Math.sin(t_c+=dt*.7)**2)};let t_c=0;
let vsv=0,plt=0,pli=0;function vieTick(dt,t){tous(()=>humTick(dt,t));vie2(dt,t);qui(par);contact(dt);
 if(surLui()&&!Hu.gl&&S.v<.15&&!S.air&&!ctl()&&!LIB.on){if((plt-=dt)<0){const L=PLN[doing=='humCalin'&&S.hy!=null&&S.pose[0]=='b'?'buste':Hu.et];if(L){pli=plt<-50?0:(pli+1+(Math.random()*(L.length-1)|0))%L.length;const q=L[doing=='humCalin'&&!pli?0:pli],o=Hu.et=='assis'?Hu.x:0;vue(q[0]+o,q[1],q[2],q[3],.14)();S.vl=1;plt=rnd(11,17)}}}else if(S.vl){S.vl=0;S.vue=null;plt=0}
 if(S.hy!=null&&(plan[0]&&doing!='humCalin'||S.on!='sofa'))S.hy=null;if(S.pl){S.plt+=dt;if(!PLD.pin||PLD.qui!='c'){S.pl=0}else{const g=gueule();g.y-=.02;PLD.pin.v.lerp(g,1-Math.exp(-dt*18));S.mouth=Math.max(S.mouth,.05);S.want*=.86}}
 const near=Math.hypot(S.x-PLD.c.x,S.z-PLD.c.z)<4,mvC=S.v+Math.abs(S.turn)*.3+(S.air?1:0)+((S.pt_=S.pose!=S.pp_?(S.pp_=S.pose,.7):Math.max(0,(S.pt_||0)-dt))>0?.2:0),sph=near?catB.filter(c=>['chest','spine','hips','head','neck','fpL','fpR','hmL','hmR'].includes(c.n)&&!(S.pl&&['head','neck'].includes(c.n))).map(c=>[c.b.position.x,c.b.position.y,c.b.position.z,c.r*.92,S.y<=PLD.c.y+.4,mvC]):[];
 tous(()=>{if(Hu.et=='debout'&&Math.hypot(Hu.x-PLD.c.x,Hu.z-PLD.c.z)<4)for(const n of['ftL','ftR']){const p=hw(n);sph.push([p.x,.14,p.z,.2,1,Hu.v])}});PLD.tick(dt,sph);
 if((vsv+=dt)>20){vsv=0;try{localStorage.setItem('boba-vie',JSON.stringify({l:PERS[0].Hu.lien,l1:PERS[1].Hu.lien,n:mem.nid,f:mem.fav,t:mem.tres,d:mem.dresse}))}catch{}}}
// sous les meubles de la cuisine : elle entre par le trou entre la plinthe et le lave-linge, guette, puis ressort à plat ventre
const TR_=[-14.35,3.62],TRI=[-16.05,1.75],ramp=(x,z,sp,T=7)=>{let n=0;return dt=>{const dx=x-S.x,dz=z-S.z,d=Math.hypot(dx,dz);if(d<.09||(n+=dt)>T){S.want=0;S.tr=0;return true}const e=ad(Math.atan2(dx,dz)-S.yaw);S.tr=clamp(e*4.5,-2.6,2.6);S.want=Math.abs(e)>.7?.12:sp*Math.min(1,.35+d*1.2);S.pose='crawl';S.k=6;return false}};
const sortTrou=()=>S.trou?[ramp(-15.35,2.72,.85),ramp(...TR_,.95),()=>{S.trou=0;if(!floorOK(S.x,S.z)){const q=cell(S.x,S.z);S.x=wx(q%GR.w);S.z=wz(q/GR.w|0)}return true}]:[];
Object.assign(B,{sousEvier:['se cache sous les meubles de la cuisine',()=>.22+N.curio*.4+(la()?.08:0),280,()=>{const D_=Math.atan2(TR_[0]-TRI[0],TR_[1]-TRI[1]);return[...toFloor(),go(...TR_,1.1),face2(D_+Math.PI),pose('peek',1.4,4),vue(-12.95,.95,5.0,30,.3),()=>{S.trou=1;return true},ramp(-15.35,2.72,.6),ramp(...TRI,.6),turn_(D_),pose('chin',rnd(3,5),3),()=>{if(la()&&rm(Hu.x,Hu.z)==rm()&&Math.random()<.6)hdit(pick(['Boba ? Tu es où ?','Je vois tes yeux…','Encore sous l’évier…']),2.4);return true},pose('chin',rnd(4,9),3),
 ()=>{S.att={x:-13.3,y:.35,z:5,t:9};return true},ramp(-15.62,2.36,.4),pose('crawl',rnd(1.6,3.2),3),vue(-12.7,1.25,5.7,34,.2),lazy(sortTrou),pose('stand',.5,5),...shake_(),()=>{S.vue=null;return true},pose('bow',1.8,3),go(-14.2,6.0,1.05),...sniff(1.6),pose('stand',rnd(2.5,5),4),sat('curio',.45)]}]});
// au lancement : la scène de la vidéo
const debutVie=()=>{debut2();if(Hu.et!='couche')return;plt=-99;Hu.plan=[hpose('couche',3),...tph(9),hpose('couche',26),...tph(8),hpose('coucheG',14)];Hu.pn='couche';Hu.doing='couche';Hu.last.couche=0;Object.assign(S,{on:'sofa',x:2.1,z:2.2,y:SY+1,yaw:Math.PI/2,pose:'buste',air:0});for(const k in cur)cur[k]=poses.buste[k]??cur[k];doing='humCalin';mem.last.humCalin=0;plan=[niche(44,1),()=>{S.hy=null;return true},pose('loaf',2,2.2),pose('sit',1.4,3),pose('yawn',1.4,4)]};
for(const n of['buste','busteD','joueH','jamH','tugPl'])for(const k in poses.sit)poses[n][k]??=0;

/* ---------- La vie à trois : Boba, lui et elle ---------- */
const dec_=(o,dy)=>{const q={...o};for(const k of['p','hL','hR','fL','fR'])q[k]=[o[k][0],o[k][1]+dy,o[k][2]];return q};
HP.lit=dec_(HP.couche,BY-SY-.12);Object.assign(HP.lit,{p:[0,BY-.03,0],r:[-86,0,0],fL:[.24,BY-.3,3.3],fR:[-.24,BY-.3,3.26],kL:[.1,1,0],kR:[-.1,1,0],aL:[-8,6,0],aR:[-6,-6,0],hL:[.74,BY-.02,-.12],hR:[-.76,BY-.02,-.08]});HP.litG={...HP.lit,h:[10,-26,0],hL:[.24,BY+.4,-.6],fL:[.3,BY-.3,3.2]};
HP.bord={...HP.assis,p:[0,BY+.4,-2.05],hL:[.6,BY+.95,-.85],hR:[-.6,BY+.95,-.85],fL:[.4,.33,-.42],fR:[-.4,.33,-.3]};
HP.bureau={...HP.assis,p:[0,SY+.4,-.1],r:[2,0,0],s:[4,0,0],c:[8,0,0],h:[4,0,0],hL:[.45,3.2,1.5],hR:[-.45,3.2,1.5],dL:[-.1,-.15,1],dR:[.1,-.15,1],fL:[.4,.33,1.5],fR:[-.42,.33,1.25],kL:[.2,1,.6],kR:[-.2,1,.6],aL:[0,8,0],aR:[0,-8,0]};
HP.fauteuil={...HP.bureau,p:[0,SY+.36,-.3],r:[-14,0,0],s:[2,0,0],c:[4,0,0],n:[6,0,0],h:[16,0,0],hL:[.42,3.35,1.0],hR:[-.42,3.35,1.0],fL:[.34,.33,1.75],fR:[-.36,.33,1.5]};
const vapT=tex(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(.5,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
const VAP=(()=>{const L=Array.from({length:7},(_,i)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:vapT,color:'#e6e9ec',transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);return{m,u:i/7,a:i*2.4}});return{on:0,tick(dt){this.on=Math.max(0,this.on-dt);this.k=(this.k||0)+((this.on>0?1:0)-(this.k||0))*(1-Math.exp(-dt*1.2));for(const p of L){p.m.visible=this.k>.02;if(!p.m.visible)continue;p.u=(p.u+dt*.3)%1;const u=p.u;p.m.position.set(-14.05+Math.sin(p.a+u*4)*(.06+.14*u),CY+.15+u*1.5,1.35+Math.cos(p.a+u*3)*(.06+.12*u));p.m.scale.setScalar(.35+u*.95);p.m.material.opacity=.22*this.k*Math.sin(u*Math.PI)}}}})();
const hwA=()=>avec(1-qI,()=>hw('hea',0,.35,.2)),memeP=()=>{const o=aut();return o.et!='dehors'&&Hu.et!='dehors'&&rm(o.x,o.z)==rm(Hu.x,Hu.z)};
// gestes propres à chaque activité
const gestes2=(A,t,dt)=>{
 if(Hu.et=='bureau'&&!Hu.gl){const tp=Hu.tape&&S.on!='desk'&&!Hu.phone,m=Math.sin(t*.37)>.55,k=(x,y,z)=>{const l=hloc(V(x,y,z));return[l.x,l.y,l.z]};const y=DY+.24;A.hL=k(3.98,y+(tp?.02*Math.max(0,Math.sin(t*13)):0),7.08+.05*Math.sin(t*2.1));A.hR=m?k(4.12,y-.02,8.28+.03*Math.sin(t*3)):k(3.98,y+(tp?.02*Math.max(0,Math.sin(t*15+2)):0),7.56+.05*Math.sin(t*1.7));A.dL=[.05,-.22,1];A.dR=[-.05,-.22,1];A.pL=A.pR=[0,-1,-.1];A.cu=.45;A.yy=-4;A.h=[A.h[0]+2,-6+4*Math.sin(t*.3),0];
  if(tp&&(Hu.tk=(Hu.tk||0)-dt)<0&&!m){Hu.tk=rnd(.07,.22);snd((c,q)=>noise(c,q,.018,2600+Math.random()*900,3,.035*clamp(1.4-cam.position.distanceTo(HUM.G.position)/12,0,1)))}}
 if(Hu.livre){const w=.03*Math.sin(t*.8);A.hL=[.36,A.hL[1]+w,A.hL[2]];A.hR=[-.36,A.hR[1]+w,A.hR[2]];A.dL=[-.12,.35,.9];A.dR=[.12,.35,.9];A.pL=[-.35,.9,-.35];A.pR=[.35,.9,-.35];A.cu=.35;A.h=[24,8*Math.sin(t*.45),0];A.yy=-8;A.yx=7*Math.sin(t*1.3)}
 if(Hu.cuit){A.hR=[-.3+.13*Math.cos(t*3.2),4.05,1.55+.12*Math.sin(t*3.2)];A.dR=[.1,-.55,.8];A.pR=[.8,-.4,.1];A.cu=.8;A.hL=[.62,3.75,.95];A.dL=[-.3,-.2,1];A.pL=[0,-1,0];A.h[0]+=20;A.s[0]+=4;VAP.on=1.2}
 if(Hu.linge){const b=.02*Math.sin(t*2.2);A.hL=[.33,4.0+b,1.02];A.hR=[-.33,4.0+b,1.02];A.dL=[-.6,.1,.8];A.dR=[.6,.1,.8];A.pL=[.1,1,-.1];A.pR=[-.1,1,-.1];A.eL=[1,-.9,-.1];A.eR=[-1,-.9,-.1];A.cu=.5;Hu.kh=9}
 if(Hu.photo){A.hR=[-.3,5.05,1.3];A.dR=[.15,1,.1];A.pR=[.3,.22,-1];A.eR=[-1,-.8,.1];A.cu=.14;A.h[0]+=6}
 // elle est dans les bras, sur le dos comme un bébé (d'après la vidéo)
 if(Hu.porte){const b=.03*Math.sin(t*1.25),q=.05*Math.sin(t*.7);if(Hu.pt==null){Hu.pt=0;Hu.pg=hloc(V(S.x,S.y+.55,S.z))}Hu.pt+=dt;
  const u=mj(Hu.pt,.55,2.1),w=Hu.pw=mj(Hu.pt,1.75,3.1),m=V(lerp(Hu.pg.x,-.12,u),lerp(Hu.pg.y,4.62,u),lerp(Hu.pg.z,1.18,u)+.1*Math.sin(Math.PI*u)),mix=(k,a,c)=>{A[k]=a.map((x,i)=>lerp(x,c[i],w))},ec=lerp(.34,.2,mj(Hu.pt,.05,.5));
  mix('hL',[m.x+ec,m.y,m.z],[-.02,4.42+b,1.24]);mix('hR',[m.x-ec,m.y-.04,m.z],[-.6,4.2+b,1.02]);mix('dL',[-.25,-.35,1],[-1,.02,.12]);mix('dR',[.25,-.35,1],[.95,.12,.35]);mix('pL',[-1,.25,-.2],[0,.35,-1]);mix('pR',[1,.25,-.2],[-.1,1,-.25]);mix('eL',[.7,-.5,-.5],[1,-.75,.05]);mix('eR',[-.7,-.5,-.5],[-1,-.7,-.1]);A.cu=lerp(.12,.3,w);
  if(Hu.pt>1.9){A.r=[lerp(A.r[0],-4,w),q*40,0];A.c[0]-=3*w}Hu.bis=(Hu.bis??3)-dt;const bi=Hu.bis<0?Math.sin(Math.min(1,-Hu.bis/1.7)*Math.PI):0;if(Hu.bis<-1.7)Hu.bis=rnd(6,12);if(Hu.pt>1.2){const k=mj(Hu.pt,1.2,2.6);A.h=[lerp(A.h[0],22+20*bi,k),lerp(A.h[1],26+60*q,k),-6*k];A.n=[lerp(A.n[0],8+10*bi,k),8*k,0]}A.yy=-6;A.sm=1;Hu.kh=lerp(11,5,w)}else{Hu.pk=0;Hu.pt=null;Hu.pw=0}};
const poseLivre=()=>{HUM.liv.visible=!!Hu.livre;if(Hu.livre){const a=HB('fiL').position,b=HB('fiR').position,p=a.clone().lerp(b,.5);p.y+=.07;const e=HB('hea').position.clone().sub(p).normalize(),x=V(1,0,0),y=e.clone().addScaledVector(x,-e.x).normalize();HUM.liv.position.copy(p);HUM.liv.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y)))}};
/* --- dans les bras : un perchoir qui se déplace avec la personne --- */
const brasP=()=>HUM.G.localToWorld(V(-.16,4.42+.03*Math.sin(now*1.25),.86)),solDev=()=>{for(const a of[0,.6,-.6,1.2,-1.2,2])for(const d of[1.5,1.9]){const x=Hu.x+Math.sin(Hu.yaw+a)*d,z=Hu.z+Math.cos(Hu.yaw+a)*d;if(free[cellRaw(x,z)])return[x,z]}const c=cell(Hu.x,Hu.z);return[wx(c%GR.w),wz(c/GR.w|0)]};
Object.defineProperty(perch,'bras',{enumerable:false,value:{get y(){return S.y},box:[0,0,0,0,0,0],get area(){return[S.x,S.x,S.z,S.z]},f:()=>{const p=solDev();return{f:p,t:p}},get spots(){return[[S.x,S.z]]}}});
const descBras=()=>S.on=='bras'?[lazy(()=>{const p=solDev();return[jump(p[0],0,p[1],null,.25)]}),()=>{tous(h=>{h.porte=0});return true}]:[];
Object.assign(poses,{
 // soulevée sous les aisselles : le train arrière pend, les pattes avant tombent devant elle
 soulevee:P({hy:.3,hz:-.34,hU:60,sU:46,cU:26,nU:4,dU:-16,flx:.13,fly:.4,flz:.38,frx:-.12,fry:.36,frz:.36,hlx:.11,hly:-.12,hlz:-.2,hrx:-.1,hry:-.17,hrz:-.24,m:.1,kn:.05,fold:.7,tU:-46,tC:5,tY:4,tW:0,hx:0,lv:0}),
 // lovée sur le dos dans le creux du coude : dos rond, cuisses repliées sur le ventre, poignets cassés sur la poitrine
 bercee:P({hy:.27,hz:-.4,rl:-138,hU:-16,sU:8,cU:26,hY:6,sY:0,cY:-6,nU:30,dU:16,nY:-24,dY:-48,dR:58,flx:.2,fly:.68,flz:.36,frx:-.04,fry:.66,frz:.42,hlx:.24,hly:.66,hlz:-.3,hrx:-.08,hry:.62,hrz:-.36,m:.25,fold:.85,tU:-30,tC:-5,tY:14,tW:8,lid:.35,hx:0,lv:0})});
const portee=T=>{let t=0,a;return dt=>{if(!Hu.porte&&t>.1||Hu.et!='debout')return true;a??=[S.x,S.y,S.z,S.yaw];t+=dt;S.want=0;S.tr=0;S.v=0;S.turn=0;const p=brasP(),pt=Hu.pt??0,w=Hu.pt==null?0:Hu.pw??0,k=mj(pt,.35,.75),kb=mj(pt,1.7,3);S.on='bras';if(w<1){const m=hw('haL').lerp(hw('haR'),.5),yw=a[3]+ad(Hu.yaw+Math.PI/2-a[3])*mj(pt,.7,2.6),x=m.x+Math.sin(yw)*.02,z=m.z+Math.cos(yw)*.02;S.x=lerp(lerp(a[0],x,k),p.x,w);S.y=lerp(lerp(a[1],Math.max(a[1],m.y-.6),k),p.y,w);S.z=lerp(lerp(a[2],z,k),p.z,w);S.yaw=yw}else{S.x=p.x;S.y=p.y;S.z=p.z;S.yaw=Hu.yaw+Math.PI/2}S.pose=pt<.6?'pet':kb<.3?'soulevee':'bercee';S.k=pt<2.2?5:3;S.brT=w>=1;S.att=null;if((S.ron=(S.ron||0)-dt)<0){S.ron=rnd(5,9);sPurr()}N.calin=Math.max(0,N.calin-dt*.025);Hu.lien=Math.min(1,Hu.lien+dt*.002);return t>T}};
const vueH=(d=4.4,y=4.9,f=36)=>()=>{const o=V(Hu.x,4.6,Hu.z);for(const a of[.25,-.35,.7,-.8,1.2,-1.2,0]){const p=V(Hu.x+Math.sin(Hu.yaw+a)*d,y,Hu.z+Math.cos(Hu.yaw+a)*d);if(okPos(p,rm(Hu.x,Hu.z)||'s')&&!hidden(p,o)){vue(p.x,p.y,p.z,f,.3)();break}}return true};
/* --- emploi du temps : tiré au sort chaque jour, stable dans la journée --- */
const jourR=(k,i=0)=>{const d=new Date(),n=globalThis.__n??Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5),/* __n : jour fixé par les essais, comme __h et __j */x=Math.sin(n*12.9898+i*78.233+k*37.719)*43758.5453;return x-Math.floor(x)};
const agenda=i=>{const j=(globalThis.__j??new Date().getDay()),L=[],r=k=>jourR(k,i);if(j>0&&j<6){if(r(1)<(i?.75:.6))L.push([i?8.7+r(2)*.5:9+r(2)*.6,i?17.9+r(3)*1.1:17.6+r(3)*1.2]);else L.push([12.3+r(2)*.3,13.1+r(3)*.4],[17.4+r(4)*.5,18.1+r(5)*.5]);if(jourR(9)<.2)L.push([19.7,22.9])}
 else if(j==6){if((jourR(7)<.5?0:1)==i)L.push([10.6,12.1]);if(jourR(8)<.5)L.push([15,17.4]);if(jourR(9)<.45)L.push([19.8,23.2])}else{if((jourR(7)<.5?0:1)==i)L.push([10.3,10.9]);if(jourR(8)<.55)L.push([14.8,16.5])}return L};
const doitSortir=i=>{const h=hour();return agenda(i).some(q=>h>=q[0]&&h<q[1])},dodo=i=>{const h=hour(),a=23.3+.35*i,b=7.2+.5*(1-i)+((globalThis.__j??new Date().getDay())%6?0:1.6);return h>=a||h<b};
// il sort : la porte s'ouvre, il passe sur le palier et descend ; au retour, l'inverse
const hporte=v=>hfin(()=>{ouvrePorte(v);if(v)PAL.allume(1)}),hsuit=(P,sp=2.2)=>{let i=0;return dt=>{const g=P[i],dx=g[0]-Hu.x,dz=g[1]-Hu.z;Hu.pn='debout';Hu.k=5;if(Math.hypot(dx,dz)<.45){if(++i>=P.length)return true;return false}const a=Math.atan2(dx,dz),e=ad(a-Hu.yaw);Hu.want=a;let v=sp*clamp(1.2-Math.abs(e)*.9,.15,1);if(chatDevant()&&(Hu.att_=(Hu.att_||0)+dt)<2)v=0;Hu.v+=(v-Hu.v)*Math.min(1,dt*5);return false}},
 marchesH=(a,b)=>{const P=[];for(let k=a;a<b?k<=b:k>=b;k+=Math.sign(b-a)){const g=PAL.giron(k,.55);P.push([g.x,g.z])}return P};
const retour=()=>[(()=>{let t=0;const T=rnd(12,30);return dt=>{t+=dt;return mem.rappel&&t>2.5||t>T&&!doitSortir(qI)}})(),hfin(()=>{Hu.arr=1;PAL.allume(1);if(room!='p')sCles();S.att={x:-25,y:3,z:6,t:3};evt('humAccueil',.95)}),(()=>{let t=0;return dt=>(t+=dt)>(room=='p'?.4:2.8)})(),
 hlazy(()=>{Hu.arr=0;Hu.et='debout';Hu.v=0;HUM.G.visible=true;if(room=='p'){Object.assign(Hu,{x:-27.4,z:14.4,yaw:0,want:0,bas:1,y:-PAL.F});return[hsuit([[-27.2,19.6],[-26,20.8],...marchesH(16,1),[-26.7,11],[-28.2,8.9],[-27.9,6.6]],2.3),htourne(Math.PI/2),hfin(sCles),hpose('debout',1.2),hporte(1),hpose('debout',.6)]}Object.assign(Hu,{x:-28.2,z:7.9,yaw:2.4,want:2.4});return[hporte(1),hpose('debout',.7)]}),
 hsuit([[-26.9,6],[-25.2,5.6],[-23.6,5.5]],2.1),hfin(()=>{PT.ferme=.6;Hu.v=0;Hu.want=Math.PI/2}),hpose('debout',.8),hlazy(()=>distHC()<3.6?[hfin(()=>hdit(pick(['Salut Boba !','Je t’ai manqué ?',hour()<17?'Coucou ma belle':'Bonsoir ma belle','J’ai juste descendu la poubelle, Boba']),2)),...HA.calin[2]()]:[hfin(()=>hdit(rm()=='p'?'Boba ? Tu fais quoi dehors ?':'Boba ? Je suis là !',2)),hpose('debout',2)])];
HA.sortir[2]=()=>[...hleve(),hva(-23.5,5.2,2.9,-Math.PI/2+.2),htourne(-Math.PI/2+.2),hfin(()=>hdit(pick(['À tout à l’heure, Boba','Sois sage…','Je reviens','Garde bien la maison','Reine, peut-être. Mais c’est moi qui ai les clés.','Pas de fête pendant mon absence']),2.2)),hpose('debout',1.4),hporte(1),hpose('debout',1),hsuit([[-25.3,5.5],[-26.7,5.9],[-28,7.2],[-27.5,10]],2.3),hlazy(()=>room=='p'?[hsuit([...marchesH(1,16),[-26.6,20.8],[-27.4,18],[-27.4,14.4]],2.3)]:[]),hfin(()=>{PT.ferme=.4;Hu.et='dehors';Hu.v=0;HUM.G.visible=false;hsolOff();evt('humAttente',.5)}),...retour()];
/* --- nouvelles occupations --- */
const lib_=k=>aut().doing!=k,assisSur=(et,px,pz,x,z,yaw,occ,refus,suite)=>()=>[...hleve(),hva(px,pz),hlazy(()=>S.on==occ||PERS.some(p=>p.Hu!==Hu&&p.Hu.et==et)?[hfin(()=>hdit(S.on==occ?pick(refus):'Ah. La place est prise.',2.4)),hpose('debout',2.6)]:[hfin(()=>{Hu.sx0=Hu.x;Hu.sz0=Hu.z}),htourne(yaw),hfin(()=>{Hu.gx=x;Hu.gz=z;Hu.want=yaw;Hu.gl=1;Hu.et=Hu.pn=et}),hpose(et,1.7,2.6),hfin(()=>{Hu.gl=0;Hu.x=x;Hu.z=z;Hu.yaw=yaw}),...suite()])];
const attendre=T=>{let t=0;return dt=>(t+=dt)>T};
Object.assign(HA,{
 lit:[()=>dodo(qI)?(Hu.dem>.85?.3:2.5):Hu.et=='lit'?0:hour()>14&&hour()<16&&jourR(4,qI)<.3?.5:0,1,()=>Hu.et=='lit'?[hfin(()=>{Hu.dort=1;Hu.phone=0}),hpose(pick(['lit','litG']),rnd(50,110),1.6)]:[...hleve(),hlazy(()=>{const s=qI?-1:1;return[hva(1.0,s>0?-11.6:-21.2,2.9,s>0?0:Math.PI),htourne(s>0?0:Math.PI),hfin(()=>{Hu.et=Hu.pn='bord';Hu.gx=1.0;Hu.gz=-16.5+s*4.75;Hu.want=s>0?0:Math.PI;Hu.gl=1}),hpose('bord',2.2,2.6),hfin(()=>{Hu.et=Hu.pn='lit';Hu.gx=1.95;Hu.gz=-16.5+s*1.45;Hu.want=-Math.PI/2;Hu.gl=1}),hpose('lit',2.6,2),hfin(()=>{Hu.gl=0;Hu.x=1.95;Hu.z=-16.5+s*1.45;Hu.yaw=-Math.PI/2}),...(Math.random()<.6?tph(rnd(8,16)):[]),hfin(()=>{hdit(pick(['Bonne nuit, Boba','Dors bien, ma puce','Bonne nuit toi']),2);Hu.dem=0}),hpose('lit',3),hfin(()=>{Hu.dort=1}),hpose('lit',rnd(40,80),1.6)]})]],
 bureau:[()=>{const h=hour(),j=(globalThis.__j??new Date().getDay());return!lib_('bureau')||dodo(qI)?0:j>0&&j<6&&h>9&&h<18?1.15:.36},150,assisSur('bureau',2.75,5.35,2.62,7.0,Math.PI/2-.06,'chaise',['Boba… c’est ma chaise.','C’est moi le chef, ici. Enfin… après toi.','Je travaillerai debout. C’est bon pour le dos.'],()=>[hfin(()=>{Hu.tape=1;Hu.et='bureau'}),hpose('bureau',rnd(35,80)),hfin(()=>{Hu.tape=0})])],
 lecture:[()=>!lib_('lecture')||dodo(qI)?0:.3+(qI?.14:0)+(hour()>20?.2:0),200,assisSur('fauteuil',AC.x+Math.sin(AC.a)*2.35,AC.z+Math.cos(AC.a)*2.35,AC.x,AC.z,AC.a,'chair',['Bon. Le fauteuil est pris.','Reste, reste. Je lirai plus tard.'],()=>[hfin(()=>{Hu.livre=1}),hpose('fauteuil',rnd(35,75)),hfin(()=>{Hu.livre=0}),hpose('fauteuil',1.2)])],
 repas:[()=>{const h=hour();return lib_('repas')&&lib_('cafe')&&(h>11.7&&h<13.6||h>18.8&&h<20.8)?1.1:0},700,()=>[...hleve(),hva(-14.0,3.7,2.9,Math.PI),htourne(Math.PI),hfin(()=>{Hu.cuit=1;if(Math.random()<.6)hdit(pick(['On mange quoi, Boba ?','Non, c’est pas pour les chats','Ça sent bon, hein ?']),2.4)}),hpose('debout',rnd(18,34)),hfin(()=>{Hu.cuit=0;if(memeP())hdit(pick(['C’est prêt !','À table !']),2)}),hpose('debout',1)]],
 vaisselle:[()=>lib_('vaisselle')&&lib_('cafe')&&lib_('repas')?.2+(dodo(qI)?0:.13*VIE.sale):0,300,()=>[...hleve(),hva(-14.2,3.1,2.9,-Math.PI/2),htourne(-Math.PI/2),hlazy(()=>S.on=='evier'?[hfin(()=>hdit('L’évier est occupé, je vois…',2.6)),hpose('debout',3)]:[hfin(()=>{Hu.bras=1}),hpose('debout',Math.max(rnd(9,16),2.2+2.2*VIE.sale)),hfin(()=>{Hu.bras=0}),hpose('debout',.8)])]],
 porter:[()=>!S.on&&!aut().porte&&lib_('calin')&&lib_('porter')&&!S.air&&!S.trou&&!ctl()&&distHC()<9&&S.v<.2&&['sit','loaf','stand','alert2','curl','side'].includes(S.pose)&&!dodo(qI)?.4+N.calin*.55+(qI?.35:0):0,140,()=>[...hleve(),hlazy(()=>{const a=Math.atan2(Hu.x-S.x,Hu.z-S.z);return[hva(S.x+Math.sin(a)*1.5,S.z+Math.cos(a)*1.5,2.4),hlazy(()=>distHC()>2.5||S.on||S.air||ctl()?[hpose('debout',.8)]:[htourne(Math.atan2(S.x-Hu.x,S.z-Hu.z)),hfin(()=>hdit(pick(['Viens là, mon bébé','Allez, dans les bras','Oh, toi…']),1.8)),hpose('accroupi',1.5),hlazy(()=>distHC()>2.6||S.on||S.air||ctl()?[hpose('debout',1.4)]:[hfin(()=>{Hu.porte=1;Hu.pq=0;Hu.bis=5;Hu.pt=null;par=qI;start('humBras')}),hpose('accroupi',.75),hpose('debout',5,3),hfin(()=>hdit(pick(['Qui c’est le bébé ?','Mais oui, mais oui…','T’es lourde, tu sais ?','Mon petit pain']),2.6)),...(Math.random()<.6?[hlazy(()=>Hu.porte?[hva(...pick([[-.3,6.6],[-6.2,.6],[-6.6,-13]]),1.25),hfin(()=>{if(Hu.porte&&rm()=='s'&&Hu.z>5)hdit('Regarde, les oiseaux',2.4)})]:[])]:[]),(()=>{let t=0;return dt=>{t+=dt;Hu.pn='debout';Hu.v=0;return!Hu.porte||t>60}})(),hfin(()=>{Hu.porte=0}),hpose('debout',1.2)])])]})]],
 photo:[()=>!aut().photo&&distHC()<9&&rm()==rm(Hu.x,Hu.z)&&S.v<.1&&!S.air&&!ctl()&&S.on!='bras'&&Hu.et=='debout'&&['loaf','curl','side','sprawl','sit','chin'].includes(S.pose)?.36:0,260,()=>[hlazy(()=>{const a=Math.atan2(Hu.x-S.x,Hu.z-S.z);return[hva(S.x+Math.sin(a)*3,S.z+Math.cos(a)*3,2.2),htourne(Math.atan2(S.x-Hu.x,S.z-Hu.z)),hfin(()=>{Hu.photo=Hu.phone=1;hdit(pick(['Ne bouge pas…','Trop mignonne','Boba, regarde-moi']),2)}),hpose('debout',2.6),hfin(()=>{snd((c,q)=>{noise(c,q,.03,3200,4,.25);noise(c,q+.07,.03,2400,4,.2)});evt('regarde',.7)}),hpose('debout',1.8),hfin(()=>{Hu.photo=Hu.phone=0;if(memeP()&&Math.random()<.6)dial(['Regarde celle-là !','Elle est parfaite'])}),hpose('debout',.6)]})]],
 // le linge qui traîne finit dans la corbeille de la salle de bain, sauf si elle dort dessus
 ranger:[()=>lib_('ranger')&&!dodo(qI)&&hour()>8.5&&VIE.aRanger().length?.4+.14*VIE.aRanger().length:0,240,()=>[...hleve(),hlazy(()=>{const d=VIE.aRanger().sort((a,b)=>Math.hypot(a.x-Hu.x,a.z-Hu.z)-Math.hypot(b.x-Hu.x,b.z-Hu.z))[0];if(!d)return[];const a0=Math.atan2(Hu.x-d.x,Hu.z-d.z),p=[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6,3.1].map(a=>[d.x+Math.sin(a0+a)*1.25,d.z+Math.cos(a0+a)*1.25]).find(q=>HG[cellRaw(...q)])||[d.x,d.z],pris=()=>!S.on&&Math.hypot(S.x-d.x,S.z-d.z)<1;
  return[hva(...p,2.5),hlazy(()=>pris()?[htourne(Math.atan2(d.x-Hu.x,d.z-Hu.z)),hfin(()=>hdit(pick(['Tu dors sur mon linge propre, là','Je rangerai quand Madame aura fini','Bon. C’est ton linge, maintenant.','D’accord, c’est ton nouveau coussin.']),2.6)),hpose('debout',2.6)]:!d.p?[]:[htourne(Math.atan2(d.x-Hu.x,d.z-Hu.z)),hfin(()=>{if(Math.random()<.6)hdit(pick(['Toujours par terre, ça…','Hop, au sale','Qui laisse traîner ses affaires ? Ah, moi.']),2.1)}),hpose('accroupi',1.15),hfin(()=>{if(!pris())VIE.prend(d.id,Hu)}),hpose('debout',1),
   hlazy(()=>Hu.linge?[hva(VIE.PN.x+.05,VIE.PN.z+1.8,2.4,Math.PI),htourne(Math.PI),hpose('debout',.6),hfin(()=>VIE.depose(Hu)),hpose('debout',1)]:[])])]})]],
 ramasse:[()=>shards.length&&lib_('ramasse')?2.2:0,5,()=>[...hleve(),hlazy(()=>{const q=shards[0];if(!q)return[];const d=q.d;return[hfin(()=>hdit(pick(['Boba !!','Oh non… Boba.','Qui a fait ça ? Hein ?','Boba, reine du chaos.','Je l’aimais bien, celui-là…']),2.2)),hva(q.b.position.x,q.b.position.z+1),hpose('accroupi',3.4),hfin(()=>restore(d)),hpose('debout',1)]})]],
 verre:[()=>lib_('verre')&&(dGob.eau<.25||Math.hypot(dGob.b.position.x-dGob.home[0],dGob.b.position.z-dGob.home[2])>.7)&&S.hold!=dGob?.9:0,60,()=>[...hleve(),hlazy(()=>{const p=dGob.b.position;return[hva(p.x,p.y>1?-.25:p.z+1),hlazy(()=>[htourne(Math.atan2(dGob.b.position.x-Hu.x,dGob.b.position.z-Hu.z))]),hfin(()=>hdit(pick(['Tu as bu dans mon verre ?','Mon eau… Boba !','Encore un verre à changer','Tu as une gamelle, sinon']),2.4)),hpose('accroupi',1.4),hfin(()=>{restore(dGob);dGob.eau=1}),hpose('debout',1.1)]})]]});
/* ---------- Le pompon : l'humain agite la canne, elle guette, tape, attrape et mord (vidéos 6403 et 6404) ---------- */
const PJ={main:V(),Q:V(0,3,0),A:V(),m:'balance',k:0,T:0,s:1,pt:V(),ptT:-9,dit:0,prise:-9,croche:-9,demande:-99,ini:0,sv:0},
 pomD=()=>Math.hypot(dPom.b.position.x-S.x,dPom.b.position.z-S.z),pomA=()=>ad(Math.atan2(dPom.b.position.x-S.x,dPom.b.position.z-S.z)-S.yaw),
 pomAtt=()=>{const p=dPom.b.position;S.att={x:p.x,y:p.y,z:p.z,t:.25}},
 pomOui=()=>POM.st.qui!=null&&!dPom.gone,
 pomLache=(o=1)=>{if(S.hold==dPom){S.grip=0;S.kick=0;S.hold=null;dPom.b.collisionFilterMask=1;dPom.mt=.5;dPom.b.wakeUp();if(o){const f=POM.st.F;dPom.b.velocity.set(f.x*.12,f.y*.12+.4,f.z*.12)}}S.pomp=S.pomp?1:0},
 gestePom=(A,t,dt)=>{const M=PJ,p=dPom.b.position,c=V(S.x,S.y,S.z),u=V(Hu.x-S.x,0,Hu.z-S.z),D_=u.length()||1;u.divideScalar(D_);const r=V(u.z,0,-u.x),f=V(Math.sin(S.yaw),0,Math.cos(S.yaw)),tn=S.hold==dPom;M.k+=dt;
  // l'ancre : un point du sol devant elle, du côté de l'humain ; il ne la déplace que si Boba s'éloigne ou vient dessus
  {const b=c.clone().addScaledVector(u,clamp(D_-1.7,.35,.8));if(!free[cellRaw(b.x,b.z)])b.copy(c).addScaledVector(f,.7);const e=M.A.distanceTo(c);if(!M.ini){M.ini=1;M.A.copy(b)}if(e>1.45||e<.4)M.sv=1;else if(Math.abs(e-.78)<.14)M.sv=0;if(M.sv)M.A.lerp(b,1-Math.exp(-dt*1.7));M.A.y=c.y}
  if((M.T-=dt)<0||tn!=(M.m=='tire')){M.k=0;M.s=Math.random()<.5?-1:1;M.p0=V(p.x,p.y,p.z);M.m=tn?'tire':pick(['balance','balance','tremble','fuite','haut','pose','pose','cercle']);M.T=tn?99:{balance:rnd(3,5),tremble:rnd(1.8,3),fuite:rnd(2.6,3.6),haut:rnd(2.4,3.6),cercle:rnd(3,4.5),pose:rnd(1.8,3.2)}[M.m]}
  const k=M.k,B=M.A,P=V(),L=POM.LC+.12+POM.R;let q;
  if(M.m=='balance')P.copy(B).addScaledVector(r,.2*Math.sin(k*3.9)).add(V(0,.2+.04*Math.sin(k*1.3),0));
  else if(M.m=='tremble')P.copy(B).addScaledVector(r,.1*Math.sin(k*2.1)).add(V(0,.17+.26*Math.pow(Math.abs(Math.sin(k*4.6)),3),0));
  else if(M.m=='pose')P.copy(B).add(V(0,M.T<.45?.22+.3*Math.sin((.45-M.T)/.45*Math.PI):-.22,0));
  else if(M.m=='fuite'){const a=.95*M.s,g=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(r,Math.sin(a)),e=1-Math.pow(1-clamp(k/.7,0,1),3);P.copy(M.p0).lerp(c.clone().addScaledVector(g,2),e).setY(c.y+.17+(k>1?.1*Math.pow(Math.abs(Math.sin(k*6)),4):0))}
  else if(M.m=='haut')P.copy(c).addScaledVector(f,.6).addScaledVector(r,.1*Math.sin(k*2.3)).add(V(0,1.34+.16*Math.sin(k*4.4),0));
  else if(M.m=='cercle'){const a=1.0*Math.sin(k*1.5)*M.s;P.copy(c).addScaledVector(u,.9*Math.cos(a)).addScaledVector(r,.9*Math.sin(a)).add(V(0,.22,0))}
  if(M.m=='tire'){const x=.05+.2*Math.max(0,Math.sin(k*2.1))**2+(k>3.5?.32*Math.max(0,Math.sin(k*4.7))**4:0);q=V(p.x,p.y,p.z).add(u.clone().multiplyScalar(.62).add(V(0,.8,0)).normalize().multiplyScalar(POM.LC+x))}
  else{if(now-M.ptT<1.4){P.copy(M.pt);P.y=S.y+.18}q=P.add(V(0,L,0))}
  M.Q.lerp(q,1-Math.exp(-dt*(M.m=='fuite'?13:9)));
  // le corps : penché, une main sur la cuisse, l'autre bras qui mène la canne
  const l=hloc(M.Q),s=V(l.x+.45,0,Math.max(.4,l.z-.25)).normalize();s.y=clamp((l.y-3.15)*.5,-.5,.35);s.normalize();
  const h=l.clone().addScaledVector(s,-(POM.LS-.3));h.x=clamp(h.x,-1.35,.35);h.y=clamp(h.y,2.25,4.1);h.z=clamp(h.z,.62,1.75);
  {const b=clamp((4.2-l.y)*.75,.25,1)*(1-.7*(Hu.am||0));A.r[0]+=11*b;A.s[0]+=13*b;A.c[0]+=13*b;A.n[0]-=11*b;A.h[0]-=5*b;A.p[2]-=.2*b;A.p[1]-=.05*b;A.r[1]+=6*b;if(!(Hu.am>.2)){A.hL=[.5,2.62,.5];A.dL=[-.25,-.62,.74];A.pL=[-.1,-.72,-.7];A.eL=[1,.25,-.5];A.cuL=.3}}
  A.hR=[h.x,h.y,h.z];const d=POM.st.qui===qI?hdir(POM.st.dir).normalize():l.sub(h).normalize(),v=avB('R');let w=v.clone().addScaledVector(d,-v.dot(d));if(w.length()<.25)w=V(0,-1,0).addScaledVector(d,d.y);w.normalize();const dd=d.clone().multiplyScalar(.5).addScaledVector(w,.866),pa=d.clone().cross(w);
  A.dR=[dd.x,dd.y,dd.z];A.pR=[pa.x,pa.y,pa.z];A.eR=[-1,-.35,-.55];A.cu=.86;Hu.kh=15},
 // l'humain joue : il lui fait face, garde sa distance, commente ; si elle boude trop longtemps, il range la canne
 joueP=T=>{let t=0,a=0,w=0,es=0;return dt=>{t+=dt;Hu.v=0;Hu.pn='debout';Hu.k=4;if(POM.st.qui!==qI)return true;const D_=Math.hypot(S.x-Hu.x,S.z-Hu.z);Hu.want=Math.atan2(S.x-Hu.x,S.z-Hu.z);
  if(doing=='pompon')a=0;else if(!ctl()&&!S.air){a+=dt;if((es-=dt)<0){es=rnd(2,3.5);const veut=PJ.demande>now-60?.95:clamp(.25+N.jeu*.9-(endormie()?1:0),0,.9);if(!S.on&&!S.rel&&D_<9&&rm()==rm(Hu.x,Hu.z)&&Math.random()<veut)start('pompon')}}
  if(a>14&&t>6){hdit(pick(['Bon… une autre fois','Pas d’humeur ?','Tant pis pour le singe','Je laisse tomber','Tu as gagné, ma grande','Je range']),1.6);return true}
  if((D_>5||D_<1.6)&&S.hold!=dPom&&(w-=dt)<0&&!S.air&&!S.paw){w=4;Hu.plan.unshift(hva(...presDe(S.x,S.z,3.5),2.2))}
  if((PJ.dit-=dt)<0&&Hu.bub<=0){PJ.dit=rnd(5,9);hdit(pick(PDITS[PJ.prise>now-2.5?'prise':S.hold==dPom?'tient':'joue']),1.7)}
  return t>T}},
 PDITS={joue:['Attrape, Boba !','Il est où, le singe ?','Allez, saute !','Par ici, par ici…','Oh la belle patte','Il pend, il pend… saute !','Viens, je t’attends','Je vais le laisser gagner, le singe'],prise:['Elle l’a !','Bien joué, ma grande','Quel réflexe !','Tu l’as eu, cette fois','Encore un trophée sous le canapé','Tu vises très bien','Ça pendait trop','Elle est fière, je vois'],tient:['Tu me le rends ?','Doucement, c’est du coton','Lâche… lâche…','Il ne t’a rien fait, ce singe','Tu le gardes pour la nuit ?','Tu dors avec ?','Je tire, tu résistes','Boba, c’est pas un trésor','C’est devenu ton oreiller'],fin:['Moi aussi, j’ai besoin de souffler','La canne reste contre le mur','Plus tard, ma grande','Je te laisse reprendre ton souffle','C’est moi qui range, cette fois']},
 prendCanne=()=>hlazy(()=>{if(POM.dC.gone||POM.dC.b.position.y>1.2)return[];const m=POM.manche(V());return[hva(...presDe(m.x,m.z,1.25)),hlazy(()=>{const m=POM.manche(V());return Math.hypot(m.x-Hu.x,m.z-Hu.z)>2.4?[]:[htourne(Math.atan2(m.x-Hu.x,m.z-Hu.z)),hfin(()=>{Hu.pomv=1}),hpose('accroupi',1.7),hfin(()=>{Hu.pomv=0;POM.tient(qI);PJ.Q.copy(POM.st.bout).add(V(0,.6,0));PJ.T=0;PJ.ini=0;PJ.dit=1.5}),hpose('debout',.5),hlazy(()=>[hva(...presDe(S.x,S.z,3.5)),joueP(rnd(40,70)),hfin(()=>{if(Hu.bub<=0&&POM.st.qui===qI&&Math.random()<.6)hdit(pick(PDITS.fin),1.8)}),hpose('accroupi',1.75),hfin(()=>POM.tient(null)),hpose('accroupi',.35),hpose('debout',1.5)])]})]});
HA.pompon=[()=>POM.st.qui!=null||nuit()||Hu.dort||dodo(qI)||S.on&&S.on!='sofa'||S.rel||rm()!=rm(POM.dC.b.position.x,POM.dC.b.position.z)?0:PJ.demande>now-40?6:N.jeu*.85*v_()+Hu.lien*.12-(endormie()?1:0),170,()=>[...hleve(),prendCanne()]];
/* elle : guette, puis un coup de patte sec (0,16 s d'élan, 0,18 s de détente), doigts ouverts ; la griffe accroche parfois la peluche */
const guetteP=(T,ps='guetP')=>{let t=0;return dt=>{t+=dt;S.pose=ps;S.k=5;S.want=0;S.pomp=1;pomAtt();if(!pomOui()||t>T)return true;const a=pomA();
  if(Math.abs(a)>.5&&ps=='guetP')S.yaw+=clamp(a,-1,1)*1.9*dt;   // elle pivote sur ses fesses pour le garder devant elle
  return t>.25&&pomD()<.98&&Math.abs(a)<.8&&dPom.b.position.y<S.y+.7&&Math.random()<dt*2.4}},
 tapeP=(haut=0)=>{let t=0,s,k,t1=0,pv=null,o={b:{position:V()}},hk=0,va=V();const wu=rnd(.13,.18),ex=rnd(.15,.2),el=haut?.7:rnd(.1,.35);return dt=>{t+=dt;S.want=0;S.pomp=1;S.pose=haut?'hautP':'tapP';S.k=11;pomAtt();
  const b=dPom.b,p=b.position,v=b.velocity;if(!pomOui()){S.paw=null;return true}if(!s){const l=cat.worldToLocal(V(p.x,p.y,p.z));s=l.x>=0?1:-1;k=s>0?'L':'R'}
  const w=HW('fp'+k);if(pv&&dt>.001)va.subVectors(w,pv).multiplyScalar(1/dt).clampLength(0,15);pv=w;
  if(!t1){const y=S.yaw,a=t<wu+ex?.07:0;o.b.position.set(p.x+v.x*a+Math.sin(y)*.07,p.y+v.y*a,p.z+v.z*a+Math.cos(y)*.07);const f=smoothstep(t,wu,wu+ex);S.paw={o,s,w:.55*smoothstep(t,0,wu)*(1-f)+f,up:el*smoothstep(t,0,wu)*(1-f),side:s*.12*(1-f)};if(t>wu&&!(S.mouth>0)){S.mouth=.05;S.md=0}
   if(t>wu*.8&&w.distanceTo(V(p.x,p.y,p.z))<POM.R+.115){t1=t;b.wakeUp();b.velocity.set(v.x*.35+va.x*.62+Math.sin(y)*1.2,v.y*.35+va.y*.5+rnd(.4,1.5),v.z*.35+va.z*.62+Math.cos(y)*1.2);b.angularVelocity.set(rnd(-9,9),rnd(-6,6),rnd(-9,9));PJ.coups=(PJ.coups||0)+1;snd((c,q)=>noise(c,q,.045,900,.8,.07));if(Math.random()<(haut?.5:.4)){hk=rnd(.25,.75);PJ.croche=now+hk;POM.st.croc={ou:()=>HW('fp'+k)}}}
   else if(t>wu+ex+.12){t1=t;PJ.rates=(PJ.rates||0)+1}}
  else{if(hk&&(t-t1>hk||POM.st.T>7)){hk=0;POM.st.croc=null}const f=smoothstep(t-t1,hk?.05:.03,hk?.5:.24);S.paw={o,s,w:1-f*(hk?.6:1),up:0,side:0}}
  if(t1&&!hk&&t-t1>.27||t>1.6){S.paw=null;POM.st.croc=null;return true}return false}},
 // à deux pattes, sur le flanc : elle ramène, mord, pédale ; si on tire trop fort, il lui échappe
 attrapeP=T=>{let t=0,on=0,nx=0,ps='wrestle',g=0,mx=rnd(9,14);return dt=>{t+=dt;S.want=0;const st=POM.st;if(!on){if(!pomOui()||pomD()>1.2||Math.abs(dPom.b.position.y-S.y)>.8)return true;S.pose='wrestle';S.k=7;pomAtt();if(t<.16)return false;on=1;PJ.prise=now;PJ.dit=Math.min(PJ.dit,.3);S.pomp=2;S.hold=dPom;S.grip=1;S.gx=.3;dPom.hb=0;dPom.b.collisionFilterMask=0;nx=t+rnd(.9,1.6)}
  if(S.hold!=dPom)return true;if(t>nx){nx=t+rnd(1,2.4);ps=ps=='wrestle'?(Math.random()<.5?'onback':'wrestle'):'wrestle'}S.pose=ps;S.k=6;S.kick=smoothstep(Math.sin(t*1.5-.8),.35,.8);
  // la gueule vient au pompon, mord un moment, puis elle l'écarte et le regarde
  const m=smoothstep(Math.sin(t*1.55+Math.sin(t*.7)*1.3),-.25,.45);S.gx=lerp(.27,.025,m);S.pomp=m>.55?2:1;S.mouth=m>.75?.09+.05*Math.sin(t*9):S.mouth;
  g=st.T>mx?g+dt:Math.max(0,g-dt);if(g>.12||t>T||!pomOui()){pomLache(1);return true}return false}},
 // une manche : ce qu'elle fait dépend d'où passe le pompon
 mancheP=()=>{const d=pomD(),p=dPom.b.position,y=p.y-S.y,a=Math.abs(pomA()),x=Math.random(),cr=PJ.croche>now-.5;
  if(a>2)return[face2(Math.atan2(p.x-S.x,p.z-S.z))];
  if(cr&&d<1.15&&x<.55)return[attrapeP(rnd(2.5,5)),pose('crouch',.3,8)];
  if(y>.7&&d<1.05)return x<.7?[tapeP(1),...(x<.3?[tapeP(1)]:[])]:[guetteP(rnd(.5,1.2))];
  if(d<.98&&a<.9)return x<.62?[tapeP(),...(x<.25?[tapeP()]:[]),guetteP(rnd(.3,.9))]:x<.72?[attrapeP(rnd(2.5,5)),pose('crouch',.3,8)]:[guetteP(rnd(.6,1.4))];
  if(d>1.3&&d<2.7&&a<.7&&y<.6&&x<.5)return[guetteP(rnd(.5,1.1),'stalk'),lazy(()=>pomOui()&&pomD()<2.8&&pomD()>1&&Math.abs(pomA())<.7?[pounce(dPom),lazy(()=>pomD()<1.05&&Math.random()<.5?[attrapeP(rnd(2.5,4.5))]:[guetteP(.3)])]:[])];
  if(d>2.7){const q=Math.atan2(p.x-S.x,p.z-S.z);return[go(p.x-Math.sin(q)*.85,p.z-Math.cos(q)*.85,1.3),guetteP(.3)]}
  return x<.14?[regH(.9),pose('guetP',rnd(.6,1.1),5)]:[guetteP(rnd(.7,1.8))]},
 jeuP=T=>{const f=now+T,suite=()=>lazy(()=>now>f||!pomOui()?[]:[...mancheP(),suite()]);return[suite(),()=>{S.pomp=0;S.paw=null;POM.st.croc=null;return true}]};
B.pompon=['joue avec le pompon, au bout de sa canne',()=>pomOui()&&!S.on?.5+N.jeu*1.2:0,8,()=>[...toFloor(),...jeuP(rnd(26,44)),sat('jeu',.45),pose('sit',2,4)]];
// touche J : quelqu'un va chercher la canne ; la souris mène alors le pompon sur le sol
const demandePompon=()=>{PJ.demande=now;if(POM.st.qui!=null)return;PERS.map((p,i)=>i).filter(i=>avec(i,()=>Hu.et!='dehors'&&!Hu.dort)).sort((a,b)=>{const d=i=>Math.hypot(PERS[i].Hu.x-S.x,PERS[i].Hu.z-S.z);return d(a)-d(b)}).slice(0,1).forEach(i=>avec(i,()=>{hdit(pick(['On joue, Boba ?','Où est passé le pompon ?']),1.8);hstart('pompon')}))};
addEventListener('keydown',e=>{if((e.key||'').toLowerCase()=='j'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/^(INPUT|TEXTAREA)$/.test(e.target?.tagName||''))demandePompon()});
addEventListener('pointermove',()=>{if(POM.st.qui==null||drag)return;const q=ray.ray.intersectPlane(new THREE.Plane(V(0,1,0),-.2),V());if(q&&Math.hypot(q.x-PERS[POM.st.qui].Hu.x,q.z-PERS[POM.st.qui].Hu.z)<4.2&&free[cellRaw(q.x,q.z)]){PJ.pt.copy(q);PJ.ptT=now}});
/* --- ils se parlent --- */
const DIAL=[['Tu as vu où est Boba ?','Elle dort encore','Elle fait que ça'],['C’est toi qui l’as nourrie ?','Oui. Elle dit que non.'],['On lui prend un arbre à chat ?','Elle a déjà le canapé'],['Elle m’a réveillé à cinq heures','Moi elle m’a léché le nez'],['Elle a encore volé la couverture','C’est SA couverture'],['On regarde un film ?','Si Boba nous laisse la place'],['Elle préfère qui, à ton avis ?','Les croquettes'],['Tu m’aimes ?','Autant que Boba','Donc beaucoup'],['Quelqu’un a bu dans mon verre','Regarde pas par ici','…Boba.'],['Elle est bizarre ce soir','Elle est comme toi'],['Il reste du café ?','Je viens d’en faire'],['On sort demain ?','Et Boba ?','Elle s’en remettra'],
 ['Où est le biscuit que j’avais laissé ?','Demande à Boba','Elle dort. Très fort.'],['Elle nous regarde','Non. Elle nous juge.'],['Qui a dormi sur mon pull noir ?','Quelqu’un de gris'],['J’ai dormi sur dix centimètres','Moi sur huit','Elle, très bien.'],['Tu parles au chat ?','C’est elle qui a commencé'],['Le véto a dit quoi ?','Qu’elle est parfaite','Elle l’a griffé ?','Oui.'],['On part en vacances cet été ?','Tu lui annonces, toi ?'],['Il y a une souris dans ma chaussure','En mousse ?','…Je ne regarde pas.']];
let conv=null,cvT=14;const dial=(L,a=qI)=>{conv={L,i:0,t:0,a}};
const reveilles=()=>PERS.every(p=>p.Hu.et!='dehors'&&!p.Hu.dort);
const LIQ=LIQUIDES({THREE,scene,gob:dGob,bol:bowl2,solides:solids,puff,snd,noise,enr:(k,v,o)=>bJoue(k,v,o),boucle:(n,k,g,o)=>bTenu(n,k,g,o),sortie:()=>out,appui:appui_,gueule,boit:()=>doing=='boire',mou:()=>S.duv||S.on=='bras'||S.on&&perch[S.on]&&perch[S.on].soft,
 // canapé, lit, plaid : l'eau y est bue, sans flaque
 absorbe:(x,z,y)=>solids.some(q=>q.b.material==PM.mou&&Math.abs(q.y1-y)<.12&&x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)||Math.abs(PLD.c.y-y)<.4&&Math.hypot(PLD.c.x-x,PLD.c.z-z)<1.1,
 etat:{S,FT,get nourri(){return food},get piece(){return room||'s'}}});
/* --- l'éponge : une flaque se voit ; quelqu'un prend l'éponge au bord de l'évier, pose un genou à terre et frotte. L'eau ne part que là où l'éponge passe --- */
const EVP=[-14.5,3.3],EVA=-1.97, // devant l'évier, tourné vers la cuve
 epLibre=()=>EPS.find(d=>!d.gone&&S.hold!=d&&!PERS.some(p=>p.Hu.ep?.d==d)&&Math.hypot(d.b.position.x-d.home[0],d.b.position.y-d.home[1],d.b.position.z-d.home[2])<.6),
 seche=d=>{d.mesh.scale.setScalar(1);d.mesh.traverse(o=>{if(o.material?.userData.c0)o.material.color.copy(o.material.userData.c0)})},
 // dérangé en plein travail, il la laisse tomber là
 lacheEp=()=>{const d=Hu.ep.d;Hu.ep=null;hc.cuL=1;seche(d);d.b.collisionFilterMask=-1;d.b.wakeUp()},
 rendEp=()=>{const d=Hu.ep?.d;if(d){Hu.ep=null;seche(d);restore(d)}},
 modeEp=m=>hfin(()=>{if(Hu.ep){Hu.ep.m=m;Hu.ep.t=0;Hu.ep.vise=null}}),
 // où se mettre : à portée de la main droite, sans meuble entre lui et la flaque
 posteEp=f=>{const D0=f.y<2.6?1.85:1.55;let b=null,bs=1e9;for(let k=0;k<40;k++)for(const d of[D0,D0-.3,D0+.3]){const a=k*.157,sx=Math.sin(a),sz=Math.cos(a),x=f.x+sx*d,z=f.z+sz*d,c=Math.abs(d-D0)+.1*Math.hypot(x-Hu.x,z-Hu.z);if(c>=bs||!HG[cellRaw(x,z)])continue;let l=1;for(let u=.3;l&&u<d;u+=.15){const X=f.x+sx*u,Z=f.z+sz*u;if(solids.some(q=>!q.hum&&q.y1>f.y+.3&&q.y0<f.y+2.2&&X>q.x0&&X<q.x1&&Z>q.z0&&Z<q.z1))l=0}if(l){bs=c;b={x,z,a:a+Math.PI+.17}}}return b},
 // une passe après l'autre, de la plus lointaine à la plus proche : la main va et vient
 frotte=y=>{let t=0,b=null,s=-1,u,v,vm=9,tour=0;return dt=>{const e=Hu.ep;if(!e)return true;Hu.pn=y<2.6?'accroupi':'debout';Hu.k=3.2;Hu.v=0;t+=dt;const S_=Math.sin(Hu.yaw),C_=Math.cos(Hu.yaw),X=e.f[0]-Hu.x,Z=e.f[2]-Hu.z;u=X*C_-Z*S_;v=X*S_+Z*C_;
  if(!b||s*(u-(s>0?b.u1:b.u0))>=0){const cherche=()=>LIQ.bande(Hu.x,Hu.z,y,Hu.yaw,vm);if(b)vm=b.v-.03;b=cherche();if(!b&&!tour++){vm=9;b=cherche()}if(!b||t>26)return true;s=Math.abs(b.u1-u)>Math.abs(b.u0-u)?1:-1}
  u+=s*Math.min(2.6,1.2+4*Math.abs((s>0?b.u1:b.u0)-u))*dt;v+=(b.v-v)*(1-Math.exp(-dt*9));e.f=[Hu.x+C_*u+S_*v,y,Hu.z-S_*u+C_*v];return false}},
 nettoie=n=>[hlazy(()=>{const V_=Hu.ep?.vus;if(!V_)return[];let f,p;for(const g of LIQ.aEssuyer().sort((a,b)=>Math.hypot(a.x-Hu.x,a.z-Hu.z)-Math.hypot(b.x-Hu.x,b.z-Hu.z))){if(n>4||g.n>.75*(V_.get(g.f.id)??1e9)||!(p=posteEp(g))){g.f.non=1;continue}f=g;break}
  if(!f)return n?[hfin(()=>{if(Math.random()<.7)hdit(pick(['Voilà. Sec.','Comme neuf.','Et on ne recommence pas, hein ?','Personne ne glissera, c’est déjà ça']),2.1)})]:[];
  V_.set(f.f.id,f.n);const y=f.y;return[hva(p.x,p.z,2.5,p.a),htourne(p.a),modeEp('frotte'),hfin(()=>{if(Hu.ep)Hu.ep.f=[f.x,y,f.z];if(!S.on&&!S.air&&Math.hypot(S.x-f.x,S.z-f.z)<.9)hdit(pick(['Pousse-toi, Boba…','Tu es assise dedans, là.']),2);else if(!n)evt('regarde',.7)}),hpose(y<2.6?'accroupi':'debout',1.1),frotte(y),modeEp('porte'),hpose('debout',1),...nettoie(n+1)]})];
// le bras et le buste, selon le moment
const gesteEp=(A,t,dt)=>{const e=Hu.ep,l=q=>{const v=hloc(V(...q));return[v.x,v.y,v.z]},pen=(r,s,c)=>{A.r[0]+=r;A.s[0]+=s;A.c[0]+=c};e.t+=dt;A.cuL=1;
 if(e.m=='porte'){A.hR=[-.72,3.7+.02*Math.sin(t*2.1),.84];A.dR=[.12,-.3,1];A.pR=[.25,-1,0];A.eR=[-1,-.2,-.6];A.cu=.5;Hu.kh=8}
 else if(e.m=='prend'||e.m=='pose'){const q=l(e.d.home),k=lss(e.t,0,.5)*(1-lss(e.t,.8,1.25));pen(15*k,9*k,9*k);A.p[2]+=.12*k;A.hR=[lerp(-.72,q[0],k),lerp(3.9,q[1]+.17,k),lerp(.8,q[2]-.26,k)];A.dR=[0,-.35,1];A.pR=[0,-1,.1];A.eR=[-1,.1,-.3];A.cu=.45;Hu.kh=9;e.vise=V(...e.d.home)}
 else if(e.m=='frotte'&&e.f){const q=l([e.f[0]+Math.sin(Hu.yaw)*(e.o||0),e.f[1],e.f[2]+Math.cos(Hu.yaw)*(e.o||0)]),bas=e.f[1]<.9,deb=e.f[1]>2.6;if(bas){pen(18,9,8);A.n[0]-=8;A.hL=[.72,.47,1.22];A.dL=[.2,-.55,.8];A.pL=[0,-1,-.3];A.eL=[1,.2,-.3];A.cuL=.5}else if(deb)pen(9,7,7);else pen(4,3,3);
  const u=clamp((q[0]+.4)*.8,-1,1);A.s[1]+=7*u;A.c[1]+=8*u;A.h[1]+=14*u;A.h[0]+=6;A.hR=[q[0],q[1]+.31,q[2]-.24];A.dR=[.12-.3*u,-.12,1];A.pR=[0,-1,0];A.eR=[-1,.35,-.25];A.cu=.16;Hu.kh=26}
 else if(e.m=='essore'){const k=lss(e.t,.1,.6)*(1-lss(e.t,2,2.4)),w=Math.sin(e.t*5.2);pen(5*k,4*k,5*k);A.hR=[-.13,4.12+.03*w,1.4];A.hL=[.13,4.12-.03*w,1.4];A.dR=[.12,-.12,1];A.dL=[-.12,-.12,1];A.pR=[1,.25*w,.1];A.pL=[-1,.25*w,.1];A.eR=[-1,-.6,-.2];A.eL=[1,-.6,-.2];A.cu=.72;Hu.kh=10;e.vise=hw('haR')}};
// l'éponge suit la main ; à plat sur l'eau, elle boit ; pressée, elle rend tout
const poseEp=dt=>{const e=Hu.ep,d=e.d,b=d.b;if(S.hold==d){Hu.ep=null;return}if(e.m=='prend'&&!e.pris){if(e.t<.55)return;e.pris=1}
 const G=HUM.G.quaternion,n=v_n(hc.pR).applyQuaternion(G),z=v_n(hc.dR).applyQuaternion(G),y=n.clone().negate(),p=hw('fiR').lerp(hw('haR'),.3).addScaledVector(n,.1),loin=clamp(1.4-cam.position.distanceTo(p)/12,0,1),sc=d.mesh.scale;let plat=0;
 if(e.m=='frotte'&&e.f&&p.y-e.f[1]<.3){plat=1;p.y=e.f[1]+.03;y.set(0,1,0);z.set(Math.sin(Hu.yaw),0,Math.cos(Hu.yaw))}
 if(e.m=='essore'){p.lerp(hw('fiL').lerp(hw('haL'),.3),.5);p.y-=.13*lss(e.t,.1,.6)}
 z.addScaledVector(y,-z.dot(y)).normalize();const v=e.p?e.p.distanceTo(p)/Math.max(dt,.004):0;(e.p||(e.p=V())).copy(p);
 b.position.set(p.x,p.y,p.z);b.quaternion.copy(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z),y,z)));b.velocity.setZero();b.angularVelocity.setZero();b.collisionFilterMask=0;d.away=0;
 if(plat){e.o=clamp((e.o||0)+((e.f[0]-p.x)*Math.sin(Hu.yaw)+(e.f[2]-p.z)*Math.cos(Hu.yaw))*5*dt,-.35,.35);const q=LIQ.eponge(p.x,p.z,e.f[1],Hu.yaw);e.q+=q;
  // ce qui traîne dans la flaque est écarté du même geste
  for(const o of dyn){if(o==d||o.gone||o==S.hold||o.b.mass>.7)continue;const c=o.b.position,w=o.b.velocity,X=c.x-p.x,Z=c.z-p.z,h=Math.hypot(X,Z)||1;if(h<Math.min(.3,o.b.boundingRadius*.75)+.15&&Math.abs(c.y-p.y)<.6){const k=Math.min(2.4,.4+v)/h;o.b.wakeUp();w.x+=(X*k-w.x)*.5;w.z+=(Z*k-w.z)*.5}}
  if(v>.7&&(e.s=(e.s||0)-dt)<0){e.s=.15;snd((c,s)=>noise(c,s,.16,340+Math.random()*240+(q>0?500:0),.8,(q>0?.05:.028)*Math.min(1.5,v*.5)*loin))}}
 // pressée au-dessus de la cuve, elle coule ; gorgée d'eau, elle goutte en chemin
 const pr=e.m=='essore'?lss(e.t,.5,.8)*(1-lss(e.t,2,2.3))*(.75+.25*Math.sin(e.t*5.2)):0;
 if(pr>.3&&e.q>.01){e.q*=Math.exp(-dt*2.1);if((e.g=(e.g||0)-dt)<0){e.g=.035;puff(e.q>.12?2:1,p.clone().setY(p.y-.17),'#cfe3ea',.014,.14,.3,39);if(Math.random()<.5)snd((c,s)=>noise(c,s,.1,800+Math.random()*1300,1.6,(.03+.09*Math.min(1,e.q*2))*loin))}}
 else if(e.m=='porte'&&e.q>.15&&(e.g=(e.g||0)-dt)<0){e.g=rnd(.5,1.4);puff(1,p.clone().setY(p.y-.07),'#cfe3ea',.012,.03,.5,39)}
 sc.set(1-.42*pr+.05*plat,1-.3*pr-.28*plat,1-.1*pr+.05*plat);{const k=1-.34*Math.min(1,e.q*2.2);if(Math.abs(k-(e.k??1))>.01){e.k=k;d.mesh.traverse(o=>{const m=o.material;if(m?.color){m.userData.c0??=m.color.clone();m.color.copy(m.userData.c0).multiplyScalar(k)}})}}};
HA.eponge=[()=>{if(!lib_('eponge')||dodo(qI)||!epLibre())return 0;const L=LIQ.aEssuyer();return L.length?L.some(f=>rm(f.x,f.z)==rm(Hu.x,Hu.z))?2.4:1.6:0},15,()=>[...hleve(),hfin(()=>hdit(pick(['Boba… il y a de l’eau partout','Une flaque. Évidemment.','Ne marche pas dedans, Boba !','Bon. L’éponge.']),2.4)),hva(...EVP,2.7),
 hlazy(()=>{const d=epLibre();if(!d)return[];const versEp=()=>htourne(Math.atan2(d.home[0]-Hu.x,d.home[2]-Hu.z));return[hlazy(()=>[versEp()]),hfin(()=>{Hu.ep={d,m:'prend',t:0,q:0,vus:new Map()}}),hpose('debout',1.3),modeEp('porte'),hpose('debout',.3),...nettoie(0),
  hva(...EVP,2.5),hlazy(()=>!Hu.ep||S.on=='evier'?[]:[htourne(EVA),modeEp('essore'),hpose('debout',2.5)]),hlazy(()=>Hu.ep?[versEp(),modeEp('pose'),hpose('debout',.75),hfin(rendEp)]:[]),hpose('debout',.8)]})]];
// celui qui la voit, réveillé et sans rien d'important en cours, y va presque aussitôt
let flT=0;const voitFlaque=dt=>{if((flT+=dt)<1)return;flT=0;if(!LIQ.flaques.some(f=>f.on&&!f.non)||PERS.some(p=>p.Hu.doing=='eponge')||!epLibre())return;const L=LIQ.aEssuyer();if(!L.length)return;
 const i=PERS.findIndex((p,i)=>{const h=p.Hu;return h.et!='dehors'&&!dodo(i)&&!h.dort&&!h.gl&&!h.tz&&!h.porte&&h.v<.05&&h.vise==null&&['assis','couche','lecture','bureau','fenetre'].includes(h.doing)&&L.some(f=>rm(f.x,f.z)==rm(h.x,h.z))&&!avec(i,surLui)});if(i>=0&&Math.random()<.5)avec(i,()=>hstart('eponge'))};
const vie2=(dt,t)=>{
 VAP.tick(dt);voitFlaque(dt);if(mem.rappel&&(mem.rappel-=dt)<=0)mem.rappel=0;
 if(S.on=='bras'&&!S.air){const i=PERS.findIndex(p=>p.Hu.porte);if(i<0){if(plan[0]&&!S.brq){S.brq=1;plan=[...descBras(),pose('stand',.6,5)]}}else if(S.brT)avec(i,()=>{const p=brasP();S.x=p.x;S.y=p.y;S.z=p.z;S.yaw=Hu.yaw+Math.PI/2;S.v=0;S.turn=0})}else S.brq=0;
 // ils s'écartent au lieu de se traverser
 {const a=PERS[0].Hu,b=PERS[1].Hu;if(a.et=='debout'&&b.et=='debout'){const dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz)||.01;if(d<1.05){const k=(1.05-d)*Math.min(1,dt*7)*.5,px=dx/d,pz=dz/d;for(const[h,s_]of[[a,1],[b,-1]]){const x=h.x+s_*(px*k-pz*k*.6),z=h.z+s_*(pz*k+px*k*.6);if(HG[cellRaw(x,z)]){h.x=x;h.z=z}}}}}
 // conversation : chacun son tour, en se regardant
 tous(h=>{h.regA=conv&&conv.t>-.5&&!h.porte?1:0;if(h.regA&&h.et=='debout'&&h.v<.05&&h.pn=='debout'&&!h.bras&&!h.cuit){const o=aut();h.want=Math.atan2(o.x-h.x,o.z-h.z)}});
 if(conv){conv.t-=dt;if(conv.t<=0){if(conv.i<conv.L.length&&reveilles()){avec(conv.i%2?1-conv.a:conv.a,()=>hdit(conv.L[conv.i],2.7));conv.i++;conv.t=3}else conv=null}}
 else if(memeP()&&reveilles()&&(cvT-=dt)<0){cvT=rnd(45,110);dial(pick(DIAL),Math.random()<.5?0:1);if(Math.random()<.4&&N.calin>.3)mem.next='humJaloux'}
 // elle s'installe devant l'écran de celui qui travaille
 tous(h=>{if(h.et=='bureau'&&S.on=='desk'&&(h.rb=(h.rb||0)-dt)<0){h.rb=rnd(24,45);hdit(pick(['Boba, je travaille…','Pas sur le clavier !','Tu as envoyé un mail ?!','D’accord. Pause.']),2.4);h.car=7}
  if(h.et=='lit'&&h.dort&&S.on=='bed'&&surLui()&&(h.rl=(h.rl||9)-dt)<0){h.rl=rnd(30,70);hdit(pick(['Mmmh… Boba','…tu prends toute la place']),2);h.car=4}});
 // la couette épouse les dormeurs
 let w=0;PERS.forEach((p,i)=>{const h=p.Hu,o=h.lt=(h.lt||0)+((h.et=='lit'?1:0)-(h.lt||0))*(1-Math.exp(-dt*2.2));w=Math.max(w,o);const q=huV.value,Y=BY+.16,z=h.et=='lit'?h.z:h.lz??h.z;h.lz=z;LITB.forEach(([x,y,r],k)=>q[i*4+k].set(x,Y-.16+y*o-.3*(1-o),z,o>.01?r:0))});huW.value=w<.01?0:w;
 // le gobelet sur sa tête (l'eau elle-même : liquides.js)
 if(doing!='gobelet'&&dGob.b.collisionFilterMask==GS&&S.hold!=dGob)dGob.b.collisionFilterMask=-1;
 {const g=dGob;if(S.gob>0){S.gob-=dt;const h=headB.localToWorld(V(0,1.17,1.12).sub(R.head)),f=V(Math.sin(S.yaw),0,Math.cos(S.yaw));g.b.position.set(h.x+f.x*.02,h.y+.02,h.z+f.z*.02);const d=headB.localToWorld(V(0,1.17,2.1).sub(R.head)).sub(h).normalize();g.b.quaternion.setFromVectors(new CANNON.Vec3(0,1,0),new CANNON.Vec3(-d.x,-d.y,-d.z));{const y=g.dy||0,q=g.b.position;q.set(q.x+d.x*y,q.y+d.y*y,q.z+d.z*y)}g.b.velocity.setZero();g.b.angularVelocity.setZero();if(S.gob<=0){S.hold=null;g.b.collisionFilterMask=1;g.mt=.8;g.b.wakeUp();g.b.velocity.set(f.x*4.5+rnd(-1,1),3.4,f.z*4.5+rnd(-1,1));g.b.angularVelocity.set(rnd(-9,9),rnd(-3,3),rnd(-9,9))}}}};
// avec qui Boba interagit : celui qui est là, plutôt proche, plutôt installé
const choixPar=()=>{let b=-1e9,n=par;PERS.forEach(({Hu:h},i)=>{const s=(h.et=='dehors'?-60:0)-Math.hypot(S.x-h.x,S.z-h.z)*.35+(h.et=='couche'||h.et=='assis'?2.2:0)+rnd(0,5);if(s>b){b=s;n=i}});par=n;qui(par)};
const debut2=()=>{const la_=[0,1].filter(i=>!doitSortir(i));PERS.forEach((p,i)=>avec(i,()=>{Hu.plan=[];if(!la_.includes(i)){Hu.et='dehors';Hu.doing='sortir';HUM.G.visible=false;hsolOff();Hu.plan=retour()}else if(dodo(i)){Object.assign(Hu,{et:'lit',x:1.95,z:-16.5+(i?-1:1)*1.45,yaw:-Math.PI/2,want:-Math.PI/2,dort:1,pn:'lit',doing:'lit',lt:1,plan:[hpose('lit',rnd(40,90),1.6)]})}else if(i!=la_[0]){Object.assign(Hu,{et:'debout',x:-6.2,z:.8,pn:'debout'})}}));par=la_[0]??0;qui(par);if(Hu.et=='dehors'||Hu.et=='lit'){if(Hu.et=='lit'){Object.assign(S,{on:'bed',x:.3,z:-16.5,y:BY+.02,yaw:Math.PI/2,pose:'curl',air:0});doing='humLit';plan=[pose('curl',rnd(20,40),2),pose('loaf',2,2)]}}else{Object.assign(Hu,{et:'couche',x:1.55,z:1.72,yaw:-Math.PI/2})}};
const appelH=()=>{mem.rappel=420;say('Miaou ?',1);let n=0;tous(h=>{if(h.et=='dehors')n++;else if(!h.dort&&h.et!='couche')hdit('Oui, Boba ?',1.6)});if(n)meow('MIAOU !',1,.9)};
/* --- Boba avec eux --- */
const auLit=()=>PERS.some(p=>p.Hu.et=='lit'&&!p.Hu.gl);
Object.assign(B,{
 humBras:['se laisse porter comme un bébé',()=>0,1,()=>[()=>{meow('Mrrp ?',1.2,.3);sPurr();return true},portee(3.2),vueH(4.3,4.9,34),portee(rnd(9,16)),vueH(3.0,5.1,30),portee(rnd(9,20)),lazy(()=>{if(Math.random()<.5)meow('Mrraou…',.95,.4);return descBras()}),()=>{S.vue=null;return true},pose('stand',.5,5),...shake_(),pose('groom',rnd(3,6),4),sat('calin',.5)]],
 humPorteMoi:['demande les bras',()=>la()&&Hu.et=='debout'&&!Hu.porte&&!Hu.bras&&!Hu.cuit&&Hu.v<.1&&rm(Hu.x,Hu.z)==rm()?.2+N.calin*.9:0,200,()=>[...toFloor(),versH(.95,1.6),faceH(),regH(5),()=>{meow('Mia ?',1.2,.5);return true},pose('reach',2.4,5),lazy(()=>{if(Hu.et=='debout'&&Hu.v<.1&&distHC()<2.6&&!ctl()){const i=qI;avec(i,()=>{Hu.plan=[];hstart('porter')})}return[pose('sit',6,4)]})]],
 humLit:['dort avec ses humains',()=>auLit()?.7+N.fatigue*.9+N.calin*.4+(nuit()?.5:0):0,130,()=>{const l=PERS.filter(p=>p.Hu.et=='lit');if(!l.length)return[...toPerch('bed',[.2,-16.5]),pose('loaf',12,2)];const h=pick(l),q=pick([[1.1,h.Hu.z],[l.length>1?.9:1.2,-16.5],[-1.5,h.Hu.z+(h.Hu.z>-16.5?-.7:.7)]]);return[...toPerch('bed',[.2,-16.5]),go(q[0],q[1],.6),pose('knead',rnd(3,6),4),()=>{sPurr();return true},turn_(rnd(-3,3)),pose('loaf',rnd(4,8),2.3),pose('curl',rnd(40,90),1.4),pose('loaf',1.6,2),sat('fatigue',.55),sat('calin',.3)]}],
 humReveilLit:['réveille la maison',()=>auLit()&&(N.faim>.45||hour()>6&&hour()<9.5)?.25+N.faim*1.1+(hour()>5.8&&hour()<9.5?.6:0):0,240,()=>{const l=PERS.map((p,i)=>i).filter(i=>PERS[i].Hu.et=='lit');if(!l.length)return[pose('sit',2,3)];par=pick(l);qui(par);const z=Hu.z;return[...toPerch('bed',[.6,-16.5]),go(2.5,z,.6),face2(Math.PI/2),pose('sit',2,3),()=>{meow('Mia ?',1.2,.35);return true},pose('sit',2.2,3),...[0,1,2].flatMap(()=>[hit(()=>{Hu.cl_=.2;if(Math.random()<.6)hdit(pick(['Mmmh…','Boba… il est tôt','Cinq minutes…','C’est ton tour','Pas moi, demande à l’autre']),1.8)},'bat',.2),pose('sit',rnd(1,2),4)]),()=>{meow('MIAOU !',1,.85);if(hour()>5.8||N.faim>.6){Hu.dort=0;Hu.dem=1;mem.dmd=mem.t;hdit('D’accord, je me lève…',2);avec(par,()=>{Hu.plan=[];hstart('gamelle')})}return true},pose('sit',3,3)]}],
 humJaloux:['s’impose entre ses humains',()=>memeP()&&reveilles()?.16+N.calin*.5:0,220,()=>{const a=PERS[0].Hu,b=PERS[1].Hu;if([a.et,b.et].every(e=>e=='assis'))return[...toPerch('sofa',[1.4,2.0]),()=>{meow('Mraou !',1.05,.6);return true},pose('sit',3,4),turn_(Math.PI),()=>{sPurr();tous(h=>{h.car=6});return true},pose('loaf',rnd(12,25),2.3),sat('calin',.6)];return[...toFloor(),lazy(()=>[go((a.x+b.x)/2,(a.z+b.z)/2,1.5)]),()=>{meow('MIAOU.',1,.8);conv=null;tous(h=>{if(h.et!='dehors')h.regA=0});avec(par,()=>hdit(pick(['Oui, toi aussi on t’aime','Madame est jalouse','Pardon, Boba. On t’écoute']),2.4));return true},regH(4),pose('sit',4,4),pose('rub',1.4,4),sat('calin',.25)]}],
 humLecture:['s’assoit sur les genoux de celui qui lit',()=>la()&&Hu.et=='fauteuil'&&!Hu.gl?.5+N.calin*.8+N.fatigue*.3:0,160,()=>[...toPerch('chair'),lazy(()=>[face2(AC.a+1.2)]),regH(2),pose('knead',rnd(2,4),4),()=>{Hu.car=7;sPurr();if(Math.random()<.5)hdit(pick(['Je ne peux plus tourner la page','Tu lis avec moi ?']),2.4);return true},pose('loaf',rnd(8,14),2.3),pose('curl',rnd(18,35),1.5),sat('calin',.4)]],
 humTravail:['vient s’allonger devant celui qui travaille',()=>la()&&Hu.et=='bureau'&&!Hu.gl?.55+N.calin*.7+N.curio*.2:0,150,()=>[...toPerch('desk'),face2(-Math.PI/2),regH(3),pose('sit',2,4),()=>{meow('Mrrp.',1.1,.4);return true},hit(()=>{sZap();avec(par,()=>hdit(pick(['jjjjjjj ? Merci Boba','Tu as supprimé mon fichier','Non. NON.']),2.2))},'press',.3),pose('loaf',rnd(10,22),2.4),sat('calin',.35)]],
 /* --- le gobelet d'eau --- */
 gobelet:['enfonce sa tête dans le verre d’eau',()=>dGob.eau>.15&&dGob.b.position.y>1.5&&dGob.b.position.y<2.6&&!dGob.gone?.24+N.soif*1.25+N.curio*.35:0,150,()=>[()=>{dGob.b.collisionFilterMask=GS;return true},lazy(()=>{const p=dGob.b.position;return toPerch('table',[clamp(p.x-1.05,.3,3.6),p.z])}),()=>{dGob.b.collisionFilterMask=GS;return true},lazy(()=>[go(clamp(dGob.b.position.x-.8,.3,3.6),dGob.b.position.z,.5),lazy(()=>[face2(dirTo([S.x,S.z],[dGob.b.position.x,dGob.b.position.z]))])]),()=>{const p=dGob.b.position;vue(p.x+.9,2.75,p.z+3.1,30,.35)();return true},()=>{dGob.b.collisionFilterMask=GS;return true},...sniff(1.3),
  ...(Math.random()<.45?[hit(()=>{dGob.rt=0;puff(3,V(dGob.b.position.x,dGob.b.position.y+.3,dGob.b.position.z),'#cfe3ea',.01,.8,.4)},'dab',.25),pose('groom',2,5)]:[]),
  (()=>{let t=0,l=0,x0,z0;const T=rnd(7,12);return dt=>{const p=dGob.b.position;if(dGob.eau<.05||p.y<1.5||S.on!='table')return true;t+=dt;S.want=0;x0??=S.x;z0??=S.z;const f=V(p.x-S.x,0,p.z-S.z).normalize(),k=lss(t,0,.8);S.yaw+=ad(Math.atan2(f.x,f.z)-S.yaw)*(1-Math.exp(-dt*6));S.x=lerp(x0,p.x-f.x*GOBD,k);S.z=lerp(z0,p.z-f.z*GOBD,k);S.pose=t<.7?'gobH':'gobB';S.k=t<.7?6:3.6;dGob.b.collisionFilterMask=GS;if(t>1.3&&(l-=dt)<0){l=.27;dGob.rt=0;dGob.eau=Math.max(.05,dGob.eau-.007);S.lape=1;snd((c,q)=>BRU.joue(c,out,q,'lape',.32)||noise(c,q,.035,1500,2.2,.09))}if(t>T){dGob.b.collisionFilterMask=-1;return true}return false}})(),
  lazy(()=>{dGob.b.collisionFilterMask=-1;S.att=null;if(dGob.eau<.05)return[];if(Math.random()<.3)return[()=>{S.hold=dGob;S.gob=2.6;dGob.b.collisionFilterMask=0;say('?!',1.6);return true},pose('gobC',1.2,7),()=>{meow('Mmmaou ?!',.8,.4);tous(h=>{if(h.et!='dehors'&&!h.dort&&rm(h.x,h.z)==rm())hdit(pick(['Boba !! Ma tête… la tienne !','Attends, je t’aide… trop tard','Je le savais.']),2.4)});return true},pose('gobC',.8,9),...shake_(),pose('alert2',1.2,6)];return[pose('stand',.6,5),...shake_()]}),pose('groom',rnd(3,6),4),()=>{S.vue=null;return true},sat('soif',.75)]]});
const GOBD=.75;
Object.assign(poses,{gobH:P({hy:.8,hz:-.6,hU:2,sU:4,cU:-2,nU:12,dU:-38,m:.2,flz:.42,frz:.38,hlz:-.62,hrz:-.7,tU:20,tC:4,lid:.05}),gobB:P({hy:.8,hz:-.6,hU:0,sU:-9,cU:-20,nU:-34,dU:-54,m:.2,flz:.4,frz:.36,hlz:-.62,hrz:-.7,tU:24,tC:5,tW:6,lid:.35}),gobC:P({hy:.78,hz:-.55,hU:4,sU:4,cU:4,nU:10,dU:-6,m:.3,flz:.42,frz:.34,hlz:-.56,hrz:-.62,tU:40,tC:5,lid:1})});
for(const n of['bercee','gobH','gobB','gobC'])for(const k in poses.sit)poses[n][k]??=0;
perch.brun.barres=[{barre:CH.z+1.04,bx:0,sousY:2.44},{barre:CH.z-1.04,bx:0,sousY:2.44},{barre:CH.x-1.0,bx:1,sousY:2.5}];
{const a0=perch.brun.area,a1=[CH.x-.72,a0[1],a0[2],CH.z+.72];Object.defineProperty(perch.brun,'area',{get:()=>S.bar&&S.bar.on=='brun'?a1:a0,enumerable:true})}   // le temps de passer sous l'accoudoir ou le dossier, elle peut aller jusqu'au bord du siège
for(const[n,et]of[['chair','fauteuil'],['chaise','bureau']]){const y0=perch[n].y,h=()=>y0+(PERS.some(p=>p.Hu.et==et&&!p.Hu.gl)?.76:0);Object.defineProperty(perch[n],'y',{get:h,enumerable:true});perch[n].h=h}
PLN.lit=[[-1.2,5.2,-12.6,38],[-2.6,4.4,-15.0,34],[1.0,6.2,-20.6,38]];PLN.fauteuil=[[AC.x+3.4,4.4,AC.z+2.2,34],[AC.x+1.6,4.9,AC.z+3.9,36]];PLN.bureau=[[1.0,4.7,4.9,36],[2.4,5.2,8.5,40]];

// choix : envie × repos depuis la dernière fois × lassitude × distance, avec une part d'humeur
function next(){choixPar();
 const seq=mem.next;mem.next=null;if(seq&&B[seq]&&Math.random()<.8)return start(seq);if(Math.random()<.6){const k=routine();if(k)return start(k)}
 let best=[],sum=0;for(const k in B){const[,f,cd]=B[k];let s=f();if(!(s>0))continue;const since=mem.t-(mem.last[k]??-1e4);s*=clamp(since/cd,0,1)**1.4;const i=mem.log.lastIndexOf(k);if(i>=0)s*=1-.55*((i+1)/mem.log.length);s*=1+.4*Math.tanh(mem.pref[k]||0);s*=rnd(.75,1.25)+(E.a-.5)*(['folie','balle','chasse','embuscade','coussin','rideau'].includes(k)?.6:['sieste','pain','allonge','sousCoussin','menton'].includes(k)?-.5:0);if(s<=0)continue;const w=Math.exp(s*5.2)-1;best.push([k,w]);sum+=w}
 let r=Math.random()*sum;const k=(best.find(b=>(r-=b[1])<=0)||best[0]||['patrouille'])[0];
 // enchaînements naturels
 mem.next={sieste:pick(['etirer','croquettes','boire','fenetre']),croquettes:pick(['boire','toilette',null]),folie:pick(['toilette','boire',null]),balle:pick(['cacher',null,null]),cacher:pick(['recuperer',null]),betise:pick(['couette','folie',null]),reclamer:'croquettes',coussin:pick(['toilette',null])}[k]||null;start(k)}
const brainTick=dt=>{mem.t+=dt;const slow=S.pose=='curl'||S.pose=='side'?.4:1;for(const k in RATE)N[k]=clamp(N[k]+RATE[k]*dt/60*slow*(k=='jeu'||k=='curio'?.4+v_():k=='fatigue'?1.5-v_():1),0,1)};
let ptr=null,ptrT=0,petT=0;const jeuCam=()=>cam;
/* ---------- Curiosité : elle garde en tête une carte de ce qui l'entoure. Ce qui a changé l'intrigue, l'inquiète un peu ; elle approche par étapes, hésite, renifle, puis touche, marque ou s'en désintéresse ---------- */
const CARTE=new Map(),HAB={};let crI=0,crT=0,saT=0,miT=20;
const endormie=()=>cur.lid>.85||S.pose=='curl'||S.pose=='side',libre_=()=>!ctl()&&!S.air&&!S.flow&&!S.hold&&S.on!='bras'&&S.hy==null&&!S.duv&&!LIB.on;
const champVue=(x,y,z,r=8,cone=1.8)=>{const dx=x-S.x,dz=z-S.z;return Math.hypot(dx,dz)<r&&rm(x,z)==rm()&&Math.abs(ad(Math.atan2(dx,dz)-S.yaw))<cone&&!hidden(V(S.x,S.y+cur.hy+.4,S.z),V(x,y+.08,z),.45)};
const recul=(l=.55)=>lazy(()=>{const x=S.x-Math.sin(S.yaw)*l,z=S.z-Math.cos(S.yaw)*l;return S.on||!floorOK(x,z)||hidden(V(S.x,.55,S.z),V(x,.55,z),0)?[pose('crouch',.35,12)]:[()=>{E.a=Math.min(1,E.a+.05);return true},jump(x,0,z,null,.03,.24),pose('crouch',rnd(.5,1.1),7)]});
const approche=(P,peur,fin=1.05)=>lazy(()=>{const R_=[...(peur>.6?[2.6,1.85]:peur>.3?[1.9]:[]),fin];return R_.flatMap((r,i)=>[lazy(()=>{const p=P(),a=Math.atan2(p[0]-S.x,p[2]-S.z),d=Math.hypot(p[0]-S.x,p[2]-S.z);return d>r+.12?[go(p[0]-Math.sin(a)*r,p[2]-Math.cos(a)*r,peur>.3?(i?.42:.62):.9,peur>.3?'stalk':'walk')]:[]}),
 lazy(()=>{const p=P();return[face2(dirTo([S.x,S.z],[p[0],p[2]]),'crawl')]}),()=>{const p=P();S.att={x:p[0],y:p[1]+.1,z:p[2],t:2.6,o:P};return true},pose(peur>.3?(i%2?'peek':'crouch'):'stand',rnd(.4,1)*(1+peur),4),...(i<R_.length-1&&Math.random()<peur*.6?[recul()]:[])])});
// quelque chose a changé : o = {n:nom, p:()=>[x,y,z], f:force 0 à 1, d:objet, r:distance d'arrêt, haut:nez en l'air}
const intrigue=(o,q=.6)=>{if(endormie()||!libre_()||S.pomp)return;const h=HAB[o.n]||0,p=o.p();S.att={x:p[0],y:p[1]+.1,z:p[2],t:rnd(1.4,2.8),o:o.p};E.a=Math.min(1,E.a+.05+.08*o.f);if(p[1]>.9&&!o.haut||Math.random()>(.3+N.curio*.7)*q/(1+.5*h)||mem.t-(mem.last.flairer??-99)<20)return;mem.neuf={...o,t:mem.t};
 // elle lâche ce qu'elle faisait seulement si ce n'était rien d'important
 if(['sit','loaf','stand','alert2','walk','tuck'].includes(S.pose)&&!/^hum|pompon|pipi|caca|croquettes|boire|litiere|^air|corniche|rambarde|pigeon|voitures|tourC/.test(doing)&&Math.random()<.7)start('flairer');else mem.next='flairer'};
Object.assign(B,{flairer:['va voir ce qui a changé',()=>mem.neuf&&mem.t-mem.neuf.t<45?.5+N.curio*.9:0,6,()=>{const o=mem.neuf;mem.neuf=null;if(!o)return[pose('alert2',1.4,5)];const P=o.p,d=o.d,h=HAB[o.n]||0,peur=clamp(.15+o.f*.7+(E.a-.4)*.5-(E.v-.5)*.4-h*.2,0,1),q=Math.random();HAB[o.n]=h+1;
 return[...toFloor(),approche(P,peur,o.r||1.05),()=>{S.snf=1.7;return true},pose(o.haut?'hume':'eat',rnd(1.2,2.3),4),
  ...(d&&q<.17?[attire(d,rnd(.3,.55)),pin_(d,rnd(.7,1.3)),pose('eat',.7,6)]:d&&q<.42?[swat(d,rnd(1.3,2.6)),...(peur>.35?[recul(.5)]:[]),lazy(()=>near(d,3.2)?[face2(dirTo([S.x,S.z],[d.b.position.x,d.b.position.z]))]:[]),pose('crouch',rnd(.5,1.2),6),...(Math.random()<.45?[lazy(()=>near(d,1.7)?[swat(d,3)]:[])]:[])]:d&&q<.72?[()=>{sPurr();return true},frolle(.42)]:[pose('sit',rnd(2,4),4)]),
  ()=>{E.a=Math.max(.2,E.a-.1);return true},sat('curio',.25),...(Math.random()<.4?[pose('sit',.6,4),pose('groom',rnd(2,4),4)]:[pose('sit',1.4,4)])]}]});
const curioTick=dt=>{
 // le regard suit ce qui l'attire
 if(S.att&&S.att.o&&S.att.t>0){const p=S.att.o();S.att.x=p[0];S.att.y=p[1]+.1;S.att.z=p[2]}
 for(const k in HAB)HAB[k]*=Math.exp(-dt/420);
 if((crT-=dt)<0){crT=.12;if(!endormie()){const d=dyn[crI=(crI+1)%dyn.length];
  if(d&&!d.gone&&d!=S.hold){const p=d.b.position,v=d.b.velocity.length();if(v>.3&&Math.hypot(p.x-S.x,p.z-S.z)<2.4)d.moi=mem.t;
   if(v<.25&&champVue(p.x,p.y,p.z)){const m=CARTE.get(d);if(!m)CARTE.set(d,[p.x,p.y,p.z]);else if(Math.hypot(p.x-m[0],p.y-m[1],p.z-m[2])>.6){const moi=mem.t-(d.moi??-99)<25;CARTE.set(d,[p.x,p.y,p.z]);if(!moi)intrigue({n:'o'+dyn.indexOf(d),d,f:.15,p:()=>[d.b.position.x,d.b.position.y,d.b.position.z]})}}}
  // fenêtre ouverte ou refermée, plaid déplacé
  for(const k in FEN){const F=FEN[k],e=F.t>.5?1:0;if(champVue(F.mid,2.2,F.z+(k!='b'?-.7:.7),11,2.2)){const m=CARTE.get(F);if(m==null)CARTE.set(F,e);else if(m!=e){CARTE.set(F,e);intrigue({n:'f'+k,f:.2,r:1.5,haut:1,p:()=>[F.mid,1.9,F.z+(k!='b'?-.5:.5)]},e?1:.4)}}}
  if(champVue(PLD.c.x,PLD.c.y,PLD.c.z)&&!PLD.pin){const m=CARTE.get(PLD);if(m&&Math.hypot(m[0]-PLD.c.x,m[1]-PLD.c.z)>1.3&&mem.t-(mem.plT||0)>20&&!S.pl)intrigue({n:'plaid',f:.1,r:1.3,p:()=>[PLD.c.x,PLD.c.y,PLD.c.z]},.7);CARTE.set(PLD,[PLD.c.x,PLD.c.z])}}}
 // ce qui bouge dans son champ de vision attire son regard, de moins en moins à force
 if((saT-=dt)<0){saT=.25;if(!S.att||S.att.t<=0){if(!endormie()&&!ctl()&&!['eat','groom','scratch','wrestle','onback','fish','belly','pet'].includes(S.pose)&&!S.pose.startsWith('lech')){let b=null,bs=.22;
   for(const d of dyn){d.hb_=(d.hb_||0)*.985;if(d.gone||d==S.hold)continue;const v=d.b.velocity.length();if(v<.45)continue;const p=d.b.position,D_=Math.hypot(p.x-S.x,p.z-S.z),s=Math.min(v,7)*.3/(1+.22*D_)*(d.toy?1.5:1)/(1+d.hb_);if(s>bs&&champVue(p.x,p.y,p.z,9)){bs=s;b={k:d,o:()=>[p.x,p.y,p.z]}}}
   for(const q of PERS){const h=q.Hu;h.hb_=(h.hb_||0)*.985;if(h.et=='dehors'||h.v<.4)continue;const D_=Math.hypot(h.x-S.x,h.z-S.z),s=h.v*.42/(1+.2*D_)/(1+h.hb_);if(s>bs&&champVue(h.x,3,h.z,10)){bs=s;b={k:h,o:()=>{const o=q.HUM.os[q.HUM.ID.hea],w=q.HUM.G.localToWorld(o.position.clone());return[w.x,w.y,w.z]}}}}
   if(b){const p=b.o();b.k.hb_=(b.k.hb_||0)+1.1;S.att={x:p[0],y:p[1]+.1,z:p[2],t:rnd(.8,2.4),o:b.o}}}}}
 // petites choses qu'elle fait en restant en place
 if((miT-=dt)<0){miT=rnd(14,34);if(libre_()&&!endormie()&&S.v<.05&&S.pose=='sit'&&plan.length&&!(S.att&&S.att.t>0)&&S.mt<=0){const q=Math.random();plan.unshift(...(q<.17?[pose('gratte',rnd(1.1,2),5),pose('sit',.4,5)]:q<.45?[pose('slow',rnd(.9,1.6),3)]:q<.6?[pose('lechP',rnd(1.6,3),4.5)]:q<.7?[pose('yawn',1.2,3)]:q<.85?[pose('alert2',rnd(.8,1.6),5),pose('sit',.3,4)]:[()=>{S.lech=1.1;return true}]))}}};
Object.assign(poses,{gratte:{...poses.sit,hY:7,sY:3,cY:-4,rl:-13,cR:-6,nU:-10,nY:-16,dU:-6,dY:-20,dR:30,hrx:-.17,hry:.86,hrz:.33,flz:.4,frz:.44,flx:.11,frx:-.03,lid:.72,tW:-14}});
/* ---------- Câble interdimensionnel : un petit studio 3D dans la télé. Personnages, décors, textes et incidents tirés au hasard (tout est inventé) ---------- */
const BR_=R,cab=creeTele({B,CZ,L,LS,OM,OUT,PERS,PL,RoundedBoxGeometry,S,THREE,TVX,TVY,VIS,VOL,bones,clamp,cloths,detailsLOD,envC,eyes,furMaterial,geo,headB,idx,ig,jeuCam,mergeGeometries,mirror,noise,roomOf,scene,skel,snd,sun,tagged,uni,get BR_(){return BR_},get LODS(){return LODS},get RB(){return RB},get beams(){return beams},get ctl(){return ctl},get doing(){return doing},get dust(){return dust},get hidden(){return hidden},get lv(){return lv},get mood(){return mood},get okPos(){return okPos},get opt(){return opt},get out(){return out},get room(){return room}});

tvU.mo.value=cab.rt.texture;tvU.sm.value=cab.tex;
const spot={cut:0},TVS={k:'tv',r:'s',mode:'tv',ap:.25,f:32,d:5,az:0,p:V(),dur:1e9};
const tvToggle=()=>{opt.tv=opt.tv=='off'?'on':'off';if(opt.tv=='on')cab.next();spot.cut=3;setLights()};
const spotCam=()=>cab.vue>0&&opt.tv!='off'&&!ctl()&&(roomCam()||room)=='s';
function camTV(dt){const w=scr.getWorldPosition(V());if(room!='s'){room='s';setLights()}TVS.p.set(w.x-.4,w.y+.35,w.z+7.6);if(sh!==TVS){sh=TVS;shT=0;userA=userE=0;userZ=1;fadeReq=1}cp_.copy(TVS.p);ct.copy(w).add(V(0,-.25,0));cf=cam.aspect<1.25?Math.min(75,2*Math.atan(Math.tan(17*D)*1.6/cam.aspect)/D):36;bad=0}
/* ---------- Caméra libre : on tourne la tête, on avance, on se glisse où l'on veut ---------- */
const LIB={on:0,im:0,sg:0,p:V(),q:V(),y:0,ty:0,x:0,tx:0,f:46,tf:46,k:12,g:0,T:0,fd:5,vu:0},LIBS={k:'libre',r:'s',mode:'libre',ap:.28,f:46,d:5,az:0,p:V(),dur:1e9};
const libDir=(y=LIB.y,x=LIB.x)=>V(Math.sin(y)*Math.cos(x),Math.sin(x),Math.cos(y)*Math.cos(x));
const libEntre=()=>{if(LIB.on)return;const d=cam.getWorldDirection(V());LIB.on=1;LIB.g=0;LIB.k=12;LIB.p.copy(cp_);LIB.q.copy(cp_);LIB.y=LIB.ty=Math.atan2(d.x,d.z);LIB.x=LIB.tx=Math.asin(clamp(d.y,-1,1));LIB.f=LIB.tf=clamp(cam.fov,30,62);LIB.T=0;S.vue=null;if(!LIB.vu){LIB.vu=1;hint.textContent='Glisser : regarder · Molette : avancer · Clic droit : se déplacer · G : face à la télé · Échap : caméra automatique';hint.style.opacity=1;setTimeout(()=>hint.style.opacity=0,8000)}};
const libSort=()=>{if(LIB.on){LIB.on=0;LIB.g=0;sh=null;fadeReq=1}};
const passeFen=p=>{{const F=FEN.k,e=p.z-F.z;if(e>-.4&&e<3.25&&F.o>.75&&p.x>F.b[0]+.3&&p.x<F.b[1]-.3&&p.y>2.3&&p.y<F.b[3]-.3)return e<2.55||e>2.95||p.y>4.05}for(const k of['s','b']){const F=FEN[k],e=(p.z-F.z)*-F.d;if(e>-.4&&e<2.05&&F.o>.75&&p.x>F.b[0]+.3&&p.x<F.b[1]-.3&&p.y>1.55&&p.y<F.b[3]-.3)return e<1.35||e>1.85||p.y>4.45}return false};
const libOK=p=>{if(passeFen(p))return true;const r=roomOf(p.x,p.z),q=RB[r];if(OUT[r])return p.x>q[0]-1&&p.x<q[1]+.6&&p.y>q[5]-1&&p.y<q[4]+16&&(r=='c'?p.z>11.15&&p.z<q[3]+2.6:p.z<-25.95&&p.z>q[2]-10)&&!inBox(p,.13);if(q===RB.p)return PAL.libre(p,.22)&&!inBox(p,.13);return q&&p.x>q[0]-.3&&p.x<q[1]+.3&&p.z>q[2]-.3&&p.z<q[3]+.3&&p.y>.3&&p.y<q[4]-.5&&!(p.z<CZ+2.3&&p.z>CZ-1.2&&Math.abs(p.x-TVX)<3.4&&p.y>1.5&&p.y<6.2)&&!inBox(p,.13)};
const libVa=v=>{LIB.T=0;LIB.k=12;const n=Math.max(1,Math.ceil(v.length()/.12)),d=v.clone().divideScalar(n);for(let i=0;i<n;i++){const a=LIB.q.clone().add(d);if(libOK(a)){LIB.q.copy(a);continue}let ok=0;for(const m of[[1,0,1],[1,1,0],[0,1,1],[1,0,0],[0,0,1],[0,1,0]]){if(m[1]&&d.y<0)continue;const b=LIB.q.clone().add(V(d.x*m[0],d.y*m[1],d.z*m[2]));if(libOK(b)){LIB.q.copy(b);ok=1;break}}if(!ok)break}};
const libPeut=()=>!ctl()||S.v<.08&&!C.push&&C.idle>.5;
// assis à côté d'elle, juste au-dessus de son dos : elle dort au premier plan, la télé est en face
const vueCanape=()=>{const w=scr.getWorldPosition(V()),sur=['sofa','dossier','accG'].includes(S.on),x=sur?lerp(S.x,1.8,.45):1.7;if(S.on=='sofa'&&!PERS.some(p=>['couche','assis'].includes(p.Hu.et))){const h=Math.sin(S.yaw),c=Math.abs(h)>.3?Math.sign(h):S.x<1.8?1:-1,p=V(clamp(S.x+c*(.5+.4*Math.max(0,S.z-2)),-1.9,4.2),3.15,3.02),y=Math.atan2(w.x-p.x,w.z-p.z)+c*.16;return{p,v:p.clone().add(V(Math.sin(y),-.3,Math.cos(y)).multiplyScalar(5)),f:65}}return sur?{p:V(clamp(x,-1.5,3.2),5.35,6.3),v:w.clone().lerp(V(S.x,S.y+.4,S.z),.3),f:50}:{p:V(1.6,3.35,2.25),v:w.clone().add(V(0,-.25,0)),f:46}};
const vueTele=()=>{const w=scr.getWorldPosition(V());if(opt.tv=='off')tvToggle();const n=LIB.on?LIB.g+1:1;if(n>2){libSort();return}const c=n==1?vueCanape():{p:V(w.x-.3,w.y+.1,w.z+6.1),v:w,f:40};const loin=cam.position.distanceTo(c.p)>14||room!='s';libEntre();LIB.g=n;const d=c.v.clone().sub(c.p).normalize();LIB.q.copy(c.p);LIB.ty=LIB.y+ad(Math.atan2(d.x,d.z)-LIB.y);LIB.tx=Math.asin(d.y);LIB.tf=cam.aspect<1?68:c.f;LIB.k=3.2;LIB.T=0;if(loin){LIB.p.copy(LIB.q);LIB.y=LIB.ty;LIB.x=LIB.tx;LIB.f=LIB.tf;fadeReq=1}};
function camLibre(dt){LIB.T+=dt;{const g=LIB.q.x+LIB.q.y*3+LIB.q.z*7+LIB.ty*11+LIB.tx*13+LIB.tf;if(g!==LIB.sg){LIB.sg=g;LIB.im=0}else if(!LIB.g&&(LIB.im+=dt)>30){LIB.im=0;libSort();return}}const k=1-Math.exp(-dt*LIB.k);LIB.p.lerp(LIB.q,k);LIB.y+=(LIB.ty-LIB.y)*k;LIB.x+=(LIB.tx-LIB.x)*k;LIB.f+=(LIB.tf-LIB.f)*k;const r=roomOf(LIB.p.x,LIB.p.z);if(r&&room!=r){room=r;setLights()}LIBS.r=room;if(sh!==LIBS){sh=LIBS;shT=0}userA=userE=0;userZ=1;bad=0;cp_.copy(LIB.p);const d=libDir();ct.copy(LIB.p).addScaledVector(d,4);cf=LIB.f;
 const w=scr.getWorldPosition(V()).sub(LIB.p),b=V(S.x,S.y+.5,S.z).sub(LIB.p),W_=w.length(),B_=b.length();const t=(LIB.g||w.dot(d)/W_>.93)&&room=='s'?W_:b.dot(d)/B_>.88?B_:5.5;LIB.fd+=(t-LIB.fd)*(1-Math.exp(-dt*4));if(LIB.pc)LIB.fd=NET.ec.getWorldPosition(V()).distanceTo(LIB.p);LIBS.ap=LIB.pc?.02:t==W_?.07:B_<2.2?.55:.22;
 if(ctl()&&S.v>.35||LIB.T>420&&!(w.dot(d)/W_>.9))libSort()}
function step(dt,t){
 if(RAG&&RAG.on){S.want=0;S.tr=0;S.v=S.vx=S.vz=S.turn=S.ta=0;S.pose=RAG.ph==2?'rise':'settle';S.k=9;S.att=null}
  else if(petT>0&&!S.air){petT-=dt;S.want=0;S.tr=0;if(S.under<.1&&S.pose!='curl'&&S.pose!='side'&&S.pose!='tuck'&&S.pose!='loaf'&&!['sprawl','flat','chin','crawl'].includes(S.pose)&&!S.duv)S.pose='pet';S.k=4}
 else{S.tr=0;if(!plan.length)next();const f=plan[0];if(f(dt)){const i=plan.indexOf(f);if(i>=0)plan.splice(i,1)}}
 {const low=['buste','busteD','joueH','loaf','tuck','curl','side','flat','chin','sprawl','belly'],sit=['sit','groom','lechP','lechE','lechJ','lechA','pet','yawn','slow','gratte'],fast=['playbow','over','dab','wrestle','onback','fish','bat','reach','press','leap','fight','run','crouch','load','fly1','land','absorb','skid','scratch','squat','chaseT'];
  const cl=low.includes(S.pose)?'L':sit.includes(S.pose)?'S':fast.includes(S.pose)?'F':'H';
  if(S.air||S.flow)S.mt=0;else if(S.pose!=S.lp&&S.lc){const m=(S.pose=='side'||S.pose=='belly')&&S.lp!='side'&&S.lp!='belly'?(S.lc=='L'?['flop1',.34]:['flop1',.55]):{LH:['rise',.42],LF:['rise',.2],HL:['settle',.5],FL:['settle',.42],SL:['settle',.36],LS:['settle',.42],SH:['part',.44],HS:['half',.32],FS:['half',.24]}[S.lc+cl];if(m){S.mid=m[0];S.mt=m[1]}}
  S.lp=S.pose;S.lc=cl;if(S.mt>0){S.mt-=dt;S.want=Math.min(S.want||0,.12);S.tr*=.25}}
 {const k=ctl()?.45:['bonjour','calin','frotter','offrande','reclamer','miauler'].includes(doing)?1:0;S.sal=(S.sal||0)+(k-(S.sal||0))*(1-Math.exp(-dt*1.8))}
 {const sk=S.skid>0&&S.pose=='skid'&&S.v>.45&&!S.on&&!S.air;if(sk&&!S.skS&&glissant())sBruit('derape',clamp(S.v*.14,.15,.7),{taux:rnd(.95,1.12)});S.skS=sk} // elle dérape sur le parquet : pattes qui glissent, griffes qui cherchent prise
 {S.want=(S.want||0)*(1-.45*(S.duck||0))*(1-.4*clamp(Math.abs(S.tp||0)/.6,0,1));if(S.fpas>t)S.want=0;else if(S.on&&!S.air&&!S.hors&&perch[S.on].route)S.want=Math.min(S.want,.85);const w=S.want||0,v0=S.v;if(S.pat>0){S.pat-=dt;if((S.pk=(S.pk||0)-dt)<0){S.pk=.085;puff(1,fwd(-.62,.03,rnd(-.14,.14)),'#cfc4b2',.007,.7,.6,1);if(Math.random()<.6)snd((c,q)=>BRU.joue(c,out,q,'tic',.55,{taux:rnd(.9,1.3)})||noise(c,q,.045,2500+Math.random()*900,1.8,.1))}if(w<1.5||S.v>1.9||S.air||S.on)S.pat=0}else if(w>2.3&&S.v<.75&&S.wf<1.2&&!S.air&&!(S.skid>0)&&t>(S.pt0||0)&&glissant()){S.pt0=t+2.5;if(Math.random()<.8)S.pat=rnd(.26,.46)}if(S.skid>0){S.skid-=dt;S.skt=(S.skt||0)+dt;if(S.v>.9&&S.skt>.09){S.skt=0;puff(1,fwd(-.3,.03,rnd(-.2,.2)),'#cfc4b2',.007,.6,.5,1);if(Math.random()<.35)sScratch()}if(S.v<.55)S.skid=0;else if(!S.on&&!S.air&&w<.5){if(glissant())S.skid=Math.max(S.skid,.03);S.pose='skid';S.k=9}}
  S.wf=(S.wf||0)+(w-(S.wf||0))*(1-Math.exp(-dt*11));const a=S.wf>S.v?(S.pat>0?2.6:w>2?9.5:3.6):S.skid>0?(glissant()?4.6:9):S.v>1.7?7.5:5.2;S.v=Math.max(0,S.v+clamp((S.wf-S.v)*10*dt,-a*dt,a*dt));if(w==0&&S.v<.02){if(S.v>0&&S.mo>.7)S.sv-=.22;S.mo=0;S.v=0}else S.mo=Math.max(S.mo||0,S.v);S.ac=(S.ac||0)+((S.v-v0)/Math.max(dt,1e-3)-(S.ac||0))*(1-Math.exp(-dt*9))}
 {const k=S.v>1.7?95:60;S.ta=(S.ta||0)+(((S.tr||0)-S.turn)*k-(S.ta||0)*15)*dt;S.turn+=S.ta*dt;S.turn=clamp(S.turn,-7,7);S.yaw+=S.turn*dt}
 {const fx=Math.sin(S.yaw)*S.v,fz=Math.cos(S.yaw)*S.v,k=1-Math.exp(-dt*(S.skid>0?2.6:S.v>1.7?7:22));let dx_=(fx-(S.vx||0))*k,dz_=(fz-(S.vz||0))*k;if(S.v>2.6&&!S.on&&!S.air){const l=Math.hypot(dx_,dz_),m=lerp(70,glissant()?ADH.sol:ADH.tapis,smoothstep(S.v,2.6,3.9))*dt;if(l>m){dx_*=m/l;dz_*=m/l}}S.vx=(S.vx||0)+dx_;S.vz=(S.vz||0)+dz_;const l=S.vx*Math.cos(S.yaw)-S.vz*Math.sin(S.yaw);S.slip=(S.slip||0)+(clamp(l/1.5,-1,1)-(S.slip||0))*(1-Math.exp(-dt*10));if(RAG&&!RAG.on)derape(l,dt)}
 if(S.chu){S.air=1;S.vc=(S.vc||0)-31*dt;S.y+=S.vc*dt;S.pose='land';if(S.y<=0){S.y=0;S.air=0;S.chu=0;recoit(S.vc);S.vc=0;S.sv=-1.2;if(!floorOK(S.x,S.z)){const q=cell(S.x,S.z);S.x=wx(q%GR.w);S.z=wz(q/GR.w|0)}}}
 if(S.pitF!=null)S.pit+=(S.pitF-S.pit)*(1-Math.exp(-dt*22));else if(S.air&&!S.flow){const vy=(S.y-(S.py??S.y))/Math.max(dt,1e-3),vh=Math.hypot(S.x-(S.px??S.x),S.z-(S.pz??S.z))/Math.max(dt,1e-3);S.pit+=(clamp(Math.atan2(vy,Math.max(vh,2.4))*.72,-.72,.85)*(S.pose=='reach'?.2:1)-S.pit)*(1-Math.exp(-dt*17))}else S.pit=(S.pit||0)*Math.exp(-dt*11);S.px=S.x;S.py=S.y;S.pz=S.z;
 S.nez=0;if(!S.on)S.hors=0;if(S.v>2.6&&!S.on&&!S.air)devant();
 if((S.v>.01||Math.hypot(S.vx,S.vz)>.01)&&!S.air){S.x+=S.vx*dt;S.z+=S.vz*dt;
  if(S.on){const a=perch[S.on].area,R_=perch[S.on].route;S.x=clamp(S.x,a[0],a[1]);S.z=clamp(S.z,a[2],a[3]);if(S.on=='cour')for(const o of COUR.obs){const m=.26;if(S.x>o[0]-m&&S.x<o[1]+m&&S.z>o[2]-m&&S.z<o[3]+m){const e=[S.x-o[0]+m,o[1]+m-S.x,S.z-o[2]+m,o[3]+m-S.z],i=e.indexOf(Math.min(...e));if(i==0)S.x=o[0]-m;else if(i==1)S.x=o[1]+m;else if(i==2)S.z=o[2]-m;else S.z=o[3]+m}}if(R_&&!S.hors){const q=R_.proj(S.x,S.z);S.x=q.x;S.z=q.z}const H_=perch[S.on].h2;if(H_&&S.hy==null){const v=Math.hypot(S.vx,S.vz);if(v>.02){const lim=S.y+.95,d_=Math.atan2(S.vx,S.vz);if(large(H_,S.x+S.vx/v*.5,S.z+S.vz/v*.5,d_)>lim){const ox=S.x-S.vx*dt,oz=S.z-S.vz*dt,sx=Math.sign(S.vx),sz=Math.sign(S.vz);if(Math.abs(S.vx)>.02&&large(H_,S.x+sx*.5,oz,sx*1.5708)<=lim)S.z=oz;else if(Math.abs(S.vz)>.02&&large(H_,ox,S.z+sz*.5,sz>0?0:3.1416)<=lim)S.x=ox;else{S.x=ox;S.z=oz}}}}}
  else if(!S.trou)for(const b of solids)if(b.nav&&b.y0<.8){const cx=clamp(S.x,b.x0,b.x1),cz=clamp(S.z,b.z0,b.z1),d=Math.hypot(S.x-cx,S.z-cz),q=b.fin?.2:.36;if(d<q&&d>1e-4){const nx=(S.x-cx)/d,nz=(S.z-cz)/d,vn=S.vx*nx+S.vz*nz;S.x=cx+nx*q;S.z=cz+nz*q;if(vn<0){if(vn<-3.1&&cogne(nx,nz,-vn))break;if(vn<-1.5){S.sv=-.9;S.v*=.45}S.vx-=vn*nx;S.vz-=vn*nz}}}
  if(!S.on&&!S.trou&&(ctl()||LOCO.has(S.pose)&&S.want>0&&!S.flow&&!S.rel))museau(dt,1)}
 else if(!S.on&&!S.air&&!S.trou&&!S.flow&&!S.rel&&Math.abs(S.turn)>.25&&(ctl()||LOCO.has(S.pose)))museau(dt,0);
 // ce dont elle a reculé pour tourner sur place lui est rendu quand elle prend la pose suivante (se dresser, griffer, flairer)
 if(NZ.x||NZ.z){if(S.v>.3||S.air||S.on)NZ.x=NZ.z=0;else if(!LOCO.has(S.pose)&&!(CP&&CP.n.head.o.length()>.1)){const k=1-Math.exp(-dt*4);S.x-=NZ.x*k;S.z-=NZ.z*k;NZ.x*=1-k;NZ.z*=1-k;if(Math.hypot(NZ.x,NZ.z)<.004)NZ.x=NZ.z=0}}
 const mv=S.pat>0?1:clamp(S.v/.7+Math.abs(S.turn)*.35,0,1);S.amp+=(mv-S.amp)*(1-Math.exp(-dt*9));{const v=S.pat>0?Math.max(S.v,2.3):S.v,tg=smoothstep(v,2.05,2.5)+smoothstep(v,2.8,3.3);S.ga=(S.ga||0)+clamp(tg-(S.ga||0),-dt*5,dt*9);const G=S.ga,Tw=lerp(1.22,.65,clamp(v/1.9,0,1)),Tt=lerp(.56,.46,clamp((v-2)/1,0,1)),Tg=lerp(.44,.35,clamp((v-2.8)/1.7,0,1));S.T=G<1?lerp(Tw,Tt,G):lerp(Tt,Tg,G-1);S.du=G<1?lerp(.66,.52,G):lerp(.52,.36,G-1);
  S.ex=clamp((S.ex||0)+dt*(v>2.8?.16:v>1.5?.03:-.05),0,1);S.bp=(S.bp||0)+dt*lerp(cur.lid>.9?1.5:2.4,8.5,S.ex*S.ex)}S.ph=(S.ph+dt*(mv>.04&&!(S.skid>0&&S.pose=='skid'&&S.v>.45&&!S.on)?1/S.T:0))%1;
 if(S.on&&!S.air&&perch[S.on].h2&&S.hy==null){const P_=perch[S.on],fx=Math.sin(S.yaw)*.4,fz=Math.cos(S.yaw)*.4,k=1-Math.exp(-dt*9),lim=S.y+.95;let yf=large(P_.h2,S.x+fx,S.z+fz,S.yaw),r_=P_.barre&&yf>(S.sr??yf)+.1?.5:1,yr=large(P_.h2,S.x-fx*r_,S.z-fz*r_,S.yaw);if(yf>lim)yf=S.sf??S.y;if(yr>lim)yr=S.sr??S.y;S.sf=(S.sf??yf)+(yf-(S.sf??yf))*k;S.sr=(S.sr??yr)+(yr-(S.sr??yr))*k;S.y+=(Math.max((S.sf+S.sr)/2,Math.min(large(P_.h2,S.x,S.z,S.yaw),lim)-.3)-S.y)*k;S.tq=clamp(Math.atan2(S.sf-S.sr,.8),-.6,.6)}if(PERS.at(-1).Hu.et=='dehors'){const c=PERS.some(p=>p.Hu.et=='couche'),as=PERS.filter(p=>p.Hu.et=='assis'),o=S.on=='sofa'&&!S.air,a=c?[-.8,3.1,1.5,2.75]:as.length?[-.8,3.2,1.5,as.some(p=>Math.abs(S.x-p.Hu.x)<1.15)?1.72:2.35]:A0;perch.sofa.area=[a[0],Math.max(a[1],o?S.x:-9),a[2],Math.max(a[3],o?S.z:-9)]}
 if(S.on&&!S.air&&perch[S.on].h2&&S.hy==null);else{S.sf=S.sr=null;S.tq=(S.tq||0)*Math.exp(-dt*10);if(S.on&&perch[S.on].h&&!S.air)S.y+=(perch[S.on].h(S.x)-S.y)*(1-Math.exp(-dt*9))}
 {let y=9;if(!S.on&&!S.air)for(const d of[-.6,-.1,.35,.8,1.1+S.v*.35])y=Math.min(y,plafond(S.x+Math.sin(S.yaw)*d,S.z+Math.cos(S.yaw)*d));{const Bq=BARQ();if(Bq&&S.on&&!S.air&&!S.elan)for(const d of[-.6,-.25,.1,.45,.8,1.15])if(Math.abs((Bq.bx?S.x+Math.sin(S.yaw)*d:S.z+Math.cos(S.yaw)*d)-Bq.barre)<.24)y=.5}if(S.trou)y=Math.min(y,S.x<-14.75&&S.z<3.4?.7:1.1);S.duck=(S.duck||0)+(clamp((1.75-y)/.82,0,1)-(S.duck||0))*(1-Math.exp(-dt*7))}
 let g=poses[S.mt>0?S.mid:S.pose];if(S.duck>.01){const b=['L','S'].includes(S.lc)&&S.pose!='curl'&&S.pose!='side'?poses.chin:S.lc=='L'?g:poses.rampe,o={};for(const k in g)o[k]=lerp(g[k],b[k],S.duck);g=o}const K_=S.mt>0?5.6:S.k;for(const k in cur){const w=Math.min(17,K_*(/^[nd][UYR]|dR/.test(k)?2:/^[hs][yUY]|rl/.test(k)?1.75:/^t/.test(k)?1.15:1.55));cv_[k]=((cv_[k]||0)+w*w*(g[k]-cur[k])*dt)/(1+2*w*dt*.92);cur[k]+=cv_[k]*dt}if(S.flow)for(const k in S.flow){const e=(S.flow[k]-cur[k])*(1-Math.exp(-dt*20));cur[k]+=e;cv_[k]=clamp(e/Math.max(dt,1e-3),-120,120)*.3}cur.lid=clamp(cur.lid,0,1);
 S.sv+=(-170*S.sq-15*S.sv)*dt;S.sq=clamp(S.sq+S.sv*dt,-.2,.1); // amorti à la réception
 let tx=null;const bv=dBall.b.velocity;if(bv.length()>.3&&!S.on)tx=ball.position;else if(ptr&&t-ptrT<4)tx=ptr;
 let ly,lu;if((S.gt=(S.gt||0)-dt)<=0){S.gt=rnd(.9,4.2);S.gy=rnd(-1,1)*rnd(8,48);S.gu=rnd(-9,12)}ly=S.gy||0;lu=S.gu||0;
 if(tx){const hy=S.y+cur.hy+.4;ly=ad(Math.atan2(tx.x-S.x,tx.z-S.z)-S.yaw)/D;lu=Math.atan2(tx.y-hy,Math.hypot(tx.x-S.x,tx.z-S.z))/D;if(Math.abs(ly)>120)ly=0;ly=clamp(ly,-52,52)*.75;lu=clamp(lu,-30,25)}
 const F_=S.att&&(S.att.t-=dt)>0?S.att:fly.on&&!['curl','side','eat','flat'].includes(S.pose)&&fly.p.distanceTo(V(S.x,S.y+1,S.z))<7?fly.p:dot.on>0?dot.p:null;if(F_){const hy=S.y+cur.hy+.4,q=ad(Math.atan2(F_.x-S.x,F_.z-S.z)-S.yaw)/D;if(Math.abs(q)<125){ly=clamp(q,-62,62)*.8;lu=clamp(Math.atan2(F_.y-hy,Math.hypot(F_.x-S.x,F_.z-S.z))/D,-35,48)}}if(S.pose=='hume'||S.pose=='joue'){ly=0;lu=0}if(S.pose=='groom'){ly=0;lu=Math.sin(t*5.5)*7}if(S.pose=='eat'){ly=0;lu=t%6.5>5?16:Math.sin(t*8)*3.5}if(S.startle>(S.stP||0)+.05&&!(S.stT!=null&&S.stT<.5)){S.stT=0;S.stA=clamp(S.startle/.8,.55,1.25)}S.stP=Math.max(0,S.startle||0);if(S.stT!=null){const u0=S.stT/.3;S.stT+=dt;if(u0<1&&S.stT>=.3)S.sv-=1.1*S.stA;if(S.stT>1.2)S.stT=null}if(S.startle>0){S.startle-=dt;S.sv+=S.startle>.8?-2*dt*20:0}if(S.pose=='curl'||S.pose=='side'||S.pose=='pet'||S.pose=='fight'||S.pose=='belly'||S.pose=='wrestle'||S.pose=='onback'||S.pose=='fish'||S.pose=='scratch'||S.pose=='press'||S.pose=='peek'||S.air){ly=0;lu=S.pose=='pet'?Math.sin(t*2)*4:0}if(S.pose=='walk'||S.pose=='run')ly=ly*.35+clamp((S.hd||0)/D*.75,-46,46);
 if(RAS_.has(S.pose))lu=Math.min(lu,30-cur.dU); // au ras du sol, elle regarde par en dessous sans renverser la tête
 {const w=9;S.vY=((S.vY||0)+w*w*(ly-S.lookY)*dt)/(1+2*w*dt);S.lookY+=S.vY*dt;S.vU=((S.vU||0)+w*w*(lu-S.lookU)*dt)/(1+2*w*dt);S.lookU+=S.vU*dt}
 // l'assise du canapé s'enfonce sous son poids
 const low=1-clamp((cur.hy-.25)/.5,0,1),sf=S.on&&perch[S.on].soft,dw=sf&&!S.air&&!S.duv?.06+.085*low-S.sq*.35:0;S.dn+=(dw-S.dn)*(1-Math.exp(-dt*(dw>S.dn?10:2.4)));if(sf)S.dp=[S.x,S.y,S.z];if(S.dp&&S.dn>.004)dent.value.set(S.dp[0],S.dp[1],S.dp[2],S.dn);else dent.value.set(0,99,0,0);S.oy=(S.oy||0)+((sf&&!S.air?.0-S.dn*.95+.02*low:0)-(S.oy||0))*(1-Math.exp(-dt*14));
 {const tg=S.on=='bed'&&!S.air?(S.duv?-.18:S.x>XE-.15?(Math.abs(S.z-ZL)<.75?-.18:.16):0):0;S.lw=(S.lw||0)+(tg-(S.lw||0))*(1-Math.exp(-dt*7))}relief(dt);if(RAG&&RAG.on){RAG.tick(dt,t);const f=RAG.frot;if(f&&f.v>.35)bTenu('corps','frottepoil',clamp((f.v-.3)*.1,0,.55)*clamp(.4+f.pt/7,.4,1.6),{taux:clamp(.75+f.v*.07,.75,1.5),lp:f.q=='sol'&&plaidSol()?700:1300+f.v*900})} // son poil qui frotte : selon la vitesse, et ce qu'il y a de corps posé
 cat.position.set(S.x,S.y+S.oy+S.lw,S.z);cat.rotation.y=S.yaw;cat.updateMatrixWorld();
 applyPose(t,dt);
 const gy=S.on||S.air&&S.y>1?null:.012;cb.position.set(S.x-Math.sin(S.yaw)*.05,S.on?S.y+(sf?.09-S.dn*.6:.012):S.rel?PAL.solB(S.x,S.z)+.014:.012,S.z-Math.cos(S.yaw)*.05);cb.rotation.y=S.yaw;cb.material.opacity=S.on=='rampe'?0:S.air?.12:sf?.4:S.rel&&S.y?.24:.62;
 // corps complet du chat face aux objets : tronc, tête, pattes, queue
 catB.forEach(({b,n,r,o})=>{const w=cat.localToWorld((o?pos[n].clone().add(V(...o).applyQuaternion(quat[n])):pos[n]).clone());if(S.under>.3)w.y=-3;const p=b.position,dv=[w.x-p.x,w.y-p.y,w.z-p.z];if(Math.hypot(...dv)>.7||dt<=0){p.set(w.x,w.y,w.z);b.velocity.setZero()}else b.velocity.set(...dv.map(v=>clamp(v/Math.max(dt,.004),-13,13)))});
 palTick(dt,t);ridTick(dt);const vis=VIS[room||'s'];for(const c of cloths)if(vis.includes(c.room)||c.pin){const cz=c.top[2],cx=(c.top[0]+c.top[c.top.length-3])/2,nr=!!c.pin||Math.hypot(S.x-cx,S.z-cz)<3.2;
  // le vent de la fenêtre ouverte gonfle le rideau ; deux fenêtres ouvertes font courant d'air ; quelqu'un qui passe le remue
  const F_=FEN[c.room],o_=F_?F_.o:0,leg=c.leg||1,W_=[0,0],sp_=nr?catB.map(({b,r})=>[b.position.x,b.position.y,b.position.z,r]):[];let act=nr;
  if(o_>.03){const g=AIR.toile(c.room)*leg;W_[1]+=(c.room=='b'?1:-1)*g;W_[0]+=.42*g*Math.sin(t*.31+cx);act=true}
  {const m=(x,z,vx,vz,k)=>{const d=Math.hypot(x-cx,z-cz),q=k*(1-smoothstep(d,.9,3));if(q>.01){W_[0]+=vx*q;W_[1]+=vz*q;act=act||Math.hypot(vx,vz)>.3}};m(S.x,S.z,S.vx||0,S.vz||0,1.1);for(const{Hu:h}of PERS)if(h.et!='dehors'&&h.v>.2)m(h.x,h.z,Math.sin(h.yaw)*h.v,Math.cos(h.yaw)*h.v,2.6)}
  for(const q of capsules())if(Math.hypot((q.a.x+q.b.x)/2-cx,(q.a.z+q.b.z)/2-cz)<2.4){act=true;for(let i=0;i<3;i++)sp_.push([lerp(q.a.x,q.b.x,i/2),lerp(q.a.y,q.b.y,i/2),lerp(q.a.z,q.b.z,i/2),q.r*.92])}
  if(!act&&(c.sk=(c.sk||0)+1)%3)continue;c.step(Math.min(dt,1/40),t,sp_,W_[0]||W_[1]?W_:null);c.flush()}
 brainTick(dt);curioTick(dt);
 // --- émotions, perceptions, visiteurs
 if(S.shk>0){if(S.shk>.85)snd((c,t)=>{for(let i=0;i<9;i++)noise(c,t+i*.07,.05,900,1,.09)});if(Math.random()<dt*14)puff(1,fwd(rnd(-.4,.5),.7),'#b9ada0',.006,1.1,.7,1.5);S.shk-=dt}if(S.snf>0)S.snf-=dt;
 E.a+=((.25+.55*vigor())-E.a)*dt*.03;E.v+=(.55-E.v)*dt*.012;if(S.yawn>0)S.yawn-=dt;
 food=clamp(food,0,1);bowl1.mesh.children.forEach((o,i)=>{if(i<16)o.visible=i<food*16});
 {const h=hour();for(const r of[8,19])if(Math.abs(h-r)<.02&&food<.9){if(la()){if(!PERS.some(p=>p.Hu.doing=='gamelle')&&!Hu.dort)hstart('gamelle')}else{food=1;heard(bowl1,2)}}if(food<=0&&(mem.vide=(mem.vide||0)+dt)>420){food=1;mem.vide=0}}
 fly.next-=dt;if(!fly.on&&fly.next<0){fly.on=rnd(45,80);const q=rndFloor(rm());fly.p.set(q[0],3,q[1]);fly.m.visible=true}if(fly.on){fly.on-=dt;const q=RB[rm()];fly.v.add(V(rnd(-1,1),rnd(-1,1)*.7+(1.9-fly.p.y)*.09,rnd(-1,1)).multiplyScalar(dt*46)).multiplyScalar(Math.exp(-dt*2.6));if(fly.v.length()>3.4)fly.v.setLength(3.4);fly.p.addScaledVector(fly.v,dt);fly.p.set(clamp(fly.p.x,q[0]+.5,q[1]-.5),clamp(fly.p.y,.5,4.6),clamp(fly.p.z,q[2]+.5,q[3]-.5));if(inBox(fly.p,.08))fly.v.multiplyScalar(-1);fly.m.position.copy(fly.p);fly.m.rotation.y=Math.atan2(fly.v.x,fly.v.z);if(fly.on<=0){fly.on=0;fly.m.visible=false;fly.next=rnd(200,420)}}

 dot.mv*=Math.exp(-dt*1.1);if(dot.on>0){dot.on-=dt;dot.m.visible=true;dot.m.position.set(dot.p.x,.025,dot.p.z);if(dot.on<=0)dot.m.visible=false}
 if(dot.on>1&&!ctl()&&doing!='pointeur'&&!S.air&&!S.on&&S.under<.1&&N.fatigue<.85&&(S.dc=(S.dc||0)-dt)<0&&rm()==rm(dot.p.x,dot.p.z)){S.dc=2;start('pointeur')}
 if(S.pose=='eat'&&doing=='boire'&&(S.sp=(S.sp||0)-dt)<0){S.sp=.28;splash()}
 ribbon();
 if(S.tap&&doing!='robinet')S.tap=0;jet.visible=!!S.tap;if(S.tap){jet.scale.x=jet.scale.z=1+.12*Math.sin(t*31);if((S.sp=(S.sp||0)-dt)<0){S.sp=.13;puff(2,V(EV.jx,EV.y+.03,EV.jz),'#dcebf2',.009,.9,.35,3);snd((c,t)=>noise(c,t,.13,3200,1,.03))}}
 // niveau du matelas, et drap posé sur son dos
 S.under+=clamp((S.duv&&S.x<XE-.25?1:0)-S.under,-dt*2,dt*2);S.dv=(S.dv||0)+((S.duv?1:0)-(S.dv||0))*(1-Math.exp(-dt*(S.duv?9:5)));lump.value.w=S.dv>.01?S.dv:0;
 if(S.dv>.01){const P_=[['head',.25,.07,.12],['neck',.24,.02,0],['chest',.3,0,0],['spine',.31,0,0],['hips',.33,0,0],['t1',.13,0,0],['t4',.12,0,0],['t7',.13,0,0]];P_.forEach(([n,q,y,z],i)=>{const w=cat.localToWorld(pos[n].clone().add(V(0,y,z).applyQuaternion(quat[n])));drape.value[i].set(w.x,w.y,w.z,q)})}
 S.mouth=Math.max(0,S.mouth-dt);mouthM.scale.set(.02+(S.yawn>0?.004:0),.001+(S.yawn>0?.031*Math.sin(clamp(S.yawn/1.5,0,1)*Math.PI):.012*Math.min(1,S.mouth*6)),.0165);{const y=S.yawn>0?Math.sin(clamp(S.yawn/1.5,0,1)*Math.PI):0;yawnG.visible=y>.55}mouthM.visible=S.mouth>0||S.yawn>0;
 // langue : elle se lèche la truffe après avoir mangé, bâillé, ou comme ça ; elle lape son eau ; elle se lave
 {const P=S.pose,ok=cur.lid<.9&&!S.hold&&!S.air&&!(S.yawn>0)&&!(S.mouth>0);if(S.av_!=P){if(S.av_=='eat'||S.av_=='yawn')S.lech=S.av_=='eat'?1.65:.55;S.av_=P}S.lp_=(S.lp_??rnd(12,40))-dt;if(S.lp_<0){S.lp_=rnd(26,80);if(['sit','stand','walk','loaf','tuck','alert2','salut'].includes(P))S.lech=pick([.55,1.1,1.1])}
  let l=0,o=0;S.lq=0;if(S.lech>0){const b=Math.ceil(S.lech/.55);S.lech-=dt;if(ok){const u=1-(Math.max(0,S.lech)%.55)/.55;l=Math.pow(Math.max(0,Math.sin(u*Math.PI)),.6);langue(l,2.3,.35,(b%2?1:-1)*lerp(-.55,.55,u));o=l;S.lq=l;if(b!=S.lb_){S.lb_=b;snd((c,q)=>noise(c,q,.07,1900,.8,.01))}}else langue(0,0,0,0)}
  else if(ok&&(P=='groom'||P.startsWith('lech'))){const a=P=='groom'?(t%7.5>4.4||GES&&GES.mord>.4?0:Math.sin(t*5.5)):Math.sin(t*(P=='lechP'?7:6.2)+.5);l=.62*Math.pow(Math.max(0,a),.7)*(P=='lechA'?1-(S.lv_||0):1);langue(l,-.9,-.25,0);o=l}
  else if(ok&&P=='eat'&&Math.hypot(bowl2.b.position.x-S.x,bowl2.b.position.z-S.z)<1.7){l=.72*Math.max(0,Math.sin(t*20));langue(l,-2.2,-.2,0);o=.6}
  else langue(0,0,0,0);
  // la mâchoire : bâille, miaule, croque, tient un jouet
  {const y=S.yawn>0?Math.sin(clamp(S.yawn/1.5,0,1)*Math.PI):0,m=S.mouth>0?(S.md?VOX.bouche(S.mg,1-S.mouth/S.md):.44*Math.min(1,S.mouth*6)):S.md=0,cq=ok&&P=='eat'&&!l&&!(S.lech>0)&&food>.02?.1+.1*Math.sin(t*10.5):0,k=Math.max(y,m,.2*o,cq,S.hold&&!S.grip&&!S.hug&&S.hold!=dSac?(S.mach&&GES?GES.jaw:.24):0,GES&&GES.mord>.05?GES.mord*(.13+.11*Math.sin(t*41)):0);S.gu_=(S.gu_||0)+(k-(S.gu_||0))*(1-Math.exp(-dt*26));bouche(S.gu_<.015?0:S.gu_);mouthM.visible=yawnG.visible=false}
  // pupilles, moustaches et griffes suivent son humeur
  const ch=['playbow','over','dab','bat','stalk','peek','crouch','load','wrestle','onback','fish','alert2','press'].includes(P)||S.pomp?1:0,pe=S.startle>0?1:0,f=(k,v,q)=>S[k]=(S[k]??v)+(v-(S[k]??v))*(1-Math.exp(-dt*q));
  eyeU.open.value=f('pu_',clamp(L[mood].pu+(pe?.35:ch?.2:cur.lid>.35?-.12:-.03),.25,1),pe||ch?5:1.1);moustaches(f('mo_',pe?-1:ch?1:cur.lid>.6?-.35:.05,6),S.my,S.mz);griffes(GES?GES.gr:0)}
 if(S.cov){S.cu=Math.min(1,(S.cu||0)+dt*.8);const e=S.cu*S.cu*(3-2*S.cu),b=dPil.b,sx=Math.sin(S.yaw),sz=Math.cos(S.yaw),br=Math.sin(t*1.7)*.012,q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2+.06,0,.12)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),S.yaw+Math.PI/2));b.position.set(lerp(dPil.c0.x,S.x+sx*.02,e),lerp(dPil.c0.y,S.y+cur.hy+.3+br,e)+Math.sin(e*Math.PI)*.35,lerp(dPil.c0.z,S.z+sz*.02,e));const o=new THREE.Quaternion(dPil.q0.x,dPil.q0.y,dPil.q0.z,dPil.q0.w).slerp(q,e);b.quaternion.set(o.x,o.y,o.z,o.w);b.velocity.setZero();b.angularVelocity.setZero()}
 if(S.wet>0){S.wet=Math.max(0,S.wet-dt/75*(S.shk>0?9:1));uni.uWet.value=smoothstep(S.wet,0,.6);if(S.wet>.25&&(S.gt_=(S.gt_||0)-dt)<0){S.gt_=rnd(.08,.3)/S.wet;puff(1,fwd(rnd(-.6,.6),.35,rnd(-.15,.15)),'#cfe2ea',.011,.3,.2,6)}}
 croqTick(dt,t);if(S.hold==dSac)sacTenu(dt,t);else if(S.hold&&!S.grip&&!S.hug&&S.hold!=dGob)pendu(S.hold,dt);else if(S.hold){PE.d=null;const d=S.hold,p=S.grip?headB.localToWorld(V(.02*Math.sin(t*5),1.085-.05*(S.gx||0),1.13+(S.gx||0)).sub(R.head)):S.hug?fwd(1.02,.4,.16):headB.localToWorld(V(0,1.075,1.12).sub(R.head));if(d.gone)S.hold=null;else{{d.hb=Math.min(1,(d.hb??1)+dt*5);const o=d.b.position,k=S.hug||d.hb>=1?1:1-Math.exp(-dt*16);o.set(lerp(o.x,p.x,k),lerp(o.y,p.y,k),lerp(o.z,p.z,k))}d.b.velocity.setZero();if(S.hug){d.b.quaternion.setFromEuler(.4+.2*Math.sin(t*19),S.yaw+.25*Math.sin(t*13),1.1+.15*Math.sin(t*23))}else if(S.grip&&d==dPom);else if(S.grip)d.b.quaternion.setFromEuler(t*2+Math.sin(t*7)*.5,S.yaw+Math.sin(t*5)*.6,t*1.4);else d.b.quaternion.setFromEuler(0,S.yaw+Math.PI/2,0)}}
 if(S.pose=='scratch'){S.sc=(S.sc||0)+dt;if(S.sc>.27){S.sc=0;sScratch()}}
 claw.material.opacity=mem.claw;for(const q of lit.n)if(q.b&&q.g.position.y>.2)q.g.position.y-=dt*.045;
 for(let i=ps.length;i--;){const q=ps[i];q.l-=dt;q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.02){q.p.y=.02;q.v.set(0,0,0)}if(q.l<=0)ps.splice(i,1)}
 pm.count=ps.length;ps.forEach((q,i)=>{pq.makeScale(q.r,q.r,q.r).setPosition(q.p);pm.setMatrixAt(i,pq);pm.setColorAt(i,q.c)});if(ps.length){pm.instanceMatrix.needsUpdate=true;pm.instanceColor.needsUpdate=true}
 vieTick(dt,t);dehTick(dt,t);netTick(dt);POM.avant(dt,PJ.main,PJ.Q,S.grip&&S.hold==dPom);W.step(1/120,dt,9);PHY.tick(dt,now);OBJ.tick(dt,now);OBJ.voit(VIS[room||'s']);if(dBall!=S.hold){const b=dBall.b,p=b.position,sx=Math.sin(S.yaw),sz=Math.cos(S.yaw),dx=p.x-S.x,dz=p.z-S.z,h=p.y-S.y;if(dx*dx+dz*dz<1.1&&h>b.shapes[0].radius+.05&&h<1.3&&Math.abs(b.velocity.y)<.6&&(S.bt=(S.bt||0)+dt)>.25){b.wakeUp();b.collisionFilterMask=1;b.velocity.set(sx*1.7,-1,sz*1.7);S.bf=.7;S.bt=0}else if(h<=b.shapes[0].radius+.05)S.bt=0;if(S.bf>0&&(S.bf-=dt)<=0)b.collisionFilterMask=-1}
 while(toBreak.length)shatter(toBreak.pop());
 for(const s of shards){s.m.position.copy(s.b.position);s.m.quaternion.copy(s.b.quaternion)}
 for(const d of dyn){if(d.b.position.y<.45&&d.b.position.z>1&&d.b.position.z<4.6&&d.b.position.x>-3.4&&d.b.position.x<5.8&&d!=S.hold){const k=Math.exp(-dt*2.2);d.b.velocity.x*=k;d.b.velocity.z*=k;d.b.angularVelocity.scale(k,d.b.angularVelocity)}if(d.mt>0&&d!=S.hold&&(d.mt-=dt)<=0)d.b.collisionFilterMask=-1;if(d.gone){d.gone+=dt;if(d.gone>100&&Math.hypot(S.x-d.home[0],S.z-d.home[2])>4)restore(d);continue}const p=d.b.position;{const pl=p.x<-26.2||p.z>8.5&&p.x<-18.6,cg=pl&&PAL.dansCage(p.x,p.z)&&PAL.sol(p.x,p.z)!=0;
  // dans la cage d'escalier, le plancher de l'appartement n'existe plus pour lui
  if(cg&&d.b.collisionFilterMask==-1){d.b.collisionFilterMask=-2;d.trou=1}else if(!cg&&d.trou&&p.y>-.3){d.b.collisionFilterMask=-1;d.trou=0}
  if(pl?PAL.perdu(p):p.y<-.5||p.y>9.5||p.x>6||p.z<-23.9||p.z>8.5||!isFinite(p.x)){d.trou=0;restore(d)}else if(pl&&d!=S.hold){d.sorti=(d.sorti||0)+dt;if(d.sorti>240&&Math.hypot(S.x-p.x,S.z-p.z)>5){d.sorti=0;d.trou=0;restore(d)}}else d.sorti=0}if(d.home[1]>1&&p.y<d.home[1]-.3&&S.hold!=d){d.away+=dt;if(d.away>(d.toy?900:200)&&Math.hypot(S.x-d.home[0],S.z-d.home[2])>3)restore(d)}d.mesh.position.copy(p);d.mesh.quaternion.copy(d.b.quaternion);if(d.dy)d.mesh.translateY(d.dy);if(d==dPil){const cu=S.cov?S.cu||0:0;if(cu!=(d.cu||0)){d.cu=cu;for(const m of pilM.children){const a=m.geometry.attributes.position;m.b0||(m.b0=a.array.slice());for(let i=0;i<a.count;i++){const x=m.b0[i*3],y=m.b0[i*3+1];a.setZ(i,m.b0[i*3+2]-cu*(.2*x*x+.62*y*y*Math.abs(y)+.03*Math.sin(x*5+y*3)))}a.needsUpdate=true;m.geometry.computeVertexNormals()}}const v=d.b.velocity.length(),q=clamp(Math.abs(v-(d.lv||0))*.05,0,.35);d.sq=Math.max(q,(d.sq||0)*Math.exp(-dt*7));d.lv=v;if(!d.dur)d.mesh.scale.set(1+d.sq*.18,1+d.sq*.14,1-d.sq*.6+(S.hug?.1*Math.sin(t*20):0))}}POM.apres(dt);
 for(const p of pends){const w=39/p.len;{const q=p.g.localToWorld(V(0,-p.len,0));for(const{b,r}of catB){const X=q.x-b.position.x,Y=q.y-b.position.y,Z=q.z-b.position.z,d=Math.hypot(X,Y,Z),m=r+.13;if(d<m){const f=(m-d)*70*dt+Math.min(4,b.velocity.length())*dt*5;p.va+=(p==pDuck?-Z:X)/Math.max(d,.05)*f;p.vb+=p.free[1]*Math.abs(p==pDuck?X:Z)/Math.max(d,.05)*f}}}p.va+=(-w*Math.sin(p.a)-1.1*p.va)*dt;p.vb+=(-w*Math.sin(p.b)-1.3*p.vb)*dt;p.a+=p.va*dt;p.b+=p.vb*dt;if(p.b*p.free[1]<0){p.b=0;p.vb=Math.abs(p.vb)*.35*p.free[1]}if(p==pDuck)p.g.rotation.set(p.a*.6,PCH.o-PCH.max,p.b*.6,'YXZ');else p.g.rotation.set(-p.b*.7,0,p.a*.8)}
 for(const b of TWR.b){b.w*=Math.exp(-dt*.45);b.a+=b.w*dt;b.m.position.set(TWR.x+Math.cos(b.a)*b.R,b.y,TWR.z+Math.sin(b.a)*b.R)}
 LIQ.tick(dt,t);porteCh(dt,t);AIR.tick(dt,t);VIE.tick(dt,t);if(DOUX)for(const p of PERS)if(p.HUM.G.visible)p.HUM.tissu(dt);
 const bp=ball.position;bb.position.set(bp.x,.014,bp.z);bb.material.opacity=.6*clamp(1.2-bp.y,0,1);
 tvU.t.value=t;if(opt.tv!='off'){cab.tick(dt,(room||'s')=='s');tvU.fx.value=cab.fx;tvU.neg.value=cab.neg;tvU.lk.value=cab.lk}if(PL[2].userData.i!=null)PL[2].intensity=PL[2].userData.i*(.85+.15*Math.sin(t*2.3)*Math.sin(t*3.7+1));if(VOL){telC.set(cab.col()).multiplyScalar(opt.tv=='off'?0:L[mood].li[2][2]*({day:.8,gold:1.1}[mood]||1.9)*(.85+.15*Math.sin(t*2.3)*Math.sin(t*3.7+1)));VOL.C.set(telC.r,telC.g,telC.b,0)}
}

/* ---------- 9. Réalisateur : il choisit les plans, coupe, suit, sans jamais traverser un mur ---------- */
const cam=new THREE.PerspectiveCamera(40,1,.08,320);cam.position.set(-7.6,5,7);
const opt={light:'auto',tv:'on',son:'on'};try{opt.son=localStorage.getItem('boba-son')||'on'}catch{}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function moodNow(){const h=hour();return opt.light!='auto'?opt.light:h>=9.4&&h<15.6?'day':(h>=8&&h<9.4)||(h>=15.6&&h<17.4)?'gold':h>=17.4||h<.5?'eve':'night'}
let ratio=Math.min(devicePixelRatio,2),slow=0;
let sortie=1,sortieMin=0;function size(){sortie=Math.max(ratio,sortieMin,Math.min(devicePixelRatio,1.6));ren.setPixelRatio(sortie);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();fxSize(Math.floor(innerWidth*ratio),Math.floor(innerHeight*ratio),Math.floor(innerWidth*sortie),Math.floor(innerHeight*sortie));fxQ(fxl);dust.material.uniforms.pr.value=ratio}
let qN=22;function setQ(n){qN=n;furLOD(1)}
// moins de couches de poils quand il est loin, aucune s'il est entièrement sous la couette
// les petites pièces de Boba (coussinets, cils, moustaches) ne sont envoyées à la carte que si elles couvrent assez de pixels ;
// on passe par les calques : « visible » reste aux griffes, à la gueule et aux yeux
let DET_=null;function detailsLOD(tout){if(!DET_){DET_=[];cat.updateMatrixWorld(true);cat.traverse(o=>{if(!o.isMesh||o==skin||o==shells)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere.radius*o.getWorldScale(V()).x;if(r<.055)DET_.push([o,r,2.2]);else if(o.material.transparent&&r<.2)DET_.push([o,r,10])})}
 const k=innerHeight*ratio/2/Math.max(.1,cam.position.distanceTo(cat.position)*Math.tan(cam.fov*D/2));for(const[o,r,m]of DET_)o.layers.mask=tout||r*k>m?1:0}
function furLOD(f){detailsLOD(window.TEMOIN);const d=cam.position.distanceTo(cat.position)*Math.tan(cam.fov*D/2)/.36,n=Math.round(clamp(qN*lerp(1.12,.36,smoothstep(d,2.2,7))*(window.TEMOIN?1:lerp(1,.55,smoothstep(d,8,16))),8,lv>5?64:38));if(f||Math.abs(n-uni.uN.value)>1){uni.uN.value=n;ig.instanceCount=n}const hid=S.duv&&S.x<XE-1.3&&headB.getWorldPosition(V()).x<XE-.35;shells.visible=!hid}
const RB={s:[XL,WALLX,WALLZ,ZW,H],b:[XL,BR,ZB,ZI,H],k:[KX,XK,KZ0,KZ1,KH],h:[HX0,HX1,HZ0,HZ1,KH],d:[HX0,HX1,BZM,BZT,BH],p:PAL.box,c:[-13.6,10.6,11.6,42,24,-22.5],r:[-46,46,-60,-26.4,18,-21]};
const SPOTS={c:[[4.6,3.4,16.4],[-5.6,4.8,15.8],[.9,2.7,15.2],[2.6,-15.5,30],[-8.6,2.6,13.2],[7.6,6.2,20.5],[-1.4,9.6,17.4]],r:[[-3.2,3.2,-30.2],[-9.4,4.6,-31.5],[2.4,4.4,-30.8],[-7.6,-13.5,-41],[-3.4,7.2,-33]],p:[[-29.4,5.9,5.0],[-27.9,6.4,21.6],[-29.9,7.2,12.4],[-20.6,6.6,12],[-24.2,5.2,15.6]],k:[[-9.5,6.6,7.3],[-9.5,7.4,4.6],[-16.9,7.4,7.2],[-9.6,4.4,6.2]],h:[[-18.4,6.8,4.4],[-25.5,6.8,7.6],[-18.4,6.4,6.9],[-25.4,6.8,4.4]],d:[[-25.4,6.6,3.0],[-25.5,7.2,.9],[-18.5,7.2,-3.0],[-23.4,7.0,.4]],s:[[-7.9,6.2,7.4],[-7.7,6.0,-6.2],[5.3,7.0,7.8],[5.3,7.0,-6.2],[-8,5.2,.5]],b:[[-7.4,6.3,-7.9],[-5.6,7.3,-22.9],[4.5,6.9,-22.8],[4.4,6.6,-10.7]]};
const sr2=new THREE.Ray(),bb3=new THREE.Box3(),hv=V();
const auPalier=p=>p.z>-24&&(p.x<-26.2||p.z>9.3&&p.x<-18.6);
const hidden=(p,q,sl=.3)=>{if(PAL.feuille(p,q)||feuilleCh(p,q))return true;if((auPalier(p)||auPalier(q))&&PAL.masque(p,q))return true;const d=q.clone().sub(p),L=d.length();sr2.set(p,d.normalize());for(const b of solids){if(b.vue)continue;bb3.min.set(b.x0,b.y0,b.z0);bb3.max.set(b.x1,b.y1,b.z1);if(!bb3.containsPoint(q)&&sr2.intersectBox(bb3,hv)&&hv.distanceTo(p)<L-sl)return true}return false};
// les humains cachent la vue autant qu'un meuble : des capsules suivent leur corps, et l'objectif garde ses distances
const CPS=[['pel',0,'che',.35,.5],['nec',0,'hea',.5,.36],...['L','R'].flatMap(k=>[['ua'+k,0,'fa'+k,0,.27],['fa'+k,0,'ha'+k,0,.2],['th'+k,0,'sh'+k,0,.33],['sh'+k,0,'ft'+k,0,.25]])],CP_=[];let cpT=-1;
const capsules=()=>{if(cpT!=now){cpT=now;CP_.length=0;for(const{HUM:H,Hu:h}of PERS){if(h.et=='dehors')continue;H.G.updateMatrixWorld();const P=(n,y)=>{const b=H.os[H.ID[n]];return V(0,y,0).applyQuaternion(b.quaternion).add(b.position).applyMatrix4(H.G.matrixWorld)};for(const[a,ya,b,yb,r]of CPS)CP_.push({a:P(a,ya),b:P(b,yb),r:r+(h.et=='lit'&&/^[ts]h/.test(a)?.24:0)})}}return CP_},
segD=(p,q,a,b)=>{const ux=q.x-p.x,uy=q.y-p.y,uz=q.z-p.z,vx=b.x-a.x,vy=b.y-a.y,vz=b.z-a.z,wx=p.x-a.x,wy=p.y-a.y,wz=p.z-a.z,A=ux*ux+uy*uy+uz*uz,B=ux*vx+uy*vy+uz*vz,C=vx*vx+vy*vy+vz*vz||1e-6,d=ux*wx+uy*wy+uz*wz,e=vx*wx+vy*wy+vz*wz,K=A*C-B*B;let s=K>1e-6?clamp((B*e-C*d)/K,0,1):0,t=(B*s+e)/C;if(t<0){t=0;s=A>1e-9?clamp(-d/A,0,1):0}else if(t>1){t=1;s=A>1e-9?clamp((B-d)/A,0,1):0}return Math.hypot(wx+ux*s-vx*t,wy+uy*s-vy*t,wz+uz*s-vz*t)},
voile=(p,q,rc=.4,k=1)=>{const L=p.distanceTo(q);if(L<rc+.2)return false;const e=q.clone().lerp(p,rc/L);return capsules().some(c=>segD(p,e,c.a,c.b)<c.r*k)},collee=(p,m)=>capsules().some(c=>segD(p,p,c.a,c.b)<c.r+m),masque_=(p,q,rc)=>hidden(p,q)||voile(p,q,rc);
// le battant de la chambre coupe-t-il ce segment ? ; ce point le touche-t-il ?
const feuilleCh=(p,q)=>{const P=PCH,X=P.L*Math.cos(P.o),Z=-P.L*Math.sin(P.o),dx=q.x-p.x,dz=q.z-p.z,D_=dx*Z-dz*X;if(Math.abs(D_)<1e-6)return false;const ax=P.x-p.x,az=P.z-p.z,t=(ax*Z-az*X)/D_,u=(ax*dz-az*dx)/D_;return t>0&&t<1&&u>0&&u<1&&lerp(p.y,q.y,t)<8.5},presCh=(p,m)=>{const P=PCH,c=Math.cos(P.o),s_=Math.sin(P.o),X=p.x-P.x,Z=p.z-P.z,a=X*c-Z*s_,b=X*s_+Z*c;return a>-m&&a<P.L+m&&Math.abs(b)<.09+m&&p.y<8.5+m};
const inBox=(p,m)=>presCh(p,m)||solids.some(b=>!b.vue&&p.x>b.x0-m&&p.x<b.x1+m&&p.z>b.z0-m&&p.z<b.z1+m&&p.y>b.y0-m&&p.y<b.y1+m);
const okPos=(p,r)=>{const q=RB[r];if(OUT[r])return p.x>q[0]&&p.x<q[1]&&p.z>q[2]&&p.z<q[3]&&p.y>q[5]&&p.y<q[4]&&!inBox(p,.3);if(r=='p')return PAL.libre(p,.4)&&PAL.loinFonte(p)&&!inBox(p,.3);return p.x>q[0]+.4&&p.x<q[1]-.4&&p.z>q[2]+.4&&p.z<q[3]-.4&&p.y>.22&&p.y<q[4]-1.3&&!inBox(p,.3)};
const headW=()=>headB.localToWorld(V(0,1.2,.95).sub(R.head)),bodyW=()=>V(S.x,S.y-S.under*.3+Math.max(.3,cur.hy*.8),S.z);
// part de l'image mangée par un meuble au premier plan
const clutter=(p,t,fov)=>{const d=t.clone().sub(p),L=d.length()*.78;d.normalize();const rt=V(-d.z,0,d.x).normalize(),up=rt.clone().cross(d),h=Math.tan(fov*D/2),w=h*Math.min(1.7,cam.aspect);let n=0;for(const x of[-.85,-.45,0,.45,.85])for(const y of[-.7,0,.7]){sr2.set(p,d.clone().addScaledVector(rt,x*w).addScaledVector(up,y*h).normalize());let k=0;for(const b of solids){if(b.vue)continue;bb3.min.set(b.x0,b.y0,b.z0);bb3.max.set(b.x1,b.y1,b.z1);if(sr2.intersectBox(bb3,hv)&&hv.distanceTo(p)<L){k=1;break}}if(k||voile(p,p.clone().addScaledVector(sr2.direction,L),0))n++}return n/15};
// type : distance, hauteur angulaire, angle par rapport au regard du chat, focale, durée, ouverture, mode
const PLANS={large:[[6.2,11],[.16,.5],[0,180],44,[7,11],.55,'fixe'],moyen:[[3.7,5.6],[.06,.42],[0,115],35,[7,12],1.5,'fixe'],gros:[[2.2,3.1],[-.02,.26],[8,60],27,[5,8.5],1.7,'suit'],ras:[[2.8,5],[-.06,.07],[10,95],36,[6,9],1.7,'fixe'],haut:[[4,5.6],[.95,1.25],[0,180],36,[7,11],1.2,'orbite'],dos:[[2.9,4],[.16,.4],[140,180],42,[5,9],1.6,'suit'],travel:[[3.4,4.8],[.03,.2],[62,112],36,[5,9],1.8,'suit'],orbite:[[3.4,5],[.1,.42],[0,150],34,[9,14],1.6,'orbite']};
let sh=null,shT=0,bad=0,lastSh=null,userA=0,userE=0,userZ=1,userT=0;const cp_=V(),ct=V(0,1,0);let cf=40;
const sph=(c,az,el,d)=>V(c.x+Math.sin(az)*Math.cos(el)*d,c.y+Math.sin(el)*d,c.z+Math.cos(az)*Math.cos(el)*d);
const rest=()=>['curl','side','loaf','sprawl','flat','chin'].includes(S.pose),roomCam=()=>S.air?null:S.z>9.7&&S.x>-17.7?'c':S.z<-24.3?'r':S.x<-26.7||S.z>9.4&&S.x<-18.4?'p':S.x<-25.7&&S.z>4.4?null:S.x>-8.2?(S.z<-7.9?'b':S.z>-6.7?'s':null):S.x<-9.4&&S.x>-17.1?'k':S.x<-18.2?(S.z>4.2?'h':S.z<3.1?'d':null):null;
function pickShot(r){
 const L_=['playbow','over','dab','wrestle','onback','fish'].includes(S.pose)?['moyen','moyen','gros','ras','orbite']:S.v>1.7?['large','large','travel','ras','dos']:S.v>.3?['moyen','travel','travel','dos','ras','large']:S.under>.3?['large','moyen','haut','orbite']:rest()?['haut','gros','gros','moyen','orbite','ras','large']:['window','fenetre','tele'].includes(doing)?['dos','moyen','gros','orbite','large']:['moyen','moyen','gros','ras','orbite','large'];
 let best=null,bs=-1e9;const b=bodyW(),hd=headW();
 for(let i=0,nE=OUT[r]&&Math.random()<.34?0:160;i<nE;i++){const k=pick(L_),t=PLANS[k],a=rnd(...t[2])*(Math.random()<.5?-1:1)*D,az=S.yaw+a,el=rnd(...t[1]),d=rnd(...t[0]),c=k=='gros'?hd:b,p=sph(c,az,el,d);if(k=='ras')p.y=S.y+rnd(.28,.6);const rk=okPos(p,r)?r:r=='c'&&okPos(p,'s')?'s':r=='r'&&okPos(p,'b')?'b':0;if(!rk||collee(p,.5)||masque_(p,hd)||masque_(p,b,.55))continue;
  const cl=clutter(p,c,t[3]);if(cl>.3)continue;let s=rnd(0,1)-cl*3;if(lastSh&&k==lastSh.k)s-=.9;if(lastSh&&lastSh.r==r){const da=Math.abs(ad(az-lastSh.az));if(da<.52&&Math.abs(d-lastSh.d)<2)s-=1.2;if(da>2.6)s-=.25}s+=.35*Math.cos(a);if(k!='gros'&&k!='ras'){const n=[[.7,0],[-.7,0],[0,.7],[0,-.7]].filter(([x,z])=>!hidden(p,V(b.x+x,b.y+.2,b.z+z))).length;s-=(4-n)*.3}
  if(s>bs){bs=s;best={k,r,rk,az,el,d,p,f:t[3]*rnd(.92,1.1),dur:rnd(...t[4])*(rest()?1.7:1),ap:t[5],mode:t[6],w:rnd(.018,.05)*(Math.random()<.5?-1:1),dz:rnd(-.06,.015),side:Math.sign(Math.sin(a))||1}}}
 if(!best){let q=SPOTS[r][0],m=-1e9;for(const s of SPOTS[r]){const p=V(...s),v=-(masque_(p,hd)?3:0)-(masque_(p,b,.55)?3:0)-(collee(p,.4)?4:0)-Math.abs(p.distanceTo(b)-7)*.1-clutter(p,b,40)*3+rnd(0,.6)-(lastSh?.p.distanceTo(p)<1?.8:0);if(v>m){m=v;q=s}}const p=V(...q),o=p.clone().sub(b);best={k:'large',r,az:Math.atan2(o.x,o.z),el:Math.asin(o.y/o.length()),d:o.length(),p,f:clamp(2*Math.atan(2.4/o.length())/D,24,60),dur:rnd(6,9),ap:.6,mode:'fixe',w:0,dz:0,side:1}}
 return best}
let room_='';
function camera(dt,t){
 const r=roomCam()||sh?.r||'s';shT+=dt;userT-=dt;if(userT<0){const k=Math.exp(-dt*1.4);userA*=k;userE*=k;userZ=1+(userZ-1)*k}
 if(S.cvt<-13)S.cvt=rnd(24,48);const b=bodyW(),hd=headW();if(LIB.on)camLibre(dt);else if(ctl())chase(dt,t,b,hd);else if((S.cvt=(S.cvt??22)-dt)>-13&&S.cvt<0&&['sofa','dossier'].includes(S.on)&&S.v<.1&&opt.tv!='off'&&userT<=0&&!S.vue){const v=vueCanape();if(room!='s'){room='s';setLights()}if(sh!==TVS){sh=TVS;shT=0;userA=userE=0;userZ=1;fadeReq=1;cp_.copy(v.p)}cp_.lerp(v.p,1-Math.exp(-dt*.6));ct.copy(v.v);cf=cam.aspect<1?68:v.f;bad=0}else if(S.vue&&userT<=0){const v=S.vue;if(room!=v.r){room=v.r;setLights()}VUE.r=v.r;VUE.p.copy(v.p);VUE.ap=v.ap;if(sh!==VUE||v.n){v.n=0;sh=VUE;shT=0;userA=userE=0;userZ=1;cp_.copy(v.p);ct.copy(hd);cf=v.f;fadeReq=1}ct.lerp(v.f>40?hd:b.clone().lerp(hd,.45).add(V(0,.22,0)),1-Math.exp(-dt*3.2));if(cam.aspect<1)cf=Math.min(70,v.f*1.6);bad=0}else if(spotCam())camTV(dt);else{if(sh===CHS||sh===TVS||sh===VUE||sh===LIBS){sh=null;userA=userE=0;userZ=1}let cut=!sh||r!=sh.r||(shT>sh.dur&&userT<0&&!S.air)||bad>.65;
 if(sh&&sh.mode=='fixe'&&shT>2.5){const d=cp_.distanceTo(b);if(d>sh.d*1.75+1||d<1.5)cut=true}
 if(sh&&shT>3&&sh.k!='large'&&sh.k!='travel'&&S.v>2.2&&sh.mode!='suit')cut=true;
 if(cut){lastSh=sh;sh=pickShot(r);shT=0;bad=0;{const q=sh.rk||r;if(room!=q){room=q;setLights()}}ct.copy(sh.k=='gros'?hd:b.clone().lerp(hd,.5));cp_.copy(sh.p);cf=sh.f;userA=userE=0;userZ=1}
 // déplacement du plan
 const foc=sh.k=='gros'?hd:b;let P0;const e=calm?0:shT;
 if(sh.mode=='suit'){const y=sh.k=='gros'&&S.v<.3?sh.az+sh.w*e:(sh.ry??=ad(sh.az-S.yaw))+S.yaw;sh.la=sh.la==null?sh.az:sh.la+ad(y-sh.la)*(1-Math.exp(-dt*1.1));P0=sph(foc,sh.la+userA,sh.el+userE,Math.max(1.9,sh.d+sh.dz*e))}
 else if(sh.mode=='orbite')P0=sph(foc,sh.az+sh.w*1.6*e+userA,sh.el+userE,sh.d+sh.dz*e);
 else{P0=sh.p.clone().lerp(b,clamp(-sh.dz*e/sh.d*1.3,0,.2));if(userA||userE)P0=sph(b,sh.az+userA,clamp(sh.el+userE,-.05,1.3),sh.d)}
 if(sh.k=='ras')P0.y=Math.max(S.y+.28,Math.min(P0.y,S.y+1+userE*5));
 if(okPos(P0,sh.rk||r))cp_.lerp(P0,1-Math.exp(-dt*(sh.mode=='suit'?2.6:2)));else if(userT>0){const q=RB[sh.rk||r];P0.set(clamp(P0.x,q[0]+.5,q[1]-.5),clamp(P0.y,q[5]??.4,q[4]-1.4),clamp(P0.z,q[2]+.5,q[3]-.5));if(!inBox(P0,.2))cp_.lerp(P0,1-Math.exp(-dt*3))}
 bad=masque_(cp_,hd)?bad+dt*(masque_(cp_,b,.55)?1.6:.8):collee(cp_,.2)?bad+dt*1.6:Math.max(0,bad-dt);if((sh.ck=(sh.ck||0)+dt)>.5){sh.ck=0;if(shT>1.5&&clutter(cp_,foc,cam.fov)>.42)bad+=.5}
 // regard : anticipe le mouvement, laisse de l'air devant le museau
 const T_=(sh.k=='gros'||sh.k=='large'?foc.clone():b.clone().lerp(hd,.5)).addScaledVector(V(Math.sin(S.yaw),0,Math.cos(S.yaw)),S.v*.32+(sh.k=='gros'?.12:.28));if(sh.k=='large'&&!OUT[r])T_.lerp(V((RB[r][0]+RB[r][1])/2,b.y+.6,(RB[r][2]+RB[r][3])/2),.16);T_.y+=sh.k=='large'?.35:sh.k=='gros'?0:.04;
 ct.lerp(T_,1-Math.exp(-dt*(sh.k=='gros'?3.6:S.v>1.7?5.5:2.8)));const D_=cp_.distanceTo(foc);
 let f=sh.f;if(sh.mode=='fixe'&&sh.k!='large')f=clamp(sh.f*(sh.d/Math.max(1.4,D_||6))**.55,23,60);if(cam.aspect<1)f=Math.min(68,f*1.6);cf+=(f-cf)*(1-Math.exp(-dt*1.3));
 }cam.position.copy(cp_);const n=calm?0:1,s=.0022*(sh.k=='gros'?.7:1)*n;cam.position.x+=Math.sin(t*.9)*.012*n;cam.position.y+=Math.sin(t*1.23+1)*.01*n;
 cam.fov=clamp(cf*userZ,9,78);cam.updateProjectionMatrix();cam.lookAt(ct);cam.rotateX(s*(Math.sin(t*1.1)+.6*Math.sin(t*2.7+2)));cam.rotateY(s*(Math.sin(t*.83+1)+.6*Math.sin(t*2.3)));cam.rotateZ(s*.8*Math.sin(t*.57));
 const fd=sh===LIBS?LIB.fd:sh===TVS?cam.position.distanceTo(scr.getWorldPosition(V())):Math.max(.6,(sh.k=='gros'?headB.localToWorld(V(0,1.2,1.06).sub(R.head)):hd.clone().lerp(b,.3)).sub(cam.position).dot(cam.getWorldDirection(V())));if(!Number.isFinite(fx.focus.value))fx.focus.value=6;if(Number.isFinite(fd))fx.focus.value+=(fd-fx.focus.value)*(shT<.05?1:1-Math.exp(-dt*5));fx.ap.value=sh.ap*(S.under>.3?.6:1);
 bU.t.value=t;
 bubT-=dt;if(bubT>0){const p=headB.getWorldPosition(V());p.y+=.45;p.project(cam);bub.style.opacity=p.z<1?1:0;bub.style.transform=`translate(${clamp((p.x+1)/2*innerWidth,10,innerWidth-110)}px,${clamp((1-p.y)/2*innerHeight-34,8,innerHeight-60)}px)`}else bub.style.opacity=0;
}

/* ---------- 8. Image : occlusion ambiante, profondeur de champ, halo, étalonnage ---------- */
const FS=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsS=new THREE.Scene(),fsC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);FS.frustumCulled=false;fsS.add(FS);
const hf={type:THREE.HalfFloatType,depthBuffer:false},RT=(o=hf)=>new THREE.WebGLRenderTarget(4,4,o);
const rtA=RT({type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)}),rtO=RT(),rtO2=RT(),rtR=RT(),rtR2=RT(),rtB=Array.from({length:6},()=>RT()),rtU=Array.from({length:5},()=>RT());
const pmat=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+f});
const U=x=>({value:x}),DZ=`uniform sampler2D tD;uniform vec4 cp;float lz(vec2 p){float d=texture2D(tD,p).x;return cp.x*cp.y/(cp.y-d*(cp.y-cp.x));}vec3 vp(vec2 p){float z=lz(p);return vec3((p*2.-1.)*vec2(cp.z*cp.w,cp.z)*z,-z);}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
const cp=U(new THREE.Vector4());
const mAO=pmat({NO:U(12),NC:U(9),fr:U(0),kl:U(new THREE.Vector3(0,1,0)),tD:U(rtA.depthTexture),cp,px:U(new THREE.Vector2())},DZ+`uniform vec2 px;uniform float fr;uniform vec3 kl;uniform int NO,NC;
void main(){vec2 ts=vec2(textureSize(tD,0)),e=1./ts,v_=(floor(v*ts)+.5)*e;vec3 P=vp(v_);if(-P.z>60.){gl_FragColor=vec4(1.);return;}
vec3 r=vp(v_+vec2(e.x*2.,0.))-P,l=P-vp(v_-vec2(e.x*2.,0.)),t=vp(v_+vec2(0.,e.y*2.))-P,b=P-vp(v_-vec2(0.,e.y*2.));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
float R=1.15/(-P.z*cp.z)*.5,s=0.,j0=fract(ign(gl_FragCoord.xy)+fr*.618034),a0=j0*6.283;R=min(R,.22);for(int i=0;i<28;i++){if(i>=NO)break;float f=(float(i)+.25+.5*j0)/float(NO),a=a0+f*6.283*(NO>12?11.:5.);vec2 o=vec2(cos(a)/cp.w,sin(a))*R*f*f;vec3 q=vp((floor((v_+o)*ts)+.5)*e)-P;float d=dot(q,q);s+=max(0.,dot(q,n)+.008*P.z)/(d+.03)*smoothstep(3.2,.3,d);}
// ombre de contact : petit lancer de rayon vers la lampe principale
float cs=0.;vec3 Lk=normalize(kl-P);if(dot(n,Lk)>.05&&-P.z<14.)for(int i=0;i<18;i++){if(i>=NC)break;vec3 q=P+n*.012+Lk*(.03+(float(i)+j0)*.45/float(NC));vec2 u=q.xy/(-q.z)/vec2(cp.z*cp.w,cp.z)*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float g=-q.z-lz(u);if(g>.012&&g<.16){cs=1.-float(i)/float(NC);break;}}
gl_FragColor=vec4(pow(max(0.,1.-s*1.2/float(NO)),1.02),1.-cs*.3,0.,1.);}`);
const mAB=pmat({tA:U(null),tD:U(rtA.depthTexture),cp,px:U(new THREE.Vector2())},DZ+`uniform sampler2D tA;uniform vec2 px;void main(){float z=lz(v),w=0.;vec2 s=vec2(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 q=v+vec2(x,y)*px;float k=exp(-abs(lz(q)-z)*9./(.3+z*.08));s+=texture2D(tA,q).xy*k;w+=k;}gl_FragColor=vec4(s/w,0.,1.);}`);
const mR=pmat({NR:U(34),CR:U(1.17),AR:U(.02),fr:U(0),t:U(rtA.texture),tD:U(rtA.depthTexture),cp,cw:U(new THREE.Matrix4()),vpM:U(new THREE.Matrix4()),px:U(new THREE.Vector2())},DZ+`uniform sampler2D t;uniform mat4 cw,vpM;uniform vec2 px;uniform float fr;uniform int NR;uniform float CR,AR;
// reflets du sol : le rayon réfléchi est suivi dans l'image, puis le point touché est affiné ; alpha garde la distance (-1 hors du sol)
void main(){gl_FragColor=vec4(0.,0.,0.,-1.);vec3 P=vp(v);if(-P.z>26.)return;vec3 w=(cw*vec4(P,1.)).xyz;if(abs(w.y)>.022||w.x>-25.32&&w.z>9.15||w.z<-23.85)return;vec3 co=cw[3].xyz,V_=normalize(w-co);float c=max(0.,-V_.y),F=.035+.965*pow(1.-c,5.);
vec3 R_=reflect(V_,vec3(0.,1.,0.));float j=fract(ign(gl_FragCoord.xy)+fr*.618034);R_=normalize(R_+vec3(cos(j*40.),0.,sin(j*57.))*.03);float s=.05+.12*j,s0=.01,S=0.,H=0.;vec3 col=vec3(0.);for(int i=0;i<64;i++){if(i>=NR)break;vec4 k=vpM*vec4(w+R_*s,1.);vec2 u=k.xy/k.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float dz=k.w-lz(u);
if(dz>.015&&dz<.3+s*.25){float a=s0,b=s;for(int r=0;r<4;r++){float m=.5*(a+b);k=vpM*vec4(w+R_*m,1.);if(k.w-lz(k.xy/k.w*.5+.5)>0.)b=m;else a=m;}k=vpM*vec4(w+R_*b,1.);u=k.xy/k.w*.5+.5;if(k.w-lz(u)<.1+b*.08){H=smoothstep(0.,.09,u.x)*smoothstep(1.,.91,u.x)*smoothstep(1.,.86,u.y)*smoothstep(13.,5.,b);col=min(texture2D(t,u).rgb,vec3(3.));S=b;break;}}
s0=s;s*=CR;s+=AR;}
gl_FragColor=vec4(col*H*F,H>0.?S:0.);}`);
// parquet satiné : le reflet est net au pied des objets et s'étale à mesure qu'il s'en éloigne, surtout dans la hauteur
const mRB=pmat({NB:U(14),fr:U(0),tR:U(rtR.texture),tD:U(rtA.depthTexture),cp,px:U(new THREE.Vector2())},DZ+`uniform sampler2D tR;uniform vec2 px;uniform float fr;uniform int NB;
void main(){vec4 c=texture2D(tR,v);if(c.a<0.){gl_FragColor=vec4(0.);return;}float z=lz(v),a0=fract(ign(gl_FragCoord.xy)+fr*.618034)*6.2831853,S=c.a>0.?c.a*2.:0.,n=c.a>0.?2.:0.;
for(int i=0;i<8;i++){float a=float(i)*2.39996+a0;float q=texture2D(tR,v+vec2(cos(a),sin(a)*1.6)*px*(3.+float(i)*2.2)).a;if(q>0.){S+=q;n+=1.;}}if(n<.5){gl_FragColor=vec4(0.);return;}S/=n;
float r=clamp(S*.05/((z+S)*cp.z)*.5,px.y*.8,.03),w=1.;vec3 s=c.rgb;for(int i=0;i<24;i++){if(i>=NB)break;float f=(float(i)+.5)/float(NB),a=float(i)*2.39996+a0;vec4 q=texture2D(tR,v+vec2(cos(a)/cp.w,sin(a)*1.9)*sqrt(f)*r);if(q.a<0.)continue;float k=exp(-1.6*f);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`);
// accumulation temporelle : lisse poils, moustaches, reflets et ombres d'une image à l'autre
const rtT=[RT(),RT()],rtP=RT(),rtE=[RT(),RT()];let ti=0,tn=0,first=1,mixP=0,moved_=0;const pv=new THREE.Matrix4(),lc_=new THREE.Vector3(),lq_=new THREE.Quaternion();
const mT=pmat({t:U(rtA.texture),h:U(null),tO:U(rtO2.texture),tR:U((DOUX?rtR2:rtR).texture),tD:U(rtA.depthTexture),cp,cw:U(new THREE.Matrix4()),pv:U(pv),cm:U(new THREE.Matrix4()),hm:U(new THREE.Matrix4()),ca:U(new THREE.Vector3()),cb_:U(new THREE.Vector3()),hc_:U(new THREE.Vector3()),px:U(new THREE.Vector2()),pxO:U(new THREE.Vector2()),jt:U(new THREE.Vector2()),k:U(1),gh:U(1),mo:U(0),hu:U([new THREE.Vector4(),new THREE.Vector4()]),cs:U(new THREE.Vector4()),cr:U(0),ao:U(1)},DZ+`uniform sampler2D t,h,tO,tR;uniform mat4 cw,pv,cm,hm;uniform vec3 ca,cb_,hc_;uniform vec2 px,pxO,jt;uniform float k,ao,gh,mo;uniform vec4 hu[2],cs;uniform float cr;
vec3 T_(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 I_(vec3 c){return c/max(1e-3,1.-max(c.r,max(c.g,c.b)));}
vec3 hs(vec2 p){vec2 s=1./pxO,q=p*s,c=floor(q-.5)+.5,f=q-c,a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),g=f*(.5+f*(2.-1.5*f)),d=f*f*(-.5+.5*f),n=b+g,o=(c+g/n)*pxO,e=(c-1.)*pxO,i=(c+2.)*pxO;vec4 k=vec4(texture2D(h,vec2(o.x,e.y)).rgb,1.)*n.x*a.y+vec4(texture2D(h,vec2(e.x,o.y)).rgb,1.)*a.x*n.y+vec4(texture2D(h,o).rgb,1.)*n.x*n.y+vec4(texture2D(h,vec2(i.x,o.y)).rgb,1.)*d.x*n.y+vec4(texture2D(h,vec2(o.x,i.y)).rgb,1.)*n.x*d.y;return max(vec3(0.),k.rgb/k.a);}
void main(){vec2 bo=vec2(0.);float zb=1e9;vec3 m=vec3(0.),m2=vec3(0.),c0=vec3(0.);vec2 s_=1./px,pc=floor(v*s_)+.5;float wt=0.,wm=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 q=(pc+vec2(x,y))*px,d_=pc+vec2(x,y)+jt-v*s_;float w_=exp(-2.6*dot(d_,d_));wt+=w_;wm=max(wm,w_);vec3 c=T_(max(vec3(0.),min(texture2D(t,q).rgb,vec3(24.))));c0+=c*w_;m+=c;m2+=c*c;float z=lz(q);if(z<zb){zb=z;bo=q-v;}}m/=9.;c0/=wt;float k_=k*clamp(wm*1.2,.3,1.);vec3 sd=sqrt(max(vec3(0.),m2/9.-m*m));
vec2 o=mix(vec2(1.),texture2D(tO,v).xy,ao);float l0=max(c0.r,max(c0.g,c0.b));float d=o.x*mix(o.y,1.,smoothstep(.35,.8,l0));vec3 add_=texture2D(tR,v).rgb*.8*ao,ci=I_(c0),d3=pow(vec3(max(d,.02)),1.-.42*ci/(max(ci.r,max(ci.g,ci.b))+.25));
vec3 P=vp(v+bo);vec4 w=cw*vec4(P,1.);float ct=0.,pr=0.;{vec3 e=cb_-ca;float hh=clamp(dot(w.xyz-ca,e)/max(dot(e,e),1e-4),0.,1.);pr=mo*(1.-smoothstep(.7,2.4,length(w.xyz-ca-e*hh)));for(int i=0;i<2;i++){float dh=length(w.xz-hu[i].xy),qh=hu[i].z*(1.-smoothstep(1.3,3.,dh));pr=max(pr,qh);}{vec2 as=vec2(pxO.y/pxO.x,1.),A_=cs.xy*as,e3=cs.zw*as-A_,q3=v*as-A_;pr=max(pr,mo*(1.-smoothstep(cr*.55,cr,length(q3-e3*clamp(dot(q3,e3)/max(dot(e3,e3),1e-6),0.,1.)))));}if(length(w.xyz-hc_)<.36){w=hm*w;ct=1.;}else if(length(w.xyz-ca-e*hh)<.42){w=cm*w;ct=1.;}else{vec2 e2=e.xz;float h2=clamp(dot(w.xz-ca.xz,e2)/max(dot(e2,e2),1e-4),-.9,1.3);if(length(w.xz-ca.xz-e2*h2)<.75&&w.y<max(ca.y,cb_.y)+.6)ct=2.;}}float ec=step(-1.25,w.x)*step(w.x,4.85)*step(1.9,w.y)*step(w.y,5.35)*step(abs(w.z+6.2),.16);ec=max(ec,step(5.13,w.x)*step(w.x,5.5)*step(6.1,w.z)*step(w.z,8.6)*step(3.7,w.y)*step(w.y,5.15));vec4 u4=pv*w;vec2 u=u4.xy/u4.w*.5+.5-bo;vec3 cur=T_(ci*d3+add_);
if(k>.99||u.x<0.||u.x>1.||u.y<0.||u.y>1.){gl_FragColor=vec4(I_(cur),zb);return;}
vec3 hi=T_(hs(u)),a_=T_(I_(max(vec3(0.),m-sd*1.5))*d3*mix(.86,.96,pr)),b_=T_(I_(min(vec3(.96),m+sd*1.5))*min(vec3(1.),d3*mix(1.14,1.04,pr))+add_*mix(1.6,1.15,pr)+.004);vec3 hc=clamp(hi,a_,b_);float dv=length(hc-hi);
float dec=gh*smoothstep(0.,.03+.006*u4.w,u4.w-texture2D(h,u).a-.05-.012*u4.w);
gl_FragColor=vec4(I_(mix(hc,cur,max(dec,max(ec*.62,clamp(ct>1.5?max(k*2.6,.24)+dv*4.:k_*(1.+ct*.9+pr*2.2)+dv*(.9+ct),k_,ct>1.5?.85:.55))))),zb);}`);
const mCp=pmat({t:U(null)},'uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}');
// l'œil s'habitue : exposition moyenne de l'image, lissée
const mE=pmat({t:U(null),h:U(null),k:U(1)},`uniform sampler2D t,h;uniform float k;void main(){float s=0.,w=0.;for(int x=0;x<8;x++)for(int y=0;y<6;y++){vec2 p=(vec2(x,y)+.5)/vec2(8.,6.);float g=exp(-dot(p-.5,p-.5)*4.);s+=g*log(.012+dot(min(texture2D(t,p).rgb,vec3(4.)),vec3(.2126,.7152,.0722)));w+=g;}float e=exp(s/w);gl_FragColor=vec4(mix(texture2D(h,vec2(.5)).x,e,k));}`);
const mDn=pmat({t:U(null),px:U(new THREE.Vector2()),th:U(0)},`uniform sampler2D t;uniform vec2 px;uniform float th;vec3 g(vec2 o){return min(texture2D(t,v+o*px).rgb,vec3(14.));}void main(){vec3 c=g(vec2(0.))*.25+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125+(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,-2.))+g(vec2(0.,2.)))*.0625;if(th>0.){float b=max(c.r,max(c.g,c.b));c*=.12+.88*smoothstep(0.,1.4,b-th*.8)*max(0.,b-th*.8)/max(b,1e-4);}gl_FragColor=vec4(c,1.);}`);
const mUp=pmat({t:U(null),b:U(null),px:U(new THREE.Vector2())},`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)c+=texture2D(t,v+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.*.85+texture2D(b,v).rgb,1.);}`);
const fx={focus:U(6),ap:U(1),lift:U(new THREE.Color()),gain:U(new THREE.Color()),sat:U(1.05),bl:U(.16),ao:U(1),tm:U(0),ex:U(1)};
const mFx=pmat({t:U(null),tP:U(rtP.texture),tE:U(null),mixP:U(0),cw:U(new THREE.Matrix4()),pv:U(pv),mb:U(0),TAPS:U(26),TAPR:U(9),hzk:U(.0085),hz_:U(new THREE.Color()),tB:U(rtU[0].texture),tD:U(rtA.depthTexture),cp,px:U(new THREE.Vector2()),...fx},DZ+`uniform sampler2D t,tP,tB,tE;uniform mat4 cw,pv;uniform vec2 px;uniform vec3 hz_;uniform int TAPS;uniform float TAPR,hzk,mixP,mb,focus,ap,sat,bl,ao,tm,ex;uniform vec3 lift,gain;
vec3 smp(vec2 p){return min(texture2D(t,p).rgb,vec3(4.5));}
float coc(float z){return min(1.,abs(z-focus)/z*ap)*TAPR;}
vec3 aces(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*(c*ex/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(B*c,0.,1.);}
void main(){float cz=lz(v),cc=coc(cz);vec3 c=smp(v);
// netteté, légère aberration de l'objectif sur les bords, flou de mouvement de caméra
{vec3 n=smp(v+vec2(px.x,0.))+smp(v-vec2(px.x,0.))+smp(v+vec2(0.,px.y))+smp(v-vec2(0.,px.y));c=max(c*.5,min(c*1.6,c+(c-n*.25)*.26*(1.-min(1.,cc))));vec2 e=(v-.5);float k=dot(e,e)*.0022;c.r=mix(c.r,smp(v+e*k).r,.8);c.b=mix(c.b,smp(v-e*k).b,.8);}
if(mb>0.){vec4 w4=cw*vec4(vp(v),1.),u4=pv*w4;vec2 ve=(v-(u4.xy/u4.w*.5+.5))*mb;float L=length(ve);if(L>.0016){ve*=min(1.,.03/L);vec3 q=c;for(int i=1;i<8;i++)q+=smp(v-ve*(float(i)/7.-.5));c=q/8.;}}
if(TAPS>0){float tot=1.,a=ign(gl_FragCoord.xy)*(TAPS>40?2.4:.55);for(int i=0;i<60;i++){if(i>=TAPS)break;float f=sqrt((float(i)+.6)/float(TAPS))*TAPR;a+=2.39996;vec2 q=v+vec2(cos(a),sin(a))*f*px;float sz=lz(q),sc=coc(sz);if(sz>cz)sc=min(sc,cc*2.);c+=mix(c/tot,smp(q),smoothstep(f-1.,f+1.,sc));tot+=1.;}c/=tot;}
c=mix(c,hz_,1.-exp(-max(0.,min(cz,24.)-3.)*hzk));c=c*(1.-bl*.5)+texture2D(tB,v).rgb*bl*vec3(1.06,1.,.93);if(mixP>.003)c=mix(c,min(texture2D(tP,v).rgb,vec3(4.5)),mixP);c*=clamp(pow(.11/max(.01,texture2D(tE,vec2(.5)).x),.28),.8,1.28);vec2 w=(v-.5)*vec2(1.,.9);c*=1.-.24*smoothstep(.2,1.,dot(w,w)*1.65);c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
c=c*mix(vec3(1.),gain,smoothstep(.15,.95,l))+lift*(1.-smoothstep(0.,.55,l))*.55;c=mix(c,smoothstep(0.,1.,c),.04);c=mix(c,vec3(1.)-(vec3(1.)-c)*(vec3(1.)-c),.05*(1.-l));
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`);
// dernière passe : cherche les bords en escalier dans l'image finale et les fond, puis pose un grain très fin
const rtF=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),mAA=pmat({t:U(rtF.texture),px:U(new THREE.Vector2()),tm:fx.tm},`uniform sampler2D t;uniform vec2 px;uniform float tm;float L(vec2 p){return dot(texture2D(t,p).rgb,vec3(.299,.587,.114));}
void main(){vec3 c=texture2D(t,v).rgb;float M=dot(c,vec3(.299,.587,.114)),N=L(v+vec2(0.,px.y)),S=L(v-vec2(0.,px.y)),E=L(v+vec2(px.x,0.)),W=L(v-vec2(px.x,0.)),hi=max(M,max(max(N,S),max(E,W))),lo=min(M,min(min(N,S),min(E,W))),r=hi-lo;
if(r>max(.02,hi*.07)){float NE=L(v+px),SW=L(v-px),NW=L(v+vec2(-px.x,px.y)),SE=L(v+vec2(px.x,-px.y));
bool hz=abs(NW+SW-2.*W)+2.*abs(N+S-2.*M)+abs(NE+SE-2.*E)>=abs(NW+NE-2.*N)+2.*abs(W+E-2.*M)+abs(SW+SE-2.*S);float a=hz?S:W,b=hz?N:E,ga=abs(a-M),gb=abs(b-M),st=hz?px.y:px.x,g=max(ga,gb)*.25,av;if(ga>=gb){st=-st;av=.5*(a+M);}else av=.5*(b+M);
vec2 p=v,o=hz?vec2(px.x,0.):vec2(0.,px.y);if(hz)p.y+=st*.5;else p.x+=st*.5;vec2 p1=p-o,p2=p+o;float e1=L(p1)-av,e2=L(p2)-av;bool d1=abs(e1)>=g,d2=abs(e2)>=g;for(int i=0;i<9;i++){float k=i<3?1.:i<6?1.6:3.;if(!d1){p1-=o*k;e1=L(p1)-av;d1=abs(e1)>=g;}if(!d2){p2+=o*k;e2=L(p2)-av;d2=abs(e2)>=g;}if(d1&&d2)break;}
float l1=hz?v.x-p1.x:v.y-p1.y,l2=hz?p2.x-v.x:p2.y-v.y,q=.5-min(l1,l2)/(l1+l2);bool ok=((l1<l2?e1:e2)<0.)!=(M<av);float s=clamp(abs((2.*(N+S+E+W)+NE+NW+SE+SW)/12.-M)/r,0.,1.);s=smoothstep(0.,1.,s);float f=max(ok?q:0.,s*s*.75);vec2 u=v;if(hz)u.y+=f*st;else u.x+=f*st;c=texture2D(t,u).rgb;}
c+=(fract(sin(dot(gl_FragCoord.xy+fract(tm)*91.7,vec2(12.9898,78.233)))*43758.5453)-.5)*.009;gl_FragColor=vec4(c,1.);}`);
function fxQ(n){const d=[[0,1],[12,6],[20,8],[32,10],[42,11]][n];mFx.uniforms.TAPS.value=d[0];mFx.uniforms.TAPR.value=d[1]*Math.max(1,sortie);fx.ao.value=n?1:0;fxl=n}let fxl=2;
function fxSize(w,h,W_,H_){rtA.setSize(w,h);rtF.setSize(W_,H_);mAA.uniforms.px.value.set(1/W_,1/H_);mT.uniforms.pxO.value.set(1/W_,1/H_);const a=w>>1,b=h>>1;rtO.setSize(a,b);rtO2.setSize(a,b);rtR.setSize(a,b);rtR2.setSize(a,b);mRB.uniforms.px.value.set(1/a,1/b);rtT.forEach(r=>r.setSize(W_,H_));rtP.setSize(a,b);rtE.forEach(r=>r.setSize(1,1));first=1;mT.uniforms.px.value.set(1/w,1/h);rtB.forEach((r,i)=>r.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)));rtU.forEach((r,i)=>r.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)));mAO.uniforms.px.value.set(1/w,1/h);mAB.uniforms.px.value.set(1/a,1/b);mFx.uniforms.px.value.set(1/W_,1/H_)}
const pass=(m,rt)=>{FS.material=m;ren.setRenderTarget(rt);ren.render(fsS,fsC)};
const hal=(i,b)=>{let f=1,q=0;while(i>0){f/=b;q+=f*(i%b);i=Math.floor(i/b)}return q};let shN=0;
for(const[k,m]of Object.entries({contact:mAO,'contact lisse':mAB,reflets:mR,'reflets lisses':mRB,temps:mT,copie:mCp,exposition:mE,halo1:mDn,halo2:mUp,finition:mFx,bords:mAA}))m.name=k;
let unP_=0;function render(){if(!(unP_++%180))scene.traverse(o=>{const m=o.material;if(m)for(const q of Array.isArray(m)?m:[m])if(q.transparent&&q.side==2&&!q.forceSinglePass)q.forceSinglePass=true});dehVis();if(OFX.length)ombresSuit();cam.updateMatrixWorld();if(LODS.length)lod_();PLD.vue();const cv_=[cat.visible,HUM0.G.visible,HUM1.G.visible];cat.visible=cv_[0]&&enVue(S.x,S.z,1.7);PERS.forEach((p,i)=>{const G=p.HUM.G;G.visible=cv_[i+1]&&(p.Hu.et=='dehors'||enVue(p.Hu.x,p.Hu.z,1.9))});if(VOL)VOL.P.x=0;peauRendu(ren);if(opt.tv!='off')cab.rendu(ren,cam);NET.rendu(ren);if(VOL)VOL.P.x=volM?1:0;cp.value.set(cam.near,cam.far,Math.tan(cam.fov*D/2),cam.aspect);fx.ex.value=ren.toneMappingExposure;fx.tm.value=now%7;tn++;const w=rtA.width,h=rtA.height;
 // coupe de plan : on garde l'ancienne image pour un court fondu enchaîné
 cam.updateMatrixWorld();const jump_=cam.position.distanceTo(lc_)>.9||cam.quaternion.angleTo(lq_)>.6||fadeReq;fadeReq=0;if(jump_&&!first&&fxl){mCp.uniforms.t.value=rtT[ti].texture;pass(mCp,rtP);mixP=1;first=1}lc_.copy(cam.position);lq_.copy(cam.quaternion);if(manual)mixP=0;mFx.uniforms.mixP.value=mixP*mixP*(3-2*mixP);mixP=Math.max(0,mixP-frameDt/.42);
 // ombres du soleil : une image sur deux suffit, sauf changement de plan
 ren.shadowMap.autoUpdate=false;{const i=shN++&1,x=first||lv>5,a=sun.intensity>.02||first,b=LS.intensity>0;if(a&&(x||!i))sun.shadow.needsUpdate=true;if(b&&(x||i))LS.shadow.needsUpdate=true;ren.shadowMap.needsUpdate=sun.shadow.needsUpdate||LS.shadow.needsUpdate}
 {const jx=hal(tn%32+1,2)-.5,jy=hal(tn%32+1,3)-.5;mT.uniforms.jt.value.set(jx,-jy);cam.setViewOffset(w,h,jx,jy,w,h)}ren.setRenderTarget(rtA);ren.render(scene,cam);cam.clearViewOffset();cat.visible=cv_[0];HUM0.G.visible=cv_[1];HUM1.G.visible=cv_[2];
 const vp_=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 if(fx.ao.value){let b=PL[0],bi=0;for(const l of OM.F.w?PL:[LS,...PL]){const d=l.position.distanceToSquared(cat.position),q=l.intensity/(1+d);if(q>bi){bi=q;b=l}}mAO.uniforms.kl.value.copy(b.position).applyMatrix4(cam.matrixWorldInverse);mAO.uniforms.fr.value=mR.uniforms.fr.value=tn%64;OM.P.y=tn%64;pass(mAO,rtO);mAB.uniforms.tA.value=rtO.texture;pass(mAB,rtO2);mR.uniforms.cw.value.copy(cam.matrixWorld);mR.uniforms.vpM.value.copy(vp_);pass(mR,rtR);if(DOUX){mRB.uniforms.fr.value=tn%64;pass(mRB,rtR2)}}
 const o=rtT[ti],n=rtT[ti^=1];mT.uniforms.h.value=o.texture;mT.uniforms.cw.value.copy(cam.matrixWorld);mT.uniforms.pv.value.copy(pv);mT.uniforms.k.value=first||spot.cut>0?1:sh===TVS?.5:clamp(frameDt*4.4,.06,.5);if(spot.cut>0)spot.cut--;
 {const c=cat.matrixWorld,h=headB.matrixWorld;mT.uniforms.cm.value.copy(c).invert().premultiply(cPm);mT.uniforms.hm.value.copy(h).invert().premultiply(hPm);cPm.copy(c);hPm.copy(h);mT.uniforms.ca.value.copy(cat.localToWorld(pos.hips.clone()));mT.uniforms.cb_.value.copy(cat.localToWorld(pos.neck.clone()));mT.uniforms.hc_.value.copy(headW())}{const m=clamp(Math.max(S.v*1.4,Math.abs(S.turn)*.5,S.air||S.paw?1:0),0,1),q=mT.uniforms.mo;S.fa=Math.max(m,(S.fa||0)-frameDt*1.6);q.value=window.TEMOIN?0:S.fa;mT.uniforms.gh.value=window.TEMOIN?0:1;{const a=mT.uniforms.ca.value.clone().project(cam),b=mT.uniforms.cb_.value.clone().project(cam);if(a.z<1&&b.z<1)mT.uniforms.cs.value.set(a.x*.5+.5,a.y*.5+.5,b.x*.5+.5,b.y*.5+.5);mT.uniforms.cr.value=a.z<1&&b.z<1?.8/Math.max(.5,cam.position.distanceTo(cat.position)*Math.tan(cam.fov*D/2)):0}PERS.forEach((p,i)=>{const v=mT.uniforms.hu.value[i];if(!v)return;const G=p.HUM.G,o=p.mvt||(p.mvt={P:[V(),V(),V(),V()],m:0});let d=0;['hea','haL','haR','pel'].forEach((n,j)=>{const w=G.localToWorld(p.HUM.os[p.HUM.ID[n]].position.clone());d=Math.max(d,w.distanceTo(o.P[j]));o.P[j].copy(w)});o.m=Math.max(clamp(d/Math.max(frameDt,.004)*.9-.12,0,1),o.m-frameDt*1.6);v.set(G.position.x,G.position.z,G.visible&&!window.TEMOIN?o.m:0,0)})}mT.uniforms.ao.value=fx.ao.value;pass(mT,n);
 mE.uniforms.t.value=n.texture;mE.uniforms.h.value=rtE[ti^1].texture;mE.uniforms.k.value=tn<4||manual&&first?1:1-Math.exp(-frameDt*1.6);pass(mE,rtE[ti]);
 let s=n;rtB.forEach((r,i)=>{mDn.uniforms.t.value=s.texture;mDn.uniforms.th.value=i?0:1.05;mDn.uniforms.px.value.set(1/s.width,1/s.height);pass(mDn,r);s=r});
 for(let i=4;i>=0;i--){const q=i==4?rtB[5]:rtU[i+1];mUp.uniforms.t.value=q.texture;mUp.uniforms.b.value=rtB[i].texture;mUp.uniforms.px.value.set(1/q.width,1/q.height);pass(mUp,rtU[i])}
 mFx.uniforms.t.value=n.texture;mFx.uniforms.tE.value=rtE[ti].texture;mFx.uniforms.cw.value.copy(cam.matrixWorld);mFx.uniforms.pv.value.copy(pv);mFx.uniforms.hzk.value=room=='c'||room=='r'?.0032:.0042;mFx.uniforms.mb.value=first||!fxl?0:.55*clamp(1/60/Math.max(frameDt,.004),.3,1);pass(mFx,rtF);pass(mAA,null);pv.copy(vp_);first=0}
const OFX=[],LODS=[];let frameDt=1/60;const cPm=new THREE.Matrix4(),hPm=new THREE.Matrix4();
/* --- rayons de lumière, poussières, halos --- */
const beams={},bU={col:U(new THREE.Color()),op:U(0),t:U(0)};
const beamM=new THREE.ShaderMaterial({uniforms:bU,transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;varying vec3 w;varying float vz;void main(){u=uv;w=position;vec4 m=viewMatrix*vec4(position,1.);vz=-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:`varying vec2 u;varying vec3 w;varying float vz;uniform vec3 col;uniform float op,t;${coat}
void main(){float n=vn(w*vec3(1.3,.9,1.3)+vec3(t*.05,-t*.03,t*.04))*.6+vn(w*3.1-t*.06)*.4;float e=smoothstep(0.,.16,u.y)*smoothstep(1.,.84,u.y)*pow(clamp(1.-u.x,0.,1.),1.25)*smoothstep(0.,.05,u.x);gl_FragColor=vec4(col*op*e*(.35+n)*smoothstep(1.5,6.5,vz)*.5,1.);}`});
function buildBeams(k,w,z,d){const g=beams[k]?.geometry||new THREE.BufferGeometry(),p=[],u=[],ix=[],N_=22,L_=12;for(let i=0;i<N_;i++){const x=lerp(w[0]+.25,w[1]-.25,i/(N_-1)),b=p.length/3;for(const[a,y,q]of[[0,w[2]+.3,0],[0,w[3]-.3,1],[1,w[2]+.3,0],[1,w[3]-.3,1]]){p.push(x+d.x*L_*a,y+d.y*L_*a,z+d.z*L_*a);u.push(a,q)}ix.push(b,b+1,b+2,b+1,b+3,b+2)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);if(!beams[k]){const m=beams[k]=new THREE.Mesh(g,beamM);m.frustumCulled=false;m.renderOrder=5;scene.add(m)}}
const DN=170,dP=new Float32Array(DN*3),dS=new Float32Array(DN).map(()=>Math.random()),dG=new THREE.BufferGeometry();dG.setAttribute('position',new THREE.BufferAttribute(dP,3));dG.setAttribute('s',new THREE.BufferAttribute(dS,1));
const dust=new THREE.Points(dG,new THREE.ShaderMaterial({uniforms:{t:bU.t,op:U(.4),col:U(new THREE.Color()),pr:U(1)},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float s;uniform float t,pr;varying float a;void main(){vec3 p=position+vec3(sin(t*.13+s*40.),sin(t*.09+s*70.),cos(t*.11+s*55.))*.6;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=pr*(9.+14.*s)/max(1.2,-m.z);a=(.35+.65*sin(t*.5+s*90.)*sin(t*.5+s*90.))*smoothstep(.6,2.,-m.z);}',fragmentShader:'uniform float op;uniform vec3 col;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(col*op*a*smoothstep(.5,.1,r),1.);}'}));dust.frustumCulled=false;scene.add(dust);
const haloT=tex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.25,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
const halo=(p,s,col)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(p);m.scale.setScalar(s);scene.add(m);return m};
const halos=[[halo(V(LP.x,7.7,LP.z),5,'#ffdfae'),'eve'],[halo(GP.clone(),3.6,'#ffc564'),'eve night'],[halo(B1.clone(),3.4,'#ffbe6a'),'eve night'],[halo(V(B2.x-.3,B2.y,B2.z+.4),3.6,'#ffc070'),'eve'],[halo(KB.clone(),3.6,'#ffca80'),'eve']];
const rimL=new THREE.PointLight('#fff',0,4.2,1.4);
function atmos(){const m=mood,win='sbk'.includes(room||'s')&&m!='eve',d=sun.target.position.clone().sub(sun.position).normalize();if(win){const[w,z]={s:[LW,ZW-.1],b:[BW,ZB+.1],k:[KW,KZ1-.1]}[room||'s'];buildBeams(room||'s',w,z,d)}for(const k in beams)beams[k].visible=win&&k==room;
 const A={day:['#fff1d6',.03,'#fff3dc',.42,'#070d12','#fffaf3',.93,'#cfe0ff',2.4],gold:['#ffae5e',.055,'#ffc98a',.6,'#0d111c','#fff1de',.98,'#ff9a55',3.2],eve:['#ffffff',0,'#ffd7a0',.24,'#060d13','#fff6ea',.93,'#7ba6ff',2.2],night:['#8fb0ff',.03,'#9db8ff',.26,'#070d1a','#f2f4ff',.84,'#7fa6ff',3.4]}[m];bU.col.value.set(A[0]);bU.op.value=A[1];mFx.uniforms.hz_.value.set({day:'#c9d3da',gold:'#d8a374',eve:'#8a6a4c',night:'#3b3f66'}[m]).multiplyScalar({day:.8,gold:.7,eve:.35,night:.3}[m]);dust.material.uniforms.col.value.set(A[2]);dust.material.uniforms.op.value=OUT[room]?0:A[3];fx.lift.value.set(A[4]);fx.gain.value.set(A[5]);fx.sat.value=A[6]*1.1;rimL.color.set(A[7]);rimL.userData.i=A[8];fx.bl.value={day:.15,gold:.18,eve:.17,night:.18}[m];
 for(const[h,w]of halos)h.visible=w.includes(m)&&VIS[room||'s'].includes(roomOf(h.position.x,h.position.z));const q=RB[room||'s'];for(let i=0;i<DN;i++){dP[i*3]=rnd(q[0],q[1]);dP[i*3+1]=rnd(.3,q[4]-1);dP[i*3+2]=rnd(q[2],q[3])}dG.attributes.position.needsUpdate=true}

/* ---------- L'air (air.js) : vent, courants d'air, battants, feuilles volantes, moutons de poussière ---------- */
const AIR=COURANTS({THREE,CANNON,scene,solides:solids,dyn,FEN,PAL,S,FT,catB,roomOf,rafale,tex,snd:f=>snd(f),noise:(...a)=>noise(...a),sortie:()=>out,ecoute:p=>1/(1+(cam.position.distanceTo(p)/15)**2),capsules:()=>capsules(),humains:()=>PERS.map(p=>p.Hu),piece:()=>room||'s',boite:r=>RB[r],poussiere:{P:dP,G:dG,n:DN},
 gene:()=>auPas()||S.x<-26.2||S.z>9.3&&S.x<-18.6||PERS.some(({Hu:h})=>h.et!='dehors'&&h.x<-22.9),
 vu:(x,y,z)=>VIS[room||'s'].includes(roomOf(x,z))&&fru_.intersectsSphere(new THREE.Sphere(V(x,y,z),.7)),
 mobiles:()=>[cat,HUM0.G,HUM1.G,occ_,OUT.c,OUT.r,PAL.G,PAL.DR,PCH.g,kM,pm,PLD.m,rubn.m,...POM.mobiles,fly.m,dot.m,cb,bb,claw,dust,mirror,...dyn.map(d=>d.mesh),...pends.map(p=>p.g),...VIE.mobiles,...cloths.map(c=>c.m),...Object.values(FEN).flatMap(f=>f.G.map(g=>g[0]))],
 pendus:[[pToy,pToy.x,3,pToy.z],PCH.pend=[pDuck,pDuck.x,2,pDuck.z],[pBag,pBag.x,3,pBag.z]],axe:(p,w)=>p==pDuck?[-w.z,w.x]:[w.x,w.z],
 // ce que Boba en pense
 envol:f=>{if(rm(f.c.x,f.c.z)!=rm()||doing=='attrape'||!champVue(f.c.x,f.c.y,f.c.z,9,2))return;if(libre_()&&!endormie()&&Math.random()<N.jeu*1.1*v_()&&!/^hum|pompon|pipi|caca|croquettes|boire|litiere|^air|corniche|rambarde|pigeon|voitures|tourC/.test(doing)){mem.vole=f;S.att={x:f.c.x,y:f.c.y,z:f.c.z,t:2,o:()=>[f.c.x,f.c.y,f.c.z]};if(Math.random()<.6)start('attrape');else mem.next='attrape'}else intrigue({n:'feuille',d:f.d,f:.1,r:1.05,p:()=>[f.c.x,f.c.y,f.c.z]},.9)},
 roule:o=>{if(rm(o.x,o.z)==rm()&&champVue(o.x,.1,o.z,6,1.6)){S.att={x:o.x,y:.1,z:o.z,t:1.6,o:()=>[o.x,.1,o.z]};if(libre_()&&!endormie()&&!doing.startsWith('hum')&&N.jeu>.35&&Math.random()<.4)mem.next='mouton'}},
 partie:()=>{PT.garde=0;PT.vide=0;PT.clap=1},
 claque:(q,x,z,v)=>{const D_=Math.hypot(S.x-x,S.z-z);if(D_>17||auBord())return;S.att={x,y:3,z,t:rnd(1.6,2.6)};if(!ctl()&&S.on!='bras'&&v>1.7&&D_<13){S.startle=.75;S.sv=-1.5;E.a=Math.min(1,E.a+.22);E.v-=.05;say('!',.7)}
  if(Math.random()<.4){const i=PERS.findIndex(({Hu:h})=>h.et!='dehors'&&!h.dort&&!(h.bub>0));if(i>=0)avec(i,()=>hdit(q=='porte'?pick(['Ouh là, le courant d’air !','La porte…','Qui a laissé la fenêtre ouverte ?']):pick(['La fenêtre !','Doucement…']),2))}intrigue({n:'claque',f:.5,r:1.8,haut:1,p:()=>[x,2,z]},.8)}});
let manual=false,drag=null,moved=0,idle=0;const ray=new THREE.Raycaster(),m2=new THREE.Vector2(),cv=ren.domElement;
const aim=e=>{m2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(m2,cam)};
const overCat=()=>ray.ray.intersectsSphere(new THREE.Sphere(V(S.x,S.y+cur.hy*.9,S.z),.75));
const wake=()=>{idle=0;document.body.style.cursor=''};
for(const e of['pointermove','pointerdown','keydown','focusin'])addEventListener(e,wake);
const touches=new Map();let pin=0;
cv.onpointerdown=e=>{touches.set(e.pointerId,e);cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];drag.b=e.button==2||e.button==1||e.shiftKey;moved=0;pin=0};cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('dblclick',e=>{aim(e);if(ray.intersectObject(scr)[0])return;if(LIB.on)libSort()});
// deux clics rapprochés : la caméra reprend le suivi de Boba (même si le navigateur n'a pas envoyé de double-clic)
{let t0=0,x0=0,y0=0;cv.addEventListener('pointerdown',e=>{if(e.button)return;const t=performance.now();if(t-t0<380&&Math.hypot(e.clientX-x0,e.clientY-y0)<14){if(LIB.on)libSort();userA=userE=0;userZ=1;userT=0;S.vue=null}t0=t;x0=e.clientX;y0=e.clientY})}
cv.onpointermove=e=>{aim(e);const n=cam.getWorldDirection(V()).negate(),pl=new THREE.Plane().setFromNormalAndCoplanarPoint(n,V(S.x,S.y+1,S.z).addScaledVector(n,1.6));ptr=ray.ray.intersectPlane(pl,V())||ptr;ptrT=now;if(!drag){dot.mv+=Math.abs(e.movementX||0)+Math.abs(e.movementY||0);const q=ray.ray.intersectPlane(new THREE.Plane(V(0,1,0),0),V());if(q&&q.distanceTo(cam.position)<16&&free[cellRaw(q.x,q.z)]){dot.p.copy(q);if(dot.mv>1100)dot.on=2.6}}cv.style.cursor=overCat()?'pointer':'default';
 if(!touches.has(e.pointerId))return;touches.set(e.pointerId,e);if(touches.size>1){const[a,b]=[...touches.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);const mx=(a.clientX+b.clientX)/2,my=(a.clientY+b.clientY)/2;if(pin&&libPeut()){libEntre();const f=libDir(LIB.ty,LIB.tx),R_=V(-Math.cos(LIB.ty),0,Math.sin(LIB.ty));libVa(f.multiplyScalar((d-pin)*.018).addScaledVector(R_,-(mx-(drag?.m?.[0]??mx))*.012).add(V(0,(my-(drag?.m?.[1]??my))*.012,0)))}else if(pin)userZ=clamp(userZ*pin/d,.4,1.8);if(drag)drag.m=[mx,my];userT=6;pin=d;moved=99;return}
 if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved+=Math.abs(dx)+Math.abs(dy);{const b=drag.b;drag=[e.clientX,e.clientY];drag.b=b}if(moved>8){if(overCat()&&petT>0){petT=3;return}if(LIB.on||libPeut()){libEntre();LIB.T=0;LIB.g=0;if(drag.b){const R_=V(-Math.cos(LIB.ty),0,Math.sin(LIB.ty));libVa(R_.multiplyScalar(-dx*.0085).add(V(0,dy*.0085,0)))}else{const k=.0052*LIB.f/50;LIB.k=16;LIB.ty+=dx*k;LIB.tx=clamp(LIB.tx+dy*k,-1.35,1.35)}return}userA-=dx*.005;userE=clamp(userE+dy*.003,-.7,.9);userT=6;bad=0}};
cv.onpointerup=cv.onpointercancel=e=>{touches.delete(e.pointerId);if(!touches.size)drag=null;if(moved>8||e.type=='pointercancel'||S.air||e.button==2||e.button==1)return;aim(e);
 if(overCat()){petT=4;N.calin=Math.max(0,N.calin-.25);sPurr();say('ronron',1.6);return}
 let best=1e9,hit=null;const bx=new THREE.Box3(),o=V();for(const n in perch){const b=perch[n].box;bx.min.set(b[0],b[2],b[4]);bx.max.set(b[1],b[3],b[5]);if(ray.ray.intersectBox(bx,o)){const d=o.distanceTo(cam.position);if(d<best){best=d;hit=[n,o.clone()]}}}
 if(hit&&hit[0]=='vanity'&&(Math.abs(hit[1].x-VX-.17)>.95||Math.abs(hit[1].z-BZM-.99)>.5))hit[0]='bordV';
 const tvh=ray.intersectObject(scr)[0],pch=ray.intersectObject(NET.ec)[0];if(pch&&(!tvh||pch.distance<tvh.distance)&&(room||'s')=='s'&&pch.distance<11){NET.geste();return}let wl=1e9;for(const b of walls){bx.min.set(b.x0,b.y0,b.z0);bx.max.set(b.x1,b.y1,b.z1);if(!bx.containsPoint(cam.position)&&ray.ray.intersectBox(bx,o))wl=Math.min(wl,o.distanceTo(cam.position))}
 if(tvh&&tvh.distance<best&&tvh.distance<wl+.9){tvToggle();return}if(tapePalier(wl))return;
 {const b=ray.ray.intersectSphere(new THREE.Sphere(V(bowl1.b.position.x,.2,bowl1.b.position.z),.6),V());if(b){food=1;mem.vide=0;say('Croquettes !',1.4);snd((c,t)=>{for(let i=0;i<14;i++)noise(c,t+i*.03,.04,2400,3,.3)});heard(bowl1,3);if(N.faim>.25){petT=0;start('croquettes')}return}}
 {let fk=null,fd=1e9;for(const k of['s','b','k']){const q=FEN[k].box;bx.min.set(q[0],q[2],q[4]);bx.max.set(q[1],q[3],q[5]);if(ray.ray.intersectBox(bx,o)){const d=o.distanceTo(cam.position);if(d<fd&&d<wl){fd=d;fk=k}}}
  if(fk&&!(hit&&best<wl&&(perch[hit[0]].deh||best<fd))){petT=0;if(FEN[fk].t){if(!bougeFen(fk,0))say('Pas sans moi !',1.4)}else{bougeFen(fk,1);if(!ctl()&&!S.air&&!auBord()){releaseAll();presse=1;start({s:'air',b:'voitures',k:'airK'}[fk])}}return}}
 presse=1;petT=0;releaseAll();if(hit&&best<wl){const a=perch[hit[0]].area;plan=[...(rm()=='p'?rentre():[]),...toPerch(hit[0],[clamp(hit[1].x,a[0],hit[0]=='bed'?2.4:a[1]),clamp(hit[1].z,a[2],a[3])]),front(),pose('sit',10,3)];return}
 const p=ray.ray.intersectPlane(new THREE.Plane(V(0,1,0),0),V());if(p&&p.z<ZW&&p.z>ZB&&p.distanceTo(cam.position)<wl){plan=[...toFloor(p.x,p.z),...(rm()=='p'?rentre():[]),go(p.x,p.z,1.4),front(),pose('sit',6,3)]}};
cv.addEventListener('wheel',e=>{e.preventDefault();if(LIB.on||libPeut()){libEntre();LIB.g=0;const w=scr.getWorldPosition(V()).sub(LIB.q),D_=libDir(LIB.ty,LIB.tx),vt=room=='s'&&w.clone().normalize().dot(D_)>.86;const L_=w.length();if(vt){w.normalize();if(e.deltaY<0){LIB.k=9;LIB.ty+=ad(Math.atan2(w.x,w.z)-LIB.ty)*.13;LIB.tx+=(Math.asin(w.y)-LIB.tx)*.13;LIB.tf+=(44-LIB.tf)*.1;if(L_<5.5)return}}libVa((vt?w:D_).multiplyScalar(clamp(-e.deltaY*(e.deltaMode?.12:.0042),-1.2,1.2)));return}userZ=clamp(userZ*Math.exp(e.deltaY*.001),.4,1.8);userT=6},{passive:false});
addEventListener('keydown',e=>{if(e.key.toLowerCase()=='m'){opt.son=opt.son=='off'?'on':'off';try{localStorage.setItem('boba-son',opt.son)}catch{}say(opt.son=='on'?'Sons activés':'Sons coupés',1.4)}if(e.key.toLowerCase()=='r')tidy();if(e.key.toLowerCase()=='i'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){ipsOn=ipsOn?0:1;ipsD.hidden=!ipsOn;try{localStorage.setItem('boba-ips',ipsOn)}catch{}}if(!e.repeat&&!e.ctrlKey&&!e.metaKey){const k=e.key.toLowerCase();if(k=='n'){if(opt.tv=='off')opt.tv='on';cab.next();if(!LIB.on&&!ctl())cab.vue=9;spot.cut=3;setLights();sZap()}else if(k=='g'){LIB.pc=0;vueTele()}else if(k=='o')vueOrdi();else if(k=='h')appelH();else if(k=='escape')libSort()}if(e.key.toLowerCase()=='p'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){const v=PAL.P.but?0:1;ouvrePorte(v);PT.garde=v;PT.vide=0}if(e.key.toLowerCase()=='t'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)tvToggle()});
/* ---------- Contrôle au clavier : ZQSD (ou WASD, ou les flèches) ---------- */
const K_={z:'av',w:'av',arrowup:'av',s:'ar',arrowdown:'ar',q:'ga',a:'ga',arrowleft:'ga',d:'dr',arrowright:'dr',shift:'run',' ':'saut',c:'ramper',e:'patte',f:'gueule',v:'voix',escape:'fin'};
const C={h:new Map(),q:null,idle:0,push:0,az:null,d:3.6,el:.36,seen:0,hop:0};
const ctl=()=>plan.includes(ctrlF),held=k=>{for(const v of C.h.values())if(v==k)return true;return false};
const camFwd=()=>{const f=cam.getWorldDirection(V()).setY(0);return f.lengthSq()>1e-6?f.normalize():V(Math.sin(S.yaw),0,Math.cos(S.yaw))};
/* ---------- Le palier : porte, minuterie, lumière qui passe d'un côté à l'autre ---------- */
const PT={vu:0,ferme:0,garde:0,noir:0};
const ouvrePorte=(v=1,k=1)=>{const o=PAL.P.but>0;if(v&&!o){sPorte();PAL.ouvre(1,k)}else if(!v&&o){PAL.ouvre(0,k);PT.clap=1}PT.ferme=0};
const auPas=()=>S.x>-28.4&&S.x<-23.1&&S.z>4.2&&S.z<8;            // Boba est dans le passage
function palTick(dt,t){const P=PAL.P,MI=PAL.MI,o0=P.o,ici=S.x<-26.2||S.z>9.3&&S.x<-18.6;
 // la porte ne se referme pas sur quelqu'un
 const gene=auPas()||PERS.some(p=>p.Hu.et!='dehors'&&p.Hu.x<-22.9&&p.Hu.x>-28.5&&p.Hu.z<8.5&&p.Hu.z>4);if(!P.but&&P.o>.05&&gene){P.but=PAL.P.max;PT.ferme=.8}
 PAL.tick(dt,t);
 if(P.v>.05&&!S.on&&!S.air&&S.x>-26&&S.z<7.6){const r=Math.hypot(S.x+26,7.5-S.z),a=Math.atan2(S.x+26,7.5-S.z),m=P.o+.42/Math.max(r,.6);if(r<2.95&&a<m&&a>P.o-.5){S.x=-26+Math.sin(m)*r;S.z=Math.max(4.4,7.5-Math.cos(m)*r)}}
 if(PT.clap&&P.o<.03)PT.clap=0;
 // elle se referme derrière Boba, ou au bout d'un moment si plus personne ne passe
 if(P.but){if(ici||gene)PT.vide=0;else PT.vide=(PT.vide||0)+dt;if(PT.ferme>0&&!ici&&!gene&&(PT.ferme-=dt)<=0||PT.vide>(PT.garde?90:28)){PT.garde=0;PT.vide=0;ouvrePorte(0)}}
 const v=P.o>.02;{const d=cam.getWorldDirection(V()),c=cam.position,q=v?(d.x<-.12&&(c.x>-17||c.z>3.2)?1:0)|(d.x>.1&&c.z<11?2:0)|(c.z<13?4:0):0;if(q!=(PT.vu||0)){PT.vu=q;enfilade(q)}}
 // minuterie : elle s'éteint toute seule ; il fait noir un instant, puis quelqu'un (ou Boba) la rallume
 if(room=='p'||ici||v){MI.t-=dt;if(MI.t<0)PAL.allume(MI.on?0:1)}
 palLum();const r=room||'s',f=MI.f,a=P.o/P.max;PAL.cour.mur.visible=r=='p';
 if(r=='p'){const l=L[mood].lp;for(const[k,q]of[[0,f],[1,1],[2,f],[3,f],[4,a]])PL[k].intensity=l[k][2]*q;sun.intensity=(1.6*f+.04)*(VOL?.pal?VKP.sol:1);hemi.intensity=L[mood].hi*.55*lerp(.3,1,f);scene.environmentIntensity=PAL.env*lerp(mood=='day'||mood=='gold'?.4:.13,1,f);ren.toneMappingExposure=lerp(L[mood].ex*1.15,1.42,f)}
 else if((r=='h'||r=='k')&&v){const l=PL[4];l.position.set(-28.4,8.2,8.6);l.color.set('#fff3e2');l.distance=16;l.intensity=30*f*a}
 else if((r=='h'||r=='k')&&PT.k4)PL[4].intensity=0;PT.k4=v;
}
// hauteur du corps dans l'escalier : l'avant suit la patte avant la plus basse, l'arrière la patte arrière la plus basse
const relief=dt=>{const z=S.x<-26.25||S.z>9.2&&S.x<-18.6;if(z)PAL.suitB(S.x,S.z);else if(PAL.EB.e){PAL.EB.e=0;PAL.reglB()}S.rel=z&&!S.on&&!S.air&&!S.flow&&!S.chu&&S.pitF==null?1:0;
 if(S.rel){const s0=PAL.solB(S.x,S.z),m=(a,b)=>{const u=FT[a]?.g??s0,v=FT[b]?.g??s0;return Math.min(u,v)+Math.min(.16,Math.abs(u-v)*.2)},k=1-Math.exp(-dt*15);S.yf??=S.y;S.yr??=S.y;S.yf+=(m('fL','fR')-S.yf)*k;S.yr+=(m('hL','hR')-S.yr)*k;S.y=(S.yf+S.yr)/2;S.tp=Math.atan2(S.yf-S.yr,.98);if(!PAL.EB.e&&Math.abs(S.yf)+Math.abs(S.yr)<.003)S.y=S.tp=S.yf=S.yr=0}
 else{S.yf=S.yr=null;if(S.tp)S.tp=Math.abs(S.tp)<.004?0:S.tp*Math.exp(-dt*10)}};
// --- petits gestes
const attendPorte=()=>{let t=0;return dt=>{t+=dt;S.want=0;S.tr=0;S.pose='alert2';S.k=5;return PAL.ouverte()||t>4}};
const poignee=()=>lazy(()=>PAL.ouverte()?[]:[()=>{S.att={x:-26,y:3.8,z:5.6,t:3};return true},pose('sit',rnd(.8,1.6),4),()=>{meow(pick(['Miaou ?','Mrrrp ?','Miaaou']),rnd(1,1.15),.5);return true},pose('sit',.9,4),lazy(()=>{const p=PERS.find(p=>p.Hu.et=='debout'&&!p.Hu.dort&&rm(p.Hu.x,p.Hu.z)=='h');if(p){avec(PERS.indexOf(p),()=>hdit(pick(['Tu veux voir le palier ?','Allez, cinq minutes','Ne va pas trop loin, hein']),2.4));return[pose('sit',.8,4)]}
 // personne : elle s'en charge, une patte sur la poignée
 return[walkTo([[-25.02,4.98]],.95),face2(-Math.PI/2),hit(()=>{sPorte();say('Clic',.9)},'reach',.4),walkTo([[-23.7,5.1]],1.25),face2(-Math.PI/2)]}),()=>{ouvrePorte(1);return true},attendPorte()]);
const versPorte=()=>[...toFloor(),lazy(()=>rm()=='p'?[]:[go(-23.65,5.35,1.15),face2(-Math.PI/2)])];
const dehors=()=>[...versPorte(),lazy(()=>rm()=='p'?[]:[...[].concat(poignee()),()=>{S.snf=1.4;return true},walkTo([[-25.2,5.7],[-26.9,6.1],[-28.4,7.2]],.95)])];
const rentre=()=>[lazy(()=>rm()!='p'?[]:[etageA(0),go(-28.1,6.6,1.15),lazy(()=>PAL.ouverte()?[]:[face2(Math.PI/2),pose('sit',1,4),()=>{meow('Miaou ! MIAOU !',1.05,.8);return true},pose('sit',2.2,4),()=>{ouvrePorte(1);return true},attendPorte()]),walkTo([[-26.6,6.1],[-25.2,5.7],[-22.4,5.5]],1.2)]),()=>{PT.ferme=.8;return true}];
/* ---------- La cour au niveau du sol ----------
   Un grand « perchoir » plat (S.on=='cour') : elle y marche librement, repoussée par les obstacles (murets, bacs, fontaine, vélos, scooter, pots).
   Elle y entre et en sort par la porte vitrée du hall, en fondu : le passage sous l'appartement n'est pas construit. */
const COUR={y:-24.6,p:[-13.1,12.45],obs:[[3.3,7.0,12.2,29.0],[.7,3.6,13.0,29.25],[3.2,5.8,30.1,37.8],[.9,3.35,29.5,31.2],[-2.0,3.3,31.9,39.5],[-12.9,-8.0,13.8,15.0],[-13.0,-8.4,20.8,22.0],[-12.8,-8.3,24.8,26.0],[-14.4,-12.8,32.4,36.8],[-12.5,-6.3,16.5,20.1],[3.6,11.4,39.4,44.6],[10.0,11.6,29.6,31.6]]};
perch.cour={y:COUR.y,box:[-15.8,12.2,-9999,-9999,10.85,46.8],area:[-15.1,11.5,11.75,46.1],spots:[[-5,24]]};
const courLibre=(a,b)=>{const n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.25));for(let i=0;i<=n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);if(COUR.obs.some(o=>x>o[0]-.3&&x<o[1]+.3&&z>o[2]-.3&&z<o[3]+.3))return false}return true},
 // au plus court si rien ne gêne, sinon par l'allée libre du milieu (x = -5)
 courVers=(x,z)=>{const A=[S.x,S.z],B_=[x,z];if(courLibre(A,B_))return[B_];return[[-5,clamp(A[1],12.9,44)],[-5,clamp(z,12.9,44)],B_]},
 goC=(x,z,sp=1.1,ps)=>lazy(()=>S.on=='cour'?[walkTo(courVers(x,z),sp,ps)]:[]),
 sortCour=()=>[etageA(-2),lazy(()=>rm()!='p'||PAL.EB.e!=-2?[]:[go(-27.45,6.1,1),face2(Math.PI/2),pose('sit',rnd(1.2,2.2),4),()=>{meow(pick(['Miaou ?','Mrrrp ?']),1.05,.5);return true},pose('alert2',.9,5),go(-27.0,6.1,.8),face2(Math.PI/2),pose('appui',.5,5),()=>{if(rm()=='p'&&PAL.EB.e==-2)PAL.courP(1);return true},pose('appui',.7,4),go(-26.82,5.75,.7),
  ()=>{PAL.courP(0);if(rm()!='p'||PAL.EB.e!=-2||S.on||S.air)return true;fadeReq=1;S.on='cour';S.x=COUR.p[0];S.z=COUR.p[1];S.y=COUR.y;S.yaw=0;S.v=0;S.vx=S.vz=0;S.yf=S.yr=null;S.tp=0;return true}])],
 rentreCour=()=>[lazy(()=>S.on!='cour'?[]:[goC(COUR.p[0],COUR.p[1],1.15),face2(Math.PI),pose('sit',rnd(.8,1.4),4),
  ()=>{if(S.on!='cour'||S.air)return true;fadeReq=1;S.on=null;S.x=-26.82;S.z=5.75;S.y=-2*PAL.F;S.yaw=-Math.PI/2;S.v=0;S.vx=S.vz=0;S.yf=S.yr=null;PAL.EB.e=-2;PAL.EB.c=0;PAL.reglB();PAL.courP(1,1);return true},lazy(()=>rm()=='p'&&PAL.EB.e==-2?[go(-27.9,6.3,.9),()=>{PAL.courP(0);return true}]:[()=>{PAL.courP(0);return true}])])];
// son giron préféré : assise de côté derrière les balustres, comme dans la vidéo
const surMarche=(k,u,haut)=>lazy(()=>{const g=PAL.giron(k,u,haut);return[go(g.x,g.z,.95),face2(g.jour)]});
const PALIER={
 flaire:()=>[go(-28.9,5.55,1),face2(Math.PI),pose('hume',rnd(1.2,2),4),()=>{S.snf=2.2;return true},pose('peek',rnd(.8,1.4),4),pose('alert2',1.2,4)],
 paillasson:()=>[go(-28.6,20.7,1.05),face2(rnd(-.4,.4)),pose('hume',rnd(1,1.6),4),...(Math.random()<.6?[pose('side',1.6,3.5),pose('belly',rnd(2.4,4),3),pose('side',.7,3.5)]:[frolle(.5),pose('appui',1.2,3)])],
 vide:()=>[go(-26.05,rnd(14.4,17.2),1),face2(Math.PI/2),pose('peek',1.4,4),()=>{S.att={x:-23.6,y:-9,z:15.8,t:5};return true},pose('stalk',rnd(2.4,3.6),3),()=>{if(Math.random()<.5)say('Ouh… c’est haut',1.8);return true},pose('sit',rnd(2,4),3)],
 marche:()=>{const k=pick([11,12,12,13]);return[surMarche(k,.42,1),lazy(()=>[vue(...pick([[-25.7,4.7,14.5],[-24.2,5.4,15.7],[-28.6,4.4,15.8]]),pick([26,30]),.4)]),pose('sit',rnd(6,9),3),()=>{S.att={x:-27.5,y:.6,z:12,t:4};return true},pose('sit',rnd(5,9),3),...(Math.random()<.6?[pose('groom',rnd(4,7),4),pose('sit',3,3)]:[]),lazy(()=>Math.random()<.45+N.fatigue*.4?[pose('loaf',rnd(9,16),2.3)]:[]),()=>{S.vue=null;return true}]},
 cour:()=>[surMarche(7,.72,0),lazy(()=>[face2(Math.PI/2),()=>{S.att={x:-14,y:-1,z:17,t:12};return true},pose('alert2',rnd(2,3),4),pose('sit',rnd(5,9),3),()=>{if(Math.random()<.5)say('k-k-k-k',1.4);return true},pose('sit',rnd(3,6),3)])],
 galop:()=>[go(-28.8,20.6,3.1,'run'),go(-28.7,7.4,3.3,'run'),pose('alert2',1.2,5)],
 frotte:()=>[go(-27.2,9.2,1),face2(0),pose('hume',.8,4),frolle(.7),pose('joue',1,4.5),pose('appui',1.6,3),()=>{sPurr();return true}]};
const visite=n=>lazy(()=>{const l=Object.keys(PALIER).filter(k=>k!='marche').sort(()=>Math.random()-.5).slice(0,n);l.splice(Math.random()*l.length+1|0,0,'marche');return l.flatMap(k=>[lazy(PALIER[k]),pose(pick(['stand','alert2']),rnd(.4,1.2),4)])});
const jourOk=()=>PERS.some(p=>p.Hu.et!='dehors')||PAL.P.but?1:.7;
Object.assign(B,{
 palier:['explore le palier de l’immeuble',()=>rm()=='p'?.9:(.14+N.curio*.75)*jourOk()*(PAL.P.but?1.7:1),260,()=>[...dehors(),visite(2+(Math.random()*2|0)),...rentre(),sat('curio',.7),sat('jeu',.15)]],
 marches:['s’assoit dans l’escalier et surveille l’immeuble',()=>rm()=='p'?.8:.1+N.curio*.3+N.fatigue*.2,340,()=>[...dehors(),lazy(PALIER.marche),...rentre(),sat('curio',.45),sat('fatigue',.15)]],
 rentrer:['demande à rentrer',()=>0,1,()=>[...rentre(),sat('calin',.1)]],
 /* la cour, comme dans la vidéo de jour : elle attend devant la porte vitrée, sort, trotte sur les dalles, flaire les vélos et les bacs, se roule, lève le nez vers nos fenêtres */
 cour:['sort faire un tour dans la cour',()=>S.on=='cour'?0:rm()=='p'?.45:(.05+N.curio*.3+N.jeu*.08)*jourOk(),600,()=>[...(S.on=='cour'?[]:[...dehors(),...sortCour()]),lazy(()=>S.on!='cour'?[]:[
  pose('alert2',rnd(1,1.8),4),()=>{S.snf=2;return true},pose('hume',rnd(1.2,2),4),goC(-6,12.9,1.05),goC(-5,rnd(19,23),2.1),pose('alert2',rnd(.8,1.4),4),
  ...[[goC(-.25,rnd(17,25),1),face2(Math.PI/2),pose('hume',rnd(1.4,2.4),4),()=>{S.snf=2.4;return true},pose('peek',rnd(1,1.6),4)],
   [goC(.15,30.35,1),face2(Math.PI/2),pose('hume',rnd(1.2,2),4),pose('peek',rnd(1.2,2),4),()=>{if(Math.random()<.5)say('Glou ?',1.2);return true}],
   [goC(-2.75,rnd(33.5,37.5),.95),face2(Math.PI/2),pose('hume',.9,4),pose('joue',1.1,4.5),pose('appui',1.6,3),()=>{sPurr();return true}],
   [goC(rnd(-7,-4),rnd(25,31),1.1),pose('side',1.6,3.5),pose('belly',rnd(2.6,4.4),3),pose('side',.7,3.5)],
   [goC(-5,rnd(15,18),1),face2(Math.PI),()=>{S.att={x:-1,y:4,z:11,t:7};return true},pose('sit',rnd(4,7),3),()=>{if(Math.random()<.5)meow('Miaou…',.95,.4);return true}]].sort(()=>Math.random()-.5).slice(0,3).flat(),
  goC(-5,rnd(38,43),2.2),pose('alert2',rnd(1,1.6),4),pose('sit',rnd(3,5),3)]),...rentreCour(),...rentre(),sat('curio',.9),sat('jeu',.25)]],
 /* les étages du dessous : mêmes paliers, puis le hall et la porte vitrée de la cour */
 premier:['descend flairer le palier du dessous',()=>rm()=='p'?.5:(.05+N.curio*.35)*jourOk(),300,()=>[...dehors(),etageA(-1),lazy(PALIER.flaire),pose('alert2',1,4),lazy(PALIER.paillasson),lazy(PALIER.frotte),...rentre(),sat('curio',.6)]],
 hall:['descend jusqu’à la porte de la cour',()=>rm()=='p'?.5:(.04+N.curio*.3)*jourOk(),420,()=>[...dehors(),etageA(-2),go(-28.3,13.5,1),pose('hume',rnd(1.2,2),4),()=>{S.snf=2;return true},go(-27.5,6.1,.95),face2(Math.PI/2),pose('peek',rnd(1,1.6),4),()=>{S.att={x:-14,y:-21,z:17,t:8};return true},pose('sit',rnd(5,9),3),()=>{if(Math.random()<.5)say('k-k-k-k',1.4);return true},pose('sit',rnd(3,5),3),...(Math.random()<.5?[go(-28.6,10.5,1),pose('side',1.6,3.5),pose('belly',rnd(2.4,4),3),pose('side',.7,3.5)]:[]),...rentre(),sat('curio',.8),sat('jeu',.1)]]});
const tapePalier=wl=>{if(!'hpks'.includes(room||'s'))return false;const D_=o=>o?o.distanceTo(cam.position):1e9;
 const d=ray.intersectObject(PAL.DR,true)[0];if(d&&d.distance<wl+.7&&d.distance<17){const v=PAL.P.but?0:1;ouvrePorte(v);PT.garde=v;PT.vide=0;if(ctl())return true;
  if(v&&rm()!='p'&&!S.air&&!S.duv&&!['curl','side'].includes(S.pose))start('palier');else if(!v&&rm()=='p')start('rentrer');return true}
 if(room!='p'&&PAL.P.o<.3)return false;
 if(Math.min(D_(ray.ray.intersectSphere(new THREE.Sphere(PAL.MB,.6),V())),D_(ray.ray.intersectSphere(new THREE.Sphere(V(...PAL.lampe),.95),V())))<wl+.7){PAL.allume(PAL.MI.on?0:1);return true}
 const q=PAL.vise(ray.ray,wl+.6);if(!q||roomOf(q.x,q.z)!='p')return false;petT=0;releaseAll();doing='';plan=[...(rm()=='p'?[]:dehors()),go(q.x,q.z,1.2),front(),pose('sit',7,3)];return true};
const PCEL=[];{const D=2.75,a=1.17,hx=-26,hz=7.5;for(let j=0;j<GR.h;j++)for(let i=0;i<GR.w;i++){const k=i+j*GR.w,x=wx(i),z=wz(j);if(!free[k]||x<-27||x>-22.6||z<3.8||z>8.4)continue;const f=Math.hypot(x-clamp(x,-26.12,-26),z-clamp(z,4.75,7.5))<.46,u=clamp(((x-hx)*Math.sin(a)-(z-hz)*Math.cos(a)),0,D),o=Math.hypot(x-hx-Math.sin(a)*u,z-hz+Math.cos(a)*u)<.4;if(f||o)PCEL.push([k,f,o])}}
PAL.surPorte=v=>{for(const[k,f,o]of PCEL)free[k]=v?(o?0:1):(f?0:1)};PAL.surPorte(false);
const floorOK=(x,z)=>rm(x,z)=='p'?!!free[cellRaw(x,z)]:rm(x,z)!=null&&free[cellRaw(x,z)]&&x>HX0-.2&&x<WALLX-.3&&z>ZB+.3&&z<ZW-.3;
function takeOver(){if(ctl())return;const busy=S.air||S.flow?plan[0]:null;S.tap=0;petT=0;S.att=null;S.vue=null;releaseAll();plan=busy?[busy,ctrlF]:[...sortTrou(),...descBras(),ctrlF];doing='';mem.n0=null;C.idle=0;C.push=0;C.q=null;if(!C.seen){C.seen=1;hint.style.opacity=1;setTimeout(()=>hint.style.opacity=0,9000)}}
// saut vers le meuble visé, sinon bond en avant ; perché, il saute vers le sol dégagé devant lui
/* le point visé est-il hors de l'emprise du meuble où elle se tient ? */function horsM(x,z){const b=S.on&&perch[S.on]&&perch[S.on].box;return!b||x<b[0]-.3||x>b[1]+.3||z<b[4]-.3||z>b[5]+.3}
function leap_(pousse){const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw);if(S.duv||S.duck>.12&&!S.on||PAL.EB.e<0||S.on=='cour')return;if(!S.on){const m=S.v>1.7?murDevant(S.yaw,1.7+S.v*.62):null,c=rideauProche(m?1.2:1.7);if(c){plan.unshift(grimpeR(c));return}if(m){plan.unshift(rebond());return}}
 if(S.on=='brun'){const m=sousBras(S.x+fx*3,S.z+fz*3);if(m){plan.unshift(...m);return}if(fz<-.45||fx<-.3||fz>.45)return}   // pas de saut à travers un accoudoir ni le dossier
 if(S.on){let b=null,bs=1.05;for(const[p,q]of LIENS){const n=p==S.on?q:q==S.on?p:null;if(!n||!!passage(p,q)!=!!(n&&(pousse||held('ramper'))&&passage(S.on,n)))continue;const u=lien(S.on,n),a=Math.abs(ad(dirTo([S.x,S.z],u[1])-S.yaw)),d=Math.hypot(u[0][0]-S.x,u[0][1]-S.z);if(d>1.6)continue;const v=a+d*.25;if(v<bs){bs=v;b=[n,u[1]]}}if(b&&passage(S.on,b[0])){const n=b[0];plan.unshift(...faufile(passage(S.on,n),n,lien(S.on,n)));return}if(b){const[n,q]=b;plan.unshift(jump(q[0],perch[n].y,q[1],n,.3,perch[n].hi));return}if(pousse&&auBord())return;if(!perch[S.on].f){plan=[...toFloor(),ctrlF];return}}
 if(!S.on){let b=null,bs=1e9;for(const n in perch){const p=perch[n];if(!p.f)continue;const e=p.f(),d=Math.hypot(e.f[0]-S.x,e.f[1]-S.z);if(d>1.9||rm(e.f[0],e.f[1])!=rm())continue;const a=Math.abs(ad(dirTo([S.x,S.z],e.t)-S.yaw));if(a>1.15)continue;const s=d+a;if(s<bs){bs=s;b=[e,p,n]}}
  if(b){const[e,p,n]=b;if(p.deh&&FEN[p.deh].o<.75){plan.unshift(hit(()=>bougeFen(p.deh,1),'reach',.32));return}plan.unshift(jump(e.t[0],p.y,e.t[1],n,.3,p.hi));return}
  let L=clamp(.75+S.v*.42,.75,2.7);for(;L>.2;L-=.15)if(see([S.x,S.z],[S.x+fx*L,S.z+fz*L])&&floorOK(S.x+fx*L,S.z+fz*L))break;L=Math.max(0,L);plan.unshift(jump(S.x+fx*L,0,S.z+fz*L,null,S.v>1.5?.1:.17,.62));return}
 for(const da of[0,.35,-.35,.7,-.7])for(let L=1;L<4.6;L+=.15){const x=S.x+Math.sin(S.yaw+da)*L,z=S.z+Math.cos(S.yaw+da)*L;if(!floorOK(x,z)||!horsM(x,z))continue;if(hidden(V(S.x,S.y+.55,S.z),V(x,S.y+.55,z),0))break;plan.unshift(jump(x,0,z,null,.24));return}
 plan=[...toFloor(),ctrlF]}
function paw_(){const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw);{const k=S.on?null:plusProche(1.45);if(k&&(far_(dSac)>1.35||N.faim>.5)&&Math.abs(ad(Math.atan2(k.p.x-S.x,k.p.z-S.z)-S.yaw))<1.1){plan.unshift(face2(Math.atan2(k.p.x-S.x,k.p.z-S.z)),mange(3));return}}let b=null,bs=1e9;const rel_=(x,z)=>Math.abs(ad(Math.atan2(x-S.x,z-S.z)-S.yaw));
 {const p=bowl1.b.position;if(!S.on&&Math.hypot(p.x-S.x,p.z-S.z)<1.6&&rel_(p.x,p.z)<1){plan.unshift(face2(Math.atan2(p.x-S.x,p.z-S.z)),pose('eat',3,4),()=>{food-=.12;N.faim=Math.max(0,N.faim-.35);return true});return}}
 for(const d of dyn){if(d.gone||d==S.hold||d==bowl1||d==bowl2)continue;const p=d.b.position,D_=Math.hypot(p.x-S.x,p.z-S.z);if(D_>1.75||Math.abs(p.y-S.y)>.9||rel_(p.x,p.z)>1.25)continue;const s=D_+rel_(p.x,p.z)*.6;if(s<bs){bs=s;b=d}}
 if(b){if(b==dRem){plan.unshift(face2(Math.atan2(b.b.position.x-S.x,b.b.position.z-S.z)),hit(()=>{if(opt.tv=='off')tvToggle();else zapTV()},'press',.3));return}const vite=held('run');plan.unshift(S.on&&b.pr&&PHY.bord(b,b.pr.e)!=null?pousse(b,b.pr.e,vite?1:.45,vite?2.6:1.4):swat(b,vite?6:3.4,S.on&&b.pr?b.pr.e:undefined));return}
 for(const p of pends){const q=p.g.localToWorld(V(0,-p.len,0));if(Math.hypot(q.x-S.x,q.z-S.z)<1.7&&rel_(q.x,q.z)<1.2){plan.unshift(hit(()=>kick(p,p==pDuck?2.4:4),q.y>S.y+1.1?'reach':'bat',.3));return}}
 plan.unshift(hit(()=>{for(const c of cloths)if(Math.hypot((c.top[0]+c.top.at(-3))/2-S.x,c.top[2]-S.z)<2.2)c.hit(fwd(.75,1),V(fx*8,1,fz*8),1.1)},'bat',.2))}
function mouth_(){if(S.pl){posePl();return}if(!S.hold&&!S.rid&&PLD.bord(gueule(),1.15)&&!toys().some(d=>!d.gone&&far_(d)<.9)){plan.unshift(pose('eat',.25,8),prendPl(1.6));return}if(S.rid){lacheR();return}if(S.hold==dSac){poseSac();return}if(!S.hold&&!S.on&&far_(dSac)<1.6&&!toys().some(d=>!d.gone&&far_(d)<far_(dSac)-.2)){plan.unshift(face2(dirTo([S.x,S.z],[dSac.b.position.x,dSac.b.position.z])),pose('eat',.3,8),prendSac);return}if(S.hold){drop(Math.sin(S.yaw)*1.2,Math.cos(S.yaw)*1.2)();return}let b=null,bs=1.7;for(const d of toys()){if(d.gone)continue;const p=d.b.position,D_=Math.hypot(p.x-S.x,p.z-S.z);if(D_<bs&&Math.abs(p.y-S.y)<.8){bs=D_;b=d}}
 {const h=S.on?null:ourlet(null,.95);if(h&&(!b||h.d+.5<bs)&&mordR(h.c,.95))return}
 if(b){const p=b.b.position;plan.unshift(face2(Math.atan2(p.x-S.x,p.z-S.z)),pose('eat',.4,8),grab(b),pose('stand',.2,7))}}
const ctrlF=dt=>{if(S.on=='wc'&&(C.wc=(C.wc||0)+dt*((held('av')||held('dr')||held('ga')||held('patte'))?1:.12))>.24){C.wc=0;plan.unshift(chute());return false}
 const x=(held('dr')?1:0)-(held('ga')?1:0),y=(held('av')?1:0)-(held('ar')?1:0),low=held('ramper'),run=held('run')&&!low&&!S.on&&!S.duv,mv=x||y;
 if(C.q){const q=C.q;C.q=null;C.idle=0;if(q=='saut')leap_();else if(q=='patte'){if(S.on=='desk')plan.unshift(hit(()=>NET.geste(),'press',.22));else paw_()}else if(q=='gueule')mouth_();else if(q=='voix')meow(pick(['Miaou','Mrrrp','Miaaou']),rnd(.9,1.15));else if(q=='fin'){S.want=0;return true}S.want=0;return false}
 if(!mv){S.want=0;S.tr=0;S.hd=0;C.push=0;C.hold=0;C.idle+=dt;if(S.v>2.3&&!(S.skid>0)&&!C.sk){S.skid=.4;C.sk=1}S.k=S.skid>0?9:4.5;S.pose=S.skid>0?'skid':S.hold==dSac&&!dSac.ot?'tirer':S.duv?'loaf':low?'crouch':C.idle>5.5?'sit':C.idle>2.2?'alert2':'stand';if(C.idle>14&&!S.duv){doing='';return true}return false}
 C.idle=0;C.sk=0;C.hold=(C.hold||0)+dt;
 const f=camFwd(),dx=f.x*y-f.z*x,dz=f.z*y+f.x*x,yw=Math.atan2(dx,dz),e=ad(yw-S.yaw),ae=Math.abs(e);
 // au clavier les huit directions sautent d'un coup : le cap visé glisse, le corps suit
 C.e=C.h0==null?e:(C.e||0)+(e-(C.e||0))*(1-Math.exp(-dt*16));C.h0=1;
 const top=S.duv?.6:low?.62:run?4.5:S.on?1.05:lerp(1.55,2.05,smoothstep(C.hold,.5,1.8));
 S.hd=clamp(C.e*1.2,-1.2,1.2);const mt=S.v>2.8?5.2:S.v>1.7?4.6:3.9;S.tr=clamp(C.e*(S.v>1.7?6.5:5.6),-mt,mt);
 S.want=top*(ae>1.9&&S.v<1.2?.06:clamp(1.12-ae*(run?.42:.55),.14,1));
 if(run&&S.v>2.9&&ae>1.15&&!(S.skid>0))S.skid=.3;
 S.pose=S.duv?'crawl':low?'stalk':S.skid>0&&ae>1.15?'skid':S.v>2.9||run&&S.v>2.3?'run':'walk';S.k=low?5:7;
 // perché : s'il insiste vers le vide, il descend ; accroupi face à l'ouverture, il se glisse sous la couette
 if(S.on){const a=perch[S.on].area,fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),out=(S.x<=a[0]+.03&&fx<-.6)||(S.x>=a[1]-.03&&fx>.6)||(S.z<=a[2]+.03&&fz<-.6)||(S.z>=a[3]-.03&&fz>.6);
  if(S.on=='bed'){if(low&&!S.duv&&S.x>XE+.45&&fx<-.6){S.duv=1;return false}if(S.duv&&S.x>XE+.75)S.duv=0}
  C.push=out&&!S.duv?C.push+dt:0;if(C.push>.38){C.push=0;const n=S.on;if(n=='sofa'&&fz<-.6)plan.unshift(face2(Math.PI),flow(clamp(S.x,-.7,2.4),.8,0,-1,SY));else if(n=='bed'&&fx<-.6)plan.unshift(face2(-Math.PI/2),flow(BX0,clamp(S.z,-17.6,-14.4),-1,0,BY+.02));else if(n=='brun'&&sousBras(S.x+fx*3,S.z+fz*3))plan.unshift(...sousBras(S.x+fx*3,S.z+fz*3));else if(n!='sofa'&&n!='bed')leap_(1);else{const d=descente(n,S.x+fx*3,S.z+fz*3);if(d&&Math.abs(ad(d.an-S.yaw))<1)plan.unshift(...descend(d))}}}
 return false};
/* ---------- L'ordinateur : Boba surfe. Un vrai petit internet pour chats, dont RONRON, le réseau social (tout est inventé) ---------- */
const NET=creeOrdinateur({DY,THREE,V,cab,clamp,coat,headW,mem,scene,snd,get out(){return out},get room(){return room}});
// ---- Boba au bureau
const devantEcran=()=>[...toPerch('desk',[4.4,6.72]),face2(Math.PI/2-.42)],regEcran=(T=3)=>()=>{const p=NET.ec.getWorldPosition(V());S.att={x:p.x-.2,y:p.y-.1+rnd(-.2,.2),z:p.z+rnd(-.3,.3),t:T};return true},vuePC=()=>vue(2.75,4.95,8.25,36,.06),tape=()=>[regEcran(3),hit(()=>NET.geste(),pick(['press','bat','press']),.22),pose('sit',.5,6)],
reactPC=()=>lazy(()=>{const v=NET.post?.v;if(NET.site=='oiseaux'||NET.site=='ronron'&&v=='oiseau')return[()=>{say('k-k-k-k',1.6);return true},pose('alert2',1.6,6),hit(()=>NET.pattes.push({x:rnd(380,640),y:rnd(200,380),t:0,r:0}),'bat',.16),hit(()=>NET.pattes.push({x:rnd(380,640),y:rnd(200,380),t:0,r:0}),'bat',.16),pose('sit',1,5)];if(NET.site=='ronron'&&v=='concombre')return[()=>{S.startle=.8;meow('FFFF !',.8,.5);return true},pose('crouch',1.2,9),pose('sit',1.2,4)];if(NET.site=='ronron'&&v=='direct')return[pose('groom',2.6,4),()=>{meow('Mrrp',1.2,.25);return true},pose('sit',1,4)];return[pose(pick(['sit','sit','loaf']),rnd(1.5,3.4),3)]});
Object.assign(B,{
 internet:['fait défiler Ronron, le réseau social des chats',()=>.32+N.curio*.55+(nuit()?.3:0),200,()=>[...devantEcran(),vuePC(),()=>{NET.ouvre(Math.random()<.75?'ronron':pick(['griffe','messages','boutique']));return true},regEcran(4),pose('sit',2.2,4),...Array.from({length:7+Math.random()*5|0},()=>[reactPC(),...tape()]).flat(),regEcran(6),pose('loaf',rnd(6,11),2.4),...tape(),()=>{if(la()&&rm(Hu.x,Hu.z)=='s'&&Math.random()<.7)hdit(pick(['Boba, c’est mon ordi…','Tu regardes quoi ?','Qui a commandé 14 cartons ?','Tu as plus d’abonnés que moi…','Tu es la reine du canapé, pas du PC','Laisse-moi finir ce mail, s’il te plaît','Ton regard est trop intense, là']),2.8);return true},pose('sit',3,3),()=>{NET.ferme();S.vue=null;return true},sat('curio',.45)]],
 oiseauxPC:['regarde des oiseaux en direct sur l’ordi',()=>.2+N.jeu*.35+N.curio*.25,260,()=>[...devantEcran(),vuePC(),()=>{NET.ouvre('oiseaux');return true},...Array.from({length:4},()=>[regEcran(4),pose('sit',rnd(2,4),4),reactPC()]).flat(),regEcran(8),pose('loaf',rnd(8,14),2.4),()=>{NET.ferme();S.vue=null;return true},sat('jeu',.2),sat('curio',.2)]],
 selfie:['fait un direct pour ses abonnés',()=>.18+E.v*.2,300,()=>[...devantEcran(),vuePC(),()=>{NET.force('ronron','direct');return true},regEcran(6),pose('sit',4,4),pose('groom',3.5,4),regEcran(5),()=>{meow('Miaou.',1.1,.4);return true},pose('slow',2,3),pose('pet',2.5,3),...tape(),reactPC(),pose('sit',2,4),()=>{NET.ferme();S.vue=null;return true},sat('calin',.1)]]});
// vue confortable sur l'écran, touche O
const vueOrdi=()=>{if(LIB.on&&LIB.pc){LIB.pc=0;libSort();return}if(!NET.on)NET.ouvre('ronron');const w=NET.ec.getWorldPosition(V()),p=V(2.95,4.75,7.75),d=w.clone().sub(p).normalize(),loin=cam.position.distanceTo(p)>13||room!='s';libEntre();LIB.pc=1;LIB.g=0;LIB.q.copy(p);LIB.ty=LIB.y+ad(Math.atan2(d.x,d.z)-LIB.y);LIB.tx=Math.asin(d.y);LIB.tf=cam.aspect<1?64:36;LIB.k=3.2;LIB.T=0;if(loin){LIB.p.copy(LIB.q);LIB.y=LIB.ty;LIB.x=LIB.tx;LIB.f=LIB.tf;fadeReq=1}};
let netT=0;const netTick=dt=>{NET.tick(dt);const la_=S.on=='desk'||LIB.on&&LIB.pc;netT=la_?0:netT+dt;if(NET.on&&netT>12)NET.ferme();if(mem.colis&&la()&&Hu.et!='couche'&&rm(Hu.x,Hu.z)=='h'){mem.colis=0;hdit('Quatorze cartons vides ? Boba ?!',3.4)}};

/* ---------- Boba dehors : on lui ouvre, elle prend l'air, marche sur la rambarde, longe la corniche ---------- */
const sFen=o=>snd((c,t)=>{noise(c,t,.05,o?1500:900,2,.2);noise(c,t+.1,.24,o?420:300,1,.13)});
const bougeFen=(k,o)=>{const F=FEN[k];if(F.ferme||F.t==o||!o&&auBord()==k)return false;F.t=o;F.sort=0;sFen(o);return true};
const fenTick=dt=>{if(S.on=='rebordK'||S.on=='rampeK'||S.on=='sousK')S.fen='k';else if(S.on=='rebord'||S.on=='rampe'||S.on=='sous')S.fen='s';for(const k in FEN){const F=FEN[k];AIR.fenetre(k,dt);
 // rentrée au chaud : quelqu'un referme derrière elle, sinon le courant d'air s'en charge
 if(auBord()==k)mem.sorti=mem.t;if(F.t&&auBord()!=k&&!S.air){F.sort+=dt;if(F.sort>75&&!(Math.abs(S.z-F.z)<3.4&&!S.on))bougeFen(k,0)}else F.sort=0}};
/* ---------- Perdre le contrôle : chocs, dérapages, trébuchements. Le corps passe à ragdoll.js, puis elle se relève ---------- */
const peutTomber=()=>RAG&&!RAG.on&&!S.on&&!S.rel&&!S.air&&!S.flow&&!S.duv&&!S.trou&&S.on!='bras'&&!(S.duck>.3)&&now>(S.gene||0);
// tout ce qui est posé tout près tremble, jusque sur les tables
const ebranle=(x,z,v)=>{for(const d of dyn){if(d.gone||d==S.hold||d.b.mass==0)continue;const p=d.b.position,k=1-Math.hypot(p.x-x,p.z-z)/2;if(k<=0||p.y>5)continue;const f=Math.min(v,7)*k*.16;d.b.wakeUp();d.b.velocity.x+=(p.x-x)*f+rnd(-.5,.5)*f;d.b.velocity.z+=(p.z-z)*f+rnd(-.5,.5)*f;d.b.velocity.y+=f*1.3;d.b.angularVelocity.x+=rnd(-1,1)*f*2.5;d.b.angularVelocity.z+=rnd(-1,1)*f*2.5}LIQ.secousse(x,z,v,.4)};
const perdPied=(o={})=>{if(!peutTomber())return false;if(o.choc)sBruit('cogne',clamp(o.choc*.12,.15,.9));const v=[S.vx,o.haut??1.3,S.vz],plus=o.v||[0,0,0];mem.chute=(mem.chute||0)+1;const suite=plan.slice();releaseAll();plan=suite;petT=0;S.pat=0;S.skid=0;S.paw=null;S.mt=0;
 RAG.part({v:[v[0]+plus[0],v[1]+plus[1],v[2]+plus[2]],tourne:o.tourne||[0,0,0],mou:o.mou,choc:o.choc||0,n:o.n});S.v=S.vx=S.vz=S.turn=0;S.startle=.5;E.a=Math.min(1,E.a+.2);if(!o.muet)say(pick(['!','Mrrp !','?!']),.7);return true};
// contre un mur ou un meuble : n, la normale
const cogne=(nx,nz,v)=>{const X=Math.cos(S.yaw),Z=-Math.sin(S.yaw),cote=Math.sign(nx*X+nz*Z)||1;return perdPied({n:[nx,nz],choc:v,haut:rnd(.8,1.9),tourne:[nz*v*.5,cote*rnd(1,3.5),-nx*v*.5],mou:clamp(.25+v*.09,.4,.95)})};
// le train arrière part : au-delà d'un certain glissement, elle se couche dans le virage
const derape=(l,dt)=>{const a=Math.abs(l);if(!(S.v>2.6)||S.on||S.air){S.der=0;return}if(a>1.4&&!S.on){S.dk=(S.dk||0)+dt;if(S.dk>.05){S.dk=0;puff(1,fwd(-.4,.03,rnd(-.2,.2)),'#cfc4b2',.008,.7,.5,1);if(Math.random()<.3)sScratch()}}
 S.der=a>2.1?(S.der||0)+dt*(a-1.6):Math.max(0,(S.der||0)-dt);if(S.der>.2){S.der=0;if(Math.random()<.32){const s=Math.sign(l),f=[Math.sin(S.yaw),Math.cos(S.yaw)];perdPied({haut:.5,mou:.35,tourne:[-f[0]*s*rnd(2,5),S.turn*.8,-f[1]*s*rnd(2,5)]})}}};
// le museau est un second point de contact, 17 cm devant le corps : en marchant comme en tournant sur place, la tête ne passe plus
// dans un mur ou un meuble. En marche, elle glisse le long de l'obstacle et s'en détourne ; sur place, elle recule d'un pas.
const LOCO=new Set(['walk','run','crawl','stalk','chaseT','skid']),NZ={x:0,z:0},museau=(dt,av)=>{const c_=ctl(),r=c_?.24:.22;let n=0;
 for(const b of solids)if(b.nav&&b.y0<.8&&!b.fin&&(c_||(b.y1??9)>.8)){const hx=S.x+Math.sin(S.yaw)*.68,hz=S.z+Math.cos(S.yaw)*.68,cx=clamp(hx,b.x0,b.x1),cz=clamp(hz,b.z0,b.z1);let X=hx-cx,Z=hz-cz,d=Math.hypot(X,Z);if(d>=r)continue;
  if(d<1e-4){const o=[hx-b.x0,b.x1-hx,hz-b.z0,b.z1-hz],i=o.indexOf(Math.min(...o));X=i==0?-1:i==1?1:0;Z=i==2?-1:i==3?1:0;d=-o[i]}else{X/=d;Z/=d}
  const m=Math.min(r-d,3.2*dt+.01);S.x+=X*m;S.z+=Z*m;n=1;
  if(av){const vn=S.vx*X+S.vz*Z;if(vn<0){S.vx-=vn*X;S.vz-=vn*Z}S.yaw+=clamp(X*Math.cos(S.yaw)-Z*Math.sin(S.yaw),-1,1)*dt*2.2}else if(!c_){NZ.x+=X*m;NZ.z+=Z*m}}
 if(av)S.v=Math.min(S.v,Math.hypot(S.vx,S.vz)+.3);S.nez=n};
// devant elle à pleine vitesse : le museau arrive avant le corps
const devant=()=>{const v=Math.hypot(S.vx,S.vz);if(v<2.7||!peutTomber())return;const dx=S.vx/v,dz=S.vz/v,x=S.x+dx*.7,z=S.z+dz*.7;
 for(const b of solids){if(!b.nav||b.y0>.7||b.y1<.35||b.fin)continue;const m=.1;if(x<b.x0-m||x>b.x1+m||z<b.z0-m||z>b.z1+m)continue;const e=[x-b.x0+m,b.x1+m-x,z-b.z0+m,b.z1+m-z],i=e.indexOf(Math.min(...e)),nx=i==0?-1:i==1?1:0,nz=i==2?-1:i==3?1:0,vn=-(S.vx*nx+S.vz*nz);if(vn>3.1){cogne(nx,nz,vn);return}}
 // tabouret, corbeille, livres, quilles : elle les emporte, et y laisse une partie de son élan
 {const q=OBJ.heurte(S.x,S.z,dx,dz,v,now);if(q){sBruit('cogne',clamp(v*q.arret*.2,.04,.55));{const k=q.d&&q.d.b&&q.d.b.material&&q.d.b.material.name;if(k)sBruit(k,clamp(v*.05,.03,.22),{lp:2600})}const k=1-q.arret*1.4;S.v*=k;S.vx*=k;S.vz*=k;E.a=Math.min(1,E.a+.08);if(v>3.4&&Math.random()<.18+q.arret*1.5){perdPied({haut:rnd(1.2,2.2),choc:v*q.arret,tourne:[dz*rnd(3,7),rnd(-2.5,2.5),-dx*rnd(3,7)],mou:.45});return}}}
 // un objet dans les pattes
 if((S.gene_||0)<now)for(const d of dyn){if(d.gone||d.renv||d==S.hold||d.b.mass<.3)continue;const p=d.b.position;if(p.y>.75||Math.hypot(p.x-S.x-dx*.45,p.z-S.z-dz*.45)>.38)continue;S.gene_=now+1.2;d.b.wakeUp();const f=Math.min(3.4,v*.75)/(1+d.b.mass*.35);d.b.velocity.x+=dx*f;d.b.velocity.z+=dz*f;d.b.velocity.y+=f*.45;d.b.angularVelocity.x+=dz*f*3;d.b.angularVelocity.z-=dx*f*3;
  if(Math.random()<.2+.2*Math.min(2,d.b.mass))perdPied({haut:rnd(1.5,2.6),tourne:[dz*rnd(5,9),rnd(-2,2),-dx*rnd(5,9)],mou:.4});return}};
const apresChute=m=>{for(const k in FT)delete FT[k];S.gene=now+rnd(.6,1.4);S.pose='stand';S.k=7;S.sv=-.4;if(!floorOK(S.x,S.z)){const q=cell(S.x,S.z);S.x=wx(q%GR.w);S.z=wz(q/GR.w|0)}if(ctl())return;
 const fort=m.choc>4.2||m.duree>2.4;S.gene+=fort?2:0;
 // elle s'est fait surprendre : on secoue la tête, on regarde qui a vu, et on fait sa toilette comme si de rien n'était
 if(!fort&&doing=='folie'&&Math.random()<.7){plan.unshift(pose('stand',.18,9));return}
 plan=[pose('stand',.4,6),...shake_(),...(fort?[()=>{say(pick(['…','Mrf.','Hm.']),1.2);return true},pose('sit',.9,5)]:[]),pose('alert2',rnd(.8,1.4),5),()=>reagit(fort?['Ouh ! Ça va, Boba ?','Aïe. Doucement !','Le mur n’a pas bougé, lui','Rien de cassé ?']:['Bien joué','On t’a vue','Gracieuse, comme toujours'],2.4,.55,14),...(fort||Math.random()<.5?[pose('sit',.8,4),pose('groom',rnd(2.5,4.5),4)]:[]),...(fort?[]:plan)]};
const ADH={sol:10,tapis:27};
RAG=RAGDOLL({THREE,R,S,cat,pos,quat,solides:solids,dyn,glisse:(x,z)=>!(PLD.c.y<.6&&Math.hypot(x-PLD.c.x,z-PLD.c.z)<1.7),gens:()=>capsules(),
 porte:(x,z,r,id,dt)=>{if(Math.abs(x+6.6)>3||z>-6.9||z<-11.6)return null;const q=toucheCh(x,z,r,id,dt);if(!(q>0))return null;const a=Math.atan2(-(z-PCH.z),x-PCH.x),k=Math.min(4,q/Math.max(dt,.004)*.5);return[-Math.sin(a)*k,-Math.cos(a)*k]},
 coup:(x,y,z,v,quoi,i)=>{const g=clamp(.05+v*.045,.05,.42),tete=i>2&&i<8;snd((c,q)=>{if(BRU.joue(c,out,q,quoi!='sol'?'cogne':plaidSol()?'atterritmou':'corpssol',g*2.1,{taux:tete?1.22:1,lp:900+v*1600}))return;noise(c,q,.1,quoi=='sol'?130:105,1.1,g);noise(c,q+.004,.04,tete?760:420,2,g*(tete?.5:.22))});if(v>2.4){if(quoi!='sol'){ebranle(x,z,v);AIR.choc(x,Math.min(y,1),z,v)}puff(2,V(x,Math.max(.05,y-.1),z),'#cfc4b2',.008,.9,.6,2);if(Math.random()<.25)puff(2,V(x,y,z),'#8d8b88',.01,.6,1.6,2)}if(v>3.6&&quoi!='sol')for(const c of cloths)if(Math.hypot((c.top[0]+c.top.at(-3))/2-x,c.top[2]-z)<2)c.hit(V(x,1.4,c.top[2]),V(0,0,v*.7),1.5);
  if(v>4&&!S.secq){S.secq=1;setTimeout(()=>S.secq=0,400);tous(()=>{if(Hu.et!='dehors'&&!Hu.dort&&rm(Hu.x,Hu.z)==rm())Hu.vo=1})}},
 debout:m=>apresChute(m)});
/* ---------- Porte de la chambre : une masse sur ses gonds. Le courant d'air la pousse, Boba aussi, de la tête ; les humains l'ouvrent en passant ---------- */
const sCh=(v,f,d,g)=>{if(!'sb'.includes(room||'s'))return;snd((c,q)=>noise(c,q,d,f,v,g))};
// quelqu'un touche le battant : r, sa largeur ; id, pour se souvenir de quel côté il est
const toucheCh=(x,z,r,id,dt)=>{const P=PCH,dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz);if(l<.2||l>P.L+r*.5){delete P.co[id];return 0}const a=Math.atan2(-dz,dx);if(a<-.25||a>2){delete P.co[id];return 0}
 const m=Math.asin(Math.min(1,(r+.09)/l)),e=a-P.o;if(Math.abs(e)>=m){P.co[id]=Math.sign(e);return 0}const k=P.co[id]||(P.co[id]=Math.sign(e)||-1),o0=P.o,o=k<0?a+m:a-m;P.o=clamp(o,P.min,P.max);const w=clamp((P.o-o0)/Math.max(dt,.004),-3,3);if(k<0?P.v<w:P.v>w)P.v=w*.8;P.but=0;
 return k<0?-1:o<P.min?(P.min-o)*l:0};
const porteCh=(dt,t)=>{if(!(dt>0))return;const P=PCH,A=AIR.ouvertures.bs,u=A.u||0,o0=P.o;P.tete=Math.max(0,P.tete-dt);
 // les humains : la main sur le battant dès qu'ils s'engagent, et parfois ils le tirent derrière eux
 let main=0;PERS.forEach((p,i)=>{const h=p.Hu,X=h.x+6.4,Z=h.z+7.2,d=Math.hypot(X,Z);let m=0;if(h.et=='debout'&&d<3.6&&h.v>.25){const vers=-(X*Math.sin(h.yaw)+Z*Math.cos(h.yaw));if(vers>.2||d<1.9){m=1;main=1}}h.pch=(h.pch||0)+((m&&P.o<1.2&&d>1?1:0)-(h.pch||0))*(1-Math.exp(-dt*6));
  if(h.pzc<-7.2&&h.z>=-7.2&&d<3)h.tire=Math.random()<.4?1:0;h.pzc=h.z;if(h.tire&&h.z>-5.6){h.tire=0;if(Math.hypot(S.x+6.4,S.z+8)>2.6&&!PERS.some((q,j)=>j!=i&&Math.hypot(q.Hu.x+6.4,q.Hu.z+8)<3))P.but=rnd(.5,.85)}});
 const n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n;for(let i=0;i<n;i++){let c=-.055*u*Math.abs(u)*Math.cos(P.o)-.11*Math.min(30,u*u)*Math.sin(P.o)*Math.sin(t*1.9+Math.sin(t*.8)*2);
  if(main){P.but=0;if(P.o<1.38)c+=P.v<2.3?11*(1-P.v/2.3):0}else if(P.but){if(P.o>P.but)c-=6*(1+P.v/1.5);else{P.but=0;P.v*=.3}}
  if(!P.v&&Math.abs(c)<.36)continue;P.v+=c*h;const f=(.3+.5*Math.abs(P.v)+3.2*Math.max(0,.72-P.o))*h;P.v=Math.abs(P.v)<=f?0:P.v-Math.sign(P.v)*f;P.o+=P.v*h;
  if(P.o>=P.max){P.o=P.max;if(P.v>.3)sCh(1.1,190,.06,Math.min(.22,.1*P.v));P.v*=-.25;if(Math.abs(P.v)<.1)P.v=0}else if(P.o<=P.min){P.o=P.min;if(P.v<-.3)sCh(1.3,420,.05,Math.min(.16,-.09*P.v));P.v=0}}
 // Boba : la tête d'abord, puis les épaules et les hanches
 if(!S.on&&!S.air&&!S.flow&&!RAG.on&&Math.abs(S.x+6.6)<3.4&&S.z<-6&&S.z>-12.4){const x=Math.sin(S.yaw),z=Math.cos(S.yaw);for(const[d,r,id]of[[.74,.15,'t'],[.25,.19,'e'],[-.5,.19,'h']]){const q=toucheCh(S.x+x*d,S.z+z*d,r,id,dt);if(q<0&&S.v>.12){P.tete=Math.max(P.tete,id=='t'?.28:.1);if(S.v>.62)S.v-=(S.v-.62)*Math.min(1,dt*7)}else if(q>0){const a=Math.atan2(-(S.z-P.z),S.x-P.x),k=Math.min(q,2.5*dt+.004);S.x-=Math.sin(a)*k;S.z-=Math.cos(a)*k}}}else P.co.t=P.co.e=P.co.h=0;
 PERS.forEach((p,i)=>{const h=p.Hu;if(h.et=='debout')toucheCh(h.x,h.z,.55,'m'+i,dt)});
 const w=(P.o-o0)/dt;A.ov=Math.max(.05,Math.sin(P.o));if(P.o==o0&&!P.mo)return;P.mo=P.o!=o0;
 const c=Math.cos(P.o),s_=Math.sin(P.o),b=P.b;P.g.rotation.y=P.o;b.position.set(P.x+P.L/2*c,4.25,P.z-P.L/2*s_);b.quaternion.setFromEuler(0,P.o,0);b.angularVelocity.set(0,clamp(w,-3,3),0);b.velocity.set(-P.L/2*s_*clamp(w,-3,3),0,-P.L/2*c*clamp(w,-3,3));
 // le jouet pendu à la poignée suit, et se balance de l'élan
 const X=P.x+3.1*c+.4*s_,Z=P.z-3.1*s_+.4*c;pDuck.g.position.set(X,4,Z);pDuck.x=X;pDuck.z=Z;pDuck.va+=clamp(w-(P.w0||0),-1.5,1.5)*.9;P.w0=w;if(P.pend){P.pend[1]=X;P.pend[3]=Z}
 // elle grince quand elle tourne lentement
 if(Math.abs(w)>.05&&Math.abs(w)<.9&&(P.gr+=Math.abs(w)*dt)>.05){P.gr=-.03*Math.random();sCh(7,900+Math.random()*500,.05,.035)}};
Object.assign(B,{porteCh:['pousse la porte de la chambre',()=>PCH.o<1.05&&'sb'.includes(rm())?.32+N.curio*.55:0,150,()=>[...toFloor(),lazy(()=>S.z>PCH.z?
  // du salon : elle flaire l'entrebâillement, puis passe en poussant de la tête
  [go(-6.2,-5.9,1),face2(Math.PI),...sniff(1.1),pose('peek',rnd(.7,1.4),4),walkTo([[-6.3,-7.9],[-6,-11.4]],.62),lazy(()=>[face2(S.yaw+rnd(.6,1.3)*(Math.random()<.5?-1:1))]),pose('alert2',1.4,4),pose('sit',rnd(3,6),3)]:
  // de la chambre : elle accroche le bord de la patte et tire
  [lazy(()=>{const P=PCH,x=P.x+P.L*Math.cos(P.o),z=P.z-P.L*Math.sin(P.o);return[go(Math.min(x+.75,-4.4),z-.55,1),lazy(()=>[face2(dirTo([S.x,S.z],[x,z]))])]}),pose('peek',.8,5),...[0,1,2].flatMap(()=>[hit(()=>{PCH.v=Math.max(PCH.v,0)+1.25;PCH.but=0},'bat',.24)]),pose('alert2',.8,5),go(-5.6,-4.6,.95),pose('sit',rnd(2,4),3)]),sat('curio',.3)]]});
const devantFen=k=>lazy(()=>{const e=perch[{s:'rebord',b:'rebordR',k:'rebordK'}[k]].f();return[go(...e.f),lazy(()=>[face2(dirTo([S.x,S.z],e.t))])]});
const attendFen=(k,T=9)=>{let t=0;return dt=>{const F=FEN[k];t+=dt;F.sort=0;S.want=0;S.pose=t<1?'peek':'sit';S.k=4;S.att={x:F.mid,y:4.5,z:F.z,t:.4};return F.o>.93||t>T}};
const pousseFen=k=>[pose('reach',.5,7),()=>{bougeFen(k,1);return true},attendFen(k,3)];
const libreH=k=>{const L=PERS.map((p,i)=>i).filter(i=>{const h=PERS[i].Hu;return h.et!='dehors'&&h.et!='lit'&&!h.dort&&!h.porte&&!['gamelle','sortir','ouvrirS','ouvrirB','ouvrirK','calin','porter','eponge'].includes(h.doing)&&['s','k','b'].includes(rm(h.x,h.z))}),F=FEN[k];return L.length?L.sort((a,b)=>Math.hypot(PERS[a].Hu.x-F.mid,PERS[a].Hu.z-F.z)-Math.hypot(PERS[b].Hu.x-F.mid,PERS[b].Hu.z-F.z))[0]:-1};
let presse=0; // demandé du doigt : elle pousse la fenêtre elle-même, sans attendre qu'on lui ouvre
const demande=(k,vite)=>lazy(()=>{if(FEN[k].o>.93)return[];if(FEN[k].t)return[attendFen(k,3)];const i=vite?-1:libreH(k);if(i<0)return pousseFen(k);
 return[pose('sit',.9,4),()=>{meow(pick(['Miaou ?','Mrraou ?','Miaaou']),1.1,.55);avec(i,()=>hstart({s:'ouvrirS',b:'ouvrirB',k:'ouvrirK'}[k]));return true},attendFen(k,15),lazy(()=>FEN[k].o>.6?[]:pousseFen(k))]});
const sortFen=(k,vite)=>lazy(()=>auBord()==k?[]:[...toFloor(),lazy(()=>FEN[k].o>.93?[]:[devantFen(k),demande(k,vite)])]);
const toPerch=(n,spot)=>(n=='corn'&&!auBord()&&(S.fen='khd'.includes(rm())?'k':'s'),perch[n].deh)?(v=>{presse=0;return[sortFen(perch[n].deh,v),...toPerch_(n,spot)]})(presse):toPerch_(n,spot);
// la maison : ouvrir quand elle demande, refermer quand elle est rentrée
const posteFen=k=>{const F=FEN[k],s=S.x>F.mid?-1:1;return[F.mid+s*.95,F.z+F.d*2.1]};
const gesteFen=(k,o,L)=>()=>[...hleve(),hlazy(()=>[hva(...posteFen(k)),htourne(k!='b'?0:Math.PI),hfin(()=>{Hu.bras=1}),hpose('debout',.7),hfin(()=>{if(bougeFen(k,o)||FEN[k].t==o)hdit(pick(L),2.3);else hdit(pick(['Allez, rentre maintenant','Boba ? On rentre !','C’est pas un parc d’attractions, Boba']),2)}),hpose('debout',1.1),hfin(()=>{Hu.bras=0}),hpose('debout',.5),...(o?[hva(...{s:[-4.6,5.4],b:[-6.9,-20.4],k:[-14.8,4.6]}[k]),hlazy(()=>[htourne(Math.atan2(FEN[k].mid-Hu.x,FEN[k].z-Hu.z))]),hpose('debout',rnd(4,8))]:[])])];
Object.assign(HA,{
 ouvrirS:[()=>0,1,gesteFen('s',1,['Oui oui, je t’ouvre','Cinq minutes, hein','Tu veux voir la cour ?','Pas de bêtises sur la rambarde','Un petit tour, pas besoin de décoller'])],
 ouvrirB:[()=>0,1,gesteFen('b',1,['Tu veux voir la rue ?','Je t’ouvre, je t’ouvre','Il fait froid, tu sais'])],
 fermerS:[()=>FEN.s.t&&FEN.s.sort>9&&!ctl()&&!nuit()?2.2:0,6,gesteFen('s',0,['Brr, on referme','Allez, au chaud','Ça caille…','Tu courras dans le salon, pas dehors'])],
 ouvrirK:[()=>0,1,gesteFen('k',1,['Attends, je pousse le rideau','Ça va aérer, tiens','Tu passes par la cuisine maintenant ?','Doucement avec les ronds du garde-corps'])],
 fermerK:[()=>FEN.k.t&&FEN.k.sort>9&&!ctl()&&!nuit()?2.2:0,6,gesteFen('k',0,['Je referme, ça refroidit tout','Allez, fini le courant d’air','On chauffe la cour, là'])],
 fermerB:[()=>FEN.b.t&&FEN.b.sort>9&&!ctl()&&!nuit()?2.2:0,6,gesteFen('b',0,['Brr, on referme','C’est bon, tu as tout vu ?'])]});
mem.sorti=-520;const v_deh=()=>nuit()?.35:1,envie=()=>.62*clamp((mem.t-mem.sorti-260)/520,0,1), // l'envie de sortir monte tant qu'elle est restée enfermée
 axe=s=>face2(s*Math.PI/2);
// sur la main courante : lentement, une patte devant l'autre
const promRampe=()=>[lazy(()=>[axe(cote_())]),pose('alert2',.9,5),lazy(()=>{const s=cote_();return[go(s*1.3-.1,10.75,.5),axe(-s),pose('stand',.5,5),go(-s*1.3-.1,10.75,.6),lazy(()=>[axe(cote_())])]}),pose('sit',rnd(5,9),3),...(Math.random()<.5?[pose('groom',rnd(3,5),4),pose('sit',1.5,3)]:[pose('loaf',rnd(6,11),2.4),pose('stand',.7,4)])];
const promCorn=()=>[lazy(()=>{const x=S.x<-3?rnd(3,6):rnd(-11,-6);return[go(x,11.5,.95),pose('peek',rnd(1,1.6),4),face2(rnd(-.35,.35)),pose('sit',rnd(6,11),3),()=>{S.att={x:rnd(-6,8),y:-22,z:rnd(20,34),t:4};return true},pose('peek',rnd(1.6,2.6),4),pose('sit',rnd(3,6),3),...(Math.random()<.4?[go(x+(x<0?-2.4:2.4),11.5,.8),axe(x<0?1:-1),pose('loaf',rnd(6,10),2.2)]:[])]})];
Object.assign(B,{
 air:['prend l’air à la fenêtre',()=>(.24+N.curio*.5+N.jeu*.1+envie())*v_deh(),240,()=>[...toPerch('rebord'),face2(rnd(-.4,.4)),...sniff(1.8),pose('alert2',rnd(1.5,3),4),pose('sit',rnd(8,15),3),...(Math.random()<.5?[...toPerch('rampe'),...promRampe()]:[pose('loaf',rnd(6,12),2.2)]),sat('curio',.4)]],
 rambarde:['joue l’équilibriste sur la rambarde',()=>(.14+N.curio*.4+N.jeu*.35*v_()+envie())*v_deh(),330,()=>[...toPerch('rampe'),...promRampe(),sat('jeu',.2),sat('curio',.35)]],
 corniche:['longe la corniche au-dessus de la cour',()=>(.08+N.curio*.45+N.jeu*.2*v_()+envie())*v_deh(),420,()=>[...toPerch('corn'),...promCorn(),...promCorn(),sat('curio',.5),sat('jeu',.15)]],
 voitures:['regarde passer les voitures',()=>((rm()=='b'?.34:.14)+N.curio*.42+envie())*v_deh(),280,()=>[...toPerch('rebordR'),face2(Math.PI+rnd(-.4,.4)),...sniff(1.5),pose('alert2',rnd(1.5,3),4),pose('sit',rnd(9,16),3),suitAuto(rnd(5,8)),pose('loaf',rnd(8,16),2.2),pose('sit',2,3),sat('curio',.45)]]});
// de l'autre fenêtre, vue de la corniche : si elle est fermée, elle demande qu'on lui ouvre
const demandeDeh=k=>lazy(()=>{const i=libreH(k);if(FEN[k].o>.93||i<0)return[];return[pose('sit',1,4),()=>{meow(pick(['Miaou ?','Mrraou !','Miaaaou']),1.1,.6);avec(i,()=>hstart({s:'ouvrirS',b:'ouvrirB',k:'ouvrirK'}[k]));return true},attendFen(k,16)]});
Object.assign(B,{
 airK:['prend l’air à la fenêtre de la cuisine',()=>(('khd'.includes(rm())?.3:.06)+N.curio*.45+envie())*v_deh(),260,()=>[...toPerch('rebordK'),face2(rnd(-.4,.4)),...sniff(1.7),pose('alert2',rnd(1.4,2.8),4),pose('sit',rnd(8,15),3),...(Math.random()<.45?[...toPerch('rampeK'),lazy(()=>[axe(cote_())]),pose('stand',.6,5),pose('sit',rnd(5,9),3)]:[pose('loaf',rnd(6,12),2.2)]),sat('curio',.4)]],
 tourC:['fait le tour par la corniche',()=>(.05+N.curio*.42+N.jeu*.25*v_()+envie())*v_deh(),520,()=>{const a='khd'.includes(rm())?'k':'s',b=a=='k'?'s':'k',x=a=='k'?-.4:-12.9;
  return[...toPerch(a=='k'?'rebordK':'rebord'),...sniff(1.2),lazy(()=>toPerch('corn')),lazy(()=>[go((S.x+x)/2,11.5,.95),pose('peek',rnd(.8,1.5),4),go(x,11.5,.95),face2(Math.PI),pose('alert2',1.2,4)]),demandeDeh(b),lazy(()=>toFloor()),lazy(()=>[...sniff(1),pose('sit',rnd(2,4),3)]),sat('curio',.5),sat('jeu',.15)]}]});
/* ---------- Ce que l'air apporte : une feuille à attraper, une feuille où s'asseoir, un mouton de poussière ---------- */
const guetF=(f,T)=>{let t=0;return dt=>{t+=dt;const c=f.c;S.want=0;S.pose=t<.4?'alert2':'crouch';S.k=6;S.att={x:c.x,y:c.y,z:c.z,t:.3};const e=ad(Math.atan2(c.x-S.x,c.z-S.z)-S.yaw);S.tr=clamp(e*3,-2.4,2.4);return t>T||t>.5&&c.y<S.y+.35&&f.v<2.2}};
const surF=f=>[lazy(()=>f.c.y<.2&&free[cellRaw(f.c.x,f.c.z)]?[go(f.c.x,f.c.z,.85),()=>{S.att={x:f.c.x,y:0,z:f.c.z,t:1.2};return true},pose('hume',rnd(.8,1.4),4),lazy(()=>[face2(S.yaw+rnd(1.2,2.6)*(Math.random()<.5?-1:1),'crawl')]),pose('sit',rnd(2,4),3.4),camLook,pose(pick(['loaf','loaf','tuck','curl']),rnd(16,36),2.2),pose('sit',1.6,3)]:[pose('sit',2.2,4)])];
Object.assign(B,{
 attrape:['chasse une feuille qui s’envole',()=>AIR.volantes().some(f=>rm(f.c.x,f.c.z)==rm())?.35+N.jeu*.9*v_():0,40,()=>{const f=mem.vole&&!mem.vole.perdue?mem.vole:AIR.volantes().find(f=>rm(f.c.x,f.c.z)==rm())||AIR.posees()[0];mem.vole=null;if(!f)return[pose('alert2',1.2,5)];const d=f.d;
  return[...toFloor(),guetF(f,3.2),lazy(()=>okToy(d)&&f.c.y<.5?[by_(d,1.75,1.8),pose('stalk',rnd(.3,.7),7),lazy(()=>okToy(d)&&far_(d)<2.6?[pounce(d),pin_(d,rnd(.8,1.6)),attire(d,rnd(.3,.6),1.2),flurry(d,2+Math.random()*2|0,'playbow',.7),by_(d,.95,1.2),pin_(d,rnd(1,1.8))]:[pose('alert2',1,5)]),...(Math.random()<.45?surF(f):[pose('sit',2.2,4)])]:[pose('alert2',1.4,5)]),sat('jeu',.3),sat('curio',.15)]}],
 feuille:['s’installe pile sur la feuille de papier',()=>AIR.posees().some(f=>rm(f.c.x,f.c.z)==rm()&&free[cellRaw(f.c.x,f.c.z)])?.2+N.fatigue*.4+N.curio*.15:0,210,()=>{const f=AIR.posees().find(f=>rm(f.c.x,f.c.z)==rm()&&free[cellRaw(f.c.x,f.c.z)]);return f?[...toFloor(),...surF(f),sat('fatigue',.15),sat('curio',.2)]:[pose('sit',2,4)]}],
 mouton:['chasse un mouton de poussière',()=>{const o=AIR.moutons.find(o=>rm(o.x,o.z)==rm()&&free[cellRaw(o.x,o.z)]);return o?(o.dort?.05:.3)+N.jeu*.55*v_():0},170,()=>{const o=AIR.moutons.filter(o=>rm(o.x,o.z)==rm()&&free[cellRaw(o.x,o.z)]).sort((a,b)=>a.dort-b.dort||Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z))[0];if(!o)return[pose('alert2',1,5)];const d=o.d;
  return[...toFloor(),by_(d,1.6,1.3),pose('crouch',rnd(.6,1.2),7),by_(d,.98,1.5),swat(d,rnd(1.6,2.6)),by_(d,1.05,1.7),flurry(d,2+Math.random()*2|0,'playbow',.8),...(Math.random()<.5?[by_(d,1.6,1.4),lazy(()=>okToy(d)&&far_(d)<2.6?[pounce(d)]:[])]:[]),pose('eat',.7,6),()=>{S.sv=-1.6;S.mouth=.18;say('Tchi !',.9);snd((c,t)=>noise(c,t,.09,3100,1,.2));return true},pose('alert2',.6,9),pose('sit',1.8,4),sat('jeu',.35),sat('curio',.1)]}]});
/* ---------- Ce qui traîne par terre est à elle : elle fait son nid dans le linge ; elle broute son herbe ---------- */
Object.assign(B,{
 linge:['fait son nid dans le linge qui traîne',()=>VIE.linges(rm()).length?.24+N.fatigue*.75+N.calin*.3:VIE.aRanger().length?.04+N.fatigue*.2:0,230,()=>{const d=VIE.linges(rm())[0]||pick(VIE.aRanger());if(!d)return[pose('sit',2,4)];
  return[...toFloor(),lazy(()=>{const a=Math.atan2(S.x-d.x,S.z-d.z);return[go(d.x+Math.sin(a)*1.45,d.z+Math.cos(a)*1.45,1.05),lazy(()=>[face2(dirTo([S.x,S.z],[d.x,d.z]))])]}),...sniff(1.4),lazy(()=>d.p?[go(d.x,d.z,.65),()=>{sPurr();say('ronron',1.6);return true},pose('knead',rnd(4,7),4),lazy(()=>[turn_(S.yaw+2.1),turn_(S.yaw+4.2)]),pose('loaf',rnd(3,6),2.3),pose(pick(['curl','curl','side']),rnd(30,65),1.5),pose('loaf',1.6,2),pose('yawn',1.3,3)]:[pose('sit',2,4)]),sat('fatigue',.45),sat('calin',.25)]}],
 herbe:['broute son herbe à chat',()=>rm()=='k'?.2+N.curio*.3:.07+N.curio*.12,420,()=>{const c=VIE.HC,croc=()=>{VIE.broute(1.5);S.mouth=.3;snd((q,t)=>{for(let i=0;i<3;i++)noise(q,t+i*.21,.05,2600+Math.random()*900,2.4,.05)});return true};
  return[...toFloor(),go(c.x+rnd(-.2,.2),c.z-1.22,1.05),lazy(()=>[face2(dirTo([S.x,S.z],[c.x,c.z]))]),...sniff(1.2),...[0,1,2].slice(0,2+Math.random()*2|0).flatMap(()=>[croc,pose('hume',rnd(1.3,1.9),4),pose('peek',rnd(.4,.8),4)]),pose('stand',.4,5),...(Math.random()<.3?[()=>{S.sv=-1.4;S.mouth=.16;say('Tchi !',.9);return true},pose('alert2',.6,9)]:[]),pose('sit',1.6,4),pose('groom',rnd(2,4),4),sat('curio',.3)]}]});
/* ---------- La vie dehors : circulation, éclaboussures de phares, voisins qui allument ---------- */
const AUTO=[],lueT=tex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.35,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
{const R_=OUT.r,Qr=DEH.Q,mt=R_.def.mat(R_.def.VS,R_.def.FSM,{side:2},{DYN:''}),fl=(w,h,col,op)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:lueT,color:new THREE.Color(col).multiplyScalar(op),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=2;return m};
 for(const[t,c,l]of[['berline','#1b2027',0],['citadine','#b9c0c4',0],['suv','#3a3f46',0],['berline','#7d1f22',1],['fourgon','#e6e4de',1],['citadine','#24476e',1],['suv','#d9d6cc',1]]){const o=DEH.Tas();DEH.voiture(o,DEH.M4(),t,c,{phares:1});const g=new THREE.Group(),m=new THREE.Mesh(DEH.geoTas(o),mt);g.add(m);const L=t=='fourgon'?8.8:t=='citadine'?6.9:8.6,ph=[fl(17,8,'#ffe6b8',.55),fl(7,7,'#ff2a14',.5)];ph[0].position.set(-L-6.2,.07,0);ph[1].position.set(L+2.2,.07,0);for(const s of[-1,1])for(const[x,c2,r,k]of[[-L-.05,'#fff0cf',2.6,2.2],[L+.05,'#ff3018',1.7,1.6]]){const h=new THREE.Sprite(new THREE.SpriteMaterial({map:lueT,color:new THREE.Color(c2).multiplyScalar(k),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));h.position.set(x,x<0?2.3:2.75,s*2.35);h.scale.setScalar(r);g.add(h);ph.push(h)}g.add(...ph);R_.add(g);AUTO.push({g,ph,l,x:1e4,w:rnd(0,12)+AUTO.length*3,on:0,v:0,L:L});g.visible=false}
 {const o=DEH.Tas();DEH.autobus(o);const g=new THREE.Group();g.add(new THREE.Mesh(DEH.geoTas(o),mt));const ph=[fl(18,9,'#ffe6b8',.6),fl(8,8,'#ff2a14',.5)];ph[0].position.set(-31,.07,0);ph[1].position.set(27,.07,0);
  // l'intérieur éclairé, avec ses passagers, et la girouette
  const it=tex(1024,128,c=>{c.fillStyle='#000';c.fillRect(0,0,1024,128);const q=c.createLinearGradient(0,0,0,128);q.addColorStop(0,'#fff4d8');q.addColorStop(1,'#7d6f55');c.fillStyle=q;c.fillRect(0,0,1024,128);for(let i=0;i<20;i++){const x=30+i*51+Math.sin(i*7)*7;c.fillStyle='#2c4b57';c.fillRect(x,86,30,42);if(Math.sin(i*12.9)>-.1){c.fillStyle=['#3a2d28','#22262d','#5b4636','#6d2f2b'][i%4];c.beginPath();c.arc(x+15,64,12,0,7);c.fill();c.fillRect(x-1,76,32,52)}}c.fillStyle='#d9b23c';for(let i=0;i<9;i++)c.fillRect(70+i*110,0,4,128)});
  for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(45,5.1),new THREE.MeshBasicMaterial({map:it,color:new THREE.Color(.62,.56,.46)}));m.position.set(.2,7.58,s*5.11);if(s<0)m.rotation.y=Math.PI;g.add(m);ph.push(m)}
  const gt=tex(512,96,c=>{c.fillStyle='#0b0b0a';c.fillRect(0,0,512,96);c.fillStyle='#ffae20';c.font='700 60px "Courier New",monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('61  GAMELLE',256,50,490)}),gm=new THREE.MeshBasicMaterial({map:gt});for(const[w,h,x,y,z,ry]of[[6.4,1.1,-23.62,11.15,0,-Math.PI/2],[8,1,-14,11.15,-4.83,Math.PI],[8,1,-14,11.15,4.83,0]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),gm);m.position.set(x,y,z);m.rotation.y=ry;g.add(m)}
  g.add(...ph.slice(0,2));R_.add(g);g.visible=false;AUTO.push({g,ph,l:0,x:1e4,w:rnd(15,40),on:0,v:0,L:24,bus:1})}}
const VOIE=[[27.4,1,27],[40.6,-1,31]],sAuto=g=>snd((c,t)=>{const n=c.sampleRate*2.6|0,b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++){const u=i/n;x[i]=(Math.random()*2-1)*Math.exp(-(((u-.42)*(u<.42?6.2:4.2))**2))}const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(1500,t);f.frequency.linearRampToValueAtTime(700,t+2.4);f.Q.value=.5;v.gain.value=g;s.connect(f).connect(v).connect(out);s.start(t)});
const suitAuto=T=>{let t=0;return dt=>{t+=dt;S.want=0;S.pose='sit';S.k=3;let b=null,bs=70;for(const a of AUTO)if(a.on){const d=Math.abs(a.x+3.6);if(d<bs){bs=d;b=a}}if(b)S.att={x:b.x,y:DEH.Q.GR+3,z:b.g.position.z,t:.3};return t>T}};
/* TRAFIC : 0 = circulation en pause (demande du 29/12/2026, en attendant la refonte de l'extérieur côté rue), 1 = voitures et bus roulent. Rien d'autre n'est retiré : les voitures garées, les lumières des voisins et le code de la circulation restent. */
let TRAFIC=0;if(!TRAFIC)B.voitures[0]='regarde la rue';
let vilT=8;const rueTick=dt=>{const Qr=DEH.Q,nu=mood=='eve'||mood=='night';for(const a of TRAFIC?AUTO:[]){const[s,sens,v0]=VOIE[a.l];if(!a.on){if((a.w-=dt)<0){if(AUTO.some(b=>b!=a&&b.on&&b.l==a.l&&Math.abs(b.x+sens*216)<30+a.L+b.L)){a.w=1.5;continue}a.on=1;a.x=-sens*216;a.v=v0*(a.bus?.72:1)*rnd(.94,1.06);a.s=0;a.g.visible=true;a.g.position.set(a.x,Qr.GR,Qr.FR-s);a.g.rotation.y=sens>0?Math.PI:0}continue}
  // chacune garde ses distances avec celle de devant
  let v=v0*(a.bus?.72:1);for(const b of AUTO)if(b!=a&&b.on&&b.l==a.l){const d=(b.x-a.x)*sens-a.L-b.L;if(d>0&&d<17)v=Math.min(v,Math.max(0,b.v*(d-3)/12))}a.v+=clamp(v-a.v,-26*dt,9*dt);a.x+=a.v*sens*dt;a.g.position.x=a.x;for(const p of a.ph)p.visible=nu;
  if(!a.s&&(a.x+3.6)*sens>-30){a.s=1;const g=room=='r'?.16:FEN.b.o>.4?(room=='b'?.1:.03):room=='b'?.022:0;if(g)sAuto(g*rnd(.8,1.15)*(a.bus?1.5:1))}
  if(a.x*sens>222){a.on=0;a.g.visible=false;a.w=a.bus?rnd(50,mood=='night'?400:130):rnd(2,nu&&mood=='night'?70:16)}}
 if((vilT-=dt)<0){vilT=rnd(7,26);const G=pick([OUT.c,OUT.c,OUT.r]),L=G.c.v.L.filter(w=>w.type<1||w.type>3),w=pick(L);if(w){const h=DEH.AMB[G==OUT.c?'cour':'rue'][mood],al=G.al[w.id]>0;if(al?Math.random()<.5:Math.random()<h.on*.6){G.al[w.id]=al?0:(w.lum||rnd(.45,.9))*2;G.allume(w.id,G.al[w.id])}}}};
const ville=m=>{for(const[G,n]of[[OUT.c,'cour'],[OUT.r,'rue']]){const h=DEH.AMB[n][m];G.humeur(h);G.al={};for(const w of G.c.v.L){const bo=w.type>=1&&w.type<4,k=bo?(h.shop??1):(Math.sin(w.id*127.1)*43758.5453%1+1)%1<h.on||h.on>=1?1:0;G.al[w.id]=w.lum*k*2;G.allume(w.id,G.al[w.id])}}};
// on ne dessine le dehors que s'il est dans l'image, par la fenêtre ou par l'enfilade des portes
const fru_=new THREE.Frustum(),fm_=new THREE.Matrix4(),fb_=new THREE.Box3();
const vuFen=k=>{const F=FEN[k];fb_.min.set(F.box[0],F.box[2],F.box[4]);fb_.max.set(F.box[1],F.box[3],F.box[5]);return fru_.intersectsBox(fb_)},parPorte=(w,zw)=>{const c=cam.position,k=(zw-c.z)/(-7.2-c.z);if(!(k>1))return false;const a=c.x+(DX0-c.x)*k,b=c.x+(DX1-c.x)*k;return Math.max(a,b)>w[0]&&Math.min(a,b)<w[1]};
const dehVis=()=>{cam.updateMatrixWorld();fru_.setFromProjectionMatrix(fm_.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const r=room||'s',s=vuFen('s'),b=vuFen('b'),k=vuFen('k');OUT.c.visible=r=='c'||r=='s'&&s||'kh'.includes(r)&&(k||r=='k'&&s)||r=='b'&&s&&parPorte(LW,ZW);OUT.r.visible=r=='r'||r=='b'&&b||r=='s'&&b&&parPorte(BW,ZB)};
/* Ce qui est derrière un mur ne se dessine pas : un personnage d'une autre pièce n'apparaît que si l'enfilade des portes le montre. */
const PORTES={sb:[[DX0-.1,-7.2],[DX1+.1,-7.2]],sk:[[XL-.2,4.2],[XL-.2,7.85]],kh:[[(HX1+KX)/2,KO[0]-.1],[(HX1+KX)/2,KO[1]+.1]]},CHEM={sb:['sb'],sk:['sk'],sh:['sk','kh'],sd:['sk','kh'],bk:['sb','sk'],bh:['sb','sk','kh'],bd:['sb','sk','kh'],kh:['kh'],kd:['kh']};
const enVue=(x,z,r=1.5)=>{const c=cam.position,a=roomOf(c.x,c.z),b=roomOf(x,z);if(a==b)return true;const L=CHEM[a+b]||CHEM[b+a];if(!L)return true;const t=Math.atan2(x-c.x,z-c.z),d=Math.hypot(x-c.x,z-c.z),w=d>r?Math.asin(r/d):4;let lo=-w,hi=w;for(const k of L){const[p,q]=PORTES[k],u=ad(Math.atan2(p[0]-c.x,p[1]-c.z)-t),v=ad(Math.atan2(q[0]-c.x,q[1]-c.z)-t);if(Math.abs(u-v)>Math.PI*.9)continue;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))}return lo<hi};
/* ---------- Pigeons : le jour, ils se posent sur la corniche et sur les bandeaux d'en face ; Boba les guette ---------- */
const PIG=[],PLACES=[[-12.6,1.1,11.95],[-7.6,1.1,11.9],[2.4,1.1,11.95],[8.4,1.52,11.95],[-9.5,0,0],[-3.2,0,0],[1.2,0,0],[-5.6,0,1],[2.6,0,1]].map(([x,y,z],i)=>i<4?[x,y,z,0]:[x,DEH.K.N[z?2:1]+0,DEH.K.ZF-.28,1]);
{const m=OUT.c.def.mat(OUT.c.def.VS,OUT.c.def.FSM,{side:2},{DYN:''});for(const c of['#6d747e','#5b626c','#858b92','#5a5552']){const[o,a,b]=DEH.pigeon(c),g=new THREE.Group(),A=[1,-1].map(s=>{const w=new THREE.Mesh(DEH.geoTas(a),m);w.position.set(.06,.62,s*.17);w.scale.z=s;g.add(w);return w});const pl=new THREE.Mesh(DEH.geoTas(b),m);g.add(pl,new THREE.Mesh(DEH.geoTas(o),m));g.scale.setScalar(1.1);g.visible=false;OUT.c.add(g);PIG.push({g,A,pl,p:-1,e:0,t:rnd(1,12),w:0,ry:0,k:rnd(0,9),b:0})}}
const envol=(q,n)=>{const g=q.g;q.a=g.position.clone();q.p=n;const P=n<0?[rnd(-14,10),52,rnd(20,42)]:PLACES[n];q.c=V(P[0]+(n<0?0:rnd(-.5,.5)),P[1],P[2]);q.e=2;q.u=0;q.d=Math.max(1.1,q.a.distanceTo(q.c)/13);if(room=='c'||FEN.s.o>.3)snd((c,t)=>{for(let i=0;i<7;i++){const b=c.createBufferSource(),B=c.createBuffer(1,c.sampleRate*.05|0,c.sampleRate),x=B.getChannelData(0);for(let j=0;j<x.length;j++)x[j]=(Math.random()*2-1)*(1-j/x.length)**2;const f=c.createBiquadFilter(),v=c.createGain();b.buffer=B;f.type='bandpass';f.frequency.value=900;v.gain.value=.05*(1-i/9);b.connect(f).connect(v).connect(out);b.start(t+i*.085)}})};
const libreP=()=>{const l=PLACES.map((_,i)=>i).filter(i=>!PIG.some(q=>q.p==i)&&!(PLACES[i][3]==0&&coteCour()&&Math.hypot(PLACES[i][0]-S.x,PLACES[i][2]-S.z)<7));return l.length?pick(l):-1};
let pigR=3;const pigTick=dt=>{const jour=mood=='day'||mood=='gold',bord=coteCour();for(const q of PIG){const g=q.g;q.t-=dt;
  if(q.e==0){if(jour&&q.t<0){const n=libreP();if(n<0){q.t=5;continue}g.position.set(rnd(-14,10),52,rnd(20,42));g.visible=true;envol(q,n)}continue}
  if(q.proie>0)q.proie-=dt;
  if(q.e==1&&q.proie>0&&jour){// chassé sans le savoir : il picore dos tourné, puis relève la tête d'un coup
   if((q.gt=(q.gt||0)-dt)<0){q.guet=q.guet?0:1;q.gt=q.guet?rnd(.7,1.5):rnd(1.3,2.6);q.r2=q.guet?(Math.random()<.5?-1:1)*Math.PI/2:(g.position.x>S.x?0:Math.PI)+rnd(-.3,.3)}
   q.ry+=ad(q.r2-q.ry)*Math.min(1,dt*(q.guet?9:4));q.k+=dt*3;g.rotation.set(0,q.ry,q.guet?.1:-.42*Math.max(0,Math.sin(q.k*2.2)),'YXZ');q.pl.visible=true;q.A[0].visible=q.A[1].visible=false;continue}
  if(q.e==1){// posé : il picore, regarde, fait trois pas
   if(!jour||bord&&Math.hypot(g.position.x-S.x,g.position.z-S.z)<3.1){envol(q,jour&&Math.random()<.6?libreP():-1);continue}
   if(q.t<0){q.t=rnd(9,34);if(Math.random()<.45){envol(q,Math.random()<.25?-1:libreP());continue}}
   if((q.w-=dt)<0){q.w=rnd(.7,3);q.b=Math.random()<.4?1:0;q.r2=(Math.random()<.5?0:Math.PI)+rnd(-.5,.5);q.pas=Math.random()<.4?rnd(.2,.7):0}
   q.ry+=ad(q.r2-q.ry)*Math.min(1,dt*5);if(q.pas>0){const s=Math.min(q.pas,dt*.9);q.pas-=s;const x=clamp(g.position.x+Math.cos(q.ry)*s,q.c.x-1,q.c.x+1);g.position.x=x}
   q.k+=dt*(q.pas>0?11:3);g.rotation.set(0,q.ry,q.b?-.42*Math.max(0,Math.sin(q.k*2.2)):Math.sin(q.k)*.045,'YXZ');q.pl.visible=true;q.A[0].visible=q.A[1].visible=false;continue}
  // en vol : montée, battements, freinage à l'arrivée
  q.pl.visible=false;q.A[0].visible=q.A[1].visible=true;
  q.u+=dt/q.d;const u=Math.min(1,q.u),e=u*u*(3-2*u),P=q.c;g.position.lerpVectors(q.a,P,e);g.position.y+=Math.sin(u*Math.PI)*Math.min(4,q.d*1.1);q.ry=Math.atan2(-(P.z-q.a.z),P.x-q.a.x);const fin=smoothstep(u,.75,1);q.k+=dt*(30-8*Math.sin(u*Math.PI));g.rotation.set(0,q.ry,.25*(1-u)+.55*fin,'YXZ');const f=Math.sin(q.k)*.95+.15;for(const[i,s]of[[0,1],[1,-1]]){q.A[i].rotation.set(-s*f,0,0);q.A[i].scale.set(1.1,1,s*1.15)}
  if(q.u>=1){if(q.p<0){q.e=0;g.visible=false;q.t=rnd(8,40)}else{q.e=1;q.t=rnd(8,30);q.w=0;q.r2=q.ry=Math.random()<.5?0:Math.PI}}}
 // elle les suit des yeux, de la fenêtre ou de la corniche
 if((pigR-=dt)<0){pigR=rnd(2.5,6);if((bord||S.on&&Math.abs(S.x-FEN.s.x||0)<4&&S.z>7||doing=='air')&&!ctl()){let b=null,d=60;for(const q of PIG)if(q.e){const k=q.g.position.distanceTo(cat.position)-(q.e==2?12:0);if(k<d){d=k;b=q}}if(b){const p=b.g.position;S.att={x:p.x,y:p.y+.5,z:p.z,t:rnd(1.5,3)};if(Math.random()<.22)say('ek-ek-ek !',1.1)}}}};
/* ---------- Chasse au pigeon : elle s'aplatit, avance quand il picore, se fige quand il lève la tête, bondit ; il s'envole toujours à temps ---------- */
const surCorn=q=>q.e==1&&q.p>=0&&!PLACES[q.p][3],PORTEE=2.3;
// la proie : un pigeon déjà posé à bonne distance, sinon il en vient un
const proie=()=>{const L=PIG.filter(q=>surCorn(q)&&Math.abs(q.g.position.x-S.x)>2.9&&Math.abs(q.g.position.x-S.x)<10).sort((a,b)=>Math.abs(a.g.position.x-S.x)-Math.abs(b.g.position.x-S.x));let q=L[0];
 if(!q){const n=[0,1,2,3].filter(i=>{const d=Math.abs(PLACES[i][0]-S.x);return d>3.6&&d<13&&!PIG.some(o=>o.p==i)}),l=PIG.filter(o=>o.e==0||o.e==1&&!surCorn(o));if(!n.length||!l.length)return null;q=pick(l);if(q.e==0){q.g.position.set(rnd(-14,10),40,rnd(20,36));q.g.visible=true}envol(q,pick(n))}
 q.proie=2;q.guet=0;q.gt=rnd(1.5,2.5);return q};
const vise=q=>{const p=q.g.position;q.proie=2;S.att={x:p.x,y:p.y+.4,z:p.z,t:.3};return p},perduP=q=>!(q.e==1&&q.proie>0);
// personne à portée : elle attend, assise, qu'il en revienne un
const guetP=m=>{let t=0,n=0;return dt=>{t+=dt;S.want=0;S.tr=0;S.pose=t<1?'alert2':'sit';S.k=4;if((n-=dt)<0){n=.6;m.q=proie()}return!!m.q||t>16}};
// elle le voit arriver
const voitP=q=>{let t=0;return dt=>{t+=dt;const p=vise(q);S.want=0;S.pose='alert2';S.k=5;S.tr=clamp(ad((p.x>S.x?1:-1)*Math.PI/2-S.yaw)*3,-2.2,2.2);return t>9||t>1.1&&q.e==1||q.e==0}};
const approcheP=q=>{let t=0,pr=0;return dt=>{t+=dt;if(perduP(q)||t>40){S.want=0;return true}const p=vise(q),d=Math.abs(p.x-S.x),e=ad(Math.atan2(p.x-S.x,(11.5-S.z)*1.5)-S.yaw);S.pose='stalk';S.k=6;S.hd=0;
 // un temps de réaction, puis plus un poil ne bouge
 pr=q.guet?pr+dt:0;if(pr>.12){S.want=0;S.tr=0;return false}
 S.tr=clamp(e*4,-2.2,2.2);S.want=Math.abs(e)>.7?.1:d>PORTEE+1.4?.85:.5;return d<PORTEE}};
// l'arrière-train se dandine, les yeux ne quittent pas la proie
const dandineP=(q,T)=>{let t=0;return dt=>{t+=dt;S.want=0;S.pose='crouch';S.k=8;if(perduP(q))return true;const p=vise(q);S.tr=clamp(ad((p.x>S.x?1:-1)*Math.PI/2-S.yaw)*4,-2,2);if(t>T-.5)q.guet=0,q.gt=2;return t>T}};
const bondP=q=>lazy(()=>{if(perduP(q))return[];const p=q.g.position,s=p.x>S.x?1:-1,x=clamp(p.x-s*.75,-13.9,9.1),j=jump(x,perch.corn.h(x),11.5,'corn',.3,.5);let f=0;
 return[dt=>{if(!f)q.proie=2;if(S.air&&!f){f=1;q.proie=0;puff(5,V(p.x,p.y+.6,p.z),'#aab0b8',.017,.55,3,1.1);envol(q,Math.random()<.5?-1:pick([4,5,6,7,8].filter(i=>!PIG.some(o=>o.p==i)))??-1);mem.pig=(mem.pig||0)+1}return j(dt)},()=>{sScratch();return true}]});
const depitP=q=>{let t=0,k=0;return dt=>{t+=dt;S.want=0;S.pose='alert2';S.k=6;if(q.e==2){const p=q.g.position;S.att={x:p.x,y:p.y,z:p.z,t:.3}}if(t>.7&&!k){k=1;say(pick(['ek-ek-ek !','k-k-k-k…','Mrrf.']),1.3)}return t>2.4}};
B.pigeon=['chasse un pigeon sur la corniche',()=>mood=='day'||mood=='gold'?(.06+N.jeu*.6*v_()+N.curio*.2+envie()*.7)*(PIG.some(surCorn)?1.25:.8):0,460,()=>{const m={};return[...toPerch('corn',pick([[-4.6,11.5],[4.2,11.5]])),pose('alert2',.7,5),guetP(m),lazy(()=>{const q=m.q;if(!q)return[pose('sit',rnd(4,7),3),...promCorn()];
 return[voitP(q),()=>{const m=(S.x+q.g.position.x)/2;return vue(clamp(m,-10,6),2.5,17.4,clamp(30+3.2*Math.abs(q.g.position.x-S.x),38,56),.2)()},approcheP(q),dandineP(q,rnd(.9,1.5)),bondP(q),depitP(q),()=>{S.vue=null;return true},
  // comme si de rien n'était
  pose('hume',1.3,4),()=>reagit(['Presque !','Il t’a vue venir, Boba','Laisse les pigeons tranquilles','Raté. Encore.'],2.4,.45,14),pose('sit',1.6,4),pose('groom',rnd(3,5),4),pose('sit',2,3)]}),sat('jeu',.45),sat('curio',.2)]}];
const dehTick=(dt,t)=>{fenTick(dt);rueTick(dt);pigTick(dt);OUT.c.u.t.value=OUT.r.u.t.value=t;OUT.c.u.tE.value=OUT.r.u.tE.value=t};
// première visite depuis l'ouverture de la cour : on la trouve dehors
const arrivee=()=>{const F=FEN.s;F.o=F.t=1;F.p=-1;fenTick(0);Object.assign(S,{on:'rebord',x:-.1,z:9.93,y:1.13,yaw:.3,pose:'sit',air:0,hy:null,vl:0});for(const k in cur)cur[k]=poses.sit[k]??cur[k];doing='air';mem.last.air=0;plan=[vue(3.4,3.3,16.4,30,.4),pose('sit',5.5,3),pose('alert2',1.2,4),...toPerch('rampe'),()=>{S.vue=null;return true},...promRampe(),...toPerch('corn'),...promCorn(),sat('curio',.4)]};
const hint=document.createElement('div');hint.id='hint';hint.textContent='ZQSD bouger · Maj courir · Espace sauter · C ramper · E patte · F gueule · V miauler · N zapper · G face à la télé · O face à l’ordi · J jouer au pompon · H appeler ses humains · P ouvrir la porte d’entrée · Toucher une fenêtre pour l’ouvrir · Échap la laisser vivre';document.body.append(hint);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const a=K_[e.key.toLowerCase()];if(!a)return;if(a!='fin'||ctl())e.preventDefault();if(a=='fin'){if(ctl())C.q=a;return}if(e.repeat)return;if(['av','ar','ga','dr','saut'].includes(a))libSort();C.h.set(e.code||e.key,a);if(a=='run')return;takeOver();if(['saut','patte','gueule','voix'].includes(a)&&plan[0]===ctrlF)C.q=a});
addEventListener('keyup',e=>{C.h.delete(e.code||e.key)});addEventListener('blur',()=>C.h.clear());document.addEventListener('visibilitychange',()=>C.h.clear());
/* caméra de poursuite : derrière lui, se rapproche quand un mur ou un meuble gêne */
const CHS={k:'moyen',mode:'chase',ap:.9,f:46,d:3.6,az:0,el:.36,dur:1e9,p:V()};let fadeReq=0;
const clearCam=(p,b)=>{{const o=roomOf(p.x,p.z);if(OUT[o]){const q=RB[o];return p.x>q[0]&&p.x<q[1]&&p.y>q[5]&&p.y<q[4]&&(o=='c'?p.z>11.3&&p.z<q[3]:p.z<-26&&p.z>q[2])&&!inBox(p,.16)&&!hidden(p,b,.05)}}if(roomOf(p.x,p.z)=='p')return PAL.libre(p,.3)&&!inBox(p,.16)&&!hidden(p,b,.05);if(p.y<.25||p.x<HX0+.35||p.x>WALLX-.35||p.z<ZB+.35||p.z>ZW-.35)return false;const r=roomOf(p.x,p.z),q=RB[r];if(q&&p.y>q[4]-.7)return false;return!inBox(p,.16)&&!hidden(p,b,.05)&&(S.on=='bras'||!collee(p,.22)&&!voile(p,b,.6,.85))};
function chase(dt,t,b,hd){
 const r=roomCam()||room||'s';if(r!=room){room=r;setLights();fadeReq=1}CHS.r=r;
 const back=S.yaw+Math.PI,foc=b.clone().add(V(Math.sin(S.yaw)*.12,.34,Math.cos(S.yaw)*.12));
 if(sh!==CHS){sh=CHS;shT=0;userA=userE=0;userZ=1;C.az=null;fadeReq=1}
 const ny=C.az==null;if(ny)C.az=back;
 // elle ne se recale derrière lui que s'il avance, et jamais quand il vient vers l'objectif
 const e=ad(back-C.az),face=Math.abs(e)>2.35;if(userT<=0&&S.v>.25&&!S.air)C.az+=e*(1-Math.exp(-dt*(face?.12:.55+S.v*.32)));
 if(S.duck>.45)foc.y-=.26;const W_=clamp(3.35+S.v*.17-(S.duck>.45?.7:0),2.6,4.3),base_=(S.duck>.45?.03:.34)+(S.on?.08:0)+(S.duv?.35:0);let best=null,bs=1e9;
 for(const de of[0,.18,.4,.7,1.0])for(const da of[0,.3,-.3,.65,-.65]){let D_=W_;for(;D_>1.25;D_-=.22)if(clearCam(sph(foc,C.az+userA+da,clamp(base_+userE+de,-.05,1.35),D_),foc))break;if(D_<=1.25)continue;const s=(W_-D_)*1.0+de*.9+Math.abs(da)*.8+Math.abs((C.da||0)-da)*.35+Math.abs((C.de||0)-de)*.35;if(s<bs){bs=s;best=[da,de,D_]}}
 if(!best)best=[C.da||0,1.0,1.4];const[da,de,D_]=best;C.da=da;C.de=de;const k=ny?1:1-Math.exp(-dt*3.2);C.sa=(ny?0:C.sa||0)+(da-(ny?0:C.sa||0))*k;C.el+=((clamp(base_+userE+de,-.05,1.35))-C.el)*k;C.d+=(D_-C.d)*(ny?1:1-Math.exp(-dt*(D_<C.d?9:1.8)));
 C.fc=C.fc&&!ny&&C.fc.distanceTo(foc)<2.5?C.fc.lerp(foc,1-Math.exp(-dt*(S.air?6:10))):foc.clone();
 let P=sph(C.fc,C.az+userA+C.sa,C.el,C.d);for(let i=0;i<14&&!clearCam(P,C.fc);i++)P.lerp(C.fc,.09);const dn=P.distanceTo(C.fc);if(dn<C.d-.05)C.d=dn;if(ny||cp_.distanceTo(P)>3.2)cp_.copy(P);else{const q=cp_.clone().lerp(P,1-Math.exp(-dt*16));cp_.copy(clearCam(q,C.fc)?q:P)}
 ct.copy(C.fc).addScaledVector(V(Math.sin(S.yaw),0,Math.cos(S.yaw)),S.v*.1);if(!ny&&C.ct&&C.ct.distanceTo(ct)<2.5)ct.copy(C.ct.lerp(ct,1-Math.exp(-dt*9)));else C.ct=ct.clone();
 const f=(cam.aspect<1?60:46)+S.v*1.3;cf=ny?f:cf+(f-cf)*(1-Math.exp(-dt*3));bad=0}
setInterval(saveBrain,20000);
addEventListener('resize',size);
// cinq niveaux de qualité : descend vite si ça peine, retente plus haut quand tout va bien
const LV=[[.58,0,10],[.68,1,14],[.78,1,18],[.88,2,24],[1.05,2,28],[1.2,3,34,1.5],[1.5,4,44],[1.8,4,52],[2.2,4,60]],MAXI=5;let lv=matchMedia('(pointer:coarse)').matches?2:3,avg=1/60,tQ_=0,hold=14,bump=0;
// carte graphique : son nom, et le temps réel qu'elle passe sur une image quand le navigateur le donne
const GPU=(()=>{const gl=ren.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');let n='';try{n=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch{}const m=n.match(/(GeForce |Radeon |Intel\(R\) |Apple M|Quadro |Arc)[^(,/]*/),nom=(m?m[0]:n.replace(/^ANGLE \(|\)$/g,'')).replace(/\(R\)|\(TM\)|GeForce | GPU| Direct3D.*$| vs_.*$/g,'').trim().slice(0,34);
 return{nom,forte:!matchMedia('(pointer:coarse)').matches&&/RTX\s?[2-9]0[5-9]0|RTX A?\d000|GTX 1080|RX\s?[6-9][6-9]\d\d|Apple M\d+ (Pro|Max|Ultra)|Apple M([3-9]|1\d)/.test(n)}})();
const TPS=(()=>{const gl=ren.getContext(),x=gl.getExtension('EXT_disjoint_timer_query_webgl2'),f=[];let q=null;return{ms:0,deb(){if(!x||q||f.length>5)return;q=gl.createQuery();gl.beginQuery(x.TIME_ELAPSED_EXT,q)},fin(){if(q){gl.endQuery(x.TIME_ELAPSED_EXT);f.push(q);q=null}if(!f.length||!gl.getQueryParameter(f[0],gl.QUERY_RESULT_AVAILABLE))return;const a=f.shift(),d=gl.getParameter(x.GPU_DISJOINT_EXT)?0:gl.getQueryParameter(a,gl.QUERY_RESULT)/1e6;gl.deleteQuery(a);if(d>.05&&d<400)this.ms=this.ms?lerp(this.ms,d,.06):d}}})();
// coût d'un niveau par rapport à un autre : surtout le nombre de points calculés, un peu les poils
const prix=n=>LV[n][0]**2*(.6+.4*LV[n][2]/34),peutMonter=n=>n<LV.length&&(n<=MAXI?GPU.forte||LV[n][0]<=devicePixelRatio+.2:GPU.forte&&(!TPS.ms||TPS.ms*prix(n)/prix(lv)<12.5));
if(GPU.forte){lv=MAXI;hold=5}
// compteur d'images par seconde : touche I, ou #ips à la fin de l'adresse
let ipsOn=0,ipsN=0,ipsT=0,ipsP=0,ipsV=0;const ipsD=document.createElement('div');ipsD.id='ips';ipsD.hidden=true;document.body.append(ipsD);try{ipsOn=+(localStorage.getItem('boba-ips')||0)}catch{}if(/ips/.test(location.hash))ipsOn=1;ipsD.hidden=!ipsOn;
function ips(raw){ipsN++;ipsT+=raw;ipsP=Math.max(ipsP,raw);if(ipsT<.5)return;ipsV=ipsN/ipsT;if(ipsOn)ipsD.textContent=`${Math.round(ipsV)} images/s · ${lv>MAXI?'ultra '+(lv-MAXI)+'/'+(LV.length-1-MAXI):'qualité '+(lv+1)+'/'+(MAXI+1)} · ${rtA.width}×${rtA.height}${TPS.ms?' · calcul '+TPS.ms.toFixed(1).replace('.',',')+' ms':''}${GPU.nom?' · '+GPU.nom:''}`;ipsN=ipsT=ipsP=0}
let BORDS4=0;
function setLv(n){lv=clamp(n,0,LV.length-1);OM.P.x=[6,6,7,8,8,10,12,14,16][lv];OM.P.w=[7,8,9,10,12,16,20,26,32][lv];const[a,b,c,d]=LV[lv],kd=Math.max(1,Math.min(1.25,Math.sqrt(devicePixelRatio)));ratio=a*kd;sortieMin=(d||0)*kd;{const u=lv>MAXI,k=u?4096:3072;if(sun.shadow.mapSize.x!=k){sun.shadow.mapSize.set(k,k);sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.radius=3.2*k/3072;const h=u?3072:2048;LS.shadow.mapSize.set(h,h);LS.shadow.map?.dispose();LS.shadow.map=null;LS.shadow.radius=4.5*h/2048;sun.shadow.needsUpdate=LS.shadow.needsUpdate=true}{const a=mAO.uniforms,b=mR.uniforms;a.NO.value=u?28:12;a.NC.value=u?18:9;b.NR.value=u?64:34;mRB.uniforms.NB.value=u?24:14;b.CR.value=u?1.083:1.17;b.AR.value=u?.01:.02}}{const p=[0,0,8,12,16,24,24,24,24][lv];if(p!=PAS_){PAS_=p;for(const m of RELM){m.defines.PAS=p;m.needsUpdate=true}}}{const q=lv<2||ratio>=1.15&&!BORDS4?2:4;if(rtA.samples!=q){rtA.samples=q;rtA.dispose()}}fxl=b;setQ(c);size()}
function adapt(raw,plus){frames++;ips(raw);if(raw>.25||frames<50||plus)return;avg+=(raw-avg)*.04;tQ_+=raw;if(tQ_<1.6)return;if(avg>(lv>MAXI?.0186:.0225)&&lv>0){if(bump){hold=Math.min(240,hold*2.5);bump=0}setLv(lv-(avg>.04?2:1));avg=1/60;tQ_=0;frames=20}else if(avg<.0182&&tQ_>hold&&peutMonter(lv+1)){bump=1;setLv(lv+1);avg=1/60;tQ_=0;frames=20}else if(tQ_>hold*2)bump=0}
setLv(lv);setMood(moodNow());
// changement d'heure : la lumière calculée est mélangée d'avance, un peu à chaque image, puis tout bascule ; les reflets suivent (refSuite). Onglet caché : tout de suite.
let heureV='';const versHeure=m=>{if(m==mood){heureV='';return}if(m==heureV)return;if(document.hidden||REF.tout){const t=REF.tout;REF.tout=1;heureV='';setMood(m);REF.tout=t;return}heureV=m;VOL?.prepare(doseVol(m,L[m]),'source3',m)},
 heurePas=()=>{if(!heureV)return 0;if(!VOL||VOL.avance(1.5)){const m=heureV;heureV='';setMood(m)}return 1};
setInterval(()=>versHeure(moodNow()),30000);

let last=0,frames=0,PAS_JEU=.0205;
function tick(dt){const n=Math.max(1,Math.ceil(dt/PAS_JEU));for(let i=0;i<n;i++){now+=dt/n;step(dt/n,now)}uni.uTime.value=now;camera(dt,now);VIE.apres()}
function loop(ms){requestAnimationFrame(loop);if(manual||ms-last<12)return;const raw=(ms-last)/1000;last=ms;const rc=Math.min(.05,raw);S.ds=(S.ds||rc)+(rc-(S.ds||rc))*.18;S.de=clamp((S.de||0)+rc-S.ds,-.03,.03);const c_=S.de*.1;S.de-=c_;const dt=clamp(S.ds+c_,.001,.05);frameDt=dt;furLOD();tick(dt);TXV.tick(dt);TPS.deb();render();TPS.fin();
 idle+=dt;if(idle>3)document.body.style.cursor=cv.style.cursor='none';
 adapt(raw,REF.fait);REF.fait=heurePas()||refSuite();
}
// tout ce qui sert plus tard est préparé avant la première image : matières, textures, formes, lumière de chaque pièce
const souffle=()=>new Promise(r=>setTimeout(r,0));
/* ---------- Maillages : un triangle plus petit qu'un pixel coûte autant que quatre pixels ----------
   Formes unies : on retire les triangles qui ne changent rien à un demi-millimètre près. Tissus et coussins : une version légère dès qu'on s'éloigne, la complète de près. */
const alleger=async()=>{const M=window.MeshoptSimplifier;if(!M)return;try{await M.ready}catch{return}const non=new Set([cat,HUM0.G,HUM1.G,occ_,PLD.m,OUT.c,OUT.r,mirror,...cloths.map(c=>c.m)]),L=[],vu=new Map();
 const va=o=>{if(non.has(o))return;const g=o.geometry,m=o.material;if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!Array.isArray(m)&&m.isMeshStandardMaterial&&!m.transparent&&!('POIL'in(m.defines||{}))&&g.index&&g.attributes.normal&&!g.isInstancedBufferGeometry&&!Object.keys(g.morphAttributes).length&&g.drawRange.count==Infinity&&g.index.count>18000)L.push(o);for(const c of o.children)va(c)};scene.children.forEach(va);
 const fait=(g,uni)=>{const p=g.attributes.position,n=p.count,I=Uint32Array.from(g.index.array),N=g.attributes.normal,uv=!uni&&g.attributes.uv,k=uv?5:3,A=new Float32Array(n*k),P=p.array instanceof Float32Array&&!p.isInterleavedBufferAttribute?p.array:Float32Array.from({length:n*3},(_,i)=>p.getComponent(i/3|0,i%3));let e=1;
  if(uv){let a=0,b=0;const X=i=>[P[i*3],P[i*3+1],P[i*3+2]];for(let t=0;t<I.length;t+=Math.max(3,(I.length/3/800|0)*3)){const[u,v,w]=[I[t],I[t+1],I[t+2]],x=X(u),y=X(v),z=X(w),q=[y[0]-x[0],y[1]-x[1],y[2]-x[2]],s=[z[0]-x[0],z[1]-x[1],z[2]-x[2]];a+=Math.hypot(q[1]*s[2]-q[2]*s[1],q[2]*s[0]-q[0]*s[2],q[0]*s[1]-q[1]*s[0]);b+=Math.abs((uv.getX(v)-uv.getX(u))*(uv.getY(w)-uv.getY(u))-(uv.getY(v)-uv.getY(u))*(uv.getX(w)-uv.getX(u)))}e=b?Math.sqrt(a/b):1}
  for(let i=0;i<n;i++){A[i*k]=N.getX(i);A[i*k+1]=N.getY(i);A[i*k+2]=N.getZ(i);if(uv){A[i*k+3]=uv.getX(i)*e;A[i*k+4]=uv.getY(i)*e}}
  return M.simplifyWithAttributes(I,P,3,A,k,uni?[.012,.012,.012]:[.01,.01,.01,.5,.5],null,uni?0:Math.floor(I.length*.22/3)*3,uni?.0022:.005,['ErrorAbsolute'])[0]};
 for(const o of L){const uni=o.material.customProgramCacheKey?.()=='unie',g=o.geometry,n0=g.index.count;if(uni){g.setIndex(new THREE.BufferAttribute(fait(g,1),1));o.userData.av=n0;continue}
  let q=vu.get(g);if(!q){const I=fait(g,0);if(I.length>n0*.7)continue;const J=new Uint32Array(n0+I.length);J.set(g.index.array);J.set(I,n0);vu.set(g,q=[new THREE.BufferAttribute(J,1),n0,I.length])}
  const h=new THREE.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(q[0]);h.computeBoundingBox();h.computeBoundingSphere();h.setDrawRange(0,q[1]);o.geometry=h;o.userData.lod=[q[1],q[2]];LODS.push({o,g:h,p:0})}};
const lod_=()=>{const v=new THREE.Vector3(),k=Math.tan(cam.fov*D/2)/.466*(lv>MAXI?.62:1);for(const l of LODS){v.copy(cam.position);l.o.worldToLocal(v);const d=l.g.boundingBox.distanceToPoint(v)*k,p=d>(l.p?2.7:3.3)?1:0;if(p!=l.p){l.p=p;const[a,b]=l.o.userData.lod;l.g.setDrawRange(p?a:0,p?b:a)}}};
{const a=performance.now();if(DOUX)await alleger();LODS.ms=performance.now()-a}
/* ---------- Ombres des objets au repos : regroupées en quelques blocs, un par pièce, au lieu de centaines d'appels à la carte ----------
   Dès qu'un objet bouge, disparaît ou se déforme, il quitte son bloc et reprend son ombre à lui ; quand il s'est reposé, il y retourne à sa nouvelle place. */
const PRE={on:1,fond:1},OFP=[],OFM=[0,1,2].map(k=>new THREE.MeshBasicMaterial({side:k,colorWrite:false,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:6}));
// le même bloc sert aussi à poser d'avance les profondeurs de l'image : ce qui est caché derrière un meuble n'est plus calculé. Les matières qui se déforment ou se voient à travers restent en dehors.
const sure_=(m,o)=>!o.userData.lod&&!m.transparent&&m.depthWrite&&!m.displacementMap&&!(Object.hasOwn(m,'onBeforeCompile')&&/vertexShader|begin_vertex/.test(m.onBeforeCompile)&&m.customProgramCacheKey?.()!='unie');
const pose_=(e,P)=>{const p=e.g.attributes.position,M=e.o.matrixWorld,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);const k=(e.a+i)*3;P[k]=v.x;P[k+1]=v.y;P[k+2]=v.z}e.M=M.elements.slice();e.pv=p.version},
 lie_=(e,I)=>{const x=e.g.index,inv=e.o.matrixWorld.determinant()<0,b=e.b;for(let i=0;i<e.c;i++)I[b+i]=e.a+(x?x.getX(e.i0+i):i);if(inv)for(let i=b;i<b+e.c;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}};
const ombresFixes=()=>{scene.updateMatrixWorld(true);const T=new Map(tagged),B=new Map(),non=new Set([cat,HUM0.G,HUM1.G,occ_,PLD.m,OUT.c,OUT.r,...cloths.map(c=>c.m)]);
 const va=(o,ra,vis)=>{if(non.has(o)||o!=ra&&!o.visible)return;const m=o.material;if(o.isMesh&&o.castShadow&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.customDepthMaterial&&!Array.isArray(m)&&!m.alphaTest&&!m.alphaMap&&m.visible&&m.shadowSide==null&&(o.geometry.drawRange.count==Infinity||o.userData.lod)&&!o.geometry.isInstancedBufferGeometry){const k=(T.get(ra)||'*')+m.side;(B.get(k)||B.set(k,[]).get(k)).push({o,vis,ra})}for(const c of o.children)va(c,ra,[...vis,c])};
 for(const o of[...scene.children])va(o,o,[]);
 for(const[k,L]of B){const q=k.slice(0,-1);let n=0,c=0,sur=0;L.sort((a,b)=>sure_(b.o.material,b.o)-sure_(a.o.material,a.o));for(const e of L){const g=e.g=e.o.geometry,l=e.o.userData.lod;e.a=n;e.b=c;e.i0=l?l[0]:0;n+=g.attributes.position.count;c+=e.c=l?l[1]:g.index?g.index.count:g.attributes.position.count;if(sure_(e.o.material,e.o))sur=c}const P=new Float32Array(n*3),I=new Uint32Array(c),g=new THREE.BufferGeometry();
  for(const e of L){pose_(e,P);lie_(e,I);e.o.castShadow=false}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(I,1));const m=new THREE.Mesh(g,OFM[+k.at(-1)]);m.userData.sur=sur;m.castShadow=true;m.frustumCulled=false;m.renderOrder=-99;g.userData.n=c;m.onBeforeShadow=()=>g.setDrawRange(0,Infinity);m.onAfterShadow=()=>g.setDrawRange(0,PRE.on?m.userData.sur:0);m.onAfterShadow();scene.add(m);if(q!='*'){tagged.push([m,q]);m.visible=VIS[room||'s'].includes(q)}for(const e of L){e.m=m;OFX.push(e)}}
 // murs, sols et plafonds passent en dernier : tout ce qui est devant eux leur épargne du calcul
 const v0=new THREE.Vector3(),v1=new THREE.Vector3(),v2=new THREE.Vector3();for(const o of scene.children)if(o.isMesh&&T.has(o)&&!o.material.transparent){const b=RB[T.get(o)],g=o.geometry,p=g.attributes.position,x=g.index;if(!b||!p)continue;const N=(x?x.count:p.count)/3,pas=Math.max(1,N/1500|0);let A=0,F=0;for(let i=0;i<N;i+=pas){const j=k=>x?x.getX(i*3+k):i*3+k;v0.fromBufferAttribute(p,j(0)).applyMatrix4(o.matrixWorld);v1.fromBufferAttribute(p,j(1)).applyMatrix4(o.matrixWorld);v2.fromBufferAttribute(p,j(2)).applyMatrix4(o.matrixWorld);const cx=(v0.x+v1.x+v2.x)/3,cy=(v0.y+v1.y+v2.y)/3,cz=(v0.z+v1.z+v2.z)/3,a=v1.sub(v0).cross(v2.sub(v0)).length();A+=a;if(cy<.06||cy>b[4]-.3||cx<b[0]+.2||cx>b[1]-.2||cz<b[2]+.2||cz>b[3]-.2)F+=a}if(A&&F/A>.6)o.userData.fond=1}
 ren.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(PRE.fond?(a.object.userData.fond||0)-(b.object.userData.fond||0):0)||a.material.id-b.material.id||a.z-b.z||a.id-b.id)};
const memes=(a,b)=>{for(let k=0;k<15;k++)if(Math.abs(a[k]-b[k])>4e-4)return false;return true};
const ombresSuit=()=>{for(let i=OFX.length-1;i>=0;i--){const e=OFX[i];let ok=e.pv==e.g.attributes.position.version&&e.o.geometry==e.g&&(e.ra.visible||!e.m.visible)&&memes(e.o.matrixWorld.elements,e.M);if(ok)for(const o of e.vis)if(!o.visible){ok=false;break}if(ok)continue;e.o.castShadow=true;const x=e.m.geometry.index;x.array.fill(0,e.b,e.b+e.c);x.addUpdateRange(e.b,e.c);x.needsUpdate=true;OFX[i]=OFX[OFX.length-1];OFX.pop();e.t=now;e.M=e.o.matrixWorld.elements.slice();e.pv=e.g.attributes.position.version;OFP.push(e)}
 // un seul retour par image, pour ne jamais faire d'à-coup
 for(let n=Math.min(6,OFP.length);n--;){const i=ofi_++%OFP.length,e=OFP[i],v=e.g.attributes.position.version;if(e.o.geometry!=e.g){OFP.splice(i,1);continue}if(v!=e.pv||!memes(e.o.matrixWorld.elements,e.M)||!e.ra.visible||!e.m.visible||e.vis.some(o=>!o.visible)){e.t=now;e.pv=v;e.M=e.o.matrixWorld.elements.slice();continue}if(now-e.t<3)continue;
  const g=e.m.geometry,P=g.attributes.position,x=g.index;pose_(e,P.array);P.addUpdateRange(e.a*3,e.g.attributes.position.count*3);P.needsUpdate=true;lie_(e,x.array);x.addUpdateRange(e.b,e.c);x.needsUpdate=true;e.o.castShadow=false;OFP.splice(i,1);OFX.push(e);break}};
let ofi_=0;if(DOUX)ombresFixes();
/* Textures abîmées : à court de mémoire, un téléphone peut effacer une partie des versions réduites d'une texture ; la surface devient
   noire, sauf à certaines distances. On compare la moyenne de chaque version à celle de l'image d'origine, et on renvoie ce qui manque. */
const TXV={l:[],i:0,t:0,occ:false,nb:0,tactile:matchMedia('(pointer:coarse)').matches,att:new WeakMap()};
{const rt=new THREE.WebGLRenderTarget(12,1,{depthBuffer:false}),m=pmat({t:U(null)},`uniform sampler2D t;void main(){float l=floor(v.x*12.);ivec2 z=textureSize(t,0);l=min(l,floor(log2(float(max(z.x,z.y)))));vec3 s=vec3(0.);for(int i=0;i<48;i++){vec2 p=fract(vec2(float(i)*.7548777,float(i)*.5698403)+.37);s+=textureLod(t,p,l).rgb;}gl_FragColor=vec4(sqrt(s/48.),1.);}`),c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d',{willReadFrequently:true}),px=new Uint8Array(48);
TXV.voulu=t=>{let a=TXV.att.get(t.source);if(a!=null)return a;a=0;try{g.clearRect(0,0,16,16);g.drawImage(t.image,0,0,16,16);const d=g.getImageData(0,0,16,16).data;let al=0;for(let i=0;i<1024;i+=4){al+=d[i+3];for(let k=0;k<3;k++){const x=d[i+k]/255;a+=t.colorSpace==THREE.SRGBColorSpace?x**2.2:x}}a=al<250*256?0:a/768}catch{a=0}TXV.att.set(t.source,a);return a};
TXV.mesure=async t=>{const a=ren.getRenderTarget();m.uniforms.t.value=t;pass(m,rt);const p=ren.readRenderTargetPixelsAsync(rt,0,0,12,1,px);ren.setRenderTarget(a);await p;const R=[];for(let i=0;i<12;i++)R.push(((px[i*4]/255)**2+(px[i*4+1]/255)**2+(px[i*4+2]/255)**2)/3);return R};
TXV.renvoie=t=>{const L=TXV.l.filter(q=>q.source==t.source);for(const q of L)q.dispose();for(const q of L)q.needsUpdate=true;for(const q of L)ren.initTexture(q);TXV.nb++;t.source.rep_=(t.source.rep_||0)+1};
TXV.voit=async t=>{const v=TXV.voulu(t);if(v<.02||(t.source.rep_||0)>5)return false;const R=await TXV.mesure(t);if(R.every(x=>x>v*.15))return false;TXV.renvoie(t);return true};
TXV.liste=L=>{const vu=new Set();TXV.l=[...L].filter(t=>t.image&&t.generateMipmaps&&!t.isDataTexture&&!t.isCompressedTexture&&t.image.width>=128&&t.image.width<=4096);TXV.u=TXV.l.filter(t=>{const k=t.source.uuid+t.colorSpace;return!vu.has(k)&&vu.add(k)})};
TXV.toutes=async()=>{let n=0;for(const t of TXV.u||[])if(await TXV.voit(t))n++;return n};
TXV.tick=dt=>{if(!TXV.tactile||TXV.occ||!TXV.u?.length||(TXV.t+=dt)<.25)return;TXV.t=0;TXV.occ=true;TXV.voit(TXV.u[TXV.i++%TXV.u.length]).catch(()=>{}).finally(()=>TXV.occ=false)}}
async function chauffe(){const r0=room,dit=v=>{$('wait').textContent='Le chat arrive… '+Math.round(v*100)+' %'};
 // la première fois après une mise à jour, la carte fabrique ses programmes : on montre où elle en est
 ren.setRenderTarget(rtA);{const c=ren.compileAsync(scene,cam),P=ren.info.programs,h=setInterval(()=>{let n=0;for(const p of P)if(p.isReady())n++;dit(.62*n/P.length)},180);await Promise.race([c,new Promise(r=>setTimeout(r,75000))]);clearInterval(h)}dit(.62);
 if(DOUX)await PAL.cour.toutes(ren,souffle);const vus=new Set();scene.traverse(o=>{for(const m of[o.material].flat())if(m)for(const v of[...Object.values(m),...Object.values(m.uniforms||{}).map(u=>u&&u.value)])if(v&&v.isTexture&&!v.isRenderTargetTexture&&!v.isDepthTexture&&v.image&&v.version>0)vus.add(v)});let n=0;for(const t of vus){ren.initTexture(t);if(!(++n%6))await souffle()}TXV.liste(vus);if(TXV.tactile)try{await TXV.toutes()}catch{}dit(.68);n=0;
 for(const q of['p','d','h','k','b','r','c','s']){dit(.68+.018*n++);if(q==(r0||'s'))continue;room=q;setLights();await souffle()}room=r0;setLights();dit(.83);
 if(DOUX){try{await cab.prepare(ren,souffle);dit(.92);if(!NET.on)await NET.prepare(ren,souffle);dit(.96)}catch(e){console.warn('écrans',e)}}
 // une image où rien n'est caché, pour envoyer toutes les formes d'un coup
 const L=[];scene.traverse(o=>{if(o.isLight)return;L.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});ren.shadowMap.needsUpdate=true;ren.setRenderTarget(rtA);try{ren.render(scene,cam)}finally{for(const[o,v,f]of L){o.visible=v;o.frustumCulled=f}ren.setRenderTarget(null)}mCp.uniforms.t.value=rtT[ti].texture;pass(mCp,rtP);for(const p of ren.info.programs)if(!p.garde){p.garde=1;p.usedTimes++}await souffle();AIR.releve(ren);for(let i=0;i<3;i++)tick(.016);first=1;furLOD(1);render()}
if(location.hash=='#test'){manual=true;setInterval=()=>0;window.T={get GES(){return GES},leap:leap_,degringole,etageA,etageVers,COUR,sortCour,rentreCour,goC,get trafic(){return TRAFIC},set trafic(v){TRAFIC=v},CCH,MUR,TXV,W,prise,PRISES,qRel,descente,montee,degage,floorOK,bordVers,set bords4(v){BORDS4=v;setLv(lv)},set pasJeu(v){PAS_JEU=v},VOX,POM,PJ,B,HA,hstart,jeuP,attrapeP,tapeP,gestePom,avec,PERS,joueP,prendCanne,presDe,pomD,demandePompon,get carte(){return{free,HG,GR}},get fait(){return doing},set fait(v){doing=v},get HUMEUR(){return E},get GE(){return GES},get QU(){return QU},get CP(){return CP},CPL,OBJ,devant,HUMS:PERS,hstart,get RAG(){return RAG},perdPied,cogne,folle,ADH,ebranle,choisitFen,demandeDeh,PCH,porteCh,pDuck,VKP,palLum,path,LODS,VIE,eyes,PRE,OFM,OFX,OFP,ombresFixes,ombresSuit,AIR,PE,pendu,attire,grab,drop,LIQ,PHY,enVue,RFL,verre,nVer,glassM,CARTE,HAB,intrigue,champVue,approche,recul,curioTick,OM,lampePort,hleve,hasseoir,hallonge,voile,collee,masque_,hidden,capsules,headW,bodyW,CO,recoit,rafale,glissant,HUM0,HUM1,hpose,hva,hfin,hlazy,htourne,HA,HP,hstart,LS,LO,VOL,VK,volRefait:()=>{volM='';volHeure()},doseVol,L,bone,patA,dent,chauffe,envC,REF,ENV,refSuite,versHeure,heurePas,PIG,PLACES,envol,FEN,OUT,DEH,AUTO,bougeFen,arrivee,auBord,fenTick,dehVis,ville,PAL,PALIER,relief,surMarche,dehors,rentre,PT,ouvrePorte,palTick,enfilade,setLights,setR:q=>{room=q;setLights()},THREE,V,PL,sun,cab,niche,NET,vueOrdi,PERS,qui,avec,tous,get H(){return Hu},get par(){return par},set par(v){par=v;qui(v)},doitSortir,agenda,dodo,dial,dGob,appelH,get HUM(){return HUM},piece:r=>{if(room!=r){room=r;setLights()}},PLD,HA,HP,hstart,evt,hs,HG,surPlaid,trainer_,nidPlaid,hw,N,mem,hpath,rout:()=>rout,grimpeR,rebond,murDevant,chute,wcPlan,rideauProche,uni,dSac,CRQ,jeuSac,prendSac,ouvre,toPerch,LIENS,bas,GR,plafond,PLA,perch,leap_,mordR,lacheR,tire,ourlet,dRem,LIB,scr,tvU,cat,vueTele,libVa,libSort,inBox,dSpr,flurry,pin_,dab,wrestle,fishing,bout,by_,spot,tvToggle,C,K_,ctl,takeOver,FT,E,fly,shock,flow,jump,go,face2,swat,pounce,toFloor,dBall,catB,dot,cloths,rubn,shells,drape,setLv,furLOD,uni,rtA,get food(){return food},set food(v){food=v},render,fx,get sh(){return sh},camera,N,B,start,mem,hidden_,dPil,tvU,vigor,get doing(){return doing},ren,shards,tidy,pranks,prank,pends,TWR,get room(){return room},walls,free,dyn,solids,S,cur,poses,cam,ren,scene,tick,setMood,setQ,opt,acts,run,pose,set plan(p){plan=p},get plan(){return plan}}}
debutVie();VIE.debut();{let vu=0;try{vu=localStorage.getItem('boba-cour');localStorage.setItem('boba-cour','1')}catch{}if(!vu&&!manual)arrivee()}camera(1,0);
if(!manual)try{await chauffe()}catch(e){console.warn('préparation',e)}
REF.tout=manual?1:0;requestAnimationFrame(t=>{last=t;loop(t);$('wait').style.opacity=0});
