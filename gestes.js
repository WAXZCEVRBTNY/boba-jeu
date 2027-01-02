/* ============================================================================
   LES PETITS GESTES QUI LA RENDENT VIVANTE
   Souffle (ventre qui se soulève, soupirs, rêves), hochements de tête, regards par à-coups, mimiques, doigts et griffes.
   GESTES(ctx) rend { souffle(dt), avant(c,t,dt), fin(c,t,dt) } ;
     avant() ajoute aux intentions de la pose, fin() donne les mimiques mi [coussinets, joues, arcades, museau] et les doigts dg [écart, flexion] x 4.
   ============================================================================ */
window.GESTES=function(ctx){
const{S,N,E}=ctx,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(x,a,b)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},rnd=(a,b)=>a+Math.random()*(b-a),pi=Math.PI,en=(p,...a)=>a.includes(p);
const st={re:0,som:0,mi:[0,0,0,0],mi2:new Float32Array(12),oe:[0,0],dg:new Float32Array(8),gr:[0,0],mach:0,mord:0,jaw:.24,or:[0,0],eff:0,joie:0,tete:[0,0,0]},R={},suit=(k,v,q,dt)=>R[k]=(R[k]??v)+(v-(R[k]??v))*(1-Math.exp(-dt*q));
const res=(k,but,f,z,dt)=>{const o=R[k]||(R[k]={x:but,v:0}),w=f*6.2832,n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n;for(let i=0;i<n;i++){o.v+=((but-o.x)*w*w-2*z*w*o.v)*h;o.x+=o.v*h}return o.x};
/* Souffle : on inspire vite, on relâche plus lentement, puis un court repos. De loin en loin, un grand soupir. */
let cyc=0,sou=0,am=1;
st.souffle=(bp,dort,dt)=>{const n=Math.floor(bp/(2*pi)),u=bp/(2*pi)-n;if(n!=cyc){cyc=n;if(sou>0)sou--;else if(Math.random()<(dort?.045:.012))sou=1;am=sou?1.9:rnd(.86,1.12)}
 st.som=suit('som',dort?1:0,1.2,dt);const v=u<.38?.5-.5*Math.cos(u/.38*pi):u<.8?.5+.5*Math.cos((u-.38)/.42*pi):0;return st.re=(v*2-1)*(v>.5||am>1?am:1)};
