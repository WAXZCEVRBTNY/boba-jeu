// Boba : os, muscles, peau, pelage et visage
window.BOBA=({THREE,V,lerp,clamp,smoothstep,D,sph_,photo,VIF})=>{
let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;
/* ---------- 1. Squelette : positions au repos (avant = +z, 1 unité = 25 cm) ---------- */
const J={hips:[0,.8,-.55],spine:[0,.83,-.12],chest:[0,.8,.28],neck:[0,.92,.52],head:[0,1.16,.76]};
for(const[s,k]of[[1,'L'],[-1,'R']]){
 J['fu'+k]=[s*.12,.74,.425];J['fl'+k]=[s*.13,.44,.295];J['fp'+k]=[s*.122,.155,.385];
 J['hu'+k]=[s*.105,.81,-.59];J['hl'+k]=[s*.158,.51,-.37];J['hm'+k]=[s*.14,.265,-.69];J['hp'+k]=[s*.14,.05,-.6];
}
const TN=8,TL=.152;for(let i=0;i<TN;i++)J['t'+i]=[0,.88,-.78-i*TL];
J.earL=[.14,1.355,.845];J.earR=[-.14,1.355,.845];
const names=Object.keys(J),idx=Object.fromEntries(names.map((n,i)=>[n,i])),R=Object.fromEntries(names.map(n=>[n,V(...J[n])]));
const FP=s=>V(s*.122,.05,.43);
// yeux, truffe et charnière de la mâchoire (repères du visage)
const EX=.0735,EY=1.236,NY=1.13,MA=[1.112,.87];
const machoire=(x,y,z)=>{const a=Math.abs(x),l=NY-.035-.021*smoothstep(a,0,.03),b=.0035+.05*smoothstep(a,.042,.085);return(1-smoothstep(y,l-b,l+b))*smoothstep(z,.86,.96)};
// la peau est taillée cou rentré, comme il l'est presque toujours : la tête y est rapprochée de DH en hauteur et en avant
const DH=-.11,RB=Object.fromEntries(names.map(n=>[n,/head|ear/.test(n)?R[n].clone().add(V(0,DH,DH)):R[n]])),dec=(A,p)=>A=='head'?[p[0],p[1]+DH,p[2]+DH]:p;

/* ---------- 2. Volume du chat : des muscles fondus sous une peau ----------
   Chaque muscle est un fuseau tendu entre deux points d'os. Au repos ils servent à tailler le corps ; en mouvement,
   la carte graphique replace la peau sur ces mêmes muscles à chaque image : la cuisse gonfle quand elle se replie, le dos s'arrondit.
   groupes : 0 tronc et cou, 1-4 haut des membres (avG avD arG arD), 5-8 bas des membres, 9 racine de la queue, 10 queue, 11 crâne, 12 détails fixes */
const prims=[];
const MU={};let mu_='';const mus=(g,A,a,B,b,ra,rb,k=.06,e=1)=>{(MU[mu_]??=[]).push(prims.length);prims.push({t:1,g,A,a:dec(A,a),B:B||A,b:dec(B||A,b),ra,rb,k,e})}; // MU : les muscles par nom
const ell=(A,a,r,k=.05,g=12)=>prims.push({t:0,g,A,a:dec(A,a),r,k});
const SEC=[[-.77,.875,.105,.097],[-.62,.81,.185,.17],[-.45,.773,.224,.208],[-.28,.748,.243,.23],[-.12,.735,.252,.238],[.03,.732,.253,.23],[.17,.74,.25,.213],[.31,.76,.24,.193],[.46,.8,.195,.158]],NS=SEC.length-1;
mu_='tronc';for(let i=0;i<NS;i++){const a=SEC[i],b=SEC[i+1];mus(0,'*',[0,a[1],a[0]],'*',[0,b[1],b[0]],a[2],b[2],.035,(a[3]+b[3])/(a[2]+b[2]))}
mu_='ventre';mus(0,'*',[0,.6,-.4],'*',[0,.575,-.04],.115,.135,.13,1.35);                       // ventre, un peu lourd
mu_='cou';mus(0,'chest',[0,.885,.36],'head',[0,1.1,.69],.17,.158,.1);                         // cou
mus(0,'chest',[0,.965,.24],'head',[0,1.23,.68],.085,.125,.1);                        // nuque
mus(0,'chest',[0,.74,.47],'head',[0,1.06,.8],.125,.105,.11);                         // gorge et poitrail
mu_='crane';mus(11,'head',[0,1.215,.77],'head',[0,1.205,.85],.176,.172,.06,1.08);                // crâne
for(const[s,k]of[[1,'L'],[-1,'R']]){
 const f=s>0?1:2,h=s>0?3:4,x=v=>s*v;
 mu_='omoplate';mus(f,'chest',[x(.07),.95,.27],'fu'+k,[x(.125),.77,.39],.062,.1,.08);            // omoplate
 mu_='garrot';mus(0,'chest',[x(.055),.78,.12],'chest',[x(.075),.775,.4],.07,.065,.14);   // bord haut de l'omoplate : enfoui au repos, il soulève la peau du dos quand la patte porte
 mu_='epaule';mus(f,'fu'+k,[x(.122),.74,.4],'fl'+k,[x(.133),.45,.3],.106,.062,.03);             // bras
 mus(f,'fu'+k,[x(.115),.74,.27],'fl'+k,[x(.13),.48,.262],.09,.045,.07);              // triceps
 mu_='bras';mus(f+4,'fl'+k,[x(.13),.44,.295],'fp'+k,[x(.122),.155,.385],.066,.051,.014);          // avant-bras
 mus(f+4,'fp'+k,[x(.122),.155,.385],'fp'+k,[x(.122),.058,.425],.051,.058,.016);      // main
 mu_='cuisse';mus(h,'hu'+k,[x(.105),.79,-.57],'hl'+k,[x(.152),.53,-.375],.158,.09,.1);            // devant de cuisse
 mus(h,'hu'+k,[x(.1),.76,-.665],'hl'+k,[x(.15),.46,-.47],.13,.076,.1);               // arrière de cuisse
 mu_='genou';mus(h,'hl'+k,[x(.157),.515,-.38],'hl'+k,[x(.155),.48,-.41],.078,.074,.08); // rotule, sous la peau du flanc
 mu_='pli';mus(h,'*',[x(.13),.62,-.07],'hl'+k,[x(.148),.55,-.34],.075,.07,.1);                 // pli du flanc
 mu_='jambe';mus(h+4,'hl'+k,[x(.158),.51,-.37],'hm'+k,[x(.14),.265,-.69],.092,.05,.02);           // jambe
 mus(h+4,'hm'+k,[x(.14),.265,-.69],'hp'+k,[x(.14),.066,-.6],.052,.055,.05);           // pied
 mus(h+4,'hp'+k,[x(.14),.062,-.615],'hp'+k,[x(.14),.055,-.545],.057,.052,.02);
}
mu_='queue';mus(9,'hips',[0,.915,-.6],'t0',[0,.885,-.84],.08,.054,.09);
const TR=[.055,.053,.051,.0495,.048,.0465,.045,.043,.037];
for(let i=0;i<TN;i++)mus(i?10:9,'t'+i,[0,.88,-.78-i*TL],'t'+Math.min(i+1,TN-1),[0,.88,-.78-(i+1)*TL],TR[i],TR[i+1],.005);
const NPO=prims.length;                                                             // au-delà : détails rigides, taillés une fois pour toutes
// tête : crâne rond et large, joues pleines, museau court et carré, menton
ell('head',[0,1.245,.8],[.19,.158,.185],.05);
for(const s of[1,-1]){const x=v=>s*v;
 ell('head',[x(.112),1.168,.83],[.1,.1,.13],.06);                                  // joue
 ell('head',[x(.088),1.292,.935],[.062,.026,.05],.04);                               // arcade
 ell('head',[x(.098),1.172,.955],[.06,.04,.06],.05);                                 // pommette
 ell('head',[x(.04),1.099,1.052],[.056,.043,.054],.02);                             // coussinet des moustaches
 mus(12,'head',[x(.11),1.29,.775],'head',[x(.14),1.335,.785],.066,.042,.05);             // attache de l'oreille
}
mus(12,'head',[0,1.29,.9],'head',[0,1.155,1.068],.07,.032,.05);                       // chanfrein
ell('head',[0,1.052,1.02],[.05,.036,.056],.03);                                      // menton
ell('head',[0,1.108,.94],[.098,.066,.11],.05);
for(const[s,k]of[[1,'L'],[-1,'R']])for(const[b,x0,z0]of[['fp',.122,.43],['hp',.14,-.545]])for(let i=0;i<4;i++){const o=(i-1.5)/1.5;ell(b+k,[s*x0+o*.045,.038,z0+.058-Math.abs(o)*.022],[.0245,.036,.046],.014)}
// qui sent quoi : une patte avant ne se soude pas à sa voisine ni à la cuisse ; tau et sig éloignent peu à peu le tronc puis le haut du membre
const VOIT=[0,1,2,3,4].map((g,i)=>i?1|1<<g|1<<g+4|1<<11:1|1<<1|1<<2|1<<3|1<<4|1<<9|1<<11);VOIT[5]=1|1<<9|1<<10;VOIT[6]=1|1<<11;
const LOIN=g=>g==0||g==11?1:g<5?2:0;
const GD=[0,1,0];
for(const p of prims){const b=p.b||p.a,r=p.t?Math.max(p.ra,p.rb)*Math.max(1,p.e):Math.max(...p.r),c=[0,1,2].map(q=>(p.a[q]+b[q])/2);p.q=[...c,Math.hypot(...[0,1,2].map(q=>p.a[q]-c[q]))+r+p.k*1.05]}
function dist(p,x,y,z,g){ // distance à un muscle, avec sa pente dans g
 let gx,gy,gz,d;
 if(p.t){const i=1/p.e,a=p.a,b=p.b,ax=(x-a[0])*i,ay=y-a[1],az=z-a[2],bx=(b[0]-a[0])*i,by=b[1]-a[1],bz=b[2]-a[2],bb=bx*bx+by*by+bz*bz,h0=(ax*bx+ay*by+az*bz)/bb,h=h0<0?0:h0>1?1:h0,ux=ax-bx*h,uy=ay-by*h,uz=az-bz*h,l=Math.hypot(ux,uy,uz)||1e-6,q=h==h0?(p.rb-p.ra)/bb:0;
  gx=(ux/l-q*bx)*i;gy=uy/l-q*by;gz=uz/l-q*bz;const m=Math.max(Math.hypot(gx,gy,gz),.3);d=(l-p.ra-(p.rb-p.ra)*h)/m;gx/=m;gy/=m;gz/=m}
 else{const r=p.r,a=p.a,px=x-a[0],py=y-a[1],pz=z-a[2],k0=Math.hypot(px/r[0],py/r[1],pz/r[2]),k1=Math.hypot(px/r[0]**2,py/r[1]**2,pz/r[2]**2)||1e-6;d=k0*(k0-1)/k1;const m=1/k1;gx=px/r[0]**2*m;gy=py/r[1]**2*m;gz=pz/r[2]**2*m}
 g[0]=gx;g[1]=gy;g[2]=gz;return d}
const gT=[0,0,0];
function champ(x,y,z,vis=-1,n=prims.length,tau=1,sig=1){let d=9;GD[0]=0;GD[1]=1;GD[2]=0;for(let i=0;i<n;i++){const p=prims[i];if(!(vis>>p.g&1))continue;const q=p.q,D_=(d>0?d:0)+q[3];if((x-q[0])**2+(y-q[1])**2+(z-q[2])**2>D_*D_)continue;const l_=LOIN(p.g),e=dist(p,x,y,z,gT)+(l_==1?(1-tau)*.2:l_==2?(1-sig)*.2:0),k=p.k,h=Math.max(k-Math.abs(d-e),0)/k,w=h*.5;if(e<d){for(let q=0;q<3;q++)GD[q]=gT[q]+(GD[q]-gT[q])*w;d=e-h*h*k*.25}else if(h>0){for(let q=0;q<3;q++)GD[q]+=(gT[q]-GD[q])*w;d-=h*h*k*.25}}return d}
const sdf=(x,y,z)=>champ(x,y,z);
// profondeur de la surface du visage à (x,y)
function face(x,y){let z=1.4;for(let i=0;i<60;i++){const d=sdf(x,y+DH,z+DH);if(d<.0008)break;z-=d*.8}return z}
const poidsZ=z=>{const h=1-smoothstep(z,-.34,.06),c=smoothstep(z,.06,.46);return[h,1-h-c,c]}; // le tronc plie en douceur
/* ---------- 3. Pelage : relevé sur les photos et la vidéo ----------
   Pour chaque point de peau : longueur et sens du poil, puis quatre champs doux que le shader tranche poil par poil :
   blanc (>.5 dedans), rayure (>.5 dedans), beige, valeur. */
const hn_=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
function bru(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let a=x-i,b=y-j,c=z-k;a*=a*(3-2*a);b*=b*(3-2*b);c*=c*(3-2*c);
 const L=(q,w,e)=>q+(w-q)*e,f=(k_)=>L(L(hn_(i,j,k_),hn_(i+1,j,k_),a),L(hn_(i,j+1,k_),hn_(i+1,j+1,k_),a),b);return L(f(k),f(k+1),c)}
const pli=(x,...t)=>{for(let i=0;i<t.length-1;i++){const[a,u]=t[i],[b,v]=t[i+1];if(x<=b)return x<=a?u:lerp(u,v,smoothstep(x,a,b))}return t[t.length-1][1]};
function pelage(x,y,z,n,g){
 const s=x<0?-1:1,ax=Math.abs(x),ss=smoothstep,c=V(),n1=bru(x*9+3,y*9,z*7),n2=bru(x*23,y*23+7,z*23),n3=bru(x*5+9,y*5,z*4),tete=ss(cote(y,z),-.03,.05),yh=y-DH,zh=z-DH;
 let L=.043,wd=-.2,st=0,be=.22,va=1;
 if(g==5||z<-.86&&g==0){ // queue : anneaux sombres sur beige, dessous crème, presque noire au bout, un seul point blanc
  const u=clamp((-.8-z)/(TN*TL-.02),0,1),dess=ss(-n[1],-.15,.75)*(1-ss(u,.5,.85));c.set(0,-.12*(1-u),-1);
  L=lerp(.062,.052,ss(u,.1,.5))+.03*dess*(1-ss(u,.1,.6));
  const an=.5+.5*Math.sin((u+.03*n1)*TN*TL/.098*Math.PI*2+1.2);
  st=lerp(ss(an,.25,.8),1,ss(u+.08*(n1-.5),.6,.8))*(1-.95*dess);st=Math.max(st,.75*ss(n[1],.55,.95)*(1-ss(u,.5,.7)));
  be=lerp(.35,.2,ss(u,.3,.7));be=lerp(be,1,dess);va=lerp(1.02,.72,ss(u,.55,.85));va=lerp(va,1.55,dess);
  wd=(-(.78+TN*TL)-.027-z)*1.4;
 }else if(g==1||g==2){ // pattes avant : la droite blanche jusqu'au coude sous une bande noire, la gauche à main blanche
  c.set(0,-1,-.22);L=lerp(.013,.036,ss(y,.2,.62));const yb=s>0?.17:.455;wd=(yb-y)+.02*(n2-.5)+(s<0?.05*(z-.36):0);
  const v=y+.05*(z-.35)+.03*(n1-.5),B=s>0?[[.255,.018,.55],[.345,.017,.6],[.43,.02,.85],[.52,.024,1],[.605,.022,.95],[.685,.02,.8]]:[[.485,.03,1.15],[.575,.02,.9],[.645,.02,.85],[.715,.018,.7]];
  for(const[yy,w,a]of B)st=Math.max(st,a*(1-ss(Math.abs(v-yy),w*.45,w*1.35))*(1-.45*ss(-n[0]*s,.2,.8)));
  be=.3+.35*ss(-n[0]*s,-.1,.7)+.25*ss(n[2],.4,.9)*(y<.45?1:.4);va=1+.12*ss(-n[0]*s,0,.7);if(s>0&&y<.42)st=Math.max(st,.16+.16*ss(n[2],-.2,.6));
 }else if((g==3||g==4)&&(y<.52||ax>.2&&z<-.3||z<-.62)){ // cuisses et pattes arrière
  c.set(0,-1,-.55+.4*ss(.5-y,0,.2));L=lerp(.017,.05,ss(y,.3,.52));const yb=s>0?.385:.315;
  const ded=ss(-n[0]*s,.15,.65);wd=lerp(yb-y+.03*(n2-.5),.7-y,ded*ss(.68-y,0,.12));
  const ph=(z*.62+y*.95+.05*n1+.12*n3)/.088;st=ss(.5+.5*Math.sin(ph*Math.PI*2)+.55*(n1-.5),.45,.95)*.95*ss(y,.36,.46);
  be=.25+.5*ded+.25*ss(-n[2],.5,.95);va=1-.1*ss(y,.7,.95);
  const cul=ss(-n[2],.35,.8)*(1-ss(ax+.05*(n1-.5),.05,.13))*ss(y,.5,.6);be=lerp(be,1,cul);va=lerp(va,1.6,cul);st*=1-.95*cul;L=lerp(L,.07,cul);wd=Math.max(wd,cul*.13-.09+.03*(n2-.5));
 }else{ // tronc et cou
  const ventre=ss(-n[1],.25,.85),dos=ss(n[1],.35,.95),dv=n[2]*.5;
  c.set(0,-.42*(1-dos)-.25*ss(z,.3,.5),-1);if(z>.4&&n[2]>.15)c.set(0,-1,-.15);
  if(tete>.3)c.set(s*.25*ss(zh,.75,.95),lerp(-.1,.32,ss(yh,1.12,1.3)),-1);
  L=lerp(.043,.05,ventre);if(z>.4&&y<.97&&n[2]>.05)L=lerp(L,.058,ss(n[2],.05,.45));if(z<-.5)L=lerp(L,.052,ss(-z,.5,.7));
  // rayures du flanc : fines, cassées, perpendiculaires au dos ; sur la hanche elles partent en biais vers l'arrière
  const ha=ss(-z,.3,.6),fl=1-ventre,zz=z+.022*(n1-.5)*2+.09*(n3-.5)-.1*(y-.75)**2,ph=lerp(zz/.0765,(z*.72+y*.68+.09*n3)/.068+3.1,ha);
  const cas=bru(Math.floor(ph+.25)*7.3+(s>0?50:0),y*7.5+2,3)*.75+.55*n2;
  st=ss(.5+.5*Math.sin(ph*Math.PI*2),.42,.95)*ss(cas,.28,.62)*fl*ss(ax,.035,.1);
  const cou=ss(z,.3,.46);st=lerp(st,.5*ss(.5+.5*Math.sin((z*.8+y*.35+.05*n1)/.052*Math.PI*2),.35,.9)*ss(n2,.2,.6),cou);
  const ep=ss(z,.12,.3)*(1-cou)*ss(.86-y,0,.12);st=Math.max(st*(1-ep),ep*ss(.5+.5*Math.sin((y*.95-z*.35+.06*n1)/.082*Math.PI*2),.45,.9)*.8);
  // ligne du dos, sombre, et nuque
  st=Math.max(st,(1-ss(ax+.03*(n1-.5),.018,.062))*ss(y,.8,.92)*.95);
  va=lerp(1.02,.6,ss(y+.05*(n3-.5),.84,1.0)*(1-ss(z,.2,.55)*.25));va*=1-.24*ss(cote(y,z),-.3,-.02);be=.16+.2*fl*(1-dos)*ss(n3,.35,.75);
  va=lerp(va,1.28,ss(.66-y,0,.12)*(1-ss(z,.25,.4)));be=lerp(be,.75,ss(.66-y,0,.14)*(1-ss(z,.25,.4)));
  // bavette blanche : large sous les joues, elle se resserre entre les pattes ; ventre crème
  const bw=pli(y,[.5,.055],[.6,.075],[.7,.1],[.78,.135],[.86,.18],[.94,.2],[1.0,.17]),zb=pli(y,[.6,.4],[.75,.42],[.86,.435],[.97,.5]);
  if(z>.3&&y<1.03)wd=Math.min((bw-ax+.03*(n2-.5))*.9,(z-zb)*.8+.02*(n1-.5));
  if(z<.42&&z>-.56)wd=Math.max(wd,Math.min((.088-ax)*.7+.03*(n2-.5),(-n[1]-.55)*.25));
  if(z<-.6){const cul=ss(-n[2],.2,.7)*ss(-n[1],-.4,.1)*(1-ss(ax+.05*(n1-.5),.05,.12));be=lerp(be,1,cul);va=lerp(va,1.6,cul);st*=1-.95*cul;L=lerp(L,.07,cul);wd=Math.max(wd,cul*.13-.09+.03*(n2-.5))}
  if(z>.3&&y<1.01){const bo=1-ss(Math.abs(wd),.0,.07);be=Math.max(be,.75*bo);va=lerp(va,1.25,bo*.7)}
  if(tete>0){L=lerp(L,pli(zh,[.7,.034],[.86,.026],[.95,.016],[1.04,yh<1.1?.0135:.0085]),tete);if(yh<1.16&&zh<.95)L=Math.max(L,.036*tete);st*=1-tete}
  if(tete>0&&(zh<.86||yh>1.33)){const cr=ss(yh,1.18,1.32);st=Math.max(st,tete*cr*(.22+.5*ss(.5+.5*Math.sin((x/.027+1.5*(n1-.5)+1.1*(n3-.5))*Math.PI+1.57),.25,.95)*ss(n2,.2,.55))*(1-ss(ax,.13,.2)));va=lerp(va,lerp(.86,.72,cr),tete);be=lerp(be,.2,tete)}
  const oe=Math.hypot((ax-.0872)/1.25,(yh-1.237-.2*(ax-.0872)),(zh-.99)*.5);if(tete>.5)L*=ss(oe,.031,.05);
 }
 c.addScaledVector(V(...n),-(c.x*n[0]+c.y*n[1]+c.z*n[2])).normalize();
 return{L,c:[c.x,c.y,c.z],r:[clamp(.5+wd*7,0,1),clamp(st,0,1),clamp(be,0,1),clamp(va/2,0,1)]};
}
// oreilles : large base, pointe arrondie, bord fin et clair, creux rosé
const OQ=s=>new THREE.Quaternion().setFromEuler(new THREE.Euler(3*D,s*31*D,-s*19*D,'YXZ')),OH=.212;
function pav(s,a,b,dd=0){ // point du pavillon : a d'un bord à l'autre (−1 vers le front), b de la base à la pointe
 const t=clamp(b,0,1),m=.09*Math.pow(1-Math.pow(t,1.9),.7),l=.084*Math.pow(1-Math.pow(t,2.7),.58),w=a<0?a*m:a*l,cx=.012*t*t,cup=(.072*(1-t)**1.25+.013*(1-t))*(1-a*a);
 return V(s*(w+cx),b*OH,-cup-.012*t*t+dd).applyQuaternion(OQ(s)).add(V(s*.14,1.352,.848))}
function oreilles(P,Nn,I,fur,comb,kind,robe,SI,SW,peau){
 for(const s of[1,-1])for(const inn of[0,1]){
  const base=P.length/3,U=14,Vv=15,ep=(a,b)=>inn?.0085*(1-a**6)*(1-clamp(b,0,1)**8):0;
  for(let j=0;j<=Vv;j++)for(let i=0;i<=U;i++){const a=Math.sin((i/U*2-1)*Math.PI/2),b=1-Math.pow(1-j/Vv,1.35)*1.2,p=pav(s,a,b,ep(a,b)),e=.02,bb=Math.min(b,.95),aa=clamp(a,-.96,.96),du=pav(s,aa+e,bb).sub(pav(s,aa-e,bb)),dv=pav(s,aa*.96,bb+e).sub(pav(s,aa*.96,bb-e)),m=du.cross(dv).normalize().multiplyScalar(s*(inn?1:-1));
   P.push(p.x,p.y+DH,p.z+DH);Nn.push(m.x,m.y,m.z);fur.push(inn?.001:lerp(.02,.0095,clamp(b*1.6,0,1)));const c=V(s*(.25+a*.3),1,-.1).applyQuaternion(OQ(s)).normalize();comb.push(c.x,c.y,c.z);kind.push(inn?2:1);robe.push(.5+.5*a,clamp(b,0,1),.3,.5);
   const eb=smoothstep(b,-.05,.2);SI.push(idx['ear'+(s>0?'L':'R')],idx.head,0,0);SW.push(eb,1-eb,0,0);peau.push(0,0,VOIT[6]*4096+4095,inn?lerp(.35,1,clamp(b*1.3+Math.abs(a)**3*.6,0,1)):1)}
  for(let j=0;j<Vv;j++)for(let i=0;i<U;i++){const a=base+j*(U+1)+i,b=a+1,c=a+U+1,d=c+1;(inn==1)==(s>0)?I.push(a,b,d,a,d,c):I.push(a,d,b,a,c,d)}
 }
}
const cote=(y,z)=>(y-DH-1.17)*.555+(z-DH-.75)*.832; // >0 : tête
function buildMesh(){
 const P=[],I=[];
 const filet=(o,n,h,garde)=>{ // surface extraite d'une grille ; seuls restent les triangles de la zone voulue
  const[nx,ny,nz]=n,id=(i,j,k)=>i+nx*(j+ny*k),f=new Float32Array(nx*ny*nz).fill(1),B=4;
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const c=sdf(o[0]+(i+1.5)*h,o[1]+(j+1.5)*h,o[2]+(k+1.5)*h),far=Math.abs(c)>h*8;
   for(let c3=k;c3<Math.min(nz,k+B);c3++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)f[id(a,b,c3)]=far?c:sdf(o[0]+a*h,o[1]+b*h,o[2]+c3*h)}
  const vi=new Int32Array(f.length).fill(-1),Q=[],T=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
   let m=0,sx=0,sy=0,sz=0,c=0;const g=[];for(let q=0;q<8;q++){g[q]=f[id(i+(q&1),j+(q>>1&1),k+(q>>2))];if(g[q]<0)m|=1<<q}
   if(!m||m==255)continue;
   for(let q=0;q<8;q++)for(const a of[1,2,4])if(!(q&a)&&(g[q]<0)!=(g[q|a]<0)){const t=g[q]/(g[q]-g[q|a]);sx+=(q&1)+(a==1?t:0);sy+=(q>>1&1)+(a==2?t:0);sz+=(q>>2)+(a==4?t:0);c++}
   vi[id(i,j,k)]=Q.length;Q.push([o[0]+(i+sx/c)*h,o[1]+(j+sy/c)*h,o[2]+(k+sz/c)*h])}
  const st=[1,nx,nx*ny];
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const p=id(i,j,k);
   for(let a=0;a<3;a++){const u=st[(a+1)%3],v=st[(a+2)%3],s0=f[p]<0,s1=f[p+st[a]]<0;if(s0==s1)continue;
    const A=vi[p],Bq=vi[p-u],C=vi[p-u-v],E=vi[p-v];if(Math.min(A,Bq,C,E)<0)continue;const c=[0,1,2].map(q=>(Q[A][q]+Q[Bq][q]+Q[C][q]+Q[E][q])/4);if(!garde(...c))continue;s0?T.push(A,Bq,C,A,C,E):T.push(A,C,Bq,A,E,C)}}
  const re=new Int32Array(Q.length).fill(-1);for(const t of T){if(re[t]<0){re[t]=P.length/3;P.push(...Q[t])}I.push(re[t])}};
 filet([-.34,-.02,-2.1],[42,90,186],.0165,(x,y,z)=>cote(y,z)<.012&&y>.082);
 filet([-.25,.95+DH,.55+DH],[51,56,61],.01,(x,y,z)=>cote(y,z)>-.006);
 for(const s of[1,-1])for(const[x0,z0]of[[.122,.43],[.14,-.545]])filet([s*x0-.1,-.012,z0-.17],[18,12,28],.0114,(x,y,z)=>y<.092);
 const N=P.length/3,NB=names.length,Nn=[],W=new Float32Array(N*NB),fur=[],comb=[],kind=[],robe=[],moi=new Uint8Array(N),cav=[];
 const TRO=p=>p.A=='*'||p.A=='chest'||p.g==11||p.A=='head'?-1:p.A=='hips'?-2:idx[p.A],own=prims.map(TRO),GL={fu:1,fl:1,fp:1,hu:3,hl:3,hm:3,hp:3};
 const gB=names.map(n=>{const k=n.slice(0,2);return GL[k]?GL[k]+(n[2]=='R'?1:0):/^t\d/.test(n)?5:0});
 for(let v=0;v<N;v++){let x=P[v*3],y=P[v*3+1],z=P[v*3+2];
  for(let r=0;r<2;r++){const d=sdf(x,y,z);const l=GD[0]**2+GD[1]**2+GD[2]**2||1;x-=GD[0]*d/l;y-=GD[1]*d/l;z-=GD[2]*d/l}sdf(x,y,z);const gl=Math.hypot(...GD),n=[GD[0]/gl,GD[1]/gl,GD[2]/gl];
  P[v*3]=x;P[v*3+1]=y;P[v*3+2]=z;Nn.push(...n);
  const bd=new Float32Array(NB).fill(9);let dT=9,mn=9;prims.forEach((p,i)=>{const d=dist(p,x,y,z,gT),o=own[i];if(o<0)dT=Math.min(dT,o==-2?d+.02:d);else bd[o]=Math.min(bd[o],d);mn=Math.min(mn,d)});
  const u=(y-.9)*.57+(z-.42)*.82,wH=smoothstep(u,.06,.27),wN=(1-wH)*smoothstep(u,-.06,.1),r_=1-wH-wN,[a,b,c]=poidsZ(z),T=Math.exp(-(dT-mn)/.03);let s=T;
  for(let q=0;q<NB;q++)if(bd[q]<8)s+=W[v*NB+q]=Math.exp(-(bd[q]-mn)/.03);
  W[v*NB+idx.hips]=T*r_*a;W[v*NB+idx.spine]=T*r_*b;W[v*NB+idx.chest]=T*r_*c;W[v*NB+idx.neck]=T*wN;W[v*NB+idx.head]=T*wH;
  const G=[T,0,0,0,0,0];for(let q=0;q<NB;q++){const g=gB[q];if(g)G[g]+=W[v*NB+q];W[v*NB+q]/=s}
  if(z<-.8&&G[5]>.3*(T+G[5])){ // queue : influences en courbe continue, sans cassure entre les vertèbres
   const t=clamp((-.78-z)/TL,0,TN-.001),i=t|0,u=t-i,q=[.5*(1-u)**2,.5+u*(1-u),.5*u*u],r=Math.max(0,1-smoothstep(-z,.8,.95));for(let b=0;b<NB;b++)W[v*NB+b]*=r;for(let k=0;k<3;k++)W[v*NB+(i-1+k<0?idx.hips:idx['t'+Math.min(TN-1,i-1+k)])]+=q[k]*(1-r)}
  moi[v]=G.indexOf(Math.max(...G));if(!moi[v]&&wH>.5)moi[v]=6;
  sdf(x+n[0]*.045,y+n[1]*.045,z+n[2]*.045);cav.push(clamp(sdf(x+n[0]*.045,y+n[1]*.045,z+n[2]*.045)/.045,0,1));
  const q=pelage(x,y,z,n,moi[v]);fur.push(q.L);comb.push(...q.c);robe.push(...q.r);kind.push(0);
 }
 // influences lissées, pour des articulations souples
 const nb=Array.from({length:N},()=>[]);for(let i=0;i<I.length;i+=3)for(let q=0;q<3;q++)nb[I[i+q]].push(I[i+(q+1)%3]);
 const fixe=v=>{const y=P[v*3+1],z=P[v*3+2];return Math.abs(cote(y,z))<.03||y<.12||z<-.9};const large=v=>P[v*3+1]>.53&&P[v*3+2]<.6;let Wc=W;for(let r=0;r<13;r++){const Q=new Float32Array(N*NB);for(let v=0;v<N;v++){if(fixe(v)||r>3&&!large(v)){Q.set(Wc.subarray(v*NB,v*NB+NB),v*NB);continue}const a=nb[v],m=1/(a.length+1);for(let b=0;b<NB;b++){let s=Wc[v*NB+b];for(const u of a)s+=Wc[u*NB+b];Q[v*NB+b]=s*m}}Wc=Q}
 const SI=[],SW=[],peau=[];
 for(let v=0;v<N;v++){const t=Array.from(Wc.subarray(v*NB,v*NB+NB),(w,b)=>[w,b]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=t.reduce((a,q)=>a+q[0],0);t.forEach(q=>{SI.push(q[1]);SW.push(q[0]/s)});
  const w=n=>Wc[v*NB+idx[n]],f=(1-smoothstep((P[v*3+1]-.9)*.57+(P[v*3+2]-.42)*.82,.1,.33))*(1-smoothstep(-P[v*3+2],.86,1.0))*(1-smoothstep(w('fpL')+w('fpR')+w('hpL')+w('hpR'),.35,.9));
  // vers le bas du membre, la peau cesse de sentir le tronc, puis la cuisse ou le bras : une patte repliée reste une patte
  const m=moi[v];let tau=1,sig=1;if(m>0&&m<5){const L=m%2?'L':'R',f_=m<3,a=w((f_?'fu':'hu')+L),b=w((f_?'fl':'hl')+L),c=f_?w('fp'+L):w('hm'+L)+w('hp'+L),t=(b*.5+c)/(a+b+c+1e-6);tau=1-smoothstep(t,.12,.45);sig=1-smoothstep(t,.3,.5)}
  peau.push(f>0?champ(P[v*3],P[v*3+1],P[v*3+2],VOIT[m],NPO,tau,sig):P[v*3+1]>.7?machoire(P[v*3],P[v*3+1]-DH,P[v*3+2]-DH):0,f,VOIT[m]*4096+Math.round(tau*63)*64+Math.round(sig*63),cav[v])}
 oreilles(P,Nn,I,fur,comb,kind,robe,SI,SW,peau);
 const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));
 A('position',P,3);A('normal',Nn,3);A('aFur',fur,1);A('aComb',comb,3);A('aKind',kind,1);A('aRobe',robe,4);A('aPeau',peau,4);A('skinWeight',SW,4);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setIndex(I);
 return g;
}
const coat=`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
#ifdef STANDARD
#ifndef BRUIT
#define BRUIT
uniform highp sampler3D bruT;
#endif
float vn(vec3 p){vec3 i=floor(p),f=fract(p);return textureLod(bruT,(i+f*f*(3.-2.*f)+.5)/64.,0.).r;}
#else
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
#endif
float sst(float a,float b,float x){return smoothstep(a,b,x);}`;
const uni={uN:{value:18},uTime:{value:0},uRim:{value:new THREE.Color(.2,.2,.2)},uWet:{value:0},uVt:{value:new THREE.Vector4(0,0,0,0)},uMain:{value:[new THREE.Vector4(0,-99,0,.1),new THREE.Vector4(0,-99,0,.1)]},uSol:{value:-9},uOmb:{value:1},uGu:{value:0},tP:{value:null},tQ:{value:null},tS:{value:null},tTete:{value:photo('tete',1,1,true,false)}};
const T0=[0,1.165,.845],TC=[0,1.165+DH,.845+DH],TU=[132,78]; // centre et étendue (degrés) de la carte du visage
function furMaterial(shell,vive=1){
 const m=new THREE.MeshStandardMaterial({roughness:.8,metalness:0,side:shell?THREE.FrontSide:THREE.DoubleSide});if(shell)m.defines.POIL='';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float aFur,aKind;attribute vec3 aComb;attribute vec4 aRobe,aPeau;uniform float uN,uTime,uWet,uSol;uniform vec4 uMain[2],uVt;varying vec3 vR;varying float vH,vK,vF,vAo,vJ;varying vec3 vC,vT;varying vec4 vB;
${vive?`uniform highp sampler2D tP,tQ,tS;`:''}`);
  if(vive)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`ivec2 iv_=ivec2(gl_VertexID%${PW},gl_VertexID/${PW});vec4 nq_=texelFetch(tQ,iv_,0),cs_=texelFetch(tS,iv_,0);vec3 objectNormal=nq_.xyz;`).replace('#include <begin_vertex>','vec3 transformed=texelFetch(tP,iv_,0).xyz;');
  s.vertexShader=s.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
vR=position;vK=aKind;vF=aFur;vC=aComb;vB=aRobe;vJ=aPeau.y<.002&&aKind<.5?aPeau.x:0.;vH=${shell?'(float(gl_InstanceID)+1.)/uN':'0.'};
vec3 on=normalize(objectNormal);
${vive?'vec3 cb=cs_.xyz;vAo=nq_.w*mix(aPeau.w,1.,cs_.w);':'vec3 cb=(skinMatrix*vec4(aComb,0.)).xyz;vAo=.45+.55*aPeau.w;'}
vT=normalize(normalMatrix*(cb+on*.35));
cb+=.09*vec3(sin(uTime*1.3+position.z*7.),0.,cos(uTime*1.1+position.y*6.))+uVt.xyz*uVt.w*(.3+.7*smoothstep(-.9,.9,sin(uTime*6.7+dot(position,vec3(4.,7.,-9.)))+.4*sin(uTime*11.+position.z*23.)));
vec3 wq_=(modelMatrix*vec4(transformed,1.)).xyz;float pr_=min(smoothstep(uMain[0].w,uMain[0].w+.13,distance(wq_,uMain[0].xyz)),smoothstep(uMain[1].w,uMain[1].w+.13,distance(wq_,uMain[1].xyz)));pr_=min(pr_,smoothstep(uSol-.03,uSol+.09,wq_.y));
transformed+=aFur*mix(.22,1.,pr_)*(on*vH*.62+cb*vH*vH*.95+vec3(0.,-.14,0.)*vH*vH)*(1.-.55*uWet);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uRim;uniform float uWet,uOmb,uGu;varying vec3 vR;varying float vH,vK,vF,vAo,vJ;varying vec3 vC,vT;varying vec4 vB;uniform sampler2D tTete;${coat}
float gR=0.,gS=0.,rug_=1.;
const vec3 SOMBRE=vec3(.069,.0625,.0555),MOYEN=vec3(.285,.26,.226),CLAIR=vec3(.78,.715,.61),BEIGE=vec3(.74,.62,.465),BLANC=vec3(.93,.885,.81);
// un poil de chat tigré est lui-même rayé : racine grise, bande claire, pointe sombre
vec3 robe(vec4 r,float h,float m){
 float bl=sst(.4,.6,r.x+(gR-.5)*.13+(m-.5)*.09),ra=sst(.18,.86,r.y+(gS-.5)*.26+(m-.5)*.5);
 float bande=sst(.2,.55,h)*(1.-.45*sst(.9,1.,h))*(.55+.45*gR);
 vec3 c=mix(MOYEN*(.75+.45*m),CLAIR,.78*bande*sst(.2,.85,m));c=mix(c,BEIGE*(.55+.7*bande),r.z*.8);
 c=mix(c,SOMBRE*(.95+.5*gR)+CLAIR*.09*bande,ra*.86);c*=r.w*2.;
 return mix(c,BLANC*(.94+.06*gR),bl);}
vec2 uvTete(vec3 p){vec3 d=p-vec3(${TC.map(v=>v.toFixed(3))});return vec2(atan(d.x,d.z)/${(TU[0]*2*Math.PI/180).toFixed(5)}+.5,asin(clamp(d.y/length(d),-1.,1.))/${(TU[1]*2*Math.PI/180).toFixed(5)}+.5);}`)
  .replace('#include <color_fragment>',`
if(uGu>.03&&vR.z>${(.985+DH).toFixed(3)}){float a_=abs(vR.x)/.056,b_=abs(vJ-.5)/.45;if(a_*a_*a_+b_*b_*b_*b_<1.)discard;} // l'ouverture de la gueule
vec3 st=vC*dot(vR,vC);float dn=vK>1.5?230.:vF>.03?165.:200.;float px=length(fwidth(vR))*dn;dn*=exp2(-ceil(max(0.,log2(px*1.4))));
vec3 q=(vR-st*.78)*dn,ci=floor(q),cf=fract(q)-.5;gR=h13(ci);gS=h13(ci+19.);
vec3 jit=(vec3(h13(ci+7.),h13(ci+13.),h13(ci+29.))-.5)*.35;
${shell?`if(vF<.004||vK>1.5)discard;float len=.42+.58*gR;float a=(.62*(1.-vH/len)-length(cf-jit))/.3+.5;if(vH>len||a<.1)discard;diffuseColor.a=clamp(a,0.,1.);`:''}
vec3 lk=vR-st*.74;float mc=vn(lk*84.)*.5+vn(lk*37.+5.)*.5;
vec3 cc=robe(vB,vH,mc);float hd_=sst(-.055,.05,(vR.y-${(1.17+DH).toFixed(3)})*.555+(vR.z-${(.75+DH).toFixed(3)})*.832);if(hd_>0.&&vK<.5){vec3 d_=vR-vec3(${TC.map(v=>v.toFixed(3))});hd_*=1.-max(sst(1.75,2.2,abs(atan(d_.x,d_.z))),sst(.9,.965,d_.y/length(d_)));}
if(vK>1.5){float e=vn(vec3(vR.x*150.,vR.y*16.,vR.z*30.)),b=vB.y,a=vB.x*2.-1.;cc=mix(vec3(.4,.245,.18),vec3(.68,.5,.385),clamp(b*.75+a*a*.45,0.,1.))*(.86+.26*e);cc=mix(cc,vec3(.6,.48,.35),sst(.1,-.75,a)*.55);cc=mix(cc,vec3(.75,.63,.48),sst(.86,1.,abs(a))*.8);}
else if(vK>.5){float a=abs(vB.x*2.-1.);cc=mix(MOYEN*.95,SOMBRE*1.6,.35+.4*mc);cc=mix(cc,BEIGE*1.15,sst(.86,1.,max(a,vB.y*1.02))*.75);}
else if(hd_>.004){vec4 f=texture2D(tTete,clamp(uvTete(vR+jit*.012),.004,.996));vec3 fc=f.rgb*(.86+.3*gR);float fl_=dot(fc,vec3(.3,.6,.1)),fg_=1.-sst(.2,.5,fl_);fc=mix(fc,vec3(fl_)*vec3(1.05,1.,.92),.42*fg_)*(1.+1.35*fg_);cc=mix(cc,fc,hd_);}
float ht=${shell?'pow(vH,.8)':'0.'};
diffuseColor.rgb=uOmb*cc*(vK>.5?.95:mix(.52+.44*sst(.2,.6,cc.g),1.08-.04*sst(.2,.6,cc.g),ht))*(1.+(gS-.5)*.2*(1.-.75*sst(.35,.7,cc.g)))*(1.-.5*uWet*(.6+.4*vn(vR*vec3(16.,9.,16.))));${shell?'':`if(vK<.5)diffuseColor.rgb*=mix(vF<.012?1.9:1.35,1.02,sst(.15,.5,cc.g));if(!gl_FrontFacing&&uGu>.02&&vK<.5)diffuseColor.rgb=mix(vec3(.05,.012,.012),vec3(.3,.095,.09),sst(${(.93+DH).toFixed(3)},${(1.07+DH).toFixed(3)},vR.z));`}
rug_=1.;`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
normal=normalize(normal+(vec3(gR,gS,h13(ci+17.))-.5)*(vK>.5?.06:mix(.08,.32,sst(.008,.04,vF))));`)
  .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
// lumière sur un pelage : diffusion enveloppante, et deux reflets étirés le long du poil
void RE_Poil(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial mt,inout ReflectedLight rl){
 float nl=dot(gn,dl.direction),w=clamp((nl+.28)/1.28,0.,1.);w=mix(w*w,w,.45);vec3 T=normalize(vT+(vec3(gR,gS,.5)-.5)*.3),H=normalize(dl.direction+gv);
 float tl=dot(T,dl.direction),sl=sqrt(max(0.,1.-tl*tl));vec3 ir=w*mix(.72,1.12,sl)*dl.color*mix(.5,1.,vAo);
 rl.directDiffuse+=ir*BRDF_Lambert(mt.diffuseColor);
 float a=dot(T,H)+.06+.1*(gR-.5),b=dot(T,H)-.12+.1*(gS-.5),s1=pow(max(0.,1.-a*a),90.),s2=pow(max(0.,1.-b*b),22.);
 rl.directSpecular+=ir*sst(-.05,.3,nl)*vH*vAo*(s1*.045+s2*.12*mt.diffuseColor)*step(vK,.5);}
#undef RE_Direct
#define RE_Direct RE_Poil`)
  .replace('#include <aomap_fragment>',`#include <aomap_fragment>
reflectedLight.indirectDiffuse*=vAo*vAo*.35+vAo*.65;reflectedLight.indirectSpecular*=vAo*vAo*.6;`)
  .replace('#include <opaque_fragment>',`float rm=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=uRim*rm*(.35+cc)*vH*vAo;
#include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'fur'+shell+vive;m.alphaToCoverage=shell;return m;
}
// l'ombre portée suit la même peau
function ombreMat(M,o={}){const m=new M(o);m.onBeforeCompile=s=>{s.uniforms.tP=uni.tP;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform highp sampler2D tP;').replace('#include <begin_vertex>',`vec3 transformed=texelFetch(tP,ivec2(gl_VertexID%${PW},gl_VertexID/${PW}),0).xyz;`)};m.customProgramCacheKey=()=>'peau'+M.name;return m}
/* ---------- 3 bis. La peau : replacée sur les muscles à chaque image par la carte graphique ---------- */
const PW=256,PEAU={w:PW,ok:0,mi:[0,0,0,0,0,0,0,0,0,0,0,0],dg:new Float32Array(8)}; // mi : mimiques (coussinets, joues, arcades, museau) ; dg : doigts des quatre pattes (écart, flexion)
const peauG=`
uniform sampler2D tM;uniform int nP;uniform float sol;
#define OB 96
vec4 M(int i){return texelFetch(tM,ivec2(i&63,i>>6),0);}
float champ(vec3 p,int vis,float tau,float sig,out vec3 g){float d=9.;g=vec3(0.,1.,0.);
 for(int i=0;i<nP;i++){int o=OB+i*4;vec4 c=M(o+3);if(((vis>>int(c.y))&1)==0)continue;
  vec4 a=M(o),b=M(o+1),L=M(o+2);vec3 pa=p-a.xyz,ba=b.xyz-a.xyz;float s=1.-L.w;
  vec3 qa=pa-L.xyz*dot(pa,L.xyz)*s,qb=ba-L.xyz*dot(ba,L.xyz)*s;float bb=max(dot(qb,qb),1e-6),h0=dot(qa,qb)/bb,h=clamp(h0,0.,1.);vec3 u=qa-qb*h;float l=max(length(u),1e-5);
  vec3 q=u/l-(h0==h?(b.w-a.w)/bb:0.)*qb;q-=L.xyz*dot(q,L.xyz)*s;float m=max(length(q),.3),e=(l-mix(a.w,b.w,h))/m+(c.z<.5?0.:c.z<1.5?(1.-tau)*.2:(1.-sig)*.2),hh=max(c.x-abs(d-e),0.)/c.x;vec3 ge=q/m;
  if(e<d){g=mix(ge,g,hh*.5);d=e-hh*hh*c.x*.25;}else{g=mix(g,ge,hh*.5);d-=hh*hh*c.x*.25;}}
 return d;}`;
function peauInit(geo,ren){
 const A=geo.attributes,n=A.position.count,h=Math.ceil(n/PW),T=f=>{const a=new Float32Array(PW*h*4);for(let i=0;i<n;i++)a.set(f(i),i*4);const t=new THREE.DataTexture(a,PW,h,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t},v3_=(a,i,w)=>[a.getX(i),a.getY(i),a.getZ(i),w],v4_=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)];
 PEAU.m=new Float32Array(64*6*4);PEAU.tM=new THREE.DataTexture(PEAU.m,64,6,THREE.RGBAFormat,THREE.FloatType);
 const U={tA:{value:T(i=>v3_(A.position,i,A.aPeau.getX(i)))},tN:{value:T(i=>v3_(A.normal,i,A.aPeau.getZ(i)))},tI:{value:T(i=>v4_(A.skinIndex,i))},tW:{value:T(i=>v4_(A.skinWeight,i))},tC:{value:T(i=>v3_(A.aComb,i,A.aPeau.getY(i)))},tM:{value:PEAU.tM},nP:{value:NPO},sol:{value:-9},gu:{value:0},mi:{value:new THREE.Vector4()},mj:{value:new THREE.Vector4()},mk:{value:new THREE.Vector4()},dg:{value:PEAU.dg}};
 const fl=ren.extensions.has('EXT_color_buffer_float');
 PEAU.rt=new THREE.WebGLRenderTarget(PW,h,{count:3,type:fl?THREE.FloatType:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,generateMipmaps:false});
 const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,depthTest:false,depthWrite:false,blending:THREE.NoBlending,vertexShader:'in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;precision highp int;precision highp sampler2D;
uniform float gu;uniform vec4 mi,mj,mk;uniform vec2 dg[4];uniform sampler2D tA,tN,tI,tW,tC;layout(location=0)out vec4 oP;layout(location=1)out vec4 oN;layout(location=2)out vec4 oC;${peauG}
void main(){ivec2 ix=ivec2(gl_FragCoord.xy);vec4 A=texelFetch(tA,ix,0),N=texelFetch(tN,ix,0),I=texelFetch(tI,ix,0),W=texelFetch(tW,ix,0),C=texelFetch(tC,ix,0);
 vec4 r0=vec4(0.),r1=r0,r2=r0;for(int k=0;k<4;k++){int b=int(I[k]+.5)*3;r0+=W[k]*M(b);r1+=W[k]*M(b+1);r2+=W[k]*M(b+2);}
 if(C.w<.002&&gu>.001&&A.w>.001){float a=gu*.72*A.w,c=cos(a),s=sin(a);vec2 h=vec2(${(MA[0]+DH).toFixed(4)},${(MA[1]+DH).toFixed(4)});mat2 m=mat2(c,s,-s,c);A.yz=h+m*(A.yz-h);N.yz=m*N.yz;C.yz=m*C.yz;} // la mâchoire s'ouvre
 // mimiques : la peau du visage glisse autour de quelques points
 if(C.w<.3&&A.z>.68&&A.y>.84){vec3 h=vec3(abs(A.x),A.yz-vec2(${DH.toFixed(3)}));float sx=A.x<0.?-1.:1.,sb=smoothstep(-.014,.014,A.x);vec4 mi_=mix(mj,mi,sb);
#define PLI(c,r) exp(-dot((h-c)/(r),(h-c)/(r)))
  float cu=PLI(vec3(.042,1.1,1.055),vec3(.045,.036,.05)),po=PLI(vec3(.1,1.18,.95),vec3(.05,.042,.06)),ar=PLI(vec3(.08,1.3,.93),vec3(.06,.032,.06)),mu=PLI(vec3(.018,1.165,1.04),vec3(.034,.034,.05));
  float fr=PLI(vec3(.04,1.3,.96),vec3(.042,.03,.05))*mix(mk.y,mk.x,sb);
  A.xyz+=cu*mi_.x*vec3(sx*.007,.002,.0075)+po*mi_.y*vec3(sx*.003,.0125,.005)+ar*mi_.z*vec3(0.,.011,.002)+mi_.w*(mu*vec3(0.,.0045,-.004)+cu*vec3(sx*.002,.0075,-.001))+po*max(mi_.w,0.)*vec3(0.,.005,0.)+fr*vec3(-sx*.006,-.0085,.002);}
 // doigts : ils s'écartent en éventail et se recourbent
 if(A.y<.13&&C.w<.5){bool av=A.z>0.;float z0=av?.43:-.545,x0=(A.x<0.?-1.:1.)*(av?.122:.14),u=smoothstep(z0-.005,z0+.07,A.z)*(1.-smoothstep(.08,.125,A.y));vec2 d=dg[(av?0:2)+(A.x<0.?1:0)];
  if(u>0.){float dx=A.x-x0,cr=abs(dx)<.044?abs(fract(dx/.03+.5)-.5)*.03:9.;A.xyz-=N.xyz*(.004+.011*max(d.x,0.))*exp(-cr*cr/.00005)*u;A.x+=dx*d.x*.62*u;A.z+=d.x*u*(.010-abs(dx)*.1);float a=d.y*u,ca=cos(a),sa=sin(a);vec2 v=A.yz-vec2(.05,z0+.012);A.yz=vec2(.05,z0+.012)+vec2(v.x*ca-v.y*sa,v.y*ca+v.x*sa);N.yz=vec2(N.y*ca-N.z*sa,N.z*ca+N.y*sa);}}
 vec4 q=vec4(A.xyz,1.);vec3 p=vec3(dot(r0,q),dot(r1,q),dot(r2,q)),n=normalize(vec3(dot(r0.xyz,N.xyz),dot(r1.xyz,N.xyz),dot(r2.xyz,N.xyz))),c=vec3(dot(r0.xyz,C.xyz),dot(r1.xyz,C.xyz),dot(r2.xyz,C.xyz)),g;
 int nw=int(N.w),vis=nw>>12;float s=C.w,tau=float((nw>>6)&63)/63.,sig=float(nw&63)/63.;
 if(s>.002){vec3 p0=p;for(int i=0;i<7;i++){float d=champ(p,vis,tau,sig,g)-A.w;if(i==0)s*=1.-smoothstep(.04,.075,-d)*(1.-smoothstep(.0,.5,tau));float pr=smoothstep(.012,.045,-d);p-=mix(g/max(dot(g,g),.2),n,pr)*clamp(d,-.09,.07);}champ(p,vis,tau,sig,g);p=mix(p0,p,s);n=normalize(mix(n,normalize(g),s));}
 float bas=sol+.006;if(s>.01&&p.y<bas+.02){float e=bas+.02-p.y;p.y=max(bas,bas+.02*exp(-e/.02));}
 c=normalize(c-n*dot(c,n)+vec3(1e-5));
 // ombre des creux : ce que le corps, les pattes et le sol cachent du ciel
 vec3 g2;float a1=min(champ(p+n*.06,-1,1.,1.,g2),p.y+n.y*.06-sol)/.06,a2=min(champ(p+n*.17,-1,1.,1.,g2),p.y+n.y*.17-sol)/.17;
 float ao=max(.2,clamp(.5+.5*a1,0.,1.)*clamp(.42+.58*a2,0.,1.));
 oP=vec4(p,1.);oN=vec4(n,ao);oC=vec4(c,s);}`});
 const sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);PEAU.sc=sc;PEAU.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);PEAU.u=U;[PEAU.tP,PEAU.tQ,PEAU.tS]=PEAU.rt.textures;
 uni.tP.value=PEAU.tP;uni.tQ.value=PEAU.tQ;uni.tS.value=PEAU.tS;PEAU.ok=1;
}
const mB=names.map(()=>new THREE.Matrix4()),vA=V(),vB=V();
const pointM=(A,p,o)=>{if(A!='*')return o.set(...p).applyMatrix4(mB[idx[A]]);const w=poidsZ(p[2]);o.set(0,0,0);['hips','spine','chest'].forEach((n,i)=>{if(w[i]>1e-4)o.addScaledVector(vB.set(...p).applyMatrix4(mB[idx[n]]),w[i])});return o};
const axeM=(A,z,o)=>{const w=A=='*'?poidsZ(z):null,e=n=>mB[idx[n]].elements;if(!w){const m=e(A);return o.set(m[0],m[1],m[2]).normalize()}o.set(0,0,0);['hips','spine','chest'].forEach((n,i)=>{const m=e(n);o.x+=m[0]*w[i];o.y+=m[1]*w[i];o.z+=m[2]*w[i]});return o.normalize()};
const VP=prims.slice(0,NPO).map(()=>({a:V(),b:V(),l:V()}));
function peauMaj(){ // muscles et os du moment, dans le repère de la chatte
 const m=PEAU.m;names.forEach((n,i)=>{const b=bones[i];b.updateMatrix();const q=mB[i].copy(b.matrix),e=q.elements,r=RB[n];e[12]-=e[0]*r.x+e[4]*r.y+e[8]*r.z;e[13]-=e[1]*r.x+e[5]*r.y+e[9]*r.z;e[14]-=e[2]*r.x+e[6]*r.y+e[10]*r.z;
  for(let k=0;k<3;k++){const o=(i*3+k)*4;m[o]=e[k];m[o+1]=e[4+k];m[o+2]=e[8+k];m[o+3]=e[12+k]}});
 for(let i=0;i<NPO;i++){const p=prims[i],q=VP[i];pointM(p.A,p.a,q.a);pointM(p.B,p.b,q.b);axeM(p.A,p.a[2],q.l);q.ra=p.ra;q.rb=p.rb;q.e=p.e}
 muscles(VP);
 for(let i=0;i<NPO;i++){const p=prims[i],q=VP[i],o=(96+i*4)*4;m.set([q.a.x,q.a.y,q.a.z,q.ra,q.b.x,q.b.y,q.b.z,q.rb,q.l.x,q.l.y,q.l.z,1/q.e,p.k,p.g,LOIN(p.g),0],o)}
 PEAU.tM.needsUpdate=true;
}
function peauRendu(ren){if(!PEAU.ok)peauInit(geo,ren);PEAU.u.sol.value=PEAU.sol??-9;PEAU.u.gu.value=uni.uGu.value;{const m=PEAU.mi;PEAU.u.mi.value.set(m[0],m[1],m[2],m[3]);PEAU.u.mj.value.set(m[4],m[5],m[6],m[7]);PEAU.u.mk.value.set(m[8],m[9],0,0)}peauMaj();const t=ren.getRenderTarget(),s=ren.shadowMap.autoUpdate,n=ren.shadowMap.needsUpdate;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=false;ren.setRenderTarget(PEAU.rt);ren.render(PEAU.sc,PEAU.cam);ren.setRenderTarget(t);ren.shadowMap.autoUpdate=s;ren.shadowMap.needsUpdate=n}
const HS=1; // taille de la tête par rapport au corps
function muscles(Q){const{cur,S,pos,quat}=VIF(); // ce qui se tend, se gonfle ou s'affaisse selon la posture
 const c=cur,as=smoothstep(c.hU,28,62)*(1-smoothstep(c.hy,.38,.55)),co=(1-smoothstep(c.hy,.3,.45))*(1-as),la=c.kn*(c.rl<40?1:.3),re=S.re||0,so=S.som||0,AR=lerp(.013+.022*(S.ex||0),.04,so);
 for(const i of MU.tronc){const q=Q[i],w=i/NS;q.e*=1+.2*la*(1-.5*as);const f0=Math.sin(clamp((i+.7)/7.6,0,1)*Math.PI),f1=Math.sin(clamp((i+1.7)/7.6,0,1)*Math.PI);q.ra*=1-.03*la+AR*re*f0;q.rb*=1-.03*la+AR*re*f1;if(as>0){const d=.028*as*Math.sin(clamp((i+.5)/6,0,1)*Math.PI);vB.set(0,1,0).applyQuaternion(quat.spine);q.a.addScaledVector(vB,d);q.b.addScaledVector(vB,d)}}
 {const q=Q[MU.ventre[0]];q.a.y-=.05*as+.01*co;q.b.y-=.045*as+.012*co;q.a.z+=.07*as;q.b.z-=.02*as;q.ra+=.05*as;q.rb+=.035*as+(.005+.016*so)*re;q.ra+=.012*so*re;q.e*=1+.12*la}
 MU.cuisse.forEach((i,k)=>{const q=Q[i];if(k%2){q.a.y-=.045*as;q.b.y-=.05*as;q.ra+=.015*as;q.rb+=.05*as}else{q.b.y-=.045*as;q.b.z+=.02*as;q.rb+=.035*as;q.ra+=.008*as}});
 for(const i of MU.pli){const q=Q[i];q.ra+=.035*as+.02*co;q.rb+=.03*as+.01*co;q.a.y-=.04*as}
 // les omoplates roulent sous la peau quand la patte porte (S.om, écrit par applyPose) ; le ventre se balance un temps après les hanches
 MU.omoplate.forEach((i,j)=>{const q=Q[i],b=Q[MU.garrot[j]],k=j?'R':'L',o=S.om&&S.om[k],d=vB.copy(R['fu'+k]).applyMatrix4(mB[idx.chest]).sub(pos['fu'+k]).negate();if(o)d.sub(vA.set(0,o.y,o.z).applyQuaternion(quat.chest));d.multiplyScalar(1.15);q.a.add(d);if(o){vA.set(0,o.haut,o.recul).applyQuaternion(quat.chest);q.a.addScaledVector(vA,.35);d.add(vA)}b.a.add(d);b.b.add(d)}); // le corps du muscle suit à un tiers le bord haut : entier, il perçait la peau en pointe
 {const g=S.amp||0,ph=(S.ph||0)*Math.PI*2,q=Q[MU.ventre[0]],x=.014*g*Math.sin(ph-1.1)*(1-as),y=.006*g*Math.cos(ph*2-1),d=S.vb;q.a.x+=x;q.b.x+=x*.6;q.a.y+=y;q.b.y+=y*.6;
  if(d){q.a.add(d);q.b.addScaledVector(d,.75);for(const i of MU.pli){Q[i].a.addScaledVector(d,.5)}for(const i of MU.cuisse){Q[i].a.addScaledVector(d,.16);Q[i].b.addScaledVector(d,.1)}}}
 for(const i of MU.cou)for(const k of['a','b'])if(prims[i][k=='a'?'A':'B']=='head')q_h(Q[i],k);for(const i of MU.crane){Q[i].ra*=HS;Q[i].rb*=HS}
}
const q_h=(q,k)=>{q['r'+k]*=1+(HS-1)*.6};
/* ---------- 4. Assemblage du chat ---------- */
const cat=new THREE.Group(),bones=names.map(n=>{const b=new THREE.Bone();b.position.copy(RB[n]);cat.add(b);return b}),bone=n=>bones[idx[n]];
cat.updateMatrixWorld(true);const skel=new THREE.Skeleton(bones),geo=buildMesh();
const skin=new THREE.Mesh(geo,furMaterial(false));skin.castShadow=skin.receiveShadow=true;skin.customDepthMaterial=ombreMat(THREE.MeshDepthMaterial,{depthPacking:THREE.RGBADepthPacking});skin.customDistanceMaterial=ombreMat(THREE.MeshDistanceMaterial);
const ig=new THREE.InstancedBufferGeometry();ig.index=geo.index;for(const k in geo.attributes)ig.setAttribute(k,geo.attributes[k]);ig.instanceCount=18;
const shells=new THREE.Mesh(ig,furMaterial(true));shells.receiveShadow=true;
for(const m of[skin,shells]){m.frustumCulled=false;cat.add(m)}
const skinC=furMaterial(false,0),shellC=furMaterial(true,0); // pour ses doubles à l'écran, articulés simplement
const headB=bone('head'),onHead=(m,x,y,z)=>{m.position.set(x,y,z).sub(R.head);headB.add(m);return m};
const eyeU={open:{value:.5},lum:{value:1},ecl:{value:0}};
/* L'œil : cornée brillante qui reflète la vraie pièce, iris posé en retrait derrière elle (il se décale quand on tourne autour), pupille en fente qui s'arrondit. */
const eyeMat=new THREE.MeshPhysicalMaterial({roughness:.6,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:1.15});eyeMat.onBeforeCompile=s=>{s.uniforms.open=eyeU.open;s.uniforms.lum=eyeU.lum;s.uniforms.ecl=eyeU.ecl;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oO,oV;').replace('#include <begin_vertex>','#include <begin_vertex>\noO=normalize(position);oV=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 oO,oV;uniform float open,lum,ecl;vec3 oE;${coat}`).replace('#include <map_fragment>',`{vec3 O=normalize(oO),W=normalize(oV),T=refract(-W,O,.745);const float PZ=.46;vec2 p=O.xy;if(O.z>PZ&&dot(W,O)>0.)p+=T.xy*min(.9,(O.z-PZ)/max(-T.z,.25));float r=O.z<.05?1.:length(p),a=atan(p.y,p.x);
float fib=vn(vec3(a*15.,r*3.,1.))*.45+vn(vec3(a*36.,r*8.,4.))*.4+vn(vec3(a*80.,r*14.,9.))*.2+.30,cr=vn(vec3(p*9.,3.));
vec3 c=mix(vec3(.30,.27,.085),vec3(.46,.275,.055),smoothstep(.66,.30,r))*fib;c*=.78+.44*smoothstep(.25,.7,cr);c=mix(c,vec3(.17,.17,.065),.55*smoothstep(.5,.8,r));c*=1.-.95*smoothstep(.70,.86,r);
float op=pow(open,2.2),w=mix(.07,.60,op),h=mix(.72,.61,op),yy=clamp(1.-(p.y*p.y)/(h*h),0.,1.),lx=w*pow(yy,mix(.95,.5,op)),e=max(.012,fwidth(p.x)*1.2),pu=1.-smoothstep(-e,e,abs(p.x)-lx);pu*=step(abs(p.y),h);
float hal=1.-smoothstep(0.,.16,abs(p.x)-lx);c*=1.-.35*hal*(1.-pu);c=mix(c,vec3(.0018),pu);if(O.z<.0)c=vec3(.010);
float om=.30+.70*smoothstep(.60,-.25,p.y);diffuseColor.rgb=c*1.15*(.45+.55*om);oE=c*lum*om*.58+ecl*step(0.,O.z)*(vec3(.5,.62,.22)*(pu*.85+.15*smoothstep(.8,.2,r))+vec3(.2,.2,.07)*smoothstep(.8,.5,r));}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=oE;')};eyeMat.customProgramCacheKey=()=>'oeilBoba';
// la paupière porte le même poil ras que le reste de la face, couché loin du bord
const cilM=(()=>{const m=new THREE.MeshStandardMaterial({map:uni.tTete.value,vertexColors:true,roughness:.85});m.defines.POIL='';m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;varying float vH;').replace('#include <begin_vertex>',`#include <begin_vertex>
vR=position;vH=(float(gl_InstanceID)+1.)/8.;{vec3 nb=normalize(normal),fl=normalize(vec3(position.x*9.,sign(position.y),-.12));fl-=nb*dot(fl,nb);transformed+=(nb*.5+fl*.85*vH)*vH*.0115*smoothstep(.03,.24,abs(position.y)/.0543);}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vR;varying float vH;${coat}`).replace('#include <map_fragment>',`#include <map_fragment>
{float dn=235.;float px=length(fwidth(vR))*dn;dn*=exp2(-ceil(max(0.,log2(px*1.4))));vec3 q=vR*dn,c=floor(q),f=fract(q)-.5;float g=h13(c),len=.42+.58*g;vec3 j=(vec3(h13(c+7.),h13(c+13.),h13(c+29.))-.5)*.35;float a=(.62*(1.-vH/len)-length(f-j))/.3+.5;if(vH>len||a<.1)discard;diffuseColor.a=clamp(a,0.,1.);diffuseColor.rgb*=(.8+.45*g)*(.72+.55*vH);}`)};m.customProgramCacheKey=()=>'cilBoba';m.alphaToCoverage=true;return m})(),
 cilG=g=>{const q=new THREE.InstancedBufferGeometry();q.index=g.index;for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.instanceCount=8;const o=new THREE.Mesh(q,cilM);o.receiveShadow=true;o.frustumCulled=false;return o};
const eyes=[],lidMat=new THREE.MeshStandardMaterial({map:uni.tTete.value,vertexColors:true,roughness:.9,side:THREE.DoubleSide});
const uvT=p=>{const x=p.x-T0[0],y=p.y-T0[1],z=p.z-T0[2];return[Math.atan2(x,z)/(2*TU[0]*D)+.5,Math.asin(y/Math.hypot(x,y,z))/(2*TU[1]*D)+.5]};
function lidGeo(up,s){const r_=.0543,g=sph_(r_,28,14,0,Math.PI*2,up?0:Math.PI/2,Math.PI/2),p=g.attributes.position,c=[],u=[];for(let i=0;i<p.count;i++){const e=Math.abs(p.getY(i))/r_,k=smoothstep(e,.02,.11),q=.98*(1-.12*smoothstep(e,.5,1));c.push(lerp(.13,q,k),lerp(.11,q,k),lerp(.1,q,k));const x=s*(EX+.012)+p.getX(i)*1.05,y=EY+(up?.03+e*.03:-.029-e*.022);u.push(...uvT(V(x,y,face(x,y))))}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g}
for(const s of[1,-1]){
 const g=new THREE.Group(),x=s*EX,y=EY;onHead(g,x,y,face(x,y)-.0425);g.rotation.set(-3*D,s*16*D,s*12*D,'YXZ');
 const e=new THREE.Mesh(sph_(.0515,48,36),eyeMat),u=new THREE.Mesh(lidGeo(1,s),lidMat),l=new THREE.Mesh(lidGeo(0,s),lidMat);e.receiveShadow=u.receiveShadow=l.receiveShadow=true;u.add(cilG(u.geometry));l.add(cilG(l.geometry));g.add(e,u,l);eyes.push({e,u,l,s});
}
let mouthM,yawnG;const WG={};for(const s of[1,-1]){const g=new THREE.Group();g.position.set(s*.045,NY-.02,face(s*.045,NY-.02)-.02).sub(R.head);headB.add(g);WG[s]=g}
{ // nez, bouche, moustaches
 const y0=NY,z0=face(0,y0),ng=sph_(1,24,18),p=ng.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i),w=lerp(.5,1,smoothstep(y,-1,.15))*(1-.12*smoothstep(y,.4,1));p.setX(i,p.getX(i)*w*.0305);p.setY(i,y*.0185);p.setZ(i,p.getZ(i)*.017*lerp(.75,1,(y+1)/2))}
 ng.computeVertexNormals();
 const nc=[];for(let i=0;i<p.count;i++){const k=smoothstep(p.getX(i)*1.0-p.getY(i)*.35,.006,.013);nc.push(lerp(.55,.03,k),lerp(.29,.024,k),lerp(.25,.022,k))}ng.setAttribute('color',new THREE.Float32BufferAttribute(nc,3));
 const nose=onHead(new THREE.Mesh(ng,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42})),0,y0,z0-.001);nose.rotation.x=-.25;
 const dk=new THREE.MeshStandardMaterial({color:'#3a1f1b',roughness:.9}),lv=new THREE.MeshStandardMaterial({color:'#3c211f',roughness:.95});
 for(const s of[1,-1]){const n=new THREE.Mesh(sph_(.006,10,8),dk);onHead(n,s*.0165,y0-.0045,z0+.0072);n.scale.set(.95,.55,.8);n.rotation.z=s*.55;
  const c=new THREE.CatmullRomCurve3([[0,NY-.017],[0,NY-.034],[s*.012,NY-.044],[s*.025,NY-.05],[s*.037,NY-.0535]].map(([x,y])=>V(x,y,face(x,y)+.007)));onHead(new THREE.Mesh(new THREE.TubeGeometry(c,24,.0008,6),lv),0,0,0);
 }
 mouthM=onHead(new THREE.Mesh(sph_(1,20,14),new THREE.MeshStandardMaterial({color:'#5a1f22',roughness:.6})),0,NY-.052,face(0,NY-.05)-.012);mouthM.scale.set(.028,.001,.022);mouthM.visible=false;mouthM.material=new THREE.MeshBasicMaterial({color:'#1d0708'});const yw=new THREE.Group();yawnG=yw;yw.visible=false;headB.add(yw);{const zz=face(0,NY-.05),tg=new THREE.Mesh(sph_(1,18,12),new THREE.MeshStandardMaterial({color:'#b5615f',roughness:.45})),fm=new THREE.MeshStandardMaterial({color:'#e9e2d2',roughness:.35});tg.scale.set(.014,.013,.006);tg.position.set(0,NY-.071,zz+.002).sub(R.head);yw.add(tg);for(const s of[1,-1]){const f=new THREE.Mesh(new THREE.ConeGeometry(.0028,.014,8),fm);f.rotation.x=Math.PI;f.position.set(s*.0125,NY-.034,zz+.007).sub(R.head);yw.add(f);const l=new THREE.Mesh(new THREE.ConeGeometry(.002,.009,8),fm);l.position.set(s*.0105,NY-.074,zz+.006).sub(R.head);yw.add(l)}}
 const wm=new THREE.MeshStandardMaterial({color:'#efe8da',roughness:.5,emissive:'#1c1a17',transparent:true,opacity:.42});
 const wh=(x,y,dx,dy,dz,L,sag)=>{const a=V(x,y,face(x,y)),d=V(dx,dy,dz).normalize(),g=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,a.clone().addScaledVector(d,L*.55).add(V(0,sag*.1,0)),a.clone().addScaledVector(d,L).add(V(0,-sag,-L*.25))),20,L<.17?.0004:.00055,5);const s_=x<0?-1:1,w_=new THREE.Mesh(g,wm);if(y<1.25){w_.position.copy(R.head).add(WG[s_].position).negate();WG[s_].add(w_)}else onHead(w_,0,0,0)};
 for(const s of[1,-1]){for(let r=0;r<3;r++)for(let i=0;i<3;i++)wh(s*(.045+i*.011),NY-.018-r*.0125,s,.22-r*.2+sr()*.12,.28-i*.1,.2+sr()*.13+(1-Math.abs(r-1))*.03,.03+r*.02);
  for(let i=0;i<2;i++)wh(s*(.07+i*.02),1.302,s*(.55+i*.25),1,.45,.09+sr()*.04,.02)}
}
// longs poils clairs qui barrent l'oreille depuis le bord avant, en éventail
const oreM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide});
for(const[s,k]of[[1,'L'],[-1,'R']]){const P=[],I=[],C=[];seed=57;for(let i=0;i<330;i++){const av=i<270,b=av?-.02+.56*Math.pow(sr(),1.2):.24*sr(),a0=av?-1+.32*sr()**2:.93-.12*sr(),L=av?(.4+.95*sr())*(1-.55*b):.2+.25*sr(),mo=av?.1+.3*sr():.16*sr(),ch=.004+.034*sr(),le=.00045+.0006*sr(),n=6,o=P.length/3,te=sr(),q_=[lerp(.2,.62,te),lerp(.15,.545,te),lerp(.105,.43,te)];
  const pt=t=>pav(s,av?a0+L*t*(1.12-.12*t):a0-L*t,b+mo*Math.sin(t*1.9)*(av?1:.6),.003+ch*Math.sin(t*Math.PI*.72));
  for(let q=0;q<=n;q++){const t=q/n,p=pt(t),d=pt(Math.min(1,t+.05)).sub(pt(Math.max(0,t-.05))).normalize(),w=le*(1-t*.93),z=V(d.y*s,-d.x*s,0).normalize();for(const e of[-1,1]){P.push(p.x+z.x*w*e-R['ear'+k].x,p.y+z.y*w*e-R['ear'+k].y,p.z-R['ear'+k].z);const f=.6+.45*t;C.push(q_[0]*f,q_[1]*f,q_[2]*f)}}
  for(let q=0;q<n;q++){const v=o+q*2;I.push(v,v+1,v+2,v+1,v+3,v+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const N_=[];for(let i=0;i<P.length/3;i++)N_.push(s*.35,.15,.92);g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));const m=new THREE.Mesh(g,oreM);m.receiveShadow=true;bone('ear'+k).add(m)}
// langue : un ruban souple qui sort, se recourbe vers la truffe (elle se lèche les babines) ou descend (elle lape, elle se lave)
const LG_=(()=>{const n=10,m=4,g=new THREE.BufferGeometry(),I=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*(m+1)*3),3));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,a+1,b,b+1)}g.setIndex(I);const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#c96c70',roughness:.36,side:THREE.DoubleSide}));o.frustumCulled=false;o.visible=false;headB.add(o);return{o,n,m,z:face(0,NY-.05)-.016}})();
function langue(l,cb,a0,lat){const{o,n,m,z}=LG_;o.visible=l>.03;if(!o.visible)return;const p=o.geometry.attributes.position,L=.105*l,ca=Math.cos(lat),sa=Math.sin(lat);let y=NY-.052,d=0,a=a0;for(let i=0;i<=n;i++){const u=i/n,w=.0165*(1-.22*u)*Math.sqrt(Math.max(0,1-Math.max(0,u*1.25-.25)**5));for(let j=0;j<=m;j++){const v=j/m*2-1,cr=-.0035*(1-v*v)*(1-u*.6);p.setXYZ(i*(m+1)+j,ca*v*w+sa*(d+cr*Math.sin(a)*-1),y+cr*Math.cos(a)-R.head.y,z+ca*d-sa*v*w-R.head.z)}const h=L/n;d+=Math.cos(a)*h;y+=Math.sin(a)*h;a+=cb*(u<.25?.4:1.2)/n}p.needsUpdate=true;o.geometry.computeVertexNormals()}
// moustaches : en avant quand elle chasse, plaquées quand elle a peur
const moustaches=(k,y=0,z=0)=>{for(const s of[1,-1])WG[s].rotation.set(0,-s*(k*.42+z),s*(k*.06+y))};
// griffes : rentrées, elles sortent pour griffer, grimper ou se battre
const GRF=[],gm_=new THREE.MeshStandardMaterial({color:'#d8cfc0',roughness:.35});for(const[s,k]of[[1,'L'],[-1,'R']]){const g=new THREE.Group();for(let i=0;i<4;i++){const o=(i-1.5)/1.5,c=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0,0,0),V(0,.004,.02),V(0,-.014,.031)),8,1,6),gm_),p=c.geometry.attributes.position;for(let q=0;q<p.count;q++){const u=Math.floor(q/7)/8,t=u,x=2*t*(1-t)*0,yy=2*t*(1-t)*.004-t*t*.014,zz=2*t*(1-t)*.02+t*t*.031,ra=.0032*(1-u*.93);p.setXYZ(q,x+(p.getX(q)-x)*ra,yy+(p.getY(q)-yy)*ra,zz+(p.getZ(q)-zz)*ra)}c.geometry.computeVertexNormals();c.position.set(s*.122+o*.045,.04,.43+.09-Math.abs(o)*.022).sub(R['fp'+k]);c.p0=c.position.clone();c.o=o;c.rotation.y=o*.16;g.add(c)}g.visible=false;bone('fp'+k).add(g);GRF.push(g)}
const griffes=k=>GRF.forEach((g,j)=>{const q=Array.isArray(k)?k[j]:k,e=PEAU.dg[j*2],f=PEAU.dg[j*2+1],ca=Math.cos(f),sa=Math.sin(f),py=.05-R.fpL.y,pz=.442-R.fpL.z;g.visible=q>.05;if(g.visible)g.children.forEach(c=>{c.scale.setScalar(Math.max(.05,q));const y=c.p0.y-py,z=c.p0.z+e*(.01-Math.abs(c.o)*.0045)-pz;c.position.set(c.p0.x+c.o*.045*e*.62,py+y*ca-z*sa,pz+z*ca+y*sa);c.rotation.set(f,c.o*(.16+.3*e),0)})});
// gueule : palais, plancher, langue et dents ; la mâchoire du bas pivote avec la peau
const JW=new THREE.Group(),GU=new THREE.Group();JW.position.set(0,MA[0],MA[1]).sub(R.head);headB.add(JW,GU);
{const ch=new THREE.MeshStandardMaterial({color:'#7d3537',roughness:.5,side:THREE.DoubleSide}),fo=new THREE.MeshBasicMaterial({color:'#1a0606'}),la=new THREE.MeshStandardMaterial({color:'#c4696c',roughness:.38}),de=new THREE.MeshStandardMaterial({color:'#efe8d8',roughness:.3}),
 bo=(g,m,x,y,z,a,b,c,j)=>{const o=new THREE.Mesh(g,m);o.scale.set(a,b,c);o.position.set(x,y,z).sub(j?V(0,MA[0],MA[1]):R.head);(j?JW:GU).add(o);return o},S_=sph_(1,20,14),zf=face(0,NY-.05);
 bo(S_,fo,0,1.064,.94,.043,.043,.056);bo(S_,fo,0,1.066,.945,.038,.03,.058,1);bo(S_,ch,0,NY-.033,zf-.055,.036,.013,.05);bo(S_,ch,0,NY-.068,zf-.058,.03,.01,.044,1);
 const l=bo(S_,la,0,NY-.056,zf-.05,.0195,.0075,.046,1);l.rotation.x=-.1;
 const croc=(x,y,z,h,j)=>{const g=new THREE.ConeGeometry(1,1,9,3),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-.35*(p.getY(i)+.5)**2);g.computeVertexNormals();const o=bo(g,de,x,y+(j?h/2:-h/2),z,.0036,h,.0042,j);if(!j)o.rotation.x=Math.PI;return o};
 for(const s of[1,-1]){croc(s*.0165,NY-.045,zf-.013,.025,0);croc(s*.0138,NY-.056,zf-.0145,.021,1);for(let i=0;i<3;i++){bo(S_,de,s*(.0025+i*.0036),NY-.049,zf-.0085-i*.0008,.0017,.0024,.0015);bo(S_,de,s*(.0022+i*.0031),NY-.0465,zf-.0105-i*.0008,.0015,.0024,.0014,1)}for(let i=0;i<3;i++)bo(S_,de,s*(.022+i*.0035),NY-.05,zf-.035-i*.013,.0028,.0065,.005)}}
const bouche=k=>{uni.uGu.value=k;JW.rotation.x=k*.72;JW.visible=GU.visible=k>.02};bouche(0);
return{HS,PEAU,peauRendu,skinC,shellC,langue,moustaches,griffes,bouche,FP,J,R,TL,TN,bone,bones,buildMesh,cat,coat,ell,eyeMat,eyeU,eyes,face,furMaterial,geo,headB,idx,ig,lidGeo,lidMat,mouthM,names,onHead,prims,sdf,shells,skel,skin,uni,yawnG}};
window.BOBA.poz={"sit":[[10,290,-330,-581,2,3,814],[10,706,-218,-165,1,3,986],[10,808,170,-52,0,2,999],[10,938,373,-71,-18,-1,997],[7,1047,455,-3,-6,0,1000],[131,764,320,-111,13,-39,993],[114,443,259,15,-10,-74,997],[62,160,340,28,16,-6,999],[115,256,-353,-479,188,48,856],[265,270,-95,-456,230,-61,858],[200,87,-70,-477,119,-151,858],[200,50,160,0,0,0,1000],[-109,763,320,-106,-6,22,994],[-105,442,257,1,15,56,998],[-62,160,345,28,-6,3,1000],[-95,255,-352,-481,-157,-33,862],[-224,270,-88,-467,-159,-24,870],[-200,87,-70,-485,-50,64,871],[-200,50,160,0,0,0,1000],[10,99,-481,-96,-215,-21,972],[73,69,-616,-21,-402,-9,915],[185,62,-718,0,-576,0,818],[328,62,-770,0,-724,0,689],[480,62,-762,0,-842,0,540],[618,62,-699,0,-926,0,378],[724,62,-590,16,-974,81,209],[786,87,-453,-1,-967,252,34],[146,1242,540,11,-56,2,998],[-134,1242,537,-18,-15,0,1000]],"loaf":[[0,265,-500,-78,0,0,997],[0,362,-80,0,0,0,1000],[0,332,320,0,0,0,1000],[0,440,536,-51,1,0,999],[0,582,652,5,4,0,1000],[120,272,465,134,-84,203,966],[250,75,298,-592,-218,-132,765],[100,85,549,-415,-35,38,908],[105,269,-541,-387,93,177,900],[277,251,-208,130,139,114,975],[210,87,-570,-486,-3,4,874],[210,50,-340,0,0,0,1000],[-120,272,465,179,77,-191,962],[-251,75,263,-585,198,155,771],[-100,85,519,-416,13,-15,909],[-105,269,-541,-387,-93,-177,900],[-277,251,-208,130,-139,-114,975],[-210,87,-570,-486,3,-4,874],[-210,50,-340,0,0,0,1000],[0,308,-740,-86,-289,-26,953],[83,281,-864,-54,-485,-30,872],[211,262,-944,-38,-662,-34,748],[361,247,-962,-24,-807,-33,589],[506,234,-915,-13,-913,-29,407],[619,225,-814,-5,-976,-21,216],[683,218,-677,0,-999,-31,23],[690,209,-525,7,-985,-39,-168],[141,776,738,-8,4,0,1000],[-139,776,740,21,-41,1,999]],"curl":[[0,250,-420,57,-403,-127,905],[-314,279,-126,7,-52,-139,989],[-364,250,271,43,362,-106,925],[-197,321,430,371,562,-312,670],[-21,280,461,149,804,-1,576],[-196,149,296,9,-59,641,765],[111,117,186,195,118,681,696],[406,100,142,-330,-410,451,721],[99,231,-370,-211,-79,249,942],[220,100,-39,148,-181,453,861],[471,87,-354,-513,-492,-1,703],[300,50,-200,0,-407,0,914],[-368,189,459,-5,-34,640,768],[-67,129,344,192,154,647,722],[225,105,287,-348,-367,404,762],[-36,289,-520,3,-461,-332,823],[-304,183,-525,201,-755,155,605],[291,87,-394,-541,-573,149,597],[120,50,-240,0,-407,0,914],[186,327,-558,-78,-605,-60,790],[330,297,-597,-39,-810,-55,583],[472,277,-549,-17,-945,-52,321],[564,260,-429,-1,-999,-42,32],[574,247,-278,8,-965,-29,-262],[497,238,-147,9,-846,-15,-533],[360,233,-81,5,-651,-4,-759],[210,231,-104,-4,-399,2,-917],[64,485,335,155,832,-3,533],[146,418,595,140,836,22,530]],"pet":[[0,290,-330,-581,0,0,814],[0,706,-218,-165,0,0,986],[0,808,170,-52,0,0,999],[0,938,373,-123,0,0,992],[0,1066,450,-140,17,121,983],[120,764,320,-106,9,-30,994],[109,443,256,10,-13,-65,998],[62,160,340,28,11,-5,1000],[105,255,-352,-480,173,41,859],[245,270,-92,-463,197,-20,864],[200,87,-70,-482,86,-109,865],[200,50,160,0,0,0,1000],[-120,764,320,-111,-9,30,993],[-109,442,259,6,13,65,998],[-62,160,345,28,-11,4,1000],[-105,255,-352,-480,-173,-41,859],[-245,270,-92,-463,-197,20,864],[-200,87,-70,-482,-86,109,865],[-200,50,160,0,0,0,1000],[0,99,-481,-96,-215,-21,972],[63,69,-616,-21,-398,-9,917],[174,62,-720,0,-567,0,824],[316,62,-774,0,-714,0,700],[468,62,-771,0,-835,0,550],[607,62,-711,0,-924,0,381],[714,62,-603,0,-980,0,200],[774,62,-463,0,-1000,0,11],[89,1304,469,-143,-39,128,981],[-183,1239,488,-121,1,123,985]],"T":0.8749999999999969,"m":[[[1,803,-550,7,2,2,1000],[3,827,-120,0,0,0,1000],[3,797,280,37,-2,-1,999],[2,888,504,251,1,0,968],[3,930,680,-116,4,0,993],[122,755,480,-349,21,-74,934],[83,446,578,-97,-4,-72,993],[34,188,720,-171,30,-20,985],[105,814,-590,-188,42,105,976],[240,625,-269,-350,219,-104,905],[51,234,-311,-127,215,-125,960],[51,50,-168,0,0,0,1000],[-118,690,474,-401,-12,53,914],[-94,392,607,-406,27,98,908],[-31,274,874,421,46,1,906],[-105,813,-589,-190,-39,-102,976],[-235,624,-266,-350,-211,101,907],[-53,234,-311,-127,-207,121,963],[-53,50,-168,0,0,0,1000],[-1,886,-779,470,-27,-3,882],[7,1012,-863,520,12,2,854],[4,1147,-933,548,31,-15,836],[-2,1287,-993,577,61,-23,814],[-13,1430,-1043,614,125,20,779],[-46,1575,-1076,658,223,68,716],[-108,1713,-1081,704,304,110,633],[-190,1838,-1055,751,337,128,554],[143,1139,717,-128,-37,5,991],[-137,1139,719,-122,-57,7,991]],[[9,792,-550,-4,31,24,999],[34,826,-121,0,7,0,1000],[40,796,279,32,-23,-17,999],[33,890,501,251,1,0,968],[34,939,678,-119,4,0,993],[149,753,483,-347,6,-95,933],[97,445,580,-96,-22,-86,991],[37,188,720,-171,24,-16,985],[111,807,-597,-196,66,130,970],[271,629,-278,-342,264,-112,895],[51,234,-311,-125,252,-147,948],[51,50,-168,0,0,0,1000],[-93,696,468,-409,-14,8,912],[-97,399,606,-398,28,56,915],[-53,273,873,414,44,1,909],[-99,797,-583,-212,-21,-82,973],[-208,620,-250,-346,-166,93,919],[-53,234,-311,-128,-168,98,972],[-53,50,-168,0,0,0,1000],[-9,870,-780,498,-42,5,866],[1,1001,-856,516,-7,14,856],[1,1135,-927,546,15,1,837],[-3,1274,-989,576,49,-9,816],[-13,1417,-1039,612,116,25,782],[-46,1562,-1073,654,220,59,721],[-106,1701,-1080,697,311,85,640],[-184,1829,-1055,741,356,98,560],[174,1149,713,-130,-35,5,991],[-106,1149,715,-126,-57,7,990]],[[14,779,-550,3,46,35,998],[51,807,-122,0,10,0,1000],[59,777,278,20,-35,-26,999],[50,877,498,251,1,0,968],[50,934,674,-134,4,0,991],[163,737,486,-349,-2,-108,931],[103,431,584,-99,-32,-95,990],[35,176,725,-171,21,-14,985],[113,796,-599,-205,81,155,963],[294,633,-282,-331,295,-116,889],[51,234,-311,-124,278,-162,939],[51,50,-168,0,0,0,1000],[-78,705,468,-383,-33,18,923],[-76,400,588,-276,1,55,960],[-40,209,815,171,-12,3,985],[-95,781,-580,-372,-22,-111,921],[-208,732,-209,-455,-150,116,870],[-54,349,-176,175,-211,46,961],[-54,116,-168,178,0,0,984],[-13,859,-778,491,-43,12,870],[-4,989,-856,515,-23,22,857],[-1,1124,-927,546,-4,15,837],[-3,1263,-989,576,30,9,817],[-12,1406,-1039,614,101,42,782],[-44,1550,-1074,659,210,68,719],[-103,1690,-1080,700,308,80,639],[-180,1819,-1055,741,361,77,561],[190,1145,704,-144,-34,5,989],[-90,1145,706,-141,-57,8,988]],[[13,781,-550,20,44,33,998],[49,795,-121,0,10,0,1000],[57,765,279,17,-33,-25,999],[48,866,498,251,1,0,968],[48,922,675,-141,4,1,990],[161,726,487,-351,-1,-109,930],[101,420,586,-102,-30,-96,990],[33,167,729,-171,23,-15,985],[113,799,-598,-200,78,159,964],[295,633,-281,-330,298,-116,888],[51,234,-311,-124,279,-163,938],[51,50,-168,0,0,0,1000],[-78,739,471,-360,-45,43,931],[-58,430,577,-106,-24,53,993],[-27,172,726,-171,-41,27,984],[-96,785,-580,-408,-25,-127,904],[-213,769,-209,-515,-142,109,839],[-73,391,-124,282,-225,23,932],[-73,162,-168,300,0,0,954],[-13,869,-776,460,-32,17,887],[-6,993,-863,518,-33,26,854],[-2,1128,-933,548,-22,25,836],[0,1267,-994,579,10,28,815],[-8,1411,-1044,620,85,70,776],[-41,1555,-1076,672,200,97,707],[-104,1694,-1079,715,300,97,624],[-182,1821,-1049,753,356,72,549],[188,1133,701,-150,-32,5,988],[-92,1133,703,-149,-57,9,987]],[[8,795,-550,22,26,20,999],[29,807,-120,0,6,0,1000],[34,777,280,27,-20,-15,999],[28,873,502,251,1,0,968],[29,920,678,-130,4,0,992],[145,736,485,-350,9,-94,932],[93,429,583,-100,-19,-86,991],[34,173,726,-171,26,-17,985],[110,811,-595,-188,62,136,971],[272,629,-277,-340,267,-111,895],[51,234,-311,-125,254,-148,947],[51,50,-168,0,0,0,1000],[-95,744,475,-355,-36,56,932],[-67,434,578,-102,-13,61,993],[-29,177,724,-171,-37,24,984],[-100,803,-584,-356,-31,-133,925],[-229,745,-216,-469,-163,101,862],[-81,357,-167,193,-228,45,953],[-81,124,-168,200,0,0,980],[-7,885,-776,446,-15,18,895],[-6,1006,-867,522,-35,21,852],[0,1142,-936,549,-30,26,835],[3,1281,-996,580,-5,37,813],[-2,1425,-1046,625,72,91,772],[-36,1570,-1077,683,187,126,694],[-102,1707,-1077,731,288,123,606],[-182,1831,-1041,770,342,83,532],[169,1130,709,-139,-30,5,990],[-111,1130,711,-139,-57,8,989]],[[-1,803,-550,7,-4,-3,1000],[-4,827,-120,0,-1,0,1000],[-5,797,280,37,3,2,999],[-4,889,504,251,1,0,968],[-3,931,680,-116,4,0,993],[117,690,474,-403,12,-49,914],[95,392,608,-409,-28,-94,907],[34,276,876,428,-49,-2,902],[104,813,-589,-190,38,100,976],[233,624,-266,-350,210,-102,907],[51,234,-311,-127,207,-120,963],[51,50,-168,0,0,0,1000],[-124,756,480,-348,-21,77,934],[-83,446,578,-96,5,75,993],[-32,188,720,-171,-31,20,985],[-106,814,-591,-189,-43,-106,975],[-241,625,-269,-350,-220,103,905],[-53,234,-311,-127,-215,125,960],[-53,50,-168,0,0,0,1000],[1,886,-779,472,7,14,881],[-3,1012,-863,520,-28,10,854],[3,1147,-933,548,-30,18,836],[7,1287,-993,579,-12,34,814],[5,1430,-1043,625,56,96,773],[-27,1576,-1075,689,168,143,691],[-92,1713,-1075,742,269,148,595],[-174,1835,-1037,785,322,106,518],[137,1140,717,-124,-28,4,992],[-143,1140,719,-126,-56,7,990]],[[-9,793,-550,-4,-30,-23,999],[-33,827,-121,0,-7,0,1000],[-38,797,279,33,22,17,999],[-32,891,501,251,1,0,968],[-31,939,678,-119,4,0,993],[94,696,468,-410,14,-9,912],[98,399,607,-400,-29,-56,914],[54,274,874,421,-46,-1,906],[99,798,-584,-211,21,82,974],[208,620,-250,-346,168,-95,918],[51,234,-311,-128,171,-100,972],[51,50,-168,0,0,0,1000],[-148,754,483,-346,-7,96,933],[-95,446,579,-96,21,87,991],[-35,189,720,-171,-25,17,985],[-111,807,-596,-196,-65,-129,970],[-269,629,-278,-343,-261,110,896],[-53,234,-311,-125,-249,145,949],[-53,50,-168,0,0,0,1000],[9,870,-780,498,20,8,867],[2,1002,-857,516,-14,0,856],[6,1136,-928,546,-20,5,837],[10,1275,-989,577,-9,21,816],[8,1418,-1039,621,48,85,777],[-19,1564,-1073,686,154,141,697],[-81,1703,-1075,745,255,159,596],[-163,1825,-1038,792,309,129,510],[109,1149,713,-126,-26,4,992],[-171,1149,715,-130,-56,7,990]],[[-14,778,-550,4,-47,-35,998],[-52,806,-122,0,-10,0,1000],[-60,776,278,20,35,26,999],[-50,876,498,251,1,0,968],[-49,934,674,-134,4,0,991],[78,705,468,-385,35,-21,922],[74,402,589,-263,2,-56,963],[39,204,811,155,16,-4,988],[95,781,-580,-377,22,112,919],[208,736,-209,-460,150,-119,867],[52,354,-171,185,214,-45,958],[52,120,-168,190,0,0,982],[-164,736,486,-349,2,110,931],[-102,430,584,-99,32,97,990],[-33,176,725,-171,-22,15,985],[-113,796,-599,-206,-81,-156,963],[-295,633,-282,-331,-295,115,889],[-53,234,-311,-124,-277,161,939],[-53,50,-168,0,0,0,1000],[13,859,-778,491,22,0,871],[8,989,-857,516,1,-7,857],[9,1124,-928,546,-4,-7,837],[11,1263,-989,577,5,5,817],[9,1406,-1040,620,59,68,779],[-18,1552,-1074,685,160,129,698],[-79,1691,-1075,746,259,160,592],[-162,1813,-1038,797,309,144,498],[91,1144,703,-141,-24,4,990],[-189,1144,705,-146,-55,8,988]],[[-13,780,-550,19,-44,-33,998],[-50,795,-121,0,-10,0,1000],[-58,765,279,16,34,26,999],[-48,866,498,251,1,0,968],[-48,922,675,-141,4,1,990],[77,739,471,-360,44,-41,931],[59,430,577,-107,24,-51,993],[29,172,726,-171,40,-26,984],[95,784,-580,-408,25,127,904],[213,769,-209,-514,142,-111,838],[70,391,-124,282,227,-23,932],[70,162,-168,301,0,0,954],[-162,726,487,-351,1,111,930],[-100,421,586,-102,31,98,990],[-31,167,729,-171,-23,15,985],[-113,799,-599,-201,-79,-160,963],[-296,633,-281,-330,-297,115,889],[-53,234,-311,-124,-278,162,939],[-53,50,-168,0,0,0,1000],[13,868,-776,461,11,-5,887],[10,993,-863,518,7,-9,855],[10,1127,-933,548,8,-14,836],[10,1267,-994,578,23,-5,815],[5,1410,-1044,621,83,56,777],[-25,1556,-1076,688,188,118,691],[-89,1693,-1074,748,285,154,580],[-174,1812,-1031,801,328,145,480],[93,1133,701,-146,-22,4,989],[-187,1133,703,-153,-55,8,987]],[[-7,796,-550,22,-25,-19,999],[-28,808,-120,0,-5,0,1000],[-32,778,280,28,19,14,999],[-27,874,502,251,1,0,968],[-26,920,678,-129,4,0,992],[96,744,476,-355,34,-55,933],[69,435,578,-102,12,-60,993],[31,177,724,-171,36,-23,984],[100,804,-584,-351,32,133,926],[230,742,-217,-465,166,-102,864],[80,354,-171,186,230,-48,954],[80,121,-168,191,0,0,982],[-143,701,482,-402,-12,101,910],[-87,408,615,-155,17,94,983],[-24,171,786,52,-16,6,999],[-110,812,-595,-188,-61,-134,971],[-270,629,-277,-341,-264,109,896],[-53,234,-311,-125,-251,146,949],[-53,50,-168,0,0,0,1000],[7,885,-776,446,-9,-6,895],[10,1007,-867,523,8,-3,852],[9,1142,-936,550,14,-11,835],[7,1282,-996,579,36,-9,814],[0,1425,-1046,622,108,48,774],[-35,1570,-1077,688,220,106,683],[-103,1706,-1070,746,319,138,568],[-189,1821,-1022,799,360,135,463],[114,1130,709,-134,-20,3,991],[-166,1130,711,-142,-54,7,988]]]};
