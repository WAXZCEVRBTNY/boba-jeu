/* ============================================================================
   LA VIE QUI LAISSE DES TRACES : objets du quotidien, petites usures, et un désordre qui suit la journée
   Rien n'apparaît ni ne disparaît sous les yeux du spectateur : un changement attend que l'objet soit hors champ,
   qu'une coupe de caméra passe, ou qu'un humain soit penché dessus.
   Unités : 4 = 1 m. Ce qui est fixe est fondu dans le décor par bake() ; ce qui change est dans .mobiles.
   QUOTIDIEN(ctx), avant PHY.prepare(), rend au jeu :
     mobiles               groupes à ne pas fondre dans le décor
     place(tagged)         juste avant bake() : range chaque groupe dans sa pièce
     tick(dt,t)            à chaque pas : gestes des humains, linge qu'elle écrase, herbe, horloges
     apres()               après la caméra : applique les changements qu'on ne peut pas voir
     range()               touche R : tout le monde a rangé
     veut(id,0|1)          un objet du désordre doit apparaître ou disparaître ; est(id) dit s'il est là
     linges(piece)         tas de linge par terre où elle peut se coucher ; aRanger() ce qu'un humain peut ramasser
     prend(id,h) depose(h) il le ramasse, il le met dans la corbeille
   ============================================================================ */
window.QUOTIDIEN=function(C){
const{THREE,scene,add,std,box,tube,tex,fin,thing,shapes,solid,post,steel,chr,inox,blk,porc,glassy,S,W}=C,K=C.k;
const PI=Math.PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{lerp,clamp,smoothstep}=THREE.MathUtils,rnd=(a,b)=>a+Math.random()*(b-a),hyp=Math.hypot;
let gr=4711;const R=()=>(gr=gr*16807%2147483647)/2147483647,mobiles=[];

/* ---------- 1. Une seule image pour toutes les couleurs et tout ce qui est imprimé : une matière mate, une lisse ---------- */
const AT=1024,atlas=tex(AT,AT,c=>{c.fillStyle='#888';c.fillRect(0,0,AT,AT)}),cx=atlas.image.getContext('2d'),COUL=[];
const mate=std('#fff',{map:atlas,roughness:.88,envMapIntensity:.45}),lisse=std('#fff',{map:atlas,roughness:.3,envMapIntensity:.85}),mateD=std('#fff',{map:atlas,roughness:.8,envMapIntensity:.5,side:2});
const sw=c=>{let i=COUL.indexOf(c);if(i<0){i=COUL.push(c)-1;cx.fillStyle=c;cx.fillRect(i%64*16,(i>>6)*16,16,16);atlas.needsUpdate=true}return[(i%64+.5)/64,1-((i>>6)+.5)/64]};
const teint=(o,c)=>{const g=o.geometry||o,[x,y]=sw(c),n=g.attributes.position.count;g.setAttribute('uv',new THREE.Float32BufferAttribute(Float32Array.from({length:n*2},(_,i)=>i%2?y:x),2));return o};
// cadres imprimés, en pixels : x, y, largeur, hauteur
const IM={mag:[0,40,250,330],ouvert:[260,40,470,310],lettre:[740,40,220,130],lettre2:[740,180,220,130],mois:[0,380,240,330],tapis:[260,360,470,290],livre:[740,320,150,215],roman:[892,320,130,190],dent:[740,540,200,60],plan:[250,660,300,210]};
const colle=(o,k)=>{const[x,y,w,h]=IM[k],u=(o.geometry||o).attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x+2+u.getX(i)*(w-4))/AT,1-(y+2+(1-u.getY(i))*(h-4))/AT);return o};
const feuille=(k,w,h,x,y,z,ry=0,par=scene,m=mate)=>{const o=colle(add(new THREE.PlaneGeometry(w,h),m,x,y,z,par),k);o.rotation.set(-PI/2,0,ry);o.castShadow=false;return o};
const bo=(w,h,d,r,x,y,z,c,par=scene,m=mate)=>teint(box(w,h,d,r,x,y,z,m,par),c);
const cy=(a,b,h,n,x,y,z,c,par=scene,m=mate,o=false)=>teint(add(new THREE.CylinderGeometry(a,b,h,n,1,o),m,x,y,z,par),c);
const tour=(P,n,x,y,z,c,par=scene,m=mate)=>teint(add(new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(...p)),n),m,x,y,z,par),c);
const fil=(P,r,c,par=scene,m=mate,n=40)=>teint(add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>V(...p)),false,'catmullrom',.5),n,r,7),m,0,0,0,par),c);
// un objet fait de plusieurs morceaux devient un seul dessin par matière
const fond=g=>{g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),B=new Map(),L=[];g.traverse(o=>{if(!o.isMesh)return;L.push(o);const q=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld));for(const a in q.attributes)if(!/^(position|normal|uv)$/.test(a))q.deleteAttribute(a);if(!q.attributes.uv)q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));if(!q.index)q.setIndex([...Array(q.attributes.position.count).keys()]);q.morphAttributes={};const m=o.material;(B.get(m)||B.set(m,[]).get(m)).push(q)});
 while(g.children.length)g.remove(g.children[0]);for(const[m,q]of B){const o=new THREE.Mesh(C.mergeGeometries(q),m);o.castShadow=!m.transparent;o.receiveShadow=true;g.add(o)}return g};
const groupe=(x,y,z,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);return g};

