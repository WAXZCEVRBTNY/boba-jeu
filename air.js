/* ============================================================================
   L'AIR DE L'APPARTEMENT : le vent du dehors, les courants d'air, les battants, les feuilles volantes et la poussière
   Dehors, le vent pousse sur les deux façades. Chaque ouverture laisse passer un débit selon la différence de pression :
   une fenêtre seule ne fait que respirer ; deux ouvertes, ou une fenêtre et la porte, et l'air traverse tout l'appartement.
   Unités : 4 = 1 m, donc 39 = la pesanteur, et 4 = un vent de 1 m/s.
   COURANTS(ctx) rend une petite interface au jeu :
     tick(dt,t)          à chaque image, une fois les corps à leur place
     vent(x,y,z)         vitesse de l'air à cet endroit (l'objet rendu est réutilisé : le lire tout de suite)
     fenetre(k,dt)       les deux battants de la fenêtre k : poussée de la main, élan, butée, vent
     toile(k)            ce que reçoit le rideau de la pièce k (positif : il gonfle vers l'intérieur)
     choc(x,y,z,v)       quelque chose de lourd retombe là : l'air est chassé autour
     range()             tout le monde à sa place ; releve(ren) mesure une fois le dessus de tous les meubles
     feuilles, moutons   chacun a .d, un objet que Boba peut viser, frapper ou guetter comme un jouet
   ============================================================================ */
window.COURANTS=function(ctx){
const{THREE,CANNON,scene,solides,dyn,FEN,PAL,S,FT,catB}=ctx,G=39,PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(x,a,b)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},rnd=(a,b)=>a+Math.random()*(b-a),hyp=Math.hypot;

/* ---------- 1. Pressions et débits ---------- */
// ouvertures : centre, sens de a vers b, largeur, bas et haut
const BA={
 s:{a:'cour',b:'s',x:-.1,z:9.1,nx:0,nz:-1,w:4.4,y0:1.1,y1:8.8},b:{a:'rue',b:'b',x:-3.65,z:-23.8,nx:0,nz:1,w:4.1,y0:1.1,y1:9.1},p:{a:'pal',b:'h',x:-26,z:6.1,nx:1,nz:0,w:2.7,y0:0,y1:8.2},
 k:{a:'cour',b:'k',x:-13.25,z:8,nx:0,nz:-1,w:4,y0:1.9,y1:8.3},
 bs:{a:'b',b:'s',x:-6.4,z:-7.2,nx:0,nz:1,w:3.5,y0:0,y1:8.6},sk:{a:'s',b:'k',x:-8.8,z:6.02,nx:-1,nz:0,w:3.4,y0:0,y1:8.6},kh:{a:'k',b:'h',x:-17.7,z:6.17,nx:-1,nz:0,w:2.9,y0:0,y1:8.1},hd:{a:'h',b:'d',x:-24.1,z:3.7,nx:0,nz:-1,w:2.4,y0:0,y1:8},
 // bouches d'aération de la cuisine et de la salle de bain : elles tirent un peu, tout le temps
 vk:{a:'bouche',b:'k',A:.35},vd:{a:'bouche',b:'d',A:.35}};
const LI=Object.values(BA),P={cour:0,rue:0,pal:0,bouche:-7,s:0,b:0,k:0,h:0,d:0},NOEUDS=['s','b','k','h','d'],FUITE=.012;for(const o of LI){o.A??=o.w*(o.y1-o.y0);o.ov=1;o.u=0;o.v=0;o.g=0}
let now=0,FORCE=1,raf=0,calmeT=0;const PO=380; // pression d'un vent de 18 km/h
const vents=t=>{const W=.58+.3*Math.sin(t*.013+1.1)+.16*Math.sin(t*.047),cap=clamp(.62*Math.sin(t*.0071+.6)+.3*Math.sin(t*.031+2),-.8,.8),r=ctx.rafale(t),r2=ctx.rafale(t-1.3),k=PO*W*W*FORCE;raf=r;
 // la rue prend le vent de plein fouet, la cour est abritée ; une façade pousse pendant que l'autre aspire
 P.rue=k*(.12+.95*r)*(.35+.9*cap);P.cour=k*(.1+.75*r2)*(.3-.75*cap);P.pal=-k*(.12+.42*ctx.rafale(t-2.6))};
const ouverture=k=>{const F=FEN[k];return F?Math.max(FUITE,F.o*F.o*(3-2*F.o)*.92):FUITE};
function debits(dt){BA.s.ov=ouverture('s');BA.b.ov=ouverture('b');BA.k.ov=ouverture('k');const p=PAL.P;BA.p.ov=Math.max(FUITE,clamp(Math.sin(Math.min(1.4,p.o))*.98,0,1));
 for(let i=0;i<4;i++){for(const o of LI){const d=P[o.a]-P[o.b];o.g=.62*o.A*o.ov/Math.sqrt(Math.abs(d)+.06)}
  for(const n of NOEUDS){let a=0,b=0;for(const o of LI){if(o.a==n){a+=o.g*P[o.b];b+=o.g}else if(o.b==n){a+=o.g*P[o.a];b+=o.g}}if(b)P[n]+=(a/b-P[n])*.85}}
 // l'air a une masse : le débit suit avec un léger retard ; u : vitesse dans l'ouverture, v : ramenée à toute sa surface
 const k=1-Math.exp(-dt/.28);for(const o of LI){const d=P[o.a]-P[o.b];o.u+=(.62*Math.sign(d)*Math.sqrt(Math.abs(d))-o.u)*k;o.v=o.u*o.ov}}

/* ---------- 2. Vitesse de l'air en un point ---------- */
// dans chaque pièce, l'air va d'une ouverture à l'autre en suivant une courbe
const K=12,PIECES={s:['s','bs','sk'],b:['b','bs'],k:['sk','kh','k'],h:['kh','p','hd'],d:['hd']},TUBES={};
for(const r in PIECES){TUBES[r]=[];const L=PIECES[r],dedans=o=>o.b==r?1:-1;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=BA[L[i]],B=BA[L[j]],sa=dedans(A),sb=dedans(B),D=hyp(A.x-B.x,A.z-B.z)*.42,c={i:A,j:B,sa,sb,f:0,p:new Float32Array(K*2),t:new Float32Array(K*2),l:new Float32Array(K),y0:new Float32Array(K),y1:new Float32Array(K),a:new Float32Array(K)};
  const q=[[A.x,A.z],[A.x+A.nx*sa*D,A.z+A.nz*sa*D],[B.x+B.nx*sb*D,B.z+B.nz*sb*D],[B.x,B.z]];for(let k=0;k<K;k++){const u=k/(K-1),v=1-u,w=[v*v*v,3*v*v*u,3*v*u*u,u*u*u],e=[-3*v*v,3*v*v-6*v*u,6*v*u-3*u*u,3*u*u];let x=0,z=0,X=0,Z=0;for(let m=0;m<4;m++){x+=w[m]*q[m][0];z+=w[m]*q[m][1];X+=e[m]*q[m][0];Z+=e[m]*q[m][1]}const l=hyp(X,Z)||1,g=Math.sin(u*PI);
   c.p[k*2]=x;c.p[k*2+1]=z;c.t[k*2]=X/l;c.t[k*2+1]=Z/l;c.l[k]=lerp(A.w,B.w,u)*.5*(1+.45*g);c.y0[k]=lerp(A.y0,B.y0,u);c.y1[k]=lerp(A.y1,B.y1,u);c.a[k]=1/(1+.3*g)}TUBES[r].push(c)}}
// part de chaque courbe, puis remous de chaque pièce
const agite={s:0,b:0,k:0,h:0,d:0,p:0,c:0,r:0},bouffe={s:0,b:0,k:0};
function partages(t){for(const r in TUBES){let e=0;const L=PIECES[r].map(k=>{const o=BA[k],q=o.v*o.A*(o.b==r?1:-1);if(q>0)e+=q;return[o,q]});agite[r]=Math.abs(e)/75;
  for(const c of TUBES[r]){const a=L.find(q=>q[0]==c.i)[1],b=L.find(q=>q[0]==c.j)[1];c.f=e<.4||a*b>=0?0:(a>0?1:-1)*Math.min(Math.abs(a),Math.abs(b))/Math.min(c.i.A,c.j.A)}}
 // une fenêtre ouverte seule respire : l'air entre et sort par bouffées, sans traverser
 for(const k of['s','b','k']){const o=ouverture(k),w=10.2*Math.sqrt(FORCE)*(.58+.3*Math.sin(t*.013+1.1))*(k=='b'?1:.86);bouffe[k]=o<.03?0:o*w*(.25+.75*raf)*(.62*Math.sin(t*1.13+(k=='b'?2:0))+.38*Math.sin(t*2.71+1)+.22);agite[k]+=Math.abs(o<.03?0:o*w*raf)*.16}}
