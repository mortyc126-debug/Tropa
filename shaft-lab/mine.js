const rocks=[0,1,2,3].map(d=>new T.IcosahedronGeometry(1,d).attributes.position);
function rock(x,y,z,w,h,d,id='stone',detail=1,color=0xffffff,hard=.64){
 const b=batch(id),p=rocks[detail],phase=rand()*11,angle=rand()*tau,c=C(color);
 const a=[V(),V(),V()],normal=V(),e=V();
 for(let i=0;i<p.count;i+=3){
  for(let j=0;j<3;j++){
   const v=a[j].fromBufferAttribute(p,i+j);
   const k=1+.088*sin(phase+v.x*7+v.z*4)*cos(8*v.y-phase)+.065*sin(6*v.z+phase);
   v.applyAxisAngle(Y,angle);
   const f=t=>Math.sign(t)*pow(abs(t),hard)*k;
   v.set(x+w*(f(v.x)+v.y*.13),y+h*f(v.y),z+d*(f(v.z)-v.y*.21));
  }
  normal.subVectors(a[1],a[0]).cross(e.subVectors(a[2],a[0])).normalize();
  const top=abs(normal.y)>.68,side=abs(normal.x)>.68;
  for(const v of a){
   const u=side&&!top?v.z:v.x,t=top?v.z:v.y,ao=max(.18,min(1,(v.y-y)/h*.39+.73))*max(.14,min(1,(v.y-ground(v.x,v.z))*2.4+.24));
   b.index.push(b.positions.length/3);vertex(b,v.x,v.y,v.z,normal,u*.42+phase,t*.42,c,ao)
  }
 }
}
// The adit cuts into a tilted, stratified ridge.
for(let side of [-1,1]){
 for(let i=0;i<8;i++){
  const x=side*(3.52+i*2.35),z=i?R(-1.9,.05):-1.6;
  let ceiling=side>0?R(6,9):R(4,6);
  if(i>=3&&side<0)ceiling=R(1,2.4);
  for(let y=-.62;y<ceiling;){
   const h=R(.9,1.8);
   rock(x,y+h,z-.43*y,i?R(1.65,2.35):1.47,h*1.14,R(1.4,2.23),rand()<.25?'moss':'stone',3,pick([0xccc6be,0xaaa79f,0xf2eee6,0xcacdd2]),.47);
   y+=1.46*h;
  }
 }
 for(let j=0;j<28;j++){
  const x=side*R(2.48,8.5),z=R(.45,1.5),r=min(abs(x)-2.15,R(.3,1.3));
  rock(x,.08,z,r,r*R(.7,1.62),r*.85,rand()<.36?'moss':'stone',2);
  if(r>.38)circle(x,z,r*.84)
 }
 rect(5.5*side,-.84,3.55,1.65)
}
for(let i=0;i<11;i++)rock(R(-1.8,1.8),R(4.85,7),R(-4,-2.6),R(1.65,2.9),R(1.12,1.75),2.32,'stone',3);
for(let z=-.9;z>-10;z-=2.2){
 for(const s of [-1,1])rock(s*2.62,1.67,z,1.06,2.1,1.7,'stone',2,0x777777);
 rock(0,4,z,2.1,.94,1.7,'stone',2,0x666666)
}
box('plain',0,1.8,-9,4,4,.2,0x080705);
const woodColor=()=>pick([0xd0a47e,0xb79777,0xe2c29f,0x9e7756,0xf7dfc2]);
for(let i=0;i<5;i++){
 let z=.47-i*1.87,w=i?.22:.37,h=i?3.15:3.58,x=i?1.38:1.75;
 for(const s of [-1,1]){
  box('timber',s*x,h/2-.06,z,w,h+.14,w,woodColor(),0,R(-.04,.04),s*.013);
  beam('timber',V(s*x,h-1.11,z),V(s*(x-1.03),h,z),w*.75,w*.79,woodColor());
  if(!i){
   rect(x*s,z,.26,.26);
   box('timber',s*(x+.33),h/2-.08,z-.07,.29,h,.33,0x966944,0,.03,s*.03);
   for(const yy of [.27,.72,2.87,3.34]){
    box('iron',x*s,yy,z,w+.048,.124,w+.05);
    for(const k of [-.115,.115])lineZ(x*s+k,yy,z+.20,.031,.047)
   }
   for(let j=0;j<4;j++)box('timber',s*2.55,.29+j*.35,z-.59,1.4,.318,.24,woodColor(),0,.07,R(-.09,.09));
  }
 }
 box('timber',0,h,z,2*x+w+.4,w*1.2,w+.11,woodColor());
 if(!i){
  box("timber",0,3.74,.86,2.38,.42,.35,0x996c49);
  box('timber',0,3.98,z-.04,4.87,.295,.46,0xc69871,0,.025,.013);
  for(const sx of [-1,1]){
   box('iron',sx*1.77,3.74,z+.268,.15,.86,.051);
   for(const yy of [3.47,3.69,3.96])lineZ(sx*1.77,yy,z+.285,.043,.049)
  }
 }
}
box("plain",0,1.48,-1.47,3.25,3.16,.06,0x151410);
for(let i=0;i<16;i++){
 const x=-1.52+i*.204;
 box('timber',x,1.44,-1.34,.192,R(2.6,3.2),.12,woodColor(),0,.03,R(-.025,.025))
}
for(const h of [.52,1.87])box('timber',0,h,-1.2,3.14,.156,.082,0x926a50);
box('timber',0,1.51,-1.08,3.72,.175,.1,0xa37e60,0,0,.65);
rect(0,-1.53,1.72,.5);
function sign(text,x,y,z,w,h,bg,fg,size,angle=0,stripe=false){
 const cn=document.createElement('canvas');cn.width=1024;cn.height=Math.floor(1024*h/w);
 const g=cn.getContext('2d'),H=cn.height;
 g.fillStyle=bg;g.fillRect(0,0,1024,H);
 if(stripe){
  g.fillStyle='#9c341e';
  for(let i=-1;i<10;i+=2){g.beginPath();g.moveTo(i*120,0);g.lineTo(i*120+120,0);g.lineTo(i*120+58,H);g.lineTo(i*120-62,H);g.fill()}
 }else{
  g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(12,12,1000,H-24);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.font='900 '+size+'px Arial,sans-serif';g.fillText(text,512,H*.54,914)
 }
 for(let j=0;j<33000;j++){g.fillStyle=rand()<.55?'rgba(26,13,6,.22)':'rgba(220,158,92,.13)';g.fillRect(rand()*1024,rand()*H,R(1,6),R(1,5))}
 for(let j=0;j<510;j++) {g.fillStyle='#4a27198a';g.fillRect(rand()*1024,pick([0,H-R(1,17),rand()*H]),R(1,7),R(1,13))}
 const tx=new T.CanvasTexture(cn);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tx,roughness:.72}));
 obj.position.set(x,y,z);obj.rotation.z=angle;obj.receiveShadow=true;scene.add(obj);
 box('iron',x,y,z-.03,w+.025,h+.025,.05,0xffffff,0,0,angle);
 for(const a of [-1,1])for(const b of [-1,1]){
 const xx=a*(w/2-.052),yy=b*(h/2-.046);
 lineZ(x+xx*cos(angle)-yy*sin(angle),y+yy*cos(angle)+xx*sin(angle),z,.016,.018)
 }
}
sign('Ш Т О Л Ь Н Я   № 7',0,3.74,1.08,2.51,.50,'#231d18','#f6dfb4',105,.012);
sign('',0,1.13,.37,3.26,.196,'#e0c999','',0,.085,true);
sign('ВХОД ЗАПРЕЩЁН',.26,1.45,.42,1.06,.265,'#84271a','#ffe8be',108,-.036);
rect(0,.27,1.7,.12);
for(let j=0;j<3;j++)wire([V(-4,4+j*.13,-.1),V(-1.7,3.26,.84),V(-.3,2.95+j*.09,.83),V(1.8,3.14+j*.12,.83),V(5,4.7,-.3)],.012);
// Lanterns, guards and locally lit glass.
let lamps=[];
const glowMap=(()=>{
 const cn=document.createElement('canvas');cn.width=cn.height=128;
 const g=cn.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
 [1,.48,.16,.045,0].forEach((a,i)=>grad.addColorStop([0,.09,.28,.62,1][i],'rgba(255,152,48,'+a+')'));
 g.fillStyle=grad;g.fillRect(0,0,128,128);return new T.CanvasTexture(cn)
})();
function lamp(x,y,z,intensity){
 for(const h of [-.13,.13])rod('iron',V(x,y+h-.03,z),V(x,y+h+.035,z),.126,0xffffff,18);
 for(let i=0;i<6;i++)rod('iron',V(x+.105*cos(i*pi/3),y-.13,z+.105*sin(i*pi/3)),V(x+.105*cos(i*pi/3),y+.13,z+.105*sin(i*pi/3)),.008);
 const glass=new T.Mesh(new T.CylinderGeometry(.091,.091,.22,16),new T.MeshBasicMaterial({color:C(0xffcd6c).multiplyScalar(5)}));glass.position.set(x,y,z);scene.add(glass);
 const l=new T.PointLight(0xff8a30,intensity,5,1.7);l.position.set(x,y,z+.23);scene.add(l);
 const spr=new T.Sprite(new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,depthWrite:false,opacity:.77}));spr.position.copy(l.position);spr.scale.setScalar(1.86);scene.add(spr);lamps.push([l,intensity]);
}
rod('iron',V(-1.72,2.61,.62),V(-1.72,2.61,1.2),.031);rod('iron',V(-1.72,2.61,1.13),V(-1.72,2.4,1.13),.018);
lamp(-1.72,2.25,1.13,4.5);lamp(.95,2.33,-.92,1.6);
// Narrow gauge with spiked sleepers, rolled rail heads and fishplates.
const track=z=>V(rail(z),0,z), tangent=z=>Math.atan(min(.952,max(0,.136*z)));
for(let z=-4;z<13;z+=.53*cos(tangent(z))){
 let x=rail(z),a=tangent(z);
 box('timber',x,.03,z,R(1.44,1.6),.126,.20,woodColor(),0,a+R(-.024,.024),R(-.02,.02));
 for(const k of [-1,1]){
  const X=x+k*.46*cos(a),Z=z-k*.46*sin(a);
  box('iron',X,.109,Z,.268,.03,.164,0xffffff,0,a);
  for(const m of [-1,1])rod('iron',V(X+m*.103*cos(a),.1,Z-m*.103*sin(a)),V(X+m*.103*cos(a),.159,Z-m*.103*sin(a)),.021,0xffffff,6)
 }
}
const railP=(z,s,y)=>V(rail(z)+s*.46*cos(tangent(z)),y,z-s*.46*sin(tangent(z)));
for(let s of [-1,1])for(let z=-4;z<13;z+=.25){
 for(const [id,y,w,h] of [['iron',.138,.129,.03],['rust',.18,.047,.093],['trim',.234,.08,.037]]){
  const a=railP(z,s,y),b=railP(z+.25,s,y),D=b.clone().sub(a);
  box(id,(a.x+b.x)/2,y,(a.z+b.z)/2,w,h,D.length()+.006,0xffffff,0,Math.atan2(D.x,D.z))
 }
}
// Loaded ore tub. Every wheel follows the curve of its own rail.
const cz=5.02,ca=tangent(cz),cx=rail(cz)+.029;
function cartP(x,y,z){return V(cx+x*cos(ca)+z*sin(ca),y,cz+z*cos(ca)-x*sin(ca))}
function cb(id,x,y,z,w,h,d,color,rx=0,rz=0){
 const p=cartP(x,y,z);box(id,p.x,p.y,p.z,w,h,d,color,rx,ca,rz)
}
function tube(x,y,z,x2,y2,z2,r,id='iron',col=0xffffff,n=16){rod(id,cartP(x,y,z),cartP(x2,y2,z2),r,col,n)}
for(const j of [-.51,.51]){
 tube(-.65,.462,j,.65,.462,j,.066);
 for(const s of [-1,1]){
  tube(.41*s,.462,j,.52*s,.462,j,.215,'iron',0xc3bdb7,28);
  tube(.38*s,.462,j,.417*s,.462,j,.24,'iron',0x676767,28);
  tube(.52*s,.462,j,.58*s,.462,j,.095,'rust');
  for(let k=0;k<8;k++)tube(.52*s,.462+.147*cos(k*pi/4),j+.147*sin(k*pi/4),.546*s,.462+.147*cos(k*pi/4),j+.147*sin(k*pi/4),.014,'trim',0xc3bdb7,6)
 }
}
cb('iron',0,.71,0,1.16,.144,1.73,0xc3bdb7);
for(const s of [-1,1]){
 cb('rust',s*.559,1.147,0,.046,.83,1.61,0xbbb2a1,0,-s*.235);
 cb('rust',0,1.143,s*.78,1.14,.81,.048,0xb7b0a7);
 cb('iron',s*.66,1.555,0,.067,.067,1.703);
 cb('iron',0,1.555,s*.826,1.34,.069,.079);
 cb('iron',0,.73,s*.85,1.31,.172,.115);
 for(const k of [-1,0,1]){
  cb('iron',s*.595,1.145,k*.735,.046,.844,.091,0xd1afa2,0,-s*.235);
  cb('iron',k*.512,1.14,s*.817,.084,.815,.044);
  for(let m=0;m<5;m++){
   let y=.84+m*.155;
   tube(s*(.55+m*.036),y,k*.735,s*(.58+m*.036),y,k*.735,.022,'iron',0xffffff,8);
   rod('iron',cartP(k*.512,y,s*.836),cartP(k*.512,y,s*.859),.023)
  }
 }
}
for(let j=0;j<50;j++){
 const x=R(-.369,.369),z=R(-.513,.513),p=cartP(x,1.49+.21*(1-abs(x)-abs(z)),z);
 rock(p.x,p.y,p.z,R(.08,.2),R(.06,.18),.16,'stone',1,0x727274);
}
for(const z of [-.46,0,.46]){const p=cartP(0,0,z);circle(p.x,p.z,.7)}
// Buffers, tow eyes and a slack length of chain on the exposed side.
for(const s of [-1,1]){
 cb('iron',0,.66,s*.942,.33,.13,.166);
 rod('iron',cartP(0,.64,s*.99),cartP(0,.64,s*1.065),.106);
 for(const x of [-.49,-.19,.19,.49])rod('trim',cartP(x,.71,s*.913),cartP(x,.71,s*.932),.026,0x64615a,6)
}
for(let j=0;j<20;j++){
 const t=j/19,z=-.7+t*.62,y=1.48-.34*sin(t*pi),P=cartP(-.704,y,z),loop=[];
 for(let q=0;q<9;q++){
  const a=q*tau/8,d=.049*cos(a);
  loop.push(P.clone().add(V(d*sin(ca)+.022*sin(a)*(j%2),-.063*cos(a)*cos(t*pi)+.023*sin(a)*(1-j%2),d*cos(ca))))
 }
 wire(loop,.008,'trim',0x685846)
}
// Consolidated work area by the left buttress.
for(let n=0;n<3;n++){
 const x=-3.48+n*.62,z=3.12-.12*n,b=ground(x,z),h=.89-.06*n;
 for(let k=0;k<12;k++){
  const a=tau*k/12;
  box('timber',x+.27*sin(a),b+h/2,z+.27*cos(a),.149,h,.046,woodColor(),0,a)
 }
 for(const v of [.1,.45,.9])rod('iron',V(x,b+h*v-.025,z),V(x,b+h*v+.025,z),.31,0x726857,16);
 rod('timber',V(x,b+h-.06,z),V(x,b+h-.035,z),.26,0xd5a875,16);
 circle(x,z,.3);
 if(n===1)lamp(x,b+h+.145,z,1.35)
}
for(let j=0;j<1230;j++){
 const x=R(-4,5),z=R(1,13),r=R(.01,.048);
 if(abs(x-rail(z))<.8)continue;
 rock(x,ground(x,z)+.003,z,r,r*.44,r*.75,'stone',0,pick([0x938271,0xc7ab92,0xbfbbab,0x79716c]))
}