/* ---------- 2. Linge simulé (linge.js) : maillot, jean, pull, serviette, chaussette, torchon, tas de la corbeille ---------- */
const LG={};for(const n in window.LINGE||{}){const b=atob(LINGE[n]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const D=new DataView(u.buffer),nv=D.getUint16(0,true),nt=D.getUint16(2,true),e=D.getFloat32(4,true)/32767,P=new Float32Array(nv*3),U=new Float32Array(nv*2),O=new Float32Array(nv*3),I=new Uint16Array(nt*3);let o=8;
 for(let i=0;i<nv*3;i++,o+=2)P[i]=D.getInt16(o,true)*e;for(let i=0;i<nv*2;i++,o+=2)U[i]=D.getUint16(o,true)/65535;for(let i=0;i<nt*3;i++,o+=2)I[i]=D.getUint16(o,true);for(let i=0;i<nv;i++){const a=.36+.64*Math.pow(u[o+i]/255,.85);O[i*3]=a;O[i*3+1]=a*.985;O[i*3+2]=a*.965}LG[n]={P,U,O,I}}
window.LINGE=null;
const etoffe=(n,neuf)=>{const L=LG[n],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(neuf?L.P.slice():L.P,3));g.setAttribute('uv',new THREE.BufferAttribute(L.U,2));g.setAttribute('color',new THREE.BufferAttribute(L.O,3));g.setIndex(new THREE.BufferAttribute(L.I,1));g.computeVertexNormals();return g};
const toile=(c,d,s=3.4,o={})=>fin(std(c,{map:d?tex(128,512,d):null,vertexColors:true,side:2,roughness:1,envMapIntensity:.35,...o}),1,.42,.7,{s});
const M={
 maillot:toile('#fff',(c,w,h)=>{c.fillStyle='#e9e4d8';c.fillRect(0,0,w,h);c.fillStyle='#30426f';for(let y=0;y<h*.86;y+=20)c.fillRect(0,h-y-7,w,7);c.fillStyle='#e2dccf';c.fillRect(0,h-5,w,5)}),
 jean:toile('#fff',(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1b2536');g.addColorStop(.28,'#2c3d57');g.addColorStop(.5,'#1e2a3e');g.addColorStop(.72,'#2f415c');g.addColorStop(1,'#1b2536');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#26344f';c.fillRect(0,0,w,14);c.strokeStyle='#b98a4c';c.lineWidth=1.2;for(const y of[3,13]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.fillStyle='#8a95a8';c.fillRect(0,h-7,w,3)},4.2),
 pull:toile('#fff',(c,w,h)=>{c.fillStyle='#8c3f36';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=4){c.fillStyle='rgba(40,10,8,.2)';c.fillRect(x,0,1.4,h)}c.fillStyle='#7c352d';c.fillRect(0,h-26,w,26)},2.1),
 serviette:toile('#fff',(c,w,h)=>{c.fillStyle='#a9bdb8';c.fillRect(0,0,w,h);c.fillStyle='#8aa39d';for(const y of[34,50,h-52,h-36])c.fillRect(0,y,w,7)},2.4),
 torchon:toile('#fff',(c,w,h)=>{c.fillStyle='#ece7db';c.fillRect(0,0,w,h);c.fillStyle='rgba(176,52,44,.82)';for(const x of[10,16,w-22,w-13])c.fillRect(x,0,3,h);for(const y of[22,34,46,h-49,h-37,h-25])c.fillRect(0,y,w,5)},4.6),
 chaussette:toile('#fff',(c,w,h)=>{c.fillStyle='#77797f';c.fillRect(0,0,w,h);c.fillStyle='#c8553d';c.fillRect(0,0,w,40);c.fillRect(w*.8,h*.55,w*.2,h*.45)},4),
 tas:toile('#d9d3c6',null,3)};
for(const k in M)M[k].name=k;

/* ---------- 3. Ce qui est là tous les jours ---------- */
// --- salon : multiprise et câbles sous le bureau, corbeille, chargeur, magazines
{const g=groupe(5.42,0,5.95,.34);bo(.26,.17,1.5,.05,0,.09,0,'#e9e7e1',g,lisse);for(let i=0;i<5;i++){const c=cy(.085,.085,.02,18,0,.178,-.54+i*.27,'#cfccc4',g);for(const s of[-1,1])cy(.012,.012,.012,6,s*.034,.19,-.54+i*.27,'#1b1b1d',g)}bo(.13,.05,.16,.02,0,.185,.66,'#c23a2c',g,lisse);bo(.2,.3,.22,.04,0,.31,-.54,'#17171a',g);bo(.17,.24,.2,.05,.01,.28,0,'#eceae4',g);
 for(const[P,c]of[[[[5.4,.42,5.45],[5.5,.62,5.3],[5.72,.3,5.6],[5.66,.03,6.3],[5.2,.03,6.6],[4.95,.03,6.1],[5.3,.04,5.6],[5.62,.5,5.5],[5.6,1.6,5.8],[5.45,2.5,5.9]],'#141416'],[[[5.42,.38,5.95],[5.2,.5,5.9],[4.9,.04,6.4],[5.25,.03,7.1],[5.6,.03,7.3],[5.72,.2,7.1],[5.66,1.4,7.2],[5.4,2.4,7.3]],'#e4e1d8'],[[[5.7,.06,6.62],[5.86,.05,6.2],[5.88,.05,5.3],[5.93,.6,4.95],[5.95,1.02,4.9]],'#e4e1d8']])fil(P,.021,c,scene,mate,70)}
const papier=(r,g)=>{const q=new THREE.IcosahedronGeometry(r,4),p=q.attributes.position,v=V(),k=R()*50;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=v.clone().normalize(),n=Math.abs(Math.sin(a.x*5.1+k+Math.sin(a.y*4.3+k)*2))*Math.abs(Math.sin(a.z*6.7-k+a.y*3.1))+.5*Math.abs(Math.sin(a.y*11+a.x*9+k*2));v.multiplyScalar(.8+.2*n);p.setXYZ(i,v.x,v.y,v.z)}q.computeVertexNormals();teint(q,'#efece3');return add(q,mate,0,0,0,g)};
const CB={x:5.32,z:7.98};{const g=groupe(CB.x,0,CB.z);tour([[0,.03],[.3,.03],[.31,0],[.33,.03],[.41,1.05],[.43,1.07],[.41,1.09],[.385,1.05],[.31,.06],[0,.06]],40,0,0,0,'#4a4d52',g,lisse);for(let i=0;i<5;i++){const a=i*2.4,m=papier(.13+R()*.03,g);m.position.set(Math.cos(a)*.17,.5+i*.09,Math.sin(a)*.17);m.rotation.set(i,i*2,0)}const e=feuille('lettre',.5,.3,.06,.93,.05,.5,g);e.rotation.set(-1.1,.3,.6);post(CB.x,CB.z,.34,1.1)}
{const X=K.XL;bo(.09,.2,.17,.03,X+.1,1.06,1.85,'#f4f2ec',scene,lisse);fil([[X+.13,1.0,1.85],[X+.2,.5,1.87],[X+.17,.07,1.95],[X+.35,.022,2.3],[X+.62,.022,2.2],[X+.5,.022,1.85],[X+.3,.022,2.05],[X+.42,.022,2.6],[X+.75,.025,2.75]],.016,'#f0eee8');bo(.05,.03,.13,.01,X+.77,.03,2.82,'#f4f2ec',scene,lisse)}
{const x=-2.32,z=-6.42;let y=0;for(const[c,h,r]of[['#2f4a56',.055,.08],['#c9bfa6',.04,-.05],['#8f3b30',.07,.12],['#e4dfd2',.035,-.12]]){bo(.8,h,1.06,.008,x,y+h/2,z,c).rotation.y=r;y+=h}feuille('mag',.8,1.06,x+.01,y+.006,z+.01,-.18)}
feuille('ouvert',1.5,.99,K.TX-.78,K.TY+.008,K.TZ-.42,.16);
// --- chambre : livres en guise de table de nuit, verre, chargeur, réveil sur l'étagère, chaussons
{const x=4.42,z=-20.5;let y=0;for(const[c,h,w,d,r]of[['#1f3b4a',.13,.62,.84,.1],['#d8cfb9',.09,.58,.8,-.16],['#7c2e2a',.11,.55,.76,.05]]){bo(w,h,d,.012,x,y+h/2,z,c).rotation.y=r;bo(w-.03,h-.035,d-.03,.004,x+.018,y+h/2,z+.004,'#ece5d4').rotation.y=r;y+=h}const l=feuille('livre',.5,.72,x-.02,y+.052,z,.3);bo(.5,.045,.72,.006,x-.02,y+.024,z,'#e9e2d0').rotation.y=.3;
 const v=C.cup(.13,.34,glassy,.014);v.position.set(x+.13,y+.225,z-.14);const e=add(new THREE.CylinderGeometry(.108,.1,.17,24),new THREE.MeshPhysicalMaterial({color:'#cfe0e4',transparent:true,opacity:.4,roughness:.04}),x+.13,y+.15,z-.14);e.castShadow=false;post(x,z,.34,.45);
 fil([[K.BR-.05,1.02,-21.4],[K.BR-.12,.6,-21.38],[K.BR-.16,.1,-21.3],[4.85,.022,-21.15],[4.5,.022,-21.3],[4.2,.022,-21.05],[4.55,.022,-20.95],[4.8,.1,-20.75],[4.62,y+.04,-20.62]],.016,'#f0eee8');bo(.09,.17,.17,.03,K.BR-.06,1.06,-21.4,'#f4f2ec',scene,lisse)}
