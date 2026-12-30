/* ============================================================================
   LE SON DE LA TÉLÉ
   Chaque émission reçoit sa musique, composée au moment où elle passe : une tonalité, un tempo, une suite d'accords,
   trois motifs qui se répondent et changent un peu à chaque reprise, des sections qui alternent (et des silences).
   Les ambiances sont des couches continues (salle, foule, nature) avec de petits évènements espacés.
   Les voix restent du charabia, mais un charabia parlé : chaque sous-titre est découpé en syllabes, chaque syllabe a
   sa voyelle (formants), sa consonne (souffle, coup, nasale), et la phrase a sa mélodie (elle monte aux questions).
   Tout passe par un seul bus : haut-parleur de télé, un peu de pièce, et le volume suit la distance sans à-coup.
   Depuis le 30/12/2026, les voix (humains et télé), les bruitages, les ambiances et les musiques sont des enregistrements
   (sons.js, sons-musique.js, faits avec ElevenLabs) ; la synthèse et la composition d'avant restent en repli tant qu'ils ne sont pas
   décodés. La télé a douze voix : chaque personnage garde la sienne le temps de l'émission.
   TELESON() rend { tick(c,out,t,e), bruit(c,out,t,k,v), parle(c,out,t,texte,qui,volume,étouffé), journal, syllabes }
   e = { v, s, nom, parle:{cle,ha,txt,dur}|null }
   ============================================================================ */
window.TELESON=function(){
const mf=m=>440*Math.pow(2,(m-69)/12),cl=(x,a,b)=>x<a?a:x>b?b:x,rd=(a,b)=>a+Math.random()*(b-a);
const graine=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const alea=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let C=null,B=null,P=null,tour=0,vCle=null,vCur=null;const J=[],der={};
const note_=(t,k,v)=>{if(J.length<9000)J.push([+t.toFixed(3),k,v])};

// ---- sons enregistrés (sons.js, sons-musique.js) : décodés une fois par contexte audio ; sans eux, la synthèse sert de repli.
//      Les deux humains, les bruitages et les ambiances sont décodés d'entrée ; les voix de télé et les musiques à la demande,
//      et les plus anciennes sont lâchées (décodée, une banque pèse plusieurs Mo).
const EN={c:null,v:{},fx:{},amb:{},mus:{},att:{},lru:[]},GFX={rire:.36,bravos:.3,boing:.3,gong:.36,boum:.45,fanfare:.6,siffle:.2,pouet:.32,zap:.25},GAMB={foule:.4,calme:.13,drame:.22},
 GMUS={jingle:.62,musique:.6,drame:.62,calme:.3,foule:.3},GTV=.75,LIM={v:6,mus:3};
const dec=(c,b)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return c.decodeAudioData(u.buffer)};
function charge(c){const S=window.SONS;if(EN.c===c||!S)return;EN.c=c;EN.v={};EN.fx={};EN.amb={};EN.mus={};EN.att={};EN.lru=[];const si=()=>EN.c===c;
 for(const k of['lui','elle'])banque(c,k);
 for(const k in S.fx)S.fx[k].forEach((d,i)=>dec(c,d).then(b=>{if(si())(EN.fx[k]=EN.fx[k]||[])[i]=b}).catch(()=>{}));
 for(const k in S.amb)dec(c,S.amb[k]).then(b=>{if(si())EN.amb[k]=b}).catch(()=>{})}
function garde(ty,k){if(k=='lui'||k=='elle')return;const L=EN.lru,i=L.findIndex(x=>x[0]==ty&&x[1]==k);if(i>=0)L.splice(i,1);L.push([ty,k]);
 const M=L.filter(x=>x[0]==ty);if(M.length>LIM[ty]){const o=M[0];L.splice(L.indexOf(o),1);delete EN[ty][o[1]];delete EN.att[ty+o[1]]}}
// rend ce qui est décodé, sinon lance le décodage (EN.att[type+nom] : la promesse ; false : raté, on n'y revient pas)
function tire(c,ty,k,d,fait){if(EN[ty][k]){garde(ty,k);return EN[ty][k]}const a=ty+k;if(EN.c!==c||!d||EN.att[a]===false)return null;
 if(!EN.att[a])EN.att[a]=dec(c,d).then(b=>{if(EN.c!==c)return;EN[ty][k]=fait(b);garde(ty,k)}).catch(()=>{if(EN.c===c)EN.att[a]=false});return null}
const banque=(c,k)=>{const S=window.SONS,V=S&&S.v[k];return tire(c,'v',k,V&&V.d,b=>({b,s:V.s}))};
const piste=(c,st,i)=>{const S=window.SONS_MUS,L=S&&S[st];return tire(c,'mus',st+i,L&&L[i],b=>b)};
// un bruitage enregistré : une des prises, à une hauteur un peu différente à chaque fois
function joue(c,dst,t,k,v){const L=(EN.fx[k]||[]).filter(Boolean);if(!L.length)return 0;const s=c.createBufferSource(),g=c.createGain();s.buffer=L[Math.random()*L.length|0];s.playbackRate.value=rd(.94,1.07);g.gain.value=v*(GFX[k]||.3);s.connect(g).connect(dst);s.start(t);return 1}
// une réplique dite par une voix enregistrée : des phrases de la banque mises bout à bout jusqu'à la durée voulue.
// Le texte ne donne que la durée ; une même réplique tire toujours les mêmes phrases.
function enreg(c,dst,t0,txt,bq,dur,taux,vol){const V=banque(c,bq);if(!V)return null;const r=alea(graine(txt||'')+graine(bq)%9973),S=V.s,g=c.createGain(),src=[];g.gain.value=vol;g.connect(dst);
 let t=t0+.04,reste=Math.max(.4,dur),der=-1,n=0;
 while(n<7){const ok=[];for(let i=0;i<S.length;i++)if(i!=der&&S[i][1]/taux<=reste+.3)ok.push(i);if(!ok.length)break;
  const plein=ok.filter(i=>S[i][1]/taux>=Math.min(reste*.5,1)),L=plein.length?plein:ok,i=L[r()*L.length|0],d=S[i][1]/taux,s=c.createBufferSource();
  s.buffer=V.b;s.playbackRate.value=taux;s.connect(g);s.start(t,S[i][0],S[i][1]);src.push(s);der=i;n++;const p=.07+.16*r();t+=d+p;reste-=d+p;if(reste<.3)break}
 if(!n){g.disconnect();return null}return{g,s:src,fin:t,forme:'enreg',H:[]}}