const chocs=[],SO={x:0,y:0,z:0},sillage={x:0,y:0,z:0,vx:0,vz:0,v:0};
function vent(x,y,z,r=ctx.roomOf(x,z)){let X=0,Y=0,Z=0;const T=TUBES[r];
 if(T)for(const c of T){const w=c.f;if(w<.04&&w>-.04)continue;let b=1e9,k=0;const p=c.p;for(let i=0;i<K;i++){const dx=x-p[i*2],dz=z-p[i*2+1],d=dx*dx+dz*dz;if(d<b){b=d;k=i}}
  const m=b/(c.l[k]*c.l[k]);if(m>8)continue;const v=w/(1+m*m*m)*c.a[k]*(.42+.58*ss(y,c.y0[k]-1.1,c.y0[k]+.3))*(1-.75*ss(y,c.y1[k]-.4,c.y1[k]+1.4));X+=c.t[k*2]*v;Z+=c.t[k*2+1]*v}
 const w=r=='s'||r=='b'||r=='k'?BA[r]:null;if(w&&bouffe[r]){const d=(z-w.z)*w.nz,l=Math.max(0,Math.abs(x-w.x)-w.w*.5),v=bouffe[r]*Math.exp(-d*d/16)/(1+l*l*.28)*(.4+.6*ss(y,.2,1.5))*(1-.8*ss(y,8.8,10));Z+=w.nz*v;X+=Math.sign(x-w.x)*v*.3*Math.min(1,l)}
 // ce qui court pousse l'air devant et l'entraîne derrière
 {const q=sillage;if(q.v>.9){const dx=x-q.x,dy=y-q.y-.4,dz=z-q.z,d=dx*dx+dy*dy+dz*dz;if(d<2.6){const f=.6*Math.exp(-d/.55);X+=q.vx*f;Z+=q.vz*f;Y+=q.v*.18*f}}}
 for(const q of passants){const dx=x-q.x,dz=z-q.z,d=dx*dx+dz*dz;if(d<3.4&&y<7){const f=.62*Math.exp(-d/.8);X+=q.vx*f;Z+=q.vz*f}}
 for(const q of chocs){const dx=x-q.x,dy=y-q.y,dz=z-q.z,d=hyp(dx,dz)+.05;if(d<q.r&&dy<1.2&&dy>-.4){const f=q.v*(1-d/q.r)*Math.exp(-q.t/.09);X+=dx/d*f;Z+=dz/d*f;Y+=f*.3}}
 // remous
 const a=.34*hyp(X,Z)+.55*(agite[r]||0);if(a>.03){X+=a*(.6*Math.sin(now*2.3+x*1.1+z*.6)+.45*Math.sin(now*4.1-z*1.7+y));Z+=a*(.6*Math.cos(now*1.9-x*.7+z*1.2)+.45*Math.sin(now*3.7+x*1.9-y*.8));Y+=a*.5*(Math.sin(now*2.9+x*1.6-z)+.5*Math.sin(now*5.3+z*2.1))}
 SO.x=X;SO.y=Y;SO.z=Z;return SO}
const passants=[];
const choc=(x,y,z,v)=>{if(v<1)return;chocs.push({x,y,z,v:Math.min(9,v*.75),r:.9+Math.min(1.2,v*.09),t:0});if(chocs.length>5)chocs.shift()};

/* ---------- 3. Battants : un vantail a une masse. On le lance, il file sur son élan, bute, revient un peu, puis le vent joue avec ---------- */
const bruit=(p,f)=>{const k=ctx.ecoute(p);if(k>.02)ctx.snd((c,t)=>f(c,t,k))};
const pose_=b=>{b.g.rotation.y=b.s*b.th};
function fenetre(k,dt){const F=FEN[k],L=F.B||(F.B=F.G.map(([g,a],i)=>({g,s:Math.sign(a)||1,a:Math.abs(a),th:0,om:0,i:i==(F.d<0?0:1)?0:1})));
 if(F.p==-1){F.p=F.o;F.fait=F.t?1:0;for(const b of L){b.th=F.o*b.a;b.om=0;pose_(b)}return}
 if(F.t!=F.t0){F.t0=F.t;F.fait=0}const M=L.find(b=>!b.i),E=L.find(b=>b.i),v=(BA[k]?.u||0)*ss(F.o,.05,.4)+(bouffe[k]||0)*.7,n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n;if(!F.t&&!M.th&&!E.th&&!M.om&&!E.om){F.o=F.v=0;return}let bouge=0;
 for(let q=0;q<n;q++)for(const b of L){let c=0;
  // la main : elle donne l'élan, accompagne la fin, puis lâche ; le vantail à poignée s'ouvre d'abord et se ferme en dernier
  if(F.t){if(!b.i||M.th>.16*M.a){if(!F.fait){if(b.th<.52*b.a)c=8.4*(1-b.om/2.2);else if(b.om<.5&&b.th<.985*b.a)c=(.5-b.om)*11}}}
  else if(b.i||E.th<.34*E.a)c=b.th>.3*b.a?-7.4*(1+b.om/2.1):b.om>-.75?-(b.om+.75)*12:0;
  // le vent : à plat il le prend en pleine face, de profil il le fait battre
  const co=Math.cos(b.th),si=Math.sin(b.th);c+=.034*v*Math.abs(v)*co+.046*v*v*si*Math.sin(now*(2.1+.5*b.i)+b.i*2+Math.sin(now*.9));
  if(F.t&&F.fait)c+=Math.max(0,.84*b.a-b.th)*16;
  // gonds : un peu secs, un peu gras
  if(!b.om&&Math.abs(c)<.34)continue;b.om+=c*h;const f=(.3+.5*Math.abs(b.om))*h;b.om=Math.abs(b.om)<=f?0:b.om-Math.sign(b.om)*f;b.th+=b.om*h;bouge=1;
  if(b.th>=b.a){b.th=b.a;if(b.om>.8&&now-(F.tb||-9)>1.2){F.tb=now;butee(F,k,b.om)}b.om*=-.3;if(Math.abs(b.om)<.09)b.om=0}
  if(b.th<=0){b.th=0;const w=-b.om;if(w>.2&&!F.t)ferme(F,k,w,b);b.om=w>.35&&!F.t?w*.14:0}}
 const r=(M.th/M.a+E.th/E.a)/2;if(F.t&&r>.975)F.fait=1;F.v=(M.om/M.a+E.om/E.a)/2;F.o=F.t&&F.fait?1:clamp(r*1.012,0,1);if(bouge)for(const b of L)pose_(b);F.p=F.o}
const pF=F=>({x:F.mid,y:4,z:F.z});
const butee=(F,k,w)=>bruit(pF(F),(c,t,e)=>{ctx.noise(c,t,.06,170,1,clamp(.07*w,0,.2)*e);ctx.noise(c,t,.03,700,1.2,clamp(.012*w,0,.03)*e)});
const ferme=(F,k,w,b)=>{bruit(pF(F),(c,t,e)=>{const g=clamp(.2+.16*w,0,.9)*e;ctx.noise(c,t,.09,165,1,g);ctx.noise(c,t+.004,.05,1500,1.4,g*.3);if(!b.i){ctx.noise(c,t+.07,.03,2300,3,.12*e);ctx.noise(c,t+.13,.04,850,2,.12*e)}});if(w>1.9)ctx.claque?.('fen',F.mid,F.z,w)};
// grincement : des à-coups d'autant plus serrés qu'elle tourne lentement
let grT=0,grA=0;const grince=(p,om,dt)=>{const w=Math.abs(om);if(w<.05||w>.9)return;grA+=w*dt;if(grA>.035&&(grT-=dt)<0){grA=0;grT=.03+.07*Math.random();bruit(p,(c,t,e)=>{const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='sawtooth';o.frequency.value=230+w*260+Math.random()*40;f.type='bandpass';f.frequency.value=1150+Math.random()*500;f.Q.value=6;g.gain.setValueAtTime(.022*e,t);g.gain.exponentialRampToValueAtTime(.0004,t+.06);o.connect(f).connect(g).connect(ctx.sortie());o.start(t);o.stop(t+.07)})}};
// la porte d'entrée : ses équations sont dans palier.js ; ici, ce que le vent lui fait
let courantP=0;function porte(dt){const p=PAL.P,u=BA.p.u,g=ctx.gene();p.air=g?0:.03*u*Math.abs(u)*Math.cos(p.o)*ss(p.o,.02,.2);
 // ouverte et sans personne : un bon courant d'air vers l'escalier finit par la faire claquer
 if(p.but>0&&p.plein&&!g&&u<-2.6){courantP+=dt*Math.min(3,-u/2.6);if(courantP>1.6){courantP=0;p.vent=1;p.but=0;p.k=1;ctx.partie?.()}}else courantP=Math.max(0,courantP-dt);
 if(p.o>.03&&p.o<p.max)grince({x:-25.6,y:3,z:6},p.v,dt);
 if(p.heurt){const w=p.heurt;p.heurt=0;if(w<0){const v=-w;bruit({x:-26,y:4,z:6},(c,t,e)=>{const a=clamp(.22+.24*v,0,1.1)*e;ctx.noise(c,t,.17,105,.9,a);ctx.noise(c,t+.012,.05,1500,2,a*.28);ctx.noise(c,t+.05,.35,70,.7,a*.35*clamp(v-1,0,1))});choc(-25.2,1.5,6,v*2);if(v>1.7)ctx.claque?.('porte',-25.6,6,v)}
  else if(w>.3)bruit({x:-25,y:1,z:5},(c,t,e)=>{ctx.noise(c,t,.06,240,1.2,clamp(.12*w,0,.3)*e)})}}
