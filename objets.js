/* ============================================================================
   LES OBJETS QUI ENCAISSENT : tabouret, corbeille à papier, pile de livres, jeu de quilles
   Boba les percute en pleine course ; ils basculent, roulent, se vident. Un humain finit par tout remettre en place.
   Unités : 4 = 1 m, masses en kg. Aucun hasard pendant la construction (les vues du contrôle restent comparables).
   RENVERSE(ctx), avant PHY.prepare(), rend au jeu :
     garde              corps composés dont la masse est donnée ici : PHY.prepare ne les recalcule pas
     heurte(x,z,dx,dz,v,t)  le museau arrive à la vitesse v : pousse ce qui est devant, rend {d,arret} ou null
     cible(x,z,h)       où viser pour une course folle qui finit dans le décor (h : hasard 0..1)
     autour(f,T,k)      exécute f en contournant ce qui est debout (T : carte des passages)
     tombes()           groupes en désordre depuis assez longtemps pour qu'on les range
     prend(i,g) pose(i) l'humain i ramasse ce qui est à portée, puis le remet ; reste(g) ce qui manque encore
     voit(pieces)       masque ce qui est dans une pièce qu'on ne voit pas
   tick(dt,t)         après W.step
   ============================================================================ */
window.RENVERSE=function(C){
const{THREE,CANNON,scene,std,tex,body,mergeGeometries,RoundedBoxGeometry}=C,PI=Math.PI,Y=new THREE.Vector3(0,1,0),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x;
const H=i=>{const s=Math.sin((i+1)*127.1+311.7)*43758.5453;return s-Math.floor(s)};

/* ---------- 1. Matières ---------- */
const AFF=window.AFFINAGE?window.AFFINAGE():null;
const veine=(fond,sombre,bandes=[],aff,mmL=280,mmH=450)=>tex(256,512,(c,w,h)=>{c.fillStyle=fond;c.fillRect(0,0,w,h);c.strokeStyle=sombre;for(let i=0;i<150;i++){const x=H(i)*w,a=H(i+500)*10-5;c.globalAlpha=.05+H(i+900)*.16;c.lineWidth=.5+H(i+300)*1.8;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+a,h*.3,x-a,h*.6,x+a*.5,h);c.stroke()}
 c.globalAlpha=1;for(const[y0,y1,k]of bandes){c.fillStyle=k;c.fillRect(0,(1-y1)*h,w,(y1-y0)*h);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,(1-y1)*h,w,3)}
 if(aff&&AFF&&AFF.pose){AFF.pose(c,w,h,aff,fond,mmL,mmH);if(aff=='tabouret')AFF.pose(c,w,h,aff,fond,mmL,mmH)}});
const hetre=std('#fff',{map:veine('#c79a68','#7d5230',[],'tabouret',280,450),roughness:.52,envMapIntensity:.7}),mat=std('#fff',{vertexColors:true,roughness:.82,envMapIntensity:.45});
const carte=(nom,fond,mmL,mmH)=>tex(512,512,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);if(AFF&&AFF.pose)AFF.pose(c,w,h,nom,fond,mmL,mmH)});
const matLivres=std('#fff',{vertexColors:true,roughness:.82,envMapIntensity:.45,map:carte('pile_livres','#c9b98f',180,240)}),matCorbeille=std('#fff',{vertexColors:true,roughness:.82,envMapIntensity:.45,map:carte('corbeille','#a87a45',280,300)});
const teint=(g,c)=>{const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const place=(g,x,y,z,q)=>g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),q||new THREE.Quaternion(),V(1,1,1)));
const un=(L,m)=>{const o=new THREE.Mesh(mergeGeometries(L.map(g=>{const q=g.index?g.toNonIndexed():g;for(const a in q.attributes)if(!/^(position|normal|uv|color)$/.test(a))q.deleteAttribute(a);return q})),m);o.castShadow=o.receiveShadow=true;return o};
const tour=(P,n)=>new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0],p[1])),n);
// tige d'un point à l'autre
const tige=(a,b,r0,r1,n=14)=>{const d=b.clone().sub(a),l=d.length();return place(new THREE.CylinderGeometry(r1,r0,l,n,1),...a.clone().add(b).multiplyScalar(.5).toArray(),new THREE.Quaternion().setFromUnitVectors(Y,d.divideScalar(l)))};
const Vc=v=>new CANNON.Vec3(v.x,v.y,v.z),Qc=q=>new CANNON.Quaternion(q.x,q.y,q.z,q.w);
const groupes={},tous=[],garde=[];
// d : ry rayon au sol, dt vitesse donnée par un choc, droit : doit rester debout
const met=(g,d,o)=>{Object.assign(d,{renv:1,dur:1,grp:g,tc:-9,des:0},o);(groupes[g]??=[]).push(d);tous.push(d);return d};
const compose=(mesh,m,I,home,yaw,formes)=>{scene.add(mesh);const d=body(mesh,undefined,m,home),b=d.b;for(const[s,p,q]of formes)b.addShape(s,p&&Vc(p),q&&Qc(q));d.q0=yaw;b.quaternion.setFromEuler(0,yaw,0);b.updateMassProperties();b.inertia.set(...I);b.invInertia.set(1/I[0],1/I[1],1/I[2]);b.updateInertiaWorld(true);b.updateBoundingRadius();b.aabbNeedsUpdate=true;d.gone=0;garde.push(d);return d};