const led=document.createElement('canvas');led.width=128;led.height=48;const ledT=new THREE.CanvasTexture(led);ledT.colorSpace=THREE.SRGBColorSpace;const ledM=c=>new THREE.MeshBasicMaterial({map:ledT,color:c,toneMapped:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
{const g=groupe(3.98,3.15,-12.62,-2.35);bo(.62,.3,.26,.05,0,.16,0,'#1b1b1e',g,lisse);bo(.5,.2,.01,.01,0,.165,.128,'#0a0a0b',g,lisse);const l=new THREE.Mesh(new THREE.PlaneGeometry(.44,.165),ledM(new THREE.Color(1.6,.12,.06)));l.position.set(0,.165,.136);g.add(l)}
{const l=new THREE.Mesh(new THREE.PlaneGeometry(.36,.135),ledM(new THREE.Color(.25,1.5,.75)));l.position.set(-10.72,7.12,K.KZ0+1.2+.688);scene.add(l)}
for(const[x,z,r]of[[1.55,-20.32,-1.35],[2.02,-20.45,-1.7]]){const s=C.mkShoe(x,0,z,r,'#c9a9a0','#efe9dc','slide');s.scale.setScalar(.86)}
// --- cuisine : calendrier sur le frigo, torchon à la poignée, balai et pelle, herbe à chat
{const o=colle(add(new THREE.PlaneGeometry(.62,.85),mate,-10.86,2.86,K.KZ0+2.352),'mois');o.castShadow=false;for(const s of[-1,1])cy(.045,.045,.03,14,-10.86+s*.2,3.24,K.KZ0+2.365,'#c8322b',scene,lisse).rotation.x=PI/2}
if(LG.torchon){const m=add(etoffe('torchon'),M.torchon,K.cF+.012,3.2,3.56);m.scale.setScalar(.74);m.rotation.y=PI/2;mobiles.push(m);m.userData.r='k'}
{const x=-9.36,z=7.62,g=groupe(x,0,z,.5);const m=cy(.045,.045,5.0,12,0,2.95,-.02,'#b98a55',g);bo(1.25,.16,.2,.05,0,.44,.02,'#b23b2e',g,lisse);for(let i=0;i<38;i++){const u=i/37-.5,q=cy(.012,.02,.4,5,u*1.18,.2,.02+(i%3-1)*.06,i%2?'#c9b48a':'#bba476',g);q.rotation.set((i%3-1)*.16,0,-u*.32)}g.rotation.set(-.075,.5,.05,'YXZ');
 const p=groupe(x-.52,0,z+.12,.2);const pl=tour([[0,0],[.42,0],[.45,.03],[.45,.2],[.43,.2],[.42,.05],[0,.03]],4,0,.56,0,'#33666b',p,lisse);pl.rotation.set(PI/2-.1,PI/4,0,'XYZ');cy(.04,.05,.6,10,0,1.22,.0,'#33666b',p,lisse)}
const HC={x:-11.62,z:7.5,h:.62,f:0,s:0},herbe=(()=>{const g=groupe(HC.x,0,HC.z);tour([[0,.02],[.36,.02],[.39,.05],[.4,.075],[.38,.075],[.35,.045],[0,.045]],36,0,0,0,'#b5603c',g);tour([[0,.05],[.22,.05],[.3,.42],[.33,.42],[.33,.5],[.29,.5],[.27,.43],[.2,.08],[0,.08]],36,0,0,0,'#c26a45',g);cy(.275,.275,.02,28,0,.445,0,'#3a2a1f',g);post(HC.x,HC.z,.24,.5);
 // brins : chacun sa courbure ; ceux du bord sont mangés
 const n=150,q=4,P=[],U=[],I=[],B=[];for(let i=0;i<n;i++){const a=i*2.39996,r=.24*Math.sqrt(i/n),x=Math.cos(a)*r,z=Math.sin(a)*r,l=.78+R()*.5,ph=R()*6.28,w=.011+R()*.008,pe=.1+r*1.6+R()*.24,o=P.length/3,dx=Math.cos(a+R()*1.1-.5),dz=Math.sin(a+R()*1.1-.5);B.push([x,z,l,pe,dx,dz,w,ph,0]);for(let j=0;j<=q;j++){P.push(0,0,0,0,0,0);const[u,v]=sw(['#6f9a3e','#86ac4b','#5d8a37','#93b456'][i%4]);U.push(u,v,u,v);if(j<q){const k=o+j*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}}
 const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));e.setIndex(I);const m=new THREE.Mesh(e,std('#fff',{map:atlas,side:2,roughness:.6,envMapIntensity:.6}));m.position.set(HC.x,.45,HC.z);m.castShadow=m.receiveShadow=true;m.userData.r='k';scene.add(m);mobiles.push(m);
 const pousse=t=>{const p=e.attributes.position;B.forEach(([x,z,l,pe,dx,dz,w,ph,c],i)=>{const L=HC.h*l*(1-c),s=HC.s*Math.sin(t*17+ph);for(let j=0;j<=q;j++){const u=j/q,b=pe*u*u*L*1.5+s*u*u*.12,k=(i*(q+1)+j)*2,W_=w*(1-u*.82);p.setXYZ(k,x+dx*b-dz*W_,L*u*(1-.12*u*pe),z+dz*b+dx*W_);p.setXYZ(k+1,x+dx*b+dz*W_,L*u*(1-.12*u*pe),z+dz*b-dx*W_)}});p.needsUpdate=true;e.computeVertexNormals()};
 return{m,B,pousse}})();
// --- entrée : paillasson, parapluie ; salle de bain : tapis, corbeille à linge, dentifrice, savon
{const o=colle(add(new THREE.PlaneGeometry(2.6,1.55),std('#fff',{map:atlas,bumpMap:atlas,bumpScale:2.2,roughness:1,envMapIntensity:.25}),-24.92,.052,6.1),'tapis');o.rotation.set(-PI/2,0,PI/2+.03);bo(1.56,.045,2.62,.012,-24.92,.024,6.1,'#5a4632').rotation.y=.03}
{const g=groupe(-21.32,0,7.72);const m=cy(.03,.03,3.1,10,0,1.75,0,'#26262a',g,lisse),t=new THREE.CylinderGeometry(.1,.035,2.0,18,8,false),p=t.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),k=1+.34*Math.sin(a*8+y*2.2);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}t.computeVertexNormals();teint(add(t,mate,0,1.55,0,g),'#22405c');cy(.045,.03,.1,12,0,.17,0,'#c9c6bd',g,lisse);fil([[0,3.25,0],[0,3.42,0],[.03,3.52,0],[.12,3.56,0],[.2,3.5,0],[.22,3.38,0]],.045,'#7a4a28',g,lisse,24);cy(.112,.112,.05,18,0,2.1,0,'#1b3148',g);g.rotation.set(.12,.4,.05,'YXZ')}
{const T=C.photo('cotele',3,7),m=std('#cdd6d2',{map:T,bumpMap:C.photo('cotele',3,7,false),bumpScale:1.8,roughness:1,envMapIntensity:.3}),o=add(new C.RoundedBoxGeometry(2.3,.075,1.4,3,.035),m,-19.35,.038,-.52);o.rotation.y=.09}
const PN={x:-19.5,z:-2.72,niv:0,L:[]};{const g=groupe(PN.x,0,PN.z);for(let j=0;j<14;j++)teint(add(new THREE.TorusGeometry(.62+.012*j,.066,6,34).rotateX(PI/2),mate,0,.06+j*.119,0,g),j%2?'#c19a63':'#b28a54');for(let i=0;i<20;i++){const a=i/20*6.283,q=cy(.02,.02,1.66,5,Math.cos(a)*.75,.83,Math.sin(a)*.75,'#a07a48',g);q.rotation.set(Math.sin(a)*.1,0,-Math.cos(a)*.1)}teint(add(new THREE.TorusGeometry(.79,.08,8,40).rotateX(PI/2),mate,0,1.7,0,g),'#a57d49');cy(.6,.6,.02,28,0,.03,0,'#7d5d35',g);for(const s of[-1,1])teint(add(new THREE.TorusGeometry(.16,.035,6,18,PI),mate,s*.8,1.68,0,g),'#a57d49').rotation.y=PI/2;solid(PN.x-.66,PN.x+.66,0,1.7,PN.z-.66,PN.z+.66);
 if(LG.tas)for(const[c,s,y,r]of[['#cfc8ba',1.3,.12,0],['#7f93a8',1.36,.62,2.1],['#d8cdb8',1.34,1.0,4.2]]){const ge=etoffe('tas',1),pp=ge.attributes.position;for(let i=0;i<pp.count;i++){const X=pp.getX(i)*s,Z=pp.getZ(i)*s,q=hyp(X,Z),k=q>.5?(.5+.07*(1-Math.exp(-(q-.5)*4)))/q:1;pp.setXYZ(i,X*k,pp.getY(i)*s*.8,Z*k)}ge.computeVertexNormals();const m=add(ge,toile(c,null,3),PN.x,y,PN.z);m.rotation.y=r;m.visible=false;const q=new THREE.Group();q.add(m);m.position.set(PN.x,y,PN.z);scene.add(q);q.userData.r='d';mobiles.push(q);PN.L.push(m)}}
{const x=K.VX-.3,z=K.BZM+.24,y=K.VY;const g=groupe(x,y+.075,z,.5);const t=new THREE.CylinderGeometry(.062,.062,.52,18,6),p=t.attributes.position;for(let i=0;i<p.count;i++){const u=p.getY(i)/.52+.5;p.setZ(i,p.getZ(i)*lerp(.12,1,smoothstep(u,0,.85)));p.setX(i,p.getX(i)*lerp(1.45,1,u))}t.computeVertexNormals();const m=teint(add(t,lisse,0,0,0,g),'#f2f1ee');m.rotation.z=PI/2;const e=colle(add(new THREE.PlaneGeometry(.36,.09),lisse,.01,.063,0,g),'dent');e.rotation.x=-PI/2;const b=cy(.05,.055,.12,16,-.31,0,0,'#2c6fb0',g,lisse);b.rotation.z=PI/2;
 const s=groupe(x+1.02,y+.02,z+.02,.3);tour([[0,.0],[.17,.0],[.2,.03],[.21,.05],[.19,.05],[.16,.02],[0,.02]],28,0,0,0,'#e9e6dd',s,lisse).scale.z=.75;bo(.25,.075,.16,.036,0,.055,0,'#d9e3c4',s,lisse)}