// ---- le bus : sous-groupes, haut-parleur, un peu de pièce, compresseur, volume
function branche(c,out){const G=v=>{const g=c.createGain();g.gain.value=v;return g},F=(ty,f,q=.7)=>{const b=c.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;return b};
 const pre=G(1),mus=G(1),amb=G(1),vx=G(1),fx=G(1),hp=F('highpass',150),lp=F('lowpass',5400,.4),cmp=c.createDynamicsCompressor(),bus=G(0),env=G(.17),cv=c.createConvolver();
 cmp.threshold.value=-22;cmp.ratio.value=3;cmp.attack.value=.012;cmp.release.value=.25;
 const n=c.sampleRate*1.1|0,ir=c.createBuffer(1,n,c.sampleRate),x=ir.getChannelData(0);let y=0;for(let i=0;i<n;i++){y+=((Math.random()*2-1)-y)*.35;x[i]=y*Math.pow(1-i/n,3.2)*(i<c.sampleRate*.012?.2:1)}cv.buffer=ir;
 const m=c.sampleRate*2|0,nz=c.createBuffer(1,m,c.sampleRate),z=nz.getChannelData(0);for(let i=0;i<m;i++)z[i]=Math.random()*2-1;
 for(const g of[mus,amb,vx,fx])g.connect(pre);pre.connect(hp);pre.connect(env).connect(cv).connect(hp);hp.connect(lp).connect(cmp).connect(bus).connect(out);
 return{bus,mus,amb,vx,fx,nz}}

// ---- instruments
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+d)};
const osc=(c,ty,f,t,d,det)=>{const o=c.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;o.start(t);o.stop(t+d);return o};
const filt=(c,ty,f,q=.7)=>{const b=c.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;return b};
const souffle=(c,t,d)=>{const s=c.createBufferSource();s.buffer=B.nz;s.loop=true;s.start(t,Math.random()*1.6);s.stop(t+d);return s};
const I={
 nappe(c,dst,t,m,d,v){const g=c.createGain(),f=filt(c,'lowpass',cl(mf(m)*3,480,1500),.5),a=Math.min(.8,d*.35);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,d*.8));g.gain.linearRampToValueAtTime(0,t+d+.9);for(const k of[-7,6])osc(c,'sawtooth',mf(m),t,d+1,k).connect(f);f.connect(g).connect(dst)},
 piano(c,dst,t,m,d,v){const g=c.createGain(),h=c.createGain(),f=mf(m),D=Math.max(.6,d*1.6);env(g,t,.006,D,v);h.gain.value=.26;osc(c,'triangle',f,t,D+.1).connect(g);osc(c,'sine',f*2,t,D+.1).connect(h).connect(g);g.connect(dst)},
 kali(c,dst,t,m,d,v){const g=c.createGain(),h=c.createGain(),f=mf(m);env(g,t,.003,1.5,v);env(h,t,.002,.11,v*.45);osc(c,'sine',f,t,1.6).connect(g).connect(dst);osc(c,'sine',f*3.93,t,.2).connect(h).connect(dst)},
 basse(c,dst,t,m,d,v){const g=c.createGain(),s=c.createGain(),f=filt(c,'lowpass',900,1);f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(240,t+d+.05);env(g,t,.008,d+.08,v*.7);env(s,t,.008,d+.08,v);osc(c,'sawtooth',mf(m),t,d+.2).connect(f).connect(g).connect(dst);osc(c,'sine',mf(m),t,d+.2).connect(s).connect(dst)},
 lead(c,dst,t,m,d,v){const g=c.createGain(),f=filt(c,'lowpass',1700,1.2),o=osc(c,'square',mf(m),t,d+.15),l=osc(c,'sine',5.6,t,d+.15),lg=c.createGain();lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(mf(m)*.007,t+Math.min(.25,d));l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.6,t+.02);g.gain.setValueAtTime(v*.5,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d+.1);o.connect(f).connect(g).connect(dst)},
 pluck(c,dst,t,m,d,v){const g=c.createGain(),f=filt(c,'lowpass',2600,.6);env(g,t,.004,Math.max(.22,d),v);osc(c,'triangle',mf(m),t,d+.3).connect(f);osc(c,'sawtooth',mf(m),t,d+.3,4).connect(f);f.connect(g).connect(dst)},
 cuivre(c,dst,t,m,d,v){const g=c.createGain(),f=filt(c,'lowpass',500,1.4);f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(2300,t+.05);f.frequency.linearRampToValueAtTime(1300,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.55,t+.03);g.gain.setValueAtTime(v*.5,t+d*.85);g.gain.linearRampToValueAtTime(0,t+d+.09);for(const k of[-5,5])osc(c,'sawtooth',mf(m),t,d+.12,k).connect(f);f.connect(g).connect(dst)},
 orgue(c,dst,t,m,d,v){const g=c.createGain(),f=mf(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.07);for(const[k,a]of[[1,1],[2,.5],[3,.3],[4,.12]]){const h=c.createGain();h.gain.value=a;osc(c,'sine',f*k,t,d+.1).connect(h).connect(g)}g.connect(dst)},
 kick(c,dst,t,v){const g=c.createGain(),o=osc(c,'sine',125,t,.3);o.frequency.exponentialRampToValueAtTime(44,t+.13);env(g,t,.002,.24,v);o.connect(g).connect(dst)},
 caisse(c,dst,t,v){const g=c.createGain(),h=c.createGain();env(g,t,.001,.15,v);env(h,t,.001,.08,v*.5);souffle(c,t,.2).connect(filt(c,'bandpass',1900,.7)).connect(g).connect(dst);osc(c,'triangle',190,t,.1).connect(h).connect(dst)},
 charley(c,dst,t,v,ouv){const g=c.createGain();env(g,t,.001,ouv?.16:.035,v);souffle(c,t,.22).connect(filt(c,'highpass',7200,.7)).connect(g).connect(dst)},
 clap(c,dst,t,v){for(let k=0;k<3;k++){const g=c.createGain();env(g,t+k*.011,.001,k==2?.1:.02,v);souffle(c,t+k*.011,.14).connect(filt(c,'bandpass',1250,1.1)).connect(g).connect(dst)}},
};