/* ---------- 2. Tabouret en hêtre : assise tournée, quatre pieds en biais, barreaux, tenons visibles ---------- */
{const cg=1.325,L=[],F=[],ht=1.8,pied=[];
 // veinage droit sur l'assise, comme une planche, et non en rayons
 const plan=g=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.8+.5+p.getY(i)*.6,p.getZ(i)*.45+.5);return g};
 L.push(place(plan(tour([[0,-.1],[.5,-.1],[.54,-.085],[.56,-.055],[.565,-.03],[.55,-.008],[.52,0],[.4,-.012],[.2,-.02],[0,-.022]],56)),0,ht-cg,0));
 F.push([new CANNON.Cylinder(.555,.555,.1,16),V(0,ht-.05-cg,0)]);
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2,c=Math.cos(a),s=Math.sin(a),h=V(c*.33,ht-.07-cg,s*.33),b=V(c*.55,.045-cg,s*.55);pied.push([h,b]);L.push(tige(b,h,.045,.062));
  // bout du pied arrondi, et tenon qui affleure sur l'assise
  L.push(place(new THREE.SphereGeometry(.045,14,10),...b.toArray()));L.push(place(new THREE.CylinderGeometry(.045,.045,.02,14),c*.33,ht-.022-cg,s*.33));
  const d=h.clone().sub(b),l=d.length();F.push([new CANNON.Box(new CANNON.Vec3(.045,l/2-.05,.045)),h.clone().add(b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(Y,d.divideScalar(l))]);F.push([new CANNON.Sphere(.045),b])}
 const sur=(i,y)=>{const[h,b]=pied[i%4];return b.clone().lerp(h,(y-.045)/(ht-.115))};
 for(let i=0;i<4;i++){const y=i%2?.78:.56;L.push(tige(sur(i,y),sur(i+1,y),.03,.03,12))}
 met('tabouret',compose(un(L,hetre),2.2,[.87,.37,.87],[-7.72,cg,-1.6],.32,F),{ry:.58,elan:1.9,droit:1,gros:1,hc:1.75,mur:[1,0],kd:'bois'})}

