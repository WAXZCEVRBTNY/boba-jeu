// Met Boba en scène et cadre la caméra dessus ; window.SCENE.suite(n) avance de n images et recadre. Sert à photo.js et planche.js.
a=>{const S=T.S,M=window.M,C=T.C,cam=T.cam,V=(x,y,z)=>new T.THREE.Vector3(x,y,z);let az=null;
 // vue de côté par défaut : cote en radians depuis l'avant, d distance, h hauteur, f focale ; l'angle libre trouvé au premier cadrage est gardé
 const cadre=()=>{nu?.pose();T.cat.updateMatrixWorld(true);const c=M.p(a.sur||'spine').clone();if(a.y!=null)c.y=S.y+a.y;const d=a.d||2.6,h=a.h??.25,y0=S.yaw+(a.cote??Math.PI/2);
  if(az==null){const libre=q=>{for(let t=.5;t<=d+.3;t+=.1)if(M.dans(V(c.x+Math.sin(q)*t,c.y+h*t/d,c.z+Math.cos(q)*t),.12)[0]>0)return false;return true};az=(a.fixe?[0]:[0,Math.PI,.5,-.5,Math.PI-.5,Math.PI+.5]).find(e=>libre(y0+e))??0}
  const y=y0+az;cam.position.set(c.x+Math.sin(y)*d,c.y+h,c.z+Math.cos(y)*d);cam.fov=a.f||38;cam.updateProjectionMatrix();cam.lookAt(c);cam.updateMatrixWorld(true);T.fx.focus.value=d;T.fx.ap.value=.1};
  // nu:1 ne montre qu'elle, sur un sol quadrillé tous les 25 cm : beaucoup plus rapide à dessiner
 M.graine(a.graine||1);M.cap();window.SCENE?.remet?.();let remet=null,nu=null;if(a.nu){const sc=T.cat.parent,R=T.THREE;T.cat.traverse(o=>o.layers.enable(1));sc.traverse(o=>{if(o.isLight)o.layers.enable(1)});cam.layers.set(1);const g=new R.Group(),q=new R.GridHelper(40,40,0x777777,0xaaaaaa),pl=new R.Mesh(new R.PlaneGeometry(40,40),new R.MeshBasicMaterial({color:0xdcdcdc}));pl.rotation.x=-Math.PI/2;pl.position.y=-.012;q.position.y=-.004;const l=new R.DirectionalLight(0xffffff,1.6),h=new R.AmbientLight(0xffffff,1.1);l.position.set(3,8,4);g.add(pl,q,l,h);g.traverse(o=>o.layers.set(1));sc.add(g);const fond=sc.background;sc.background=new R.Color(0xf2f2f2);nu={g,pose:()=>g.position.set(Math.round(S.x),a.sol??(S.on?S.y:0),Math.round(S.z)),remet:()=>{sc.remove(g);cam.layers.set(0);sc.background=fond}}}
 if(a.quoi=='allure'){remet=M.degage(-8.1,-5.9,-8.4,8.2);M.neuf(-7,-7.9,0);M.cap(0);M.touches('av',...(a.court?['run']:[]),...(a.t||[]));if(a.q){M.va(a.n0||0);T.C.q=a.q;a.n_=a.apres||0}}
 else if(a.quoi=='touche'){M.neuf(a.x??-7,a.z??-3,a.yaw??0);M.va(40);M.touches();T.C.q=a.k} // une commande du joueur : saut, patte, gueule
 else if(a.quoi=='pose'){M.neuf(a.x??-7,a.z??-3,a.yaw??0);T.plan=[M.tient(a.p,a.k||6)]}
 else if(a.quoi=='passe'){M.neuf(a.x??-7,a.z??-3,a.yaw??0);T.plan=[M.tient(a.de,5)];M.va(100);T.plan=[M.tient(a.vers,a.k||5)]} // d'une posture à l'autre
 else if(a.quoi=='monte'||a.quoi=='descend'){M.neuf();const f=T.perch[a.n].f();S.x=f.f[0];S.z=f.f[1];T.plan=[...T.toPerch(a.n)];if(a.quoi=='descend'){let ok=0;M.va(700,()=>S.on==a.n&&!S.air&&++ok>50);T.plan=[...T.toFloor()]}M.va(700,()=>S.air)}
 else if(a.quoi=='activite'){M.neuf();T.start(a.k);let ok=0;M.va(a.max||1200,()=>(!a.p||S.pose==a.p)&&(!a.on||S.on==a.on)&&++ok>(a.tenue||30))}
 M.va(a.n_??a.n0??0);const s=window.SCENE={remet:()=>{remet?.();nu?.remet();remet=nu=null},cadre,suite:n=>{M.va(n);cadre()}};cadre();
 return JSON.stringify({pose:S.pose,sur:S.on,vitesse:M.ar(S.v/4,2),x:M.ar(S.x,2),y:M.ar(S.y,2),z:M.ar(S.z,2)})}