// ---- composition
const MODES={maj:[0,2,4,5,7,9,11],mixo:[0,2,4,5,7,9,10],lyd:[0,2,4,6,7,9,11],dor:[0,2,3,5,7,9,10],min:[0,2,3,5,7,8,10],phr:[0,1,3,5,7,8,10],penta:[0,2,4,7,9]};
const SUITES={gai:[[0,3,4,0],[0,5,3,4],[0,4,5,3],[0,1,4,0],[3,4,0,5],[0,2,3,4]],sombre:[[0,5,3,4],[0,3,0,4],[0,6,5,4],[0,5,6,4],[0,2,5,4]],groove:[[0,0,3,4],[0,6,5,6],[0,3,5,4],[0,2,3,0],[0,5,0,6]]};
const SECT={jingle:['lit','lit','theme','nappe','rien'],musique:['A','B','C','C','pont'],drame:['nappe','piano','piano','tension','vide'],calme:['phrase','phrase','vide','bourdon'],foule:['fond','fond','orgue','claps'],voix:['rien']};
const motif=(r,dens)=>{const m=[];let d=[0,2,4][r()*3|0];for(let i=0;i<8;i++){m.push(i&&i<7&&r()>dens?null:d);d=cl(d+[-2,-1,-1,1,1,2,0][r()*7|0],-3,7)}m[7]=[0,2,4,7][r()*4|0];if(r()<.5)m[6]=null;return m};
const deg=(p,d,o=0)=>{const n=p.sc.length,k=((d%n)+n)%n;return p.ton+p.sc[k]+12*(Math.floor(d/n)+o)};
function compose(c,nom,s,t){const st=SECT[s]?s:'voix',r=alea(graine(nom+'|'+s)+7919*tour++),pick=a=>a[r()*a.length|0],g=c.createGain();g.gain.value=st=='musique'?2.3:st=='calme'?1.3:1;g.connect(B.mus);
 const p={cle:nom+'|'+s,st,r,pick,g,pas:0,nextT:t+.1,ton:45+(r()*12|0),ev:t+1.2+r()*3,amb:[],sect:st=='jingle'?'indicatif':st=='musique'?'intro':pick(SECT[st]),
  sc:MODES[pick(st=='drame'?['min','phr','dor']:st=='calme'?['penta','lyd','maj']:st=='musique'?['dor','min','mixo']:['maj','mixo','lyd'])],
  bpm:st=='drame'?54+r()*16:st=='calme'?58+r()*14:st=='musique'?102+r()*24:st=='foule'?110+r()*18:98+r()*30,
  ch:pick(st=='drame'?SUITES.sombre:st=='musique'?SUITES.groove:SUITES.gai).slice(),
  A:motif(r,.78),Bm:motif(r,.6),Cm:motif(r,.5),lead:pick(['pluck','piano','lead']),sw:r()<.4?.14:0,
  bp:Array.from({length:16},(_,i)=>i%8==0||r()<.3),sp:Array.from({length:16},(_,i)=>i%4==2?r()<.7:r()<.12),oct:r()<.5?1:2};
 // couches d'ambiance, tenues tant que l'émission dure
 const couche=(ty,f,q,v)=>{const s=c.createBufferSource(),gg=c.createGain();s.buffer=B.nz;s.loop=true;s.playbackRate.value=.6+Math.random()*.5;gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(v,t+.5);s.connect(filt(c,ty,f,q)).connect(gg).connect(B.amb);s.start(t,Math.random());p.amb.push({s,g:gg,v})};
 const boucle=k=>{const b=EN.amb[k];if(!b)return 0;const s=c.createBufferSource(),gg=c.createGain(),v=GAMB[k];s.buffer=b;s.loop=true;gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(v,t+.6);s.connect(gg).connect(B.amb);s.start(t,Math.random()*b.duration*.8);p.amb.push({s,g:gg,v});p.enr=1;return 1};
 if(boucle(st)){}else if(st=='calme'){couche('bandpass',520,.35,.05);couche('highpass',4200,.5,.008)}else if(st=='foule'){couche('bandpass',950,.45,.1);couche('bandpass',2300,.6,.035)}else if(st=='drame')couche('lowpass',130,.7,.07);else if(st!='musique')couche('lowpass',380,.5,.014);
 return p}
// la musique enregistrée : un morceau du genre de l'émission, joué en entier, un silence, puis un autre. L'indicatif démarre fort puis se fait tapis.
// Rend 0 s'il n'y a pas d'enregistrement : la composition (pas) prend alors la main.
const PAUSE={musique:[.8,2],jingle:[4,10],drame:[3,8],calme:[4,10],foule:[5,14]};
function musique(c,p,t){const S=window.SONS_MUS,L=S&&S[p.st];if(!L||!L.length||EN.c!==c)return 0;
 if(p.mAtt||t<(p.mFin||0)||t<(p.mProch||0))return 1;
 if(p.mi==null){p.mi=p.r()*L.length|0;p.mn=0}
 const b=piste(c,p.st,p.mi);if(!b){const a=EN.att['mus'+p.st+p.mi];if(!a)return 0;p.mAtt=1;a.then(()=>{p.mAtt=0});return 1}
 const s=c.createBufferSource(),g=c.createGain(),jg=p.st=='jingle',T=t+.05,dep=p.mn||jg?0:rd(0,b.duration*.5),d=b.duration-dep,v=(GMUS[p.st]||.4)*(jg&&p.mn?.45:1),fin=jg&&!p.mn?v*.5:v;
 s.buffer=b;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v,T+(dep?.6:.06));if(fin!=v&&d>10){g.gain.setValueAtTime(v,T+6.5);g.gain.linearRampToValueAtTime(fin,T+9)}
 g.gain.setValueAtTime(fin,T+d-1.2);g.gain.linearRampToValueAtTime(0,T+d);s.connect(g).connect(B.mus);s.start(T,dep);note_(T,'M',p.st+p.mi);
 const[a0,a1]=PAUSE[p.st]||[3,6];p.ms=s;p.mg=g;p.mFin=T+d;p.mProch=p.mFin+rd(a0,a1);p.mi=(p.mi+1)%L.length;p.mn++;return 1}
