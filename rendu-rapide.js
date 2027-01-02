// Rendu rapide : six changements d'affichage posés par-dessus le jeu, chacun avec son réglage (fabriqué par outils/pas_graphique.py).
//   poi : poils dessinés du dessus vers le dessous, et le chat avant le décor : la carte écarte ce qui est caché avant de le calculer
//   av  : image en avance, le jeu prépare la suivante pendant que la carte graphique finit la précédente
//   tex : images compressées, fabriquées par la carte graphique de l'appareil
//   omb : ombres allégées, une seule mémoire par lampe au lieu de deux
//   lam : lampes calculées seulement là où elles éclairent
//   for : nouveau format des formes, triangles choisis image par image et sommets compacts
// Tout éteint, le jeu dessine avec les mêmes programmes graphiques que la version en ligne (seule la lecture des ombres passe par un réglage, à coût égal).
// Les lampes et les formes ont leurs propres variantes de programmes, fabriquées à la demande : la référence ne traîne aucun code en attente.
(()=>{'use strict';
const E=window.RAPIDE={on:{av:0,poi:0,tex:0,omb:0,lam:0,for:0},pret:{av:1,poi:1,tex:0,omb:1,lam:1,for:0},fige:1,pause:0,J:null,infos:{}};
const pn=()=>performance.now(),souffle=()=>new Promise(r=>setTimeout(r,0));
// laisse la main au navigateur quand un calcul dure : évite de figer la page
const pauses=()=>{let t=pn();return async()=>{if(pn()-t>14){await souffle();t=pn()}}};
let THREE,ren,gl,P,sm;

/* ---------- Réglages lus par tous les programmes : une tranche de 256 octets par forme, la tranche 0 laisse tout tel quel ---------- */
const PAS=256,NMAX=900,bloc=new ArrayBuffer(PAS*NMAX),bF=new Float32Array(bloc);let ubo=null,nTr=1;
const BLOC='layout(std140) uniform Ess{highp vec4 essU;highp vec4 essP;highp vec4 essO;highp vec4 essT;};\n';
const DEB=[255/256,255/65536,255/16777216,1/16777216];                                            // lecture d'une profondeur rangée en couleur, comme three.js
const tranche=(i,q)=>{const o=i*64;bF.set(E.on.omb?[1,0,0,0]:DEB,o);bF.set(q||[1,1,1,0, 0,0,0,0, 1,1,0,0],o+4)};
const envoieBloc=()=>{for(let i=0;i<nTr;i++)bF.set(E.on.omb?[1,0,0,0]:DEB,i*64);
 gl.bindBuffer(gl.UNIFORM_BUFFER,ubo);gl.bufferData(gl.UNIFORM_BUFFER,bF,gl.STATIC_DRAW,0,nTr*PAS/4);gl.bindBufferRange(gl.UNIFORM_BUFFER,0,ubo,0,64);pose_=0};
let pose_=0;const pose=i=>{if(i!==pose_){pose_=i;gl.bindBufferRange(gl.UNIFORM_BUFFER,0,ubo,i*PAS,64)}};

/* ---------- Programmes ---------- */
const ferme=(s,i)=>{let n=0;for(;i<s.length;i++){if(s[i]=='(')n++;else if(s[i]==')'&&!--n)return i}return -1};
// une lampe éteinte, ou derrière la surface, n'est plus calculée ; son ombre n'est plus lue
const lampes=s=>{
 if(!/getPointLightInfo\( pointLight, geometryPosition/.test(s)||!/#define RE_Direct\s/.test(s)||/RE_Direct_Lambert/.test(s))return s;
 const seuil=/#define RE_Direct RE_Poil/.test(s)?'-.28':/vec3 wp_=vec3/.test(s)?'-.13':'0.';     // poils et tissus : éclairés un peu au-delà du bord
 const tete=`#ifdef USE_CLEARCOAT
#define essV_(d) (max(d.color.r,max(d.color.g,d.color.b))>0.&&(dot(geometryNormal,d.direction)>${seuil}||dot(geometryClearcoatNormal,d.direction)>0.))
#else
#define essV_(d) (max(d.color.r,max(d.color.g,d.color.b))>0.&&dot(geometryNormal,d.direction)>${seuil})
#endif
`;
 for(const nom of['directionalShadowMap','spotShadowMap']){if(nom=='spotShadowMap'&&/\bomF\b/.test(s))continue;const m=new RegExp('\\( directLight\\.visible && receiveShadow \\) \\? getShadow\\( '+nom).exec(s);if(!m)continue;
  const a=m.index,q=s.indexOf('getShadow(',a),f=ferme(s,q+9);s=s.slice(0,a)+`( directLight.visible && receiveShadow && essV_(directLight) ) ? ${s.slice(q,f+1)}`+s.slice(f+1)}
 const appel='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
 for(let i=0;i<16;i++){const a=s.indexOf(`pointLight = pointLights[ ${i} ];`);if(a<0)break;const b=s.indexOf(appel,a),c=`pointLights[${i}].color`;if(b<0)break;
  s=s.slice(0,a)+`if(max(${c}.r,max(${c}.g,${c}.b))>0.){\n${s.slice(a,b)}\nif(essV_(directLight)){${appel}}\n}\n`+s.slice(b+appel.length)}
 for(const t of['spotLight = spotLights[ 0 ];','directionalLight = directionalLights[ 0 ];']){const a=s.indexOf(t),b=a<0?-1:s.indexOf(appel,a);if(b<0)continue;s=s.slice(0,b)+`if(essV_(directLight)){${appel}}`+s.slice(b+appel.length)}
 const m=s.search(/void\s+main\s*\(\s*\)/);E.infos.lampes=(E.infos.lampes||0)+1;return s.slice(0,m)+tete+s.slice(m)};
// la profondeur est lue par essU : rangée en quatre couleurs (jeu actuel) ou telle quelle (ombres allégées)
const ombres=s=>{const n=s.length;s=s.replaceAll('unpackRGBAToDepth( texture2D( depths, uv ) )','dot(texture2D( depths, uv ),essU)').replaceAll('unpackRGBAToDepth(textureLod(shadowMap,c.xy+o,0.))','dot(textureLod(shadowMap,c.xy+o,0.),essU)');if(s.length!=n)E.infos.ombres=(E.infos.ombres||0)+1;return s};
// sommets compacts : position, normale, image et couleur sont dépliées au vol ; la tranche 0 les rend inchangées
const sommets=s=>{const ty=n=>{const L=[...s.matchAll(new RegExp('\\b(?:attribute|in)\\s+(?:(?:high|medium|low)p\\s+)?(vec[234])\\s+'+n+'\\s*;','g'))];return L.length?L[L.length-1][1]:null};
 if(ty('position')!='vec3')return s;let d='',f='#define position (position*essP.xyz+essO.xyz)\n';
 if(ty('normal')=='vec3'){d+='vec3 essN_(vec3 v_){if(essP.w<.5)return v_;vec3 n_=vec3(v_.xy,1.-abs(v_.x)-abs(v_.y));float t_=max(-n_.z,0.);n_.x+=n_.x>=0.?-t_:t_;n_.y+=n_.y>=0.?-t_:t_;return normalize(n_);}\n';f+='#define normal essN_(normal)\n'}
 if(ty('uv')=='vec2')f+='#define uv (uv*essT.xy+essT.zw)\n';
 const c=/#define USE_COLOR_ALPHA\b/.test(s)?'vec4':/#define USE_COLOR\b/.test(s)?'vec3':/USE_COLOR/.test(s)?null:ty('color');if(c=='vec3'||c=='vec4'){d+=c+' essC_('+c+' v_){if(essO.w>0.)v_.rgb*=v_.rgb*essO.w;return v_;}\n';f+='#define color essC_(color)\n'}
 return s.replace(/void\s+main\s*\(\s*(void)?\s*\)\s*\{/,q=>{E.infos.sommets=(E.infos.sommets||0)+1;return d+f+q})};
const decore=(s,t)=>{const k='#define HIGH_PRECISION\n',i=s.indexOf(k);return t===s?s:i<0?s:t.includes(BLOC)?t:t.slice(0,i+k.length)+BLOC+t.slice(i+k.length)};
const deSommets=s=>/\b(attribute|in)\s+(?:(?:high|medium|low)p\s+)?vec3\s+position\s*;/.test(s);
// le programme du jeu, tel quel sauf la lecture des ombres
const dOrigine=s=>deSommets(s)?s:decore(s,ombres(s));

/* ---------- Variantes : 1 = lampes, 2 = formes, 4 = poils ; elles se combinent. Chacune garde ses propres adresses de réglages ---------- */
const textes=new WeakMap(),liens=new WeakMap(),VA=new Map(),parG=new WeakMap();let so,att,enJ=0,util=null,nCo=null;
const arbre=u=>{const r={};for(const x of u.seq)r[x.id]=x.seq?arbre(x):{addr:x.addr,cache:x.cache};return r};
const greffe=(u,r)=>{for(const x of u.seq){const w=r&&r[x.id];if(x.seq)greffe(x,w);else{x.addr=w?w.addr:null;x.cache=w?w.cache:[]}}};
const fiche=p=>{let e=VA.get(p);if(!e){VA.set(p,e={p,src:liens.get(p.program),v:[{g:p.program,pret:1,r:arbre(p.getUniforms())}],m:0,f:0});parG.set(p.program,p)}return e};
// une fourrure est une pile de couches percées. Le jeu les dessine de la peau vers la pointe : chaque couche recouvre la précédente, calculée pour rien.
// Ici la couche numéro i devient la couche n-1-i ; les mêmes couches sont dessinées, la profondeur garde la même, l'image ne change pas
const couches=(s,v)=>v?s.replace(/\bgl_InstanceID\b/g,'(essN-gl_InstanceID)').replace(/void\s+main\s*\(\s*(void)?\s*\)\s*\{/,q=>'uniform int essN;\n'+q):s;
// ce que chaque changement apporte à ce programme
const utiles=e=>e.u??=(lampes(e.src[1])!==e.src[1]?1:0)|(sommets(e.src[0])!==e.src[0]?2:0)|(/\bgl_InstanceID\b/.test(e.src[0].replace(/#ifdef USE_INSTANCING_MORPH[\s\S]*?#endif/g,''))?4:0);
// lance la fabrication d'une variante, sans l'attendre
const variante=(p,k)=>{const e=fiche(p);if(e.v[k])return e.v[k];if(!e.src||e.src.length!=2)return e.v[k]=e.v[0];const[a,b]=e.src,u=utiles(e);if((k&u)!=k)return e.v[k]=variante(p,k&u);const v=couches(k&2?decore(a,sommets(a)):a,k&4),f=k&1?decore(b,lampes(b)):b;
 const g=gl.createProgram(),hs=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([t,s])=>{const h=gl.createShader(t);so.call(gl,h,s);gl.compileShader(h);att.call(gl,g,h);return h}),A=p.getAttributes();
 for(const n in A)if(A[n].location>=0)gl.bindAttribLocation(g,A[n].location,n);gl.linkProgram(g);parG.set(g,p);E.infos.variantes=(E.infos.variantes||0)+1;return e.v[k]={g,hs,pret:0}};
const termine=(p,V)=>{if(V.pret)return;if(!gl.getProgramParameter(V.g,gl.LINK_STATUS))throw Object.assign(Error('programme refusé : '+(gl.getProgramInfoLog(V.g)||gl.getShaderInfoLog(V.hs[0])||gl.getShaderInfoLog(V.hs[1])||'').trim().slice(0,160)),{refus:1});
 for(const h of V.hs)gl.deleteShader(h);V.hs=null;V.r=arbre(new(p.getUniforms().constructor)(gl,V.g));V.n=gl.getUniformLocation(V.g,'essN');V.pret=1};
const installe=(e,k)=>{const V=variante(e.p,k);termine(e.p,V);if(e.v[e.m]!==V){greffe(e.p.getUniforms(),V.r);e.p.program=V.g}e.m=k};
// appelé par three.js à chaque changement de programme : met en place la variante voulue
const choisitProg=function(g){nCo=null;let p=parG.get(g);if(!p){if(!E.on.lam&&!E.on.for&&!E.on.poi)return util.call(this,g);p=ren.info.programs.find(x=>x.program===g);if(!p)return util.call(this,g)}
 const e=fiche(p);if(enJ&&!e.f)e.f=1;let k=(E.on.lam?1:0)|(E.on.for&&e.f?2:0)|(E.on.poi?4:0);if(k!==e.m&&!variante(p,k).vue){if(quota<=0&&!(enJ&&k&2&&!(e.m&2)))k=e.m;else quota--}if(k!==e.m)installe(e,k);e.v[k].vue=1;const z=util.call(this,p.program);nCo=e.v[k].n||null;return z};let quota=1e9;
// fabrique d'avance les variantes d'une liste de programmes : [programme, sert aux formes]
E.prepareProg=async(L,k,dit)=>{const ext=gl.getExtension('KHR_parallel_shader_compile'),A=[],attend=pauses();let i=0;for(const[p,f]of L){const e=fiche(p);if(f)e.f=1;const q=(k&1)|(k&2&&e.f?2:0)|k&4;if(q){const V=variante(p,q);if(!V.pret)A.push([p,V])}await attend();if(!ext){for(const[p,V]of A.splice(0))termine(p,V);dit?.(++i/L.length)}}
 const n=A.length;let tours=0;while(A.length){for(let j=A.length;j--;)if(gl.getProgramParameter(A[j][1].g,ext.COMPLETION_STATUS_KHR)){termine(...A[j]);A.splice(j,1);await attend()}dit?.(1-A.length/n);if(A.length)await new Promise(r=>setTimeout(r,30));if(++tours>4000)throw Error('les programmes graphiques mettent trop de temps')}};
// programmes employés par une image (et s'ils dessinent des formes) ; puis ceux de tout l'appartement
E.employes=()=>{const L=new Map(),a=ren.renderBufferDirect;ren.renderBufferDirect=function(c,sc,g,m,o,gr){const r=a.apply(ren,arguments),p=P.get(m).currentProgram;if(p)L.set(p,L.get(p)||FO.has(g));return r};return()=>{ren.renderBufferDirect=a;return[...L]}};
E.tousProg=()=>{const fin=E.employes();try{E.J.first=1;E.image();E.J.render()}finally{var L=new Map(fin())}E.J.scene.traverse(x=>{if(x.material)for(const m of[].concat(x.material))for(const p of P.get(m).programs?.values()||[])L.set(p,L.get(p)||!!x.isMesh&&FO.has(x.geometry))});return[...L]};

/* ---------- Ombres allégées : la profondeur de la carte est lue directement, sa copie en couleur disparaît ---------- */
const cartes=new WeakMap();
const carteLegere=s=>{const w=s.mapSize.x*s.getFrameExtents().x,h=s.mapSize.y*s.getFrameExtents().y,d=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;
 const r=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthTexture:d});ren.initRenderTarget(r);
 const c=P.get(r.texture);ren.state.bindFramebuffer(gl.FRAMEBUFFER,P.get(r).__webglFramebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE;ren.state.bindFramebuffer(gl.FRAMEBUFFER,null);if(!ok){r.dispose();throw Error('ombres allégées refusées par cet appareil')}
 gl.deleteTexture(c.__webglTexture);c.__webglTexture=P.get(d).__webglTexture;s.camera.updateProjectionMatrix();return r};
const range=s=>{let e=cartes.get(s);if(!e)cartes.set(s,e={c:null,l:null});
 if(s.map===null){e.c?.dispose();e.l?.dispose();e.c=e.l=null}                                      // le jeu l'a jetée (changement de taille)
 else if(s.map!==e.c&&s.map!==e.l)e.c=s.map;                                                       // three.js vient de la créer
 if(E.on.omb){if(!e.l)e.l=carteLegere(s);if(s.map!==e.l){s.map=e.l;s.needsUpdate=sm.needsUpdate=true}}
 else if(s.map!==e.c){s.map=e.c;s.needsUpdate=sm.needsUpdate=true}};

/* ---------- Images compressées ---------- */
let tab=[],enc=null;
const usages=()=>{const U=new Map(),vus=new Set(),note=(t,u)=>{if(t&&t.isTexture){let e=U.get(t);if(!e)U.set(t,e=new Set());e.add(u)}};
 E.J.scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material)){if(vus.has(m))continue;vus.add(m);for(const k in m)note(m[k],k);for(const u of[m.uniforms,P.get(m)?.uniforms])for(const k in u||{})note(u[k]?.value,k)}});return U};
const PLANS=[['astc',{couleur:'astc-rgb',alpha:'astc-rgba',lum2:'eac-rg'}],['etc2',{couleur:'etc2-rgb',alpha:'etc2-rgba',lum2:'eac-rg'}],['bc',{couleur:'bc7-rgb',alpha:'bc7-rgba',lum2:'bc5'}]];
const PARAM=[0x2801,0x2800,0x2802,0x2803,0x84FE];                                                  // filtres, répétition, finesse de biais
E.prepareTex=async dit=>{
 if(E.pret.tex)return;enc=window.creeEncodeur(gl);const plan=PLANS.find(([,p])=>enc.dispo[p.couleur]);if(!plan)throw Error('cet appareil ne lit aucun format d’image compressée');
 const[fam,pl]=plan,U=usages(),par=new Map(),attend=pauses();E.infos.famille=fam;
 for(const[t,u]of U){const g=P.get(t).__webglTexture,im=t.image;if(!g||!im||!im.width||t.isRenderTargetTexture||t.isCompressedTexture||t.isCubeTexture||t.isData3DTexture||t.isDataArrayTexture||t.isDepthTexture||t.type!=THREE.UnsignedByteType||t.format!=THREE.RGBAFormat)continue;
  let e=par.get(g);if(!e)par.set(g,e={g,ts:[],u:new Set(),w:im.width,h:im.height,srgb:t.colorSpace==THREE.SRGBColorSpace,mip:t.generateMipmaps||(t.mipmaps?.length||0)>1,canvas:0});e.ts.push(t);for(const x of u)e.u.add(x);if(t.isCanvasTexture)e.canvas=1}
 let i=0,laisse=0;const T=[...par.values()];
 for(const e of T){dit?.(i++/T.length);await attend();const u=[...e.u],L=Math.max(e.w,e.h);if(L<=64||u.some(x=>['lm','br','al','sm','c','pT','t2D','mo'].includes(x))){laisse++;continue}
  const n=e.mip?Math.floor(Math.log2(L))+1:1,bind=x=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x)},regle=p=>{for(const[k,v]of p)k==0x84FE?gl.texParameterf(gl.TEXTURE_2D,k,v):gl.texParameteri(gl.TEXTURE_2D,k,v)};
  ren.resetState();bind(e.g);const pa=PARAM.map(k=>[k,gl.getTexParameter(gl.TEXTURE_2D,k)]).filter(x=>x[1]!=null);let cl=null;
  if(u.includes('ls'))cl='lum2';
  else if(!e.srgb)cl=u.length&&u.every(x=>x=='bumpMap')?'hauteur':null;
  else{let k=0;while(Math.max(e.w>>k,e.h>>k)>256&&k<n-1)k++;const p=enc.relit(e.g,{w:e.w,h:e.h,niveau:k,srgb:true});let a=255;for(let j=3;j<p.length;j+=4)if(p[j]<a)a=p[j];cl=a<250?'alpha':'couleur'}
  const f=pl[cl];if(!cl||cl!='hauteur'&&!enc.dispo[f]||fam=='bc'&&cl!='hauteur'&&(e.w%4||e.h%4)){bind(e.g);regle(pa);laisse++;continue}
  const r=cl=='hauteur'?enc.seul(e.g,{w:e.w,h:e.h,niveaux:n}):enc.encode(e.g,{w:e.w,h:e.h,niveaux:n,srgb:e.srgb,format:f});
  bind(e.g);regle(pa);bind(r.tex);regle(pa);if(n>1)gl.texParameteri(gl.TEXTURE_2D,0x813D,n-1);
  let o=0;for(let q=0;q<n;q++)o+=Math.max(1,e.w>>q)*Math.max(1,e.h>>q)*4;tab.push({g:e.g,c:r.tex,ts:e.ts,v:e.ts.map(t=>t.version),o,oc:r.octets,cl,w:e.w,h:e.h,canvas:e.canvas,u:u.join()})}
 enc.vide();ren.resetState();E.pret.tex=1;const a=tab.reduce((s,e)=>s+e.o,0),b=tab.reduce((s,e)=>s+e.oc,0);Object.assign(E.infos,{images:tab.length,imagesLaissees:laisse,imagesMo:[a/1048576,b/1048576]});E.tab=tab};
const branche=(e,v)=>{for(const t of e.ts){const p=P.get(t);if(p.__webglTexture===e.g||p.__webglTexture===e.c)p.__webglTexture=v?e.c:e.g}};
// une image que le jeu repeint (réveil, vitre de la cour…) reprend sa version d'origine pour de bon
const surveille=()=>{for(let i=tab.length;i--;){const e=tab[i];for(let k=0;k<e.ts.length;k++)if(e.ts[k].version!==e.v[k]){branche(e,0);gl.deleteTexture(e.c);tab.splice(i,1);E.infos.imagesRepeintes=(E.infos.imagesRepeintes||0)+1;break}}};

/* ---------- Nouveau format des formes ---------- */
// choix des grappes : une grappe est dessinée si l'erreur de son groupe, vue à l'écran, dépasse un point ET si celle du groupe d'où elle vient ne le dépasse pas
const mul=(a,b,r)=>{for(let c=0;c<4;c++)for(let l=0;l<4;l++)r[c*4+l]=a[l]*b[c*4]+a[4+l]*b[c*4+1]+a[8+l]*b[c*4+2]+a[12+l]*b[c*4+3];return r};
const echelle=m=>Math.sqrt(Math.max(m[0]*m[0]+m[1]*m[1]+m[2]*m[2],m[4]*m[4]+m[5]*m[5]+m[6]*m[6],m[8]*m[8]+m[9]*m[9]+m[10]*m[10]));
const vueDe=(c,w,h,pres)=>{const p=c.projectionMatrix.elements,persp=Math.abs(p[11]+1)<1e-6,p0=Math.abs(p[0]),p5=Math.abs(p[5]);return{p0,p5,V:c.matrixWorldInverse.elements,persp,P:Math.max(p0*w/2,p5*h/2),near:pres||(persp?Math.abs(p[14]/(p[10]-1)):0),cos:persp?1/Math.sqrt(1+1/p0**2+1/p5**2):1,nx:persp?Math.sqrt(1+p0*p0):1,ny:persp?Math.sqrt(1+p5*p5):1,jx:persp?1+Math.abs(p[8]):1+Math.abs(p[12]),jy:persp?1+Math.abs(p[9]):1+Math.abs(p[13])}};
const eg=new Float32Array(1<<14),li=new Uint32Array(1<<16),vu=new Uint8Array(1<<16),MV=new Float64Array(16);
// distance prudente d'une forme déformée (chat, humains) : centre de sa boîte, rayon élargi
const distance=(H,M,v)=>{const b=H.boite,x=(b[0]+b[3])/2,y=(b[1]+b[4])/2,z=(b[2]+b[5])/2,ra=Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2])/2*1.6;mul(v.V,M,MV);const s=echelle(M),a=MV[0]*x+MV[4]*y+MV[8]*z+MV[12],c=MV[1]*x+MV[5]*y+MV[9]*z+MV[13],d=MV[2]*x+MV[6]*y+MV[10]*z+MV[14];return Math.max(v.near,-d-ra*s,(Math.hypot(a,c,d)-ra*s)*v.cos)};
const centre=new Float64Array(4);
// point de vue (ou direction du regard, pour le soleil) dans le repère de la forme : inverse de la matrice, colonne par colonne
const oeil=ortho=>{const m=MV,a=m[0],b=m[1],c=m[2],e=m[4],f=m[5],g=m[6],i=m[8],j=m[9],k=m[10],n=m[12],o=m[13],p=m[14],A=f*k-g*j,B=g*i-e*k,C=e*j-f*i,D=c*j-b*k,F=a*k-c*i,G=b*i-a*j,H=b*g-c*f,I=c*e-a*g,J=a*f-b*e,t=1/(a*A+b*B+c*C);
 if(ortho){const x=-C*t,y=-G*t,z=-J*t,h=1/Math.sqrt(x*x+y*y+z*z);centre[0]=x*h;centre[1]=y*h;centre[2]=z*h}else{centre[0]=-(A*n+B*o+C*p)*t;centre[1]=-(D*n+F*o+G*p)*t;centre[2]=-(H*n+I*o+J*p)*t}};