/* Regard : un chat ne tourne pas la tête en douceur continue, il la pose d'un point à l'autre. */
const sac={t:0,y:0,u:0,r:0},pq={t:rnd(4,9),k:0,p:0},et={t:rnd(15,40),k:0,s:1},hoch={t:0,n:0};
st.avant=(c,t,dt)=>{const p=S.pose,dort=c.lid>.9,calme=S.v<.12&&!S.air&&!S.flow&&!dort,re=st.re;
 // saccades : vives quand elle guette, rares quand elle somnole
 if((sac.t-=dt)<0){const vif=en(p,'alert2','stalk','peek','gauge','crouch')?1:0,la=c.lid>.45?1:0;sac.t=vif?rnd(.35,1.3):la?rnd(3,7):rnd(.9,3.4);const a=calme&&!en(p,'groom','eat','yawn','bow','hume','drink')&&!p.startsWith('lech')?(la?.35:1):.15,c0=Math.random()<.3?0:1;sac.y=rnd(-7,7)*a*c0;sac.u=rnd(-3.5,4.5)*a*c0;sac.r=(Math.random()<.16?rnd(-11,11):rnd(-2.5,2.5))*a*c0}
 st.tete=[res('sy',sac.y,3.4,.78,dt),res('su',sac.u,3,.8,dt),res('sr',sac.r,1.9,.85,dt)];{const o=R.pt||(R.pt={t:0,v:0});if((o.t-=dt)<0){o.t=rnd(1.2,3.4);o.v=S.pomp==1&&p=='guetP'&&Math.random()<.6?(Math.random()<.5?-1:1)*rnd(9,19):0}c.dR+=res('ptq',S.pomp==1?o.v:0,2.4,.75,dt)}c.nY+=st.tete[0]*.45;c.dY+=st.tete[0]*.75;c.nU+=st.tete[1]*.4;c.dU+=st.tete[1]*.8;c.dR+=st.tete[2];
 // elle somnole : la tête tombe peu à peu, puis se redresse d'un coup, un œil à peine ouvert
 {const s=calme&&c.lid>.42&&en(p,'sit','loaf','tuck','slow','chin','pet')&&!(S.mouth>0)&&!(S.lech>0)?1:0;if(!s){pq.k=0;pq.t=Math.min(pq.t,3)}else if(!pq.k){if((pq.t-=dt)<0){pq.k=1;pq.d=rnd(2.6,5.5);pq.p=0;pq.n=0}}else if(pq.k==1){pq.p+=dt/pq.d;if(pq.p>=1){pq.k=0;pq.t=Math.random()<.55?rnd(.5,1.6):rnd(7,18);S.nb=.02}}
  const b=pq.k?Math.pow(pq.p,1.7):0,x=res('pi',b,pq.k?2.4:4.2,.5,dt);c.nU-=11*x;c.dU-=15*x;if(pq.k)c.lid=Math.max(c.lid,.5+.44*b)}
 // avant de sauter, elle jauge la distance : deux ou trois petits hochements
 if(en(p,'gauge','peek','load')){if((hoch.t-=dt)<0){hoch.t=rnd(.5,1.4);hoch.a=rnd(.5,1)}const u=cl(1-hoch.t/.5),k=Math.sin(u*pi*2)*(hoch.a||0)*(u<1?1:0);c.hy+=.018*k;c.nU+=7*k;c.dU-=5*k}
 // mâchouiller : la tête penchée, les molaires au travail, puis une pause
 {const k=S.mach?ss(Math.sin(t*1.05+.6*Math.sin(t*.31)),-.75,-.35):0;st.mach=suit('ma',k,8,dt);if(S.mach||st.mach>.01){if((R.ct=(R.ct||0)-dt)<0){R.ct=rnd(2.2,4.5);R.cs=-(R.cs||1)}const c0=suit('cs',R.cs,2.5,dt),w=t*2*pi*2.7,b=Math.max(0,Math.sin(w));c.dR+=st.mach*(20*c0+3*Math.sin(w));c.dU-=st.mach*5*b;c.nY+=6*c0*st.mach;c.lid=Math.max(c.lid,.42*st.mach);st.jaw=.12+.3*b*st.mach;if(b>.9&&!(R.cb>0)&&st.mach>.5){R.cb=.25;ctx.croc?.()}R.cb-=dt}else st.jaw=.24}
 // le souffle porte le corps : couchée, tout l'avant se soulève ; après une course, elle halète
 {const s=st.som,ex=S.ex||0,k=.55*s+.35*ex+.12;c.cU+=1.5*re*k;c.nU+=.9*re*k;c.dU-=.6*re*k;if(!S.on||c.hy<.4)c.hy+=.0035*re*k}
 // en rêvant, un tressaillement ; au réveil ou couchée sur le flanc, une patte qui s'étire, doigts grands ouverts
 if(en(p,'side','belly','sprawl','flop1')&&!S.cov){if((et.t-=dt)<0){et.t=rnd(22,60);et.k=1;et.s=Math.random()<.5?1:-1;et.d=rnd(1.9,3)}}else et.k=Math.min(et.k,.2);
 if(et.k>0){et.k=Math.max(0,et.k-dt/(et.d||2));const u=1-et.k,x=ss(u,0,.35)*(1-ss(u,.72,1))*(1+.05*Math.sin(t*39));st.et=x;c.flz+=.15*x*(et.s>0?1:.45);c.frz+=.15*x*(et.s<0?1:.45);c.fly+=.03*x;c.fry+=.03*x;c.hlz-=.1*x;c.hrz-=.1*x;c.nU+=9*x;c.cU+=3*x}else st.et=0;
 return st};
