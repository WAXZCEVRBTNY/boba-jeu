/* ============================================================================
   LE CORPS DE BOBA DANS JOLT, QUAND ELLE PERD LE CONTRÔLE
   17 os rigides dans le même monde que les meubles et les objets, reliés par 16 articulations à butées. Chaque articulation a un moteur :
   un ressort qui tire vers la posture voulue. Sa fréquence dit le tonus : basse, elle est molle ; haute, elle se reprend.
   Même interface que ragdoll.js (on, w, ph, part, tick, os, mesure, frot, arrete), qui sert de secours si Jolt s'arrête.
   Repos : tous les os à rotation nulle, articulations aux positions R (repère de la chatte). Unités du jeu (4 = 1 m).
   ============================================================================ */
window.RAGDOLL_JOLT=function(ctx){
const{THREE,R,S,cat,pos,quat,solides,PONT,W,catB,FT}=ctx,{Jolt,JI}=PONT,PS=JI.GetPhysicsSystem(),BI=PS.GetBodyInterface(),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Qn=()=>new THREE.Quaternion(),G=39,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(x,a,b)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const secours=RAGDOLL(ctx),X1=V(1,0,0),UP=V(0,1,0);

/* ---------- 1. Les os : [nom, parent, bout, rayon, masse] ; articulation : [flexion : centre, demi-plage ; écart ; torsion] ---------- */
// flexion autour de l'axe gauche-droite : positive, le bout de l'os part vers l'arrière
const OS=[['hips',null,R.spine,.19,.95],['spine','hips',R.chest,.18,.8,0,.36,.34,.2],['chest','spine',V(0,.85,.46),.19,.95,0,.34,.32,.2],['neck','chest',R.head,.11,.22,.08,.4,.42,.25],['head','neck',V(0,1.13,.9),.155,.42,.14,.4,.42,.38]];
for(const s of['L','R'])OS.push(['fu'+s,'chest',R['fl'+s],.085,.16,0,1.15,.45,.35],['fl'+s,'fu'+s,R['fp'+s],.055,.09,-.75,1.1,.14,.2],['fp'+s,'fl'+s,V(s=='L'?.122:-.122,.05,.43),.045,.05,.4,.85,.16,.15],
 ['hu'+s,'hips',R['hl'+s],.1,.24,-.15,1.05,.42,.3],['hl'+s,'hu'+s,R['hm'+s],.065,.13,.45,.95,.12,.15],['hm'+s,'hl'+s,R['hp'+s],.045,.07,-.3,.8,.12,.12]);
const n=OS.length,ID={};OS.forEach((o,i)=>ID[o[0]]=i);const PA=OS.map(o=>o[1]?ID[o[1]]:-1),MA=OS.map(o=>o[4]),MT=MA.reduce((a,b)=>a+b),TORSE=[0,1,2],MTO=MA[0]+MA[1]+MA[2];
const v1=new Jolt.Vec3(),v2=new Jolt.Vec3(),r1=new Jolt.RVec3(),q1=new Jolt.Quat(0,0,0,1),ACT=Jolt.EActivation_Activate;
const B=[],BID=[],AR=[],parPtr=new Map();
// même couche que les sphères du corps de la chatte : ce qu'elles ne touchent pas, le squelette ne le touche pas non plus. Entre ses os, seul le bas des pattes bute contre le tronc
const COUCHE=Jolt.ObjectLayerPairFilterMask.prototype.sGetObjectLayer(2,255);
OS.forEach(([k,,bout,r,m],i)=>{const d=bout.clone().sub(R[k]),l=d.length(),c=d.clone().multiplyScalar(.5),q=Qn().setFromUnitVectors(UP,d.clone().normalize());
 v1.Set(c.x,c.y,c.z);q1.Set(q.x,q.y,q.z,q.w);const cap=new Jolt.CapsuleShapeSettings(Math.max(.01,l/2-(i<5?r*.35:0)),r),st=new Jolt.RotatedTranslatedShapeSettings(v1,q1.Normalized(),cap),sh=st.Create().Get();
 r1.Set(R[k].x,R[k].y,R[k].z);q1.Set(0,0,0,1);const s=new Jolt.BodyCreationSettings(sh,r1,q1,Jolt.EMotionType_Dynamic,COUCHE);
 s.mOverrideMassProperties=Jolt.EOverrideMassProperties_CalculateInertia;s.mMassPropertiesOverride.mMass=m;s.mInertiaMultiplier=i<5?1.3:3;s.mAllowSleeping=false;s.mLinearDamping=.12;s.mAngularDamping=.8;s.mMaxLinearVelocity=24;s.mMaxAngularVelocity=26;s.mNumVelocityStepsOverride=14;s.mNumPositionStepsOverride=4;s.mMotionQuality=Jolt.EMotionQuality_LinearCast;
 const b=BI.CreateBody(s);Jolt.destroy(s);B.push(b);BID.push(b.GetID());parPtr.set(Jolt.getPointer(b),i)});
OS.forEach(([k,p,bout,,,cen,fl,ec,to],i)=>{if(!p)return;const c=new Jolt.SwingTwistConstraintSettings();c.mSpace=Jolt.EConstraintSpace_WorldSpace;const t=bout.clone().sub(R[k]).normalize(),pl=t.clone().cross(X1).normalize(),t1=t.clone().applyAxisAngle(X1,cen),p1=pl.clone().applyAxisAngle(X1,cen);
 r1.Set(R[k].x,R[k].y,R[k].z);c.mPosition1=r1;c.mPosition2=r1;v1.Set(t1.x,t1.y,t1.z);c.mTwistAxis1=v1;v1.Set(p1.x,p1.y,p1.z);c.mPlaneAxis1=v1;v1.Set(t.x,t.y,t.z);c.mTwistAxis2=v1;v1.Set(pl.x,pl.y,pl.z);c.mPlaneAxis2=v1;
 c.mSwingType=Jolt.ESwingType_Pyramid;c.mPlaneHalfConeAngle=fl;c.mNormalHalfConeAngle=ec;c.mTwistMinAngle=-to;c.mTwistMaxAngle=to;c.mMaxFrictionTorque=.02;
 for(const m of[c.mSwingMotorSettings,c.mTwistMotorSettings]){m.mSpringSettings.mFrequency=2;m.mSpringSettings.mDamping=1}
 const a=Jolt.castObject(c.Create(B[PA[i]],B[i]),Jolt.SwingTwistConstraint);a.AddRef();Jolt.destroy(c);a.SetSwingMotorState(Jolt.EMotorState_Position);a.SetTwistMotorState(Jolt.EMotorState_Position);AR.push({a,i,k,cible:0,fl,ec,to})});

/* ---------- 2. État ---------- */
const fr={v:0,pt:0,m:0,q:''},rd={on:0,w:0,t:0,ph:0,mesure:{choc:0,tours:0,duree:0,coups:0},frot:fr,moteur:'jolt'};
const P=OS.map(()=>V()),Q=OS.map(()=>Qn()),U=OS.map(()=>V()),OM=OS.map(()=>V()),DEC=OS.map(()=>V());
let dedans=0,vieux=0,mou=.5,ph=0,tPh=0,air=0,leve=0,sonT=0,vit=0,haut=1,roulis=0,appui=0,MU=.6,tonus=-1,sol=0,masques=null,tenue=0,troncs=[],pieds=0,pose4=0,ouv=0,td=0;
const A=V(),C=V(),D=V(),E=V(),X=V(),Y=V(),Z=V(),QI=Qn(),QY=Qn(),qa=Qn();
const O={};for(const k in R)if(ID[k]!=null||/^hp[LR]$/.test(k))O[k]={p:V(),q:Qn()};
const lis=()=>{for(let i=0;i<n;i++){let u=B[i].GetPosition();P[i].set(u.GetX(),u.GetY(),u.GetZ());u=B[i].GetRotation();Q[i].set(u.GetX(),u.GetY(),u.GetZ(),u.GetW());u=B[i].GetLinearVelocity();U[i].set(u.GetX(),u.GetY(),u.GetZ());u=B[i].GetAngularVelocity();OM[i].set(u.GetX(),u.GetY(),u.GetZ())}};
const ecritV=i=>{v1.Set(U[i].x,U[i].y,U[i].z);v2.Set(OM[i].x,OM[i].y,OM[i].z);BI.SetLinearAndAngularVelocity(BID[i],v1,v2)};
const muscles=(f,am)=>{const c=f*100+am;if(Math.abs(c-tonus)<8)return;tonus=c;for(const{a,k}of AR){const d=/^(ne|he)/.test(k)?1.7:/^(sp|ch)/.test(k)?1.8:1;for(const m of[a.GetSwingMotorSettings(),a.GetTwistMotorSettings()]){const s=m.mSpringSettings;s.mFrequency=f*d;s.mDamping=am}}};
const cible=(r,an)=>{if(Math.abs(an-r.cible)<.004)return;r.cible=an;q1.Set(Math.sin(an/2),0,0,Math.cos(an/2));r.a.SetTargetOrientationBS(q1)};
function entre(){if(dedans)return;dedans=1;for(let i=0;i<n;i++)BI.AddBody(BID[i],ACT);for(const r of AR)PS.AddConstraint(r.a);masques=catB.map(c=>c.b.collisionFilterMask);if(!tenue)for(const c of catB)c.b.collisionFilterMask=0;PONT.avant=h=>tenue?mode?suit(h):serre(h):muscle(h);PONT.crochet=touche;PONT.refuse=refuse}
function sort(){if(!dedans)return;dedans=0;PONT.avant=PONT.crochet=PONT.refuse=null;for(const r of AR)PS.RemoveConstraint(r.a);for(let i=0;i<n;i++)BI.RemoveBody(BID[i]);catB.forEach((c,i)=>c.b.collisionFilterMask=masques[i])}

/* ---------- 3. Départ : la pose de l'animation passe aux os rigides ---------- */
function part(o={}){
 if(tenue)lache();pieds=0;
 if(W.moteur!='jolt'||vieux&&rd.on){vieux=1;secours.part(o);copie();return}vieux=0;
 if(rd.on&&rd.w>.6){if(o.v){lis();for(let i=0;i<n;i++){U[i].x+=o.v[0];U[i].y+=o.v[1];U[i].z+=o.v[2];ecritV(i)}}return}
 cat.updateMatrixWorld();cat.getWorldQuaternion(QY);
 for(let i=0;i<n;i++){const k=OS[i][0],p=PA[i];Q[i].copy(QY).multiply(quat[k]).normalize();cat.localToWorld(A.copy(pos[k]));if(p<0)P[i].copy(A);else P[i].subVectors(R[k],R[OS[p][0]]).applyQuaternion(Q[p]).add(P[p]);DEC[i].subVectors(A,P[i]);if(DEC[i].length()>.25)DEC[i].setLength(.25)}
 // elle entrait déjà un peu dans le mur : tout le corps recule d'abord, sans prendre de vitesse
 if(o.n){let d=0;for(let i=0;i<n;i++)for(const b of solides){const{x,y,z}=P[i],r=OS[i][3];if(b.fin||b.y0>y||b.y1<y||x<b.x0-r||x>b.x1+r||z<b.z0-r||z>b.z1+r)continue;const q=o.n[0]>0?b.x1+r-x:o.n[0]<0?x-b.x0+r:o.n[1]>0?b.z1+r-z:z-b.z0+r;if(q<1.4)d=Math.max(d,q)}for(let i=0;i<n;i++){P[i].x+=o.n[0]*d;P[i].z+=o.n[1]*d;DEC[i].x-=o.n[0]*d;DEC[i].z-=o.n[1]*d}}
 // un os déjà dans un meuble : tout le corps se dégage par le côté le plus proche
 for(let k=0;k<5;k++){let m=.02,ax=0,az=0;for(let i=0;i<n;i++)for(const b of solides){const{x,y,z}=P[i],r=OS[i][3]*.7;if(b.fin||y<b.y0||y>b.y1)continue;const a=x-b.x0+r,c=b.x1+r-x,d=z-b.z0+r,e=b.z1+r-z,q=Math.min(a,c,d,e);if(q>m&&q<.6){m=q;ax=q==a?-q:q==c?q:0;az=ax?0:q==d?-q:q}}if(!ax&&!az)break;for(let i=0;i<n;i++){P[i].x+=ax;P[i].z+=az;DEC[i].x-=ax;DEC[i].z-=az}}
 const v=o.v||[0,0,0],w=o.tourne||[0,0,0],c=C.addVectors(P[0],P[2]).multiplyScalar(.5);
 for(let i=0;i<n;i++){r1.Set(P[i].x,P[i].y,P[i].z);q1.Set(Q[i].x,Q[i].y,Q[i].z,Q[i].w);BI.SetPositionAndRotation(BID[i],r1,q1,Jolt.EActivation_DontActivate)}
 entre();
 for(let i=0;i<n;i++){const u=B[i].GetCenterOfMassPosition(),x=u.GetX()-c.x,y=u.GetY()-c.y,z=u.GetZ()-c.z;OM[i].set(w[0],w[1],w[2]);U[i].set(v[0]+w[1]*z-w[2]*y,v[1]+w[2]*x-w[0]*z,v[2]+w[0]*y-w[1]*x);ecritV(i)}
 Object.assign(rd,{on:1,w:1,t:0,ph:0});rd.mesure={choc:o.choc||0,tours:0,duree:0,coups:0};mou=o.mou??.55;ph=0;tPh=0;air=0;leve=0;roulis=0;haut=1;appui=0;tonus=-1;vit=Math.hypot(...v)}

/* ---------- 4. Contacts : frottement, bruits ---------- */
// les murs invisibles qui suivent les humains sont laissés de côté : leurs corps (capsules) s'en chargent
const FIN=new Set();let vuS=0;const refuse=(p1,p2,parP)=>{if(vuS!=solides.length){vuS=solides.length;FIN.clear();for(const s of solides)if(s.fin&&s.b)FIN.add(s.b)}const a=parPtr.has(p1),b=parPtr.has(p2);if(!a&&!b)return false;if(tenue&&!mode)return true;if(a&&b){const i=parPtr.get(p1),j=parPtr.get(p2),t=Math.min(i,j),m=Math.max(i,j);return!(t<3&&/^(fl|fp|hl|hm)/.test(OS[m][0]))}const r=parP.get(a?p2:p1);if(mode&&(sans||!r||r.b.mass>0||IGN.has(r.b)))return true;return!!r&&(r.b.type==4||FIN.has(r.b))};
const EV=[];
function touche(p1,p2,M,K,neuf,parP){const i1=parPtr.get(p1),i=i1??parPtr.get(p2);if(i==null)return;if(mode){K.mCombinedFriction=i<5||i1!=null&&parPtr.has(p2)?.1:mode==2?.12:.7;K.mCombinedRestitution=0;return}if(i1!=null&&parPtr.has(p2)){K.mCombinedFriction=.1;K.mCombinedRestitution=0;return}const s=i1!=null?-1:1,r=parP.get(s<0?p2:p1);let u=M.mWorldSpaceNormal;const nx=u.GetX()*s,ny=u.GetY()*s,nz=u.GetZ()*s,prof=M.mPenetrationDepth;u=M.GetWorldSpaceContactPointOn1(0);const x=u.GetX(),y=u.GetY(),z=u.GetZ();
 const b=r&&r.b,vb=b&&b.velocity,dx=U[i].x-(vb?vb.x:0),dy=U[i].y-(vb?vb.y:0),dz=U[i].z-(vb?vb.z:0),vn=dx*nx+dy*ny+dz*nz,vt=Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-vn*vn)),plat=ny>.7,patte=i>4;
 K.mCombinedFriction=plat?patte?MU*(ph==2?3:1.3):MU:.3;K.mCombinedRestitution=vn<-.6?patte?.1:.24:0;
 if(prof<-.015&&vn>-.6)return;if(!patte)appui=1;if(plat&&pieds)pose4=1;
 if(!patte&&vt>.2){if(vt>fr.v){fr.v=vt;fr.q=plat?'sol':'mur'}if(!(fr.m>>i&1)){fr.m|=1<<i;fr.pt++}}
 if(neuf&&!patte&&vn<-1.6&&sonT<=0){sonT=.09;rd.mesure.coups++;EV.push(x,y,z,-vn,plat?y<sol+.12?'sol':'dessus':'mur',i)}
 // un objet bousculé par elle fait son bruit de choc
 if(neuf&&b&&b.objet&&b.type==1&&-vn>.75){const k=ctx.PHY.chocs.get(b),e=.5*b.mass*vn*vn;if(!k||e>k.e)ctx.PHY.chocs.set(b,{e,v:-vn,o:catB[0].b})}}