const choix={n:0,ix:0};
// Ms : matrices de la forme (une par exemplaire), prises à partir de la case m0
const choisit=(H,Ms,m0,nM,v,o)=>{const{g:Cg,ref:Cr,nb:Cn,s:Bs,k:Bk,gs,ge,nc:nC,ng:nG}=H,{persp,near,cos,p0,p5,nx,ny,jx,jy}=v,{champ,cone}=o,multi=nM>1,mar=o.marge,sg=o.dos?-1:1,bm=mar?.1:0;let n=0,tri=0;
 if(multi){eg.fill(0,0,nG);if(champ)vu.fill(0,0,nC)}
 for(let q=0;q<nM;q++){const M=Ms[m0+q];mul(v.V,M,MV);const s=echelle(M),K=v.P*s,a0=MV[0],a1=MV[1],a2=-MV[2],a4=MV[4],a5=MV[5],a6=-MV[6],a8=MV[8],a9=MV[9],a10=-MV[10],a12=MV[12],a13=MV[13],a14=-MV[14];
  if(!persp||o.dist){const k=persp?K/o.dist:K;for(let g=0;g<nG;g++){const e=ge[g]*k;if(!multi||e>eg[g])eg[g]=e}}
  else for(let g=0,i=0;g<nG;g++,i+=4){const x=gs[i],y=gs[i+1],z=gs[i+2],r=(gs[i+3]+mar)*s,vz=a2*x+a6*y+a10*z+a14,vx=a0*x+a4*y+a8*z+a12,vy=a1*x+a5*y+a9*z+a13,d2=(Math.sqrt(vx*vx+vy*vy+vz*vz)-r)*cos;let d=vz-r;if(d2>d)d=d2;if(near>d)d=near;const e=ge[g]*K/d;if(!multi||e>eg[g])eg[g]=e}
  if(multi){if(champ)for(let c=0,i=0;c<nC;c++,i+=4){if(vu[c])continue;const x=Bs[i],y=Bs[i+1],z=Bs[i+2],r=(Bs[i+3]+mar)*s,vx=a0*x+a4*y+a8*z+a12,vy=a1*x+a5*y+a9*z+a13,vz=a2*x+a6*y+a10*z+a14;
    if(persp?(vz+r<near||Math.abs(vx)*p0-vz*jx>r*nx||Math.abs(vy)*p5-vz*jy>r*ny):(Math.abs(vx)*p0-jx>r*p0||Math.abs(vy)*p5-jy>r*p5))continue;vu[c]=1}
   continue}
  if(cone)oeil(!persp);const cx=centre[0],cy=centre[1],cz=centre[2];
  for(let c=0;c<nC;c++){if(!(eg[Cg[c]]>1))continue;const rf=Cr[c];if(rf>=0&&eg[rf]>1)continue;const i=c*4,x=Bs[i],y=Bs[i+1],z=Bs[i+2];
   if(champ){const r=(Bs[i+3]+mar)*s,vx=a0*x+a4*y+a8*z+a12,vy=a1*x+a5*y+a9*z+a13,vz=a2*x+a6*y+a10*z+a14;if(persp?(vz+r<near||Math.abs(vx)*p0-vz*jx>r*nx||Math.abs(vy)*p5-vz*jy>r*ny):(Math.abs(vx)*p0-jx>r*p0||Math.abs(vy)*p5-jy>r*p5))continue}
   if(cone){const cu=Bk[i+3]+bm;if(cu<1){if(persp){const dx=x-cx,dy=y-cy,dz=z-cz;if((dx*Bk[i]+dy*Bk[i+1]+dz*Bk[i+2])*sg>=cu*Math.sqrt(dx*dx+dy*dy+dz*dz)+Bs[i+3]+mar)continue}else if((cx*Bk[i]+cy*Bk[i+1]+cz*Bk[i+2])*sg>=cu)continue}}
   li[n++]=c;tri+=Cn[c]}}
 if(multi)for(let c=0;c<nC;c++){if(!(eg[Cg[c]]>1))continue;const rf=Cr[c];if(rf>=0&&eg[rf]>1)continue;if(champ&&!vu[c])continue;li[n++]=c;tri+=Cn[c]}
 choix.n=n;choix.ix=tri};