const toile=k=>{const o=BA[k];if(!o)return 0;const F=FEN[k];if(!F||F.o<.03)return 0;const u=o.u*F.o,v=u+bouffe[k]*.9;return F.o*(1.6+1.5*raf)+(v>0?1.45:1.15)*v+Math.max(0,F.v)*2.5};

/* ---------- 4. Relevé des surfaces : la hauteur exacte du dessus des meubles, mesurée une fois depuis le plafond ---------- */
const RX=-26.4,RZ=-24,RP=.07,RNX=468,RNZ=476,RH=4.05;let CM=null;
function releve(ren){if(CM)return;const m=new THREE.ShaderMaterial({side:2,vertexShader:'varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);h=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float h;void main(){float v=clamp(h/4.2,0.,.9999)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}'}),rt=new THREE.WebGLRenderTarget(RNX,RNZ,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),c=new THREE.OrthographicCamera(-RNX*RP/2,RNX*RP/2,RNZ*RP/2,-RNZ*RP/2,0,RH+.6);
 c.position.set(RX+RNX*RP/2,RH,RZ+RNZ*RP/2);c.up.set(0,0,-1);c.lookAt(c.position.x,0,c.position.z);c.updateMatrixWorld();
 // seulement ce qui ne bouge pas et qui est plein, dans toutes les pièces à la fois
 const non=new Set([...ctx.mobiles(),pap,mou,aimM]),av=[];scene.traverse(o=>{if(o!==scene)av.push([o,o.visible])});
 const bg=scene.background,ov=scene.overrideMaterial,a=ren.shadowMap.autoUpdate,nu=ren.shadowMap.needsUpdate,tg=ren.getRenderTarget(),cc=ren.getClearColor(new THREE.Color()),ca=ren.getClearAlpha(),px=new Uint8Array(RNX*RNZ*4);
 try{for(const[o]of av){if(non.has(o)){o.visible=false;continue}if(!o.isMesh){o.visible=!(o.isSprite||o.isPoints||o.isLine);continue}const t=[o.material].flat()[0];o.visible=!!t&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!t.transparent&&t.colorWrite!==false&&t.visible!==false}
  scene.background=null;scene.overrideMaterial=m;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=false;ren.setClearColor(0,0);ren.setRenderTarget(rt);ren.clear();ren.render(scene,c);ren.readRenderTargetPixels(rt,0,0,RNX,RNZ,px);const M=new Float32Array(RNX*RNZ);let plein=0;for(let j=0;j<RNZ;j++)for(let i=0;i<RNX;i++){const q=((RNZ-1-j)*RNX+i)*4,h=(px[q]+px[q+1]/255)/255*4.2;M[j*RNX+i]=h;if(h>.5)plein++}if(plein>2e3){ // une feuille ne plie pas à angle vif : elle dépasse d'un bon centimètre avant de tomber
   CM=new Float32Array(M);for(let j=1;j<RNZ-1;j++)for(let i=1;i<RNX-1;i++){let v=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)v=Math.max(v,M[(j+b)*RNX+i+a]);CM[j*RNX+i]=v}}}
 catch(e){console.warn('relevé',e)}
 finally{for(const[o,v]of av)o.visible=v;scene.background=bg;scene.overrideMaterial=ov;ren.shadowMap.autoUpdate=a;ren.shadowMap.needsUpdate=nu;ren.setClearColor(cc,ca);ren.setRenderTarget(tg);rt.dispose();m.dispose()}
 dessins();for(const f of feuilles)installe(f)}
// hauteur de ce qui porte le point : le relevé s'il est dessous, sinon (sous une table) le meuble simplifié le plus haut
const carte=(x,z)=>{if(!CM)return 9;const i=Math.floor((x-RX)/RP),j=Math.floor((z-RZ)/RP);return i<0||j<0||i>=RNX||j>=RNZ?9:CM[j*RNX+i]};
let pres=[];const pres_=(x0,x1,y0,y1,z0,z1)=>{pres=solides.filter(b=>b.x0<x1&&b.x1>x0&&b.y0<y1&&b.y1>y0-9&&b.z0<z1&&b.z1>z0)};
const support=(x,z,y)=>{if(z>9.12)return x>-2.5&&x<2.3&&z<10.5?1.13:-40;if(z<-23.82)return x>-5.9&&x<-1.4&&z>-25.2?1.13:-40;const c=carte(x,z);if(c<=y+.13)return c;let h=0;for(const b of pres)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1<=y+.1&&b.y1>h)h=b.y1;return h};

/* ---------- 5. Feuilles : une étoffe raide et presque sans poids ; l'air la porte, elle plane, bascule, glisse ---------- */
const NX=5,NY=7,NN=NX*NY,SU=3,MX=(NX-1)*SU+1,MY=(NY-1)*SU+1,MV=MX*MY,VT=3.5,KA=G/(VT*VT); // VT : vitesse de chute, un peu moins de 1 m/s
const LIENS=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*NX+i,l=(I,J,k)=>{if(I>=0&&I<NX&&J<NY)LIENS.push([a,J*NX+I,I-i,J-j,k])};l(i+1,j,.5);l(i,j+1,.5);l(i+1,j+1,.35);l(i-1,j+1,.35);l(i+2,j,.16);l(i,j+2,.16)}
const lisse=(N,M)=>{const W=[];for(let i=0;i<M;i++){const s=Math.min(N-2,Math.floor(i/SU)),f=i/SU-s,f2=f*f,f3=f2*f,w=[-.5*f+f2-.5*f3,1-2.5*f2+1.5*f3,.5*f+2*f2-1.5*f3,-.5*f2+.5*f3],d=[-.5+2*f-1.5*f2,-5*f+4.5*f2,.5+4*f-4.5*f2,-f+1.5*f2],A=new Float32Array(N),B=new Float32Array(N);for(let q=0;q<4;q++){const n=s+q-1,put=(k,v,e)=>{A[k]+=v;B[k]+=e};if(n<0){put(0,2*w[q],2*d[q]);put(1,-w[q],-d[q])}else if(n>=N){put(N-1,2*w[q],2*d[q]);put(N-2,-w[q],-d[q])}else put(n,w[q],d[q])}W.push([A,B])}return W},LX=lisse(NX,MX),LY=lisse(NY,MY);
// [x, z, cap, largeur, longueur, hauteur de départ, dessin, aimant] ; un aimant tient la feuille par le haut, contre le frigo
const PLACES=[[3.87,5.8,.1,.84,1.19,3.1,0],[-.16,-5.96,1.42,.84,1.19,1.75,1],[-2.88,1.72,-.06,.84,1.19,2.6,2],[-6.5,-20.55,.62,.84,1.19,1.95,3],[-25.05,5.55,1.9,.62,.88,.05,4],[-11.72,2.585,0,.46,.92,3.05,5,1]],NF=PLACES.length;
const AT=[3,2],AL=512,AH=728,feuilles=[],PP=new Float32Array(NF*MV*3),PN=new Float32Array(NF*MV*3),PU=new Float32Array(NF*MV*2),PI_=[];
const corps=(o,r)=>({position:new CANNON.Vec3(),quaternion:new CANNON.Quaternion(),velocity:new CANNON.Vec3(),angularVelocity:new CANNON.Vec3(),mass:.01,shapes:[{radius:r}],sleepState:0,type:1,collisionFilterMask:-1,aabb:{lowerBound:new CANNON.Vec3(),upperBound:new CANNON.Vec3()},wakeUp(){o.dort=0;o.calme=0},sleep(){},updateAABB(){const p=this.position;this.aabb.lowerBound.set(p.x-r,p.y-.05,p.z-r);this.aabb.upperBound.set(p.x+r,p.y+.05,p.z+r)},applyImpulse(J){this.wakeUp();this.velocity.x+=J.x/this.mass;this.velocity.y+=J.y/this.mass;this.velocity.z+=J.z/this.mass}});
PLACES.forEach(([x,z,a,w,l,y,im,aim],n)=>{const f={n,w,l,dx:w/(NX-1),dy:l/(NY-1),x,z,a,y,im,aim:aim||0,p:new Float32Array(NN*3),q:new Float32Array(NN*3),N:new Float32Array(NN*3),W:new Float32Array(NN*3),h:new Float32Array(NN),tenu:new Uint8Array(NN),m:null,dort:1,calme:0,loin:0,bouge:0,vu:0,c:{x,y,z},e:.012+.004*(n%3)};f.L=LIENS.map(([,,i,j])=>hyp(i*f.dx,j*f.dy));
 f.d={b:corps(f,.32),feuille:f,kind:'feuille',gone:0,mesh:null,home:[x,y,z]};f.vu_={x:0,y:0,z:0};
 {const c=im%AT[0],r=im/AT[0]|0,o=n*MV;for(let j=0;j<MY;j++)for(let i=0;i<MX;i++){const k=o+j*MX+i;PU[k*2]=(c+(i/(MX-1)*.984+.008))/AT[0];PU[k*2+1]=1-(r+(j/(MY-1)*.984+.008))/AT[1];if(i<MX-1&&j<MY-1)PI_.push(k,k+MX,k+1,k+1,k+MX,k+MX+1)}}
 feuilles.push(f)});
