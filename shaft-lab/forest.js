const grid=batch('earth'),size=224;
for(let j=0;j<=size;j++)for(let i=0;i<=size;i++){
 const x=(i-size/2)*.193,z=(j-size/2)*.193+5,y=ground(x,z);
 const n=V(ground(x-.045,z)-ground(x+.045,z),.09,ground(x,z-.045)-ground(x,z+.045)).normalize();
 const path=min(abs(x-rail(z)),abs(x+1.65*sin(.38*z)-.22)),blend=min(1,max(0,(path-.92)*.91+.24*sin(x*3+z*.8)+.22*cos(z*2.7-x)));
 const c=C(0xffffff);let ao=1;
 for(const o of blockers){
  const d=o.r?Math.hypot(x-o.x,z-o.z)-o.r:Math.hypot(max(0,abs(x-o.x)-o.a),max(0,abs(z-o.z)-o.b));
  if(d<.58)ao=min(ao,.23+1.35*max(d,0));
 }
 if(z<0)ao*=max(.03,1+z*.64);
 c.r=ao*(.89+.09*sin(x+z));c.g=blend;c.b=0;
 vertex(grid,x,y,z,n,x*.39,z*.39,c);
 if(i*j){let k=j*(size+1)+i;grid.index.push(k-size-2,k-1,k,k-size-2,k,k-size-1)}
}
function plants(id,name,col){
 mat(id,name,col,0,{side:T.DoubleSide,alphaMap:textures[name+'_alpha'],alphaTest:.43,roughness:1})
}
plants('fern','fern_02',0xf6d589);plants('pine','fir_tree_01',0x819162);
mat('grass',null,0xffffff,0,{side:T.DoubleSide});mat('debris',null,0xffffff,0,{side:T.DoubleSide});
const green=[0x585628,0x948044,0x6a7323,0x885634,0xb39148],autumn=[0x974720,0xcd8425,0xd46610,0xba7a19,0xda9921,0x814121,0xf3be53];
function leafQuad(b,base,end,right,c,uv,n=Y){
 const i=b.positions.length/3, [x,y,w,h]=uv;
 for(const [v,k,u,t,a] of [[base,-1,x,y,.54],[base,1,x+w,y,.54],[end,1,x+w,y+h,1],[end,-1,x,y+h,1]])
 vertex(b,v.x+right.x*k,v.y+right.y*k,v.z+right.z*k,n,u,t,c,a);
 b.index.push(i,i+1,i+2,i,i+2,i+3)
}
function fern(x,y,z,r){
 const b=batch('fern');
 for(let i=0;i<11;i++){
  const a=i*2.4,l=r*R(.7,1.35),q=R(.35,1),t=V(sin(a),0,cos(a)),rt=V(cos(a),0,-sin(a)).multiplyScalar(l*.096);
  const c=C(pick([0xcdb33c,0xeddc69,0xb7cd58,0xffae3e,0x96a654])).multiplyScalar(2.6);
  const p=V(x,y,z),k=V(x+t.x*l*q*.4,y+l*(.7-q*.27),z+t.z*l*q*.4),m=V(x+t.x*l*q,y+l*(.95-q*.84),z+t.z*l*q);
  leafQuad(b,p,k,rt,c,[.249,.245,.242,.337]);leafQuad(b,k,m,rt,c,[.249,.582,.242,.365])
 }
}
function pine(x,y,z,h,far=false){
 const r=R(.014,.023)*h;
 rod('bark',V(x,y-.25,z),V(x,y+h,z),r,0xffffff,far?5:10,.09);
 if(!far)circle(x,z,r);
 let b=batch('pine'),count=far?30:82,cut=R(.25,.57);
 for(let i=0;i<count;i++){
  const t=i/count,a=i*2.4+rand(),p=V(x,y+h*(cut+t*(1-cut)),z);
  const l=h*(.035+.19*(1-t))*R(.65,1.19),v=V(sin(a),0,cos(a)),end=p.clone().addScaledVector(v,l);
  end.y+=l*R(-.26,.28)+.28;
  if(!far&&i%4===0)rod('bark',p,end,r*.14,0xffffff,5,.12);
  for(let k=0;k<(far?1:2);k++){
   const right=V(v.z,k?.78:-.32,-v.x).multiplyScalar(l*.55);
   leafQuad(b,p,end,right,C(0xffffff).multiplyScalar(R(.65,1.44)),[.136,.222,.356,.383],V(v.x,.7,v.z).normalize())
  }
 }
 if(!far)for(let i=0;i<10;i++){
  const a=i*2.4,p=V(x,y+h*R(.11,cut),z),e=p.clone().add(V(sin(a),R(-.4,.15),cos(a)).multiplyScalar(R(.22,.91)));
  rod('bark',p,e,r*.21,0xc9ba97,6,.22)
 }
}
function broadleaf(x,y,z,h){
 const org=V(x,y-.14,z), b=batch('grass');
 const top=V(x+.36,y+h*.68,z+.02);
 rod('bark',org,top,h*.019,0xe4c49d,10,.42);circle(x,z,.17);
 for(let i=0;i<19;i++){
  const a=R(0,tau),p=org.clone().lerp(top,R(.38,1)),v=V(sin(a),R(.25,.86),cos(a)).multiplyScalar(h*R(.15,.32)),end=p.clone().add(v);
  rod('bark',p,end,.062,0xccb8a7,5,.17);
  for(let k=0;k<4;k++){
   let q=end.clone().add(V(R(-.62,.62),R(-.1,.75),R(-.62,.62)));
   rod('bark',end,q,.021,0xc3aa95,4,.1);
   const c=C(pick(autumn)).multiplyScalar(R(.78,1.66));
   for(let j=0;j<39;j++){
    const u=q.clone().add(V(R(-.44,.44),R(-.28,.28),R(-.44,.44))),v=u.clone().add(V(R(-.18,.18),R(-.15,.15),R(-.18,.18)));
    const side=V(R(-.055,.055),.02,R(-.044,.044)),m=u.clone().lerp(v,.44),idx=b.positions.length/3;
    for(const t of [u,m.clone().add(side),v,m.clone().sub(side)])vertex(b,t.x,t.y,t.z,Y,0,0,c,t===u?.42:1);
    b.index.push(idx,idx+1,idx+2,idx,idx+2,idx+3);
   }
  }
 }
}
for(let i=0;i<136;i++){
 const a=i*2.4,r=R(14,42),x=r*sin(a),z=r*cos(a)+4;
 pine(x,-1+max(0,r-17)*.13,z,R(12,26),true)
}
for(let i=0;i<42;i++){
 const s=pick([-1,1]),x=s*R(6.6,15),z=R(-4,19);
 pine(x,ground(x,z)-.23,z,R(10,19))
}
for(let i=0;i<24;i++)pine(R(-9,12),2,R(-13,-6),R(9,21),true);
for(const [x,z,h] of [[-5.7,2,7],[-5.7,5.6,6.2],[5.7,3.5,8],[6.36,8,7.7],[-6,13,9],[3,15,7],[-2,17,9],[-6,-2,10],[3,-4,12]])broadleaf(x,ground(x,z),z,h);
for(let i=0;i<610;i++){
 const x=R(-9,9),z=R(.78,17),y=ground(x,z),r=R(.035,.117)+(abs(x)>3&&rand()<.22?R(.12,.6):0);
 if(abs(x-rail(z))<1.17||abs(x)<1.9)continue;
 rock(x,y+r*.13,z,r,r*R(.4,.99),r*.84,rand()<.35?'moss':'stone',r<.18?0:1,0xc6beb1);
 if(r>.38)circle(x,z,r*.77)
}
for(let i=0;i<345;i++){
 const x=R(-9,9),z=R(1,16);if(abs(x)<2.33||abs(x-rail(z))<1.19)continue;
 fern(x,ground(x,z)-.052,z,R(.36,1.07))
}
for(let i=0;i<32;i++){
 const x=pick([-1,1])*R(2.4,6);
 fern(x,R(.3,1.7),R(.27,1.02),R(.48,.98))
}
for(let i=0;i<5600;i++){
 const x=R(-8,8),z=R(.3,17),d=min(abs(x-rail(z)),abs(x+1.65*sin(.38*z)-.22));
 if(d<1.48&&rand()<.97)continue;
 const b=batch('grass'),y=ground(x,z)-.018,c=C(pick(green)),l=R(.052,.37)*min(1,d/2);
 for(let j=0;j<9;j++){
  const a=j*2.4,X=x+R(-.09,.09),Z=z+R(-.09,.09),k=b.positions.length/3,w=R(.006,.026),q=R(.27,.83)*l;
  vertex(b,X-w,y,Z,Y,0,0,c,.24);vertex(b,X+w,y,Z+w,Y,0,0,c,.24);vertex(b,X+q*cos(a),y+R(.49,1.38)*l,Z+q*sin(a),Y,0,0,c,1.37);b.index.push(k,k+1,k+2)
 }
}
for(let i=0;i<4900;i++){
 const x=R(-7,7),z=R(.42,17),y=ground(x,z)+.019,a=R(0,tau),l=R(.023,.085),c=C(pick(autumn)).multiplyScalar(R(.38,.93));
 if(abs(x)<1.6&&rand()<.55)continue;
 const b=batch('debris'),k=b.positions.length/3;
 for(let j=0;j<5;j++){
  const t=j*tau/5,u=l*sin(t),v=.58*l*cos(t);
  vertex(b,x+u*cos(a)+v*sin(a),y+(j===0?.025:0),z+u*sin(a)-v*cos(a),Y,0,0,c,j===3?.46:1);
 }
 b.index.push(k,k+1,k+2,k,k+2,k+3,k,k+3,k+4)
}
for(const [x,z,r] of [[-2.37,4.14,.85],[-3.3,4,.65],[3.57,5.04,.94],[-3.45,5.3,1],[4.5,6.1,.85]])fern(x,ground(x,z),z,r);
finish();