// tampon d'index : tout est choisi avant le premier dessin, puis envoyé en une fois. Trois tampons : l'image et le miroir, refaits à chaque fois, et les ombres, gardées
// (un tampon d'index doit d'abord être branché comme index : WebGL refuse l'inverse). Chacun est double, indices courts et indices longs : sur iPhone, les mélanger fait relire tout le tampon à chaque changement.
// La taille envoyée est arrondie à 256 Ko pour que l'appareil réemploie les mêmes blocs de mémoire
const tampon=()=>{const c=(t,o)=>{const b=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,64,gl.STREAM_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);return new THREE.GLBufferAttribute(b,t,1,o,1e9)};return{s:c(0x1403,2),i:c(0x1405,4),serie:0,n2:0,n4:0}};
let T0=null,T1=null,TO=null,S16=new Uint16Array(3<<20),S32=new Uint32Array(3<<18);
const plusGrand=o=>{const a=new o.constructor(o.length*2);a.set(o);return a};
const FO=new Map();E.FO=FO;let R=null,note_=0,prof=0,cours=null,enreg=0;const Mi=[],Mu=[null],vues=[null,null,null,null],pile=[];const mes=E.mes={choix:0,images:0,indices:0,dessins:0,grappes:0};
const passe=c=>{const J=E.J;return c===J.sun.shadow.camera?1:c===J.LS.shadow.camera?2:c===J.cam?0:cours===T1?3:-1};
const exemplaires=o=>{const a=o.instanceMatrix.array,n=o.count;for(let i=0;i<n;i++)mul(o.matrixWorld.elements,a.subarray(i*16,i*16+16),Mi[i]||(Mi[i]=new Float64Array(16)));return n};
// une forme que le jeu modifie en route reprend son tracé d'origine pour de bon
const intacte=(f,g)=>{if(f.mort)return false;if(f.p!==g.attributes.position||f.p.version!==f.pv||f.x!==g.index||f.x&&f.x.version!==f.xv||g.drawRange.start!==f.d0||g.drawRange.count!==f.d1)return f.d0===g.drawRange.start&&f.d1===g.drawRange.count?(f.mort=1,E.infos.formesVivantes=(E.infos.formesVivantes||0)+1,false):false;
 for(const c of f.cmp)if(c.a.version!==c.v){f.mort=1;E.infos.formesVivantes=(E.infos.formesVivantes||0)+1;return false}return true};