/* ---------- 5. À chaque sous-pas : réflexe de retournement, puis elle se hisse ---------- */
function muscle(h){lis();
 Y.copy(UP).applyQuaternion(Q[0]);D.copy(UP).applyQuaternion(Q[2]);haut=(Y.y+D.y)/2;Z.subVectors(P[2],P[0]).normalize();
 let dw=0;if(haut<.93){X.addVectors(Y,D);if(X.lengthSq()<1e-4)X.copy(Y);X.normalize();const up=E.copy(UP).addScaledVector(Z,-Z.y);if(up.lengthSq()>.02){up.normalize();const a=Math.atan2(C.crossVectors(X,up).dot(Z),X.dot(up)),f=ph==0?(pieds?170:air>.1?30:3):ph==1?105:140;if(Math.abs(a)>2.9&&!roulis)roulis=Math.random()<.5?1:-1;const e=Math.abs(a)>2.6&&roulis?roulis*3:a;let om=0;for(const i of TORSE)om+=OM[i].dot(Z)*MA[i]/MTO;dw=clamp(e,-2.4,2.4)*f*h-om*Math.min(1,(ph==0&&!pieds?.4:pieds&&!ph?20:14)*h)}}else roulis=0;
 // autour de l'axe du dos seulement : elle se vrille, elle ne fait pas la roue
 let my=0;if(ph==2){my=sol+lerp(.34,.74,ss(leve,.05,.5))}
 for(let i=0;i<n;i++){let ch=0;if(dw){const u=B[i].GetCenterOfMassPosition();A.set(u.GetX(),u.GetY(),u.GetZ()).sub(P[1]);C.crossVectors(Z,A);U[i].addScaledVector(C,dw);OM[i].addScaledVector(Z,dw);ch=1}
  if(my&&i<3&&P[i].y<my){const a=((my-P[i].y)*260-U[i].y*24+G*.9)*MT/MTO*.85;if(a>0){U[i].y+=a*h;ch=1}}
  if(ph==2&&i<3){const k=Math.exp(-h*5);U[i].x*=k;U[i].z*=k;OM[i].multiplyScalar(k);ch=1}
  // échappée : les pattes tendues freinent le tronc sur la fin de la chute, puis plient
  if(pieds&&ph!=1&&i<5&&haut>.2&&P[i].y<1.25){const v=-Math.max(0,P[i].y-(i<3?.42:.6))*17;if(U[i].y<v){U[i].y=v;ch=1}}
  if(ch)ecritV(i)}}

