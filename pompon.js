/* ============================================================================
   LE POMPON AU BOUT DE SA CANNE
   D'après les vidéos IMG_6403 et 6404 : une canne orange rigide (55 cm) qui plie un peu, un cordon noir élastique (50 cm),
   une boule de peluche rousse à tête de singe.
   Le pompon est un vrai corps de la physique du jeu (il roule, rebondit, pousse les objets). Le cordon tire dessus
   comme un élastique : rien quand il est mou, de plus en plus fort quand il se tend. Il touche le sol, les meubles et la chatte.
   ctx : {THREE,CANNON,W,grp,thing,sol(x,z,y),boites(x,y,z,r),chat(),std}
   ============================================================================ */
window.POMPON=function(ctx){
const {THREE,CANNON,W}=ctx,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const R=.15,LC=2.05,LS=2.2,MAIN=.3,N=12,K=19,AM=.45,MP=.05,PLI=.011,TMAX=30,VBOUT=28;
/* ---------- la peluche ---------- */
const g=ctx.grp(),roux='#b9562c',base=new THREE.Mesh(new THREE.SphereGeometry(R*.8,40,28),new THREE.MeshStandardMaterial({color:'#7a3418',roughness:1}));base.castShadow=base.receiveShadow=true;g.add(base);
const uP={value:V(0,-1,0)},NC=22,fm=new THREE.MeshStandardMaterial({color:roux,roughness:.95,side:THREE.DoubleSide});
fm.onBeforeCompile=s=>{s.uniforms.uPom=uP;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uPom;varying vec3 vPm;varying float vHm;').replace('#include <begin_vertex>',`vHm=(float(gl_InstanceID)+.5)/${NC}.;vPm=normalize(position);
 float lg=.043*(.78+.22*sin(vPm.x*9.+vPm.y*7.)*cos(vPm.z*8.));lg*=1.-.72*smoothstep(.45,.8,vPm.z)*smoothstep(-.75,-.3,vPm.y);
 vec3 transformed=position+normal*lg*vHm+(uPom-normal*dot(uPom,normal))*lg*vHm*vHm*.9;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vPm;varying float vHm;
 vec3 hP(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 q=vPm*31.+vHm*.8*sin(vPm.yzx*19.),i=floor(q),f=fract(q);float d=9.,id=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(float(x),float(y),float(z)),h=hP(i+o);float e=length(o+h-f);if(e<d){d=e;id=h.x;}}
 if(d>.74*(1.-vHm*(.5+.42*id)))discard;diffuseColor.rgb*=mix(.5,1.12,vHm)*(.84+.3*id);}`)};
const poil=new THREE.InstancedMesh(new THREE.SphereGeometry(R*.8,48,32),fm,NC);for(let i=0;i<NC;i++)poil.setMatrixAt(i,new THREE.Matrix4());poil.frustumCulled=false;poil.receiveShadow=true;g.add(poil);
const M_=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.95,...o}),pet=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.castShadow=q.receiveShadow=true;g.add(q);return q};
{const s=(r)=>new THREE.SphereGeometry(r,28,20),be=M_('#d9a777'),no=M_('#17120f',{roughness:.35}),ja=M_('#f2cf3a');
 pet(s(.088),be,0,-.034,.098,1.05,.72,.62);pet(s(.05),be,-.03,.036,.108,1,1,.55);pet(s(.05),be,.03,.036,.108,1,1,.55);
 for(const k of[-1,1]){pet(s(.0095),no,k*.029,.042,.137);pet(s(.046),ja,k*.142,.012,-.004,.42,1,.86);pet(s(.03),M_('#d8b024'),k*.156,.012,.004,.3,1,.86)}
 const bo=new THREE.CatmullRomCurve3([V(-.062,-.036,.143),V(-.03,-.052,.155),V(.01,-.053,.156),V(.06,-.034,.144)]);pet(new THREE.TubeGeometry(bo,18,.0032,6),no,0,0,0);
 pet(s(.006),M_('#b0503a'),0,-.003,.148,1.5,.7,.6);
 // l'étiquette et deux fils qui dépassent
 const et=new THREE.PlaneGeometry(.044,.1,1,5);{const p=et.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/.1;p.setZ(i,.018*Math.sin(v*2.6));p.setY(i,-v*.1)}et.computeVertexNormals()}
 g.eti=pet(et,M_('#e9e5dc',{side:2}),.05,-R*.86,-.03);
 for(const[a,b]of[[.03,.02],[-.045,-.03]])pet(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(a,-R*.8,b),V(a*1.3,-R*1.15,b*1.5),V(a*1.2,-R*1.5,b*2.4)]),8,.0022,5),M_('#e6ded0'),0,0,0)}
const ici=ctx.maison||[-7.7,.05,2.6],can=ctx.grp(),dP=ctx.thing(g,new CANNON.Sphere(R),MP,[ici[0]+.45,R,ici[2]+1.7]),dC=ctx.thing(can,new CANNON.Box(new CANNON.Vec3(.03,.03,LS/2)),.09,[ici[0],.05,ici[2]],{q:0});
dP.pompon=1;dP.toy=1;dP.b.linearDamping=.4;dP.b.angularDamping=.55;dC.canne=1;
/* ---------- tubes déformables : la canne et le cordon ---------- */
const tubeD=(n,m,mat)=>{const G=new THREE.BufferGeometry(),P=new Float32Array(n*m*3),Q=new Float32Array(n*m*3),UV=new Float32Array(n*m*2),I=[];for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,a+m,b,b,a+m,b+m)}G.setIndex(I);G.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('normal',new THREE.BufferAttribute(Q,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('uv',new THREE.BufferAttribute(UV,2));const q=new THREE.Mesh(G,mat);q.frustumCulled=false;q.castShadow=q.receiveShadow=true;ctx.scene.add(q);
 const a=V(),b=V(),t=V(),u=V(0,1,0);q.trace=(p,r)=>{for(let i=0;i<n;i++){const A=p[Math.max(0,i-1)],B=p[Math.min(n-1,i+1)];t.subVectors(B,A).normalize();if(!i)u.set(0,1,0).addScaledVector(t,-t.y).lengthSq()<.01&&u.set(1,0,0);u.addScaledVector(t,-u.dot(t)).normalize();b.crossVectors(t,u);const e=r(i/(n-1));for(let j=0;j<m;j++){const w=j/m*6.2832,c=Math.cos(w),s=Math.sin(w),k=(i*m+j)*3,q2=(i*m+j)*2;a.set(u.x*c+b.x*s,u.y*c+b.y*s,u.z*c+b.z*s);Q[k]=a.x;Q[k+1]=a.y;Q[k+2]=a.z;P[k]=p[i].x+a.x*e;P[k+1]=p[i].y+a.y*e;P[k+2]=p[i].z+a.z*e;UV[q2]=j/m;UV[q2+1]=i/(n-1)}}G.attributes.position.needsUpdate=G.attributes.normal.needsUpdate=G.attributes.uv.needsUpdate=true};return q};
const AFFP=window.AFFINAGE&&window.AFFINAGE();
const canM=(()=>{if(!(AFFP&&AFFP.D.pompon_canne))return M_('#f0702c',{roughness:.42});const cv=document.createElement('canvas');cv.width=256;cv.height=512;AFFP.peint('pompon_canne','#f0702c',48,550)(cv.getContext('2d'),256,512);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return M_('#fff',{roughness:.42,map:t})})();
const NS=12,ND=(N-1)*3+1,mCan=tubeD(NS,10,canM),mCor=tubeD(ND,6,M_('#1b1a1c',{roughness:.7})),pS=Array.from({length:NS},()=>V()),pC=Array.from({length:ND},()=>V());
/* ---------- l'état ---------- */
const st={qui:null,main:V(),dir:V(0,0,1),vd:V(),vise:V(),bout:V(),bv:V(),T:0,F:V(),pli:V(),croc:null,ten:0,pris:0};
const p=Array.from({length:N},()=>V()),o=Array.from({length:N},()=>V()),at=V(),va=V(),vt=V(),d_=V(),e_=V(),f_=V(),q_=new THREE.Quaternion(),z_=V(0,0,1);let neuf=1,bx=[],sph=[];
const attache=v=>{const b=dP.b;return v.set(0,R*.86,0).applyQuaternion(q_.copy(b.quaternion)).add(b.position)};
const boutLibre=v=>v.set(0,0,LS/2).applyQuaternion(q_.copy(dC.b.quaternion)).add(dC.b.position);
const pose0=()=>{attache(at);for(let i=0;i<N;i++){p[i].lerpVectors(st.bout,at,i/(N-1));o[i].copy(p[i])}};
const F3=new CANNON.Vec3(),R3=new CANNON.Vec3();
// un pas de la corde, calé sur le pas de la physique du jeu
function pas(h){if(dP.gone||dC.gone)return;const b=dP.b;
 if(st.qui==null)boutLibre(st.bout);else st.bout.addScaledVector(st.bv,h);
 attache(at);const D=at.distanceTo(st.bout);
 if(neuf||D>LC*2.4||!isFinite(D+p[5].x)){neuf=0;if(D>LC*2.4||!isFinite(D)){b.position.set(st.bout.x,Math.max(st.bout.y-LC*.9,ctx.sol(st.bout.x,st.bout.z,st.bout.y)+R),st.bout.z);b.velocity.setZero();attache(at)}pose0()}
 const am=Math.exp(-h*1.6);for(let i=1;i<N-1;i++){const x=p[i],a=o[i];d_.subVectors(x,a).multiplyScalar(am);a.copy(x);x.add(d_);x.y-=39*h*h}
 p[0].copy(st.bout);p[N-1].copy(at);const l=Math.max(LC,D)/(N-1);
 for(let k=0;k<7;k++){for(let i=0;i<N-1;i++){const a=p[i],c=p[i+1];d_.subVectors(c,a);const e=d_.length()||1e-6;if(e<l*.98&&k<6)continue;const w=(e-l)/e,ia=i?1:0,ic=i<N-2?1:0;if(!(ia+ic))continue;d_.multiplyScalar(w/(ia+ic));if(ia)a.add(d_);if(ic)c.sub(d_)}
  if(k%3==1)for(let i=1;i<N-1;i++){const x=p[i],y=ctx.Y?.[i]??0;if(x.y<y+.012){x.y=y+.012;o[i].x+=(x.x-o[i].x)*.35;o[i].z+=(x.z-o[i].z)*.35}
   for(const c of bx)if(x.x>c.x0&&x.x<c.x1&&x.y>c.y0&&x.y<c.y1&&x.z>c.z0&&x.z<c.z1){const q=[x.x-c.x0,c.x1-x.x,x.z-c.z0,c.z1-x.z,c.y1-x.y];let m=0;for(let j=1;j<5;j++)if(q[j]<q[m])m=j;if(q[m]>.3)continue;m==0?x.x=c.x0:m==1?x.x=c.x1:m==2?x.z=c.z0:m==3?x.z=c.z1:x.y=c.y1}
   for(const s of sph){d_.subVectors(x,s.p);const e=d_.length();if(e<s.r&&e>1e-4)x.addScaledVector(d_,(s.r-e)/e)}}}
 let L=0;for(let i=0;i<N-1;i++)L+=p[i].distanceTo(p[i+1]);
 // tension : l'élastique, et son amorti intérieur
 f_.subVectors(p[N-2],at).normalize();const w=b.angularVelocity;e_.set(at.x-b.position.x,at.y-b.position.y,at.z-b.position.z);va.set(b.velocity.x+w.y*e_.z-w.z*e_.y,b.velocity.y+w.z*e_.x-w.x*e_.z,b.velocity.z+w.x*e_.y-w.y*e_.x);
 const x=L*.996-LC;let T=0;if(x>0){vt.copy(st.qui==null?vt.set(dC.b.velocity.x,dC.b.velocity.y,dC.b.velocity.z):st.bv);T=Math.max(0,K*x*(1+1.1*x)-AM*va.sub(vt).dot(f_))}
 T=Math.min(T,TMAX);st.T=T;st.F.copy(f_).multiplyScalar(T);
 if(b.collisionFilterMask&&b.type==1){if(T>.05&&b.sleepState==2)b.wakeUp();{const v=b.velocity.length();if(v>6)b.velocity.scale(1/(1+.09*(v-6)*h),b.velocity)}   // l'air freine vite une boule de peluche
 F3.set(st.F.x,st.F.y,st.F.z);R3.set(e_.x,e_.y,e_.z);b.applyForce(F3,R3);
  // une griffe accrochée dans la peluche : la patte et le pompon se tirent l'un l'autre
  const c=st.croc;if(c){const q=c.ou();F3.set((q.x-b.position.x)*70-b.velocity.x*1.6,(q.y-b.position.y)*70-b.velocity.y*1.6,(q.z-b.position.z)*70-b.velocity.z*1.6);const n=F3.length();if(n>30)F3.scale(30/n,F3);b.applyForce(F3)}}
 if(st.qui==null&&T>.02){const c=dC.b;if(T>.6)c.wakeUp();d_.subVectors(p[1],p[0]).normalize().multiplyScalar(T);F3.set(d_.x,d_.y,d_.z);R3.set(st.bout.x-c.position.x,st.bout.y-c.position.y,st.bout.z-c.position.z);if(c.sleepState!=2)c.applyForce(F3,R3)}}
W.addEventListener('postStep',()=>pas(1/120));
/* ---------- avant la physique : où est la main, où vise le poignet ---------- */
const a1=V(),a2=V();
function tient(qui){if(qui!=null&&st.qui==null){st.dir.set(0,0,1).applyQuaternion(q_.copy(dC.b.quaternion));st.vd.set(0,0,0);boutLibre(st.bout);dC.b.collisionFilterMask=0}
 if(qui==null&&st.qui!=null){const b=dC.b;b.collisionFilterMask=1;b.wakeUp();b.velocity.set(st.bv.x*.3,0,st.bv.z*.3);b.angularVelocity.setZero()}st.qui=qui}
function avant(dt,main,vise,tenu){if(dt<=0)return;
 if(tenu&&st.T>.01){// tenu dans les pattes : le nœud du cordon regarde le bout de la canne, et la traction l'emporte un peu
  const b=dP.b,T=Math.min(.085,st.T*.006)/st.T;b.position.x+=st.F.x*T;b.position.y+=Math.max(-.02,st.F.y*T);b.position.z+=st.F.z*T;
  a1.set(0,1,0).applyQuaternion(q_.copy(b.quaternion));a2.copy(st.F).normalize();const r=new THREE.Quaternion().setFromUnitVectors(a1,a2),k=new THREE.Quaternion().slerp(r,1-Math.exp(-dt*(3+st.T)));q_.premultiply(k);b.quaternion.set(q_.x,q_.y,q_.z,q_.w)}
 const i=1/Math.max(dt,.004);bx=ctx.boites(dP.b.position.x,dP.b.position.y+.7,dP.b.position.z,1.7);sph=ctx.chat();ctx.Y=p.map(q=>ctx.sol(q.x,q.z,q.y+.1));
 if(st.qui==null){st.bv.set(0,0,0);return}
 st.main.copy(main);a1.subVectors(vise,main).normalize();const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let k=0;k<n;k++){a2.subVectors(a1,st.dir).multiplyScalar(620).addScaledVector(st.vd,-30);st.vd.addScaledVector(a2,h);st.dir.addScaledVector(st.vd,h).normalize()}
 // la canne plie sous la traction
 st.pli.lerp(a2.copy(st.F).multiplyScalar(-PLI),1-Math.exp(-dt*40));a2.copy(main).addScaledVector(st.dir,LS-MAIN).add(st.pli);st.bv.subVectors(a2,st.bout).multiplyScalar(i).clampLength(0,VBOUT);
 const b=dC.b;a1.copy(main).addScaledVector(st.dir,LS/2-MAIN);b.position.set(a1.x,a1.y,a1.z);q_.setFromUnitVectors(z_,st.dir);b.quaternion.set(q_.x,q_.y,q_.z,q_.w);b.velocity.setZero();b.angularVelocity.setZero();b.wakeUp()}
/* ---------- après : dessin ---------- */
const w1=V(),w2=V(),cr=(a,b,c,d,t,v)=>{const t2=t*t,t3=t2*t;for(const k of['x','y','z'])v[k]=.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)};
function apres(dt){const b=dP.b;
 st.ten+=((st.T>1?st.T:0)-st.ten)*(1-Math.exp(-dt*14));
 q_.copy(b.quaternion).invert();w1.set(-b.velocity.x*.13,-.75-b.velocity.y*.13,-b.velocity.z*.13).clampLength(0,1.5).applyQuaternion(q_);uP.value.lerp(w1,1-Math.exp(-dt*13));g.eti.rotation.x=cl(uP.value.z*.7,-.9,.9);g.eti.rotation.z=cl(-uP.value.x*.7,-.9,.9);
 const vis=g.visible;mCan.visible=mCor.visible=vis;if(!vis)return;
 if(st.qui==null){boutLibre(w2);w1.set(0,0,-LS/2).applyQuaternion(q_.copy(dC.b.quaternion)).add(dC.b.position);for(let i=0;i<NS;i++)pS[i].lerpVectors(w1,w2,i/(NS-1))}
 else{w1.copy(st.main).addScaledVector(st.dir,-MAIN);for(let i=0;i<NS;i++){const u=i/(NS-1);pS[i].copy(w1).addScaledVector(st.dir,LS*u).addScaledVector(st.pli,u*u*(3-u)/2)}w2.copy(pS[NS-1])}
 mCan.trace(pS,u=>.03-.011*u);
 p[0].copy(w2);attache(p[N-1]);for(let i=0;i<N-1;i++)for(let k=0;k<3;k++)cr(p[Math.max(0,i-1)],p[i],p[i+1],p[Math.min(N-1,i+2)],k/3,pC[i*3+k]);pC[ND-1].copy(p[N-1]);mCor.trace(pC,()=>.0105)}
const manche=v=>v.set(0,0,-LS/2+MAIN).applyQuaternion(q_.copy(dC.b.quaternion)).add(dC.b.position);
return{st,dP,dC,R,LC,LS,manche,mobiles:[mCan,mCor],tient,avant,apres,noeuds:p,neuf:()=>{neuf=1}}};