// un programme qui déplace lui-même les sommets (poils allongés, coussin creusé, peau calculée…) : la boîte de la forme ne dit plus où elle est, donc on n'écarte rien
const COURANT=[/vec3 transformed\s*=\s*vec3\(\s*position\s*\)\s*;/g,/transformed\s*\*=\s*morphTargetBaseInfluence\s*;/g,/if \( morphTargetInfluences\[ \w+ \] != 0\.0 \) transformed \+= getMorph\([^;]*;/g,/transformed\s*=\s*\(\s*bindMatrixInverse \* skinned\s*\)\.xyz\s*;/g,/transformed \+= normalize\( objectNormal \)[^;]*displacementMap[^;]*;/g];
const deplace=v=>{if(/#define USE_DISPLACEMENTMAP\b/.test(v))return 1;let t=v.slice(v.search(/void\s+main\s*\(/));if(!/\btransformed\b/.test(t)){if(/gl_Position\s*=\s*projectionMatrix\s*\*\s*modelViewMatrix\s*\*\s*vec4\(\s*position\s*,\s*1\.0?\s*\)/.test(t))return 0;return/\bp\s*=\s*modelMatrix\s*\*\s*vec4\(\s*position\s*,\s*1\.0?\s*\)/.test(t)&&(t.match(/\bp(\.\w+)?\s*[-+*\/]?=(?!=)/g)||[]).length==1&&/gl_Position\s*=\s*projectionMatrix\s*\*\s*viewMatrix\s*\*\s*p\s*;/.test(t)?0:1}
 for(const q of COURANT)t=t.replace(q,'');return/\btransformed\b(\.\w+)?\s*[-+*\/]?=(?!=)/.test(t)?1:0};
const bouge=m=>{const p=P.get(m).currentProgram;if(!p)return 1;const e=fiche(p);return e.dep??=e.src?deplace(e.src[0]):1};
const large=o=>typeof E.large=='function'?E.large(o):E.large;                                     // contrôle : 1 = ne rien écarter
const memes=(a,b)=>{for(let i=0;i<16;i++)if(a[i]!==b[i])return false;return true};
const prevoit=(o,g,m,gr,k)=>{const f=FO.get(g);if(!f||gr||k<0||!o.isMesh||m.wireframe||!intacte(f,g)||E.sauf?.(o))return;const q=o.ess_||(o.ess_={f:null,s:[0,0,0,0],d:[0,0,0,0],n:[0,0,0,0],m:[null,null,null],mob:[0,0,0],lib:[0,0,0],iv:[0,0,0]}),t=cours,omb=k==1||k==2;if(q.s[k]===t.serie&&q.f===f)return;
 if(omb){const e=o.matrixWorld.elements,iv=o.isInstancedMesh?o.instanceMatrix.version*4096+o.count:0,a=q.m[k];if(a){if(q.mob[k]&&iv===q.iv[k]&&memes(a,e))q.mob[k]=0;a.set(e)}else q.m[k]=Float64Array.from(e);q.iv[k]=iv;q.lib[k]=f.souple||o.isSkinnedMesh||q.mob[k]?1:0}
 const H=f.H,v=vues[k];let nM=1,Ms=Mu;if(o.isInstancedMesh){nM=exemplaires(o);Ms=Mi;if(!nM){q.s[k]=t.serie;q.f=f;q.n[k]=0;return}}else Mu[0]=o.matrixWorld.elements;
 const souple=f.souple||o.isSkinnedMesh,op=souple?{champ:0,cone:0,dos:0,marge:0,dist:v.persp?distance(H,Ms[0],v):0}:omb&&q.mob[k]||bouge(m)?{champ:0,cone:0,dos:0,marge:f.marge,dist:0}:{champ:!large(o),cone:!large(o)&&m.side!=2&&nM==1,dos:m.side==1,marge:f.marge,dist:0};
 choisit(H,Ms,0,nM,v,op);const n=choix.n,ix=choix.ix,z=H.IX.BYTES_PER_ELEMENT,k_=z==4?'n4':'n2',d=t[k_];if(z==4)while(d+ix>S32.length)S32=plusGrand(S32);else while(d+ix+1>S16.length)S16=plusGrand(S16);const w=recopie(H,z==4?S32:S16,d,n);
 t[k_]=z==4?w:w+1&~1;q.f=f;q.s[k]=t.serie;q.d[k]=d;q.n[k]=ix;mes.grappes+=n};
const rien=()=>{};
// recopie des indices choisis ; les grappes qui se suivent partent d'un bloc
const recopie=(H,S,w,n)=>{const{deb,nb,IX}=H;let i=0;while(i<n){let c=li[i++];const a=deb[c];let f=a+nb[c];while(i<n&&deb[c=li[i]]===f){f+=nb[c];i++}S.set(IX.subarray(a,f),w);w+=f-a}return w};
const verse=t=>{for(const[a,n,S]of[[t.s,t.n2,S16],[t.i,t.n4,S32]])if(n){gl.bindBuffer(gl.COPY_WRITE_BUFFER,a.buffer);const m=(1<<18)/a.elementSize;gl.bufferData(gl.COPY_WRITE_BUFFER,S,gl.STREAM_DRAW,0,Math.min(S.length,Math.ceil(n/m)*m));mes.indices+=n*a.elementSize}gl.bindBuffer(gl.COPY_WRITE_BUFFER,null)};
// ombres : le choix est gardé d'une image à l'autre tant que la lampe ne bouge pas, et refait en une fois pour le soleil et la lampe.
// Une forme qui a bougé depuis est dessinée en entier en attendant, puis choisie sans rien écarter.
const neuve=(k,l)=>{const s=l.shadow,a=s.camera.matrixWorldInverse.elements,b=s.camera.projectionMatrix.elements,c=TO.cle[k]||(TO.cle[k]=new Float64Array(33));let d=c[32]!==s.mapSize.x;c[32]=s.mapSize.x;for(let i=0;i<16;i++){if(c[i]!==a[i]){c[i]=a[i];d=true}if(c[16+i]!==b[i]){c[16+i]=b[i];d=true}}return d};
const ombre=(rendre,L,sc,c)=>{const J=E.J,A=L.filter(l=>l===J.sun||l===J.LS),du=A.filter(l=>l.shadow.autoUpdate||l.shadow.needsUpdate);if(!du.length)return;
 let refait=!TO.serie||TO.nb!==A.length;TO.nb=A.length;for(const l of du){l.shadow.updateMatrices(l);if(neuve(l===J.sun?1:2,l))refait=true}TO.age++;if(!refait&&TO.age<(TO.sale?16:60))return;
 TO.age=TO.sale=TO.n2=TO.n4=0;TO.serie=++note_;mes.refaits=(mes.refaits||0)+1;const av=cours,nu=A.map(l=>l.shadow.needsUpdate),nm=sm.needsUpdate,a=ren.setRenderTarget,b=ren.clear;cours=TO;enreg=1;ren.setRenderTarget=ren.clear=rien;
 for(const l of A){const k=l===J.sun?1:2,s=l.shadow;s.needsUpdate=true;if(!du.includes(l)){neuve(k,l);s.updateMatrices=rien}vues[k]=vueDe(s.camera,s.mapSize.x,s.mapSize.y)}
 try{rendre.call(sm,A,sc,c)}finally{enreg=0;ren.setRenderTarget=a;ren.clear=b;A.forEach((l,i)=>{l.shadow.needsUpdate=nu[i];delete l.shadow.updateMatrices});sm.needsUpdate=nm;cours=av}verse(TO)};
// la sélection gardée vaut-elle encore pour cette forme ?
const vaut=(o,g,m,q,k)=>{const f=FO.get(g);if(!f||m.wireframe)return false;if(!q||q.s[k]!==TO.serie||q.f!==f||!intacte(f,g)){if(!f.mort)TO.sale=1;return false}
 if(q.lib[k])return true;if(memes(q.m[k],o.matrixWorld.elements)&&(!o.isInstancedMesh||q.iv[k]===o.instanceMatrix.version*4096+o.count))return true;q.mob[k]=1;TO.sale=1;return false};
// appelé par three.js dans chaque image, une fois la liste des objets connue et avant le premier dessin
const prepare=(rendre,L,sc,c)=>{const J=E.J,rt=ren.getRenderTarget();if(sc!==J.scene||!rt){cours=null;return}
 const princ=prof==1&&c===J.cam&&rt===J.rtA,miroir=prof==2&&rt.isWebGLRenderTarget&&!rt.isWebGLCubeRenderTarget;if(!princ&&!miroir){cours=null;return}
 const t0=pn(),t=cours=princ?T0:T1;t.serie=++note_;t.n2=t.n4=0;
 if(princ&&(sm.autoUpdate||sm.needsUpdate)){ombre(rendre,L,sc,c);t.n2=t.n4=0}
 const k=princ?0:3;vues[k]=vueDe(c,rt.width,rt.height,princ?0:.05);const l=ren.renderLists.get(sc,prof-1);for(const q of[l.opaque,l.transmissive,l.transparent])for(const i of q)prevoit(i.object,i.geometry,i.material,i.group,k);
 verse(t);mes.choix+=pn()-t0;if(princ)mes.images++};
const dessine=function(c,sc,g,m,o,gr){const k=cours?passe(c):-1;if(enreg){prevoit(o,g,m,gr,k);return}
 // sur ordinateur, le jeu pose d'abord les profondeurs des formes entières : les formes allégées passeraient derrière par endroits
 if((k==0||k==3)&&o.userData.sur!==undefined)return;
 const q=o.ess_,omb=k==1||k==2,t=k==3?T1:omb?TO:T0;if(k<0||gr||(omb?!vaut(o,g,m,q,k):!q||q.s[k]!==t.serie||q.f!==FO.get(g))){pose(0);return R.call(ren,c,sc,g,m,o,gr)}
 const n=q.n[k];if(!n)return;const f=q.f,ix=f.H.IX.BYTES_PER_ELEMENT==4?t.i:t.s;mes.dessins++;pose(f.t);
 if(f.jumelle){const j=f.jumelle;j.index=ix;j.drawRange.start=q.d[k];j.drawRange.count=n;if(j.isInstancedBufferGeometry)j.instanceCount=g.instanceCount;enJ=1;try{return R.call(ren,c,sc,j,m,o,gr)}finally{enJ=0}}
 // visages qui se déforment : la géométrie d'origine garde son numéro (ses déformations y sont attachées), on change ses tableaux le temps du dessin
 const a=g.attributes,x=g.index,d=g.drawRange,d0=d.start,d1=d.count;g.attributes=f.at;g.index=ix;d.start=q.d[k];d.count=n;enJ=1;try{R.call(ren,c,sc,g,m,o,gr)}finally{enJ=0;g.attributes=a;g.index=x;d.start=d0;d.count=d1}};

// listes de triangles : décodeur du format d'index de meshoptimizer, en JavaScript pur pour ne dépendre de rien
const decodeIndex=(D,n,S)=>{if(S[0]>>4!=14||(S[0]&15)>1)throw Error('paquet de formes illisible');const E=new Uint32Array(32),V=new Uint32Array(16),T=n/3,aux=S.length-16;let c=1,d=1+T,e=0,v=0,next=0,last=0,o=0;
 const lit=()=>{let x=0;for(let k=0;;k+=7){const b=S[d++];x|=(b&127)<<k;if(b<128)break}return last=last+(x>>>1^-(x&1))>>>0},pv=x=>{V[v]=x;v=v+1&15},pe=(a,b)=>{E[e*2]=a;E[e*2+1]=b;e=e+1&15};
 for(let i=0;i<T;i++){const k=S[c++],h=k>>4,l=k&15;let a,b,f;
  if(h<15){const q=e-1-h&15;a=E[q*2];b=E[q*2+1];if(!l){f=next++;pv(f)}else if(l<13)f=V[v-1-l&15];else if(l==13){f=last=last-1>>>0;pv(f)}else if(l==14){f=last=last+1>>>0;pv(f)}else{f=lit();pv(f)}pe(f,b);pe(a,f)}
  else{let m;if(l<14){m=S[aux+l];const z=m>>4,w=m&15;a=next++;b=z?V[v-z&15]:next++;f=w?V[v-w&15]:next++;pv(a);if(!z)pv(b);if(!w)pv(f)}
   else{m=S[d++];if(!m)next=0;const z=m>>4,w=m&15;a=l==14?next++:lit();b=!z?next++:z==15?lit():V[v-z&15];f=!w?next++:w==15?lit():V[v-w&15];pv(a);if(!z||z==15)pv(b);if(!w||w==15)pv(f)}
   pe(b,a);pe(f,b);pe(a,f)}
  D[o++]=a;D[o++]=b;D[o++]=f}};
// fin du décodeur
// lecture du paquet
const lit=async dit=>{let j;for(let essai=1;!j;essai++){const ac=new AbortController();let stop=0,t=0;const veille=()=>{clearTimeout(t);t=setTimeout(()=>ac.abort(),2e4)};E.coupe=()=>{stop=1;ac.abort()};
  try{veille();const r=await fetch('formes-rapides.json',{signal:ac.signal});if(!r.ok)throw Error('réponse '+r.status);const le=r.body?.getReader?.(),L=[];let n=0;if(le)for(;;){veille();const{done,value}=await le.read();if(done)break;L.push(value);n+=value.length;dit?.(Math.min(1,n/(E.poidsFormes||1e7))*.5)}j=JSON.parse(le?await new Blob(L).text():await r.text())}
  catch(e){console.warn('essai',essai,e);if(stop||essai>2)throw Object.assign(Error('le téléchargement n’a pas abouti'),{reseau:1});await new Promise(r=>setTimeout(r,1500))}finally{clearTimeout(t);E.coupe=null}}
 const s=atob(j.formes),z=new Uint8Array(s.length);for(let i=0;i<s.length;i++)z[i]=s.charCodeAt(i);return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()};
const hache=a=>{let h=2166136261;for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619);return h>>>0};
const moyenne=p=>{let x=0,y=0,z=0;const n=p.count,a=p.array;for(let i=0;i<n*3;i+=3){x+=a[i];y+=a[i+1];z+=a[i+2]}return[x/n,y/n,z/n]};
const ech=(N,k)=>Array.from({length:k},(_,i)=>Math.floor(i*(N-1)/(k-1)));
// la forme du jeu est-elle bien celle du paquet ? comptes, liste exacte des triangles, douze points et le centre de gravité
const pareille=(f,g)=>{const p=g.attributes.position,a=p.array,x=g.index;if(p.isInterleavedBufferAttribute||!(a instanceof Float32Array)||f.i!=(g.isInstancedBufferGeometry?1:0))return false;if(x&&(g.ess_h??=hache(x.array))!=f.h)return false;
 const t=f.d*2e-5+1e-6;let k=0;for(const i of ech(f.n,12))for(let c=0;c<3;c++)if(Math.abs(a[i*3+c]-f.s[k++])>t)return false;return moyenne(p).every((v,i)=>Math.abs(v-f.g[i])<t)};
// un tableau de sommets en version compacte, ou null s'il doit rester tel quel
const compacte=(n,a)=>{const v=a.array,k=a.itemSize,N=a.count;if(!v||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||!N)return null;const F=v instanceof Float32Array,mi=Array(k).fill(1e30),ma=Array(k).fill(-1e30);for(let i=0,j=0;i<N;i++)for(let e=0;e<k;e++,j++){const x=v[j];if(x<mi[e])mi[e]=x;if(x>ma[e])ma[e]=x}
 const lo=Math.min(...mi),hi=Math.max(...ma),d=mi.map((m,e)=>ma[e]-m||1),ent=(s,pas,nb,norm)=>({s,pas,nb,norm});let s;
 if(n=='position'){if(!F||k!=3||Math.max(...d)/65535>1e-4)return null;s=new Uint16Array(N*4);for(let i=0;i<N;i++)for(let e=0;e<3;e++)s[i*4+e]=Math.round((v[i*3+e]-mi[e])/d[e]*65535);return{...ent(s,4,3,true),q:[0,d[0],1,d[1],2,d[2],4,mi[0],5,mi[1],6,mi[2]]}}
 if(n=='normal'&&F&&k==3){s=new Int16Array(N*2);for(let i=0;i<N;i++){let x=v[i*3],y=v[i*3+1],z=v[i*3+2];const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;if(z<0){const X=x;x=(1-Math.abs(y))*(X>=0?1:-1);y=(1-Math.abs(X))*(y>=0?1:-1)}s[i*2]=Math.round(x*32767);s[i*2+1]=Math.round(y*32767)}return{...ent(s,2,2,true),q:[3,1]}}
 if(n=='uv'&&F&&k==2){s=new Uint16Array(N*2);for(let i=0;i<N;i++)for(let e=0;e<2;e++)s[i*2+e]=Math.round((v[i*2+e]-mi[e])/d[e]*65535);return{...ent(s,2,2,true),q:[8,d[0],9,d[1],10,mi[0],11,mi[1]]}}
 if(n=='color'&&F&&lo>=0&&(k==3||k==4&&ma[3]<=1)){s=new Uint8Array(N*4);const m=Math.max(ma[0],ma[1],ma[2])||1;for(let i=0;i<N;i++){for(let e=0;e<3;e++)s[i*4+e]=Math.round(Math.sqrt(v[i*k+e]/m)*255);if(k==4)s[i*4+3]=Math.round(v[i*4+3]*255)}return{...ent(s,4,k,true),q:[7,m]}}
 if(n=='skinIndex'&&v instanceof Uint16Array&&hi<256)return{...ent(Uint8Array.from(v),4,4,false),q:[]};
 if(F&&k>1&&lo>=-1&&hi<=1&&n!='position'&&n!='normal'&&n!='uv'&&n!='color'){const u=lo>=0,m=u?65535:32767,k2=k+1&~1;s=new(u?Uint16Array:Int16Array)(N*k2);for(let i=0;i<N;i++)for(let e=0;e<k;e++)s[i*k2+e]=Math.round(v[i*k+e]*m);return{...ent(s,k2,k,true),q:[]}}
 return null};
E.prepareFor=async dit=>{
 if(E.pret.for)return;const J=E.J,b=await lit(dit);
 const t=new Uint32Array(b,0,7);let o=28;const lieu=Array.from({length:6},(_,i)=>{const p=o;o+=t[i+1];return p}),F=JSON.parse(new TextDecoder().decode(new Uint8Array(b,lieu[0],t[0]))).fiches,attend=pauses();
 let i8=lieu[1],c8=lieu[2],c16=lieu[3]/2,cf=lieu[4]/4,cd=lieu[5]/4;const B8=new Uint8Array(b),B16=new Uint16Array(b),BF=new Float32Array(b),BD=new Int32Array(b),par=new Map();
 for(const f of F){f.p8=i8;i8+=f.e;f.pc=c8;c8+=f.nc*5;f.p16=c16;c16+=f.nc*4;f.pf=cf;cf+=f.ng*5;f.pd=cd;cd+=f.nc*2;const k=f.n+'/'+f.ni+'/'+f.a;(par.get(k)||par.set(k,[]).get(k)).push(f)}
 const G=new Set();J.scene.traverse(x=>{if(x.isMesh&&x.geometry)G.add(x.geometry)});
 const deplie=f=>{const n=f.nc,nb=new Uint16Array(n),deb=new Uint32Array(n),g=new Uint32Array(n),ref=new Int32Array(n),s=new Float32Array(n*4),k=new Float32Array(n*4);let w=0;for(let i=0;i<n;i++){nb[i]=(B8[f.pc+i]+1)*3;deb[i]=w;w+=nb[i];g[i]=BD[f.pd+i*2];ref[i]=BD[f.pd+i*2+1];for(let c=0;c<3;c++)s[i*4+c]=(B16[f.p16+i*4+c]-16384)/32768*f.d+f.b[c];s[i*4+3]=B16[f.p16+i*4+3]/32768*f.d;
   for(let c=0;c<3;c++){const v=B8[f.pc+n+i*4+c];k[i*4+c]=(v>127?v-256:v)/127}const c=B8[f.pc+n+i*4+3];k[i*4+3]=c==255?2:c/254}
  const IX=f.l?new Uint32Array(w):new Uint16Array(w);decodeIndex(IX,w,B8.subarray(f.p8,f.p8+f.e));return{nc:n,ng:f.ng,nb,deb,g,ref,s,k,gs:BF.slice(f.pf,f.pf+f.ng*4),ge:BF.slice(f.pf+f.ng*4,f.pf+f.ng*5),IX,boite:f.b}};
 // attributs compacts : partagés entre les formes qui partagent leurs tableaux
 const faits=new Map(),petit=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false}),mt=new THREE.MeshBasicMaterial(),cv=new THREE.Camera();mt.visible=false;let lot=new THREE.Scene(),nl=0,i=0,inconnues=0,oAv=0,oAp=0,ixAv=0;
 const envoie=()=>{if(!nl)return;const a=ren.getRenderTarget();ren.setRenderTarget(petit);ren.render(lot,cv);ren.setRenderTarget(a);lot=new THREE.Scene();nl=0};
 T0??=tampon();T1??=tampon();TO??=Object.assign(tampon(),{cle:[null,null,null],age:0,sale:0,nb:0});
 for(const g of G){dit?.(.5+.5*i++/G.size);await attend();const p=g.attributes.position;if(!p||nTr>=NMAX)continue;const k=p.count+'/'+(g.index?.count||0)+'/'+Object.keys(g.attributes).sort().join(),L=par.get(k),f=L&&L.find(f=>!(f.v&&f.v.includes('position'))&&pareille(f,g));if(!f){inconnues++;continue}
  if(f.dr?(g.drawRange.start!=f.dr[0]||g.drawRange.count!=f.dr[1]):(g.drawRange.start||g.drawRange.count!=Infinity)){inconnues++;continue}
  const H=f.H||(f.H=deplie(f)),at={},q=[1,1,1,0, 0,0,0,0, 1,1,0,0],cmp=[];
  for(const n in g.attributes){const a=g.attributes[n];at[n]=a;if(f.v&&f.v.includes(n))continue;let c=faits.get(a);if(c===undefined){c=compacte(n,a);if(c){const u=new THREE.InterleavedBuffer(c.s,c.pas);c.at=new THREE.InterleavedBufferAttribute(u,c.nb,0,c.norm);c.n=n;c.o=c.s.byteLength;u.onUpload(()=>{u.array=null});oAv+=a.array.byteLength;oAp+=c.o;c.s=null}faits.set(a,c)}
   if(!c||c.n!=n)continue;at[n]=c.at;for(let z=0;z<c.q.length;z+=2)q[c.q[z]]=c.q[z+1];cmp.push({a,v:a.version})}
  const morph=Object.keys(g.morphAttributes).length>0,j=g.isInstancedBufferGeometry?new THREE.InstancedBufferGeometry():new THREE.BufferGeometry();for(const n in at)j.setAttribute(n,at[n]);j.boundingSphere=new THREE.Sphere();if(j.isInstancedBufferGeometry)j.instanceCount=g.instanceCount;j.index=T0.s;
  const me=new THREE.Mesh(j,mt);me.frustumCulled=false;lot.add(me);if(++nl>=40)envoie();
  tranche(nTr,q);if(g.index)ixAv+=g.index.array.byteLength;
  FO.set(g,{H,t:nTr++,cmp,at:morph?at:null,jumelle:morph?null:j,garde:j,souple:!!f.c,marge:f.m||0,p,pv:p.version,x:g.index,xv:g.index?.version,d0:g.drawRange.start,d1:g.drawRange.count,id:f.id,mort:0})}
 envoie();petit.dispose();ren.resetState();envoieBloc();E.pret.for=1;Object.assign(E.infos,{formes:FO.size,formesInconnues:inconnues,sommetsMo:[oAv/1048576,oAp/1048576],indexMo:ixAv/1048576})};