/* ---------- 2 bis. Carton ouvert posé sur le tabouret, et ce qu'il contient ---------- */
{const W=.95,D=.72,Hc=.5,e=.022,cx=-7.72,cz=-1.6,cy=1.8+Hc/2+.004,yaw=.52,L=[],F=[],K='#b8946a',K2='#a7845c',qz=a=>new THREE.Quaternion().setFromAxisAngle(V(0,0,1),a),qx=a=>new THREE.Quaternion().setFromAxisAngle(V(1,0,0),a);
 const paroi=(w,h,p,x,y,z,k=K)=>{L.push(teint(place(new THREE.BoxGeometry(w,h,p),x,y,z),k));F.push([new CANNON.Box(new CANNON.Vec3(w/2,h/2,p/2)),V(x,y,z)])};
 paroi(W,e,D,0,-Hc/2+e/2,0,K2);for(const s of[-1,1]){paroi(e,Hc,D,s*(W/2-e/2),0,0);paroi(W,Hc,e,0,0,s*(D/2-e/2))}
 // les quatre rabats : deux retombent dehors, deux restent à moitié dressés ; une bande de ruban au fond
 const fw=.34;for(const s of[-1,1]){const a=s>0?-.55:PI+.55;L.push(teint(place(new THREE.BoxGeometry(fw,e*.7,D-.03),s*W/2+Math.cos(a)*fw/2,Hc/2+Math.sin(a)*fw/2,0,qz(a)),K));
  const b=s>0?-1.05:PI+1.05;L.push(teint(place(new THREE.BoxGeometry(W-.03,e*.7,fw*.75),0,Hc/2+Math.sin(1.05)*fw*.375,s*(D/2+Math.cos(1.05)*fw*.375),qx(b)),K2))}
 L.push(teint(place(new THREE.BoxGeometry(W*.98,.004,.1),0,-Hc/2-.001,0),'#c9b27e'));
 const bo=compose(un(L,mat),.35,[.03,.045,.035],[cx,cy,cz],yaw,F);met('carton',bo,{ry:.5,elan:.9,droit:1,hc:.5,mur:[1,0],kd:'papier'});
 // dedans : deux pelotes de laine, une balle, un livre de poche, un rouleau de ruban, une boîte de punaises
 const c_=Math.cos(yaw),s_=Math.sin(yaw),y0=cy-Hc/2+e,pose_=(g,k,forme,m,x,y,z,ry,kd)=>{const o=new THREE.Mesh(teint(g,k),mat);o.castShadow=o.receiveShadow=true;scene.add(o);const b=body(o,forme,m,[cx+x*c_+z*s_,y0+y,cz-x*s_+z*c_]);b.gone=0;b.q0=yaw;b.b.quaternion.setFromEuler(0,yaw,0);return met('carton',b,{ry,elan:0,kd,dedans:1})};
 const pelote=r=>{const g=new THREE.SphereGeometry(r,26,18),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),f=1+.035*Math.sin(x*70/r*.1+y*46)+.03*Math.sin(z*58+y*31);q.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();return g};
 pose_(pelote(.13),'#b5483a',new CANNON.Sphere(.13),.04,-.27,.135,-.13,.13,'papier');
 pose_(pelote(.115),'#3f7d86',new CANNON.Sphere(.115),.035,.26,.12,.17,.115,'papier');
 pose_(new THREE.SphereGeometry(.085,22,16),'#d9a13c',new CANNON.Sphere(.085),.03,-.05,.09,.2,.085,'plast');
 pose_(new RoundedBoxGeometry(.44,.075,.3,2,.012),'#27465a',new CANNON.Box(new CANNON.Vec3(.22,.0375,.15)),.12,.14,.04,-.16,.25,'bois');
 pose_(new THREE.TorusGeometry(.085,.035,10,26).rotateX(PI/2),'#c9b27e',new CANNON.Cylinder(.12,.12,.07,12),.05,-.22,.04,.19,.12,'plast');
 pose_(new RoundedBoxGeometry(.16,.09,.12,2,.01),'#6b2a27',new CANNON.Box(new CANNON.Vec3(.08,.045,.06)),.04,.12,.13,-.16,.1,'plast')}

