# Humains : premier et dernier pas sans à-coup, le corps se tourne dès les derniers pas. Usage : python pas_h1_pas.py DOSSIER
import sys
d=sys.argv[1]
NL='\r\n' if b'\r\n' in open(d+'/index.html','rb').read(200000) else '\n'
def f(p,L):
    s=open(d+'/'+p,encoding='utf-8',newline='').read()
    for a,b in L:
        a=a.replace('\n',NL);b=b.replace('\n',NL)
        assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
    open(d+'/'+p,'w',encoding='utf-8',newline='').write(s)
f('index.html',[
 # un pied en l'air garde sa vitesse quand son but ou son allure change (départ, arrêt) ; hauteur et cheville se raccordent de même
 ("const pasH=(A,dt,T,st)=>{","""/* pied en l'air : cubique qui part de la position et de la vitesse du moment et se pose sur le but dans R secondes, vitesse nulle */
const volP=(f,k,b,R,dt)=>{const r=Math.max(R,dt,1e-3),h=dt/r,v=(f['v'+k]||0)*r,e=f[k]-b,h2=h*h,h3=h2*h;f[k]=b+(2*h3-3*h2+1)*e+(h3-2*h2+h)*v;f['v'+k]=((6*h2-6*h)*e+(3*h2-4*h+1)*v)/r},
 /* valeur amortie (taux k) ; quand la marche commence ou s'arrête, l'écart s'éteint en douceur au lieu d'être rattrapé d'un coup */
 raccP=(f,n,b,k,neuf,dt)=>{const o=f['_'+n]||(f['_'+n]={b:f[n]||0,r:0,v:0,d:0});if(neuf){o.r=(f[n]||0)-b;o.v=o.d;o.b=b}else o.b+=(b-o.b)*(1-Math.exp(-dt*k));const w=15,t=(o.v+w*o.r)*dt,e=Math.exp(-w*dt);o.r=(o.r+t)*e;o.v=(o.v-w*t)*e;const x=o.b+o.r;o.d=(x-(f[n]||0))/Math.max(dt,1e-3);f[n]=x};
const pasH=(A,dt,T,st)=>{"""),
 # un pied presque posé quand la marche repart : on lui laisse le temps d'atteindre son nouveau but
 ("w=f.t?Math.min(.95,f.t):.001;","w=f.t?Math.min(.7,f.t):.001;"),
 ("f.sw=f.t?1:0;f.p0=f.pi}Hu.mar=marche;","if(f.t){const y=solH(f.x,f.z);f.oy=y+(f.y-y)/(1-lss(w,.4,1))}f.sw=f.t?1:0;f.p0=f.pi}const neuf=Hu.mar!=null&&Hu.mar!=marche;Hu.mar=marche;"),
 ("f.hy=f.pp=null}if(!f)","f.hy=f.pp=f._lv=f._pi=null}if(!f)"),
 ("w0=clamp((u-.6)/.4,1e-4,.7),e0=w0*w0*(3-2*w0),r=(v,b)","w0=clamp((u-.6)/.4,1e-4,lerp(.7,.35,clamp(d/.5,0,1))),e0=w0*w0*(3-2*w0),r=(v,b)"),
 # le pied qui finit son pas pendant qu'on s'assoit garde aussi sa vitesse
 ("const w0=f.t=Math.min(f.t,.7),","const w0=f.t=Math.min(f.t,.4),"),
 ("f.x=lerp(f.ox,f.bx??hx,e);f.z=lerp(f.oz,f.bz??hz,e);","const R=(1-w)*(.3+.24*Math.min(1.7,f.D+da*.3))+dt;volP(f,'x',f.bx??hx,R,dt);volP(f,'z',f.bz??hz,R,dt);"),
 # en freinant, la portée permise ne rétrécit pas tant que le pied est posé : il n'est plus traîné
 ("M=Math.max(1.15,st*.62+.36);","M=f.M=Math.max(1.15,st*.62+.36,f.M||0);"),
 ("if(!f.sw){f.sw=1;f.p0","if(!f.sw){f.sw=1;f.M=0;f.p0"),
 # le point de pose tient compte de l'allure qu'on aura en y arrivant
 ("L_=-.02+Hu.v*(1-w)*.4*T+st*.5,","rs=(1-w)*.4*T,va=Hu.ac>0?Math.max(Hu.v,Math.min(2.95,Hu.v+Hu.ac*rs*.6)):Math.max(0,Hu.v+(Hu.ac||0)*rs*.6),L_=-.02+(Hu.v+va)*.5*rs+Math.max(.35,st+(va-Hu.v)*.6*T)*.5,"),
 ("  if(marche){f.t=0;\n   if(u<.6){","  if(marche){f.t=0;\n   if(u<.6){f.vx=f.vz=f.vya=f.bw=0;"),
 ("f.x=lerp(f.ox,tx,e);f.z=lerp(f.oz,tz,e);","{const R=(.98-w)*.4*T+dt;/* sur la fin le point de pose ne bouge plus */if(w<.85||f.bw!=1){f.bX=tx;f.bZ=tz;f.bw=w<.85?0:1}volP(f,'x',f.bX,R,dt);volP(f,'z',f.bZ,R,dt);volP(f,'ya',f.ya+ad(Hu.yaw+sg*.09-f.ya),R,dt)}"),
 ("f.ya=f.oa+ad(Hu.yaw+sg*.09-f.oa)*e;",""),
 ("if(f.t){f.t+=dt/(.27+.2*Math.min(1,f.D+da*.3));","f.M=0;if(!f.t)f.vx=f.vz=f.vya=0;if(f.t){const du=.27+.2*Math.min(1,f.D+da*.3),R=(1-f.t)*du;f.t+=dt/du;"),
 ("f.x=lerp(f.ox,hx,e);f.z=lerp(f.oz,hz,e);f.y=lerp(f.oy,solH(hx,hz),e);f.ya=f.oa+ad(Hu.yaw+sg*.14-f.oa)*e;","volP(f,'x',hx,R,dt);volP(f,'z',hz,R,dt);volP(f,'ya',f.ya+ad(Hu.yaw+sg*.14-f.ya),R,dt);f.y=lerp(f.oy,solH(hx,hz),e);"),
 ("f.pi+=(pi-f.pi)*(1-Math.exp(-dt*(f.t?14:24)));f.lv=(f.lv||0)+(lv-(f.lv||0))*(1-Math.exp(-dt*28));\n  const dx=f.x-Hu.x,dz=f.z-Hu.z,lx=","raccP(f,'pi',pi,f.t?14:24,neuf,dt);raccP(f,'lv',lv,28,neuf,dt);\n  const dx=f.x-Hu.x,dz=f.z-Hu.z,lx="),
 # l'orientation finale est connue d'avance : elle est donnée au trajet, qui finit en tournant
 ("[...hleve(),hva(px,pz),hlazy(()=>S.on==occ","[...hleve(),hva(px,pz,2.9,yaw),hlazy(()=>S.on==occ"),
 ("hva(...EVP,2.5),","hva(...EVP,2.5,EVA),"),
 ("hva(...posteFen(k)),","hva(...posteFen(k),2.9,k!='b'?0:Math.PI),"),
])
f('humain-activites.js',[
 ("hva(...g),hlazy(()=>[htourne(","hva(...g,2.9,Math.atan2(b.x-g[0],b.z-g[1])),hlazy(()=>[htourne("),
 ("hva(-23.55,-1.1),","hva(-23.55,-1.1,2.9,Math.atan2(LB.x+23.95,LB.z+1.1)),"),
 ("hva(p.x,p.y>1?-.25:p.z+1),","hva(p.x,p.y>1?-.25:p.z+1,2.9,p.y>1&&p.z>-.25?0:Math.PI),"),
 ("hva(b.x+Math.sin(a)*1.3,b.z+Math.cos(a)*1.3),","hva(b.x+Math.sin(a)*1.3,b.z+Math.cos(a)*1.3,2.9,a+Math.PI),"),
])