/* ---------- Image en avance ---------- */
// Un iPhone n'envoie une image à l'écran qu'une fois la carte graphique complètement terminée, et ne redonne la main au jeu (requestAnimationFrame)
// qu'après : le calcul et la carte travaillent alors chacun leur tour. Ici le jeu calcule et dessine l'image suivante dans une tâche lancée juste après
// l'affichage, pendant que la carte finit la précédente. Une seule image d'avance, jamais deux. « flush » lance la carte sans attendre l'affichage.
// Si la surface vient d'être redimensionnée (téléphone tourné, finesse changée), elle est vide : on dessine alors tout de suite, sans quoi un éclair noir passerait.
let prevue=0,quand=0,vide=0;const relais=new MessageChannel();relais.port1.onmessage=()=>{if(!prevue)return;prevue=0;if(!E.pause)E.corps(quand)};
E.tour=ms=>{if(!E.on.av||vide){prevue=vide=0;return E.corps(ms)}quand=ms;if(!prevue){prevue=1;relais.port2.postMessage(0)}};
E.parti=()=>{if(E.on.av)gl.flush()};
// prises pour la mesure : avant le calcul, et après le dessin
E.avant=E.apres=()=>{};
E.etat=()=>{const o=E.on,n=Object.values(o).filter(Boolean).length;return n==Object.keys(o).length?'tout activé':n?Object.keys(o).filter(k=>o[k]).map(k=>({av:'avance',poi:'poils',tex:'images',omb:'ombres',lam:'lampes',for:'formes'})[k]).join('+'):'jeu actuel'};