/* ---------- 4. Usures : une planche de seize marques, posées à fleur du sol, des murs et des meubles ---------- */
const usT=tex(1024,1024,(c,w)=>{c.clearRect(0,0,w,w);const case_=(i,f)=>{c.save();c.translate(i%4*256,(i>>2)*256);c.beginPath();c.rect(4,4,248,248);c.clip();f();c.restore()},rg=(x,y,r,a,b)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,256,256)};c.lineCap='round';
 case_(0,()=>{for(let i=0;i<26;i++){const x=40+R()*170,y=30+R()*150,l=20+R()*70,a=.35+R()*.3;for(let k=0;k<2+R()*3;k++){c.strokeStyle=`rgba(228,194,142,${.1+R()*.26})`;c.lineWidth=.6+R()*.9;c.beginPath();c.moveTo(x+k*6,y);c.quadraticCurveTo(x+k*6+l*a*.5+3,y+l*.5,x+k*6+l*a,y+l);c.stroke()}}});
 case_(1,()=>{for(let i=0;i<9;i++){const r=52+i*15+R()*8,a=.5+R()*.9;c.strokeStyle=`rgba(${R()<.4?'60,36,20':'232,202,152'},${.16+R()*.32})`;c.lineWidth=1+R()*2.4;c.beginPath();c.arc(20,230,r,-a-.35,-.12+R()*.1);c.stroke()}});
 case_(2,()=>{rg(128,128,120,'rgba(222,190,142,.34)','rgba(222,190,142,0)');for(let i=0;i<260;i++){c.fillStyle=`rgba(240,214,170,${R()*.12})`;const a=R()*6.3,r=Math.sqrt(R())*104;c.fillRect(128+Math.cos(a)*r,128+Math.sin(a)*r,1+R()*3,6+R()*26)}});
 case_(3,()=>{for(let i=0;i<15;i++){const x=16+R()*190,y=60+R()*150;c.strokeStyle=`rgba(38,32,28,${.14+R()*.34})`;c.lineWidth=1.4+R()*3.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12+R()*18,y-3+R()*6,x+20+R()*44,y-6+R()*16);c.stroke()}});
 case_(4,()=>{rg(128,128,116,'rgba(96,80,60,.32)','rgba(96,80,60,0)');for(let i=0;i<30;i++){const a=R()*6.3,r=34+R()*46,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;c.save();c.translate(x,y);c.rotate(R()*3);c.fillStyle=`rgba(88,72,54,${.05+R()*.1})`;c.beginPath();c.ellipse(0,0,7,10,0,0,7);c.fill();c.restore()}});
 case_(5,()=>{for(let i=0;i<9;i++){const x=40+R()*176,y=30+R()*196,r=4+R()*R()*17,k=5+R()*4|0,f=(q,s)=>{c.fillStyle=s;c.beginPath();for(let j=0;j<=k;j++){const a=j/k*6.283,z=r*q*(.6+.55*Math.abs(Math.sin(a*3+i*2)));c[j?'lineTo':'moveTo'](x+Math.cos(a)*z,y+Math.sin(a)*z*1.3)}c.fill()};f(1.18,'rgba(250,246,236,.75)');f(1,R()<.5?'rgba(150,118,82,.92)':'rgba(186,178,160,.95)')}});
 case_(6,()=>{const br=(x,y,a,l,w)=>{c.strokeStyle=`rgba(70,60,50,${.3+w*.16})`;c.lineWidth=w;c.beginPath();c.moveTo(x,y);for(let i=0;i<l;i++){a+=(R()-.5)*.8;x+=Math.cos(a)*7;y+=Math.sin(a)*7;c.lineTo(x,y);if(w>.8&&R()<.09)br(x,y,a+(R()<.5?-1:1)*.9,l*.35,w*.55)}c.stroke()};br(18,24,.85,36,1.7);c.beginPath()});
 case_(7,()=>{for(const[x,y,r,o]of[[100,110,74,.34],[152,146,74,.2]]){c.strokeStyle=`rgba(72,40,16,${o})`;c.lineWidth=5;c.beginPath();c.arc(x,y,r,.4,5.7);c.stroke();c.lineWidth=2;c.strokeStyle=`rgba(60,30,10,${o*1.2})`;c.beginPath();c.arc(x,y,r-3,0,6.3);c.stroke()}});
 case_(8,()=>{for(let i=0;i<150;i++){const x=20+R()*216,y=20+R()*216;c.fillStyle=`rgba(246,246,240,${.1+R()*.4})`;c.beginPath();c.arc(x,y,.8+R()*3.4,0,7);c.fill()}for(let i=0;i<14;i++){const x=30+R()*200,y=20+R()*90;c.strokeStyle=`rgba(244,244,238,${.08+R()*.2})`;c.lineWidth=1+R()*2;c.beginPath();c.moveTo(x,y);c.lineTo(x+R()*3,y+40+R()*110);c.stroke()}});
 case_(9,()=>{for(const[x,l,a]of[[110,190,.5],[132,120,.34],[156,70,.28]]){const g=c.createLinearGradient(0,20,0,20+l);g.addColorStop(0,`rgba(140,74,30,${a})`);g.addColorStop(1,'rgba(150,90,44,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-5,20);c.quadraticCurveTo(x-2,20+l*.5,x,20+l);c.quadraticCurveTo(x+3,20+l*.5,x+5,20);c.fill()}});
 case_(10,()=>{for(let i=0;i<90;i++){const a=R()*6.3,r=R()*R()*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r*.8,q=1.2+R()*3;c.fillStyle='rgba(40,26,14,.28)';c.beginPath();c.arc(x+1.2,y+1.4,q,0,7);c.fill();c.fillStyle=['#c99b5e','#b98446','#dcb982','#8f5f31'][i%4];c.beginPath();c.ellipse(x,y,q,q*.7,R()*3,0,7);c.fill()}});
 case_(11,()=>{for(let i=0;i<120;i++){const x=128+(R()+R()-1)*110,y=250-R()*R()*230,q=.8+R()*3.2;c.fillStyle=`rgba(150,104,44,${.12+R()*.3})`;c.beginPath();c.arc(x,y,q,0,7);c.fill();if(q>2.8){c.fillRect(x-.6,y,1.2,8+R()*26)}}});
 case_(12,()=>{for(const[x,y,r]of[[120,110,86],[160,150,58],[84,150,44]]){const g=c.createRadialGradient(x,y,r*.5,x,y,r);g.addColorStop(0,'rgba(170,130,76,.1)');g.addColorStop(.86,'rgba(160,116,62,.2)');g.addColorStop(.95,'rgba(134,92,46,.42)');g.addColorStop(1,'rgba(134,92,46,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}});
 case_(13,()=>{for(let i=0;i<11;i++){const x=46+R()*164,y=46+R()*164,r=9+R()*R()*30,k=R()*9;c.beginPath();for(let a=0;a<=6.3;a+=.2){const q=r*(1+.22*Math.sin(a*2+k)+.13*Math.sin(a*5+k*2));c[a?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q*.8)}c.fillStyle=`rgba(214,218,216,${.03+R()*.05})`;c.fill();c.strokeStyle=`rgba(224,228,226,${.05+R()*.09})`;c.lineWidth=1.4+R()*1.6;c.stroke()}for(let i=0;i<40;i++){c.fillStyle=`rgba(224,228,226,${.05+R()*.12})`;c.beginPath();c.arc(20+R()*216,20+R()*216,.8+R()*1.8,0,7);c.fill()}});
 case_(14,()=>{for(let i=0;i<1100;i++){const y=250-R()*R()*150;c.fillStyle=`rgba(188,182,170,${.05+R()*.17})`;c.fillRect(R()*256,y,1+R()*5,1+R()*2)}for(let i=0;i<26;i++){c.strokeStyle='rgba(168,162,150,.28)';c.lineWidth=.8;const x=R()*240,y=190+R()*56;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+R()*18,y-R()*12,x+R()*30,y+R()*6);c.stroke()}});
 case_(15,()=>{for(let i=0;i<7;i++){const x=70+(i%2)*84+R()*10,y=236-i*32;c.fillStyle=`rgba(206,200,186,${.34-i*.035})`;c.beginPath();c.ellipse(x,y,11,9,0,0,7);c.fill();for(let k=-1.5;k<2;k++){c.beginPath();c.ellipse(x+k*6.6,y-13+Math.abs(k)*2.6,3.6,4.6,0,0,7);c.fill()}}})});
usT.wrapS=usT.wrapT=THREE.ClampToEdgeWrapping;
{const uM=std('#fff',{map:usT,vertexColors:true,transparent:true,depthWrite:false,roughness:.8,envMapIntensity:.3,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),A={},k=K;
 // case, face (y : sol ou dessus de meuble ; x+ x- z+ z- : mur qui regarde de ce côté), centre, taille, angle, force
 const p=(r,i,f,x,y,z,w,h,a=0,o=1)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let q=0;q<4;q++)u.setXY(q,(i%4+.012+u.getX(q)*.976)/4,1-((i>>2)+.012+(1-u.getY(q))*.976)/4);g.rotateZ(a);if(f=='y')g.rotateX(-PI/2);else if(f=='x+')g.rotateY(PI/2);else if(f=='x-')g.rotateY(-PI/2);else if(f=='z-')g.rotateY(PI);const e=.006;g.translate(x+(f=='x+'?e:f=='x-'?-e:0),y+(f=='y'?e:0),z+(f=='z+'?e:f=='z-'?-e:0));g.setAttribute('color',new THREE.Float32BufferAttribute([1,1,1,o,1,1,1,o,1,1,1,o,1,1,1,o],4));(A[r]=A[r]||[]).push(g)};
 // salon : la chaise du bureau a tourné mille fois, les départs au galop, les passages où le vernis s'en va
 p('s',1,'y',2.2,0,7.3,2.6,2.6,.5,.9);p('s',1,'y',3.2,0,6.4,2.2,2.2,2.4,.7);p('s',0,'y',-4.35,0,2.1,1.5,2.1,.2,.8);p('s',0,'y',-6.2,0,-5.4,1.9,2.3,2.9,.75);p('s',0,'y',-7.0,0,5.9,2,2,1.6,.7);p('s',0,'y',.9,0,-4.1,1.7,1.7,1.1,.55);p('s',2,'y',-6.4,0,-5.6,3.2,4.4,0,.8);p('s',2,'y',-7.2,0,5.9,4.2,3,0,.75);p('s',2,'y',-5.9,0,.6,3.2,6.4,0,.6);p('s',2,'y',2.4,0,-.1,5.4,1.7,0,.5);
 for(const[x,z,w]of[[-3.7,-6.86,2.2],[-.6,8.96,3.4]])p('s',14,'y',x,0,z,w,.5,0,.8);
 p('s',3,'x+',k.XL+.09,.4,-3.2,1.7,.55,0,.8);p('s',3,'x+',k.XL+.09,.36,1.1,2,.6,0,.7);p('s',3,'z+',-2.6,.42,k.WALLZ+.09,1.2,.5,0,.7);p('s',5,'z+',-4.34,1.5,k.WALLZ+.1,.42,1.5,.1,.9);p('s',5,'x+',k.XL+.1,1.1,4.02,.42,1.3,0,.85);p('s',4,'z+',k.DX1+.95,4.5,k.WALLZ+.005,1.25,1.35,0,.75);p('s',4,'z-',-2.98,4.6,k.ZW-.005,.9,1.1,0,.6);
 p('s',6,'x+',k.XL,8.9,3.6,2.1,2.1,-.5,.8);p('s',6,'z+',-3.6,9.4,k.WALLZ,1.7,1.7,.9,.7);p('s',12,'z-',-3.8,3.9,k.ZW,1.2,1.2,.4,.5);
 p('s',7,'y',k.TX+.55,k.TY,k.TZ+.5,.52,.52,0,.95);p('s',7,'y',k.TX-1.15,k.TY,k.TZ+.52,.5,.5,2,.7);p('s',0,'y',k.TX+.6,k.TY,k.TZ-.1,.9,.7,1.4,.6);
 // chambre
 p('b',2,'y',-5.9,0,-12.6,3,5.6,0,.7);p('b',0,'y',-4.1,0,-15.6,1.5,2.2,1.3,.8);p('b',2,'y',.8,0,-11.8,3.6,1.8,0,.5);p('b',0,'y',-6.1,0,-8.7,1.6,2.3,.2,.7);p('b',3,'x+',k.XL+.09,.42,-15.5,1.9,.55,0,.75);p('b',5,'z-',-4.34,1.3,k.ZI-.1,.42,1.4,0,.85);p('b',14,'y',-7.9,0,-23.4,1.6,.7,0,.8);p('b',14,'y',-1.3,0,-23.55,2.2,.5,0,.7);p('b',6,'z+',-.6,9.7,k.ZB,1.9,1.9,.2,.75);p('b',9,'z+',.42,.9,k.ZB+.36,.3,.7,0,.6);
 // cuisine : gras au-dessus de la plaque, eau séchée près des gamelles, sol lustré devant l'évier
 p('k',11,'z+',-14.05,4.35,k.KZ0+.032,1.9,1.7,0,.95);p('k',13,'y',-15.6,0,5.75,2,1.5,.3,.9);p('k',2,'y',-14.1,0,4.1,2.6,1.9,0,.34);p('k',3,'z+',-13.9,.3,2.5,1.6,.5,0,.6);p('k',3,'x-',k.XK-.09,.42,1.6,1.3,.5,0,.6);p('k',4,'x-',k.XK-.1,3.9,4.12,.6,1.4,0,.6);p('k',5,'x-',k.XK-.1,1.2,4.05,.42,1.3,0,.8);p('k',14,'y',-16.3,0,7.72,2.2,.5,0,.8);p('k',10,'y',-12.72,k.CY,2.42,.34,.3,1,.8);
 // entrée : traces de semelles, coups dans la plinthe
 p('h',3,'y',-23.2,0,5.7,2.2,1.6,.2,.6);p('h',13,'y',-23.6,0,6.4,1.7,1.4,1,.5);p('h',3,'z-',-24.6,.4,k.HZ1-.09,1.5,.55,0,.8);p('h',3,'z+',-20.6,.4,k.HZ0+.09,2,.55,0,.7);p('h',4,'z+',-22.4,4.2,k.HZ0+.005,.9,1.1,0,.5);p('h',5,'x+',k.HX1-.0,1.4,7.86,.36,1.2,0,.0);p('h',14,'y',-25.3,0,7.75,1.1,.55,0,.9);p('h',6,'z+',-19.6,8.6,k.HZ0,1.5,1.5,-.3,.6);
 // salle de bain : calcaire, rouille au bas du sèche-serviettes, poils et empreintes près de la litière
 p('d',8,'z+',k.VX+.9,4.05,k.BZM+.006,.9,.7,0,.75);p('d',8,'x-',k.HX1-.006,5.0,2.3,1.6,2.6,0,.6);p('d',8,'z-',-19.4,4.6,k.BZT-.006,1.7,3,0,.6);p('d',9,'x-',k.HX1-.13,1.5,-2.86,.16,.44,0,.8);p('d',15,'y',-24.3,0,-.55,1.2,1.6,-.35,.9);p('d',13,'y',-22.0,0,-.7,2,1.2,0,.6);p('d',14,'y',-25.7,0,1.6,.45,2.8,0,.7);p('d',9,'z+',k.VX+.17,3.14,k.BZM+1.805,.2,.34,0,.4);
 for(const r in A){const m=new THREE.Mesh(C.mergeGeometries(A[r]),uM);m.receiveShadow=true;m.renderOrder=1;scene.add(m)}}

/* ---------- 5. Le désordre : chaque chose a sa place, son heure, et une raison d'être là ---------- */
const D={},desordre=(id,r,x,y,z,ray,f,o={})=>{const g=new THREE.Group();g.position.set(x,y,z);const q=new THREE.Group();q.position.copy(g.position);g.position.set(0,0,0);q.add(g);q.userData.r=r;scene.add(q);f?.(g);if(o.fond!==0)fond(g);g.visible=false;mobiles.push(q);return D[id]={id,r,g,q,x,y,z,ray,p:0,v:0,t:0,...o}};
const linge=(id,n,r,x,z,ry,mat,o={})=>{if(!LG[n])return;const d=desordre(id,r,x,0,z,1.2,g=>{const m=new THREE.Mesh(etoffe(n,1),mat);m.castShadow=m.receiveShadow=true;m.rotation.y=ry;m.scale.setScalar(o.ech||1);g.add(m)},{fond:0,linge:1,sol:1,...o});d.m=d.g.children[0];d.y0=LG[n].P;d.eb=new Float32Array(d.y0.length/3);d.co=Math.cos(ry);d.si=Math.sin(ry);d.k=o.ech||1;d.h=0;for(let i=1;i<d.y0.length;i+=3)d.h=Math.max(d.h,d.y0[i]*d.k);return d};
linge('maillot','maillot','b',-.95,-12.05,.7,M.maillot,{qui:0});linge('jean','jean','b',-1.35,-20.75,2.1,M.jean,{qui:1});linge('pull','pull','b',-4.55,-13.6,.35,M.pull,{qui:1,ech:.8});linge('serviette','serviette','d',-19.25,-.85,1.1,M.serviette);
// évier : la vaisselle s'empile, chaque pièce part à son tour quand quelqu'un la lave
const EV=K.EV,ex=(EV.x0+EV.x1)/2,ez=(EV.z0+EV.z1)/2,by=EV.y+.02,assi=[[0,0],[.24,0],[.4,.045],[.41,.06],[.39,.06],[.23,.02],[0,.02]];
desordre('v1','k',ex-.12,by,ez+.1,.6,g=>{for(let i=0;i<3;i++){const a=tour(assi,44,.01*i,.03+i*.036,0,i==1?'#dfe4e2':'#f0ede5',g,lisse);a.rotation.z=.03*i}const t=bo(.34,.012,.03,.004,.02,.15,.05,'#c9ccce',g,lisse);t.rotation.y=.6;cy(.12,.1,.012,14,-.1,.135,-.1,'#a4522f',g).scale.x=1.5},{lot:'evier'});
desordre('v2','k',ex+.36,by,ez-.36,.5,g=>{tour([[0,0],[.12,0],[.24,.12],[.28,.25],[.265,.25],[.22,.12],[.1,.02],[0,.02]],40,0,.03,0,'#d8a24a',g,lisse).rotation.z=.12;const q=fil([[.05,.1,0],[.16,.32,.05],[.3,.52,.1]],.014,'#c9ccce',g,lisse,14)},{lot:'evier'});
desordre('v3','k',ex-.36,by,ez-.34,.5,g=>{const v=C.cup(.13,.36,glassy,.016);g.add(v);v.position.set(0,.2,0);v.rotation.z=.2},{lot:'evier'});
desordre('v4','k',ex+.22,by,ez+.32,.6,g=>{const p=tour([[0,0],[.29,0],[.3,.02],[.3,.33],[.315,.34],[.28,.34],[.28,.03],[0,.03]],44,0,.04,0,'#aeb1b3',g,inox);bo(.62,.05,.07,.02,.55,.31,0,'#17171a',g).rotation.z=.1;g.rotation.set(.12,.75,.05)},{lot:'evier'});
desordre('v5','k',ex-.02,by+.17,ez+.02,.5,g=>{const v=C.cup(.15,.34,porc,.02);g.add(v);v.position.set(0,.09,0);v.rotation.set(.1,0,PI/2-.25)},{lot:'evier'});
desordre('casserole','k',-14.12,K.CY+.042,1.86,.6,g=>{tour([[0,0],[.31,0],[.32,.02],[.32,.36],[.335,.37],[.3,.37],[.3,.03],[0,.03]],44,0,0,0,'#aeb1b3',g,inox);bo(.7,.05,.075,.02,.62,.32,0,'#17171a',g);cy(.295,.295,.01,30,0,.2,0,'#c2602a',g,lisse);const w=cy(.022,.03,.95,8,.12,.5,.06,'#b98a55',g);w.rotation.set(.35,0,-.62);g.rotation.y=-.5});
desordre('miettes','k',-15.75,K.CY,4.18,.5,g=>{for(let i=0;i<34;i++){const a=R()*6.3,r=R()*R()*.34,q=.008+R()*.02;const m=teint(add(new THREE.IcosahedronGeometry(q,0),mate,Math.cos(a)*r,q*.6,Math.sin(a)*r*.7,g),['#c99b5e','#b98446','#dcb982','#8f5f31'][i%4]);m.rotation.set(i,i,0)}});
// chaussures de chacun, à sa place quand il est là
for(const[i,x,a,c,s]of[[0,-20.62,1.52,'#33363c','#e7e3da'],[1,-19.2,1.62,'#8c2f3a','#efe9dc']])desordre('pas'+i,'h',x,0,6.92,.7,g=>{for(const k of[-1,1]){const o=C.mkShoe(0,0,0,a+k*.09+(k<0&&i?.5:0),c,s,'snk');scene.remove(o);o.position.set(k*.27,0,k<0&&i?-.1:0);o.traverse(m=>{if(m.isMesh){teint(m,'#'+m.material.color.getHexString());m.material=mateD}});g.add(o)}},{qui:i});
desordre('courrier','s',5.52,K.DY+.02,5.52,.5,g=>{for(let i=0;i<4;i++){const y=.012+i*.014;bo(.5,.01,.3,.002,.02*(i%2),y,0,'#e8e3d6',g).rotation.y=(i-1.5)*.13}const f=feuille('lettre',.5,.3,0,.064,0,.2,g);f.rotation.set(-PI/2,0,.2)});
// vraies choses à pousser, à casser ou à emporter
const chose=(m,sh,ma,h,o)=>{const d=thing(m,sh,ma,h,o);if(o.kd)d.kd=o.kd;return d},gp=()=>{const g=new THREE.Group();scene.add(g);return g};
const dTa=(()=>{const g=gp(),m=C.cup(.14,.28,std('#e3ded2',{roughness:.22,side:2}),.018);g.add(m);teint(add(new THREE.TorusGeometry(.085,.022,8,18,PI*1.1),lisse,-.14,.01,0,g),'#e3ded2').rotation.z=PI/2-.15;const c=teint(add(new THREE.CircleGeometry(.112,24),lisse,0,-.075,0,g),'#2c170b');c.rotation.x=-PI/2;return chose(g,shapes.cyl(.14,.28),.16,[K.TX+.28,K.TY+.155,K.TZ+.42],{brk:7,mat:[porc],n:11,kd:'porc',pr:{p:'table',s:[K.TX-.5,K.TZ+.1],e:[.15,1]}})})();
const dBo=(()=>{const g=gp(),m=tour([[0,-.13],[.17,-.13],[.3,-.02],[.37,.13],[.355,.13],[.28,-.01],[.15,-.105],[0,-.105]],40,0,0,0,'#4f7480',g,lisse);m.material=lisse;for(let i=0;i<16;i++){const a=i*2.4,r=.2*Math.sqrt(R()),q=teint(add(new THREE.CylinderGeometry(.075,.075,.012,9),mate,Math.cos(a)*r,-.07+.05*R(),Math.sin(a)*r,g),['#e0b04e','#d49f3f','#e8c069'][i%3]);q.rotation.set(R()*1.4-.7,R()*3,R()*1.4-.7)}fond(g);return chose(g,shapes.cyl(.37,.26),.3,[K.TX-.72,K.TY+.145,K.TZ+.4],{brk:8.5,mat:[porc],n:13,kd:'porc',pr:{p:'table',s:[K.TX+.1,K.TZ],e:[-.2,1]}})})();
const dVb=(()=>{const g=gp(),m=C.cup(.13,.4,glassy,.015);g.add(m);return chose(g,shapes.cyl(.13,.4),.13,[4.28,K.DY+.225,5.72],{brk:6,mat:[glassy],n:12,kd:'verre',pr:{p:'desk',s:[4.6,6.62],e:[-1,.1]}})})();
const dPa=[[4.75,7.35],[3.3,8.35]].map(([x,z])=>{const g=gp();papier(.15,g);const d=chose(g,new C.CANNON.Sphere(.125),.02,[x,.14,z],{kd:'papier'});d.toy=1;return d});
const dCh=LG.chaussette?(()=>{const g=gp(),m=new THREE.Mesh(etoffe('chaussette'),M.chaussette);m.castShadow=m.receiveShadow=true;m.position.y=-.055;g.add(m);const d=chose(g,shapes.box(.4,.055,.42),.05,[-4.75,.07,5.0],{kd:'peluche',q:.8});d.toy=1;return d})():null;
const CH={tasse:dTa,bol:dBo,verreB:dVb,papier0:dPa[0],papier1:dPa[1]};
// absente : le modèle est caché et le corps sorti du monde ; gone très négatif, pour que rien ne la rappelle toute seule
const ote=d=>{if(d.gone)return;d.gone=-1e9;d.mesh.visible=false;W.removeBody(d.b);if(S.hold==d)S.hold=null},rend=d=>{if(d.gone>=0)return;C.restore(d)};
for(const k in CH){const d=CH[k];D[k]={id:k,r:'s',d,get x(){return d.b.position.x},get y(){return d.b.position.y},get z(){return d.b.position.z},ray:.45,get p(){return d.gone<0?0:1},set p(v){v?rend(d):ote(d)},v:1,t:0}}

/* ---------- 6. Ce que l'heure laisse attendre ---------- */
const J=(k,i=0)=>C.jourR(k+40,i),semaine=()=>(globalThis.__j??new Date().getDay());
const prevu=h=>{const j=semaine(),tr=j>0&&j<6,soir=h>=20.4||h<1,lave=J(5)<.55,P={};
 P.maillot=C.dodo(0)||h<9.4+2*J(1);P.jean=C.dodo(1)||h<10+2.4*J(2);P.pull=J(3)<.5&&(h>18.5||h<11);P.serviette=h>7.3&&h<9.6+1.6*J(4);
 const n=h>=20.4&&h<21.6?5:h>=21.6||h<8?(lave?0:5):h<11.5?2:h>=13.2&&h<15.5?(tr?2:4):h>=15.5&&h<20.4?1:0;['v2','v5','v1','v3','v4'].forEach((k,i)=>P[k]=i<n);
 P.casserole=h>=18.9&&h<20.6;P.miettes=h>7.6&&h<10||h>=20&&h<22;P.tasse=h>8.4&&h<11.5||h>15.4&&h<18.2;P.bol=h>=20.8||h<(J(6)<.5?9.5:2);P.verreB=tr?h>10&&h<21:J(7)<.35;P.papier0=!(tr&&h<10);P.papier1=tr&&h>13.5;P.courrier=j>0&&J(8)<.8;return P};
let niveau=[3,1,1,2,0,1,2][semaine()],av=null;
const est=id=>!!D[id]?.p,veut=(id,v)=>{const d=D[id];if(!d)return;v=v?1:0;if(d.v!=v){d.v=v;d.t=0}};
const pose_=d=>{const n=!d.p;if(!d.v==!d.p)return;d.p=d.v;d.t=0;if(d.g)d.g.visible=!!d.v;if(d.v&&d.linge)repasse(d);if(n&&now>3)C.neuf?.(d)};
let now=0,vE=0;const vais=()=>['v1','v2','v3','v4','v5'].filter(est),corbeille=n=>{niveau=clamp(n,0,3);PN.v=niveau};
// état de départ : tout se met en place sans attendre
const debut=()=>{const P=prevu(C.hour());av=P;for(const k in P)if(D[k]){D[k].v=P[k]?1:0;if(D[k].d)D[k].p=D[k].v;else{D[k].p=D[k].v;D[k].g.visible=!!D[k].v}}corbeille(niveau);PN.L.forEach((m,i)=>m.visible=i<niveau);C.humains().forEach((h,i)=>{const d=D['pas'+i],l=h.et!='dehors'?1:0;if(d){d.v=d.p=l;d.g.visible=!!l}});HC.h=.3+.5*((new Date().getDate()+4)%11/10);herbe.pousse(0);herbe.m.geometry.computeBoundingSphere();horloge(1)};

/* ---------- 7. Le linge cède sous elle : ses appuis l'écrasent, et il garde longtemps la forme de son nid ---------- */
const repasse=d=>{const a=d.m.geometry.attributes.position;a.array.set(d.y0);a.needsUpdate=true;d.eb.fill(0);d.m.geometry.computeVertexNormals()};
function ecrase(d,dt,B){const a=d.m.geometry.attributes.position,p=a.array,E=d.eb,k=d.k,n=E.length;let ch=0;const mou=Math.exp(-dt*.035),vit=1-Math.exp(-dt*16),L=[];
 for(const b of B){const x=b[0]-d.x,z=b[2]-d.z;if(hyp(x,z)>d.ray+b[3]+.6)continue;L.push([(x*d.co-z*d.si)/k,b[1]/k,(x*d.si+z*d.co)/k,b[3]/k])}
 if(!L.length&&!d.act)return;for(let i=0;i<n;i++){const q=i*3,y0=d.y0[q+1];let y=y0*(1-E[i]);const x=p[q],z=p[q+2];let c=y;for(const b of L){const dx=x-b[0],dz=z-b[2],r2=b[3]*b[3]*1.25-dx*dx-dz*dz;if(r2>0){const h=Math.max(.012+y0*.07,b[1]-Math.sqrt(r2));if(h<c)c=h}}
  if(c<y-1e-4){E[i]+=(1-c/Math.max(y0,1e-3)-E[i])*vit;ch=1}else if(E[i]>.34){E[i]=.34+(E[i]-.34)*mou;if(E[i]>.36)ch=1}}
 d.act=ch;if(!ch)return;for(let i=0;i<n;i++)p[i*3+1]=d.y0[i*3+1]*(1-E[i]);a.needsUpdate=true;if((d.nn=(d.nn||0)+1)%2==0)d.m.geometry.computeVertexNormals()}

/* ---------- 8. Horloges, buée du miroir ---------- */
let mn=-1;const horloge=f=>{const h=C.hour(),m=Math.floor(h*60+1e-6);if(m==mn&&!f)return;mn=m;const c=led.getContext('2d');c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,128,48);
 // sept segments
 const G=[119,36,93,109,46,107,123,37,127,111],seg=(x,d)=>{const s=G[d];const B=(k,a,b,w,q)=>{c.fillStyle=s>>k&1?'#fff':'#141414';c.beginPath();c.roundRect(x+a,b,w,q,1.6);c.fill()};B(0,3,4,14,4);B(1,0,7,4,14);B(2,16,7,4,14);B(3,3,22,14,4);B(4,0,25,4,14);B(5,16,25,4,14);B(6,3,40,14,4)};
 const H=m/60%24|0,q=m%60;if(H>9)seg(8,H/10|0);seg(33,H%10);c.fillStyle='#fff';c.fillRect(61,15,5,5);c.fillRect(61,30,5,5);seg(74,q/10|0);seg(99,q%10);ledT.needsUpdate=true};
const bueeT=tex(512,570,(c,w,h)=>{const im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.min(1,Math.min(x,w-x,h-y)/70)*smoothstep(h-y,0,40)*(.72+.28*smoothstep(y,h*.75,h*.2)),k=(y*w+x)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=(205+R()*50)*e}c.putImageData(im,0,0);c.globalCompositeOperation='destination-out';c.lineCap='round';
 // une patte dessinée au doigt, et ses coulures
 c.fillStyle='rgba(0,0,0,.86)';c.beginPath();c.ellipse(300,330,46,38,0,0,7);c.fill();for(const[x,y,r]of[[240,268,.5],[280,238,.15],[324,238,-.15],[364,270,-.5]]){c.save();c.translate(x,y);c.rotate(-r);c.beginPath();c.ellipse(0,0,16,24,0,0,7);c.fill();c.restore()}c.strokeStyle='rgba(0,0,0,.6)';for(let i=0;i<9;i++){const x=i<4?260+i*26:40+R()*440,y=i<4?360:60+R()*300;c.lineWidth=2+R()*2.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+R()*3,y+50+R()*140);c.stroke()}});
bueeT.wrapS=bueeT.wrapT=THREE.ClampToEdgeWrapping;
const BU={k:0,m:new THREE.Mesh(new THREE.PlaneGeometry(2.7,3.0),new THREE.MeshStandardMaterial({color:'#dfe5e6',map:bueeT,transparent:true,opacity:0,roughness:.9,depthWrite:false,envMapIntensity:.4}))};BU.m.position.set(K.VX-.025,5.83,K.BZM+.068);BU.m.visible=false;{const q=new THREE.Group();q.add(BU.m);q.userData.r='d';scene.add(q);mobiles.push(q)}

/* ---------- 9. Ce qui est imprimé (tout est inventé) : dessiné une fois les polices arrivées ---------- */
function dessins(){const c=cx,T=(t,x,y,f,k='#26242a',a='left')=>{c.font=f;c.fillStyle=k;c.textAlign=a;c.fillText(t,x,y)},page=(k,f)=>{const[x,y,w,h]=IM[k];c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();f(w,h);c.restore()},PF='"Playfair Display",Georgia,serif',BC='"Barlow Condensed","Arial Narrow",sans-serif',MA='"Permanent Marker","Segoe Print",cursive',SH='Shrikhand,Georgia,serif',TY='"Special Elite","Courier New",monospace';c.textBaseline='alphabetic';
 const chat=(x,y,s,k)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=k;c.beginPath();c.ellipse(0,20,34,40,0,0,7);c.fill();c.beginPath();c.arc(0,-28,24,0,7);c.fill();c.beginPath();c.moveTo(-23,-34);c.lineTo(-21,-62);c.lineTo(-4,-48);c.moveTo(23,-34);c.lineTo(21,-62);c.lineTo(4,-48);c.fill();c.lineWidth=10;c.lineCap='round';c.strokeStyle=k;c.beginPath();c.moveTo(26,50);c.bezierCurveTo(66,56,70,20,54,4);c.stroke();c.restore()};
 page('mag',(w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e7b84a');g.addColorStop(1,'#c9782f');c.fillStyle=g;c.fillRect(0,0,w,h);T('Le Coussin',w/2,54,'46px '+SH,'#3a1d16','center');T('L’HEBDO DE CELLES QUI DORMENT · N° 1 204',w/2,72,'700 12px '+BC,'#3a1d16','center');chat(128,196,1.5,'#4b4a4f');c.fillStyle='#d9c65a';for(const x of[119,137]){c.beginPath();c.ellipse(x,152,5.4,4.4,0,0,7);c.fill()}T('Sieste : la méthode',14,262,'700 22px '+PF,'#fff6e2');T('en 16 heures par jour',14,284,'700 17px '+PF,'#fff6e2');T('ENQUÊTE · Qui vide la gamelle ?',14,308,'600 15px '+BC,'#3a1d16');T('+ les boîtes de l’automne',14,324,'600 14px '+BC,'#3a1d16')});
 page('ouvert',(w,h)=>{c.fillStyle='#f3efe4';c.fillRect(0,0,w,h);const g=c.createLinearGradient(w/2-34,0,w/2+34,0);g.addColorStop(0,'rgba(60,50,40,0)');g.addColorStop(.5,'rgba(60,50,40,.34)');g.addColorStop(1,'rgba(60,50,40,0)');c.fillStyle='#8aa7b0';c.fillRect(16,18,w/2-34,150);c.fillStyle='#d9cdb0';c.fillRect(16,128,w/2-34,40);chat(118,104,.95,'#33323a');T('Le rebord de fenêtre,',18,196,'700 21px '+PF);T('un art de vivre',18,218,'700 21px '+PF);c.fillStyle='#8f897d';for(let i=0;i<9;i++)c.fillRect(18,232+i*8,(w/2-46)*(i%4==3?.7:1),2.4);T('Mots mêlés',w/2+24,44,'700 22px '+BC);c.font='600 15px '+BC;c.fillStyle='#3a3830';const L='RONRONSIESTEBOBAPATTESGAMELLECOUSSINLITIEREBALLE';for(let j=0;j<9;j++)for(let i=0;i<11;i++)c.fillText(L[(j*17+i*5)%L.length],w/2+26+i*17,68+j*17);c.strokeStyle='#2b3f7a';c.lineWidth=2;for(const[a,b,q,r]of[[w/2+22,60,96,20],[w/2+88,112,74,20]]){c.beginPath();c.ellipse(a+q/2,b+4,q/2+4,r/2,.03,0,7);c.stroke()}c.fillStyle='#8f897d';for(let i=0;i<8;i++)c.fillRect(w/2+24,234+i*8,(w/2-44)*(i==7?.5:1),2.4);c.fillStyle=g;c.fillRect(0,0,w,h)});
 page('lettre',(w,h)=>{c.fillStyle='#f0ece1';c.fillRect(0,0,w,h);c.strokeStyle='rgba(80,70,55,.25)';c.strokeRect(2,2,w-4,h-4);c.fillStyle='#dfe4e6';c.fillRect(96,64,108,44);T('Mme Boba',104,82,'13px '+TY);T('au 3e, porte du fond',104,98,'10px '+TY);T('Compagnie des Radiateurs',12,24,'700 13px '+BC,'#b0432f');c.fillStyle='#b0432f';c.fillRect(12,30,70,2)});
 page('lettre2',(w,h)=>{c.fillStyle='#e6dcc4';c.fillRect(0,0,w,h);T('À l’attention du chat',18,80,'17px '+MA,'#2b3f7a')});
 page('mois',(w,h)=>{const d=new Date(),m=d.getMonth(),j=d.getDate(),n=new Date(d.getFullYear(),m+1,0).getDate(),o=(new Date(d.getFullYear(),m,1).getDay()+6)%7,N=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][m];c.fillStyle='#f7f4ea';c.fillRect(0,0,w,h);c.fillStyle='#35606b';c.fillRect(0,0,w,92);c.fillStyle='#d9b45c';c.beginPath();c.arc(188,34,16,0,7);c.fill();c.fillStyle='#244650';c.beginPath();c.moveTo(0,92);c.lineTo(58,52);c.lineTo(110,84);c.lineTo(160,58);c.lineTo(w,92);c.fill();chat(64,40,.44,'#152a31');T(N,w/2,122,'30px '+SH,'#35606b','center');const X=i=>16+i*31,Y=r=>164+r*30;['L','M','M','J','V','S','D'].forEach((q,i)=>T(q,X(i)+10,142,'700 14px '+BC,'#9a958a','center'));
  for(let i=1;i<=n;i++){const k=i-1+o,x=X(k%7)+10,y=Y(k/7|0);T(String(i),x,y,'600 18px '+BC,k%7>4?'#b0432f':'#33312c','center');if(i<j){c.strokeStyle='rgba(43,63,122,.8)';c.lineWidth=1.8;c.beginPath();c.moveTo(x-9,y-14+(i%3));c.lineTo(x+9,y+1-(i%2)*2);c.stroke()}if(i==j){c.strokeStyle='#c8322b';c.lineWidth=2.4;c.beginPath();c.ellipse(x,y-6,13,12,.2,.2,6.6);c.stroke()}}
  const k=(12+o-1),x=X(k%7)+10,y=Y(k/7|0);T('véto',x-13,y+11,'9px '+MA,'#2b3f7a');const q=(20+o-1);T('croq.',X(q%7)-2,Y(q/7|0)+11,'9px '+MA,'#2b3f7a')});
 page('tapis',(w,h)=>{c.fillStyle='#8a6a45';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.strokeStyle=['rgba(60,42,24,.4)','rgba(176,140,96,.42)','rgba(120,90,56,.5)'][i%3];c.lineWidth=1;const x=R()*w,y=R()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+R()*7-3.5,y+R()*7-3.5);c.stroke()}c.strokeStyle='#2e2219';c.lineWidth=7;c.strokeRect(16,16,w-32,h-32);T('ESSUIE',w/2,122,'76px '+SH,'#241a13','center');T('TES PATTES',w/2,206,'66px '+SH,'#241a13','center');chat(w-62,h-74,.5,'#241a13');
  // le passage l'a râpé au milieu
  const g=c.createRadialGradient(w/2,h/2,10,w/2,h/2,190);g.addColorStop(0,'rgba(170,138,98,.5)');g.addColorStop(1,'rgba(170,138,98,0)');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<3500;i++){c.strokeStyle=['rgba(60,42,24,.3)','rgba(186,150,104,.34)'][i%2];const x=R()*w,y=R()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+R()*7-3.5,y+R()*7-3.5);c.stroke()}});
 page('livre',(w,h)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,h);c.fillStyle='#24483f';c.fillRect(0,0,w,h*.62);c.fillStyle='#e0b04e';c.beginPath();c.arc(100,60,22,0,7);c.fill();chat(66,96,.62,'#0f221d');T('Les Nuits',w/2,164,'700 23px '+PF,'#24483f','center');T('du parquet',w/2,186,'700 23px '+PF,'#24483f','center');T('roman',w/2,204,'italic 13px '+PF,'#8a6a45','center')});
 page('roman',(w,h)=>{c.fillStyle='#c9b48a';c.fillRect(0,0,w,h)});page('plan',(w,h)=>{c.fillStyle='#efece3';c.fillRect(0,0,w,h)});
 page('dent',(w,h)=>{c.fillStyle='#f2f1ee';c.fillRect(0,0,w,h);c.fillStyle='#2c6fb0';c.fillRect(0,h-14,w,14);T('Crocs blancs',12,34,'27px '+SH,'#c8322b')});
 atlas.needsUpdate=true}

