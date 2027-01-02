/* ============================================================================
   JOLT PHYSICS DERRIÈRE LE JEU
   Jolt Physics (c) 2021 Jorrit Rouwe, licence MIT — version navigateur jolt-physics 1.1.2 (https://github.com/jrouwe/JoltPhysics.js)
   Le jeu continue de lire et d'écrire ses corps cannon-es (position, vitesse, masques, formes…). Seul le pas de calcul change :
     1. ce que le jeu a modifié depuis le dernier pas est transmis à Jolt ;  2. Jolt avance ;  3. position, vitesse, sommeil, chocs reviennent.
   JOLT_PONT({Jolt,CANNON,W,PM,PHY}) remplace W.internalStep. En cas d'erreur, le moteur d'origine reprend tout seul la main.
   Unités du jeu gardées (4 = 1 m, pesanteur 39) : les réglages de Jolt donnés en mètres sont adaptés ci-dessous.
   ============================================================================ */
window.JOLT_PONT=function({Jolt,CANNON,W,PM,PHY}){
const origine=W.internalStep,BT=CANNON.Body,ST=CANNON.Shape.types,G=39,EFFORT=52,ptr=Jolt.getPointer;
const S=new Jolt.JoltSettings();S.mMaxWorkerThreads=0;S.mMaxBodies=4096;S.mMaxBodyPairs=8192;S.mMaxContactConstraints=4096;
S.mObjectLayerPairFilter=new Jolt.ObjectLayerPairFilterMask();const bp=new Jolt.BroadPhaseLayerInterfaceMask(1),l0=new Jolt.BroadPhaseLayer(0);bp.ConfigureLayer(l0,255,0);S.mBroadPhaseLayerInterface=bp;S.mObjectVsBroadPhaseLayerFilter=new Jolt.ObjectVsBroadPhaseLayerFilterMask(bp);
const JI=new Jolt.JoltInterface(S);Jolt.destroy(S);const PS=JI.GetPhysicsSystem(),BI=PS.GetBodyInterface(),ACT=Jolt.EActivation_Activate,PAS=Jolt.EActivation_DontActivate;
{const s=PS.GetPhysicsSettings();s.mPenetrationSlop=.01;s.mSpeculativeContactDistance=.03;s.mMinVelocityForRestitution=.55;s.mTimeBeforeSleep=.6;s.mPointVelocitySleepThreshold=.12;s.mMaxPenetrationDistance=.4;PS.SetPhysicsSettings(s)}
const v1=new Jolt.Vec3(),v2=new Jolt.Vec3(),r1=new Jolt.RVec3(),q1=new Jolt.Quat(0,0,0,1);{v1.Set(0,-G,0);PS.SetGravity(v1)}
const couche=b=>Jolt.ObjectLayerPairFilterMask.prototype.sGetObjectLayer(b.collisionFilterGroup&255,b.collisionFilterMask&255);

/* ---------- Formes ---------- */
const cote=s=>s.type==ST.BOX?s.halfExtents.x+s.halfExtents.y*7.3+s.halfExtents.z*53.9:s.type==ST.SPHERE?s.radius:s.type==ST.CYLINDER?s.radiusTop+s.radiusBottom*7.3+s.height*53.9:0;
const signe=b=>{let k=b.shapes.length;for(let i=0;i<b.shapes.length;i++){const s=b.shapes[i],o=b.shapeOffsets[i];k=k*1.7+s.id+cote(s)+o.x*3.1+o.y*5.7+o.z*11.3}return k};
function forme1(s){const m=.004;
 if(s.type==ST.BOX){const h=s.halfExtents,x=Math.max(m,h.x),y=Math.max(m,h.y),z=Math.max(m,h.z);v2.Set(x,y,z);return new Jolt.BoxShapeSettings(v2,Math.min(.02,Math.min(x,y,z)*.4))}
 if(s.type==ST.SPHERE)return new Jolt.SphereShapeSettings(Math.max(m,s.radius));
 if(s.type==ST.CYLINDER){const h=Math.max(m,s.height/2),a=Math.max(m,s.radiusTop),b=Math.max(m,s.radiusBottom),c=Math.min(.015,h*.3,a*.3,b*.3);return Math.abs(a-b)<1e-4?new Jolt.CylinderShapeSettings(h,a,c):new Jolt.TaperedCylinderShapeSettings(h,a,b,c)}
 if(s.type==ST.PLANE){v2.Set(300,300,1);return new Jolt.BoxShapeSettings(v2,.02)}
 throw Error('forme inconnue '+s.type)}
// composé, puis centre de gravité ramené à l'origine du corps : c'est la convention du jeu
function forme(b){const c=new Jolt.StaticCompoundShapeSettings();c.AddRef();b.shapes.forEach((s,i)=>{const o=b.shapeOffsets[i],q=b.shapeOrientations[i];v1.Set(o.x,o.y,o.z-(s.type==ST.PLANE?1:0));q1.Set(q.x,q.y,q.z,q.w);c.AddShapeShapeSettings(v1,q1.Normalized(),forme1(s),0)});
 let R=c.Create();if(R.HasError())throw Error(R.GetError().c_str());let sh=R.Get();sh.AddRef();c.Release();/* la recette est rendue, la forme reste */
 if(b.type!=BT.STATIC){const m=sh.GetCenterOfMass(),x=m.GetX(),y=m.GetY(),z=m.GetZ();if(Math.abs(x)+Math.abs(y)+Math.abs(z)>1e-5){v1.Set(-x,-y,-z);const d=new Jolt.OffsetCenterOfMassShape(sh,v1);d.AddRef();sh.Release();sh=d}}
 return sh}

/* ---------- Corps : un jumeau Jolt par corps du jeu ---------- */
const R=new Map(),parPtr=new Map();let tour=0;
// prises pour le squelette de Boba (jolt-corps.js) : avant chaque sous-pas, contacts de ses os, contacts à ignorer
const PT={avant:null,crochet:null,refuse:null};
function cree(b){const p=b.position,q=b.quaternion,v=b.velocity,w=b.angularVelocity,sh=forme(b),dyn=b.type==BT.DYNAMIC;
 r1.Set(p.x,p.y,p.z);q1.Set(q.x,q.y,q.z,q.w);const s=new Jolt.BodyCreationSettings(sh,r1,q1.Normalized(),dyn?Jolt.EMotionType_Dynamic:b.type==BT.KINEMATIC?Jolt.EMotionType_Kinematic:Jolt.EMotionType_Static,couche(b));
 s.mAllowSleeping=b.allowSleep!==false;s.mLinearDamping=s.mAngularDamping=0;s.mMaxLinearVelocity=400;s.mMaxAngularVelocity=120;
 if(dyn){s.mMotionQuality=Jolt.EMotionQuality_LinearCast;const I=b.inertia;s.mOverrideMassProperties=Jolt.EOverrideMassProperties_MassAndInertiaProvided;const M=s.mMassPropertiesOverride;M.mMass=b.mass;v1.Set(1,1,1);M.mInertia=Jolt.Mat44.prototype.sScale(v1)}
 const B=BI.CreateBody(s);Jolt.destroy(s);sh.Release();if(!ptr(B))throw Error('plus de place pour un corps');
 if(dyn){const m=B.GetMotionProperties(),i=b.invInertia;v1.Set(i.x,i.y,i.z);q1.Set(0,0,0,1);m.SetInverseMass(b.invMass);m.SetInverseInertia(v1,q1)} // masse et inertie lues sur le modèle 3D (physique.js)
 const dort=b.type!=BT.STATIC&&b.sleepState==2,r={b,B,id:B.GetID(),type:b.type,sig:signe(b),co:couche(b),ma:b.mass,ix:b.inertia.x,la:-1,aa:-1,dort,tour,
  px:p.x,py:p.y,pz:p.z,qx:q.x,qy:q.y,qz:q.z,qw:q.w,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,ro:0,chat:[],tas:[],charge:b.mass||0,mu:.35};
 BI.AddBody(r.id,b.type==BT.STATIC||dort?PAS:ACT);R.set(b,r);parPtr.set(ptr(B),r);if(b.type!=BT.STATIC&&!dort)vit(r);return r}
function ote(r){parPtr.delete(ptr(r.B));BI.RemoveBody(r.id);BI.DestroyBody(r.id);R.delete(r.b)}
function vit(r){const v=r.b.velocity,w=r.b.angularVelocity;v1.Set(v.x,v.y,v.z);v2.Set(w.x,w.y,w.z);BI.SetLinearAndAngularVelocity(r.id,v1,v2);r.vx=v.x;r.vy=v.y;r.vz=v.z;r.wx=w.x;r.wy=w.y;r.wz=w.z}
function envoie(b,h){let r=R.get(b);if(r&&(r.type!=b.type||r.ma!=b.mass||r.ix!=b.inertia.x||r.sig!=signe(b))){ote(r);r=null}if(!r)r=cree(b);r.tour=tour;
 const p=b.position,q=b.quaternion,st=b.type==BT.STATIC;const c=(b.collisionFilterGroup&255)*256+(b.collisionFilterMask&255);if(r.c!==c){if(r.c!==undefined)BI.SetObjectLayer(r.id,couche(b));r.c=c}
 const veut=!st&&b.sleepState==2;
 if(p.x!==r.px||p.y!==r.py||p.z!==r.pz||q.x!==r.qx||q.y!==r.qy||q.z!==r.qz||q.w!==r.qw){if(!isFinite(p.x+p.y+p.z+q.x+q.y+q.z+q.w))throw Error('position non finie');r1.Set(p.x,p.y,p.z);q1.Set(q.x,q.y,q.z,q.w);BI.SetPositionAndRotation(r.id,r1,q1.Normalized(),st||veut?PAS:ACT);r.px=p.x;r.py=p.y;r.pz=p.z;r.qx=q.x;r.qy=q.y;r.qz=q.z;r.qw=q.w}
 if(st)return;
 if(veut!=r.dort){r.dort=veut;if(veut)BI.DeactivateBody(r.id);else BI.ActivateBody(r.id)}
 if(veut)return;
 const v=b.velocity,w=b.angularVelocity;
 if(b.type==BT.DYNAMIC){ // amorti de l'air : même loi que le moteur d'origine
  const a=b.linearDamping,d=b.angularDamping;if(a!==r.la){r.la=a;r.kl=Math.pow(1-a,h)}if(d!==r.aa){r.aa=d;r.ka=Math.pow(1-d,h)}if(a){v.x*=r.kl;v.y*=r.kl;v.z*=r.kl}if(d){w.x*=r.ka;w.y*=r.ka;w.z*=r.ka}
  const f=b.force,t=b.torque;if(f.x||f.y||f.z||t.x||t.y||t.z){v1.Set(f.x,f.y,f.z);v2.Set(t.x,t.y,t.z);BI.AddForceAndTorque(r.id,v1,v2,ACT)}}
 if(v.x!==r.vx||v.y!==r.vy||v.z!==r.vz||w.x!==r.wx||w.y!==r.wy||w.z!==r.wz)vit(r);
 r.ro=r.chat.length=0;let m=b.mass;for(const u of r.tas)m+=u.charge;r.charge=Math.min(m,40);r.tas.length=0}

/* ---------- Contacts : matières du jeu, puis ce que chaque objet a senti (bruits, casse, réactions de Boba) ---------- */
const evts=[],matiere=(a,b)=>(a.material&&b.material&&W.getContactMaterial(a.material,b.material))||W.defaultContactMaterial;
function note(b,o,v,vt,e){if(!b.objet||b.type!=BT.DYNAMIC||o.type==BT.KINEMATIC)return;if(v>.75){const k=PHY.chocs.get(b);if(!k||e>k.e)PHY.chocs.set(b,{e,v,o})}if(vt===null)return;const f=b.mass*G,q=PHY.frotte.get(b);if(q){if(vt>q.g){q.g=vt;q.o=o}}else PHY.frotte.set(b,{g:vt,f,o})}
const part=(b,rx,ry,rz,nx,ny,nz)=>{if(b.type!=BT.DYNAMIC)return 0;const x=ry*nz-rz*ny,y=rz*nx-rx*nz,z=rx*ny-ry*nx,e=b.invInertiaWorld.elements;return b.invMass+x*(e[0]*x+e[1]*y+e[2]*z)+y*(e[3]*x+e[4]*y+e[5]*z)+z*(e[6]*x+e[7]*y+e[8]*z)};
// direction d'une poussée de Boba ; sur ou sous l'objet, seule la part à plat compte : ce qu'elle porte ne s'enfonce pas
const pousse=(r,x,y,z)=>{const l=Math.abs(y)<.7?0:Math.hypot(x,z);if(!l)r.chat.push(x,y,z,1);else if(l>.05)r.chat.push(x/l,0,z/l,0)};
function contact(p1,p2,pm,ps,neuf){const ra=parPtr.get(p1),rb=parPtr.get(p2);if(!ra||!rb){if(PT.crochet)PT.crochet(p1,p2,Jolt.wrapPointer(pm,Jolt.ContactManifold),Jolt.wrapPointer(ps,Jolt.ContactSettings),neuf,parPtr);return}const a=ra.b,b=rb.b,M=Jolt.wrapPointer(pm,Jolt.ContactManifold),C=Jolt.wrapPointer(ps,Jolt.ContactSettings);
 let u=M.mWorldSpaceNormal;const nx=u.GetX(),ny=u.GetY(),nz=u.GetZ(),prof=M.mPenetrationDepth;u=M.GetWorldSpaceContactPointOn1(0);const X=u.GetX(),Y=u.GetY(),Z=u.GetZ(); // la normale va de a vers b
 const ax=X-ra.px,ay=Y-ra.py,az=Z-ra.pz,bx=X-rb.px,by=Y-rb.py,bz=Z-rb.pz,rx=rb.vx+rb.wy*bz-rb.wz*by-ra.vx-ra.wy*az+ra.wz*ay,ry=rb.vy+rb.wz*bx-rb.wx*bz-ra.vy-ra.wz*ax+ra.wx*az,rz=rb.vz+rb.wx*by-rb.wy*bx-ra.vz-ra.wx*ay+ra.wy*ax;
 const vn=rx*nx+ry*ny+rz*nz,v=-vn,vt=Math.sqrt(Math.max(0,rx*rx+ry*ry+rz*rz-vn*vn)),cm=matiere(a,b);
 C.mCombinedFriction=(cm.mu??cm.friction)*(vt<.12?1.2:1);C.mCombinedRestitution=v<.55?0:cm.restitution*Math.min(1,(v-.55)/.9)*Math.pow(Math.max(1,v/5),-.22);
 if(prof>-.012){
  // ce qui est posé dessus pèse : une pile résiste mieux qu'une assiette
  if(ny>.7){rb.mu=cm.mu??.35;if(a.type==BT.DYNAMIC&&b.type==BT.DYNAMIC&&!ra.tas.includes(rb))ra.tas.push(rb)}else if(ny<-.7){ra.mu=cm.mu??.35;if(a.type==BT.DYNAMIC&&b.type==BT.DYNAMIC&&!rb.tas.includes(ra))rb.tas.push(ra)}
  const ro=cm.ro||0;if(a.type==BT.DYNAMIC)ra.ro=Math.max(ra.ro,ro*Math.sqrt(ax*ax+ay*ay+az*az));if(b.type==BT.DYNAMIC)rb.ro=Math.max(rb.ro,ro*Math.sqrt(bx*bx+by*by+bz*bz));
 }
 // Boba ne pousse pas plus fort que son corps ne le permet : chaque direction de contact est gardée pour borner la poussée après le pas, même quand le contact n'est encore qu'annoncé (Jolt pousse l'objet avant de le toucher)
 // trop lourd pour elle : l'objet ne bouge pas du tout, il fait mur
 if(a.type==BT.KINEMATIC&&b.type==BT.DYNAMIC){if(rb.charge*G*rb.mu*1.2>EFFORT*.9){C.mInvMassScale2=0;C.mInvInertiaScale2=0}pousse(rb,nx,ny,nz)}else if(b.type==BT.KINEMATIC&&a.type==BT.DYNAMIC){if(ra.charge*G*ra.mu*1.2>EFFORT*.9){C.mInvMassScale1=0;C.mInvInertiaScale1=0}pousse(ra,-nx,-ny,-nz)}
 const e=v>.75?.5*v*v/(part(a,ax,ay,az,nx,ny,nz)+part(b,bx,by,bz,nx,ny,nz)||1):0,g=prof>-.012?vt:null;note(a,b,v,g,e);note(b,a,v,g,e);
 if(neuf){const c={ni:{x:nx,y:ny,z:nz},bi:a,bj:b,getImpactVelocityAlongNormal:()=>vn};evts.push(a,b,c)}}
const CL=new Jolt.ContactListenerJS();CL.OnContactValidate=(a,b)=>PT.refuse&&PT.refuse(a,b,parPtr)?Jolt.ValidateResult_RejectAllContactsForThisBodyPair:Jolt.ValidateResult_AcceptAllContactsForThisBodyPair;CL.OnContactAdded=(a,b,m,s)=>contact(a,b,m,s,true);CL.OnContactPersisted=(a,b,m,s)=>contact(a,b,m,s,false);CL.OnContactRemoved=()=>{};PS.SetContactListener(CL);

/* ---------- Le pas ---------- */
const evC={type:'collide',body:null,contact:null},evP={type:'postStep'},evD={type:'sleep'},evR={type:'wakeup'},stat={pas:0,ms:0,actifs:0,ignores:0};
function recoit(r,h){const b=r.b;if(r.type==BT.STATIC||r.dort)return;b.previousPosition.copy(b.position);b.previousQuaternion.copy(b.quaternion);const act=r.B.IsActive();
 let u=r.B.GetPosition();const p=b.position,q=b.quaternion,v=b.velocity,w=b.angularVelocity;r.px=p.x=u.GetX();r.py=p.y=u.GetY();r.pz=p.z=u.GetZ();u=r.B.GetRotation();r.qx=q.x=u.GetX();r.qy=q.y=u.GetY();r.qz=q.z=u.GetZ();r.qw=q.w=u.GetW();
 b.aabbNeedsUpdate=true;if(r.type!=BT.DYNAMIC)return;stat.actifs++;
 const ax=v.x,ay=v.y,az=v.z,wx=w.x,wy=w.y,wz=w.z;u=r.B.GetLinearVelocity();r.vx=v.x=u.GetX();r.vy=v.y=u.GetY();r.vz=v.z=u.GetZ();u=r.B.GetAngularVelocity();r.wx=w.x=u.GetX();r.wy=w.y=u.GetY();r.wz=w.z=u.GetZ();b.updateInertiaWorld();
 for(let c=r.chat,i=0;i<c.length;i+=4){const x=c[i],y=c[i+1],z=c[i+2],d=(v.x-ax)*x+(v.y-ay)*y+(v.z-az)*z,m=EFFORT*h*b.invMass;if(d>m){const f=m/d;/* le frottement du contact est borné avec lui */v.x=ax+(v.x-ax)*f;v.z=az+(v.z-az)*f;if(c[i+3]&&v.y>ay)v.y=ay+(v.y-ay)*f;w.x=wx+(w.x-wx)*f;w.y=wy+(w.y-wy)*f;w.z=wz+(w.z-wz)*f}}
 if(r.ro){const s=Math.sqrt(w.x*w.x+w.y*w.y+w.z*w.z);if(s>1e-6){const e=b.invInertiaWorld.elements,x=w.x/s,y=w.y/s,z=w.z/s,k=r.ro*b.mass*G*h*(x*(e[0]*x+e[1]*y+e[2]*z)+y*(e[3]*x+e[4]*y+e[5]*z)+z*(e[6]*x+e[7]*y+e[8]*z)),f=k<s?1-k/s:0;w.x*=f;w.y*=f;w.z*=f}}
 if(!act){r.dort=true;b.sleepState=2;v.x=v.y=v.z=w.x=w.y=w.z=r.vx=r.vy=r.vz=r.wx=r.wy=r.wz=0;b.dispatchEvent(evD)}}
function pas(h){const t0=performance.now();W.dt=h;tour++;const L=W.bodies;for(let i=0;i<L.length;i++)envoie(L[i],h);if(R.size!=L.length)for(const r of R.values())if(r.tour!=tour)ote(r);
 if(PT.avant)PT.avant(h);JI.Step(h,1);stat.actifs=0;
 for(const r of R.values()){if(r.dort&&r.type==BT.DYNAMIC&&r.B.IsActive()){r.dort=false;r.b.sleepState=0;r.b.dispatchEvent(evR)}recoit(r,h)}
 W.clearForces();W.stepnumber++;
 for(let i=0;i<evts.length;i+=3){evC.contact=evts[i+2];evC.body=evts[i+1];evts[i].dispatchEvent(evC);evC.body=evts[i];evts[i+1].dispatchEvent(evC)}evts.length=0;
 W.dispatchEvent(evP);stat.pas++;stat.ms+=performance.now()-t0}
W.internalStep=function(h){try{pas(h)}catch(e){console.error('Jolt arrêté, moteur d’origine repris : '+(e&&e.stack||e));W.internalStep=origine;W.moteur='cannon';W.internalStep(h)}};
W.moteur='jolt';
return Object.assign(PT,{stat,R,JI,Jolt})};