/* ---------- Branchement ---------- */
// dans le jeu, quelque chose bouge toujours : pendant la mesure (chat immobile), on fait refaire le choix des ombres aussi souvent
E.remue=()=>{if(TO)TO.sale=1};
E.moteur=(T,r)=>{THREE=T;ren=r;gl=ren.getContext();P=ren.properties;sm=ren.shadowMap;E.ren=ren;E.gl=gl;E.temoin=/temoin/.test(location.hash);
 ubo=gl.createBuffer();tranche(0);envoieBloc();
 if(!E.temoin){so=gl.shaderSource;att=gl.attachShader;util=ren.state.useProgram;gl.shaderSource=function(h,s){const t=dOrigine(s);textes.set(h,t);return so.call(gl,h,t)};gl.attachShader=function(g,h){let e=liens.get(g);if(!e)liens.set(g,e=[]);e.push(textes.get(h));return att.call(gl,g,h)};ren.state.useProgram=choisitProg;const ins=gl.drawElementsInstanced,inA=gl.drawArraysInstanced;gl.drawElementsInstanced=function(m,n,t,o,c){if(nCo)gl.uniform1i(nCo,c-1);return ins.call(gl,m,n,t,o,c)};gl.drawArraysInstanced=function(m,a,n,c){if(nCo)gl.uniform1i(nCo,c-1);return inA.call(gl,m,a,n,c)}}
 const taille=ren.setSize;ren.setSize=function(...k){vide=1;return taille.apply(this,k)};
 const rendre=sm.render;sm.render=function(L,sc,c){for(const l of L)if(l.shadow&&!l.isPointLight)range(l.shadow);if(E.on.tex)surveille();if(E.on.for&&E.J)prepare(rendre,L,sc,c);return rendre.call(this,L,sc,c)}};
