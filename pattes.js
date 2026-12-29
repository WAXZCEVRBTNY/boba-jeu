// pattes.js — les appuis de la chatte sur ce qui est étroit : un rebord se suit comme un chemin, et chaque patte s'y pose pour son compte
window.PATTES=(function(){
 const hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
 // un chemin : ligne brisée, fermée ou non ; l : demi-largeur sur laquelle une patte tient
 function route(pts,ferme,l){
  const P=ferme?pts.concat([pts[0]]):pts.slice(),S=[0];
  for(let i=1;i<P.length;i++)S.push(S[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const L=S[S.length-1],R={pts:P,ferme:!!ferme,l:l||.08,L:L};
  // le point du chemin le plus proche : position, abscisse, écart, tangente
  R.proj=function(x,z){let bd=1e9,bx=P[0][0],bz=P[0][1],bs=0,tx=0,tz=1;
   for(let i=1;i<P.length;i++){const ax=P[i-1][0],az=P[i-1][1],dx=P[i][0]-ax,dz=P[i][1]-az,n=dx*dx+dz*dz||1e-9,u=cl(((x-ax)*dx+(z-az)*dz)/n,0,1),px=ax+dx*u,pz=az+dz*u,d=hyp(x-px,z-pz);
    if(d<bd){bd=d;bx=px;bz=pz;bs=S[i-1]+(S[i]-S[i-1])*u;const m=Math.sqrt(n);tx=dx/m;tz=dz/m}}
   return{x:bx,z:bz,s:bs,d:bd,tx:tx,tz:tz}};
  // le point à l'abscisse s
  R.at=function(s){s=ferme?((s%L)+L)%L:cl(s,0,L);let i=1;while(i<P.length-1&&S[i]<s)i++;const u=(s-S[i-1])/((S[i]-S[i-1])||1e-9);return[P[i-1][0]+(P[i][0]-P[i-1][0])*u,P[i-1][1]+(P[i][1]-P[i-1][1])*u]};
  // les points de passage de (x,z) à (X,Z) sans quitter le chemin, par le plus court
  R.vers=function(x,z,X,Z,pas){const a=R.proj(x,z).s,b=R.proj(X,Z).s;let d=b-a;if(ferme){if(d>L/2)d-=L;if(d<-L/2)d+=L}
   const n=Math.max(1,Math.ceil(Math.abs(d)/(pas||.2))),o=[];for(let i=1;i<=n;i++)o.push(R.at(a+d*i/n));return o};
  // une patte visée en v : ramenée sur ce qui porte
  R.pose=function(v){const q=R.proj(v.x,v.z);if(q.d>R.l){const k=R.l/q.d;v.x=q.x+(v.x-q.x)*k;v.z=q.z+(v.z-q.z)*k}return v};
  return R}
 // arc d'ovale, angles en degrés comptés depuis l'avant (−z)
 const arc=(cx,cz,rx,rz,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;o.push([cx+rx*Math.sin(a),cz-rz*Math.cos(a)])}return o};
 return{route:route,arc:arc,essai:1}})();
