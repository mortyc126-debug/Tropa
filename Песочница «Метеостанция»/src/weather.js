// Field instruments. Heights follow the walking character (25 pixels).
(()=>{
 const white=[225,217,185],grey=[131,143,135],steel=[72,83,79],dark=[44,48,44],
       red=[181,66,39],blue=[61,100,103],board=[114,86,60],ochre=[171,124,68];
 function pack(m,foot,labels=[]){
  const frames=t3sprite(()=>m,[0]);
  for(const [text,x,n,z] of labels)t3text(frames,text,[x,n,z],white);
  return {...frames[0],shadowModel:m,solids:foot.map(t3w)};
 }
 function lintel(m,x,n,z,w,h){
  t3box(m,x-w/2-1,n-1,z-1,x+w/2+1,n+1,z+h+1,white);
  t3box(m,x-w/2,n-1.6,z,x+w/2,n-1,z+h,dark,{tex:(u,v,q)=>
   (q-z>h*.64||u-x>w*.27)?[91,113,116]:[59,72,72]});
  for(const dx of [-w*.24,0,w*.24])t3line(m,[x+dx,n-2,z],[x+dx,n-2,z+h],white);
  t3line(m,[x-w/2,n-2,z+h*.66],[x+w/2,n-2,z+h*.66],white);
  t3box(m,x-w/2-2,n-3,z-1,x+w/2+2,n,z,white);
 }
 PF.wxOffice=()=>{
  const m=T3(),plaster=[186,163,125],base=[120,80,61],cap=[118,61,44];
  // Flat roof, continuous band of glazing and a recessed service entrance.
  t3box(m,-68,-1,0,68,64,7,base);
  t3box(m,-67,0,7,67,63,52,plaster,{tex:(x,n,z,c)=>{
   const row=Math.floor(z/3);
   return z%3<.45||(x+100+row%2*4)%9<.55?cmul(c,.85):c;
  }});
  t3box(m,-61,-1,11,19,0,36,blue);
  for(const x of [-47,-21,5])lintel(m,x,-1,14,22,19);
  for(const n of [12,34,52]){
   t3box(m,67,n-6,13,68,n+6,34,white);
   t3box(m,68,n-5,14,69,n+5,33,blue);
   t3line(m,[69,n,14],[69,n,33],white);
  }
  t3box(m,23,-2,5,45,0,36,blue);t3box(m,25,-2.5,5,42,-2,34,steel);
  for(const x of [26,34])t3box(m,x,-3,19,x+7,-2.5,32,[85,109,113]);
  t3line(m,[38,-3,13],[38,-3,21],white);
  t3box(m,17,-14,0,51,0,6,grey);
  for(let i=0;i<4;i++)t3box(m,21,-24+3*i,0,47,-21+3*i,1.5*(i+1),grey);
  for(const x of [19,49]){
   t3line(m,[x,-14,6],[x,-14,18],steel);t3line(m,[x,-14,18],[x,-1,18],steel);
   t3limb(m,[x,-1,27],[x,-15,37],.8,.8,steel);
  }
  t3box(m,16,-17,36,52,0,38,blue);t3box(m,16,-17,38,52,0,39,grey);
  t3box(m,-58,-3,38,15,0,48,blue);
  t3box(m,48,-2,19,62,0,28,blue);
  t3box(m,-70,-3,51,70,66,54,cap);
  const tin=[151,100,77];
  t3box(m,-68,-1,54,68,64,55,tin,{tex:fvTin(tin,281)});
  for(const n of [2,62]){
   for(let x=-66;x<=66;x+=22)t3line(m,[x,n,55],[x,n,63],steel);
   for(const z of [59,63])t3line(m,[-66,n,z],[66,n,z],steel);
  }
  // Instrument hut on the roof with cable trunking, antenna and receiver.
  t3box(m,-43,26,55,-7,51,74,plaster);
  t3box(m,-45,24,74,-5,53,76,grey);
  for(let z=59;z<71;z+=2)t3box(m,-39,25,z,-23,26,z+1,steel);
  t3cyl(m,-15,34,1,76,108,steel);
  for(let i=-2;i<=2;i++)t3line(m,[-22,34+i*3,105+i],[-8,34+i*3,105+i],steel);
  t3line(m,[-15,27,103],[-15,41,107],steel);
  for(const x of [-39,9])t3line(m,[x,34,55],[-15,34,99],grey);
  t3cyl(m,34,26,1.9,55,72,steel);
  const rim=a=>[34+15*Math.cos(a),23+8*Math.sin(a),75+12*Math.sin(a)];
  for(let i=0;i<16;i++){
   const a=rim(TAU*i/16),b=rim(TAU*(i+1)/16);
   t3face(m,[[34,27,70],a,b],i%2?white:[203,202,183],null,{both:true,clean:true});
   t3line(m,a,b,grey);
   if(i%5===1)t3line(m,a,[34,10,87],steel);
  }
  t3ball(m,[34,10,87],2,2,2,steel);
  t3box(m,53,10,55,64,23,63,grey);
  t3cyl(m,58,16,4,63,64,steel);
  for(const x of [-65,65]){
   t3limb(m,[x,-3,53],[x,-3,3],1,1,grey);
   t3limb(m,[x,-3,3],[x,-8,2],1,1,steel);
  }
  t3ball(m,[34,-15,35],1.6,1.3,1.7,[215,183,116]);
  const out=pack(m,[[-68,-64,68,1],[17,0,51,14],[21,13,47,24]],
   [['МЕТЕОСТАНЦИЯ',-21,-4,43],['02',55,-3,24]]);
  out.lights=[{x:30,y:-20,r:23,c:'255,189,111',a:.83,k:'lamp',glare:true}];
  out.drip=[[-71,-48,69,-48,51]];
  return out;
 };
 PF.wxFence=({axis,len})=>{
  const m=T3(),across=axis==='x';
  const at=(u,z)=>across?[u,0,z]:[-T3S*u,u,z];
  const count=Math.ceil(len/28);
  for(let i=0;i<=count;i++){
   const u=len*i/count;
   t3limb(m,at(u,0),at(u,15),1.2,1,grey);
   t3limb(m,at(u,12),at(u,16),1.1,1,white);
  }
  for(const z of [4,9,13])t3line(m,at(0,z),at(len,z),steel);
  return {...t3sprite(()=>m,[0])[0],shadowModel:m,solids:[across?[-1,-1,len+1,1]:[-1,-len-1,1,1]]};
 };
 PF.wxScreen=()=>{
  const m=T3();
  t3cyl(m,0,3,4,0,2,grey);
  t3cyl(m,0,3,1.4,2,19,white);t3cyl(m,0,3,1.6,13,15,red);
  t3box(m,-9,6,18,9,8,33,grey);
  for(const z of [17,32,35])t3box(m,-10,-2,z,10,9,z+1.5,white);
  for(const s of [-1,1]){
   const x=s*8;
   t3box(m,x-1,0,18,x+1,8,33,white);
   const p=(u,z)=>[x+s*u,-u*.55,z];
   t3face(m,[p(0,18),p(7,18),p(7,33),p(0,33)],steel,null,{both:true});
   for(let z=18;z<=33;z+=2)t3line(m,p(0,z),p(7,z),white);
   t3line(m,p(7,18),p(7,33),white);
   t3box(m,s*3-1,1,20,s*3+1,2,31,white);
   t3line(m,[s*3,0,21],[s*3,0,28+s],s===1?blue:red);
   t3ball(m,[s*3,0,20],1,1,1,dark);
  }
  t3line(m,[-6,1,18],[-5,1,9],dark);
  t3line(m,[-5,1,9],[0,2,6],dark);
  return pack(m,[[-5,-7,5,1]]);
 };
 PF.wxSun=()=>{
  const m=T3();
  // Sunshine recorder, glass sphere and curved card holder.
  for(const x of [-6,6])t3limb(m,[x,0,0],[0,0,20],1,1,steel);
  t3limb(m,[0,7,0],[0,0,20],1,1,grey);t3cyl(m,0,0,8,18,20,grey);
  t3ball(m,[0,0,26],5,5,5,[102,152,162]);
  t3ball(m,[-2,-3,28],1.7,1.4,1.5,white);
  const arc=i=>[8*Math.sin(i*.25),3,29-8*Math.cos(i*.25)];
  for(let i=-7;i<7;i++)t3limb(m,arc(i),arc(i+1),1.5,1.5,ochre);
  return pack(m,[[-6,-7,6,1]]);
 };
 PF.wxGauge=()=>{
  const m=T3();
  t3cyl(m,0,0,2,0,20,grey);t3cyl(m,0,0,5,15,31,white,{topCol:dark});
  const p=(a,r,h)=>[Math.cos(a)*r,Math.sin(a)*r,h];
  for(let i=0;i<16;i++){
   const a=TAU*i/16,b=a+.33;
   t3face(m,[p(a,7,17),p(b,7,17),p(b,12,30),p(a,12,30)],i%2?grey:white,null,{both:true});
   t3line(m,p(a,12,30),p(a+TAU/16,12,30),steel);
  }
  return pack(m,[[-6,-6,6,6]]);
 };
 PF.wxMast=()=>{
  const m=T3();
  for(const x of [-8,8]){
   t3box(m,x-3,-3,0,x+3,4,4,grey);
   t3limb(m,[x,0,3],[x*.23,0,101],1.3,.76,steel);
  }
  for(let i=0;i<10;i++){
   const w=8-.6*i,z=i*10+2;
   t3line(m,[-w,0,z],[w,0,z],steel);
   t3line(m,[-w,0,z],[w-.6,0,z+10],i>6?red:grey);
   t3line(m,[w,0,z],[-w+.6,0,z+10],steel);
   t3box(m,-1,0,z,1,2,z+10,i%2?red:white);
  }
  t3cyl(m,0,0,.85,97,125,steel);
  t3box(m,-12,-1,98,12,1,100,white);
  t3box(m,-7,-2,6,5,2,20,grey);t3box(m,-5,-3,12,3,-2,18,dark);
  t3line(m,[-5,-3,5],[-5,-3,65],board);
  // Conduit, earth bond, clamp and obstruction lamp at the crossarm.
  t3limb(m,[5,-1,12],[12,-1,4],.7,.7,steel);
  t3limb(m,[12,-1,4],[12,-2,0],.7,.7,steel);
  t3box(m,-6,-3,8,-2,-2,11,ochre);
  t3ball(m,[-11,0,101],1.6,1.6,2,red);
  const out=pack(m,[[-11,-4,12,4]]);
  out.lights=[{x:-11,y:-101,r:8,c:'255,73,36',a:.88,k:'lamp',glare:true}];
  return out;
 };
 PF.wxSock=()=>{
  const m=T3();
  t3cyl(m,0,0,6,0,3,grey);
  for(let i=0;i<9;i++)t3cyl(m,0,0,1.25,i*8,8+i*8,i%2?white:red);
  t3ball(m,[0,0,72],2,2,2,steel);
  return pack(m,[[-5,-5,5,5]]);
 };
 PF.wxLight=()=>{
  const m=T3();
  t3cyl(m,0,0,3.4,0,1.3,steel);t3cyl(m,0,0,1.2,1,5,ochre);
  t3ball(m,[0,0,6],1.8,1.8,2,[109,156,174]);
  const lamp=pack(m,[[-2,-2,2,2]]);
  lamp.lights=[{x:0,y:-6,r:8,c:'116,173,239',a:.52,k:'lamp',glare:true}];
  return lamp;
 };
 PF.wxHangar=()=>{
  const m=T3(),tin=[118,128,119],metal=fvTin(tin,68),w=110;
  const pt=(i,n)=>[Math.cos(i*Math.PI/28)*w,n,15+Math.sin(i*Math.PI/28)*83];
  for(let i=0;i<28;i++){
   t3face(m,[pt(i,0),pt(i+1,0),pt(i+1,101),pt(i,101)],tin,[0,41,0],{tex:metal});
   t3face(m,[pt(i,0),pt(i+1,0),[0,0,0]],steel,[0,20,2]);
   for(let n=0;n<=101;n+=10)t3line(m,pt(i,n),pt(i+1,n),i<6?steel:grey);
   t3limb(m,pt(i,-1),pt(i+1,-1),1.5,1.5,grey);
   if(i%4===0)t3line(m,pt(i,0),pt(i,101),steel);
  }
  t3box(m,-w,0,0,w,101,15,steel);
  for(const n of [24,69]){
   t3box(m,-24,n,95,24,n+10,100,steel);
   t3box(m,-25,n-1,100,25,n+11,102,grey);
   for(let x=-22;x<23;x+=4)t3line(m,[x,n-.5,96],[x,n-.5,99],dark);
  }
  t3box(m,-83,-3,0,83,1,63,[33,32,29]);
  for(const x of [-10,-2,6]){
   const h=x===-10?15:8;
   t3box(m,x,-4,0,x+7,-2,h,[83,64,45]);
   t3line(m,[x,-4,0],[x+7,-4,h],board);
  }
  for(const x of [-84,13]){
   t3box(m,x,-5,0,x+71,-4,60,blue,{tex:fvBoards(blue,2.4,11)});
   for(const z of [1,30,59])t3limb(m,[x,-6,z],[x+71,-6,z],.85,.85,grey);
   for(const dx of [0,36]){
    t3line(m,[x+dx,-6,2],[x+dx+35,-6,59],grey);
    t3line(m,[x+dx,-6,59],[x+dx+35,-6,2],grey);
    t3line(m,[x+dx,-6,1],[x+dx,-6,59],steel);
   }
   for(const u of [x+4,x+66])t3box(m,u,-7,0,u+3,-5,4,dark);
  }
  for(const x of [-14,14])t3limb(m,[x,-7,12],[x,-7,21],1,1,dark);
  t3box(m,-88,-6,61,88,-2,64,grey);
  for(const x of [-52,0,52]){
   lintel(m,x,0,68,39,9);
   t3box(m,x-4,-6,63,x+4,-3,66,steel);
   t3box(m,x-3,-7,63,x+3,-6,65,white);
  }
  t3box(m,-11,-3,81,11,0,91,red);
  t3box(m,56,-7,4,77,-6,32,steel);
  t3box(m,59,-8,6,74,-7,30,blue);
  t3box(m,61,-9,20,72,-8,28,dark);
  t3line(m,[70,-9,16],[74,-9,16],white);
  for(const x of [-94,94])for(let i=0;i<5;i++)t3cyl(m,x,-6,2,i*3,i*3+3,i%2?dark:ochre);
  t3box(m,-94,-2,38,-90,0,45,grey);
  const out=pack(m,[[-110,-101,110,6]],[['02',0,-4,86]]);
  out.lights=[-52,0,52].map(x=>({x:x-2,y:-57,r:29,c:'255,189,111',a:.52,k:'lamp',glare:true}));
  return out;
 };
})();