function quitte(p,t){p.g.gain.setTargetAtTime(0,t,.05);if(p.mg){p.mg.gain.cancelScheduledValues(t);p.mg.gain.setTargetAtTime(0,t,.05);try{p.ms.stop(t+.4)}catch{}}for(const a of p.amb){a.g.gain.cancelScheduledValues(t);a.g.gain.setTargetAtTime(0,t,.08);try{a.s.stop(t+.6)}catch{}}}
function section(p,bar){const r=p.r;if(bar==0)return;if(p.st=='jingle'&&bar<4){p.sect='lit';return}let s;do s=p.pick(SECT[p.st]);while(s==p.sect&&s!='lit'&&s!='fond'&&SECT[p.st].length>1);p.sect=s;
 // à chaque reprise le motif change un peu ; la musique de danse module parfois
 const m=p.pick([p.A,p.Bm,p.Cm]),i=1+(r()*6|0);m[i]=r()<.25?null:cl((m[i]??m[i-1]??2)+p.pick([-2,-1,1,2]),-3,8);if(p.st=='musique'&&s=='A'&&r()<.3)p.ton+=p.pick([2,-2,3]);if(r()<.2)p.lead=p.pick(['pluck','piano','lead'])}
function pas(c,p){const sd=60/p.bpm/4,i=p.pas%16,bar=p.pas/16|0,cd=p.ch[bar%4],r=p.r,M=p.g,t=p.nextT+(i%2?p.sw*sd:0);
 if(i==0&&bar%4==0)section(p,bar);const S=p.sect,mo=[p.A,p.A,p.Bm,p.Cm][bar%4],acc=(v,d,o=0)=>{for(const k of[0,2,4])I.nappe(c,M,t,deg(p,cd+k,o),d,v)};
 const mel=(ins,v,o=1)=>{if(i%2)return;const m=mo[i/2];if(m==null)return;const lg=mo[i/2+1]===null?4:2,n=deg(p,cd+m,o);I[ins](c,M,t,n,sd*lg*.92,v);note_(t,'m',n)};
 if(p.st=='jingle'){
  if(S=='indicatif'&&bar<2){mel('cuivre',.2);if(i%8==0){I.kick(c,M,t,.2);I.basse(c,M,t,deg(p,cd,-1),sd*3,.15)}if(i%2==0)I.charley(c,M,t,.03);if(i==0||i==6||i==12)for(const k of[0,2,4])I.pluck(c,M,t,deg(p,cd+k,0),sd*2,.05)}
  else if(S=='indicatif'){if(i==0&&bar==2){acc(.05,sd*30);I.piano(c,M,t,deg(p,cd+4,1),sd*8,.1)}}
  else if(S!='rien'){if(i==0&&bar%2==0)acc(S=='nappe'?.05:.032,sd*30);if(S!='nappe'){if(i==0||i==10)I.basse(c,M,t,deg(p,cd,-1),sd*3,.1);if(i%4==2)I.charley(c,M,t,.014)}if(S=='theme')mel(p.lead,.085)}}
 else if(p.st=='musique'){const plein=S!='pont';
  if(plein&&(i%4==0||i==14&&bar%4==3))I.kick(c,M,t,.24);if(plein&&(i==4||i==12)&&(S!='intro'||bar>0))I.caisse(c,M,t,.11);if(i%2==0)I.charley(c,M,t,S=='pont'?.014:.026,S=='C'&&i%8==6);
  if(plein&&S!='intro'&&p.bp[i])I.basse(c,M,t,deg(p,cd,i%8==6?0:-1),sd*1.6,.15);
  if((S=='B'||S=='C')&&p.sp[i])for(const k of[0,2,4])I.pluck(c,M,t,deg(p,cd+k,0),sd*1.4,.04);
  if(S=='C')mel('lead',.11,p.oct);if(S=='pont'){if(i==0)acc(.045,sd*15);mel('piano',.08)}}
 else if(p.st=='drame'){
  if(i==0&&bar%2==0&&S!='vide')acc(S=='tension'?.07:.055,sd*30,-1);
  if(S=='piano'&&i%4==0){const m=p.A[(i/4+(bar%2)*4)%8];if(m!=null&&r()<.8){const n=deg(p,cd+m,1);I.piano(c,M,t,n,sd*7,.1);note_(t,'m',n)}}
  if(S=='tension'){if(i%8==0)I.basse(c,M,t,deg(p,cd,-2),sd*6,.13);if(i%4==2&&r()<.7)I.piano(c,M,t,deg(p,cd+(i%8==2?4:5),1),sd*3,.05)}
  if(S=='vide'&&i==0&&r()<.5)I.piano(c,M,t,deg(p,cd,-1),sd*14,.1)}
 else if(p.st=='calme'){
  if(S=='phrase'&&i%4==0){const m=mo[(i/4+(bar%2)*4)%8];if(m!=null&&r()<.75){const n=deg(p,m,1);I.kali(c,M,t+r()*.03,n,1,.11);note_(t,'m',n)}}
  if(i==0&&bar%4==0&&S!='vide')for(const k of[0,4])I.nappe(c,M,t,deg(p,k,0),sd*60,.028)}
 else if(p.st=='foule'){
  if(S=='orgue'&&bar%4<2&&[0,3,6,8,10,12].includes(i)){const m=p.A[[0,3,6,8,10,12].indexOf(i)]??0,n=deg(p,cd+m,1);I.orgue(c,M,t,n,sd*(i==12?3:1.6),.055);note_(t,'m',n)}
  if((S=='claps'||S=='orgue'&&bar%4>=2)&&(i%4==0||i==10))I.clap(c,M,t,.05)}
 p.pas++;p.nextT+=sd}

