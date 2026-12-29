/* ============================================================================
   LE CORPS DE BOBA CONTRE LE DÉCOR
   Hanches, poitrail et tête sont trois masses souples : un mur, un pied de meuble, une porte ou une jambe les
   repousse, la colonne se courbe, puis tout revient en place. Les oreilles se couchent contre ce qu'elles touchent.
   CORPS(ctx) rend { tick(o), n, oreille(p) } ; ctx est celui de la queue (boites, battants, gens).
   ============================================================================ */
window.CORPS=function(ctx){
const V=(x=0,y=0,z=0)=>new ctx.THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x;
const n={hips:{r:.215,mx:.34},chest:{r:.2,mx:.36},head:{r:.165,mx:.42}};for(const k in n)Object.assign(n[k],{o:V(),u:V(),b:V(),i:V()});
const st={n,choc:0,appui:0},a_=V(),b_=V(),c_=V(),P=V(),e_=V();let bo=[],ba=[],ge=[],y0=0;
// de combien il faut écarter une boule pour qu'elle ne touche plus rien (à plat : le poids, lui, porte sur les pattes)
function ecart(p,r,o,oreille){o.set(0,0,0);P.copy(p);for(let it=0;it<2;it++){
 for(const b of bo){if(P.x<b.x0-r||P.x>b.x1+r||P.z<b.z0-r||P.z>b.z1+r||P.y>b.y1-.03||P.y<b.y0)continue;
  const cx=cl(P.x,b.x0,b.x1),cz=cl(P.z,b.z0,b.z1);let X=P.x-cx,Z=P.z-cz,l=Math.hypot(X,Z);
  if(l>1e-4){if(l<r){const k=(r-l)/l;P.x+=X*k;P.z+=Z*k}}
  else{const e=[P.x-b.x0,b.x1-P.x,P.z-b.z0,b.z1-P.z];let j=0;for(let k=1;k<4;k++)if(e[k]<e[j])j=k;if(e[j]>.34)continue;const d=e[j]+r;P.x+=j==0?-d:j==1?d:0;P.z+=j==2?-d:j==3?d:0}}
 for(const b of ba){if(P.y<b.y0||P.y>b.y1)continue;const x=P.x-b.x,z=P.z-b.z,u=x*b.ux+z*b.uz,v=-x*b.uz+z*b.ux,k=b.e+r;if(u<0||u>b.L||Math.abs(v)>=k)continue;const s=v<0?-1:1,d=(k-v*s)*s;P.x+=-b.uz*d;P.z+=b.ux*d}
 for(const c of ge){b_.subVectors(c.b,c.a);const u=cl(a_.subVectors(P,c.a).dot(b_)/(b_.lengthSq()||1),0,1);c_.copy(c.a).addScaledVector(b_,u);const X=P.x-c_.x,Y=P.y-c_.y,Z=P.z-c_.z,h=Math.hypot(X,Z),R=c.r+r;if(Math.abs(Y)>h*1.3||h>=R||h<1e-3)continue;const q=Math.sqrt(Math.max(0,R*R-Y*Y));if(h<q){const k=(q-h)/h;P.x+=X*k;P.z+=Z*k}}}
 return o.set(P.x-p.x,0,P.z-p.z)}
/* o : { dt, y (dessus où elle se tient), centre, pts {hips, chest, head} sans décor, reel (les mêmes, tels que posés), actif (0 à 1), gens (0 ou 1) } */
st.tick=o=>{const dt=Math.min(o.dt,.05),B=o.centre;st.choc=0;st.appui=0;
 bo=o.actif?ctx.boites(B.x,B.y+.6,B.z,1.5).filter(b=>b.y1>o.y+.16):[];ba=o.actif?ctx.battants():[];ge=o.actif&&o.gens?ctx.gens():[];
 for(const k in n){const q=n[k],b=q.b;if(o.actif)ecart(o.pts[k],q.r,b);else b.set(0,0,0);
  // ce qui dépasse encore, mesuré sur l'os tel qu'il a été posé : on insiste jusqu'à ce qu'il soit dehors, puis on relâche doucement
  if(o.actif&&o.reel){ecart(o.reel[k],q.r*.8,e_);if(e_.lengthSq()>1e-7){q.i.addScaledVector(e_,Math.min(1,dt*9));const m=q.i.length();if(m>.3)q.i.multiplyScalar(.3/m)}else q.i.multiplyScalar(Math.exp(-dt*1.5));b.add(q.i)}else q.i.multiplyScalar(Math.exp(-dt*6));
  const l=b.length();if(l>q.mx)b.multiplyScalar(q.mx/l);b.multiplyScalar(o.actif);
  // on cède vite, on se redresse doucement
  const plus=l>q.o.length()?1:0,w=(plus?6.2:2.1)*6.2832,z=plus?.72:.95,m=Math.max(1,Math.ceil(dt/.0085)),h=dt/m;for(let i=0;i<m;i++){q.u.x+=((b.x-q.o.x)*w*w-2*z*w*q.u.x)*h;q.u.z+=((b.z-q.o.z)*w*w-2*z*w*q.u.z)*h;q.o.addScaledVector(q.u,h)}
  st.appui=Math.max(st.appui,q.o.length());if(k=='head'&&plus)st.choc=Math.max(st.choc,q.u.length())}
 return st};
st.oreille=(p,o)=>ecart(p,.012,o);
return st};