const place=f=>{const c=Math.cos(f.a),s=Math.sin(f.a),p=f.p;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3,u=(i/(NX-1)-.5)*f.w,v=(j/(NY-1)-.5)*f.l;if(f.aim){p[k]=f.x+u;p[k+1]=f.y-v;p[k+2]=f.z+.012*Math.sin(j*.9)}else{p[k]=f.x+c*u+s*v;p[k+1]=f.y+.02;p[k+2]=f.z-s*u+c*v}}f.q.set(p)};
// posée à sa place : on la laisse épouser ce qu'il y a dessous, une fois pour toutes
function installe(f){place(f);centre(f);pres_(f.c.x-1,f.c.x+1,f.c.y-1.2,f.c.y+1.2,f.c.z-1,f.c.z+1);f.W.fill(0);f.calmeAir=1;for(let i=0;i<150;i++){if(i>60)f.q.set(f.p.map((v,k)=>lerp(f.q[k],v,.5)));pas(f,1/120)}f.calmeAir=0;f.q.set(f.p);f.m=f.p.slice();f.dort=1;f.loin=f.bouge=0;centre(f);f.d.home=[f.c.x,f.c.y,f.c.z];dessine(f)}
function rentre(f){if(!f.m)return;f.p.set(f.m);f.q.set(f.m);f.dort=1;f.loin=f.bouge=f.calme=0;f.perdue=0;centre(f);dessine(f)}
function centre(f){let x=0,y=0,z=0;const p=f.p;for(let i=0;i<NN;i++){x+=p[i*3];y+=p[i*3+1];z+=p[i*3+2]}f.c.x=x/NN;f.c.y=y/NN;f.c.z=z/NN;const b=f.d.b.position;b.x=f.c.x;b.y=f.c.y;b.z=f.c.z}
function normales(f){const p=f.p,N=f.N;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=(j*NX+Math.min(NX-1,i+1))*3,b=(j*NX+Math.max(0,i-1))*3,c=(Math.min(NY-1,j+1)*NX+i)*3,d=(Math.max(0,j-1)*NX+i)*3,ux=p[a]-p[b],uy=p[a+1]-p[b+1],uz=p[a+2]-p[b+2],vx=p[c]-p[d],vy=p[c+1]-p[d+1],vz=p[c+2]-p[d+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.sqrt(x*x+y*y+z*z)||1,k=(j*NX+i)*3;N[k]=x/l;N[k+1]=y/l;N[k+2]=z/l}}
// un pas : l'air pousse de face bien plus que de côté, dès un petit angle (portance), et surtout sur le bord d'attaque : c'est ce qui la fait planer puis basculer
function pas(f,h){const p=f.p,q=f.q,N=f.N,W=f.W,c=f.c,ih=1/h;normales(f);let mx=0,my=0,mz=0;for(let k=0;k<NN*3;k+=3){mx+=p[k]-q[k];my+=p[k+1]-q[k+1];mz+=p[k+2]-q[k+2]}mx*=ih/NN;my*=ih/NN;mz*=ih/NN;
 for(let i=0;i<NN;i++){const k=i*3;let vx=(p[k]-q[k])*ih,vy=(p[k+1]-q[k+1])*ih,vz=(p[k+2]-q[k+2])*ih;const nx=N[k],ny=N[k+1],nz=N[k+2],wx=W[k],wy=W[k+1],wz=W[k+2],rx=p[k]-c.x,ry=p[k+1]-c.y,rz=p[k+2]-c.z,bord=i%NX==0||i%NX==NX-1||i<NX||i>=NN-NX;
  if(!f.calmeAir){// vent relatif de toute la feuille, dans son plan : où est le bord d'attaque ?
   let ux=mx-wx,uy=my-wy,uz=mz-wz;const un=ux*nx+uy*ny+uz*nz;ux-=un*nx;uy-=un*ny;uz-=un*nz;const ul=Math.sqrt(ux*ux+uy*uy+uz*uz),e=ul>.2?clamp((rx*ux+ry*uy+rz*uz)/(ul*f.l*.5),-1,1):0;
   const rm_=.3,ax=mx+(vx-mx)*rm_-wx,ay=my+(vy-my)*rm_-wy,az=mz+(vz-mz)*rm_-wz,vn=ax*nx+ay*ny+az*nz,va=Math.sqrt(ax*ax+ay*ay+az*az)+1e-6,g=KA*Math.max(.1,1+1.7*e)*va*3.5/(1+2.5*Math.abs(vn)/va)*h,fa=vn*g/(1+g),tx=ax-vn*nx,ty=ay-vn*ny,tz=az-vn*nz,gt=.035*KA*Math.sqrt(tx*tx+ty*ty+tz*tz)*h,ft=gt/(1+gt);
   vx-=nx*fa+tx*ft;vy-=ny*fa+ty*ft;vz-=nz*fa+tz*ft;
   // posée : le vent qui rase le meuble la soulève par le bord qui lui fait face
   if(p[k+1]-f.h[i]<.03){const U2=wx*wx+wz*wz,U=Math.sqrt(U2);if(U>1.2){const e2=-(rx*wx+rz*wz)/(U*f.l*.5);vy+=KA*U2*(.42+(bord?1.25:.5)*clamp(e2,0,1))*(.75+.5*Math.sin(now*13+i*1.7))*h}}}
  vy-=G*h;q[k]=p[k];q[k+1]=p[k+1];q[k+2]=p[k+2];const v=Math.sqrt(vx*vx+vy*vy+vz*vz),m=v>13?13/v:1;p[k]+=vx*m*h;p[k+1]+=vy*m*h;p[k+2]+=vz*m*h}
 for(let it=0;it<7;it++){for(let n=0;n<LIENS.length;n++){const l=LIENS[n],a=l[0]*3,b=l[1]*3,X=p[b]-p[a],Y=p[b+1]-p[a+1],Z=p[b+2]-p[a+2],d=Math.sqrt(X*X+Y*Y+Z*Z)||1e-6,s=(d-f.L[n])/d*l[4];p[a]+=X*s;p[a+1]+=Y*s;p[a+2]+=Z*s;p[b]-=X*s;p[b+1]-=Y*s;p[b+2]-=Z*s}
  if(f.aim&&f.m!==0)aimant(f)}
 // appuis : le papier frotte sur ce qui le porte ; tenu (sous une patte, une tasse), il ne glisse plus
 for(let i=0;i<NN;i++){const k=i*3;let x=p[k],y=p[k+1],z=p[k+2];const s=support(x,z,Math.max(y,q[k+1])),y0=s+f.e;f.h[i]=s;
  if(y<y0){const pen=y0-y;p[k+1]=y0;const dx=x-q[k],dz=z-q[k+2],d=Math.sqrt(dx*dx+dz*dz),l=.42*Math.min(pen,.02)+(f.calmeAir?.002:0);if(d<=l){p[k]=q[k];p[k+2]=q[k+2]}else{const m=l/d;p[k]-=dx*m;p[k+2]-=dz*m}if(q[k+1]<y0)q[k+1]=y0}
  else if(carte(x,z)>y+.13)for(const b of pres)if(b.y1>y+.1&&b.y0<y&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1){const e0=x-b.x0,e1=b.x1-x,e2=z-b.z0,e3=b.z1-z,m=Math.min(e0,e1,e2,e3);if(m>.6)break;if(m==e0)p[k]=b.x0;else if(m==e1)p[k]=b.x1;else if(m==e2)p[k+2]=b.z0;else p[k+2]=b.z1;break}
  // vitres : ouvertes, elles laissent passer
  z=p[k+2];if(z>9&&x>-2.5&&x<2.3&&y>1.06&&FEN.s.o<.5&&z<9.6)p[k+2]=9;if(z>7.9&&z<8.6&&x>-15.3&&x<-11.2&&y>1.85&&FEN.k.o<.5)p[k+2]=7.9;if(z<-23.7&&x>-5.9&&x<-1.4&&y>1.06&&FEN.b.o<.5&&z>-24.3)p[k+2]=-23.7;if(p[k+1]>10.6)p[k+1]=10.6;
  if(f.tenu[i]){p[k]=q[k];p[k+2]=q[k+2]}}}