/* ---------- 3. Corbeille à papier en osier, et ses boules de papier ---------- */
/* retiré de l'appartement à la demande (30/12/2026) ; pour le revoir, passer corbeille:1 dans l'appel RENVERSE d'index.html */
if(C.corbeille){
const BX=-7.95,BZ=-4.35;
{const h=1.22,r0=.37,r1=.49,cg=.52,L=[],F=[],n=26,osier=['#a87a45','#b98a52','#9a6c3a','#c0935c'];
 L.push(teint(place(new THREE.CylinderGeometry(r0,r0,.04,40),0,.02-cg,0),'#8a5f33'));
 const R=y=>r0+(r1-r0)*y/h;for(let i=0;i<n;i++){const a=i/n*2*PI,c=Math.cos(a),s=Math.sin(a);L.push(teint(tige(V(c*R(0),.02-cg,s*R(0)),V(c*R(h),h-cg,s*R(h)),.013,.013,5),'#8f6536'))}
 // brins tressés : un rang passe devant les montants pairs, le suivant devant les impairs
 const rangs=17;for(let k=0;k<rangs;k++){const y=.05+k*(h-.1)/(rangs-1),P=[];for(let i=0;i<n;i++){const a=i/n*2*PI,r=R(y)+((i+k)%2?.019:-.019);P.push(V(Math.cos(a)*r,y-cg+.004*(H(i+k*31)-.5),Math.sin(a)*r))}L.push(teint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,true),n*2,.031,5,true),osier[Math.floor(H(k+40)*4)]))}
 for(let j=0;j<2;j++){const P=[];for(let i=0;i<48;i++){const a=i/48*2*PI,w=i/48*2*PI*12+j*PI;P.push(V(Math.cos(a)*(r1+.022*Math.cos(w)),h-cg+.022*Math.sin(w),Math.sin(a)*(r1+.022*Math.cos(w))))}L.push(teint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,true),144,.027,6,true),osier[j]))}
 F.push([new CANNON.Cylinder(r0,r0,.05,12),V(0,.025-cg,0)]);const N=12,th=Math.atan((r1-r0)/h),rm=(r0+r1)/2;
 for(let i=0;i<N;i++){const a=(i+.5)/N*2*PI,q=new THREE.Quaternion().setFromAxisAngle(Y,PI/2-a).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),th));F.push([new CANNON.Box(new CANNON.Vec3(r1*Math.tan(PI/N),h/2,.022)),V(Math.cos(a)*rm,h/2-cg,Math.sin(a)*rm),q])}
 met('corbeille',compose(un(L,matCorbeille),.5,[.115,.09,.115],[BX,cg,BZ],0,F),{ry:.48,elan:1.15,droit:1,gros:1,hc:1.2,mur:[1,0],kd:'plast'});
 const papier=std('#f1ede2',{roughness:.95,envMapIntensity:.4,flatShading:true});
 [[.12,.17,.1],[-.14,.17,.06],[.02,.17,-.16],[-.05,.36,-.02],[.13,.37,-.06],[-.1,.54,.05]].forEach(([x,y,z],i)=>{const g=new THREE.IcosahedronGeometry(.105,3),p=g.attributes.position;for(let k=0;k<p.count;k++){const X=p.getX(k),Yy=p.getY(k),Z=p.getZ(k),f=1-.2*Math.abs(Math.sin(X*47+i*2)*Math.cos(Yy*53+i)+.6*Math.sin(Z*61-i*3))*.8;p.setXYZ(k,X*f,Yy*f,Z*f)}g.computeVertexNormals();
  const m=new THREE.Mesh(g,papier);m.castShadow=m.receiveShadow=true;scene.add(m);const d=body(m,new CANNON.Sphere(.098),.012,[BX+x,y,BZ+z]);d.gone=0;met('corbeille',d,{ry:.1,elan:0,kd:'papier',dedans:1})})}
}