/* ---------- 10. À chaque pas ---------- */
const HU=[{},{}],bal=(()=>{const g=new THREE.Group();if(LG.tas){const m=new THREE.Mesh(etoffe('tas'),M.tas);m.castShadow=m.receiveShadow=true;m.scale.set(1.05,.62,.86);m.position.y=-.2;g.add(m);g.m=m}g.visible=false;scene.add(g);mobiles.push(g);return g})();
function tick(dt,t){if(!(dt>0))return;now=t;const P=C.humains();
 // l'heure tourne : ce qu'elle change, et seulement ce qu'elle change
 if((vE-=dt)<0){vE=5;const n=prevu(C.hour());for(const k in n)if(av&&n[k]!=av[k])veut(k,n[k]);av=n;horloge()}
 P.forEach((h,i)=>{const u=HU[i],f=h.doing,la=h.et!='dehors';veut('pas'+i,la);
  if(u.f!=f){// une occupation finit : elle laisse quelque chose, ou elle en débarrasse
   if(u.f=='repas'&&u.cui){veut('casserole',0);for(const k of['v1','v3','v4','v2'])veut(k,1);veut('miettes',1);u.cui=0}
   if(u.f=='cafe'){u.cafe=t;veut('miettes',C.hour()<11)}
   if(u.f=='bureau'){veut('papier'+(Math.random()*2|0),1)}
   if(u.f=='vaisselle')veut('miettes',0);if(f=='vaisselle'){veut('tasse',0);veut('bol',0)}u.f=f}
  if(h.cuit&&!u.cui){u.cui=1;veut('casserole',1)}
  // sa tasse le suit : sur la table s'il va au canapé, au bureau s'il y travaille
  if(u.cafe&&la){if(h.et=='assis'||h.et=='couche'){veut('tasse',1);u.cafe=0}else if(h.et=='bureau'){veut('verreB',1);u.cafe=0}else if(t-u.cafe>240){veut('v5',1);u.cafe=0}}
  if(f=='vaisselle'&&h.bras&&(u.lv=(u.lv??1.6)-dt)<0){u.lv=2.1;const L=vais();if(L.length){const k=L.at(-1);D[k].v=0;pose_(D[k])}}
  if(f=='lavabo'&&h.bras){const m=C.hour();if(m>6.5&&m<10.5){BU.v=.85;if(!u.dch){u.dch=1;veut('serviette',1)}}}else if(u.dch&&t%600<1)u.dch=0});
 // linge dans les bras : un ballot entre les deux mains
 {let v=0;for(let i=0;i<P.length;i++)if(P[i].linge&&P[i].et!='dehors'){v=1;const[a,b]=C.mains(i);bal.position.set((a.x+b.x)/2+.24*Math.sin(P[i].yaw),(a.y+b.y)/2+.2,(a.z+b.z)/2+.24*Math.cos(P[i].yaw));bal.rotation.set(.06*Math.sin(t*5)*Math.min(1,P[i].v),P[i].yaw,.05*Math.sin(t*2.5)*Math.min(1,P[i].v))}bal.visible=!!v&&C.visible(bal.position.x,bal.position.z,1)}
 // elle marche dessus, elle s'y couche
 let B=null;for(const k in D){const d=D[k];if(!d.linge||!d.p)continue;if(hyp(S.x-d.x,S.z-d.z)<2.6&&!S.on){B??=C.catB.map(({b,r})=>[b.position.x,b.position.y,b.position.z,r]);ecrase(d,dt,B)}else{const q=[];for(const h of P)if(h.et!='dehors'&&hyp(h.x-d.x,h.z-d.z)<1.7&&h.et=='debout')for(const f of C.pieds(h))q.push([f[0],.16,f[1],.22]);if(q.length||d.act)ecrase(d,dt,q)}}
 // buée : elle vient vite, elle met du temps à partir
 {const v=BU.v||0;BU.v=v*Math.exp(-dt/260);BU.k+=(BU.v-BU.k)*(1-Math.exp(-dt*(BU.v>BU.k?.3:2)));BU.m.visible=BU.k>.02;if(BU.m.visible)BU.m.material.opacity=Math.min(.9,BU.k)}
 // herbe : elle frémit quand elle broute, et les brins raccourcissent
 const d=hyp(S.x-HC.x,S.z-HC.z);HC.s+=((HC.f>0?1:d<1.1?Math.min(.8,S.v*.7):0)-HC.s)*(1-Math.exp(-dt*6));if(HC.f>0){HC.f-=dt;if((HC.c=(HC.c||0)-dt)<0){HC.c=.5;const a=Math.atan2(S.x-HC.x,S.z-HC.z);for(let i=0;i<5;i++){const b=herbe.B[Math.random()*herbe.B.length|0];if(b[0]*Math.sin(a)+b[1]*Math.cos(a)>-.02)b[8]=Math.min(.62,b[8]+rnd(.1,.3))}}}
 if(HC.s>.02||HC.sale){herbe.pousse(t);HC.sale=HC.s>.02}}