/* ---------- 6. Une image ---------- */
const copie=()=>{for(const k of['on','w','t','ph','mesure','vit','haut'])rd[k]=secours[k];rd.frot=secours.frot};
function tick(dt,t){if(!rd.on||!(dt>0))return;if(vieux){secours.tick(dt,t);copie();return}
 if(W.moteur!='jolt'){dedans=0;rd.on=0;rd.w=0;ctx.debout?.(rd.mesure);return}
 rd.frot=fr;const m=rd.mesure;rd.t+=dt;tPh+=dt;sonT-=dt;m.duree=rd.t;lis();for(const c of catB)c.b.collisionFilterMask=0;
 for(const p of P)if(!Number.isFinite(p.x+p.y+p.z)||p.y<-6){sort();rd.on=0;rd.w=0;rd.casse=(rd.casse||0)+1;ctx.debout?.(m);return}
 for(let j=0;j<EV.length;j+=6)ctx.coup?.(EV[j],EV[j+1],EV[j+2],EV[j+3],EV[j+4],EV[j+5]);EV.length=0;
 const cx=(P[0].x+P[2].x)/2,cz=(P[0].z+P[2].z)/2;MU=ctx.glisse(cx,cz)?.2:.62;sol=ctx.sol?ctx.sol(cx,cz):0;
 // les gens : elle rebute contre leurs jambes, sans les traverser
 for(const c of pieds&&rd.t<.4?ctx.tronc():ctx.gens())for(const i of[0,1,2,4]){D.subVectors(c.b,c.a);const u=clamp(C.subVectors(P[i],c.a).dot(D)/(D.lengthSq()||1),0,1);C.copy(c.a).addScaledVector(D,u);D.subVectors(P[i],C);const l=D.length(),r=c.r+OS[i][3]*.8;if(l<r&&l>1e-5){D.divideScalar(l);const vn=U[i].dot(D),but=Math.min(3,(r-l)*14);if(vn<but){U[i].x+=D.x*(but-vn);U[i].z+=D.z*(but-vn);ecritV(i)}if(vn<-1.8&&sonT<=0){sonT=.2;m.coups++;m.choc=Math.max(m.choc,-vn);ctx.coup?.(P[i].x,P[i].y,P[i].z,-vn,'jambe',i)}}}
 for(const[i,id]of[[2,'t'],[0,'h'],[4,'e']]){const q=ctx.porte?.(P[i].x,P[i].z,OS[i][3],id,dt);if(q){U[i].x+=q[0];U[i].z+=q[1];ecritV(i)}}
 const e=(U[0].length()+U[1].length()+U[2].length())/3;vit+=(e-vit)*(1-Math.exp(-dt*12));rd.vit=vit;rd.haut=haut;air=appui?0:air+dt;
 // phases : molle, puis elle se débat pour se remettre sur ses pattes, puis elle se relève
 if(ouv>0){ouv=Math.max(0,ouv-dt/.35);butees(ouv)}
 if(pieds&&ph==0){if(pose4&&rd.t>.12){ph=haut>.3?2:1;tPh=0}else if(rd.t>1.5){ph=1;tPh=0}}
 else if(ph==0&&(rd.t>mou&&(vit<2.2||rd.t>mou+.9))){ph=1;tPh=0}
 if(ph==1&&(haut>.72&&vit<1.7&&tPh>.12||tPh>1.15)){ph=2;tPh=0}
 if(ph==2){leve+=dt*(pieds?1.35:1);rd.w=1-ss(leve,.34,.86);if(leve>=.86){sort();rd.on=0;rd.w=0;ctx.debout?.(m)}}rd.ph=ph;
 muscles(pieds&&ph!=1?9:ph==0?lerp(1.7,2.6,ss(rd.t,0,mou)):ph==1?3.8:lerp(4.5,9,ss(leve,0,.5)),ph==0?.9:1);
 // posture visée : les pattes un peu repliées quand elle est molle, elles pédalent quand elle est en l'air ou sur le dos
 const am=pieds&&!ph?.12:ph==2?0:ph==1?.06+.36*ss(-haut,-.7,-.1):air>.08?.3:.08,rep=pieds&&!ph?.1+.35*(1-ss(P[1].y,.5,1.1)):pieds&&ph==2?.45*(1-ss(leve,.05,.45)):ph==2?0:ph==1?.3:.38;for(const r of AR){const k=r.k,g=(k[2]=='L'?0:Math.PI)+(k[0]=='h'?1.7:0),s=Math.sin(t*15+g),c=Math.max(0,Math.cos(t*15+g));if(r.i<5){cible(r,r.i<3?ph==0?.08*(r.i==1?-1:1):0:r.i==3?ph==0?-.12:-.34:ph==0?.05:.16);continue}
  const y=k.slice(0,2);cible(r,y=='fu'?-am*s*.7:y=='fl'?-rep-am*c:y=='fp'?rep*.7+am*c*.6:y=='hu'?-rep*.5-am*s*.7:y=='hl'?rep+am*c:-rep*.6-am*c*.5)}
 appui=0;fr.v=0;fr.pt=0;fr.m=0;tick.frv=0;
 // la chatte suit son tronc
 A.set(0,0,1).applyQuaternion(Q[0]).add(C.set(0,0,1).applyQuaternion(Q[2]));const l=Math.hypot(A.x,A.z);if(l>.25){const a=Math.atan2(A.x,A.z),d=Math.atan2(Math.sin(a-S.yaw),Math.cos(a-S.yaw));S.yaw+=d*Math.min(1,ss(l,.25,1.2)*(1-Math.exp(-dt*30)))}
 S.x=cx+Math.sin(S.yaw)*.135;S.z=cz+Math.cos(S.yaw)*.135;
 QI.setFromAxisAngle(UP,-S.yaw);const co=Math.cos(S.yaw),si=Math.sin(S.yaw),f=1-ss(rd.t,0,.16),loc=(p,o)=>{const x=p.x-S.x,z=p.z-S.z;return o.set(x*co-z*si,p.y-(S.y||0),x*si+z*co)};
 for(let i=0;i<n;i++){const k=OS[i][0];loc(f>0?A.copy(P[i]).addScaledVector(DEC[i],f):P[i],O[k].p);O[k].q.copy(QI).multiply(Q[i])}
 for(const s of['L','R']){const h=O['hm'+s];O['hp'+s].q.copy(h.q);O['hp'+s].p.subVectors(R['hp'+s],R['hm'+s]).applyQuaternion(h.q).add(h.p)}}

