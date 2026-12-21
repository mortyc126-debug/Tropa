// Field instruments. Heights follow the walking character (25 pixels).
(()=>{
 const white=[225,217,185],grey=[131,143,135],steel=[72,83,79],dark=[44,48,44],
       red=[181,66,39],blue=[61,100,103],board=[114,86,60],ochre=[171,124,68];
 function pack(m,foot,labels=[]){
  const frames=t3sprite(()=>m,[0]);
  for(const [text,x,n,z] of labels)t3text(frames,text,[x,n,z],white);
  return {...frames[0],solids:foot.map(t3w)};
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
  const m=T3(),c=[87,129,117],roof=[161,66,44],eave=[111,45,34];
  t3box(m,-59,-1,0,59,64,5,grey);
  t3box(m,-58,0,5,58,63,46,c,{tex:fvBoards(c,3.8,201)});
  for(const x of [-58,57])t3box(m,x-1,-1.2,5,x+2,64,46,white);
  for(const x of [-43,-17,9])lintel(m,x,0,13,17,21);
  for(const n of [10,33,50]){
   t3box(m,58,n-6,13,59,n+6,34,white);
   t3box(m,59,n-5,14,59.7,n+5,33,blue);
   t3line(m,[60,n,14],[60,n,33],white);
  }
  t3box(m,25,-2,5,42,0,35,white);t3box(m,27,-2.5,5,40,-2,33,board,{tex:fvBoards(board,2,41)});
  t3box(m,29,-3,20,38,-2.5,31,dark);t3line(m,[28,-3,17],[31,-3,17],ochre);
  t3box(m,16,-14,0,52,0,5,board);
  for(let i=0;i<4;i++)t3box(m,21,-24+3*i,0,47,-21+3*i,1.3*(i+1),grey);
  for(const x of [18,50]){
   t3box(m,x-1,-14,4,x+1,-12,39,white);
   t3box(m,x-1,-14,15,x+1,0,17,c);
   for(let j=0;j<4;j++)t3line(m,[x,-2-3*j,5],[x,-2-3*j,16],white);
  }
  t3face(m,[[13,-17,37],[55,-17,37],[55,0,42],[13,0,42]],roof,[34,0,0],{tex:fvTin(roof,33)});
  t3box(m,-42,-2,36,6,0,44,blue);
  const a=[-63,-4,45],b=[63,-4,45],d=[63,67,45],e=[-63,67,45],l=[-42,31,69],r=[42,31,69];
  const tin=fvTin(roof,851);
  for(const pts of [[a,b,r,l],[b,d,r],[d,e,l,r],[e,a,l]])
   t3face(m,pts,roof,[0,30,30],{tex:tin,both:true});
  for(const [v,w] of [[a,b],[a,l],[b,r],[l,r],[d,r],[b,d]])t3limb(m,v,w,1,.92,eave);
  t3box(m,-37,32,55,-29,41,80,[142,87,52]);
  t3box(m,-38,31,79,-28,42,82,grey);
  t3cyl(m,36,23,1,55,96,steel);
  for(let i=-2;i<=2;i++)t3line(m,[30,23+i*3,93+i],[42,23+i*3,93+i],steel);
  t3line(m,[36,16,91],[36,30,95],steel);
  // Gutter, downspout, porch light and the last of the marigolds.
  t3limb(m,[-61,-5,45],[60,-5,45],1,1,steel);
  t3limb(m,[-56,-5,45],[-56,-5,3],.95,.95,grey);
  t3limb(m,[-56,-5,3],[-56,-9,2],1,1,steel);
  t3ball(m,[34,-15,35],1.6,1.3,1.7,[215,183,116]);
  t3box(m,31,-16,36,37,-12,37,steel);
  const rnd=mulberry(518);
  for(const x of [-43,-17]){
   t3box(m,x-9,-6,9,x+9,-2,12,board);
   for(let i=0;i<21;i++){
    const u=x+rnd()*16-8,h=12+rnd()*4;
    t3line(m,[u,-5,11],[u+.5,-6,h],[87,105,47]);
    m.dots.push([[u+.5,-6,h],i%3?ochre:red]);
   }
  }
  const out=pack(m,[[-59,-64,59,1],[16,0,52,14],[21,13,47,24]],[['ЮЖНЫЙ',-18,-2.2,40]]);
  out.smoke=[t3p([-33,36,82])];
  out.lights=[{x:33,y:-34,r:23,c:'255,189,111',a:.83,k:'lamp',glare:true}];
  out.drip=[[-64,-41,62,-41,45]];
  return out;
 };
 PF.wxScreen=({large})=>{
  const m=T3(),w=large?13:9,d=large?15:11;
  for(const x of [2-w,w-2])for(const n of [1,d-1]){
   t3cyl(m,x,n,1,0,19,grey);
   t3line(m,[x,n,2],[-x,n,16],steel);
  }
  t3box(m,-w,0,17,w,d,35,steel);
  for(let z=18;z<35;z+=2){
   t3box(m,-w,-1,z,w,d,z+1.25,white);
   t3line(m,[w,0,z],[w,d,z],grey);
  }
  for(const x of [-w,0,w])t3box(m,x-1,-1.5,17,x+1,0,35,white);
  for(const z of [16,34,37])t3box(m,-w-2,-2,z,w+2,d+2,z+1.6,white);
  t3box(m,-1,-2,23,2,0,25,dark);
  if(large){
   for(const x of [-6,6])t3limb(m,[x,-9,0],[x,0,17],.9,.9,board);
   for(let i=1;i<5;i++)t3box(m,-7,-12+i*2,i*3.5,7,-9+i*2,i*3.5+1,ochre);
  }
  return pack(m,[[-w,-d,w,0],...(large?[[-7,0,7,10]]:[])]);
 };
 PF.wxGauge=()=>{
  const m=T3();
  t3cyl(m,0,0,2,0,20,board);t3cyl(m,0,0,4,16,29,grey,{topCol:dark});
  for(let i=0;i<14;i++){
   const a=TAU*i/14,u=Math.sin(a),v=Math.cos(a);
   t3limb(m,[u*7,v*7,17],[u*10,v*10,27],.9,1.65,i%2?white:grey);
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
  return pack(m,[[-11,-4,11,4]]);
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
  const m=T3(),tin=[118,128,119],metal=fvTin(tin,68),w=64;
  const pt=(i,n)=>[Math.cos(i*Math.PI/16)*w,n,8+Math.sin(i*Math.PI/16)*54];
  for(let i=0;i<16;i++){
   t3face(m,[pt(i,0),pt(i+1,0),pt(i+1,82),pt(i,82)],tin,[0,41,0],{tex:metal});
   t3face(m,[pt(i,0),pt(i+1,0),[0,0,0]],steel,[0,20,2]);
   for(let n=0;n<=82;n+=10)t3line(m,pt(i,n),pt(i+1,n),i<4?steel:grey);
  }
  t3box(m,-w,0,0,w,82,9,steel);
  t3box(m,-47,-3,0,47,1,39,dark);
  for(const x of [-48,7]){
   t3box(m,x,-4,0,x+41,-3,37,blue,{tex:fvBoards(blue,2.4,11)});
   for(const z of [1,19,36])t3line(m,[x,-5,z],[x+41,-5,z],grey);
   t3line(m,[x,-5,2],[x+41,-5,36],grey);t3line(m,[x,-5,36],[x+41,-5,2],grey);
  }
  lintel(m,0,0,42,33,8);
  t3box(m,-48,-4,27,-32,-3,35,red);
  return pack(m,[[-64,-82,64,4]],[['02',-40,-5,31]]);
 };
})();

// Both the cup rotor and fabric respond to gusts. Integrate rotation in
// simulation time, never from frame count or camera visibility.
let rotorAngle=0,rotorSpeed=0;
function stepInstruments(dt){
 const air=windAt(OX+1297,OY+790);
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