// après la caméra : une coupe, un objet hors champ, un humain penché dessus, et le changement passe inaperçu
const cp=V(),cd=V(),c1=V(),fr=new THREE.Frustum(),fm=new THREE.Matrix4(),sf=new THREE.Sphere();let cz=0;const vu=(x,y,z,r)=>{sf.center.set(x,y,z);sf.radius=r;return fr.intersectsSphere(sf)&&C.visible(x,z,r)};
function apres(){const c=C.cam;c.updateMatrixWorld();fr.setFromProjectionMatrix(fm.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));c.getWorldDirection(c1);const co=cp.distanceTo(c.position)>1.3||c1.dot(cd)<.86;cp.copy(c.position);cd.copy(c1);if((cz=(cz+1)%4)&&!co)return;
 for(const k in D){const d=D[k];if(!d.v==!d.p)continue;d.t++;if(d.linge&&d.p&&!S.on&&hyp(S.x-d.x,S.z-d.z)<1.3)continue;if(co||!vu(d.x,d.y+.2,d.z,d.ray)||C.humains().some(h=>h.et!='dehors'&&hyp(h.x-d.x,h.z-d.z)<(d.sol?1.5:2.5)&&h.v<.3))pose_(d)}
 if(PN.v!=null&&(co||!vu(PN.x,1.4,PN.z,1))){PN.L.forEach((m,i)=>m.visible=i<PN.v);PN.v=null}}
return{mobiles,D,HC,PN,BU,HU,prevu,veut,est,tick,apres,corbeille,dessins,debut,ecrase,horloge,choses:CH,chaussette:dCh,bal,herbe,pose_,
 get niveau(){return niveau},get sale(){return vais().length},
 place(tagged){for(const m of mobiles)if(m.userData.r)tagged.push([m,m.userData.r])},
 range(){for(const k of['maillot','jean','pull','serviette','v1','v2','v3','v4','v5','casserole','miettes','tasse','bol','verreB','papier1']){if(D[k]){D[k].v=0;pose_(D[k])}}},
 linges:r=>Object.values(D).filter(d=>d.linge&&d.p&&d.v&&d.r==r),aRanger:()=>Object.values(D).filter(d=>d.linge&&d.p&&d.v),
 prend(id,h){const d=D[id];if(!d||!d.p)return false;d.v=0;pose_(d);h.linge=id;if(bal.m)bal.m.material=M[id]||M.tas;return true},
 depose(h){if(h.linge){h.linge=0;corbeille(niveau+1)}},
 broute(s){HC.f=s;HC.sale=1},videEvier(){for(const k of['v1','v2','v3','v4','v5']){D[k].v=0;pose_(D[k])}}}
};
