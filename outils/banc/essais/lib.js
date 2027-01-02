// Aides communes aux essais, posées dans window.M. Unités du jeu : 4 u = 1 m, 1 u = 25 cm.
()=>{const V3=T.THREE.Vector3,S=T.S,M=window.M={},au=Math.random;
 // place d'un os du chat, au monde
 M.p=(n,o=new V3())=>o.copy(T.bone(n).position).applyMatrix4(T.cat.matrixWorld);
 // squelette au repos, et longueur de chaque os
 const J={hips:[0,.8,-.55],spine:[0,.83,-.12],chest:[0,.8,.28],neck:[0,.92,.52],head:[0,1.16,.76]};
 for(const[s,k]of[[1,'L'],[-1,'R']]){J['fu'+k]=[s*.12,.74,.425];J['fl'+k]=[s*.13,.44,.295];J['fp'+k]=[s*.122,.155,.385];J['hu'+k]=[s*.105,.81,-.59];J['hl'+k]=[s*.158,.51,-.37];J['hm'+k]=[s*.14,.265,-.69];J['hp'+k]=[s*.14,.05,-.6]}
 const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);M.J=J;M.corde0=d(J.hips,J.chest);
 M.seg=[['fuL','flL'],['flL','fpL'],['fuR','flR'],['flR','fpR'],['huL','hlL'],['hlL','hmL'],['hmL','hpL'],['huR','hlR'],['hlR','hmR'],['hmR','hpR'],['hips','spine'],['spine','chest'],['chest','neck'],['neck','head']].map(([a,b])=>[a,b,d(J[a],J[b])]);
 M.pattes=['fpL','fpR','hpL','hpR'];
 // bout d'une patte : doigts de devant, ou de derrière
 M.bout=k=>{const b=T.bone(k);return(k[0]=='f'?new V3(0,-.105,.045):new V3()).applyQuaternion(b.quaternion).add(b.position).applyMatrix4(T.cat.matrixWorld)};
 // écart du pire os de patte à sa longueur : 0.1 = 10 % trop court ou trop long
 M.os=()=>{let m=0,w='';for(const[a,b,l]of M.seg){if(!/^[fh]/.test(a)||a=='hips')continue;const r=Math.abs(M.p(a).distanceTo(M.p(b))/l-1);if(r>m){m=r;w=a+'-'+b}}return[m,w]};
 M.corde=()=>M.p('hips').distanceTo(M.p('chest'))/M.corde0;
 // profondeur d'une boule dans les boîtes du décor (> 0 : elle y entre), et numéro de la boîte
 M.dans=(p,r)=>{let m=0,w=-1;for(let i=0;i<T.solids.length;i++){const s=T.solids[i];if(!s.b||s.b.collisionResponse===false)continue;const a=Math.min(p.x-s.x0,s.x1-p.x,p.y-s.y0,s.y1-p.y,p.z-s.z0,s.z1-p.z)+r;if(a>m){const cx=Math.max(s.x0,Math.min(s.x1,p.x)),cy=Math.max(s.y0,Math.min(s.y1,p.y)),cz=Math.max(s.z0,Math.min(s.z1,p.z)),q=Math.hypot(p.x-cx,p.y-cy,p.z-cz),e=q>0?r-q:a;if(e>m){m=e;w=i}}}return[m,w]};
 M.corps=(...sauf)=>{let m=0,w='';const P=sauf.filter(n=>n&&T.perch[n]&&T.perch[n].box).map(n=>T.perch[n]);for(const c of T.catB){if(/^t\d/.test(c.n))continue;const[q,i]=M.dans(c.b.position,c.r),s=T.solids[i];if(q>m&&!(s&&P.some(p=>s.y1>p.y+.1&&s.x0<p.box[1]&&s.x1>p.box[0]&&s.z0<p.box[5]&&s.z1>p.box[4]))){m=q;w=c.n+' '+M.nom(i)}}return[m,w]};
 M.nom=i=>{const s=T.solids[i];return s?i+':'+[s.x0,s.x1,s.y0,s.y1,s.z0,s.z1].map(v=>+v.toFixed(1)).join('/'):''};
 // tirages reproductibles ; sans argument : ceux du navigateur
 M.graine=n=>{if(n==null){Math.random=au;return}let a=n>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 // n images ; f(i) après chacune, et s'arrête si elle rend true
 M.va=(n,f,dt=1/60)=>{for(let i=0;i<n;i++){T.tick(dt);T.cat.updateMatrixWorld(true);if(f&&f(i)===true)return i}return n};
 // Boba debout, au sol, immobile, sans ordre ni touche
 M.neuf=(x=-7,z=-4,yaw=0)=>{T.C.h.clear();T.C.q=null;T.plan=[];for(let i=0;i<600&&T.RAG.on;i++)T.tick(1/60);S.pitF=null;S.on=null;S.x=x;S.z=z;S.y=0;S.yaw=yaw;S.v=S.vx=S.vz=S.turn=S.want=S.tr=0;S.air=0;S.hy=null;S.flow=null;S.duv=0;S.mur=0;S.rc=S.rv=null;S.rb=0;T.plan=[]};
 // les humains sortent (ils attendent dehors, état prévu par le jeu) : personne dans ses jambes ni sur le canapé ; rend la fonction qui les ramène où ils en étaient
 M.seule=()=>{const L=T.PERS.map(p=>[p,p.Hu.et,p.Hu.plan,p.HUM.G.visible]);for(const[p]of L){p.Hu.et='dehors';p.Hu.plan=[()=>false];p.HUM.G.visible=false;p.hs.deb(90,90);p.hs.lit(90,90)}return()=>{for(const[p,e,l,v]of L){p.Hu.et=e;p.Hu.plan=l;p.HUM.G.visible=v}}};
 // la pièce telle qu'au chargement : chaque objet mobile revient à sa place (ce que les essais d'avant ont laissé par terre la ferait trébucher)
 const PL=T.places_??=[...new Set([...T.dyn,...T.OBJ.tous])].map(d=>[d,d.b.position.clone(),d.b.quaternion.clone()]);
 M.range=()=>{for(const[d,p,q]of PL){if(d.gone||d==S.hold||d.b.position.distanceTo(p)<.05)continue;d.b.position.copy(p);d.b.quaternion.copy(q);d.b.velocity.setZero();d.b.angularVelocity.setZero();d.b.wakeUp()}M.va(40)};
 // écarte les objets mobiles d'un couloir, et les humains ; rend la fonction qui les remet
 M.degage=(x0,x1,z0,z1)=>{const rend=M.seule(),L=[...new Set([...T.dyn,...T.OBJ.tous])].filter(d=>{const p=d.b.position;return!d.gone&&p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1&&p.y<2}).map(d=>[d,d.b.position.clone(),d.b.collisionFilterMask]);L.forEach(([d],i)=>{d.gone=1;d.b.collisionFilterMask=0;d.b.position.set(-40-i*3,-30,-40);d.b.velocity.setZero();d.b.angularVelocity.setZero();d.b.sleep()});
  return()=>{rend();L.forEach(([d,p,m])=>{d.gone=0;d.b.collisionFilterMask=m;d.b.position.copy(p);d.b.velocity.setZero();d.b.angularVelocity.setZero();d.b.wakeUp()})}};
 M.tient=(p,k=5)=>dt=>{S.want=0;S.tr=0;S.pose=p;S.k=k;return false};
 // le joueur avance vers ce cap, où que soit la caméra ; sans argument : caméra rendue
 M.cap=y=>{if(y==null)delete T.cam.getWorldDirection;else T.cam.getWorldDirection=v=>v.set(Math.sin(y),0,Math.cos(y))};
 M.touches=(...k)=>{T.takeOver();T.C.h.clear();k.forEach((c,i)=>T.C.h.set('k'+i,c))};
 M.fin=()=>{M.neuf();M.cap();M.graine();M.va(5)};
 M.ar=(v,n=1)=>+(+v).toFixed(n);M.moy=l=>l.reduce((a,b)=>a+b,0)/(l.length||1);M.cent=(l,q)=>{const s=[...l].sort((a,b)=>a-b);return s[Math.min(s.length-1,Math.floor(s.length*q))]??0};
 return'ok'}