/* ---------- 7. Dans les bras ----------
   L'animation dit la posture (soulevée, bercée) ; vise() la note avant tout mélange. La poitrine suit la main par un ressort ferme, le bassin seulement une fois couchée
   sur l'avant-bras ; tête, pattes et arrière-train suivent par leurs articulations, avec leur poids et leur retard. Le décor est ignoré : c'est l'humain qui évite les meubles. */
const VQ=OS.map(()=>Qn()),VP=V(),VH=Qn(),TP=OS.map(()=>V()),TQ=OS.map(()=>Qn()),TV=V(),TA=V(),DEP=V(),REF=V(),SUIT=V(),OFF=V(),PIED={L:Qn(),R:Qn()},IQ=Qn(),MI=new THREE.Matrix4();let vu=0,kb=0,neufs=0,lib=0;
function vise(k,p,q){const i=ID[k];if(i==null){if((k=='hpL'||k=='hpR')&&quat['hm'+k[2]])PIED[k[2]].copy(quat['hm'+k[2]]).invert().multiply(q);return}if(PA[i]<0){VP.copy(p);VH.copy(q)}else VQ[i].copy(quat[OS[i][1]]).invert().multiply(q).normalize()}
const vers=()=>{cat.getWorldQuaternion(QY);for(let i=0;i<n;i++){const p=PA[i];if(p<0){TQ[i].copy(QY).multiply(VH);TP[i].copy(VP).applyMatrix4(cat.matrixWorld)}else{TQ[i].copy(TQ[p]).multiply(VQ[i]);TP[i].subVectors(R[OS[i][0]],R[OS[p][0]]).applyQuaternion(TQ[p]).add(TP[p])}}};
// portée, les butées s'ouvrent : la posture de l'animation, déjà crédible, dépasse parfois celles d'une chute
const butees=g=>{for(const{a,fl,ec,to}of AR){a.SetPlaneHalfConeAngle(lerp(fl,3.1,g));a.SetNormalHalfConeAngle(lerp(ec,3.1,g));a.SetTwistMinAngle(-lerp(to,3.1,g));a.SetTwistMaxAngle(lerp(to,3.1,g))}};
function lache(){tenue=0;S.grimpeur=0;mode=0;rd.mode=0;sort();butees(0);for(const r of AR)r.cible=9;tonus=-1;rd.w=0;rd.tenue=0}
// ressort implicite (stable à tout pas) ; f : pulsation, en rad/s
const tire=(i,f,h)=>{if(f<1)return;const k=f*f,c=2*f,d=1/(1+c*h+k*h*h);A.subVectors(TP[i],P[i]).add(OFF).multiplyScalar(k).addScaledVector(C.subVectors(TV,U[i]),c);U[i].addScaledVector(A,h*d);U[i].y+=G*h*Math.min(1,f/12);
 QI.copy(Q[i]).invert().premultiply(TQ[i]);if(QI.w<0)QI.set(-QI.x,-QI.y,-QI.z,-QI.w);const s=Math.hypot(QI.x,QI.y,QI.z),a=2*Math.atan2(s,QI.w);A.set(QI.x,QI.y,QI.z).multiplyScalar(s>1e-6?a/s*k:0).addScaledVector(OM[i],-c);OM[i].addScaledVector(A,h*d)};