// Both the cup rotor and fabric respond to gusts. Integrate rotation in
// simulation time, never from frame count or camera visibility.
let rotorAngle=0,rotorSpeed=0;
function stepInstruments(dt){
 const air=windAt(OX+wxMastBase[0],OY+wxMastBase[1]);
 rotorSpeed+=(Math.max(0,air-.025)*15-rotorSpeed)*(1-Math.exp(-dt*3));
 rotorAngle=(rotorAngle+dt*rotorSpeed)%TAU;
}
function drawInstruments(o){
 const x=Math.round(o.x),y=Math.round(o.y);
 const pixel=(u,v,c,r=1)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(u),Math.round(v),r,r)};
 const stroke=(a,b,c,r=1)=>{
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));
  for(let i=0;i<=n;i++)pixel(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,c,r);
 };
 const u=WINDX-.3*WINDY,v=WINDY*.66;
 if(o.p==='wxMast'){
  for(let i=0;i<3;i++){
   const a=rotorAngle+TAU*i/3,X=x+9*Math.cos(a),Y=y-125+5*Math.sin(a);
   stroke([x,y-125],[X,Y],'#3b3730');
   pixel(X-2,Y-1,'#363734',4);pixel(X-2,Y-2,'#d7c8a9',3);
  }
  const at=d=>[x+d*u,y-112+d*v];
  stroke(at(-16),at(17),'#302e2a',2);
  for(let j=8;j<=17;j++)stroke([at(j)[0],at(j)[1]-j*.37],[at(j)[0],at(j)[1]+j*.32],'#aa4029');
  for(const s of [-1,1])stroke(at(-17),[at(-10)[0],at(-10)[1]+s*4],'#ede1be');
  return;
 }
 const pressure=clamp(windAt(o.x,o.y)*2.9,0,1);
 let prev=[x,y-72];
 for(let i=1;i<=38;i++){
  const q=i/38,side=(.16+.84*pressure)*i;
  const drop=(1-pressure)*i*(.43+.56*q);
  const p=[x+u*side,y-72+v*side+drop+2*q*pressure*Math.sin(t*7-i*.32)];
  if(i<=6){prev=p;for(const s of [-1,1])pixel(p[0],p[1]+s*i*.7,'#594e41');continue}
  const a=Math.atan2(p[1]-prev[1],p[0]-prev[0]);
  const r=6-q*3.5,edge=k=>[p[0]-k*Math.sin(a),p[1]+k*Math.cos(a)];
  const orange=Math.floor((i-7)/6)%2===0;
  stroke(edge(-r),edge(r),orange?'#a43620':'#988978',2);
  stroke(edge(-r),edge(r*.44),orange?'#e26c34':'#f2dfbe',2);
  prev=p;
 }
}