/* ---------- 4. Livres empilés contre le mur : chacun est un corps ---------- */
{let y=.004;[['#6b2a27',.78,.13,.56,.03],['#c9b98f',.7,.09,.52,-.12],['#27465a',.74,.12,.5,.16],['#3f5a3c',.62,.08,.44,-.05],['#a4552f',.56,.1,.4,.3]].forEach(([c,w,h,p,q],i)=>{const L=[],e=.013;
  for(const s of[-1,1])L.push(teint(place(new RoundedBoxGeometry(w,e,p,2,.005),0,s*(h-e)/2,0),c));
  // dos arrondi, tranchefiles, bloc de pages en retrait
  const dos=new THREE.CylinderGeometry(h/2,h/2,p,16,1,false,PI,PI);dos.scale(.5,1,1);L.push(teint(place(dos.rotateX(PI/2).scale(1,1,1),-w/2+.012,0,0),c));
  L.push(teint(place(new THREE.BoxGeometry(w-.05,h-e*2,p-.045),-.005,0,0),'#e9e1cd'));for(const z of[-.3,.3])L.push(teint(place(new THREE.BoxGeometry(.014,h*.5,.016),-w/2+.012-h*.225,0,z*p),'#d0ae62'));
  const m=un(L,matLivres);scene.add(m);const d=body(m,new CANNON.Box(new CANNON.Vec3(w/2,h/2,p/2)),.3,[-7.95+(H(i+7)-.5)*.05,y+h/2,1.15+(H(i+17)-.5)*.05]);y+=h+.003;d.q0=q+PI/2;d.b.quaternion.setFromEuler(0,d.q0,0);d.gone=0;met('livres',d,{ry:.36,elan:.85,kd:'bois',hc:.12,mur:[1,0]})})}

/* ---------- 5. Six quilles et leur boule, dans la chambre ---------- */
/* retiré de l'appartement à la demande (30/12/2026) ; pour le revoir, passer quilles:1 dans l'appel RENVERSE d'index.html */
if(C.quilles){
{const T=['#b5483a','#d9a13c','#3f7d86'].map(k=>std('#fff',{map:veine('#dcb67f','#8d5a2c',[[.60,.67,k],[.70,.725,k],[.10,.135,k]],'quilles',220,230),roughness:.38,envMapIntensity:.8})),h=.92,P=[[0,0],[.095,0],[.108,.012],[.125,.12],[.14,.28],[.132,.42],[.095,.56],[.066,.66],[.064,.7],[.082,.77],[.09,.83],[.076,.89],[.04,.915],[0,.92]].map(([r,y])=>[r,y-h/2]);
 const g=tour(new THREE.CatmullRomCurve3(P.slice(1,-1).map(p=>V(...p,0))).getPoints(34).map(p=>[p.x,p.y]).reduce((a,p)=>(a.push(p),a),[P[0]]).concat([P.at(-1)]),36);{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setY(i,p.getY(i)/h+.5)}
 g.translate(0,h/2-.37,0);
 const X=-7.0,Z=-14.6;[[0,0],[-.2,-.36],[.2,-.36],[-.4,-.72],[0,-.72],[.4,-.72]].forEach(([x,z],i)=>{const m=new THREE.Mesh(g,T[i%3]);m.castShadow=m.receiveShadow=true;
  // un socle plat pour tenir debout, des sphères pour rouler : bien moins cher que des cylindres entre eux
  const d=compose(m,.33,[.02,.0024,.02],[X+x,.37,Z+z],i*1.3,[[new CANNON.Cylinder(.1,.1,.08,8),V(0,.04-.37,0)],[new CANNON.Sphere(.125),V(0,.16-.37,0)],[new CANNON.Sphere(.138),V(0,.31-.37,0)],[new CANNON.Sphere(.1),V(0,.52-.37,0)],[new CANNON.Sphere(.088),V(0,.83-.37,0)]]);met('quilles',d,{am:[.12,.3],ry:.14,elan:1.0,droit:1,kd:'bois',hc:.3})});
 const s=new THREE.SphereGeometry(.2,36,24),m=new THREE.Mesh(s,T[0]);m.castShadow=m.receiveShadow=true;scene.add(m);const d=body(m,new CANNON.Sphere(.2),.4,[X-.62,.2,Z+.15]);d.gone=0;met('quilles',d,{am:[.22,.45],ry:.2,elan:1.1,kd:'bois',hc:0})}
}