// REF : où en est la main, avancée à chaque sous-pas vers la cible de l'image ; le corps la suit sans prendre d'avance ni de retard
function serre(h){lis();REF.addScaledVector(TV,h);OFF.subVectors(REF,TP[2]);const l=lib>0?1:0;tire(2,lerp(30,17,S.deb||0),h);tire(1,Math.max(l*24,lerp(7,22,kb)),h);tire(0,Math.max(Math.max(l*24,lerp(0,17,kb)),20*(1-ss(TP[0].y,.5,1.1))),h);tire(3,Math.max(l*20,lerp(5,15,kb)),h);tire(4,Math.max(l*20,lerp(6,14,kb)),h); // la tête repose dans le creux du coude
 for(let i=0;i<n;i++){if(i>2)if(i>4)U[i].y+=G*h*lerp(.15,.45,kb);
  // rien ne traverse le buste de celui qui la porte
  if(l||kb>.6||i<5&&i)continue;for(const c of troncs){D.subVectors(c.b,c.a);B_(i,X);const u=clamp(C.subVectors(X,c.a).dot(D)/(D.lengthSq()||1),0,1);C.copy(c.a).addScaledVector(D,u);D.subVectors(X,C);const q=D.length(),r=c.r+OS[i][3]*.6;if(q<r&&q>1e-4){D.divideScalar(q);const vn=C.copy(U[i]).sub(TV).dot(D),b=Math.min(2,(r-q)*10*(1-kb));if(vn<b)U[i].addScaledVector(D,(b-vn)*.6)}}}
 // près du sol, les pattes se posent et se plient au lieu de passer au travers
 if(P[0].y<2.2)for(let i=0;i<n;i++){A.copy(BOUT[i]).applyQuaternion(Q[i]);const r=i>4?.045:OS[i][3]*.8,y=Math.min(P[i].y,P[i].y+A.y)-r;if(y<.03){const v=Math.min(5,(.03-y)*22);if(U[i].y<v)U[i].y=v}}
 for(let i=0;i<n;i++)ecritV(i)}
const BOUT=OS.map(([k,,b])=>b.clone().sub(R[k]));
const B_=(i,o)=>{const u=B[i].GetCenterOfMassPosition();return o.set(u.GetX(),u.GetY(),u.GetZ())};
/* ---------- 8. Sauts et dérapages ----------
   L'animation garde la main sur le trajet (elle doit retomber où elle a visé) et sur l'intention du geste ; le corps, lui, a son poids. Le tronc suit sa trajectoire par des
   ressorts : fermes en vol, souples à la réception (le corps continue sa descente et les pattes l'amortissent) et à l'arrière dans un dérapage (la croupe chasse).
   Les pattes sont au bout de leurs articulations et butent contre le décor fixe. S.bond : tenu par jump() pendant tout le saut ; S.bm : réception molle (canapé, lit). */
// PT : les quatre pattes. o : os du haut, du milieu, du bout ; a, b : leurs longueurs ; c : part de la pose calculée (pied posé) contre celle de la physique.
const PT=[['fL','fuL','flL','fpL'],['fR','fuR','flR','fpR'],['hL','huL','hlL','hmL'],['hR','huR','hlR','hmR']].map(([k,...o])=>({k,o,i:ID[o[2]],a:R[o[1]].distanceTo(R[o[0]]),b:R[o[2]].distanceTo(R[o[1]]),c:1})),porte=p=>FT[p.k]&&FT[p.k].rc;
let vol=0,tr=0,libre_=0,mode=0,sans=0,sol_=0,fond=20,stop_=0;const IGN=new Set(),RF=OS.map(()=>V()),VT=OS.map(()=>V()),WT=OS.map(()=>V()),TQo=OS.map(()=>Qn()),NU=V(),VP0=V(),DV=V(),TC=OS.map(()=>V()),PC=OS.map(()=>V()),T2=V(),centre=(o,p,q,i)=>o.copy(BOUT[i]).multiplyScalar(.5).applyQuaternion(q).add(p);
// 1 saut et rebond, 2 dérapage, 3 grimpe (pendue par l'avant, la croupe balance), 4 sursaut
const FS=[[28,25,27,17,17],[8,12,17,14,15],[9,14,19,14,14],[21,20,22,13,12]];
const tireS=(i,f,h,g)=>{const k=f*f,c=2*f,d=1/(1+c*h+k*h*h);A.subVectors(RF[i],centre(PC[i],P[i],Q[i],i)).multiplyScalar(k).addScaledVector(C.subVectors(VT[i],U[i]),c);const y0=U[i].y;U[i].addScaledVector(A,h*d);if(mode==2&&f<18){const k2=324,d2=1/(1+36*h+k2*h*h);U[i].y=y0+((RF[i].y-PC[i].y)*k2+(VT[i].y-y0)*36)*h*d2}U[i].y+=g*h; // dérapage : souple à l'horizontale, porté à la verticale
 QI.copy(Q[i]).invert().premultiply(TQ[i]);if(QI.w<0)QI.set(-QI.x,-QI.y,-QI.z,-QI.w);const s=Math.hypot(QI.x,QI.y,QI.z),a=2*Math.atan2(s,QI.w);A.set(QI.x,QI.y,QI.z).multiplyScalar(s>1e-6?a/s*k:0).addScaledVector(C.subVectors(WT[i],OM[i]),c);OM[i].addScaledVector(A,h*d)};