const aimant=f=>{const p=f.p,m=f.m;for(const i of[2,NX+2]){const k=i*3;p[k]=m?m[k]:f.x;p[k+1]=m?m[k+1]:f.y+f.l/2-(i>NX?f.dy:0);p[k+2]=m?m[k+2]:f.z}for(let i=0;i<NN;i++)if(p[i*3+2]<f.z-.02)p[i*3+2]=f.z-.02};
// maille fine, lissée, et ses normales
const T1=new Float32Array(NY*MX*3),T2=new Float32Array(NY*MX*3);
function dessine(f){const p=f.p,o=f.n*MV;for(let j=0;j<NY;j++)for(let i=0;i<MX;i++){const[A,B]=LX[i],t=(j*MX+i)*3;for(let e=0;e<3;e++){let a=0,b=0;for(let k=0;k<NX;k++){const v=p[(j*NX+k)*3+e];a+=A[k]*v;b+=B[k]*v}T1[t+e]=a;T2[t+e]=b}}
 for(let j=0;j<MY;j++){const[A,B]=LY[j];for(let i=0;i<MX;i++){const t=(o+j*MX+i)*3;let x=0,y=0,z=0,ux=0,uy=0,uz=0,vx=0,vy=0,vz=0;for(let k=0;k<NY;k++){const a=A[k],b=B[k];if(!a&&!b)continue;const s=(k*MX+i)*3;x+=a*T1[s];y+=a*T1[s+1];z+=a*T1[s+2];ux+=a*T2[s];uy+=a*T2[s+1];uz+=a*T2[s+2];vx+=b*T1[s];vy+=b*T1[s+1];vz+=b*T1[s+2]}
  const nx=vy*uz-vz*uy,ny=vz*ux-vx*uz,nz=vx*uy-vy*ux,l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
  // entre deux mailles, le papier épouse encore l'arête ou le coussin
  if(!f.aim){const h=support(x,z,y)+.007;if(y<h&&y>h-.3)y=h}PP[t]=x;PP[t+1]=y;PP[t+2]=z;PN[t]=nx/l;PN[t+1]=ny/l;PN[t+2]=nz/l}}
 gP.attributes.position.needsUpdate=gP.attributes.normal.needsUpdate=true}
const gP=new THREE.BufferGeometry();gP.setAttribute('position',new THREE.BufferAttribute(PP,3));gP.setAttribute('normal',new THREE.BufferAttribute(PN,3));gP.setAttribute('uv',new THREE.BufferAttribute(PU,2));gP.setIndex(PI_);
const tP=ctx.tex(AL*AT[0],AH*AT[1],()=>{}),mP=new THREE.MeshStandardMaterial({map:tP,roughness:.88,side:2,envMapIntensity:.5});
// ce qui est écrit dessus (tout est inventé) ; refait une fois les polices arrivées
function dessins(){const c=tP.image.getContext('2d'),W=AL,H=AH;let s=41;const r=()=>(s=s*16807%2147483647)/2147483647,T=(t,x,y,f,k='#26242a',a='left')=>{c.font=f;c.fillStyle=k;c.textAlign=a;c.fillText(t,x,y)},trait=(P,k='#3a3a40',l=2)=>{c.strokeStyle=k;c.lineWidth=l;c.beginPath();P.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]+(r()-.5)*1.6,p[1]+(r()-.5)*1.6));c.stroke()};c.lineCap=c.lineJoin='round';
 const page=(i,fond,f)=>{c.save();c.translate(i%AT[0]*W,(i/AT[0]|0)*H);c.beginPath();c.rect(0,0,W,H);c.clip();c.fillStyle=fond;c.fillRect(0,0,W,H);for(let n=0;n<900;n++){c.fillStyle=r()>.5?'rgba(255,255,255,.10)':'rgba(90,80,60,.035)';c.fillRect(r()*W,r()*H,1+r()*3,1+r()*2)}f();c.restore()},TY='"Special Elite","Courier New",monospace',MA='"Permanent Marker","Segoe Print",cursive',PF='"Playfair Display",Georgia,serif',BC='"Barlow Condensed","Arial Narrow",sans-serif';
 page(0,'#f3f0e7',()=>{for(const y of[H/3,H*2/3]){c.fillStyle='rgba(70,60,45,.13)';c.fillRect(0,y,W,1.5);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(0,y+1.5,W,2)}
  T('SYNDIC DE L’IMMEUBLE',38,64,'22px '+TY);T('Objet : bruits de course, la nuit',38,118,'19px '+TY);trait([[38,126],[330,126]],'#26242a',1.2);['Madame, Monsieur,','','Plusieurs voisins nous signalent','un galop entre 3 h et 4 h du matin,','suivi d’un choc sourd puis','d’un long miaulement.','','Nous vous prions de bien vouloir','raisonner l’intéressée.','','Veuillez agréer nos salutations','distinguées.'].forEach((t,i)=>T(t,38,176+i*29,'18.5px '+TY));T('Le syndic',318,560,'19px '+TY);c.strokeStyle='#2b3f7a';c.lineWidth=2.4;c.beginPath();c.moveTo(300,600);c.bezierCurveTo(330,540,350,650,372,590);c.bezierCurveTo(388,556,400,628,440,578);c.stroke();T('P.-S. : elle est très jolie.',38,682,'17px '+TY,'#3b3a40');
  c.strokeStyle='rgba(122,78,38,.34)';c.lineWidth=5;c.beginPath();c.arc(392,628,64,.5,5.9);c.stroke();c.strokeStyle='rgba(122,78,38,.2)';c.lineWidth=2;c.beginPath();c.arc(393,627,68,2,7);c.stroke()});
 page(1,'#eeeade',()=>{T('MOTS CROISÉS',W/2,58,'700 34px '+BC,'#26242a','center');T('n° 1 204 · force 3',W/2,84,'19px '+BC,'#6a665e','center');const n=10,q=40,x0=(W-n*q)/2,y0=106,noir=new Set('20 90 51 03 73 84 44 47 36 76 68 29 96 55 18'.split(' '));c.fillStyle='#fbf9f2';c.fillRect(x0,y0,n*q,n*q);for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(noir.has(''+i+j)){c.fillStyle='#26242a';c.fillRect(x0+i*q,y0+j*q,q,q)}c.strokeStyle='#26242a';c.lineWidth=1.4;for(let i=0;i<=n;i++){c.beginPath();c.moveTo(x0+i*q,y0);c.lineTo(x0+i*q,y0+n*q);c.moveTo(x0,y0+i*q);c.lineTo(x0+n*q,y0+i*q);c.stroke()}
  const mot=(t,i,j,v)=>[...t].forEach((l,k)=>{const a=i+(v?0:k),b=j+(v?k:0);if(!noir.has(''+a+b))T(l,x0+(a+.5)*q+(r()-.5)*4,y0+(b+.74)*q+(r()-.5)*4,'27px '+MA,'#2b3f7a','center')});mot('RONRON',3,0);mot('SIESTE',1,3);mot('BOBA',0,4);mot('UIT',8,1,1);mot('THON',0,7);['I. Moteur sans essence.   II. Il ne tombe jamais seul.','III. Occupe seize heures par jour.   IV. Reine du logis.','V. S’ouvre au bruit.   VI. Boîte préférée, une fois vidée.'].forEach((t,i)=>T(t,x0,y0+n*q+38+i*28,'18.5px '+BC,'#3a3830'));c.strokeStyle='#2b3f7a';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(x0+300+i*13,y0+n*q+140);c.quadraticCurveTo(x0+312+i*13,y0+n*q+104,x0+320+i*13,y0+n*q+146);c.stroke()}});
 page(2,'#f6f3ea',()=>{const g='#4a4a50';c.globalAlpha=.85;// Boba assise, au crayon
  const L=(...P)=>{for(let k=0;k<2;k++){c.strokeStyle=g;c.lineWidth=1.6+r()*1.4;c.beginPath();c.moveTo(P[0]+r()*3,P[1]+r()*3);for(let i=2;i<P.length;i+=6)c.bezierCurveTo(...P.slice(i,i+6).map(v=>v+(r()-.5)*4));c.stroke()}};
  L(186,250,150,214,148,150,172,120,176,96,178,70,182,62);L(182,62,206,76,222,92,232,106,250,101,272,101,290,106);L(290,106,300,92,316,76,338,62,344,84,346,100,348,122);L(348,122,372,152,368,216,334,250,300,276,220,276,186,250);L(196,262,150,330,132,430,150,540,152,580,186,596,214,590);L(326,262,372,330,388,430,372,540,368,580,336,596,306,590);L(214,590,236,602,284,602,306,590);L(232,590,226,520,232,460,240,420);L(290,590,296,520,290,460,280,420);L(372,560,430,560,452,520,440,470,434,446,410,452,416,474);
  for(const x of[218,304]){c.fillStyle='#8a9a4a';c.beginPath();c.ellipse(x,178,20,17,0,0,7);c.fill();c.fillStyle='#1e1d22';c.beginPath();c.ellipse(x,179,6,15,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x-5,172,3.4,0,7);c.fill();c.strokeStyle='#2a2a30';c.lineWidth=2.6;c.beginPath();c.ellipse(x,178,20,17,0,0,7);c.stroke()}
  c.fillStyle='#c98a86';c.beginPath();c.moveTo(250,212);c.lineTo(272,212);c.lineTo(261,224);c.fill();L(261,224,261,236,246,244,236,238);L(261,224,261,236,276,244,286,238);for(const k of[-1,1])for(let i=0;i<3;i++)trait([[261+k*40,226+i*9],[261+k*128,212+i*17]],g,1.1);
  for(let i=0;i<5;i++)trait([[238+i*11,112+Math.abs(i-2)*3],[240+i*10,144]],'#3a3a40',3.4);for(let i=0;i<9;i++){const y=316+i*28;for(const k of[-1,1]){const x=261+k*(100+18*Math.sin(i*.4));trait([[x,y],[x-k*26,y+7],[x-k*46,y+3]],'#3a3a40',4+r()*2)}}for(let i=0;i<260;i++){const a=r()*6.28,d=Math.sqrt(r())*96,x=261+Math.cos(a)*d,y=440+Math.sin(a)*d*1.45;trait([[x,y],[x+4,y+13]],'rgba(90,90,98,.5)',1)}c.globalAlpha=1;T('Boba',326,676,'42px '+MA,'#3a3a40');trait([[326,690],[436,684]],'#3a3a40',3)});
 page(3,'#f2eee0',()=>{T('Berceuse pour un ronron',W/2,66,'italic 31px '+PF,'#26242a','center');T('lentement, en mineur',46,104,'italic 18px '+PF,'#5a564e');for(let k=0;k<6;k++){const y=140+k*94;c.strokeStyle='#2c2a2e';c.lineWidth=1.1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(38,y+i*9);c.lineTo(W-38,y+i*9);c.stroke()}for(let x=38;x<W;x+=145){c.beginPath();c.moveTo(Math.min(x,W-38),y);c.lineTo(Math.min(x,W-38),y+36);c.stroke()}c.lineWidth=2.4;c.beginPath();c.arc(60,y+22,7,0,5.4);c.bezierCurveTo(48,y+8,72,y-4,62,y-12);c.bezierCurveTo(52,y-6,58,y+26,61,y+48);c.stroke();
   for(let i=0;i<13;i++){if(r()<.12)continue;const x=92+i*30,n=Math.round(4+3*Math.sin(i*.8+k*1.3)+r()*2),Y=y+36-n*4.5;c.fillStyle='#26242a';c.save();c.translate(x,Y);c.rotate(-.35);c.beginPath();c.ellipse(0,0,6.2,4.4,0,0,7);c.fill();c.restore();c.lineWidth=1.7;c.beginPath();c.moveTo(x+(n<5?5.4:-5.4),Y);c.lineTo(x+(n<5?5.4:-5.4),Y+(n<5?-30:30));c.stroke()}}T('(reprendre au début jusqu’à ce qu’elle dorme)',W/2,712,'italic 16px '+PF,'#5a564e','center')});
 page(4,'#f2c230',()=>{c.fillStyle='#c4392b';c.fillRect(0,0,W,196);T('NOUVEAU',W/2,72,'700 44px '+BC,'#ffe9a8','center');T('DANS LE QUARTIER',W/2,132,'700 50px '+BC,'#fff8e4','center');T('Chez Moustache',W/2,276,'52px "Pacifico",cursive','#33231c','center');T('croquettes livrées à domicile',W/2,322,'600 31px '+BC,'#33231c','center');c.fillStyle='#33231c';c.beginPath();c.ellipse(W/2,474,120,34,0,0,7);c.fill();c.fillStyle='#fff8e4';c.beginPath();c.ellipse(W/2,456,120,34,0,0,7);c.fill();for(let i=0;i<46;i++){const a=r()*6.28,d=Math.sqrt(r())*98;c.fillStyle=['#8a5a34','#a56d3f','#6f452a'][i%3];c.beginPath();c.ellipse(W/2+Math.cos(a)*d,446+Math.sin(a)*d*.26-14*(1-d/98),12,9,r()*3,0,7);c.fill()}
  T('30 minutes ou moins',W/2,578,'700 38px '+BC,'#c4392b','center');T('Pour commander : miaulez fort.',W/2,628,'600 28px '+BC,'#33231c','center');T('Ne pas jeter sur la voie publique. Ni dans la gamelle.',W/2,696,'19px '+BC,'#5b4322','center')});
 page(5,'#f7f4ec',()=>{c.strokeStyle='rgba(90,130,190,.35)';c.lineWidth=1.5;for(let y=112;y<H;y+=56){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.save();c.scale(1.36,1);T('courses',38,66,'38px '+MA,'#b5382c');trait([[38,78],[190,74]],'#b5382c',3);['croquettes','(les bonnes)','lait','œufs','litière','papier toilette x 12','une nouvelle tasse','encore une tasse','THON !!'].forEach((t,i)=>T(t,30+(i==1?46:0),148+i*56+(r()-.5)*5,(t[0]=='T'?'34':'25')+'px '+MA,i==8?'#b5382c':'#2b3f7a'));trait([[24,306],[118,300]],'#2b3f7a',3);c.restore()});
 tP.needsUpdate=true}