/* ---------- 6. Ce que le jeu demande ---------- */
const up=V(),q_=new THREE.Quaternion(),haut=d=>{const q=d.b.quaternion;return up.set(0,1,0).applyQuaternion(q_.set(q.x,q.y,q.z,q.w)).y};
const loin=d=>{const p=d.b.position;return Math.hypot(p.x-d.home[0],p.z-d.home[2])};
const errant=d=>!!(!d.gone&&(loin(d)>(d.dedans?.42:.3)||Math.abs(d.b.position.y-d.home[1])>(d.dedans?.5:.09)||d.droit&&haut(d)<.94));
let main=[],temps=0;
const libre=d=>!d.gone&&d!==C.S.hold&&!main.some(m=>m.d===d);
function heurte(x,z,dx,dz,v,t){let r=null;for(const d of tous){if(!d.elan||!libre(d)||t-d.tc<.7)continue;const b=d.b,p=b.position;if(p.y>1.75||p.y<-.2)continue;const X=p.x-x,Z=p.z-z,l=X*dx+Z*dz;if(l<-.1||l>d.ry+.62||Math.abs(X*dz-Z*dx)>d.ry+.16)continue;d.tc=t;b.wakeUp();
  // choc du museau et du poitrail : une part de sa quantité de mouvement (4 kg), à la hauteur de l'épaule
  const f=Math.min(v,6)*d.elan*4/(4+b.mass),cote=(X*dz-Z*dx)/(d.ry+.16),J=new CANNON.Vec3((dx+dz*cote*.35)*f*b.mass,f*b.mass*.16,(dz-dx*cote*.35)*f*b.mass);
  // adossé au mur, il ne peut pas partir par là : il rebondit et file sur le côté
  if(d.mur&&loin(d)<.5){const n=J.x*d.mur[0]+J.z*d.mur[1];if(n<0){const c=-dz*d.mur[0]+dx*d.mur[1]||cote,s=Math.abs(cote)>.15?Math.sign(cote):Math.sign(c)||1,k=-n*.85*s;J.x+=-1.3*n*d.mur[0]-d.mur[1]*k;J.z+=-1.3*n*d.mur[1]+d.mur[0]*k}}
  const jl=Math.hypot(J.x,J.z)||1;b.applyImpulse(J,new CANNON.Vec3(-J.x/jl*d.ry*.5,cl((d.hc??0)-p.y,-.4,.65),-J.z/jl*d.ry*.5));C.bruit?.(d,v);const a=b.mass/(4+b.mass);if(!r||a>r.arret)r={d,arret:a}}return r}