function suit(h){lis();const F=FS[mode-1],m=S.mur==1?0:mode==1&&!S.air?ss(sol_,.12,.42):mode==4&&S.stT>.27?ss(S.stT,.4,.65):1,g=S.air&&mode!=3?G-ALLURE.G:G;for(let i=0;i<n;i++){if(i<5){RF[i].addScaledVector(VT[i],h);tireS(i,lerp(Math.min(fond,F[i]),F[i],m),h,g)}else if(!S.air||mode==3)U[i].y+=G*(mode==3?.65:mode==2?.9:.4)*h; // en freinant, les pattes posées portent leur propre poids : elles ne tirent pas le tronc vers le sol
  // la surface où elle se pose la porte toujours, même un coussin ou un meuble qu'elle vient de franchir
  if(mode==1&&(S.air?S.grimpeur:sol_)&&P[0].y>(S.by||0)+.15){A.copy(BOUT[i]).applyQuaternion(Q[i]);const y=(S.by||0)-(S.bm?.12:0)+(i>4?.03:OS[i][3]*.6)-Math.min(P[i].y,P[i].y+A.y);if(y>0){const u=Math.min(9,y*24);if(U[i].y<u)U[i].y=u}}ecritV(i)}}
const veutS=()=>{if(S.bond>0){S.bond--;return S.bk||1}if(S.air||S.flow||S.trou)return 0;if(S.stT!=null&&S.stT<.7&&S.ve<1.2&&(S.lc=='H'||S.lc=='S'))return 4;if(S.on)return 0;return S.skid>0&&S.pose=='skid'&&S.v>.6||(S.pose=='run'||S.pose=='skid')&&S.v>3.4&&Math.abs(S.slip||0)>(mode==2?.25:.5)?2:0};
function elan(dt,v){vers();for(let i=0;i<5;i++)centre(TC[i],TP[i],TQ[i],i); // Jolt déplace les centres des os, pas leurs articulations
 if(!tenue){stop_=0;tenue=1;rd.tenue=1;rd.w=0;mode=v;lib=0;sol_=0;butees(1);tonus=-1;IGN.clear();PASSE.clear();sans=0;libre_=0;vol=0;tr=0;for(const p of PT)p.c=1;
  for(let i=0;i<n;i++){r1.Set(TP[i].x,TP[i].y,TP[i].z);q1.Set(TQ[i].x,TQ[i].y,TQ[i].z,TQ[i].w);BI.SetPositionAndRotation(BID[i],r1,q1,Jolt.EActivation_DontActivate);U[i].set(S.vx||0,0,S.vz||0);OM[i].set(0,0,0);ecritV(i);if(i<5)RF[i].copy(TC[i]);T2.copy(TP[2]);TQo[i].copy(TQ[i]);VP0.set(S.vx||0,0,S.vz||0);
   // un meuble où elle est déjà enfoncée au départ (coussin, bord) ne la repousse pas
   for(const b of solides){const e=.06,{x,y,z}=TP[i];if(b.b&&x>b.x0+e&&x<b.x1-e&&z>b.z0+e&&z<b.z1-e&&y>b.y0&&y<b.y1-e)IGN.add(b.b)}}entre();
  // sursaut : les quatre pattes s'écartent d'un coup
  if(v==4){const co=Math.cos(S.yaw),si=Math.sin(S.yaw),k=S.stA||1;for(let i=5;i<n;i++){const c=OS[i][0],l=(c[2]=='L'?1:-1)*1.1*k,a=(c[0]=='h'?-.9:.7)*k;U[i].x+=co*l+si*a;U[i].z+=-si*l+co*a;ecritV(i)}}}
 if(v)mode=v;lis();const saut_=D.subVectors(TP[2],T2).length();
 for(let i=0;i<5;i++){VT[i].subVectors(TC[i],RF[i]).divideScalar(dt);if(VT[i].length()>30)VT[i].setLength(30);
  QI.copy(TQo[i]).invert().premultiply(TQ[i]);if(QI.w<0)QI.set(-QI.x,-QI.y,-QI.z,-QI.w);WT[i].set(QI.x,QI.y,QI.z).multiplyScalar(Math.min(2/dt,14/Math.max(1e-4,Math.hypot(QI.x,QI.y,QI.z)))*(mode==2?i<2?.35:.75:1))}
 for(let i=0;i<n;i++)TQo[i].copy(TQ[i]);
 // la détente emporte tout le corps, pattes comprises ; à la réception, rien ne l'arrête d'un coup
 DV.subVectors(VT[1],VP0);VP0.copy(VT[1]);if(S.air&&mode==1&&S.mur!=1&&DV.length()<16)for(let i=0;i<n;i++){U[i].addScaledVector(DV,i<5?.75:.85);U[i].y+=ALLURE.G*dt*.75;ecritV(i)}
 if(S.hal){const h=S.hal*1.7;S.hal=0;if(mode==3)for(const i of[0,1]){U[i].x+=Math.cos(S.yaw)*h*(i?.5:1);U[i].z-=Math.sin(S.yaw)*h*(i?.5:1);ecritV(i)}} // chaque coup de griffe la fait balancer
 sans=S.bm&&!S.air||S.grimpeur&&S.air||libre_?1:0;if(S.air){sol_=0;NU.copy(U[1])}else{if(!sol_)fond=clamp(-NU.y/(2.72*.08),14,34);sol_+=dt}if(S.mur==1||mode==4)fond=15;
 for(const p of P)if(!Number.isFinite(p.x+p.y+p.z)){rd.casse=(rd.casse||0)+1;lache();return}
 // avant le départ et une fois posées, les pattes sont celles de l'animation ; en l'air, elles pendent
 if(S.air)vol=1;for(const p of PT){const c=mode==1?!vol||!S.air||porte(p)?1:S.rk?Math.max(S.rk[p.k[0]],p.k[0]=='f'?S.rk.p:0):0:mode==2?1:0;p.c+=(c-p.c)*(1-Math.exp(-dt*(c?porte(p)||S.air?40:22:18)))}
 // à la réception, l'amorti est calculé (ALLURE.amorti) : le tronc et les pattes le suivent ; la tête et la queue gardent leur élan
 {const c=mode==1&&vol&&(S.rc?S.rc.c.f>0:!S.air)?1:0;tr+=(c-tr)*(1-Math.exp(-dt*(c?60:18)))}
 // partie ailleurs, ou coincée derrière un meuble : l'animation reprend seule
 if(saut_>1.2){lache();return}rd.ec=Math.max(centre(PC[2],P[2],Q[2],2).distanceTo(RF[2]),centre(PC[0],P[0],Q[0],0).distanceTo(RF[0]));rd.mode=mode;if(rd.ec>.36&&S.air)libre_=1; // accrochée à un bord : elle le franchit au lieu d'y rester pendue
 if(rd.ec>.9&&!stop_){stop_=1;rd.stops=(rd.stops||0)+1}
 if(v&&!stop_)rd.w=Math.min(1,rd.w+dt/(mode==4?.06:.18));else{rd.w=Math.max(0,rd.w-dt/(stop_?.1:.26));if(!rd.w&&!v){lache();return}}
 muscles(S.mur==2&&mode==1?13:mode==2?7.5:mode==3?5.5:mode==4?7.5:S.air?7:lerp(4.6,7,ss(sol_,.1,.4)),.85);
 for(const r of AR){const q=VQ[r.i];q1.Set(q.x,q.y,q.z,q.w);r.a.SetTargetOrientationBS(q1)}
 // les os se lisent une image après la trajectoire : on rattrape cette image
 SUIT.set(0,0,0);for(const i of TORSE)SUIT.addScaledVector(U[i],dt*MA[i]/MTO);T2.copy(TP[2]);MI.copy(cat.matrixWorld).invert();IQ.copy(QY).invert();for(let i=0;i<n;i++){const o=O[OS[i][0]];o.p.copy(P[i]).add(SUIT).applyMatrix4(MI);o.q.copy(IQ).multiply(Q[i])}
 for(const s of['L','R']){const h=O['hm'+s],o=O['hp'+s];o.q.copy(h.q).multiply(PIED[s]);o.p.subVectors(R['hp'+s],R['hm'+s]).applyQuaternion(h.q).add(h.p)}}