dessins();
// au dos, l'encre transparaît à peine ; à contre-jour, le papier laisse passer un peu de lumière
mP.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=mix(vec3(.84,.82,.77),diffuseColor.rgb,.1);').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*reflectedLight.indirectDiffuse*.18;\n#include <opaque_fragment>')};mP.customProgramCacheKey=()=>'papier';
const pap=new THREE.Mesh(gP,mP);pap.castShadow=pap.receiveShadow=true;pap.frustumCulled=false;scene.add(pap);
const aimM=(()=>{const f=feuilles.find(f=>f.aim),m=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.04,24),new THREE.MeshStandardMaterial({color:'#2f8c95',roughness:.35}));m.rotation.x=PI/2;m.position.set(f.x+.01,f.y+f.l/2-.09,f.z+.03);m.castShadow=true;scene.add(m);return m})();
let frT=0;const PATTES=['fL','fR','hL','hR'];
function feuille(f,dt,t){if(!f.m)return;const c=f.c,b=f.d.b;let near=hyp(S.x-c.x,S.z-c.z)<1.5&&Math.abs(S.y-c.y)<1.3,pp=0;
 // coup reçu : ce que le jeu a écrit dans son corps de substitution
 {const v=b.velocity,o=f.vu_,x=v.x-o.x,y=v.y-o.y,z=v.z-o.z;if(x*x+y*y+z*z>.04&&!f.perdue){f.dort=0;f.calme=0;const h=1/120,a=rnd(-.5,.5);for(let i=0;i<NN;i++){const k=i*3,g=1+.5*((i%NX)/(NX-1)-.5)*a+rnd(-.12,.12);f.q[k]-=x*h*g*.8;f.q[k+1]-=(y*.7+.25*hyp(x,z)*(i<NX*2?1:.2))*h*g;f.q[k+2]-=z*h*g*.8}}}
 const w=vent(c.x,c.y,c.z),U=hyp(w.x,w.z);
 if(f.dort){ // elle ne coûte rien tant que rien ne la dérange
  if(U>2.35||chocs.some(q=>hyp(q.x-c.x,q.z-c.z)<q.r+.5&&Math.abs(q.y-c.y)<1)||near&&(S.v>.15||S.air||S.paw||hyp(sillage.vx,sillage.vz)>.2)||passants.some(q=>hyp(q.x-c.x,q.z-c.z)<1.1&&q.v>.3&&c.y<1)){f.dort=0;f.calme=0}
  else{b.velocity.set(0,0,0);f.vu_.x=f.vu_.y=f.vu_.z=0;if(f.loin>0){f.loin+=dt;if(f.loin>170&&!near&&hyp(S.x-c.x,S.z-c.z)>3&&!ctx.vu(c.x,c.y,c.z)&&!ctx.vu(f.d.home[0],f.d.home[1],f.d.home[2]))rentre(f)}return}}
 pres_(c.x-1,c.x+1,c.y-1.2,c.y+1.2,c.z-1,c.z+1);
 const p=f.p,q=f.q,n=2,h=dt/n;f.tenu.fill(0);
 for(let i=0;i<NN;i++){const k=i*3,v=vent(p[k],p[k+1],p[k+2]),m=.86+.14*ss(p[k+1]-f.h[i],.03,.3);f.W[k]=v.x*m;f.W[k+1]=v.y*m;f.W[k+2]=v.z*m;
  // une tasse, un livre ou une télécommande posés dessus la retiennent
  for(const o of poids(f))if(hyp(p[k]-o.x,p[k+2]-o.z)<o.r&&o.y-p[k+1]>-.06&&o.y-p[k+1]<.12)f.tenu[i]=1}
 if(near)for(const kk of PATTES){const a=FT[kk]&&FT[kk].m;if(!a)continue;const o=pattes[kk]||(pattes[kk]={x:a.x,y:a.y,z:a.z,dx:0,dz:0}),bas=S.air?9:a.y-S.y;for(let i=0;i<NN;i++){const k=i*3,d=hyp(p[k]-a.x,p[k+2]-a.z);if(d>.2||Math.abs(p[k+1]-a.y)>.16||bas>.17)continue;const g=1-ss(d,.06,.2),mx=o.dx,mz=o.dz;
   // une patte appuyée la plaque ; si elle bouge, elle l'emmène
   if(g>.35){p[k]=q[k]+mx*g;p[k+2]=q[k+2]+mz*g;q[k]=p[k];q[k+2]=p[k+2];if(bas<.1)f.tenu[i]=1;pp=1}}}
 if(near)for(const{b:o,r}of catB){const X0=o.position;if(hyp(X0.x-c.x,X0.z-c.z)>1.1||Math.abs(X0.y-c.y)>1.1)continue;for(let i=0;i<NN;i++){const k=i*3,x=p[k]-X0.x,y=p[k+1]-X0.y,z=p[k+2]-X0.z,d=x*x+y*y+z*z,R=r+.02;if(d<R*R&&d>1e-6){if(y<-r*.45){f.tenu[i]=1;continue}const e=R/Math.sqrt(d);p[k]=X0.x+x*e;p[k+1]=X0.y+y*e;p[k+2]=X0.z+z*e}}}
 for(const o of ctx.capsules())if(hyp((o.a.x+o.b.x)/2-c.x,(o.a.z+o.b.z)/2-c.z)<1.5&&Math.min(o.a.y,o.b.y)-o.r<c.y+.6&&Math.max(o.a.y,o.b.y)+o.r>c.y-.6){for(let i=0;i<NN;i++){const k=i*3,ax=o.b.x-o.a.x,ay=o.b.y-o.a.y,az=o.b.z-o.a.z,L2=ax*ax+ay*ay+az*az||1,u=clamp(((p[k]-o.a.x)*ax+(p[k+1]-o.a.y)*ay+(p[k+2]-o.a.z)*az)/L2,0,1),x=p[k]-o.a.x-ax*u,y=p[k+1]-o.a.y-ay*u,z=p[k+2]-o.a.z-az*u,d=x*x+y*y+z*z,R=o.r*.95;if(d<R*R&&d>1e-6){if(p[k+1]-f.h[i]<.05&&y<0){f.tenu[i]=1;continue}const e=R/Math.sqrt(d);p[k]=o.a.x+ax*u+x*e;p[k+1]=o.a.y+ay*u+y*e;p[k+2]=o.a.z+az*u+z*e}}}
 for(let i=0;i<n;i++){pas(f,h);centre(f)}
 let v2=0,sx=0,sy=0,sz=0;for(let k=0;k<NN*3;k+=3){const x=p[k]-q[k],y=p[k+1]-q[k+1],z=p[k+2]-q[k+2];sx+=x;sy+=y;sz+=z;v2=Math.max(v2,x*x+y*y+z*z)}if(!isFinite(sx+sy+sz)){rentre(f);return}
 const v=Math.sqrt(v2)/h,D=hyp(c.x-f.d.home[0],c.y-f.d.home[1],c.z-f.d.home[2]);b.velocity.set(sx/NN/h,sy/NN/h,sz/NN/h);f.vu_.x=b.velocity.x;f.vu_.y=b.velocity.y;f.vu_.z=b.velocity.z;f.v=v;f.U=U;
 if(D>.45&&!f.loin)f.loin=.01;else if(D<.45)f.loin=0;if(f.loin)f.loin+=dt;
 // elle s'envole : Boba le remarque
 {const y=b.velocity.length();if(y>1.1&&!f.vol){f.vol=1;ctx.envol?.(f)}else if(y<.25)f.vol=0}
 // sortie par la fenêtre : elle tombe dans la cour ; quelqu'un l'imprimera de nouveau
 if(c.y<-9||c.x>6.6||c.x<-31){f.perdue=1;f.dort=1;f.loin=60;for(let i=0;i<NN;i++)p[i*3+1]=q[i*3+1]=-60;centre(f);dessine(f);return}
 // froissement
 if(v>1.6&&(frT-=dt)<0){frT=.05+Math.random()*.12;const g=clamp((v-1.4)*.012,.004,.05);bruit(c,(o,t,e)=>ctx.noise(o,t,.03+Math.random()*.05,3300+Math.random()*3600,1.1,g*e,'highpass'))}
 f.calme=v<.16&&U<2.1&&!pp?f.calme+dt:0;if(f.calme>.7){f.dort=1;q.set(p)}dessine(f)}