// une cible encore debout, pas trop près ; la destination est juste derrière elle
function cible(x,z,h){const L=Object.values(groupes).map(g=>g[0]).filter(d=>libre(d)&&!errant(d)).map(d=>[d,Math.hypot(d.b.position.x-x,d.b.position.z-z)]).filter(q=>q[1]>2.2&&q[1]<15);if(!L.length)return null;const[d,l]=L[Math.min(L.length-1,h*L.length|0)],p=d.b.position;return[p.x+(p.x-x)/l*.5,p.z+(p.z-z)/l*.5]}
function autour(f,T,k,seulementGros){const GR=C.GR;const G=[];for(const d of tous){if(!d.elan||!libre(d)||(seulementGros?!d.gros&&errant(d):errant(d)))continue;const p=d.b.position,R=d.ry+k,n=Math.ceil(R/GR.s),i0=Math.floor((p.x-GR.x0)/GR.s),j0=Math.floor((p.z-GR.z0)/GR.s);for(let j=j0-n;j<=j0+n;j++)for(let i=i0-n;i<=i0+n;i++){if(i<0||j<0||i>=GR.w||j>=GR.h)continue;const c=i+j*GR.w;if(T[c]&&Math.hypot(GR.x0+(i+.5)*GR.s-p.x,GR.z0+(j+.5)*GR.s-p.z)<R){T[c]=0;G.push(c)}}}try{return f()}finally{for(const c of G)T[c]=1}}
const reste=g=>groupes[g].filter(d=>errant(d)&&d!==C.S.hold&&!main.some(m=>m.d===d));
const tombes=()=>Object.keys(groupes).filter(g=>groupes[g].some(d=>d.des>14&&errant(d)));
function prend(i,g){const h=C.humains()[i];let n=0;for(const d of reste(g).sort((a,b)=>Math.hypot(a.b.position.x-h.x,a.b.position.z-h.z)-Math.hypot(b.b.position.x-h.x,b.b.position.z-h.z))){const p=d.b.position;if(Math.hypot(p.x-h.x,p.z-h.z)>2.1||n>=7||d.gros&&n&&!d.dedans)continue;d.b.collisionFilterMask=0;main.push({d,i,n:n++,t:0,p:[p.x,p.y,p.z],q:d.b.quaternion.clone(),m:0});if(d.gros)break}return n}
function pose(i){let k=0;for(const m of main.filter(m=>m.i==i).sort((a,b)=>tous.indexOf(a.d)-tous.indexOf(b.d))){const p=m.d.b.position;m.m=1;m.t=-k++*.28;m.p=[p.x,p.y,p.z];m.q=m.d.b.quaternion.clone()}return k}
const porte=i=>main.some(m=>m.i==i),pris=new CANNON.Quaternion(),fin=new CANNON.Quaternion();
function lache(m){m.d.b.collisionFilterMask=-1;m.d.b.wakeUp()}
function tick(dt,t){if(!temps)for(const d of tous)if(d.am)[d.b.linearDamping,d.b.angularDamping]=d.am;temps+=dt;
 // endormi contre un objet qu'on a ôté depuis : il se réveille et finit de tomber
 for(const d of tous){const a=d.des;d.des=errant(d)?a+dt:0;if((a/5|0)<(d.des/5|0)&&d.b.sleepState==2&&d.b.position.y>d.home[1]+.12&&libre(d))d.b.wakeUp()}if(!main.length)return;const hum=C.humains();
 for(const m of[...main]){const b=m.d.b,h=hum[m.i],o=b.position;if(m.d.gone){main.splice(main.indexOf(m),1);continue}
  // dérangé : il lâche tout sur place
  if(!m.m&&h.doing!='redresse'){lache(m);main.splice(main.indexOf(m),1);continue}
  m.t+=dt;b.velocity.setZero();b.angularVelocity.setZero();
  if(!m.m){const[a,c]=C.mains(m.i),k=cl(m.t/.55,0,1),s=k*k*(3-2*k),y=(a.y+c.y)/2+(m.d.gros?-.25:.05+(m.n>>1)*.13),x=(a.x+c.x)/2+Math.sin(h.yaw)*(m.d.gros?.45:.16)+Math.cos(h.yaw)*(m.d.gros?0:(m.n%2?.13:-.13)),z=(a.z+c.z)/2+Math.cos(h.yaw)*(m.d.gros?.45:.16)-Math.sin(h.yaw)*(m.d.gros?0:(m.n%2?.13:-.13));
   o.set(m.p[0]+(x-m.p[0])*s,m.p[1]+(y-m.p[1])*s,m.p[2]+(z-m.p[2])*s);fin.setFromEuler(m.d.droit&&!m.d.gros?PI/2:0,h.yaw+(m.d.droit?0:PI/2),0,'YXZ');m.q.slerp(fin,s,b.quaternion)}
  else{const k=cl(m.t/.6,0,1),s=k*k*(3-2*k),H_=m.d.home,sy=m.d.dedans?Math.max(0,(k-.5)*2)**2:s;if(m.t<0){o.set(...m.p);continue}o.set(m.p[0]+(H_[0]-m.p[0])*Math.min(1,s*(m.d.dedans?1.6:1)),m.p[1]+(H_[1]-m.p[1])*sy+(m.d.dedans?0:.12)*Math.sin(PI*k),m.p[2]+(H_[2]-m.p[2])*Math.min(1,s*(m.d.dedans?1.6:1)));
   m.d.q_?fin.copy(m.d.q_):fin.setFromEuler(0,m.d.q0||0,0);m.q.slerp(fin,s,b.quaternion);if(k>=1){main.splice(main.indexOf(m),1);C.restore(m.d)}}}}
// dessinés seulement dans les pièces qu'on peut voir (V_ : lettres des pièces visibles)
function voit(V_){for(const d of tous)d.mesh.visible=!d.gone&&V_.includes(C.piece(d.b.position.x,d.b.position.z))}
return{voit,groupes,tous,garde,heurte,cible,autour,tombes,reste,prend,pose,porte,errant,tick,get main(){return main}};
};