// ---- petits évènements d'ambiance, espacés, jamais deux fois pareils
function ambiance(c,t,p){if(t<p.ev)return;const A=B.amb,T=t+.08;for(const a of p.amb)a.g.gain.setTargetAtTime(a.v*rd(.55,1.35),t,1.6);
 if(p.enr&&p.st!='foule'){p.ev=t+rd(3,7);return}
 if(p.st=='calme'){p.ev=t+rd(1.6,6);if(Math.random()<.7){const n=2+(Math.random()*5|0),f=rd(2600,4800),pas_=rd(.07,.13),des=Math.random()<.5;for(let k=0;k<n;k++){const g=c.createGain(),o=osc(c,'sine',f*(des?1-.04*k:1+.03*k),T+k*pas_,.1);o.frequency.exponentialRampToValueAtTime(f*rd(.8,1.3),T+k*pas_+.06);env(g,T+k*pas_,.008,.06,rd(.012,.03));o.connect(g).connect(A)}note_(T,'a','oiseau')}
  else{const g=c.createGain(),f=rd(700,1300),o=osc(c,'sine',f,T,.2);o.frequency.exponentialRampToValueAtTime(f*1.9,T+.07);env(g,T,.004,.14,.03);o.connect(g).connect(A);note_(T,'a','goutte')}}
 else if(p.st=='foule'){p.ev=t+rd(2.5,8);const q=Math.random();for(const a of p.amb){a.g.gain.setTargetAtTime(a.v*rd(1.5,2.3),T,.35);a.g.gain.setTargetAtTime(a.v,T+rd(.9,1.8),.7)}
  if(q<.3){const g=c.createGain(),f=rd(2000,2900),o=osc(c,'sine',f,T,.5);o.frequency.linearRampToValueAtTime(f*rd(1.15,1.4),T+.12);o.frequency.linearRampToValueAtTime(f*.9,T+.42);env(g,T,.03,.4,.018);o.connect(g).connect(A);note_(T,'a','sifflet')}
  else if(q<.6&&joue(c,A,T,'bravos',.5))note_(T,'a','bravos');else if(q<.6){const n=6+(Math.random()*8|0);for(let k=0;k<n;k++)I.clap(c,A,T+k*rd(.05,.09)+rd(0,.03),rd(.012,.03));note_(T,'a','bravos')}else note_(T,'a','houle')}
 else if(p.st=='drame'){p.ev=t+rd(6,14);const g=c.createGain();g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.16,T+.5);g.gain.linearRampToValueAtTime(0,T+2.6);souffle(c,T,2.8).connect(filt(c,'lowpass',rd(70,110),.8)).connect(g).connect(A);note_(T,'a','grondement')}
 else p.ev=t+3}

