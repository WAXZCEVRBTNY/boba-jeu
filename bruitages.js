/* ============================================================================
   LES BRUITAGES DE BOBA
   Des enregistrements (sons-boba.js, faits avec ElevenLabs) à la place des souffles filtrés : la litière qu'elle gratte,
   les griffes, le verre qui casse, les objets qui se cognent (un son par matière), le corps qui heurte un meuble,
   l'atterrissage, la langue dans l'eau, la patte dans le bol. Sa voix n'est pas ici (voix.js) et n'y a pas sa place.
   Chaque son a plusieurs prises ; la même ne passe pas deux fois de suite, et la hauteur bouge un peu à chaque fois.
   BRUITS() rend { joue(c,out,t,nom,volume,{taux,lp}), boucle(c,out,t,voix,nom,volume,{taux,lp}), charge(c), etat }
   joue rend 1 si le son est parti, 0 sinon (pas encore décodé, fichier absent) : l'appelant garde alors son bruit d'avant.
   ============================================================================ */
window.BRUITS=function(){
const E={c:null,b:{}},der={},G={litiere:.55,griffe:.45,casse:.95,cogne:.8,atterrit:.55,lape:.4,plouf:.45,papier:.7,peluche:.8,feule:.5,
 renverse:.9,goutte:.55,gouttef:.5,filet:.8,sparquet:.9,stable:.85,svinyle:.8,spierre:.7,smou:.6,atterritmou:.6,atterritbois:.6,corpssol:.85,derape:.55,tic:.4,frotteparquet:.8,frottetable:.7,frottepoil:.75},V={};
function charge(c){const S=window.SONS_BOBA;if(E.c===c||!S)return;E.c=c;E.b={};
 for(const k in S)S[k].forEach((d,i)=>{const s=atob(d),u=new Uint8Array(s.length);for(let j=0;j<s.length;j++)u[j]=s.charCodeAt(j);
  c.decodeAudioData(u.buffer).then(b=>{if(E.c===c)(E.b[k]=E.b[k]||[])[i]=b}).catch(()=>{})})}
function joue(c,out,t,k,v,o){charge(c);const L=(E.b[k]||[]).filter(Boolean);if(!L.length||!(v>0))return 0;let i=Math.random()*L.length|0;if(L.length>1&&i==der[k])i=(i+1)%L.length;der[k]=i;
 const s=c.createBufferSource(),g=c.createGain();s.buffer=L[i];s.playbackRate.value=(o&&o.taux||1)*(.93+Math.random()*.14);g.gain.value=Math.min(1.2,v*(G[k]||1));
 if(o&&o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;f.Q.value=.5;s.connect(f).connect(g)}else s.connect(g);g.connect(out);s.start(t);return 1}
// une voix tenue (frottement, filet d'eau) : à rappeler à chaque image avec son volume ; elle se tait seule dès qu'on ne l'appelle plus.
// rend 0 si l'enregistrement manque : l'appelant garde alors son souffle d'avant
function boucle(c,out,t,n,k,g,o){charge(c);let v=V[n];if(v&&(v.c!==c||v.k!==k&&g>.002)){try{v.s.stop()}catch(e){}v=V[n]=null}
 if(!v){const L=(E.b[k]||[]).filter(Boolean);if(!L.length)return 0;if(!(g>.002))return 1;const s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();s.buffer=L[Math.random()*L.length|0];s.loop=true;s.loopStart=.06;s.loopEnd=s.buffer.duration-.06;
  f.type='lowpass';f.Q.value=.5;f.frequency.value=o&&o.lp||16000;a.gain.value=0;s.playbackRate.value=o&&o.taux||1;s.connect(f).connect(a).connect(out);s.start(t,.06+Math.random()*(s.buffer.duration-.3));v=V[n]={s,f,a,c,k,z:0}}
 const p=v.a.gain;p.cancelScheduledValues(t);p.setTargetAtTime(Math.min(1.2,Math.max(0,g)*(G[k]||1)),t,.04);p.setTargetAtTime(0,t+.16,.07);v.s.playbackRate.setTargetAtTime(o&&o.taux||1,t,.06);v.f.frequency.setTargetAtTime(o&&o.lp||16000,t,.06);
 if(g<.002){if(++v.z>150){try{v.s.stop(t+.5)}catch(e){}V[n]=null}}else v.z=0;return 1}
return{joue,boucle,charge,etat:E}};
