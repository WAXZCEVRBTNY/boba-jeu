// Omoplates au pas : hauteur de la vraie peau (calculée par la carte graphique) au-dessus de chacune, dans le repère du poitrail.
()=>{const S=T.S,M=window.M,R=T.ren,P=window.PEAU;M.graine(1);const remet=M.degage(-8.1,-5.9,-8.4,8.2);M.neuf(-7,-7.9,0);M.cap(0);M.touches('av');M.va(75);window.peauRendu(R);
 const w=P.rt.width,h=P.rt.height,b=new Float32Array(w*h*4),pos=(()=>{let g;T.cat.traverse(o=>{if(!g&&o.isMesh&&o.geometry.attributes.aPeau)g=o.geometry.attributes.position});return g})(),I={L:[],R:[]};
 // sommets du dos au-dessus du bord haut de l'omoplate, au repos
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);if(y>.95&&z>.18&&z<.32&&Math.abs(Math.abs(x)-.07)<.025)I[x>0?'L':'R'].push(i)}
 const H={L:[],R:[]},q=new T.THREE.Quaternion(),v=new T.THREE.Vector3(),o=new T.THREE.Vector3();
 M.va(180,i=>{if(i%4)return;T.cat.updateMatrixWorld(true);window.peauRendu(R);R.readRenderTargetPixels(P.rt,0,0,w,h,b,undefined,0);const c=T.bone('chest');q.copy(c.quaternion).invert();o.copy(c.position);
  for(const k of'LR'){let m=0;for(const j of I[k]){v.set(b[j*4],b[j*4+1],b[j*4+2]).sub(o).applyQuaternion(q);m+=v.y}H[k].push(m/I[k].length*25)}});remet();M.fin();
 const am=L=>M.cent(L,.95)-M.cent(L,.05),mL=M.moy(H.L),mR=M.moy(H.R);let xy=0,xx=0,yy=0;H.L.forEach((l,i)=>{const r=H.R[i];xy+=(l-mL)*(r-mR);xx+=(l-mL)**2;yy+=(r-mR)**2});
 return{'débattement à gauche (cm)':M.ar(am(H.L),2),'débattement à droite (cm)':M.ar(am(H.R),2),'corrélation gauche-droite':M.ar(xy/Math.sqrt(xx*yy||1),2),_detail:'sommets '+I.L.length+'/'+I.R.length+', hauteur '+M.ar(mL,1)+'/'+M.ar(mR,1)+' cm\nG '+H.L.slice(0,16).map(x=>M.ar(x-mL,1)).join(' ')+'\nD '+H.R.slice(0,16).map(x=>M.ar(x-mR,1)).join(' ')}}
