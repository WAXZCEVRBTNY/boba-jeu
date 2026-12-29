/* ============================================================================
   LA VOIX DE BOBA
   Reconstruite d'après ses vrais miaulements (vidéo IMG_6397) : pour chacun, la hauteur et la force des six premiers
   harmoniques toutes les 20 ms. On la rejoue avec ses propres variations, sans le bruit de la pièce.
   Sa voix est aiguë et claire, et elle monte : 700 vers 1 200 Hz ; l'énergie est entre 2 et 3 kHz, gueule ouverte.
   VOIX() rend { crie(c,out,t,mot,p,d), bouche(mot,u), genre(mot) }
   ============================================================================ */
window.VOIX=function(){
const PI={"a":[[960,59,5,9,1,0,0],[984,69,7,14,2,0,0],[1008,92,8,18,2,0,0],[1020,96,10,23,2,0,0],[1020,78,10,24,2,0,0],[1016,50,9,23,2,0,0],[1024,36,8,21,2,0,0],[1028,45,9,19,2,0,0],[1032,45,9,17,2,0,0],[1036,52,10,14,2,0,0],[1044,59,11,15,2,0,1],[1024,61,13,17,3,1,1],[992,63,14,19,5,2,1],[964,52,14,18,5,2,1],[952,42,12,17,5,2,1],[960,40,9,13,4,2,1],[960,37,8,12,3,1,1],[980,34,6,9,3,1,1]],"b":[[740,18,9,2,1,0,0],[748,26,16,5,3,1,0],[760,29,20,8,4,1,0],[792,28,21,14,4,1,0],[832,21,19,18,4,1,1],[896,13,18,20,2,0,0],[956,15,24,32,3,1,1],[1000,22,36,42,4,1,1],[1020,27,66,59,6,1,2],[1036,29,74,65,6,1,2],[1036,30,84,72,5,1,2],[1028,31,70,66,3,1,2],[1016,27,56,64,3,1,2],[1008,25,54,60,2,1,2],[1020,24,45,56,2,1,2],[1028,24,42,51,2,1,2],[1040,24,39,38,2,1,2],[1048,23,43,30,2,1,3],[1088,28,67,20,2,2,4],[1124,46,81,15,2,2,4],[1168,62,93,6,4,3,4],[1200,68,97,4,3,3,3],[1220,59,76,3,4,3,2],[1212,34,65,2,3,3,2],[1232,18,42,2,2,2,1],[1247,8,33,2,2,2,1]],"c":[[687,49,16,12,1,1,1],[700,55,20,16,2,1,1],[748,49,25,21,2,1,1],[800,44,34,28,2,1,0],[852,23,45,34,2,1,0],[884,24,51,43,3,2,0],[912,25,55,50,4,2,1],[936,34,50,61,4,3,1],[960,51,56,85,3,6,1],[980,69,58,92,3,7,0],[988,71,60,91,3,10,0],[1000,66,53,70,3,9,0],[1012,63,42,47,3,9,1],[1016,70,43,37,3,7,1],[1032,92,41,32,3,7,1],[1024,99,40,27,3,6,1],[1032,94,48,21,2,5,1],[1036,73,40,12,2,4,0],[1064,54,42,7,2,3,1],[1090,34,36,4,2,2,1],[1090,27,32,3,2,1,1],[1090,22,31,3,1,0,1],[1090,19,27,3,1,0,1]],"d":[[900,35,37,4,3,1,1],[900,50,38,6,3,1,1],[892,63,45,8,3,1,1],[888,78,53,10,3,1,1],[892,99,46,10,3,1,1],[892,98,39,8,3,1,1],[888,85,22,5,2,2,1],[900,75,14,4,2,2,1],[916,58,9,3,2,1,0],[920,50,7,2,2,1,0],[920,40,4,2,2,1,0],[920,31,3,2,2,1,0],[920,26,3,2,2,1,0]]};
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(x,a,b)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const genre=w=>/ek/i.test(w)?'ek':/^m?r+p|^mrr?p|prr/i.test(w)?'trille':/aaa|rrr?a/i.test(w)?'long':/\?/.test(w)?'c':Math.random()<.55?'b':'c';
const lit=(q,u)=>{const x=cl(u)*(q.length-1),i=Math.min(q.length-2,x|0),f=x-i;return q[i].map((v,k)=>v+(q[i+1][k]-v)*f)};
// f0 et six harmoniques à l'instant u (0 à 1), selon le genre du cri
function piste(g,u){
 if(g=='trille'){const h=lit(PI.d,.2+.6*u);h[0]=470+330*ss(u,.1,1);h[1]=90;h[2]=26+20*u;h[3]=8+10*u;return h}
 if(g=='long'){ // mrr, puis le cri qui monte, tient et retombe
  if(u<.18){const h=lit(PI.d,.4);h[0]=520+230*ss(u,0,.18);h[1]=70;h[2]=30;return h}
  if(u<.52)return lit(PI.b,(u-.18)/.34*.72);const h=lit(PI.a,(u-.52)/.48);h[0]=h[0]*(1.02-.2*ss(u,.72,1));const k=1-ss(u,.52,.6),b=lit(PI.b,.72);return h.map((v,i)=>v+(b[i]-v)*k)}
 return lit(PI[g]||PI.b,u)}
const env=(g,u)=>g=='trille'?ss(u,0,.2)*(1-ss(u,.75,1))*.6:ss(u,0,g=='long'?.14:.1)*(1-ss(u,.84,1));
function tampon(c,g,p,d){const sr=c.sampleRate,n=Math.ceil((d+.02)*sr),b=c.createBuffer(1,n,sr),x=b.getChannelData(0),pas=64,ph=new Float64Array(9),kf=Math.pow(p,.45)*rnd(.965,1.035),cour=rnd(-.03,.05);let ji=0,sh=0,A=new Float64Array(9),B=new Float64Array(9),f0=0,f1=0,bz=0,b1=0,b2=0,nz=0,nz1=0;
 const lis=i=>{const u=i/sr/d,h=piste(g,u),e=env(g,u);ji+=(rnd(-1,1)*.011-ji)*.12;sh+=(rnd(-1,1)*.16-sh)*.2;const r=g=='trille'||g=='long'&&u<.2?Math.sin(i/sr*2*Math.PI*27):0,f=h[0]*kf*(1+ji+cour*(u-.5)+.035*r),a=e*(1+sh)*(1-.38*(.5+.5*r)*(r?1:0));
  const H=[0,h[1],h[2],h[3],Math.max(h[4],h[3]*.2),Math.max(h[5],h[3]*.1),Math.max(h[6],h[2]*.05),h[2]*.028,h[3]*.018];return[f,H.map((v,k)=>k*f<sr*.45?v/100*a*(k==1?.85:1):0),e*(.016+.05*(1-ss(u,0,.12))+.05*ss(u,.8,1))]};
 let L0=lis(0),L1;for(let i=0;i<n;i+=pas){L1=lis(Math.min(n,i+pas));const m=Math.min(pas,n-i);for(let j=0;j<m;j++){const q=j/pas,f=L0[0]+(L1[0]-L0[0])*q;let s=0;for(let k=1;k<9;k++){ph[k]+=6.283185307*k*f/sr;const a=L0[1][k]+(L1[1][k]-L0[1][k])*q;if(a>1e-5)s+=a*Math.sin(ph[k]+k*1.7)}
   // un peu de souffle, coloré par la gueule ouverte (vers 2,4 kHz)
   const w=Math.random()*2-1,th=6.2832*2400/sr,rr=.93;const y=w+2*rr*Math.cos(th)*b1-rr*rr*b2;b2=b1;b1=y;nz=L0[2]+(L1[2]-L0[2])*q;x[i+j]=s*.62+y*.16*nz}L0=L1}
 for(let i=0;i<n;i++)x[i]=Math.tanh(x[i]*1.25)*.8;return b}
function crie(c,out,t,mot='Miaou',p=1,d=.62){const g=genre(mot),n=g=='ek'?(mot.match(/ek/gi)||[1]).length+1:1;
 for(let k=0;k<n;k++){const D=g=='ek'?rnd(.045,.07):g=='trille'?cl(d,.2,.42):g=='long'?cl(d*1.25,.7,1.35):cl(d*.95,.38,.8),s=c.createBufferSource(),v=c.createGain(),f=c.createBiquadFilter();s.buffer=tampon(c,g=='ek'?'d':g,g=='ek'?1.1*p**.3:p,D);f.type='highpass';f.frequency.value=260;v.gain.value=g=='trille'?.2:g=='ek'?.16:.3;s.connect(f).connect(v).connect(out);s.start(t+k*rnd(.1,.14))}return g}
// ouverture de la gueule pendant le cri : fermée au « m », grande ouverte au « a », elle se referme au « ou »
const bouche=(g,u)=>g=='trille'?.06*Math.sin(cl(u)*Math.PI):g=='ek'?.1+.12*Math.abs(Math.sin(u*28)):g=='long'?.6*ss(u,.16,.45)*(1-ss(u,.7,1)):.55*ss(u,.02,.42)*(1-ss(u,.72,1));
return{crie,bouche,genre,tampon,piste}};