function tient(dt){if(rd.on||W.moteur!='jolt'){if(tenue)if(rd.on||W.moteur=='jolt')lache();else{tenue=0;dedans=0;rd.w=0;rd.tenue=0}return}if(!(dt>0))return;
 if(S.on!='bras'){const v=window.SAUTS===0?0:veutS();if(tenue&&!mode)lache();if(v||tenue)elan(dt,v);return}if(tenue&&mode)lache();
 const veut=S.on=='bras'&&!S.air&&(S.pose=='soulevee'||S.pose=='bercee');if(!veut&&!tenue)return;
 vers();
 if(!tenue){tenue=1;rd.tenue=1;rd.w=0;kb=0;lib=0;butees(1);tonus=-1;for(let i=0;i<n;i++){r1.Set(TP[i].x,TP[i].y,TP[i].z);q1.Set(TQ[i].x,TQ[i].y,TQ[i].z,TQ[i].w);BI.SetPositionAndRotation(BID[i],r1,q1,Jolt.EActivation_DontActivate);U[i].set(0,0,0);OM[i].set(0,0,0);ecritV(i)}entre();REF.copy(TP[2]);SUIT.set(0,0,0)}
 DEP.subVectors(TP[2],REF);lis();
 // déplacement brusque (changement de pièce, dépose) : tout le corps suit d'un bloc
 if(DEP.length()>.5){for(let i=0;i<n;i++){P[i].add(DEP);r1.Set(P[i].x,P[i].y,P[i].z);q1.Set(Q[i].x,Q[i].y,Q[i].z,Q[i].w);BI.SetPositionAndRotation(BID[i],r1,q1,ACT)}DEP.set(0,0,0);SUIT.set(0,0,0);REF.copy(TP[2])}
 // les mains tremblent un peu d'une image à l'autre : Boba suit leur mouvement, pas leur tremblement
 SUIT.lerp(DEP,1-Math.exp(-dt*7));
 TV.copy(DEP).multiplyScalar(.4/Math.max(dt,.004));if(TV.length()>12)TV.setLength(12);
 for(const p of P)if(!Number.isFinite(p.x+p.y+p.z)||p.distanceTo(TP[2])>4){rd.casse=(rd.casse||0)+1;lache();return}
 kb+=((S.pose=='bercee'?1:0)-kb)*(1-Math.exp(-dt*2.6));if(veut){lib=0;rd.w=Math.min(1,rd.w+dt/.3)}else{lib+=dt;rd.w=Math.max(0,rd.w-dt/.22);if(!rd.w){lache();return}}
 troncs=ctx.tronc?ctx.tronc():[];muscles(lib?7:lerp(2.3,4.6,kb),lib?1:.75);
 td+=dt;const de=S.deb||0;for(const r of AR){const q=VQ[r.i];if(de){const k=r.k,g=(k[2]=='L'?0:Math.PI)+(k[0]=='h'?1.7:0),a=r.i>4?.55*Math.sin(td*17+g+(k[1]=='l'?1.2:0)):r.i<3?.16*Math.sin(td*9+r.i):.2*Math.sin(td*7);QI.setFromAxisAngle(r.i>4?X1:UP,a*de).premultiply(q)}else QI.copy(q);q1.Set(QI.x,QI.y,QI.z,QI.w);r.a.SetTargetOrientationBS(q1)}
 // les os se lisent un pas après la main : on rattrape ce pas
 MI.copy(cat.matrixWorld).invert();IQ.copy(QY).invert();for(let i=0;i<n;i++){const o=O[OS[i][0]];o.p.copy(P[i]).add(SUIT).applyMatrix4(MI);o.q.copy(IQ).multiply(Q[i])}
 for(const s of['L','R']){const h=O['hm'+s],o=O['hp'+s];o.q.copy(h.q).multiply(PIED[s]);o.p.subVectors(R['hp'+s],R['hm'+s]).applyQuaternion(h.q).add(h.p)}}
