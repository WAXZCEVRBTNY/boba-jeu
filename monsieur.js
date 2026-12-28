/* Le monsieur de la télé : personnage 3D filmé dans son propre petit studio, rendu dans une texture. */
window.creeMonsieur=function(T,ren){
const V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*R();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const scene=new T.Scene();
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const std=(color,roughness=.7,o={})=>new T.MeshStandardMaterial({color,roughness,...o});
const canvasTex=(w,h,draw,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
/* reflets : petit studio de softbox */
{const s=new T.Scene();s.background=new T.Color('#3a332a');
 const b=(c,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(5),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 b('#fff0d8',-5,4,5,3,4);b('#ffe2b8',6,2,3,2,5);b('#cfe6ff',0,6,-4,6,2);
 const p=new T.PMREMGenerator(ren);scene.environment=p.fromScene(s,.035).texture;p.dispose()}

/* ---------- PERSONNAGE ---------- */
const man=new T.Group(),head=new T.Group();
/* tête : champ de distance sculpté, projeté en maillage */
const ell=(x,y,z,a,b,c,p,q,r)=>{x-=a;y-=b;z-=c;const k0=Math.hypot(x/p,y/q,z/r),k1=Math.hypot(x/(p*p),y/(q*q),z/(r*r));return k1<1e-6?-Math.min(p,q,r):k0*(k0-1)/k1};
const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4},cut=(a,b,k)=>-sm(-a,b,k);
const EX=.325,EY=.07,EZ=.66;
function sdf(x,y,z){const X=Math.abs(x);
 let d=ell(x,y,z,0,.3,-.1,.85,.9,.97);
 d=sm(d,ell(x,y,z,0,-.22,.08,.77,.72,.74),.25);
 d=sm(d,ell(x,y,z,0,-.64,.16,.65,.47,.56),.25);
 d=sm(d,ell(x,y,z,0,-.97,.5,.27,.19,.2),.25);
 d=sm(d,ell(X,y,z,.32,.262,.7,.28,.075,.14),.16);
 d=sm(d,ell(X,y,z,.45,-.2,.5,.23,.19,.22),.2);
 d=cut(d,ell(X,y,z,EX,.07,.9,.2,.125,.2),.13);
 d=sm(d,ell(x,y,z,0,.03,.79,.082,.27,.13),.12);
 d=sm(d,ell(x,y,z,0,-.13,.88,.095,.16,.13),.08);
 d=sm(d,ell(x,y,z,0,-.225,.95,.125,.1,.13),.08);
 d=sm(d,ell(X,y,z,.125,-.255,.84,.075,.07,.11),.06);
 d=cut(d,ell(X,y,z,.066,-.335,.92,.035,.035,.055),.03);
 const m=y-1.7*x*x;
 d=sm(d,ell(x,y,z,0,-.5,.6,.33,.2,.19),.12);
 d=sm(d,ell(x,m,z,0,-.525,.775,.22,.04,.05),.045);
 d=sm(d,ell(x,m,z,0,-.612,.77,.18,.045,.055),.045);
 d=cut(d,ell(x,m,z,0,-.568,.85,.25,.01,.07),.03);
 return d}
function sculpt(NU,NV){const p=[],uv=[],ix=[],O=-.2;
 for(let j=0;j<=NV;j++){const e=(j/NV-.5)*Math.PI*.998;
  for(let i=0;i<=NU;i++){const s=i/NU*2-1,a=s*(.42+.58*s*s)*Math.PI,dx=Math.cos(e)*Math.sin(a),dy=Math.sin(e),dz=Math.cos(e)*Math.cos(a);
   let r=1.6;for(let k=0;k<34;k++){const d=sdf(dx*r,O+dy*r,dz*r);r-=d*.8;if(d<.0006)break}
   const x=dx*r,y=O+dy*r;p.push(x,y,dz*r);uv.push((x+1.2)/2.4,(y+1.3)/2.6);
   if(i<NU&&j<NV){const q=j*(NU+1)+i;ix.push(q,q+1,q+NU+2,q,q+NU+2,q+NU+1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
/* ligne haute de la barbe, selon |x| */
const topB=a=>a<.3?-.385:a<.5?mix(-.43,-.5,(a-.3)/.2):a<.68?mix(-.5,-.24,(a-.5)/.18):mix(-.24,.12,clamp((a-.68)/.1,0,1));
const lip=(x,y)=>{const m=y-1.7*x*x;return(x/.225)**2+((m+.572)/.082)**2};
function beard(x,y,z){const a=Math.abs(x);if(z<.02||lip(x,y)<1)return 0;return ss(topB(a)+.035,topB(a)-.05,y)*ss(-1.24,-1.12,y)}
const S=1024,PX=x=>(x+1.2)/2.4*S,PY=y=>(1.3-y)/2.6*S,PR=r=>r/2.4*S;
const line=(c,pts,w,col,bl=0)=>{for(const s of[1,-1]){c.filter=bl?`blur(${bl}px)`:'none';c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(PX(s*pts[0]),PY(pts[1]));pts.length>4?c.quadraticCurveTo(PX(s*pts[2]),PY(pts[3]),PX(s*pts[4]),PY(pts[5])):c.lineTo(PX(s*pts[2]),PY(pts[3]));c.stroke()}c.filter='none'};
const wr=[[0,.52,.25,.56,.46,.5],[0,.62,.25,.665,.5,.6],[.03,.71,.25,.745,.4,.7],
 [.54,.09,.62,.13,.68,.17],[.55,.06,.64,.06,.7,.07],[.54,.03,.62,-.01,.67,-.05],
 [.17,-.03,.32,-.13,.5,-.03],[.2,-.08,.34,-.19,.47,-.1],[.055,.27,.045,.33,.06,.39]];
const fold=[.175,-.24,.31,-.32,.335,-.47];
const blob=(c,x,y,rx,ry,col)=>{c.save();c.translate(PX(x),PY(y));c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,PR(rx));g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));c.fillStyle=g;c.beginPath();c.arc(0,0,PR(rx),0,7);c.fill();c.restore()};
const skinMap=canvasTex(S,S,c=>{c.fillStyle='#d9a283';c.fillRect(0,0,S,S);
 for(let i=0;i<2600;i++)blob(c,rr(-1.1,1.1),rr(-1.2,1.2),rr(.01,.04),rr(.01,.04),R()<.5?'rgba(190,105,80,.07)':'rgba(245,205,170,.07)');
 for(const s of[1,-1]){blob(c,s*.47,-.18,.3,.24,'rgba(205,92,70,.34)');blob(c,s*EX,-.05,.22,.1,'rgba(130,70,65,.26)');blob(c,s*EX,.15,.2,.08,'rgba(140,75,60,.22)')}
 blob(c,0,-.2,.2,.16,'rgba(205,85,65,.35)');blob(c,0,.55,.5,.25,'rgba(250,210,175,.25)');
 wr.forEach(w=>line(c,w,4,'rgba(125,62,45,.3)',2));line(c,fold,9,'rgba(130,65,48,.36)',4);
 const im=c.getImageData(0,0,S,S),d=im.data;
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S*2.4-1.2,y=1.3-j/S*2.6,b=beard(x,y,1)*.5,k=(j*S+i)*4,w=ss(.42,.1,Math.abs(x))*ss(-.6,-.85,y),l=lip(x,y);
  const n=R()*26,g=mix(105,176,w)+n;d[k]=mix(d[k],g,b);d[k+1]=mix(d[k+1],g*.95,b);d[k+2]=mix(d[k+2],g*.9,b);
  if(l<1.15){const t=ss(1.15,.7,l)*.75;d[k]=mix(d[k],178,t);d[k+1]=mix(d[k+1],96,t);d[k+2]=mix(d[k+2],86,t)}}
 c.putImageData(im,0,0);
 c.strokeStyle='rgba(80,30,28,.85)';c.lineWidth=4;c.filter='blur(1.5px)';c.beginPath();for(let x=-.235;x<=.236;x+=.02)c.lineTo(PX(x),PY(-.568+1.7*x*x));c.stroke();c.filter='none';
 for(const[x,y,r]of[[.53,-.27,.019],[-.43,-.3,.015]]){c.fillStyle='#7a4632';c.beginPath();c.arc(PX(x),PY(y),PR(r),0,7);c.fill()}
});
const skinBump=canvasTex(S,S,c=>{c.fillStyle='#999';c.fillRect(0,0,S,S);
 for(let i=0;i<26000;i++){c.fillStyle=R()<.5?'rgba(90,90,90,.16)':'rgba(215,215,215,.13)';c.fillRect(R()*S,R()*S,rr(1,3.5),rr(1,3.5))}
 wr.forEach((w,i)=>line(c,w,i<3?8:6,'rgba(35,35,35,.6)',3));line(c,fold,15,'rgba(30,30,30,.55)',6);
 for(const[x,y]of[[.53,-.27],[-.43,-.3]])blob(c,x,y,.032,.032,'rgba(255,255,255,1)')},false);
const skin=new T.MeshPhysicalMaterial({map:skinMap,bumpMap:skinBump,bumpScale:3.2,roughness:.56,sheen:.35,sheenColor:new T.Color('#ff9a78'),sheenRoughness:.5,envMapIntensity:.55});
const hg=sculpt(180,170);add(head,hg,skin);
const plain=std('#cf9477',.6,{envMapIntensity:.5});

/* yeux noisette */
const iris=canvasTex(512,512,(c,w)=>{c.fillStyle='#efe8dd';c.fillRect(0,0,w,w);c.translate(256,256);
 const g=c.createRadialGradient(0,0,18,0,0,92);g.addColorStop(0,'#a4672a');g.addColorStop(.5,'#83662f');g.addColorStop(.85,'#57542c');g.addColorStop(1,'#29251a');c.fillStyle=g;c.beginPath();c.arc(0,0,92,0,7);c.fill();
 for(let i=0;i<170;i++){c.rotate(rr(.02,.06));c.strokeStyle=R()<.5?'rgba(225,170,85,.4)':'rgba(50,38,18,.35)';c.lineWidth=1.4;c.beginPath();c.moveTo(30,0);c.lineTo(rr(55,88),0);c.stroke()}
 c.fillStyle='#080605';c.beginPath();c.arc(0,0,35,0,7);c.fill()});
const eyeG=new T.SphereGeometry(.15,40,40);{const p=eyeG.attributes.position,u=eyeG.attributes.uv;for(let i=0;i<p.count;i++)p.getZ(i)>0?u.setXY(i,.5+p.getX(i)/.3*.78,.5+p.getY(i)/.3*.78):u.setXY(i,.02,.02)}
const eyeM=new T.MeshPhysicalMaterial({map:iris,roughness:.22,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.6});
const eyes=[];
for(const s of[-1,1]){const g=new T.Group();g.position.set(s*EX,EY,EZ);g.scale.set(1.12,1,1);head.add(g);
 const ball=add(g,eyeG,eyeM);ball.castShadow=false;
 const up=add(g,new T.SphereGeometry(.166,40,20,0,Math.PI*2,0,Math.PI/2),plain),lo=add(g,new T.SphereGeometry(.163,40,20,0,Math.PI*2,Math.PI/2,Math.PI/2),plain);
 const lash=add(up,new T.TorusGeometry(.1655,.0055,6,40,Math.PI),std('#4a352c',.8));lash.rotation.x=Math.PI/2;
 const rim=add(lo,new T.TorusGeometry(.162,.005,6,40,Math.PI),std('#bb7a66',.5));rim.rotation.x=Math.PI/2;
 lo.rotation.x=.2;g.rotation.z=-s*.05;eyes.push({ball,up,s})}
/* oreilles */
for(const s of[-1,1]){const g=new T.Group();g.position.set(s*.845,-.02,-.02);g.rotation.set(-.12,s*-.35,s*-.1);head.add(g);
 const a=add(g,new T.SphereGeometry(1,24,24),plain);a.scale.set(.065,.215,.135);
 const t=add(g,new T.TorusGeometry(.125,.032,10,36,5),plain,s*.045,.05,0);t.rotation.set(0,Math.PI/2,0);t.scale.set(1,1.35,1);t.rotation.x=0;
 const l=add(g,new T.SphereGeometry(.06,16,16),plain,s*.03,-.18,.03);l.scale.set(.6,1,.9)}

/* poils : barbe, moustache, sourcils */
const strandG=new T.ConeGeometry(1,1,4,1,true).translate(0,.5,0);
function strands(list,m){const o=new T.InstancedMesh(strandG,m,list.length),d=new T.Object3D(),u=V(0,1,0);
 list.forEach((s,i)=>{d.position.copy(s.p);d.quaternion.setFromUnitVectors(u,s.d.normalize());d.scale.set(s.w,s.l,s.w);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,s.c)});o.frustumCulled=false;head.add(o)}
{const L=[],p=hg.attributes.position,n=hg.attributes.normal,ix=hg.index.array,A=V(),B=V(),C=V(),tri=[];let tot=0;
 for(let i=0;i<ix.length;i+=3){A.fromBufferAttribute(p,ix[i]);if(A.y>.25||A.z<0)continue;B.fromBufferAttribute(p,ix[i+1]);C.fromBufferAttribute(p,ix[i+2]);
  const w=beard((A.x+B.x+C.x)/3,(A.y+B.y+C.y)/3,A.z);if(w<.05)continue;tot+=B.clone().sub(A).cross(C.clone().sub(A)).length()*w;tri.push([tot,i])}
 const N=5200;let k=0;for(let q=0;q<N;q++){const t=(q+R())/N*tot;while(k<tri.length-1&&tri[k][0]<t)k++;const i=tri[k][1];let a=R(),b=R();if(a+b>1){a=1-a;b=1-b}
  const P=V(),Q=V();[ix[i],ix[i+1],ix[i+2]].forEach((v,j)=>{const w=[1-a-b,a,b][j];P.addScaledVector(A.fromBufferAttribute(p,v),w);Q.addScaledVector(B.fromBufferAttribute(n,v),w)});
  const ax=Math.abs(P.x),mo=P.y>-.52&&ax<.3,sg=Math.sign(P.x)||1;
  const d=Q.multiplyScalar(mo?.42:.5).add(mo?V(sg*(.25+ax*2),-.75,0):V(P.x*.25,-.9,.1)).add(V(rr(-.22,.22),rr(-.2,.2),rr(-.2,.2)));
  const w=ss(.46,.12,ax)*ss(-.62,-.85,P.y),g=clamp(mix(.17,.62,w)+(R()<.35?.28:0)+rr(-.09,.09),.05,.85);
  L.push({p:P,d,l:(mo?.05:mix(.026,.05,w))*rr(.7,1.2),w:rr(.0028,.0045),c:new T.Color(g,g*.95,g*.89)})}
 const rc=new T.Raycaster(),hm=new T.Mesh(hg,skin);
 const surf=(x,y)=>{let z=1.3;for(let i=0;i<40;i++)z-=sdf(x,y,z)*.8;return z};
 for(const s of[-1,1])for(let i=0;i<420;i++){const t=R(),x=mix(.12,.57,t),y=.235+.1*Math.sin(t*2.1)-.05*t+rr(-.034,.034)*(1.1-t*.6);
  const g=rr(.12,.4)+(R()<.25?.25:0);L.push({p:V(s*x,y,surf(s*x,y)-.004),d:V(s*mix(.45,1,t),mix(.8,-.12,t)+rr(-.2,.2),.32),l:rr(.07,.12),w:rr(.004,.006),c:new T.Color(g,g*.95,g*.9)})}
 strands(L,std('#fff',.62,{envMapIntensity:.5}))}

/* cheveux : mèches ondulées, balayées en arrière */
{const pos=[],col=[],uvs=[],idx=[],HC=V(0,.3,-.1),HR=V(.86,.91,.98);
 const scalp=(u,v,l)=>V(Math.sin(u)*(HR.x+l),Math.cos(u)*Math.cos(v)*(HR.y+l),Math.cos(u)*Math.sin(v)*(HR.z+l)).add(HC);
 function lock(f,w,th,g){const NL=22,NR=8,b0=pos.length/3,Y=V(),X=V();
  for(let i=0;i<=NL;i++){const t=i/NL,p=f(t),q=f(Math.min(1,t+.01)),o=f(Math.max(0,t-.01));Y.copy(q).sub(o).normalize();const N=p.clone().sub(HC).normalize();X.crossVectors(Y,N).normalize();N.crossVectors(X,Y);
   const k=Math.pow(Math.sin(Math.PI*mix(.1,.985,t)),.55);
   for(let j=0;j<=NR;j++){const a=j/NR*Math.PI*2,c=Math.cos(a)*w*k,s=Math.sin(a)*th*k;pos.push(p.x+X.x*c+N.x*s,p.y+X.y*c+N.y*s,p.z+X.z*c+N.z*s);const e=g*mix(.72,1.05,ss(0,.3,t));col.push(e,e*.985,e*.955);uvs.push(j/NR*w*14+g*9,t*.8)}
   if(i<NL)for(let j=0;j<NR;j++){const q=b0+i*(NR+1)+j;idx.push(q,q+1,q+NR+2,q,q+NR+2,q+NR+1)}}}
 /* dessus et front */
 for(let r=0;r<6;r++)for(let i=0;i<27;i++){const u0=mix(-1.2,1.2,(i+.5+(r%2)*.4)/27)+rr(-.03,.03),fr=1-.2*Math.pow(Math.abs(u0)/1.2,2);
  const v0=(.86-r*.33)*fr+rr(-.05,.05),len=rr(1.25,1.65),ph=rr(0,6.3),am=rr(.035,.085),lift=(r==0?.34:.27)*(1-.55*(u0/1.25)**2)+rr(0,.05),sw=u0*rr(.0,.12)+.05;
  lock(t=>{const v=v0-t*len,wv=Math.sin(t*8+ph*.35+u0*2)*am*ss(0,.25,t);return scalp(u0+sw*t+wv,Math.max(v,-2.35),(r==0?-.01:.03)+lift*Math.pow(Math.sin(Math.PI*clamp(t*.8+.02,0,1)),.6)+Math.sin(t*9+ph)*.017)},rr(.06,.11),rr(.03,.05),rr(.62,1.05))}
 /* côtés et nuque */
 for(const s of[-1,1])for(let i=0;i<34;i++){const h=i/33,ph=rr(0,6.3),y0=mix(.72,.13,h)+rr(-.03,.03),z0=mix(.52,.2,Math.pow(h,.8)),l0=rr(.05,.13);
  lock(t=>{const a=t*rr(1,1)*1.95,z=z0-Math.sin(a*.75)*1.15*(.6+.4*t),y=y0+.05*Math.sin(t*3)-t*t*mix(.35,.55,h)+Math.sin(t*8+ph)*.035;
   const Q=V(0,y-HC.y,z-HC.z),q=clamp(1-(Q.y/(HR.y+.1))**2-(Q.z/(HR.z+.1))**2,.02,1);return V(s*(Math.sqrt(q)*HR.x+l0*Math.min(1,.25+t*4)+(y<.15?.03:0)),y,z)},rr(.05,.08),rr(.026,.04),rr(.6,.95))}
 for(let i=0;i<30;i++){const u=mix(-1,1,i/29),ph=rr(0,6);lock(t=>scalp(u+Math.sin(t*7+ph)*.03,-1.2-t*1.15,.07+Math.sin(t*3)*.04),rr(.07,.1),.045,rr(.42,.66))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
 const st=canvasTex(256,64,(c,w,h)=>{c.fillStyle='#aaa';c.fillRect(0,0,w,h);for(let i=0;i<256;i++){const k=80+R()*175|0;c.fillStyle=`rgb(${k},${k},${k})`;c.fillRect(i,0,1,h)}});st.wrapS=st.wrapT=T.RepeatWrapping;
 add(head,g,new T.MeshPhysicalMaterial({vertexColors:true,map:st,bumpMap:st,bumpScale:1.6,roughness:.42,sheen:.4,sheenColor:new T.Color('#fff'),envMapIntensity:.75,side:2}));
 /* calotte sous les mèches */
 const cg=new T.SphereGeometry(1,48,32,0,Math.PI*2,0,1.45);const cap=add(head,cg,std('#5d5a56',.8),0,.31,-.13);cap.scale.set(.87,.93,.98);cap.rotation.x=-.62}

/* buste */
const RX=y=>{const k=[[-1.28,.5],[-1.42,.72],[-1.58,1.25],[-1.78,1.72],[-2.02,1.98],[-2.35,2.08],[-2.72,2.1]];for(let i=1;i<k.length;i++)if(y>=k[i][0]){const t=clamp((y-k[i][0])/(k[i-1][0]-k[i][0]),0,1);return mix(k[i][1],k[i-1][1],t)}return 2.1};
const RZ=y=>mix(.46,.92,ss(-1.25,-2.4,y)),SN=2.35,CZ=-.12;
const fz=(x,y)=>CZ+RZ(y)*Math.pow(Math.max(0,1-Math.pow(Math.abs(x)/RX(y),SN)),1/SN);
const cloth=canvasTex(256,256,(c,w)=>{c.fillStyle='#fff';c.fillRect(0,0,w,w);for(let i=0;i<w;i+=2){c.fillStyle=`rgba(0,0,0,${rr(.05,.3)})`;c.fillRect(i,0,1,w);c.fillStyle=`rgba(0,0,0,${rr(.05,.25)})`;c.fillRect(0,i,w,1)}});cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.repeat.set(4,4);
const suit=std('#262c3c',.85,{map:cloth,side:2,envMapIntensity:.7}),lapel=std('#2c3345',.75,{map:cloth,side:2,envMapIntensity:.8}),white=std('#f4f1ea',.75,{side:2,envMapIntensity:.55});
{const p=[],uv=[],ix=[],A=96,H=40;for(let j=0;j<=H;j++){const y=mix(-2.72,-1.28,j/H);for(let i=0;i<=A;i++){const a=i/A*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=2/SN;p.push(Math.sign(s)*Math.abs(s)**e*RX(y),y,CZ+Math.sign(c)*Math.abs(c)**e*RZ(y));uv.push(i/A*4,j/H*2);if(i<A&&j<H){const q=j*(A+1)+i;ix.push(q,q+1,q+A+2,q,q+A+2,q+A+1)}}}
 const base=p.length/3;p.push(0,-2.72,CZ);uv.push(0,0);for(let i=0;i<A;i++)ix.push(base,i+1,i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(man,g,suit)}
/* pièce de tissu entre deux bords, posée sur le torse */
function patch(l,r,o,m,NX=14,NY=36){const p=[],uv=[],ix=[];for(let j=0;j<=NY;j++){const t=j/NY,a=l(t),b=r(t);for(let i=0;i<=NX;i++){const k=i/NX,x=mix(a[0],b[0],k),y=mix(a[1],b[1],k);p.push(x,y,fz(x,y)+o(k,t));uv.push(x*2.2,y*2.2);if(i<NX&&j<NY){const q=j*(NX+1)+i;ix.push(q,q+1,q+NX+2,q,q+NX+2,q+NX+1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return add(man,g,m)}
const vx=y=>mix(.13,.62,ss(-2.8,-1.45,y));
patch(t=>[-vx(mix(-2.72,-1.3,t))-.05,mix(-2.72,-1.3,t)],t=>[vx(mix(-2.72,-1.3,t))+.05,mix(-2.72,-1.3,t)],()=>.022,white,24);
for(const s of[-1,1]){const inn=t=>{const y=mix(-2.72,-1.5,t);return[s*vx(y),y]},wd=t=>.12+.36*ss(0,.68,t)*(1-ss(.74,1,t)*.55)*(t>.69&&t<.72?.86:1);
 patch(inn,t=>{const a=inn(t);return[a[0]+s*wd(t),a[1]-.02+.1*ss(.4,.7,t)*(1-ss(.72,.95,t))-.06*ss(.8,1,t)]},(k,t)=>.045+.035*Math.sin(k*3),lapel,12,60)}
const tieM=std('#fff',.5,{side:2,map:canvasTex(256,256,(c,w)=>{c.fillStyle='#3a1420';c.fillRect(0,0,w,w);c.fillStyle='#ecd9b4';for(let i=0;i<4;i++)for(let j=0;j<8;j++){c.save();c.translate((i+.25+(j%2)*.5)*64,(j+.5)*32);c.rotate(.785);c.fillRect(-4.5,-4.5,9,9);c.restore()}})});tieM.map.wrapS=tieM.map.wrapT=T.RepeatWrapping;
const tw=t=>mix(.21,.085,ss(0,1,t));
patch(t=>[-tw(t),mix(-2.72,-1.6,t)],t=>[tw(t),mix(-2.72,-1.6,t)],k=>.07+.055*Math.sin(k*Math.PI),tieM,16);
patch(t=>[-mix(.085,.15,t),mix(-1.62,-1.36,t)],t=>[mix(.085,.15,t),mix(-1.62,-1.36,t)],(k,t)=>.12+.085*Math.sin(k*Math.PI)+.03*Math.sin(t*3),tieM);
/* cou et col */
const nk=add(man,new T.CylinderGeometry(.47,.46,.75,40),plain,0,-1.05,-.05);nk.scale.z=.95;
{const g=new T.CylinderGeometry(.5,.57,.3,48,1,true);const c=add(man,g,white,0,-1.31,-.04);c.scale.z=.98;c.rotation.x=.12;
 for(const s of[-1,1]){const p=[],ix=[],n=14;for(let j=0;j<=n;j++){const t=j/n,a=mix(.06,1.7,t);for(let i=0;i<=6;i++){const k=i/6,drop=mix(.34,.2,ss(0,.8,t)),ex=mix(.24,0,ss(0,.45,t)),r=.535+.13*k;
   p.push(s*(Math.sin(a)*r+ex*k),-1.2-.03*Math.cos(a)-drop*k+.05*t,-.04+Math.cos(a)*r*.99+.035+.12*k*(1-t));if(i<6&&j<n){const q=j*7+i;ix.push(q,q+1,q+8,q,q+8,q+7)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();add(man,g,white)}}
/* micro-cravate */
{const g=new T.Group(),y=-2.02;g.position.set(.03,y,fz(0,y)+.15);man.add(g);const bk=std('#15161a',.4,{metalness:.4});
 add(g,new T.CapsuleGeometry(.036,.085,8,16),bk);add(g,new T.SphereGeometry(.05,20,16),std('#0b0b0d',.95),0,.075,.005);
 add(g,new T.BoxGeometry(.17,.028,.03),std('#a9abb0',.25,{metalness:1}),.0,-.03,-.02);
 const cv=new T.CatmullRomCurve3([V(0,-.07,0),V(.05,-.2,-.01),V(.13,-.38,-.03),V(.12,-.68,-.05)]);add(g,new T.TubeGeometry(cv,24,.009,6),bk)}
man.add(head);man.traverse(o=>{if(o.isMesh)o.frustumCulled=false});


scene.add(man);
/* studio beige doré */
const back=canvasTex(512,288,(c,w,h)=>{const g=c.createRadialGradient(w/2,h*.42,10,w/2,h*.45,w*.62);g.addColorStop(0,'#eccf93');g.addColorStop(.55,'#d1a964');g.addColorStop(1,'#8d6229');c.fillStyle=g;c.fillRect(0,0,w,h)});
const bg=new T.Mesh(new T.PlaneGeometry(13,7.3),new T.MeshBasicMaterial({map:back}));bg.position.set(0,-.3,-3);scene.add(bg);
const key=new T.SpotLight('#ffe3ba',230,40,.3,.6,2);key.position.set(-4.5,5.5,10);key.target.position.set(0,-.8,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;key.shadow.normalBias=.025;key.shadow.camera.near=5;key.shadow.camera.far=20;scene.add(key,key.target);
for(const[x,y,z,i]of[[1.9,1.4,2.2,8],[-1.9,1.5,-1.5,9],[1.9,1.5,-1.5,9]]){const l=new T.PointLight('#ffd79a',i,8,1.6);l.position.set(x,y,z);scene.add(l)}
scene.add(new T.HemisphereLight('#ffeccc','#6a5238',.6));
const cam=new T.PerspectiveCamera(23,1.8,.5,30),rt=new T.WebGLRenderTarget(800,444,{type:T.HalfFloatType,samples:4});
let n=0,nb=2,bl=-9,wk=-9,nw=5,gx=0,gy=0,lastT=0;
/* t : temps ; lx, ly : direction du chat vue de l'écran (-1..1) ; px : décalage du spectateur, pour la profondeur */
return{rt,scene,cam,wink(t){wk=t},draw(t,lx,ly,px,force){
 if(!force&&n++%2)return;const dt=clamp(t-lastT,0,.1);lastT=t;const k=force?1:1-Math.exp(-dt*3.2);gx+=(clamp(lx,-1,1)-gx)*k;gy+=(clamp(ly,-1,1)-gy)*k;
 if(t>nb){bl=t;nb=t+2.4+Math.random()*3}if(t>nw){wk=t;nw=t+11+Math.random()*12}
 const b=ss(.1,0,Math.abs(t-bl-.09)),w=ss(.32,.18,Math.abs(t-wk-.36));
 man.scale.setScalar(1+Math.sin(t*1.5)*.002);
 head.rotation.set(-gy*.2+Math.sin(t*.7)*.014,gx*.5+Math.sin(t*.45)*.03,Math.sin(t*.53)*.016-ss(.5,.1,Math.abs(t-wk-.35))*.06);
 for(const e of eyes){const c=Math.max(b,e.s>0?w:0);e.up.rotation.x=mix(-.42,.26,c);e.ball.rotation.set(-gy*.2,gx*.34,0)}
 cam.position.set(clamp(px,-1,1)*1.5,-.15,10.6);cam.lookAt(0,-.32,0);
 const a=ren.getRenderTarget(),tm=ren.toneMapping;ren.toneMapping=T.NoToneMapping;ren.shadowMap.needsUpdate=true;ren.setRenderTarget(rt);ren.render(scene,cam);ren.setRenderTarget(a);ren.toneMapping=tm}}
};