const pattes={};let po_=[],poT=-1,poF=null;function poids(f){if(poT==now&&poF==f)return po_;poT=now;poF=f;po_=[];const c=f.c;for(const d of dyn){if(d.gone||d==S.hold)continue;const q=d.b.position;if(hyp(q.x-c.x,q.z-c.z)>1.1||Math.abs(q.y-c.y)>.6)continue;d.b.updateAABB();const a=d.b.aabb;po_.push({x:q.x,z:q.z,y:a.lowerBound.y,r:Math.min(.32,(a.upperBound.x-a.lowerBound.x+a.upperBound.z-a.lowerBound.z)/4)+.05})}return po_}

/* ---------- 6. Moutons de poussière : ils dorment sous les meubles, le courant d'air les fait rouler ---------- */
const COINS=[[-1.6,.62],[1.9,.66],[4.9,.6],[-3.2,-13.35],[-3.15,-17.4],[-8.2,-12],[-4.35,-6.6],[-8.25,3.6],[-17.0,7.7],[-9.2,7.65],[-22.4,3.98]],NM=7,mP2=new THREE.Matrix4(),mQ=new THREE.Quaternion(),mV=new THREE.Vector3(),mE=new THREE.Vector3(),mA=new THREE.Vector3();
const gM=(()=>{const P=[],N=[],U=[],I=[],q=new THREE.Quaternion(),v=new THREE.Vector3();for(let k=0;k<9;k++){q.setFromEuler(new THREE.Euler(k*1.9+.4,k*2.6,k*.8));const o=P.length/3,s=.82+.18*Math.sin(k*4);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=(i/1.5-1)*s,y=(j/1.5-1)*s;v.set(x,y,.34*Math.sin(x*1.7+k)*Math.cos(y*1.4)).applyQuaternion(q);P.push(v.x,v.y,v.z);const l=Math.max(.2,v.length());N.push(v.x/l,v.y/l+.35,v.z/l);U.push(i/3,j/3);if(i<3&&j<3){const a=o+j*4+i;I.push(a,a+1,a+4,a+1,a+5,a+4)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g})();
const tM=ctx.tex(256,256,(c,w,h)=>{let s=77;const r=()=>(s=s*16807%2147483647)/2147483647;c.fillStyle='#000';c.fillRect(0,0,w,h);c.lineCap='round';for(let i=0;i<620;i++){const a=r()*6.28,d=Math.pow(r(),.8)*w*.31,x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d,l=14+r()*44,b=r()*6.28,k=(1-d/(w*.36))*150+70|0;c.strokeStyle=`rgba(${k},${k},${k},${.3+r()*.6})`;c.lineWidth=.6+r()*1.3;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+Math.cos(b)*l,y+Math.sin(b)*l,x+Math.cos(b+1.6)*l*.8,y+Math.sin(b+1.6)*l*.8,x+Math.cos(b+2.7)*l*.5,y+Math.sin(b+2.7)*l*.5);c.stroke()}const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.3);g.addColorStop(0,'rgba(190,190,190,.5)');g.addColorStop(1,'rgba(120,120,120,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},1,1,false);
const mou=new THREE.InstancedMesh(gM,new THREE.MeshStandardMaterial({alphaMap:tM,alphaHash:true,side:2,roughness:1,color:'#a8a198',envMapIntensity:.55}),NM);mou.castShadow=mou.receiveShadow=true;mou.frustumCulled=false;scene.add(mou);
const moutons=Array.from({length:NM},(_,n)=>{const o={n,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.075+.05*((n*7)%5)/5,q:new THREE.Quaternion(),dort:1,calme:0,t:0};o.d={b:corps(o,o.r),mouton:o,kind:'mouton',gone:0,mesh:null,home:[0,0,0]};o.vu_={x:0,y:0,z:0};return o});
const loge=o=>{const L=COINS.filter(c=>!moutons.some(m=>m!=o&&hyp(m.x-c[0],m.z-c[1])<.5)),c=L[Math.random()*L.length|0]||COINS[o.n];o.x=c[0]+rnd(-.25,.25);o.z=c[1]+rnd(-.08,.08);o.y=o.r*.62;o.vx=o.vy=o.vz=0;o.t=0;o.dort=1;o.q.setFromEuler(new THREE.Euler(rnd(0,6),rnd(0,6),rnd(0,6)));o.neuf=1;const b=o.d.b.position;b.x=o.x;b.y=o.y;b.z=o.z;o.d.home=[o.x,o.y,o.z]};
for(const o of moutons){loge(o);mE.setScalar(o.r);mV.set(o.x,o.y+.02,o.z);mP2.compose(mV,o.q,mE);mou.setMatrixAt(o.n,mP2)}
function mouton(o,dt){const b=o.d.b,g=b.velocity,l=o.vu_;let neuf=o.neuf;o.neuf=0;{const x=g.x-l.x,y=g.y-l.y,z=g.z-l.z;if(x*x+y*y+z*z>.02){o.vx+=x*.85;o.vy+=Math.max(0,y*.5);o.vz+=z*.85;o.dort=0;o.calme=0}}
 const w=vent(o.x,.25,o.z),U=hyp(w.x,w.z),nc=hyp(S.x-o.x,S.z-o.z)<1.2&&S.y<.6;o.t+=dt;
 if(o.dort&&U<1.15&&!(nc&&(S.v>.1||S.paw||S.air))){if(o.t>90&&hyp(o.x-o.d.home[0],o.z-o.d.home[2])>1.5&&!ctx.vu(o.x,o.y,o.z)&&hyp(S.x-o.x,S.z-o.z)>4)loge(o);g.set(0,0,0);l.x=l.y=l.z=0;return neuf||o.neuf}
 o.dort=0;const y0=o.r*.62,sol=o.y<=y0+.004,k=1-Math.exp(-dt*(sol?2.6:5.5)),sx=w.x*.72-o.vx,sz=w.z*.72-o.vz;o.vx+=sx*k;o.vz+=sz*k;o.vy+=(w.y*.6-o.vy)*(1-Math.exp(-dt*5))-7.5*dt;
 if(sol){const v=hyp(o.vx,o.vz),f=.85*dt;if(v<=f)o.vx=o.vz=0;else{o.vx*=1-f/v;o.vz*=1-f/v}if(U>2.2&&Math.random()<dt*U*.9)o.vy=rnd(.3,.35*U)}
 // une patte le pousse sans l'attraper : l'air qu'elle déplace le fait déjà fuir
 if(nc)for(const kk of PATTES){const a=FT[kk]&&FT[kk].m,m=pattes[kk];if(!a||!m||a.y-S.y>.3)continue;const dx=o.x-a.x,dz=o.z-a.z,d=hyp(dx,dz),R=o.r+.09;if(d<R&&d>1e-4){o.x=a.x+dx/d*R;o.z=a.z+dz/d*R;const e=1/Math.max(dt,.004);o.vx+=clamp(m.dx*e*.8,-5,5)+dx/d*.5;o.vz+=clamp(m.dz*e*.8,-5,5)+dz/d*.5}}
 {const v=hyp(o.vx,o.vz);if(v>9){o.vx*=9/v;o.vz*=9/v}}o.x+=o.vx*dt;o.y=Math.max(y0,o.y+o.vy*dt);o.z+=o.vz*dt;if(o.y==y0&&o.vy<0)o.vy=0;
 for(const c of solides){if(c.y0>=o.y+.05||c.y1<=o.y)continue;const m=o.r*.6;if(o.x>c.x0-m&&o.x<c.x1+m&&o.z>c.z0-m&&o.z<c.z1+m){const e0=o.x-c.x0+m,e1=c.x1+m-o.x,e2=o.z-c.z0+m,e3=c.z1+m-o.z,e=Math.min(e0,e1,e2,e3);if(e==e0){o.x-=e;o.vx=-Math.abs(o.vx)*.2}else if(e==e1){o.x+=e;o.vx=Math.abs(o.vx)*.2}else if(e==e2){o.z-=e;o.vz=-Math.abs(o.vz)*.2}else{o.z+=e;o.vz=Math.abs(o.vz)*.2}}}
 if(!isFinite(o.x+o.y+o.z)||o.x<-26.3&&PAL.P.o<.3||o.x<-31||o.z>9.1||o.z<-23.8||o.x>6)loge(o);
 const v=hyp(o.vx,o.vz);if(v>.02){mA.set(o.vz/v,0,-o.vx/v);mQ.setFromAxisAngle(mA,v*dt/o.r*(sol?.8:.5));o.q.premultiply(mQ)}
 b.position.x=o.x;b.position.y=o.y;b.position.z=o.z;g.set(o.vx,o.vy,o.vz);l.x=g.x;l.y=g.y;l.z=g.z;if(v>.8&&!o.vol){o.vol=1;ctx.roule?.(o)}else if(v<.2)o.vol=0;
 o.calme=v<.05&&sol?o.calme+dt:0;if(o.calme>.6)o.dort=1;return true}

/* ---------- 7. Grains de poussière dans la lumière : ils suivent l'air, et le passage de chacun les fait tourbillonner ---------- */
function poudre(dt){const r=ctx.piece(),D=ctx.poussiere,q=ctx.boite(r);if(!q||!TUBES[r])return;const A=D.P,n=D.n,remue=agite[r]>.03||sillage.v>.9||passants.length||chocs.length;if(!remue)return;let e=null;for(const k of PIECES[r]){const o=BA[k],v=o.v*(o.b==r?1:-1);if(v>.5&&(!e||v>e.v))e={o,v,s:o.b==r?1:-1}}
 for(let i=0;i<n;i++){const k=i*3,v=vent(A[k],A[k+1],A[k+2],r);A[k]+=v.x*dt*.9;A[k+1]+=(v.y*.9-.03)*dt;A[k+2]+=v.z*dt*.9;
  if(A[k]<q[0]-.3||A[k]>q[1]+.3||A[k+2]<q[2]-.3||A[k+2]>q[3]+.3||A[k+1]<.15||A[k+1]>q[4]-.5||!(A[k]<99)){if(e){const o=e.o;A[k]=o.x+(o.nx?0:rnd(-.5,.5)*o.w)+o.nx*e.s*.3;A[k+2]=o.z+(o.nz?0:rnd(-.5,.5)*o.w)+o.nz*e.s*.3;A[k+1]=rnd(o.y0+.2,o.y1-.6)}else{A[k]=rnd(q[0],q[1]);A[k+1]=rnd(.3,q[4]-1);A[k+2]=rnd(q[2],q[3])}}}
 D.G.attributes.position.needsUpdate=true}

/* ---------- 8. Le souffle qu'on entend ---------- */
let voix=null,vz=0;function siffle(){let g=0,f=300;for(const k of['s','b','k','p']){const o=BA[k];if(o.ov<.05)continue;const e=ctx.ecoute({x:o.x,y:4,z:o.z}),v=Math.abs(o.u)*Math.sqrt(o.ov)+Math.abs(bouffe[k]||0)*.55,a=clamp(v*v*.0011,0,.085)*e;if(a>g){g=a;f=210+v*46+(o.ov<.35?260:0)}}
 if(!voix&&g<.0015)return;ctx.snd((c,T)=>{if(!voix){const L=c.sampleRate*3|0,b=c.createBuffer(1,L,c.sampleRate),x=b.getChannelData(0);let l=0;for(let i=0;i<L;i++){l+=(Math.random()*2-1-l)*.12;x[i]=l*3.2*Math.min(1,i/3000,(L-i)/3000)}const s=c.createBufferSource(),F=c.createBiquadFilter(),A=c.createGain();s.buffer=b;s.loop=true;F.type='bandpass';F.Q.value=.8;A.gain.value=0;s.connect(F).connect(A).connect(ctx.sortie());s.start(T);voix={s,F,A}}
  const p=voix.A.gain;p.cancelScheduledValues(T);p.setTargetAtTime(g,T,.22);p.setTargetAtTime(0,T+.6,.25);voix.F.frequency.setTargetAtTime(f,T,.3);if(g<.0015){if(++vz>240){voix.s.stop(T+.5);voix=null;vz=0}}else vz=0})}

/* ---------- 9. À chaque image ---------- */
let sfT=0;
function tick(dt,t){if(!(dt>0))return;now=t;vents(t);debits(dt);partages(t);
 for(const kk of PATTES){const a=FT[kk]&&FT[kk].m;if(!a)continue;const o=pattes[kk]||(pattes[kk]={x:a.x,y:a.y,z:a.z,dx:0,dz:0});o.dx=clamp(a.x-o.x,-.25,.25);o.dz=clamp(a.z-o.z,-.25,.25);o.x=a.x;o.y=a.y;o.z=a.z}
 {const q=sillage,e=1/Math.max(dt,.004),vx=clamp((S.x-(q.px??S.x))*e,-9,9),vz_=clamp((S.z-(q.pz??S.z))*e,-9,9),k=1-Math.exp(-dt*12);q.vx+=(vx-q.vx)*k;q.vz+=(vz_-q.vz)*k;q.v=hyp(q.vx,q.vz);q.px=q.x=S.x;q.pz=q.z=S.z;q.y=S.y}
 passants.length=0;for(const h of ctx.humains())if(h.et!='dehors'&&h.v>.3)passants.push({x:h.x,z:h.z,vx:Math.sin(h.yaw)*h.v,vz:Math.cos(h.yaw)*h.v,v:h.v});
 for(let i=chocs.length;i--;)if((chocs[i].t+=dt)>.35)chocs.splice(i,1);
 porte(dt);for(const f of feuilles)feuille(f,dt,t);
 let m=0;for(const o of moutons)if(mouton(o,dt)){m=1;mE.setScalar(o.r);mV.set(o.x,o.y+.02,o.z);mP2.compose(mV,o.q,mE);mou.setMatrixAt(o.n,mP2)}if(m)mou.instanceMatrix.needsUpdate=true;
 poudre(dt);
 // ce qui pend dans le passage se balance
 for(const[p,x,y,z]of ctx.pendus){const w=vent(x,y,z),u=hyp(w.x,w.z);if(u>.6){p.va+=clamp(ctx.axe(p,w)[0],-6,6)*.09*u*dt;p.vb+=clamp(ctx.axe(p,w)[1],-6,6)*.09*u*dt}}
 if((sfT-=dt)<0){sfT=.12;siffle()}}
const range=()=>{for(const f of feuilles)rentre(f);chocs.length=0};
return{tick,vent,fenetre,toile,choc,range,releve,feuilles,moutons,loge,installe,rentre,support,carte,ouvertures:BA,P,TUBES,bouffe,agite,get force(){return FORCE},set force(v){FORCE=v},get mesure(){return!!CM},pap,mou,porte,
 // au sol ou sur un meuble bas, posée bien à plat : une feuille où s'installer
 posees:()=>feuilles.filter(f=>f.m&&!f.aim&&!f.perdue&&(f.dort||f.v<.3)&&f.c.y<.12),volantes:()=>feuilles.filter(f=>f.m&&!f.aim&&!f.perdue&&!f.dort&&f.d.b.velocity.length()>.5),
 roulent:()=>moutons.filter(o=>!o.dort&&hyp(o.vx,o.vz)>.4)}
};