// ---- la parole : du charabia, mais dit comme une phrase
const VOY={a:[760,1320,2550],e:[470,1480,2500],E:[430,1950,2700],i:[290,2200,3000],o:[440,900,2500],u:[310,820,2300],y:[285,1750,2250],A:[640,1020,2500],O:[480,820,2500],I:[560,1480,2600]};
function syllabes(txt){const S=[],s=txt.toLowerCase().replace(/[éèêë]/g,'E').replace(/[àâ]/g,'a').replace(/[ùûü]/g,'u').replace(/ô/g,'o').replace(/[îï]/g,'i').replace(/ç/g,'s').replace(/œ/g,'e').replace(/’/g,"'");
 const V='aeiouyE',mots=s.split(/([\s,;:.!?…'-]+)/);
 for(let w=0;w<mots.length;w++){const m=mots[w];if(!m)continue;if(/^[\s,;:.!?…'-]+$/.test(m)){if(S.length){const d=S[S.length-1];if(/[,;:]/.test(m))d.pause=.13;else if(/[.…]/.test(m))d.pause=.2;if(/\?/.test(m))d.q=1;if(/!/.test(m))d.x=1;d.fin=1}continue}
  if(!/[a-zE]/.test(m)){if(/\d/.test(m))S.push({c:'n',v:'I',deb:1,fin:1});continue}
  let i=0,deb=1,cons='',n0=S.length;while(i<m.length){const ch=m[i];if(!V.includes(ch)){if(/[a-z]/.test(ch))cons+=ch;i++;continue}
   let v,l=1;const r3=m.substr(i,3),r2=m.substr(i,2),ap=m[i+2],ap3=m[i+3],nas=x=>x===undefined||!V.includes(x)&&x!='n'&&x!='m';
   if(r3=='eau'){v='o';l=3}else if(r3=='ain'&&nas(ap3)||r3=='ein'&&nas(ap3)){v='I';l=3}else if(r2=='ou'){v='u';l=2}else if(r2=='au'){v='o';l=2}else if(r2=='ai'||r2=='ei'){v='E';l=2}else if(r2=='eu'){v='e';l=2}else if(r2=='oi'){v='a';l=2}
   else if((r2=='an'||r2=='en'||r2=='am'||r2=='em')&&nas(ap)){v='A';l=2}else if((r2=='on'||r2=='om')&&nas(ap)){v='O';l=2}else if((r2=='in'||r2=='un'||r2=='im')&&nas(ap)){v='I';l=2}
   else v=ch=='u'?'y':ch=='y'?'i':ch;
   // le « e » muet en fin de mot ne fait pas une syllabe
   if(v=='e'&&l==1&&i==m.length-1&&S.length>n0){i++;continue}
   if(v=='e'&&l==1&&m.slice(i+1)=='s'&&S.length>n0){i+=2;continue}
   const k=cons.slice(-2),d=cons.slice(-1),c_=!cons?'':k=='ch'||d=='j'?'F':'sz'.includes(d)||d=='x'||d=='c'&&'eiE'.includes(ch)?'s':'fvh'.includes(d)?'f':'ptkcqbdg'.includes(d)?'p':'n';
   S.push({c:c_,v,deb,doux:'bdgvzj'.includes(d)?1:0});deb=0;cons='';i+=l}
  if(S.length>n0)S[S.length-1].fin=1}
 return S}
function tais(t){if(!vCur)return;const v=vCur;vCur=null;try{v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.025);for(const s of v.s)s.stop(t+.2)}catch{}}
// ---- les voix : réglées sur deux enregistrements modèles (hauteurs, mélodies, débit ; rien n'en est rejoué)
//   télé : médiane 153 Hz, prises de 0,5 à 3 s, 4,4 syllabes par seconde, mélodie en arche (jusqu'à 1,7 fois la médiane) puis chute ; un intervenant aigu vers 300 Hz
//   lui  : médiane 113 Hz (88 à 214), 3,8 syllabes par seconde, petites prises qui montent ; elle : même parler, plus haut, timbre clair
const PROFIL={lui:{f0:113,fs:.94,clair:.3,ds:.19,monte:.5,expr:1.3,souffle:.5,sim:1},elle:{f0:204,fs:1.17,clair:.9,ds:.18,monte:.45,expr:1.3,souffle:.9,sim:1}};
// ---- le charabia : une langue inventée, ronde et chantante. Le texte ne donne que la longueur, les pauses et le ton (question, exclamation) ;
//      les syllabes sont tirées au sort (toujours les mêmes pour une même réplique), groupées en petits mots accentués sur la dernière.
function charabia(S0,r){const n0=S0.length,n=n0<2?n0:cl(Math.round(n0*.72),2,10),S=[],CO=['','n','n','w','w','w','p','p','p','F','s','f'],VO=['a','a','o','u','i','E','e','A','O','a','o'],DI={a:['i','u'],o:['i'],E:['i'],u:['i','a'],e:['i']};
 let i=0,av='';while(i<n){const m=Math.min(n-i,1+(r()*3|0));for(let k=0;k<m;k++){let v=VO[r()*VO.length|0];if(v==av)v=VO[r()*VO.length|0];av=v;const c_=k==0&&i==0&&r()<.3?'':CO[r()*CO.length|0],s={c:c_,v,deb:k==0?1:0,doux:r()<.6?1:0};
   if(k==m-1){s.fin=1;s.acc=1;if(DI[v]&&r()<.35)s.v2=DI[v][r()*DI[v].length|0]}S.push(s)}i+=m}
 for(let k=0;k<n0;k++)if(S0[k].pause&&k<n0-1){const j=Math.min(n-2,Math.round(k/n0*n));if(j>=0){S[j].pause=S0[k].pause;S[j].fin=1}}
 const d=S[n-1],f=S0[n0-1];d.fin=1;if(f.q)d.q=1;if(S0.some(s=>s.x))d.x=1;return S}
function melodie(S,r,o){const n=S.length,q=S[n-1].q,x=S.some(s=>s.x),w=r(),forme=q?'monte':n<=3?(w<o.monte?'monte':w<.8?'descend':'plat'):w<.62?'arche':w<.85?'descend':w<.93?'plat':'monte';
 const E=o.expr*(x?1.3:1),up=.18+.3*r(),H=[];
 for(let i=0;i<n;i++){const u=n>1?i/(n-1):1;let b;
  if(forme=='arche'){const k=cl(u/up,0,1);b=u<up?1.08+.5*E*k*k*(3-2*k):1.08+.5*E-(.36+.5*E)*Math.pow((u-up)/(1-up),.8)}
  else if(forme=='descend')b=1+.3*E-(.26+.3*E)*Math.pow(u,.8);
  else if(forme=='monte')b=.92-.08*Math.sin(Math.PI*Math.min(1,u*1.5))+(q?.9:.6)*E*Math.pow(u,2.2);
  else b=1+.07*Math.sin(u*5+w*6);
  if(S[i].fin&&i<n-1)b*=1.08+.09*r();if(S[i].acc)b*=1.1+.08*r();           // fin de mot, la phrase continue : la voix remonte un peu
  H.push(cl(.86*b*(1+(r()-.5)*.09),.62,2))}
 return{H,forme,q,x}}
function parole(c,dst,t0,txt,o){const S0=syllabes(txt||'');if(!S0.length)return null;const r=alea(graine(txt)+(o.g|0)),S=o.sim?charabia(S0,r):S0,f0=o.f0,fs=o.fs,K=o.clair,n=S.length,{H,forme,q,x}=melodie(S,r,o);
 let pa=0;for(const s of S)pa+=s.pause||0;const ds=o.dur?cl((o.dur-pa-.1)/n,.1,.24):o.ds,amp=x?.85:.68;
 const g=c.createGain(),o_=c.createOscillator(),pente=filt(c,'lowpass',1600+3000*K,.3),og=c.createGain(),corps=filt(c,'lowpass',520,.5),cg=c.createGain(),nf=filt(c,'bandpass',3000,1.2),ng=c.createGain(),sf=filt(c,'bandpass',2600*fs,.8),sg=c.createGain(),nz=c.createBufferSource(),sortie=filt(c,'lowpass',3400+2600*K,.5),vib=c.createOscillator(),vg=c.createGain();
 const F=[[5,1],[8,.5+.3*K],[9,.2+.4*K]].map(([Q,a])=>{const f=filt(c,'bandpass',500,Q),h=c.createGain();h.gain.value=a;og.connect(f).connect(h).connect(sortie);return f});
 {const f=filt(c,'bandpass',3500*fs,6),h=c.createGain();h.gain.value=.06+.22*K;og.connect(f).connect(h).connect(sortie)}
 o_.type='sawtooth';og.gain.value=0;cg.gain.value=.16*(1-.5*K);ng.gain.value=0;sg.gain.value=0;g.gain.value=1;nz.buffer=o.nz;nz.loop=true;vib.frequency.value=4.6+r()*1.4;vg.gain.value=f0*.004;vib.connect(vg).connect(o_.frequency);
 o_.connect(pente).connect(og);og.connect(corps).connect(cg).connect(sortie);nz.connect(nf).connect(ng).connect(sortie);nz.connect(sf).connect(sg).connect(sortie);sortie.connect(g).connect(dst);
 let t=t0+.04;o_.frequency.setValueAtTime(f0*H[0]*.97,t);for(const f of F)f.frequency.setValueAtTime(500,t);
 for(let i=0;i<n;i++){const s=S[i],u=n>1?i/(n-1):1,fin=n-1-i,h=f0*H[i];
  let d=ds*(s.fin?1.12:1)*(s.acc?1.3:1)*(fin==0?1.3:1)*(.85+r()*.3),v0=t;
  if(s.c=='p'){og.gain.setTargetAtTime(0,t,.008);nf.frequency.setValueAtTime(s.doux?1400:2600,t);ng.gain.setValueAtTime(0,t+.03);ng.gain.linearRampToValueAtTime(s.doux?.05:.11,t+.036);ng.gain.linearRampToValueAtTime(0,t+.052);v0=t+.04}
  else if(s.c=='s'||s.c=='F'||s.c=='f'){og.gain.setTargetAtTime(s.doux?amp*.2:0,t,.01);nf.frequency.setValueAtTime(s.c=='s'?4300:s.c=='F'?2900:2000,t);ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(s.c=='f'?.05:.09,t+.02);ng.gain.linearRampToValueAtTime(0,t+.07);v0=t+.055}
  else if(s.c=='n'){og.gain.setTargetAtTime(amp*.3,t,.012);F[0].frequency.linearRampToValueAtTime(260*fs,t+.02);F[1].frequency.linearRampToValueAtTime(1250*fs,t+.02);v0=t+.045}
  else if(s.c=='w'){og.gain.setTargetAtTime(amp*.5,t,.012);F[0].frequency.linearRampToValueAtTime(310*fs,t+.02);F[1].frequency.linearRampToValueAtTime(780*fs,t+.02);v0=t+.05}
  const fo=VOY[s.v]||VOY.a,a=amp*(s.deb?1:.85)*(.9+r()*.2)*(1-.22*u)*(.8+.25*Math.min(1.4,H[i])),fn=Math.max(v0+.05,t+d);
  F.forEach((f,k)=>f.frequency.linearRampToValueAtTime(fo[k]*fs*(.96+r()*.08),v0+(s.c=='w'?.07:.035)));if(s.v2&&fn-v0>.12){const f2=VOY[s.v2];F.forEach((f,k)=>{f.frequency.setValueAtTime(fo[k]*fs,v0+(fn-v0)*.45);f.frequency.linearRampToValueAtTime(f2[k]*fs,fn-.02)})}
  o_.frequency.linearRampToValueAtTime(h,v0+.03);o_.frequency.linearRampToValueAtTime(h*(fin?.97:q||forme=="monte"?1.1:.88),fn);
  og.gain.setTargetAtTime(a,v0,.014);og.gain.setTargetAtTime(a*.6,fn-.03,.02);sg.gain.setTargetAtTime(a*.035*o.souffle,v0,.02);if(o.note)note_(v0,'v',s.v);
  t=fn;if(s.pause&&fin){og.gain.setTargetAtTime(0,t,.02);sg.gain.setTargetAtTime(0,t,.02);t+=s.pause}}
 og.gain.setTargetAtTime(0,t,.03);sg.gain.setTargetAtTime(0,t,.05);for(const s of[o_,nz,vib]){s.start(t0);s.stop(t+.3)}return{g,s:[o_,nz,vib],fin:t+.3,forme,H}}
// la télé : chaque intervenant garde sa voix tant que l'émission dure. Elle est tirée dans son registre (grave, homme, femme, aigu),
// de préférence une voix qui va au genre de l'émission et que personne d'autre n'y porte déjà ; sa hauteur la décale un peu.
const REG=[[140,105,['tvg','tvh','tva','tvk','tvt']],[230,185,['tvh','tvp','tvt','tva','tvg']],[320,275,['tvf','tvd','tvs','tvm','tvj']],[1e9,370,['tvc','tvj','tvk']]],
 GOUT={drame:['tvt','tvd','tvg'],calme:['tvg','tva','tvm','tvf'],jingle:['tvh','tvp','tvf','tvs'],foule:['tvp','tvh','tvs'],musique:['tvp','tvj','tvs']},VX={nom:null,m:{}};
function voixTele(nom,st,ha){if(VX.nom!==nom){VX.nom=nom;VX.m={}}const cle=Math.round(ha/6);if(VX.m[cle])return VX.m[cle];
 const S=window.SONS,[,centre,pool]=REG.find(x=>ha<x[0]),ok=pool.filter(k=>S&&S.v[k]);if(!ok.length)return null;
 const pris=Object.values(VX.m).map(v=>v[0]),libres=ok.filter(k=>!pris.includes(k)),L0=libres.length?libres:ok,pref=L0.filter(k=>(GOUT[st]||[]).includes(k)),L=[...L0,...pref,...pref],r=alea(graine(nom+'|'+cle));
 return VX.m[cle]=[L[r()*L.length|0],cl(1+(ha-centre)/900,.93,1.08)*(.98+.04*r())]}
function dit(c,t0,e){const ha=e.ha||180,w=voixTele(P?P.cle.split('|')[0]:'',P?P.st:'voix',ha);
 if(w){const[bq,tx]=w,dur=e.dur?e.dur-.25:cl(.3+syllabes(e.txt||'').length*.17,.5,6),va=t=>{const v=enreg(c,B.vx,t,e.txt,bq,dur-(t-t0),tx,GTV);if(v){vCur=v;note_(t,'v',bq)}return v};
  if(banque(c,bq)){if(va(t0))return}
  else if(EN.att['v'+bq]){const k=vCle;EN.att['v'+bq].then(()=>{if(C===c&&vCle===k&&!vCur&&EN.v[bq])va(Math.max(t0,c.currentTime))});return}}   // la voix arrive dès qu'elle est décodée
 const f0=cl(ha<150?ha:105+(ha-180)*.78,72,300),v=parole(c,B.vx,t0,e.txt,{f0,fs:cl(.9+(f0-100)/200*.3,.88,1.22),clair:cl((f0-90)/200,.15,.95),dur:e.dur||0,ds:.18,monte:.35,expr:1.3,souffle:.6,nz:B.nz,note:1,sim:1});if(v)vCur=v}
// les deux humains : parle(c,out,t,texte,'lui'|'elle',volume,étouffé) ; une seule prise à la fois par personne
const vH={};let nzH=null,cH=null;
function parle(c,out,t,txt,qui,vol=.5,etouffe=0){charge(c);if(cH!==c){cH=c;const m=c.sampleRate*2|0;nzH=c.createBuffer(1,m,c.sampleRate);const z=nzH.getChannelData(0);for(let i=0;i<m;i++)z[i]=Math.random()*2-1}
 const a=vH[qui];if(a&&a.fin>t){try{a.g.gain.cancelScheduledValues(t);a.g.gain.setTargetAtTime(0,t,.03);for(const s of a.s)s.stop(t+.25)}catch{}}
 const d=c.createGain(),hp=filt(c,'highpass',etouffe?120:90,.5);d.gain.value=vol;let fin=d;if(etouffe){const lp=filt(c,'lowpass',650,.5);d.connect(lp);fin=lp}fin.connect(hp).connect(out);
 const n=syllabes(txt||'').length,v=n?enreg(c,d,t+.05,txt,qui=='elle'?'elle':'lui',cl(.25+n*.17,.45,6),1,qui=='elle'?.6:1.05)||parole(c,d,t+.05,txt,{...PROFIL[qui]||PROFIL.lui,g:qui=='elle'?7:0,nz:nzH}):null;if(v)vH[qui]=v;return v}

// ---- bruitages : chacun a plusieurs façons d'être dit, et ne se répète pas coup sur coup
function bruit(c,out,t,k,v){charge(c);if(C!==c){C=c;B=branche(c,out);P=null}if(der[k]!=null&&t-der[k]<1.6)return;der[k]=t;const D=B.fx,T=t+.02,w=Math.random(),a=cl(v,0,1)*.9;note_(T,'b',k);if(joue(c,D,T,k,a))return;
 if(k=='boing'){const g=c.createGain(),f=rd(150,210),o=osc(c,'sine',f,T,.6),l=osc(c,'sine',rd(9,14),T,.6),lg=c.createGain();lg.gain.value=f*.25;l.connect(lg).connect(o.frequency);o.frequency.exponentialRampToValueAtTime(f*(w<.5?3.2:.45),T+.4);env(g,T,.005,.5,a*.22);o.connect(g).connect(D)}
 else if(k=='gong'){const f=rd(86,120);for(const[m,am,d]of[[1,1,2.4],[2.76,.5,1.6],[5.4,.25,.9],[8.93,.1,.5]]){const g=c.createGain();env(g,T,.004,d,a*.2*am);osc(c,'sine',f*m,T,d+.1).connect(g).connect(D)}}
 else if(k=='boum'){const g=c.createGain(),h=c.createGain(),o=osc(c,'sine',rd(70,95),T,.7);o.frequency.exponentialRampToValueAtTime(30,T+.45);env(g,T,.003,.55,a*.4);env(h,T,.002,rd(.3,.6),a*.3);o.connect(g).connect(D);souffle(c,T,.7).connect(filt(c,'lowpass',rd(220,420),.6)).connect(h).connect(D)}
 else if(k=='rire'){const n=4+(Math.random()*3|0);for(let j=0;j<n;j++){const f=rd(150,330),t1=T+rd(0,.25),m=4+(Math.random()*4|0),fo=VOY[w<.6?'a':'E'],g=c.createGain(),o=c.createOscillator(),lp=filt(c,'lowpass',3200,.5);o.type='sawtooth';g.gain.value=0;
   for(let i=0;i<m;i++){const q=t1+i*rd(.15,.19);o.frequency.setValueAtTime(f*(1.15-.06*i),q);g.gain.setTargetAtTime(a*.1*(1-.1*i),q,.012);g.gain.setTargetAtTime(0,q+.07,.02)}
   for(const[fr,Q,am]of[[fo[0],5,1],[fo[1],8,.5]]){const h=c.createGain();h.gain.value=am;o.connect(filt(c,'bandpass',fr*rd(.92,1.12),Q)).connect(h).connect(lp)}lp.connect(g).connect(D);o.start(t1);o.stop(t1+m*.2+.2)}}
 else if(k=='fanfare'){const b=57+(Math.random()*6|0),L=[[0,4,7,12],[0,0,7,4,12],[7,4,0,7,12]][Math.random()*3|0],d=rd(.1,.14);L.forEach((x,i)=>I.cuivre(c,D,T+i*d,b+x,i==L.length-1?.45:d*.85,a*.3))}
 else if(k=='siffle'){const g=c.createGain(),f=rd(1100,1500),o=osc(c,'sine',w<.5?f:f*.3,T,1),l=osc(c,'sine',6,T,1),lg=c.createGain();lg.gain.value=14;l.connect(lg).connect(o.frequency);o.frequency.exponentialRampToValueAtTime(w<.5?f*.22:f,T+rd(.5,.85));env(g,T,.03,.8,a*.14);o.connect(g).connect(D)}
 else if(k=='pouet'){const f=rd(250,340),n=w<.4?2:1;for(let i=0;i<n;i++){const g=c.createGain(),lp=filt(c,'lowpass',1500,2),o=osc(c,'sawtooth',f*(i?.8:1),T+i*.17,.25);o.frequency.exponentialRampToValueAtTime(f*(i?.8:1)*.62,T+i*.17+.2);env(g,T+i*.17,.01,.2,a*.2);o.connect(lp).connect(g).connect(D)}}
 else if(k=='zap'){const g=c.createGain(),o=osc(c,'triangle',rd(1300,2100),T,.25);o.frequency.exponentialRampToValueAtTime(rd(90,180),T+.16);env(g,T,.003,.16,a*.13);o.connect(g).connect(D)}}

// ---- à chaque image : volume, émission, parole, musique à venir
function tick(c,out,t,e){charge(c);if(C!==c){C=c;B=branche(c,out);P=null;vCur=null;vCle=null}
 const b=B.bus.gain;b.cancelScheduledValues(t);b.setTargetAtTime(cl(e.v,0,1),t,.1);b.setTargetAtTime(0,t+.45,.12);     // sans nouvelle de la télé, le son s'éteint tout seul
 const cle=e.nom+'|'+e.s;if(!P||P.cle!==cle){if(P)quitte(P,t);tais(t);vCle=null;P=compose(c,e.nom||'',e.s||'voix',t);note_(t,'e',cle)}
 const k=e.parle?e.parle.cle:null;if(k!==vCle){vCle=k;tais(t);if(k)dit(c,t,e.parle)}
 B.mus.gain.setTargetAtTime(e.parle?.42:1,t,.2);B.amb.gain.setTargetAtTime(e.parle?.75:1,t,.2);
 if(!musique(c,P,t)){if(P.nextT<t)P.nextT=t+.05;let n=0;while(P.nextT<t+.3&&n++<24)pas(c,P)}ambiance(c,t,P)}
return{tick,bruit,enreg:EN,essai:{enreg,banque,piste,voixTele,GTV},journal:J,syllabes,parle,melodie,PROFIL,get etat(){return P&&{st:P.st,sect:P.sect,bpm:P.bpm,ton:P.ton}}}};