E.jeu=J=>{E.J=J;const a=J.scene.onBeforeRender,b=J.scene.onAfterRender;J.scene.onBeforeRender=function(...k){pile[prof++]=cours;return a.apply(this,k)};J.scene.onAfterRender=function(...k){cours=pile[--prof];return b.apply(this,k)}};
// le chat (pelage puis peau) passe avant le décor : ce qu'il cache n'est plus calculé. Seul l'ordre de dessin change
let rangs=null;const ordonne=v=>{if(!v){if(rangs)for(const[o,r]of rangs)o.renderOrder=r;rangs=null;return}rangs=[];E.J.scene.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.renderOrder)return;const k=o.material.customProgramCacheKey?.()+'';const r=o.material.alphaToCoverage&&!o.material.transparent?-3:/^furfalse/.test(k)?-2:0;if(r){rangs.push([o,0]);o.renderOrder=r}})};
// au début de chaque image
E.image=()=>{quota=E.quota??1e9;prof=0;cours=null;enreg=0;if(E.on.tex)surveille()};
// allume ou éteint ; les préparations doivent être faites (prepareTex, prepareFor)
E.regle=o=>{const J=E.J,a={...E.on};for(const k in o)E.on[k]=o[k]&&E.pret[k]?1:0;if(E.temoin)E.on.omb=E.on.lam=E.on.for=E.on.poi=0;
 if(a.tex!=E.on.tex)for(const e of tab)branche(e,E.on.tex);
 if(a.for!=E.on.for){if(E.on.for){TO.serie=0;R=ren.renderBufferDirect;ren.renderBufferDirect=dessine}else ren.renderBufferDirect=R;pose(0)}
 if(a.omb!=E.on.omb)envoieBloc();if(a.lam!=E.on.lam||a.for!=E.on.for||a.poi!=E.on.poi)ren.state.useProgram(null);if(a.poi!=E.on.poi)ordonne(E.on.poi);
 if(a.omb!=E.on.omb){try{for(const l of[J.sun,J.LS])range(l.shadow)}catch(e){E.on.omb=0;E.pret.omb=0;envoieBloc();for(const l of[J.sun,J.LS])range(l.shadow);throw e}}};
})();

