# Humains, les raccords : se relever en tournant ou en partant, s'arrêter net, céder le passage et passer le poids sur une jambe ne font plus sauter le corps.
# À passer après pas_h1 à pas_h4. Usage : python pas_h5_raccord.py DOSSIER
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
 # le cap et la place visés par la transition : hors des sièges, ceux du corps lui-même (il tourne et part déjà sans à-coup) ; rien à rattraper quand elle finit
 ("y1=z.y1=z.y1==null?ys:z.y1+ad(ys-z.y1)*ks,o1=z.o1?z.o1.lerp(os_,ks):(z.o1=os_),",
  "li=!Hu.gl&&z.o1,dy_=li?ad(z.y1-z.yw)*(1-ks):0,y1=z.y1=li?Hu.yaw+dy_:z.y1==null?(Hu.gl?ys:Hu.yaw):z.y1+ad(ys-z.y1)*ks,o1=li?z.o1.sub(z.og).multiplyScalar(1-ks).add(og):z.o1?z.o1.lerp(os_,ks):(z.o1=os_),ecr_=(z.yw=Hu.yaw,z.og=og.clone()),"),
])
f('humain-vie.js',[
 # l'allure commandée retombe à zéro d'un coup (il se tourne, s'accroupit, renonce) : le corps, lui, freine ; la commande est rendue à l'image suivante
 ("(dt,t)=>{JEU_.Hu.t+=dt;","(dt,t)=>{if(JEU_.Hu.vc!=null){JEU_.Hu.v=JEU_.Hu.vc;JEU_.Hu.vc=null}JEU_.Hu.t+=dt;"),
 (" JEU_.Hu.dd=0;if(JEU_.Hu.gl)",
  """ {const H=JEU_.Hu,p=H.vit,v=p?p.v-14*dt:0;if(p&&!H.gl&&H.et=='debout'&&v>H.v+1e-3&&v>.05&&Math.hypot(H.x-p.x,H.z-p.z)<.3){const di=H.dir??p.d,l=v*v/28,ok=m=>HG[cellRaw(H.x+Math.sin(di)*m,H.z+Math.cos(di)*m)];if(H.y||ok(v*dt)&&ok(l)){H.vc=H.v;H.v=v;H.dir=di}}H.vit={v:H.gl||H.et!='debout'?0:H.v,d:H.dir??H.yaw,x:H.x,z:H.z};H.ecb=0}
 JEU_.Hu.dd=0;if(JEU_.Hu.gl)"""),
 # deux corps qui se frôlent : l'écart se prend un peu plus tôt et en douceur
 ("if(d<2.1&&d>.01){const k=Math.min(2.1-d,dt*3.2),nx=JEU_.Hu.x+dx/d*k,nz=JEU_.Hu.z+dz/d*k;if(HG[cellRaw(nx,nz)]){JEU_.Hu.x=nx;JEU_.Hu.z=nz}}",
  "if(d<2.4&&d>.01){JEU_.Hu.ecb=Math.min(3.2,(2.4-d)*9);JEU_.Hu.ecx=dx/d;JEU_.Hu.ecz=dz/d}"),
 (" if(!JEU_.Hu.gl)JEU_.Hu.gvx=JEU_.Hu.gvz=null;",
  """ {const H=JEU_.Hu;H.ecv=H.gl||H.et!='debout'?0:(H.ecv||0)+JEU_.clamp(H.ecb-(H.ecv||0),-22*dt,22*dt);if(H.ecv>.005){const x=H.x+H.ecx*H.ecv*dt,z=H.z+H.ecz*H.ecv*dt;if(HG[cellRaw(x,z)]){H.x=x;H.z=z}else if(HG[cellRaw(x,H.z)])H.x=x;else if(HG[cellRaw(H.x,z)])H.z=z;else H.ecv=0}H.vit.x=H.x;H.vit.z=H.z}
 if(!JEU_.Hu.gl)JEU_.Hu.gvx=JEU_.Hu.gvz=null;"""),
 # le poids passe d'une jambe à l'autre en partant doucement
 ("JEU_.Hu.app=(JEU_.Hu.app||0)+((JEU_.Hu.elan>0?JEU_.Hu.elanS:m>.1?0:JEU_.Hu.apV)-(JEU_.Hu.app||0))*(1-Math.exp(-dt*(JEU_.Hu.elan>0?9:2)));",
  "{const H=JEU_.Hu,b=H.elan>0?H.elanS:m>.1?0:H.apV,w=H.elan>0?14:3.5,x=(H.app||0)-b,k=((H.appv||0)+w*x)*dt,e_=Math.exp(-w*dt);H.app=b+(x+k)*e_;H.appv=((H.appv||0)-w*k)*e_}"),
])
print('ok',d)