st.fin=(c,t,dt)=>{const p=S.pose,dort=c.lid>.9,re=st.re,bai=S.yawn>0?Math.sin(cl(S.yawn/1.5)*pi):0,peur=S.startle>0?1:0,lech=p.startsWith('lech')||p=='groom'?1:0,chasse=en(p,'playbow','over','dab','bat','stalk','peek','crouch','load','fish','alert2','press','gauge')?1:0,colere=p=='fight'?1:0,aise=en(p,'pet','slow','slow2','joue','appui','knead','chin','frotte')||S.sal>.6?1:0,v=cl((E.v-.4)*1.6,-.6,.7),mange=en(p,'eat','drink')?1:0,mou=S.mouth>0?1:0,flaire=S.snf>0||p=='hume'||p=='salut'?1:0;
 // elle se mordille entre les doigts, une toilette sur deux ; elle mâchouille par à-coups, d'un côté puis de l'autre
 const mord_=st.mord=suit('mo',p=='groom'&&Math.floor(t/7.5)%2&&t%7.5>2.3&&t%7.5<4.2?1:0,9,dt);
 const m=st.mi,reve=dort?ss(Math.sin(t*.21+1.3),.9,.97)*Math.sin(t*23)*Math.sin(t*5.3):0;
 // coussinets : bombés en chasse, plaqués quand elle a peur ; joues relevées quand elle est bien ; arcades ; museau froncé
 m[0]=suit('m0',chasse?1:peur?-.8:mou?.55:aise?.45:.1+.25*v,peur?16:6,dt)+.5*reve+.35*(st.mach||0);
 m[1]=suit('m1',bai>.2?bai*1.1:peur?-.5:lech?.7:aise?1:chasse?-.25:dort?.35:.12+.3*Math.max(0,v),5,dt)+.25*(S.lq||0);
 m[2]=suit('m2',peur?1:colere?-1:chasse?.15:bai>.2?-.5:aise?-.2:mou?.35:.1*v,peur?16:4,dt)+.12*st.tete[1]/4;
 m[3]=suit('m3',bai>.2?bai:colere?1:Math.max(.7*mord_,.55*st.mach),8,dt)+(flaire?.42*Math.pow(Math.max(0,Math.sin(t*19)),.8):0)+.2*reve+(mange?.15*Math.sin(t*10.5):0);
 // micro-expressions : de brèves contractions d'un seul muscle, souvent d'un seul côté, par-dessus la mimique de fond.
 // canaux : 0 coussinet des moustaches, 1 joue, 2 arcade, 3 museau, 4 froncement, 5 œil plissé, 6 clignement lent ; côté 0 = gauche
 {const X=st.mx||(st.mx={L:[],t:rnd(1,3),cb:rnd(5,12),d:[0,0]}),calme=!chasse&&!peur&&!colere&&!(bai>.2),ev=(k,s,a,d,r=0)=>X.L.push({k,s,a,d,u:-r/d});
  if((X.t-=dt)<0){const r=Math.random(),s=Math.random()<.5?0:1;
   if(dort){X.t=rnd(3,9);ev(0,s,rnd(.5,1),.16);if(Math.random()<.5)ev(3,s,.4,.2,.1)}
   else{X.t=chasse?rnd(1.2,3.5):aise?rnd(1.4,4):rnd(1.8,6);
    if(r<.26){ev(0,s,rnd(.6,1),rnd(.14,.22));if(Math.random()<.4)ev(0,s,rnd(.4,.8),.16,rnd(.22,.3))}
    else if(r<.42){ev(3,0,rnd(.35,.6),.2);ev(3,1,rnd(.25,.6),.2)}
    else if(r<.62&&calme){const d=rnd(.5,1.1);ev(2,s,rnd(.6,1),d);if(Math.random()<.5)ev(2,1-s,rnd(.2,.5),d,.08)}
    else if(r<.74&&calme&&v<.25){const d=rnd(.7,1.6),a=rnd(.5,.9);ev(4,0,a,d);ev(4,1,a*rnd(.7,1),d)}
    else if(r<.9&&calme){const d=rnd(.6,1.3);ev(5,s,rnd(.3,.5),d);ev(1,s,rnd(.5,.8),d)}
    else ev(1,s,rnd(.4,.7),rnd(.2,.35))}}
  // le clignement lent : les deux yeux se ferment doucement, restent clos un instant, se rouvrent l'un un peu après l'autre
  if(!dort&&calme&&!mange&&c.lid<.6&&(X.cb-=dt*(aise?2.2:v>.1?1:.4))<0){X.cb=rnd(7,18);const d=rnd(1.5,2.4),s=Math.random()<.5?0:1;ev(6,s,1,d);ev(6,1-s,1,d*1.12,.1);ev(1,0,.6,d);ev(1,1,.6,d);ev(2,0,-.35,d);ev(2,1,-.35,d)}
  const o=X.o||(X.o=new Float32Array(14));o.fill(0);for(let i=X.L.length-1;i>=0;i--){const e=X.L[i];e.u+=dt/e.d;if(e.u>=1){X.L.splice(i,1);continue}if(e.u<0)continue;o[e.k*2+e.s]+=e.a*[1.6,1,1.4,1.3,1,1,1][e.k]*(e.k==6?ss(e.u,0,.3)*(1-ss(e.u,.62,1)):ss(e.u,0,.22)*(1-ss(e.u,.35,1)))}
  // le tonus n'est jamais tout à fait le même des deux côtés
  X.d[0]=.07*Math.sin(t*.23+1)+.04*Math.sin(t*.71);X.d[1]=.07*Math.sin(t*.19+4)+.04*Math.sin(t*.83+2);
  const M=st.mi2;for(let s=0;s<2;s++){M[s*4]=m[0]+o[s]+X.d[s]*.5;M[s*4+1]=m[1]+o[2+s]+X.d[1-s];M[s*4+2]=m[2]+o[4+s]+X.d[s];M[s*4+3]=m[3]+o[6+s];M[8+s]=suit('fr'+s,colere?1:peur?-.3:0,8,dt)+o[8+s]}
  // paupières : chaque œil a la sienne ; somnolente, l'une tombe un peu plus que l'autre
  const som=c.lid>.3&&c.lid<.9?1:0;for(let s=0;s<2;s++)st.oe[s]=Math.max(o[10+s]*.9,o[12+s]*.97,som?c.lid+.1*(s?1:-1)*Math.sin(t*.37+2):0)}
 // l'effort : quand elle mord et tire, les yeux se ferment par à-coups et les oreilles se couchent, chacune à sa façon
 const pri=S.grip&&S.hold||st.mach>.3||S.pomp==2?1:0;st.eff=suit('ef',pri?ss(Math.sin(t*2.3+1.4*Math.sin(t*.9)),-.1,.6):0,9,dt);
 for(const i of[0,1]){const o=R['o'+i]||(R['o'+i]={t:rnd(1,5),v:0});if((o.t-=dt)<0){const r=Math.random();o.v=dort?0:pri?rnd(-34,-10):r<.3?rnd(-26,-12):r<.4?rnd(6,12):0;o.t=o.v?rnd(.4,1.9):rnd(pri?.4:1.6,pri?1.2:7)}st.or[i]=suit('oq'+i,o.v-(pri?10+14*st.eff:0)-(lech?8:0),o.v?11:6,dt)}
 // relâchée, la paupière du bas remonte autant que celle du haut descend : l'œil devient amande, pas colère
 st.joie=suit('jo',peur||colere?0:lech||aise||mange||dort||S.mach||bai>.2?1:.35,4,dt);
 // doigts : écartés et tendus quand elle s'étire, pétrit, freine, griffe ou se lave ; recourbés pour saisir
 const g=st.dg,D=(i,e,f,q=9)=>{g[i*2]=suit('e'+i,e,q,dt);g[i*2+1]=suit('f'+i,f,q,dt)},kn=p=='knead'?t*4.4:0,tend=p=='bow'?ss(Math.sin(t*1.1-.4),-.6,.4)*(1+.06*Math.sin(t*36)):0,fre=S.skid>0?1:0,at=S.air?.5:0,pr=en(p,'wrestle','fish','tirer','reach','dab','bat')?1:0,mord=st.mord||0,x=st.et||0;
 for(let i=0;i<4;i++){const s=i%2?-1:1,av=i<2;let e=.04+.25*fre+at*.5+(S.ve>2.4?.2:0),f=0;
  if(av){if(p=='knead'){const k=Math.max(0,s*Math.sin(kn));e=.75*(1-k);f=.15+.75*k*.6-.2*(1-k)}e=Math.max(e,.95*tend,en(p,'scratch','grimpe','gratte')?.7:0,pr*.55,x*(et.s==s?1:.4));f+=pr*.35*(.5+.5*Math.sin(t*5+s))-.18*tend-.15*x;if(p=='groom'&&i==0&&t%7.5<4.6){e=.3+.6*Math.max(0,Math.sin(t*2.75))*(1-mord)+.65*mord;f=-.12-.1*mord}if(p=='mache'){e=.35;f=.4+.12*Math.sin(t*3)}}
  else{e=Math.max(e,x*.8,.55*tend);f+=-.15*x;if(p=='lechA'){e=.4+.4*Math.max(0,Math.sin(t*(1.1+.3*i)+i));f=.25*Math.sin(t*1.3+2*i)}}
  if(av&&S.pomp&&S.paw&&S.paw.s==s){e=Math.max(e,.9*S.paw.w);f=-.12*S.paw.w}if(dort)e+=.35*Math.max(0,reve);if(!av&&pri){e=Math.max(e,.75*st.eff);f+=.25*(1-st.eff)}D(i,e,f,fre||pr?16:9)}
 st.gr=[0,1].map(i=>{const s=i?-1:1,ba=en(p,'scratch','grimpe','wrestle','fight','reach','tirer')?1:fre?.7:p=='knead'?.45*Math.max(0,s*Math.sin(kn)):Math.max(.75*tend,.6*x*(et.s==s?1:.3),i==0&&p=='groom'?.6*mord:0,p=='mache'?.45:0,en(p,'dab','bat','fish')?.5:0,S.pomp&&S.paw&&S.paw.s==s?.75*S.paw.w:0);return suit('g'+i,ba,S.pomp?16:9,dt)});
 return st};
return st};
