// Encodeur de textures compressées fabriquées SUR LA CARTE (WebGL2) : ASTC 4x4, ETC2/EAC, BC1/BC3/BC4/BC5/BC7.
// Un triangle par niveau ; chaque pixel de la cible RGBA32UI est un bloc de 16 octets (ou deux blocs de 8 octets) ;
// readPixels vers un tampon PIXEL_PACK, puis compressedTexSubImage2D depuis ce même tampon : rien ne repasse par le processeur.
// usage : const E=creeEncodeur(gl); const r=E.encode(textureSource,{w,h,niveaux,srgb,format:'astc-rgb'}); r.tex est la texture compressée.
function creeEncodeur(gl){
const X=n=>gl.getExtension(n),astc=X('WEBGL_compressed_texture_astc'),etc=X('WEBGL_compressed_texture_etc'),s3=X('WEBGL_compressed_texture_s3tc'),s3s=X('WEBGL_compressed_texture_s3tc_srgb'),bp=X('EXT_texture_compression_bptc'),rg=X('EXT_texture_compression_rgtc');
// octets par bloc, format linéaire, format sRVB
const F={
 'astc-rgb':[16,0x93B0,0x93D0,astc],'astc-rgbs':[16,0x93B0,0x93D0,astc],'astc-rgba':[16,0x93B0,0x93D0,astc],'astc-l':[16,0x93B0,0x93D0,astc],
 'etc2-rgb':[8,0x9274,0x9275,etc],'etc2-rgba':[16,0x9278,0x9279,etc],'eac-r':[8,0x9270,0,etc],'eac-rg':[16,0x9272,0,etc],
 'bc7-rgb':[16,0x8E8C,0x8E8D,bp],'bc7-rgba':[16,0x8E8C,0x8E8D,bp],'bc1':[8,0x83F0,0x8C4C,s3],'bc3':[16,0x83F3,0x8C4F,s3],'bc4':[8,0x8DBB,0,rg],'bc5':[16,0x8DBD,0,rg]};
const C='xyzw',met=(v,p,n)=>{const i=p>>5,s=p&31;let r=`O.${C[i]}|=(${v})${s?'<<'+s:''};`;if(s+n>32)r+=`O.${C[i+1]}|=(${v})>>${32-s};`;return r};
const fois=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const TETE=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D src;uniform int niv,srvb,large,nbx;uniform ivec2 dim;out highp uvec4 O;
float oe(float c){return c<=.0031308?c*12.92:1.055*pow(c,1./2.4)-.055;}
vec4 lit(ivec2 c){vec4 v=texelFetch(src,min(c,dim-1),niv);if(srvb==1)v.rgb=vec3(oe(v.r),oe(v.g),oe(v.b));return floor(v*255.+.5);}
int numero(){return int(gl_FragCoord.y)*large+int(gl_FragCoord.x);}
ivec2 coin(int n){return ivec2(n%nbx,n/nbx)*4;}
uint rev(uint v){v=((v>>1)&0x55555555u)|((v&0x55555555u)<<1);v=((v>>2)&0x33333333u)|((v&0x33333333u)<<2);v=((v>>4)&0x0F0F0F0Fu)|((v&0x0F0F0F0Fu)<<4);v=((v>>8)&0x00FF00FFu)|((v&0x00FF00FFu)<<8);return(v>>16)|(v<<16);}
uint oct(uint v){return(v>>24)|((v>>8)&0xFF00u)|((v<<8)&0xFF0000u)|(v<<24);}
`;
// --- axe principal de 16 couleurs (élévations au carré de la matrice de covariance : ni boucle, ni départ malheureux)
const AXE3=`vec3 axe(vec3 a,vec3 b){ // a = xx,yy,zz ; b = xy,xz,yz
 float s=max(a.x,max(a.y,a.z));if(s<1e-3)return vec3(.57735);mat3 m=mat3(a.x,b.x,b.y,b.x,a.y,b.z,b.y,b.z,a.z)/s;
 m=m*m;m=m*m;m=m/max(1e-20,max(m[0].x,max(m[1].y,m[2].z)));m=m*m;m=m/max(1e-20,max(m[0].x,max(m[1].y,m[2].z)));m=m*m;
 vec3 v=m[0].x>m[1].y?(m[0].x>m[2].z?m[0]:m[2]):(m[1].y>m[2].z?m[1]:m[2]);return normalize(v);}
`;
const AXE4=`vec4 axe4(mat4 m){float s=max(max(m[0].x,m[1].y),max(m[2].z,m[3].w));if(s<1e-3)return vec4(.5);m=m/s;
 for(int i=0;i<4;i++){m=m*m;m=m/max(1e-20,max(max(m[0].x,m[1].y),max(m[2].z,m[3].w)));}
 vec4 v=m[0];float q=m[0].x;if(m[1].y>q){q=m[1].y;v=m[1];}if(m[2].z>q){q=m[2].z;v=m[2];}if(m[3].w>q)v=m[3];return normalize(v);}
`;
// --- ASTC : bornes en 192 niveaux (trits), poids en 16 (rvb) ou 8 niveaux (rvba)
const Q192=`// 192 niveaux : 0,1,2,4,5,6,8… en bas, symétrique en haut ; il ne manque qu'une valeur sur quatre
int q192(float f){int x=int(clamp(floor(f+.5),0.,255.));int y=x<128?x:255-x;if((y&3)==3){float g=x<128?f:255.-f;y+=(g>float(y)&&y<127)?1:-1;}return x<128?y:255-y;}
uvec2 c192(int x){int a=x<128?0:1,y=a==0?x:255-x;return uvec2(uint(((y>>2)<<1)|a),uint(y&3));} // 6 bits, trit
uint trits(uint a,uint b,uint c,uint d,uint e){uint C=c<2u?(c<<4)|(b<<2)|a:b<2u?(b<<4)|(a<<2)|3u:12u|a;return e==2u?(d==2u?((C>>2)<<5)|28u|(C&3u):C|96u|(d<<7)):C|(d<<5)|(e<<7);}
`;
const ISE=(p,n)=>{let s='',q=p;for(let b=0;b<n;b+=5){const k=Math.min(5,n-b);const a=i=>i<k?`v[${b+i}].y`:'0u';s+=`{uint T=trits(${[0,1,2,3,4].map(a).join(',')});`;const tb=[[0,2],[2,2],[4,1],[5,2],[7,1]];for(let i=0;i<k;i++){s+=met(`v[${b+i}].x`,q,6);q+=6;s+=met(`(T>>${tb[i][0]})&${(1<<tb[i][1])-1}u`,q,tb[i][1]);q+=tb[i][1]}s+='}'}return s};
const PW16='float p16(float k){float b=k*4.+floor(k*.25);return b>32.?b+1.:b;}';
const P={};
// grille réduite 3x4 ou 4x3 : pseudo-inverse de l'interpolation imposée par la norme (pixels 1 et 2 = mélanges 5/11 et 11/5)
const PI34=(()=>{const A=[[1,0,0],[5/16,11/16,0],[0,11/16,5/16],[0,0,1]],M=[0,1,2].map(i=>[0,1,2].map(j=>A.reduce((s,r)=>s+r[i]*r[j],0))),d=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]),c=(a,b,e,f)=>M[a][b]*M[e][f]-M[a][f]*M[e][b];const I=[[c(1,1,2,2),-c(0,1,2,2),c(0,1,1,2)],[-c(1,0,2,2),c(0,0,2,2),-c(0,0,1,2)],[c(1,0,2,1),-c(0,0,2,1),c(0,0,1,1)]].map(r=>r.map(v=>v/d));return I.map(r=>A.map(a=>r[0]*a[0]+r[1]*a[1]+r[2]*a[2]))})();
const v4=a=>`vec4(${a.map(x=>x.toFixed(7)).join(',')})`;
// découpages en deux zones : une ligne par motif différent (masque de 16 pixels, numéro dans la norme)
const MOTIFS=(()=>{const h=p=>{p>>>=0;p^=p>>>15;p=(p-(p<<17))>>>0;p=(p+(p<<7))>>>0;p=(p+(p<<4))>>>0;p^=p>>>5;p>>>=0;p=(p+(p<<16))>>>0;p^=p>>>7;p>>>=0;p^=p>>>3;p>>>=0;p=(p^(p<<6))>>>0;p^=p>>>17;return p>>>0};
 const vu=new Set(),L=[];for(let s0=0;s0<1024;s0++){const s=s0+1024,r=h(s),n=k=>(r>>>k)&15,q=[0,4,8,12].map(k=>n(k)**2),a5=s&1?(s&2?4:5):5,b5=s&1?5:(s&2?4:5),S=[q[0]>>a5,q[1]>>b5,q[2]>>a5,q[3]>>b5];let m=0;for(let i=0;i<16;i++){const x=(i&3)*2,y=(i>>2)*2,a=(S[0]*x+S[1]*y+(r>>>14))&63,b=(S[2]*x+S[3]*y+(r>>>10))&63;if(!(a>=b))m|=1<<i}if(!m||m==65535)continue;const c=Math.min(m,m^65535);if(vu.has(c))continue;vu.add(c);L.push((s0<<16)|m)}return new Uint32Array(L)})();
const ASTC_RGB=(fin)=>TETE+AXE3+Q192+PW16+`
vec3 p[16];float t_[16],w_[16];uvec2 W;
${fin?'uniform highp usampler2D motifs;uniform int nmot;':''}
float p32(float k){return k<16.?2.*k:2.*k+2.;}float k32(float t){t=clamp(t,0.,1.)*32.;return t<16.?min(floor(t+.5),15.):max(floor(t-.5),16.);}
void range(int i,int n,float k){uint K=uint(k);int s=i*n,j=s>>5,q=s&31;W[j]|=K<<q;if(q+n>32)W[j+1]|=K>>(32-q);}
// poids voulus t_ -> poids réels w_ et leurs codes, selon le réglage : 0 = 16 niveaux, 1 = 8 niveaux, 2 = grille 3x4 à 32 niveaux, 3 = grille 4x3
void poids(int md){W=uvec2(0u);
 if(md==0)for(int i=0;i<16;i++){float k=clamp(floor(t_[i]*15.+.5),0.,15.);w_[i]=p16(k)/64.;range(i,4,k);}
 else if(md==1)for(int i=0;i<16;i++){float k=clamp(floor(t_[i]*7.+.5),0.,7.),b=k*9.;w_[i]=(b>32.?b+1.:b)/64.;range(i,3,k);}
 else for(int l=0;l<4;l++){int a=md==2?l*4:l,b=md==2?1:4;vec4 v=clamp(vec4(t_[a],t_[a+b],t_[a+2*b],t_[a+3*b]),-.2,1.2);vec3 k=vec3(k32(dot(v,${v4(PI34[0])})),k32(dot(v,${v4(PI34[1])})),k32(dot(v,${v4(PI34[2])}))),g=vec3(p32(k.x),p32(k.y),p32(k.z));
  w_[a]=g.x/64.;w_[a+b]=floor((5.*g.x+11.*g.y+8.)/16.)/64.;w_[a+2*b]=floor((11.*g.y+5.*g.z+8.)/16.)/64.;w_[a+3*b]=g.z/64.;for(int j=0;j<3;j++)range(md==2?l*3+j:j*4+l,5,k[j]);}}
void main(){ivec2 o=coin(numero());vec3 m=vec3(0.);for(int i=0;i<16;i++){p[i]=lit(o+ivec2(i&3,i>>2)).rgb;m+=p[i];}m/=16.;
 vec3 a=vec3(0.),b=vec3(0.);for(int i=0;i<16;i++){vec3 q=p[i]-m;a+=q*q;b+=q.xxy*q.yzz;}
 vec3 d=axe(a,b);float lo=1e9,hi=-1e9;for(int i=0;i<16;i++){float t=dot(p[i]-m,d);lo=min(lo,t);hi=max(hi,t);}
 ivec3 B0=ivec3(0),B1=ivec3(0);uvec2 BW=uvec2(0u);float be=1e30;int BM=1;
 for(int md=0;md<MODES;md++){if(be<.5)break;vec3 e0=m+lo*d,e1=m+hi*d;
 for(int r=0;r<PASSES;r++){ivec3 E0=md==0?ivec3(q192(e0.r),q192(e0.g),q192(e0.b)):ivec3(clamp(floor(e0+.5),0.,255.)),E1=md==0?ivec3(q192(e1.r),q192(e1.g),q192(e1.b)):ivec3(clamp(floor(e1+.5),0.,255.));
  if(E1.r+E1.g+E1.b<E0.r+E0.g+E0.b){ivec3 t=E0;E0=E1;E1=t;}
  vec3 f0=vec3(E0),f1=vec3(E1),v=f1-f0;float n=dot(v,v),u=n>0.?1./n:0.;for(int i=0;i<16;i++)t_[i]=dot(p[i]-f0,v)*u;poids(md);
  float er=0.,A=0.,B=0.,D=0.;vec3 x=vec3(0.),y=vec3(0.);
  for(int i=0;i<16;i++){float w=w_[i];vec3 c=floor(f0+v*w+.5)-p[i];er+=dot(c,c);float z=1.-w;A+=z*z;B+=z*w;D+=w*w;x+=z*p[i];y+=w*p[i];}
  if(er<be){be=er;B0=E0;B1=E1;BW=W;BM=md;}
  float det=A*D-B*B;if(det<1e-4)break;e0=clamp((D*x-B*y)/det,0.,255.);e1=clamp((A*y-B*x)/det,0.,255.);}}
 if(BM==0){O=uvec4(0x10242u,0u,rev(BW.y),rev(BW.x));uvec2 v[6];v[0]=c192(B0.r);v[1]=c192(B1.r);v[2]=c192(B0.g);v[3]=c192(B1.g);v[4]=c192(B0.b);v[5]=c192(B1.b);
 ${ISE(17,6)}}else{uvec3 a_=uvec3(B0),b_=uvec3(B1);O=uvec4(BM==1?0x10053u:BM==2?0x103DFu:0x10233u,0u,rev(BW.y),rev(BW.x));${met('a_.r',17,8)}${met('b_.r',25,8)}${met('a_.g',33,8)}${met('b_.g',41,8)}${met('a_.b',49,8)}${met('b_.b',57,8)}}
${fin?DEUXZONES:''}}`;
// deux zones de teintes différentes : le motif de la norme le plus proche du partage naturel, puis soit deux couples de bornes complets (40 niveaux), soit deux teintes + échelle (256 niveaux)
const QI=(()=>{const I=Array(125).fill(0);for(let Q=127;Q>=0;Q--){const b=k=>(Q>>k)&1,n=x=>x^1;let q0,q1,q2;if((Q>>1&3)==3&&(Q>>5&3)==0){q2=(b(0)<<2)|((b(4)&n(b(0)))<<1)|(b(3)&n(b(0)));q1=q0=4}else{let C;if((Q>>1&3)==3){q2=4;C=((Q>>3&3)<<3)|((~(Q>>5)&3)<<1)|b(0)}else{q2=Q>>5&3;C=Q&31}if((C&7)==5){q1=4;q0=C>>3&3}else{q1=C>>3&3;q0=C&7}}if(q0<5&&q1<5&&q2<5)I[q0+5*q1+25*q2]=Q}return I})();
const DEUXZONES=`
 if(be>SEUIL){float er6=1e30,er8=1e30;uint M=0u;for(int i=0;i<16;i++)if(dot(p[i]-m,d)>0.)M|=1u<<i;
 // une étape de 2-moyennes, puis recherche du motif le plus proche
 for(int r=0;r<2;r++){vec3 g0=vec3(0.),g1=vec3(0.);float n1=0.;for(int i=0;i<16;i++)if(((M>>i)&1u)==1u){g1+=p[i];n1+=1.;}else g0+=p[i];if(n1<.5||n1>15.5)break;g1/=n1;g0/=16.-n1;M=0u;for(int i=0;i<16;i++){vec3 x=p[i]-g0,y=p[i]-g1;if(dot(y,y)<dot(x,x))M|=1u<<i;}}
 int bd=99;uint bm=0u;for(int k=0;k<nmot;k++){uint q=texelFetch(motifs,ivec2(k,0),0).r,z=(q^M)&0xFFFFu;z=z-((z>>1)&0x5555u);z=(z&0x3333u)+((z>>2)&0x3333u);z=(z+(z>>4))&0x0F0Fu;int c=int((z+(z>>8))&31u);c=min(c,16-c);if(c<bd){bd=c;bm=q;}}
 // --- a) deux couples de bornes, 40 niveaux, 4 poids
 vec3 e0[2],e1[2];uint code=bm>>16;for(int s=0;s<2;s++){vec3 g=vec3(0.),aa=vec3(0.),bb=vec3(0.);float n=0.;for(int i=0;i<16;i++)if(int((bm>>i)&1u)==s){g+=p[i];n+=1.;}g/=max(n,1.);for(int i=0;i<16;i++)if(int((bm>>i)&1u)==s){vec3 q=p[i]-g;aa+=q*q;bb+=q.xxy*q.yzz;}vec3 ax=axe(aa,bb);float l=1e9,h=-1e9;for(int i=0;i<16;i++)if(int((bm>>i)&1u)==s){float t=dot(p[i]-g,ax);l=min(l,t);h=max(h,t);}e0[s]=g+l*ax;e1[s]=g+h*ax;}
 vec3 i0[2],i1[2];i0=e0;i1=e1;uint W8=0u,W6=0u;ivec3 K0[2],K1[2];ivec4 S6[2];
 for(int r=0;r<3;r++){ivec3 a0[2],a1[2];vec3 f0[2],f1[2];for(int s=0;s<2;s++){for(int c=0;c<3;c++){a0[s][c]=q40(e0[s][c]);a1[s][c]=q40(e1[s][c]);f0[s][c]=u40(a0[s][c]);f1[s][c]=u40(a1[s][c]);}if(f1[s].r+f1[s].g+f1[s].b<f0[s].r+f0[s].g+f0[s].b){ivec3 t=a0[s];a0[s]=a1[s];a1[s]=t;vec3 h=f0[s];f0[s]=f1[s];f1[s]=h;}}
  float er=0.;vec3 A=vec3(0.),B=vec3(0.),x0=vec3(0.),x1=vec3(0.),y0=vec3(0.),y1=vec3(0.);uint w4=0u;
  for(int i=0;i<16;i++){int s=int((bm>>i)&1u);vec3 v=f1[s]-f0[s];float n=dot(v,v),k=n>0.?clamp(floor(dot(p[i]-f0[s],v)/n*3.+.5),0.,3.):0.,w=(k*21.+(k>1.5?1.:0.))/64.,z=1.-w;vec3 c=floor(f0[s]+v*w+.5)-p[i];er+=dot(c,c);w4|=uint(k)<<(2*i);vec3 q=vec3(z*z,z*w,w*w);if(s==0){A+=q;x0+=z*p[i];y0+=w*p[i];}else{B+=q;x1+=z*p[i];y1+=w*p[i];}}
  if(er<er8){er8=er;W8=w4;K0=a0;K1=a1;}
  float dA=A.x*A.z-A.y*A.y,dB=B.x*B.z-B.y*B.y;if(dA>1e-4){e0[0]=clamp((A.z*x0-A.y*y0)/dA,0.,255.);e1[0]=clamp((A.x*y0-A.y*x0)/dA,0.,255.);}if(dB>1e-4){e0[1]=clamp((B.z*x1-B.y*y1)/dB,0.,255.);e1[1]=clamp((B.x*y1-B.y*x1)/dB,0.,255.);}}
 // --- b) teinte + échelle, 256 niveaux, 4 poids
 for(int s=0;s<2;s++){vec3 aa=vec3(0.),bb=vec3(0.);for(int i=0;i<16;i++)if(int((bm>>i)&1u)==s){aa+=p[i]*p[i];bb+=p[i].xxy*p[i].yzz;}vec3 u=abs(axe(aa,bb));float l=1e9,h=-1e9;for(int i=0;i<16;i++)if(int((bm>>i)&1u)==s){float t=dot(p[i],u);l=min(l,t);h=max(h,t);}float k=max(u.r,max(u.g,u.b))*h;if(k>255.)h*=255./k;S6[s]=ivec4(ivec3(clamp(floor(u*h+.5),0.,255.)),int(clamp(floor(256.*max(l,0.)/max(h,1.)+.5),0.,255.)));}
 er6=0.;for(int i=0;i<16;i++){int s=int((bm>>i)&1u);vec3 f1_=vec3(S6[s].rgb),f0_=floor(f1_*float(S6[s].a)/256.),v=f1_-f0_;float n=dot(v,v),k=n>0.?clamp(floor(dot(p[i]-f0_,v)/n*3.+.5),0.,3.):0.,w=(k*21.+(k>1.5?1.:0.))/64.;vec3 c=floor(f0_+v*w+.5)-p[i];er6+=dot(c,c);W6|=uint(k)<<(2*i);}
 if(min(er6,er8)<be){if(er6<=er8){O=uvec4(0x842u|(code<<13)|(6u<<25),0u,0u,rev(W6));uvec4 a_=uvec4(S6[0]),b_=uvec4(S6[1]);${['a_.r','a_.g','a_.b','a_.a','b_.r','b_.g','b_.b','b_.a'].map((v,i)=>met(v,29+8*i,8)).join('')}}
  else{O=uvec4(0x842u|(code<<13)|(8u<<25),0u,0u,rev(W8));uint v;${[0,1,2,3].map(k=>{const L=[['K0[0].r','K1[0].r','K0[0].g'],['K1[0].g','K0[0].b','K1[0].b'],['K0[1].r','K1[1].r','K0[1].g'],['K1[1].g','K0[1].b','K1[1].b']][k],p=29+16*k;return `v=quints(uint(${L[0]}>>3),uint(${L[1]}>>3),uint(${L[2]}>>3));`+met(`uint(${L[0]}&7)`,p,3)+met('v&7u',p+3,3)+met(`uint(${L[1]}&7)`,p+6,3)+met('(v>>3)&3u',p+9,2)+met(`uint(${L[2]}&7)`,p+11,3)+met('v>>5',p+14,2)}).join('')}}}}
`;
// 40 niveaux : quint + 3 bits. code = quint*8+bits
const Q40=(()=>{const U=[];for(let q=0;q<5;q++)for(let m=0;m<8;m++){const a=m&1,b=m>>1&1,c=m>>2&1,B=(c<<8)|(b<<7)|(c<<2)|(b<<1)|c,A=a?511:0;let T=q*26+B;T^=A;T=(A&128)|(T>>2);U.push([T,q*8+m])}U.sort((x,y)=>x[0]-y[0]);return U})();
const F40=`const int V40[40]=int[40](${Q40.map(x=>x[0]).join(',')});const int C40[40]=int[40](${Q40.map(x=>x[1]).join(',')});const int QI[125]=int[125](${QI.join(',')});
int q40(float f){int k=clamp(int(f*39./255.+.5),0,39);int b=k;float e=abs(f-float(V40[k]));if(k>0&&abs(f-float(V40[k-1]))<e){b=k-1;e=abs(f-float(V40[k-1]));}if(k<39&&abs(f-float(V40[k+1]))<e)b=k+1;return C40[b];}
float u40(int c){int q=c>>3,m=c&7,A=(m&1)==1?511:0,b=(m>>1)&1,d=m>>2,B=(d<<8)|(b<<7)|(d<<2)|(b<<1)|d,T=(q*26+B)^A;return float((A&128)|(T>>2));}
uint quints(uint a,uint b,uint c){return uint(QI[int(a+5u*b+25u*c)]);}
`;
P['astc-rgb']=()=>ASTC_RGB(false);P['astc-rgbs']=()=>ASTC_RGB(true).replace('vec3 p[16];float t_[16]',F40+'vec3 p[16];float t_[16]');
P['astc-l']=()=>TETE+`
float p32(float k){return k<16.?2.*k:2.*k+2.;}
void main(){ivec2 o=coin(numero());float p[16],lo=1e9,hi=-1e9;for(int i=0;i<16;i++){p[i]=lit(o+ivec2(i&3,i>>2)).r;lo=min(lo,p[i]);hi=max(hi,p[i]);}
 float e0=lo,e1=hi,B0=lo,B1=hi,be=1e30;uvec3 BW=uvec3(0u);
 for(int r=0;r<PASSES;r++){float f0=floor(e0+.5),f1=floor(e1+.5),v=f1-f0,er=0.,A=0.,B=0.,D=0.,x=0.,y=0.;uvec3 W=uvec3(0u);
  for(int i=0;i<16;i++){float t=v>0.?clamp((p[i]-f0)/v,0.,1.)*32.:0.,k=t<16.?min(floor(t+.5),15.):max(floor(t-.5),16.),w=p32(k)/64.,c=f0+v*w-p[i];er+=c*c;
   uint K=uint(k);int s=i*5,j=s>>5,q=s&31;W[j]|=K<<q;if(q>27)W[j+1]|=K>>(32-q);float z=1.-w;A+=z*z;B+=z*w;D+=w*w;x+=z*p[i];y+=w*p[i];}
  if(er<be){be=er;B0=f0;B1=f1;BW=W;}
  float det=A*D-B*B;if(det<1e-4)break;e0=clamp((D*x-B*y)/det,0.,255.);e1=clamp((A*y-B*x)/det,0.,255.);}
 uint a=uint(B0),b=uint(B1);O=uvec4(0x253u|(a<<17)|(b<<25),(b>>7)|rev(BW.z),rev(BW.y),rev(BW.x));}`;
P['astc-rgba']=()=>TETE+AXE4+Q192+`
float p8(float k){float b=k*9.;return b>32.?b+1.:b;}
void main(){ivec2 o=coin(numero());vec4 p[16],m=vec4(0.);float g[16],sg=0.;for(int i=0;i<16;i++){p[i]=lit(o+ivec2(i&3,i>>2));float a=p[i].a/255.;g[i]=a*a+.002;sg+=g[i];m+=vec4(p[i].rgb*g[i],p[i].a);}m=vec4(m.rgb/sg,m.a/16.);
 mat4 M=mat4(0.);for(int i=0;i<16;i++){vec4 q=p[i]-m;q.rgb*=sqrt(g[i]);M+=outerProduct(q,q);}
 vec4 d=axe4(M);float lo=1e9,hi=-1e9;for(int i=0;i<16;i++){vec4 q=p[i]-m;q.rgb*=sqrt(g[i]);float t=dot(q,d);lo=min(lo,t);hi=max(hi,t);}
 // l'axe est mesuré dans l'espace pondéré par l'opacité : on repart des deux pixels extrêmes
 float gm=sqrt(sg/16.);vec4 dd=vec4(d.rgb/max(gm,.05),d.a),e0=m+lo*dd,e1=m+hi*dd;ivec4 E0,E1,B0,B1;uvec2 W,BW;float be=1e30;
 for(int r=0;r<PASSES;r++){
  E0=ivec4(q192(e0.r),q192(e0.g),q192(e0.b),q192(e0.a));E1=ivec4(q192(e1.r),q192(e1.g),q192(e1.b),q192(e1.a));
  if(E1.r+E1.g+E1.b<E0.r+E0.g+E0.b){ivec4 t=E0;E0=E1;E1=t;}
  vec4 f0=vec4(E0),f1=vec4(E1),v=f1-f0;float er=0.;W=uvec2(0u);
  // moindres carrés : poids différents pour la couleur (opacité) et pour l'opacité elle-même
  float A=0.,B=0.,D=0.,Aa=0.,Ba=0.,Da=0.;vec4 x=vec4(0.),y=vec4(0.);
  for(int i=0;i<16;i++){vec4 gg=vec4(vec3(g[i]),1.);float n=dot(v*gg,v),k=n>0.?clamp(floor(dot((p[i]-f0)*gg,v)/n*7.+.5),0.,7.):0.,w=p8(k)/64.;vec4 c=floor(f0+v*w+.5)-p[i];er+=dot(c*c,gg);
   int s=i*3,j=s>>5,q=s&31;W[j]|=uint(k)<<q;if(q>29)W[j+1]|=uint(k)>>(32-q);
   float z=1.-w;A+=z*z*g[i];B+=z*w*g[i];D+=w*w*g[i];Aa+=z*z;Ba+=z*w;Da+=w*w;x+=z*p[i]*gg;y+=w*p[i]*gg;}
  if(er<be){be=er;B0=E0;B1=E1;BW=W;}
  float det=A*D-B*B,da=Aa*Da-Ba*Ba;if(da<1e-4||det<1e-7)break;e0=clamp(vec4((D*x.rgb-B*y.rgb)/det,(Da*x.a-Ba*y.a)/da),0.,255.);e1=clamp(vec4((A*y.rgb-B*x.rgb)/det,(Aa*y.a-Ba*x.a)/da),0.,255.);}
 O=uvec4(0x18053u,0u,rev(BW.y),rev(BW.x));uvec2 v[8];v[0]=c192(B0.r);v[1]=c192(B1.r);v[2]=c192(B0.g);v[3]=c192(B1.g);v[4]=c192(B0.b);v[5]=c192(B1.b);v[6]=c192(B0.a);v[7]=c192(B1.a);
 ${ISE(17,8)}}`;
// --- BC7, mode 6 : deux bornes RVBA 7 bits + 1 bit commun, 16 poids
const BC7=(alpha)=>TETE+(alpha?AXE4:AXE3)+`
const float PB[16]=float[16](0.,4.,9.,13.,17.,21.,26.,30.,34.,38.,43.,47.,51.,55.,60.,64.);
ivec4 bq(vec4 e,out int pb){vec4 a=clamp(floor(e*.5+.5),0.,127.),b=clamp(floor((e-1.)*.5+.5),0.,127.);vec4 x=a*2.-e,y=b*2.+1.-e;${alpha?'':'x.a=y.a=0.;'}pb=dot(y,y)<dot(x,x)?1:0;return ivec4(pb==1?b:a);}
void main(){ivec2 o=coin(numero());${alpha?`vec4 p[16],m=vec4(0.);float g[16],sg=0.;for(int i=0;i<16;i++){p[i]=lit(o+ivec2(i&3,i>>2));float a=p[i].a/255.;g[i]=a*a+.002;sg+=g[i];m+=vec4(p[i].rgb*g[i],p[i].a);}m=vec4(m.rgb/sg,m.a/16.);
 mat4 M=mat4(0.);for(int i=0;i<16;i++){vec4 q=p[i]-m;q.rgb*=sqrt(g[i]);M+=outerProduct(q,q);}
 vec4 d=axe4(M);float lo=1e9,hi=-1e9;for(int i=0;i<16;i++){vec4 q=p[i]-m;q.rgb*=sqrt(g[i]);float t=dot(q,d);lo=min(lo,t);hi=max(hi,t);}
 float gm=sqrt(sg/16.);vec4 dd=vec4(d.rgb/max(gm,.05),d.a),e0=m+lo*dd,e1=m+hi*dd;`:`vec4 p[16];vec3 m=vec3(0.);for(int i=0;i<16;i++){p[i]=vec4(lit(o+ivec2(i&3,i>>2)).rgb,255.);m+=p[i].rgb;}m/=16.;
 vec3 a=vec3(0.),b=vec3(0.);for(int i=0;i<16;i++){vec3 q=p[i].rgb-m;a+=q*q;b+=q.xxy*q.yzz;}
 vec3 d=axe(a,b);float lo=1e9,hi=-1e9;for(int i=0;i<16;i++){float t=dot(p[i].rgb-m,d);lo=min(lo,t);hi=max(hi,t);}
 vec4 e0=vec4(m+lo*d,255.),e1=vec4(m+hi*d,255.);`}
 ivec4 B0,B1;int P0=0,P1=0;uvec2 BW=uvec2(0u);float be=1e30;
 for(int r=0;r<PASSES;r++){int a0,a1;ivec4 E0=bq(e0,a0),E1=bq(e1,a1);vec4 f0=vec4(E0*2+a0),f1=vec4(E1*2+a1),v=f1-f0;float er=0.;uvec2 W=uvec2(0u);
  float A=0.,B=0.,D=0.,Aa=0.,Ba=0.,Da=0.;vec4 x=vec4(0.),y=vec4(0.);${alpha?'':'v.a=0.;float n=dot(v,v);'}
  for(int i=0;i<16;i++){${alpha?'vec4 gg=vec4(vec3(g[i]),1.);float n=dot(v*gg,v);':'const vec4 gg=vec4(1.,1.,1.,0.);'}float k=n>0.?clamp(floor(dot((p[i]-f0)*gg,v)/n*15.+.5),0.,15.):0.,w=PB[int(k)]/64.;vec4 c=floor(f0+v*w+.5)-p[i];er+=dot(c*c,gg);W[i>>3]|=uint(k)<<((i&7)*4);
   float z=1.-w${alpha?';A+=z*z*g[i];B+=z*w*g[i];D+=w*w*g[i];Aa+=z*z;Ba+=z*w;Da+=w*w':';A+=z*z;B+=z*w;D+=w*w'};x+=z*p[i]*gg;y+=w*p[i]*gg;}
  if(er<be){be=er;B0=E0;B1=E1;P0=a0;P1=a1;BW=W;}
  float det=A*D-B*B;${alpha?'float da=Aa*Da-Ba*Ba;if(da<1e-4||det<1e-7)break;e0=clamp(vec4((D*x.rgb-B*y.rgb)/det,(Da*x.a-Ba*y.a)/da),0.,255.);e1=clamp(vec4((A*y.rgb-B*x.rgb)/det,(Aa*y.a-Ba*x.a)/da),0.,255.);':'if(det<1e-4)break;e0=vec4(clamp((D*x.rgb-B*y.rgb)/det,0.,255.),255.);e1=vec4(clamp((A*y.rgb-B*x.rgb)/det,0.,255.),255.);'}}
 // le premier indice n'a que 3 bits : au besoin on échange les deux bornes
 if((BW.x&8u)!=0u){ivec4 t=B0;B0=B1;B1=t;int q=P0;P0=P1;P1=q;BW=~BW;}
 uvec4 a_=uvec4(B0),b_=uvec4(B1);O=uvec4(64u,0u,0u,0u);
 ${met('a_.r',7,7)}${met('b_.r',14,7)}${met('a_.g',21,7)}${met('b_.g',28,7)}${met('a_.b',35,7)}${met('b_.b',42,7)}${met('a_.a',49,7)}${met('b_.a',56,7)}${met('uint(P0)',63,1)}O.z|=uint(P1);
 O.z|=((BW.x&7u)<<1)|(BW.x&0xFFFFFFF0u);O.w|=BW.y;}`;
P['bc7-rgb']=()=>BC7(false);P['bc7-rgba']=()=>BC7(true);
// --- BC1 / BC4 / BC3 / BC5
const BC1=AXE3+`uvec2 bc1(ivec2 o){vec3 p[16],m=vec3(0.);for(int i=0;i<16;i++){p[i]=lit(o+ivec2(i&3,i>>2)).rgb;m+=p[i];}m/=16.;vec3 a=vec3(0.),b=vec3(0.);for(int i=0;i<16;i++){vec3 q=p[i]-m;a+=q*q;b+=q.xxy*q.yzz;}
 vec3 d=axe(a,b);float lo=1e9,hi=-1e9;for(int i=0;i<16;i++){float t=dot(p[i]-m,d);lo=min(lo,t);hi=max(hi,t);}
 vec3 e0=clamp(m+lo*d,0.,255.),e1=clamp(m+hi*d,0.,255.);const vec3 N=vec3(31.,63.,31.);uvec3 B0=uvec3(0u),B1=uvec3(0u);uint BW=0u;float be=1e30;
 for(int r=0;r<PASSES;r++){uvec3 E0=uvec3(floor(e0/255.*N+.5)),E1=uvec3(floor(e1/255.*N+.5));uvec3 dx=uvec3(3u,2u,3u),dr=uvec3(2u,4u,2u);vec3 f0=vec3((E0<<dx)|(E0>>dr)),f1=vec3((E1<<dx)|(E1>>dr)),v=f1-f0;float n=dot(v,v),u=n>0.?3./n:0.,er=0.,A=0.,B=0.,D=0.;vec3 x=vec3(0.),y=vec3(0.);uint W=0u;
  for(int i=0;i<16;i++){float k=clamp(floor(dot(p[i]-f0,v)*u+.5),0.,3.),w=k/3.;vec3 c=floor(f0+v*w+.5)-p[i];er+=dot(c,c);W|=uint(k)<<(i*2);float z=1.-w;A+=z*z;B+=z*w;D+=w*w;x+=z*p[i];y+=w*p[i];}
  if(er<be){be=er;B0=E0;B1=E1;BW=W;}float det=A*D-B*B;if(det<1e-4)break;e0=clamp((D*x-B*y)/det,0.,255.);e1=clamp((A*y-B*x)/det,0.,255.);}
 uint c0=(B0.r<<11)|(B0.g<<5)|B0.b,c1=(B1.r<<11)|(B1.g<<5)|B1.b;if(c0<c1){uint t=c0;c0=c1;c1=t;BW=~BW;}if(c0==c1)BW=0u;
 // rang 0,1,2,3 le long du segment -> codes 0,2,3,1
 uint h=(BW>>1)&0x55555555u,l=BW&0x55555555u;return uvec2(c0|(c1<<16),((h^l)<<1)|h);}
`;
const BC4=`uvec2 bc4(ivec2 o,int c){float p[16],lo=1e9,hi=-1e9;for(int i=0;i<16;i++){p[i]=lit(o+ivec2(i&3,i>>2))[c];lo=min(lo,p[i]);hi=max(hi,p[i]);}
 float e0=hi,e1=lo,be=1e30,B0=hi,B1=lo;uvec2 BW=uvec2(0u);
 for(int r=0;r<PASSES;r++){float f0=floor(e0+.5),f1=floor(e1+.5);if(f0<=f1&&r>0)break;float v=f1-f0,er=0.,A=0.,B=0.,D=0.,x=0.,y=0.;uvec2 W=uvec2(0u);
  for(int i=0;i<16;i++){float k=v<0.?clamp(floor((p[i]-f0)/v*7.+.5),0.,7.):0.,w=k/7.,q=f0+v*w-p[i];er+=q*q;uint K=k<.5?0u:k>6.5?1u:uint(k)+1u;int s=16+i*3,j=s>>5,t=s&31;W[j]|=K<<t;if(t>29)W[j+1]|=K>>(32-t);float z=1.-w;A+=z*z;B+=z*w;D+=w*w;x+=z*p[i];y+=w*p[i];}
  if(er<be){be=er;B0=f0;B1=f1;BW=W;}float det=A*D-B*B;if(det<1e-4)break;e0=clamp((D*x-B*y)/det,0.,255.);e1=clamp((A*y-B*x)/det,0.,255.);}
 return uvec2(BW.x|uint(B0)|(uint(B1)<<8),BW.y);}
`;
const deux=f=>`void main(){int n=numero()*2;O=uvec4(${f('coin(n)')},${f('coin(n+1)')});}`;
P['bc1']=()=>TETE+BC1+deux(c=>`bc1(${c})`);P['bc4']=()=>TETE+BC4+deux(c=>`bc4(${c},0)`);
P['bc3']=()=>TETE+BC1+BC4+'void main(){ivec2 o=coin(numero());O=uvec4(bc4(o,3),bc1(o));}';P['bc5']=()=>TETE+BC4+'void main(){ivec2 o=coin(numero());O=uvec4(bc4(o,0),bc4(o,1));}';
// --- ETC2 : deux demi-blocs à teinte unique + 4 nuances (héritage ETC1), ou plan incliné ; opacité et relief en EAC
const ETC=`const ivec2 TB[8]=ivec2[8](ivec2(2,8),ivec2(5,17),ivec2(9,29),ivec2(13,42),ivec2(18,60),ivec2(24,80),ivec2(33,106),ivec2(47,183));
// meilleure table pour un demi-bloc de couleur de base c ; rend l'erreur, la table et les indices
vec3 p[16];
float demi(int f,int s,vec3 c,out int t,out uint hi,out uint lo,out vec3 mo){float be=1e30;t=0;hi=lo=0u;mo=c;
 for(int k=0;k<8;k++){vec2 T=vec2(TB[k]);float er=0.;uint H=0u,L=0u;vec3 M=vec3(0.);
  for(int i=0;i<8;i++){int a=f==0?(s*2+(i&1)):(i&3),b=f==0?(i>>1):(s*2+(i>>2));vec3 q=p[b*4+a];float g=dot(q-c,vec3(1./3.)),n=abs(g),m=n*2.<T.x+T.y?T.x:T.y;if(g<0.)m=-m;
   vec3 z=clamp(c+m,0.,255.)-q;er+=dot(z,z);int j=a*4+b;if(m<0.)H|=1u<<j;if(abs(m)==T.y)L|=1u<<j;M+=q-m;}
  if(er<be){be=er;t=k;hi=H;lo=L;mo=M/8.;}}return be;}
vec3 e5(ivec3 v){return vec3((v<<3)|(v>>2));}vec3 e4(ivec3 v){return vec3(v*17);}
uvec2 etc2(ivec2 o){vec3 m=vec3(0.),sx=vec3(0.),sy=vec3(0.);for(int i=0;i<16;i++){p[i]=lit(o+ivec2(i&3,i>>2)).rgb;m+=p[i];sx+=p[i]*(float(i&3)-1.5);sy+=p[i]*(float(i>>2)-1.5);}
 uint BH=0u,BL=0u;float be=1e30;
 for(int f=0;f<2;f++){vec3 c0=vec3(0.),c1=vec3(0.);for(int i=0;i<16;i++){int s=f==0?(i&3)>>1:i>>3;if(s==0)c0+=p[i];else c1+=p[i];}c0/=8.;c1/=8.;
  for(int r=0;r<PASSES;r++){ivec3 a=ivec3(floor(c0*31./255.+.5)),b=ivec3(floor(c1*31./255.+.5)),d=b-a;bool di=all(greaterThanEqual(d,ivec3(-4)))&&all(lessThanEqual(d,ivec3(3)));vec3 C0,C1;
   if(di){C0=e5(a);C1=e5(b);}else{a=ivec3(floor(c0/17.+.5));b=ivec3(floor(c1/17.+.5));C0=e4(a);C1=e4(b);}
   int t0,t1;uint h0,l0,h1,l1;vec3 m0,m1;float er=demi(f,0,C0,t0,h0,l0,m0)+demi(f,1,C1,t1,h1,l1,m1);
   if(er<be){be=er;uvec3 A=uvec3(a),B=uvec3(b),D=uvec3(d&7);BH=(di?(A.r<<27)|(D.r<<24)|(A.g<<19)|(D.g<<16)|(A.b<<11)|(D.b<<8)|2u:(A.r<<28)|(B.r<<24)|(A.g<<20)|(B.g<<16)|(A.b<<12)|(B.b<<8))|(uint(t0)<<5)|(uint(t1)<<2)|uint(f);BL=((h0|h1)<<16)|l0|l1;}
   c0=clamp(m0,0.,255.);c1=clamp(m1,0.,255.);}}
 // plan incliné (dégradés)
 m/=16.;sx/=20.;sy/=20.;vec3 N=vec3(63.,127.,63.)/255.,Oo=clamp(m-1.5*sx-1.5*sy,0.,255.);ivec3 a=ivec3(floor(Oo*N+.5)),h=ivec3(floor(clamp(m+2.5*sx-1.5*sy,0.,255.)*N+.5)),v=ivec3(floor(clamp(m-1.5*sx+2.5*sy,0.,255.)*N+.5));
 const ivec3 g=ivec3(2,1,2),z=ivec3(4,6,4);ivec3 A=(a<<g)|(a>>z),H=(h<<g)|(h>>z),V=(v<<g)|(v>>z);float er=0.;for(int i=0;i<16;i++){ivec3 q=clamp(((i&3)*(H-A)+(i>>2)*(V-A)+4*A+2)>>2,0,255);vec3 w=vec3(q)-p[i];er+=dot(w,w);}
 if(er<be){uvec3 U=uvec3(a),Hh=uvec3(h),Vv=uvec3(v);uint x=(U.r<<25)|((U.g>>6)<<24)|((U.g&63u)<<17)|((U.b>>5)<<16)|(((U.b>>3)&3u)<<11)|((U.b&7u)<<7)|((Hh.r>>1)<<2)|2u|(Hh.r&1u);
  x|=((x>>26)&1u)<<31;x|=((x>>18)&1u)<<23;uint q=((U.b>>3)&3u)+((U.b>>1)&3u);x|=q>=4u?0xE000u:0x400u;BH=x;BL=(Hh.g<<25)|(Hh.b<<19)|(Vv.r<<13)|(Vv.g<<6)|Vv.b;}
 return uvec2(oct(BH),oct(BL));}
`;
const EAC=`const int ME[64]=int[64](2,5,8,14,2,6,9,12,1,4,7,12,1,3,5,12,2,5,7,11,2,6,8,10,3,6,7,10,2,4,7,10,1,5,7,9,1,4,7,9,1,3,7,9,1,4,6,9,2,3,6,9,0,1,2,9,3,5,7,8,2,4,6,8);
// quatre écarts positifs par table ; les négatifs valent -(positif+1). onze=1 : relief sur 11 bits (un multiplicateur nul y donne des pas de 1/8)
float ev(float b,float g,int z){return z==1?clamp(b*8.+4.+g*8.,0.,2047.)*(255./2047.):clamp(b+g,0.,255.);}
uvec2 eac(ivec2 o,int c,int onze){float p[16],lo=1e9,hi=-1e9;for(int i=0;i<16;i++){p[i]=lit(o+ivec2(i&3,i>>2))[c];lo=min(lo,p[i]);hi=max(hi,p[i]);}
 float be=1e30;int BB=int(p[0]),BM=onze==1?0:1,BT=13;
 if(hi-lo>.5||onze==1)for(int t=0;t<16;t++){float R=float(2*ME[t*4+3]+1),m0=clamp(floor((hi-lo)/R+.5),1.,15.);
  for(float mm=max(onze==1?0.:1.,m0-1.);mm<=min(15.,m0+1.);mm+=1.){float ms=mm<.5?.125:mm,b=clamp(floor((lo+hi)*.5+ms*.5+(onze==1?0.:.5)),0.,255.);
   for(int r=0;r<2;r++){float er=0.,me=0.;for(int i=0;i<16;i++){float d=p[i]-(onze==1?(b+.5)*.99658:b),q=1e9,z=0.;
     for(int j=0;j<4;j++){float g=float(ME[t*4+j]);if(d<0.)g=-(g+1.);g*=ms;float w=ev(b,g,onze)-p[i];if(abs(w)<abs(q)){q=w;z=g;}}
     {float g=(d<0.?float(ME[t*4]):-float(ME[t*4]+1))*ms,w=ev(b,g,onze)-p[i];if(abs(w)<abs(q)){q=w;z=g;}}er+=q*q;me+=p[i]-z;}
    if(er<be){be=er;BB=int(b);BM=int(mm);BT=t;}b=clamp(floor(me/16.+(onze==1?0.:.5)),0.,255.);}}}
 uint h=(uint(BB)<<24)|(uint(BM)<<20)|(uint(BT)<<16),l=0u;float ms=BM==0?.125:float(BM);
 for(int i=0;i<16;i++){int a=i>>2,b=i&3;float q=1e9;uint k=4u;for(int j=0;j<8;j++){float g=float(ME[BT*4+(j&3)]);if(j<4)g=-(g+1.);float w=abs(ev(float(BB),g*ms,onze)-p[b*4+a]);if(w<q){q=w;k=uint(j);}}
  int s=45-i*3;if(s>=32)h|=k<<(s-32);else{l|=k<<s;if(s>29)h|=k>>(32-s);}}
 return uvec2(oct(h),oct(l));}
`;
P['etc2-rgb']=()=>TETE+ETC+deux(c=>`etc2(${c})`);P['etc2-rgba']=()=>TETE+ETC+EAC+'void main(){ivec2 o=coin(numero());O=uvec4(eac(o,3,0),etc2(o));}';
P['eac-r']=()=>TETE+EAC+deux(c=>`eac(${c},0,1)`);P['eac-rg']=()=>TETE+EAC+'void main(){ivec2 o=coin(numero());O=uvec4(eac(o,0,1),eac(o,1,1));}';
const MODES={'astc-rgb':2,'astc-rgbs':4},PASSES={'astc-rgb':3,'astc-rgbs':4,'astc-l':3,'astc-rgba':4,'bc7-rgb':4,'bc7-rgba':4,bc1:3,bc3:3,bc4:3,bc5:3,'etc2-rgb':3,'etc2-rgba':3,'eac-r':1,'eac-rg':1};
// --- programmes, cible, tampon
const prog={},comp=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
const VS='#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}';
const programme=f=>{if(prog[f])return prog[f];const s=P[f]().replace(/PASSES/g,PASSES[f]).replace(/MODES/g,MODES[f]).replace(/SEUIL/g,'24.'),p=gl.createProgram(),a=comp(gl.VERTEX_SHADER,VS),b=comp(gl.FRAGMENT_SHADER,s);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(f+' : '+((gl.getShaderInfoLog(b)||'')+(gl.getProgramInfoLog(p)||'')).trim().slice(0,160));
 const u=n=>gl.getUniformLocation(p,n);return prog[f]={p,src:u('src'),niv:u('niv'),srvb:u('srvb'),large:u('large'),nbx:u('nbx'),dim:u('dim'),mot:u('motifs'),nmot:u('nmot'),taille:s.length}};
let motifs=null;const poseMotifs=pr=>{if(!pr.mot)return;gl.activeTexture(gl.TEXTURE1);if(!motifs){motifs=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,motifs);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R32UI,MOTIFS.length,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,MOTIFS.length,1,gl.RED_INTEGER,gl.UNSIGNED_INT,MOTIFS);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)}else gl.bindTexture(gl.TEXTURE_2D,motifs);gl.uniform1i(pr.mot,1);gl.uniform1i(pr.nmot,MOTIFS.length);gl.activeTexture(gl.TEXTURE0)};
let cible=null,cw=0,ch=0,fb=null;const vao=gl.createVertexArray();
const place=(w,h)=>{if(w<=cw&&h<=ch)return;cw=Math.max(cw,w);ch=Math.max(ch,h);if(cible)gl.deleteTexture(cible);cible=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cible);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32UI,cw,ch);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);fb??=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,cible,0)};
const taille=(f,w,h)=>Math.ceil(w/4)*Math.ceil(h/4)*F[f][0];
const octets=(f,w,h,n)=>{let s=0;for(let i=0;i<n;i++)s+=taille(f,Math.max(1,w>>i),Math.max(1,h>>i));return s};
function encode(source,{w,h,niveaux=1,srgb=false,format,garde=null}){const[ob,lin,sr,ext]=F[format];if(!ext)throw Error(format+' absent');const fmt=srgb&&sr?sr:lin,pr=programme(format);
 const tex=gl.createTexture(),n=niveaux;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,n,fmt,w,h);
 const nb=Math.ceil(w/4)*Math.ceil(h/4),lw=ob==16?Math.ceil(w/4):Math.max(1,Math.ceil(w/8));place(lw,ob==16?Math.ceil(h/4):Math.ceil(nb/2/lw));
 const pbo=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,taille(format,w,h)+16*(Math.ceil(w/4)+Math.ceil(h/4)+64),gl.STREAM_COPY);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
 gl.bindVertexArray(vao);gl.useProgram(pr.p);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.STENCIL_TEST);gl.colorMask(true,true,true,true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.uniform1i(pr.src,0);gl.uniform1i(pr.srvb,srgb?1:0);poseMotifs(pr);gl.pixelStorei(gl.PACK_ALIGNMENT,4);
 let tot=0;
 for(let i=0;i<n;i++){const W=Math.max(1,w>>i),H=Math.max(1,h>>i),bx=Math.ceil(W/4),by=Math.ceil(H/4),px=ob==16?bx*by:Math.ceil(bx*by/2),l=ob==16?bx:Math.max(1,Math.ceil(bx/2)),hh=Math.ceil(px/l),sz=bx*by*ob;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,source);gl.uniform1i(pr.niv,i);gl.uniform1i(pr.large,l);gl.uniform1i(pr.nbx,bx);gl.uniform2i(pr.dim,W,H);gl.viewport(0,0,l,hh);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo);gl.readPixels(0,0,l,hh,gl.RGBA_INTEGER,gl.UNSIGNED_INT,0);if(garde){const q=new Uint8Array(sz);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,q);garde.push(q)}gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,pbo);gl.compressedTexSubImage2D(gl.TEXTURE_2D,i,0,0,W,H,fmt,sz,0);gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,null);tot+=sz}
 gl.deleteBuffer(pbo);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);return{tex,octets:tot,fmt}}
// un seul canal (relief, masque), SANS PERTE : copie le rouge de chaque niveau dans une texture R8 (4 fois plus petite que RGBA8)
let sp=null,sf=null;function seul(source,{w,h,niveaux=1}){if(!sp){const p=gl.createProgram();gl.attachShader(p,comp(gl.VERTEX_SHADER,VS));gl.attachShader(p,comp(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D s;uniform int n;out vec4 o;void main(){o=texelFetch(s,ivec2(gl_FragCoord.xy),n);}`));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('seul');sp={p,s:gl.getUniformLocation(p,'s'),n:gl.getUniformLocation(p,'n')}}
 const tex=gl.createTexture();let tot=0;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,niveaux,gl.R8,w,h);sf??=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.bindVertexArray(vao);gl.useProgram(sp.p);gl.uniform1i(sp.s,0);for(const k of[gl.DEPTH_TEST,gl.BLEND,gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST])gl.disable(k);gl.colorMask(true,true,true,true);gl.bindTexture(gl.TEXTURE_2D,source);
 for(let i=0;i<niveaux;i++){const W=Math.max(1,w>>i),H=Math.max(1,h>>i);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,i);gl.uniform1i(sp.n,i);gl.viewport(0,0,W,H);gl.drawArrays(gl.TRIANGLES,0,3);tot+=W*H}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);return{tex,octets:tot,fmt:gl.R8}}