// elle glisse des bras : plus rien ne la tient, elle garde l'élan de son corps et retombe sur ses pattes
function glisse(o){if(!tenue||mode||rd.on||W.moteur!='jolt')return false;lis();tenue=0;rd.tenue=0;lib=0;vieux=0;for(const c of catB)c.b.collisionFilterMask=0;
 for(let i=0;i<n;i++){DEC[i].copy(SUIT);U[i].x+=o.v[0];U[i].y+=o.v[1];U[i].z+=o.v[2];ecritV(i)}
 for(const r of AR)r.cible=9;tonus=-1;ouv=1;pieds=1;pose4=0;Object.assign(rd,{on:1,w:1,t:0,ph:0});rd.mesure={choc:0,tours:0,duree:0,coups:0};mou=.1;ph=0;tPh=0;air=.2;leve=0;roulis=0;appui=0;vit=3;return true}
// la posture finale de l'image (regard, respiration, appuis compris), notée avant que la physique ne la remplace
function note(){if(S.on=='bras'||rd.on)return;VP.copy(pos.hips);VH.copy(quat.hips);for(let i=1;i<n;i++)VQ[i].copy(quat[OS[i][1]]).invert().multiply(quat[OS[i][0]]).normalize();for(const c of'LR')PIED[c].copy(quat['hm'+c]).invert().multiply(quat['hp'+c])}
// la physique remplace la posture, os par os, une fois celle-ci entièrement calculée
const PAR={hpL:'hmL',hpR:'hmR'};for(const o of OS)PAR[o[0]]=o[1];
const ORDRE=[...OS.map(o=>o[0]),'hpL','hpR'];
function pose(bone){const w=mode?ss(rd.w,0,1):rd.w,h0=pos.head.clone(),i0=quat.head.clone().invert(),or=['earL','earR'].map(k=>[k,pos[k].clone().sub(h0).applyQuaternion(i0),i0.clone().multiply(quat[k])]);
 // fondu : chaque os garde sa place par rapport au précédent
 const loc0={},anim={};if(mode)for(const p of PT)for(const k of[p.o[2],'hp'+p.k[1]])anim[k]=[pos[k],quat[k]];if(mode&&(w<1||tr))for(const k of ORDRE){const a=PAR[k];if(a)loc0[k]=pos[k].clone().sub(pos[a]).applyQuaternion(quat[a].clone().invert())}
 for(const k of ORDRE){const o=O[k],u=mode&&k!='neck'&&k!='head'?w*(1-tr):w,q=quat[k].clone().slerp(o.q,u),b=bone(k),pa=mode&&(w<1||tr)?PAR[k]:null,p=pa?loc0[k].lerp(V().subVectors(R[k],R[pa]),u).applyQuaternion(quat[pa]).add(pos[pa]):pos[k].clone().lerp(o.p,u);b.position.copy(p);b.quaternion.copy(q);pos[k]=p;quat[k]=q}
 if(mode)jambes(bone,anim);
 for(const[k,p,q]of or){const b=bone(k);pos[k]=p.applyQuaternion(quat.head).add(pos.head);quat[k]=quat.head.clone().multiply(q);b.position.copy(pos[k]);b.quaternion.copy(quat[k])}}
// chaque jambe tient entre le tronc et son pied, à longueurs exactes : posé, le pied est celui de l'animation ; en l'air, celui de la physique, jamais sous le sol
const oriente=(k,i,a,b)=>{A.copy(BOUT[i]).applyQuaternion(quat[k]).normalize();C.subVectors(b,a).normalize();quat[k]=quat[k].clone().premultiply(QI.setFromUnitVectors(A,C))};
const BORDS=[],PASSE=new Set(),franchit=(x,y,z)=>{let m=0;for(const b of BORDS){const d=Math.max(b.x0-x,x-b.x1,b.z0-z,z-b.z1,0),e=(b.y1??9)+.045-d*3-y;if(e>m&&e<.7&&y>(b.y0??0)-.05)m=e}return m}; // ce qu’il manque à un pied pour passer au-dessus d’un meuble : celui d’où elle part, celui où elle arrive, ceux qu’elle survole (PASSE)
function jambes(bone,anim){BORDS.length=0;if(mode==1&&S.air&&S.mur!=1)for(const b of solides){const h=b.y1??9;if(b.hum||b.x1<S.x-1.8||b.x0>S.x+1.8||b.z1<S.z-1.8||b.z0>S.z+1.8||h>S.y+1.6)continue;if(h<S.y+.35&&S.x>b.x0-.3&&S.x<b.x1+.3&&S.z>b.z0-.3&&S.z<b.z1+.3)PASSE.add(b);if(PASSE.has(b)||h<(S.by||0)+.35)BORDS.push(b)}const sol=(mode==1&&S.rc?S.by||0:S.y)+.045-cat.position.y+(S.air?0:S.oy||0);
 for(const p of PT){const[h,m,e]=p.o,a=anim[e],W=pos[e].clone().lerp(a[0],p.c),q=quat[e].clone().slerp(a[1],p.c);
  if(mode!=3&&p.c<.99&&(!S.air||S.rc)){const y=Math.min(sol+(S.air&&FT[p.k]&&FT[p.k].pg||0),porte(p)?a[0].y+C.copy(BOUT[p.i]).applyQuaternion(a[1]).y:9)-W.y-A.copy(BOUT[p.i]).applyQuaternion(q).y;if(y>0&&y<.5)W.y+=y}
  if(BORDS.length&&p.c<.99){A.copy(W).applyMatrix4(cat.matrixWorld);C.copy(BOUT[p.i]).applyQuaternion(q).add(W).applyMatrix4(cat.matrixWorld);W.y+=Math.max(franchit(A.x,A.y,A.z),franchit(C.x,C.y,C.z))*(1-p.c)}
  const r=ALLURE.deux(pos[h].toArray(),W.toArray(),pos[m].toArray(),p.a,p.b);pos[m]=V(...r.m);pos[e]=V(...r.w);oriente(h,ID[h],pos[h],pos[m]);oriente(m,ID[m],pos[m],pos[e]);quat[e]=q;
  for(const k of p.o){const b=bone(k);b.position.copy(pos[k]);b.quaternion.copy(quat[k])}
  if(p.k[0]=='h'){const k='hp'+p.k[1],b=bone(k);pos[k]=V().subVectors(R[k],R[e]).applyQuaternion(q).add(pos[e]);quat[k]=quat[k].clone().slerp(anim[k][1],p.c);b.position.copy(pos[k]);b.quaternion.copy(quat[k])}}}
// écart de chaque os à la posture voulue, en degrés (essais)
const ecart=()=>{lis();const e={};for(let i=0;i<n;i++)e[OS[i][0]]=Math.round(Q[i].angleTo(TQ[i])*57.3);return e};
return Object.assign(rd,{part,tick,tient,vise,note,pose,pattes:PT,ecart,glisse,cibles:TP,mode:0,os:k=>vieux?secours.os(k):O[k]||null,os3:P,lis,arrete(){if(tenue)lache();if(vieux)secours.arrete();else sort();rd.on=0;rd.w=0}})};