/* ---------- Mise en route dans le jeu ---------- */
// Sur téléphone et tablette, là où le gain est mesuré (iPhone : 34 -> 54 images/s, notes/graphique-iphone-2027-01-01.md). Ailleurs rien n'est branché.
// Adresse terminée par #rapide (ou ?rapide) : forcé ; par #simple : tout éteint.
(()=>{'use strict';
const E=window.RAPIDE,dodo=ms=>new Promise(r=>setTimeout(r,ms)),h=location.search+location.hash;
E.actif=!/simple/.test(h)&&(/rapide/.test(h)||matchMedia('(pointer:coarse)').matches);
// une préparation qui ferme la page (mémoire) est notée ; après deux fois, elle n'est plus tentée sur cet appareil
const lit=()=>{try{return JSON.parse(localStorage.getItem('boba-rapide')||'{}')}catch{return{}}},ecrit=m=>{try{localStorage.setItem('boba-rapide',JSON.stringify(m))}catch{}};
const cours=k=>{const m=lit();if(k)m.cours=k;else delete m.cours;ecrit(m)};
const oublie=()=>{if(document.visibilityState=='hidden')cours()};
E.refus={};
E.quota=2;
const pas=async(k,prepare,o)=>{const t0=performance.now();try{return await pas_(k,prepare,o)}finally{(E.infos.etapes??={})[k]=Math.round(performance.now()-t0);E.etape=''}};
const pas_=async(k,prepare,o)=>{E.etape=k;if((lit().arrets?.[k]||0)>1){E.refus[k]='arrêts';return false}cours(k);
 try{await prepare?.();E.etape=k+' pose';E.regle(o);for(const q in o)if(o[q]&&!E.on[q])throw Error('refusé')}catch(e){console.warn('rapide',k,e);E.refus[k]=String(e.message||e).slice(0,160);try{E.regle(Object.fromEntries(Object.keys(o).map(q=>[q,0])))}catch{}return false}
 E.J.first=1;return true};
// programmes graphiques par petits paquets, avec une pause entre deux : fabriqués d'un coup, ils figent le jeu
const progs=async k=>{const L=E.tousProg();for(let i=0;i<L.length;i+=2){await E.prepareProg(L.slice(i,i+2),k);await dodo(60)}};
// pendant l'écran d'attente : images compressées, ombres, image en avance
E.avantJeu=async()=>{if(!E.actif)return;const m=lit();if(m.cours){(m.arrets??={})[m.cours]=(m.arrets[m.cours]||0)+1;delete m.cours;ecrit(m)}addEventListener('pagehide',()=>cours());document.addEventListener('visibilitychange',oublie);
 await pas('tex',()=>E.prepareTex(),{tex:1});await pas('omb',null,{omb:1});await pas('av',null,{av:1});cours()};
// le jeu tourne déjà : programmes des lampes et des poils, puis les formes (10 Mo), sans le faire attendre
E.pendantJeu=async()=>{if(!E.actif)return;let formes=[];await dodo(1500);await pas('prog',()=>progs(5),{lam:1,poi:1});
 await pas('for',async()=>{await E.prepareFor();E.etape='for programmes';await progs((E.on.lam?1:0)|2|(E.on.poi?4:0));formes=[...E.FO];E.FO.clear()},{for:1});
 // les formes entrent six par six : la bascule ne se voit pas
 E.etape='for bascule';while(formes.length&&E.on.for){for(const[g,f]of formes.splice(0,6))E.FO.set(g,f);E.remue();await dodo(40)}E.etape='';await dodo(15000);cours();E.fini=1};
if(!E.actif){E.moteur=E.jeu=()=>{};E.image=()=>{}}
})();