// relit une texture (compressée ou non) en octets RGBA codés comme l'original : sert à mesurer la qualité
let dp=null,dt=null,df=null;function relit(tex,{w,h,niveau=0,srgb=false}){if(!dp){const p=gl.createProgram();gl.attachShader(p,comp(gl.VERTEX_SHADER,VS));gl.attachShader(p,comp(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D s;uniform int n,c;out vec4 o;float oe(float c){return c<=.0031308?c*12.92:1.055*pow(c,1./2.4)-.055;}void main(){o=texelFetch(s,ivec2(gl_FragCoord.xy),n);if(c==1)o.rgb=vec3(oe(o.r),oe(o.g),oe(o.b));}`));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('relit');dp={p,s:gl.getUniformLocation(p,'s'),n:gl.getUniformLocation(p,'n'),c:gl.getUniformLocation(p,'c')}}
 const W=Math.max(1,w>>niveau),H=Math.max(1,h>>niveau),t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,W,H);df??=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,df);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindVertexArray(vao);gl.useProgram(dp.p);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.uniform1i(dp.s,0);gl.uniform1i(dp.n,niveau);gl.uniform1i(dp.c,srgb?1:0);gl.viewport(0,0,W,H);gl.drawArrays(gl.TRIANGLES,0,3);const px=new Uint8Array(W*H*4);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);gl.deleteTexture(t);return px}
return{MOTIFS,encode,seul,relit,octets,taille,F,P,programme,PASSES,dispo:Object.fromEntries(Object.entries(F).map(([k,v])=>[k,!!v[3]])),vide(){if(cible)gl.deleteTexture(cible);cible=null;cw=ch=0}}}
if(typeof globalThis!=='undefined')globalThis.creeEncodeur=creeEncodeur;
