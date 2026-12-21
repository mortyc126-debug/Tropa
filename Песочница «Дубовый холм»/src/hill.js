function muteHillMaster() {
  const gain=SND.master.gain;
  gain.setTargetAtTime(0,SND.ctx.currentTime,.1);
  gain._last=0;
}

// Plan in local decimetres. Counterclockwise ascent from the eastern fork.
const hillX=600,hillY=530,hillOuter=420,hillTop=61,turn=3.5*Math.PI;
const spiralAt=t=>[hillX+(hillOuter-359*t)*Math.cos(turn*t),hillY-(hillOuter-359*t)*Math.sin(turn*t)].map(Math.round);
const spiral=Array.from({length:133},(_,i)=>spiralAt(i/132));
spiral.push([566,589]);
const hillPaths=[
 {id:'spiral',mat:'path',line:spiral,w:10,rough:.36},
 {id:'east',mat:'road',line:[[1020,530],[1036,602],[1074,642],[1134,625],[1195,541],[1220,475]],w:13},
 {id:'south',mat:'path',line:[[1074,642],[991,785],[842,901],[626,971],[558,1080]],w:10},
 {id:'west',mat:'path',line:[[626,971],[424,957],[245,826],[145,621],[146,421],[195,305],[134,201],[-20,144]],w:10}
];
// Flatten the cross-slope on the trail while keeping the climb along it.
function hillHeight(x,y){
  const w=PLACES.koltso.W;
  if(!w)return null;
  const dx=x-w.ox-hillX,dy=y-w.oy-hillY;
  let r=Math.hypot(dx,dy);
  if(r>=480)return null;
  const blend=smst((r-414)/66);
  if(r>54 && r<442){
    const pitch=359/turn, step=pitch*2*Math.PI;
    const base=hillOuter+Math.atan2(dy,dx)*pitch;
    const mid=base+Math.round((r-base)/step)*step;
    if(mid>=60 && mid<=422)r+=(mid-r)*.89*(1-smst((Math.abs(mid-r)-11)/44))*smst((mid-60)/36)*smst((422-mid)/32);
  }
  r=terraceRadius(r,Math.atan2(dy,dx));
  const u=Math.max(0,Math.min(1,(r-75)/350));
  return 56*(1-u*u*(3-2*u))+blend*(tLarge(x,y)+tMid(x,y));
}
function hillReadout(){
  const h=hillHeight(R.x,R.y);
  return h===null || h<2?'':' · +'+(h/10).toFixed(1).replace('.',',')+' м';
}

// Octagonal pavilion, copper seams and ochre carved trim.
PF.rotunda=()=>{
  const ring=(i,r,z)=>[Math.cos((i+.5)*Math.PI/4)*r*1.40,20+Math.sin((i+.5)*Math.PI/4)*r,z];
 const [model]=t3sprite(()=>{
  const m=T3(),oak=[101,72,49],sun=[157,125,86],dark=[73,49,32],patina=[77,81,63];
  m.seed=442;
  const shingles=(x,n,z,c)=>{
   const row=Math.floor(z/2.8), seam=(Math.floor(x*.85+n+row*3)%6+6)%6;
   const fleck=Math.sin(Math.floor(x)*19+Math.floor(n)*37+row);
   if(fleck>.76&&n<14&&x<0)return [92,96,55];
   const lum=(seam===0?.81:1)+fleck*.085;
   return c.map(v=>v*lum);
  };

  const post=(x,n,z,r,h,c)=>t3box(m,x-r,n-r,z,x+r,n+r,z+h,c);
  for(let i=0;i<8;i++){
   const [x,n]=ring(i,22,0);
   post(x,n,0,2.4,4,dark);post(x,n,4,1.18,26,oak);
   for(const z of [5,23,26])post(x,n,z,1.65,1.3,sun);
   for(const [a,b,z,h,c] of [[24,24,0,3,oak],[24,24,3,4,sun],[24,24,27,30,oak],[24,24,30,31,sun],[28,28,30,32,dark],[28,6,32,46,patina],[6,0,46,51,patina]]){
    t3face(m,[ring(i,a,z),ring(i+1,a,z),ring(i+1,b,h),ring(i,b,h)],c,[0,20,z-1],z>=32?{tex:shingles}:{});
   }
   t3face(m,[ring(i,24,4),ring(i+1,24,4),[0,20,4]],[127,94,63],[0,20,0],{tex:(x,n)=>Math.round(n)%4===0?[78,56,40]:[126,94,66]});
   t3line(m,ring(i,28,32),ring(i,6,46),[118,113,80]);
   for(const j of [1,2,3,4]){
    const r=28-j*4.4,z=32+j*2.8;
    t3line(m,ring(i,r,z),ring(i+1,r,z),[54,56,46]);
   }
   for(const j of [-1,1]){
    const [u,v]=ring(i+j,22,0);
    t3line(m,[x,n,19],[x+(u-x)*.35,n+(v-n)*.35,27],dark);
   }
   if(i!==5){
    const end=ring(i+1,22,0);
    for(let k=1;k<6;k++)post(x+(end[0]-x)*k/6,n+(end[1]-n)*k/6,4,.5,7,oak);
    t3line(m,ring(i,22,11),ring(i+1,22,11),sun);
   }
  }
  for(const x of [-18,18]){
   t3box(m,x-3,1,1,x+3,6,6,dark);
   for(let i=0;i<7;i++)post(x-3+i,3,6,.55,2+i%3,i%2?[153,44,28]:[196,103,34]);
  }
  t3box(m,-13,-5,0,13,0,2,oak);
  t3box(m,-13,-2,2,13,1,3,sun);
  post(0,20,50,.8,6,sun);post(0,20,55,1.6,2,sun);
  return m;
 },[0]);
 // Use the projected deck polygon, not the overhanging eaves.
 const rim=Array.from({length:8},(_,i)=>t3p(ring(i,24,0)));
 const solids=[[-14,0,13,5],[-21,-6,-13,0],[15,-6,23,0]];
 for(let y=-42;y<2;y++){
  const xs=[];
  for(let i=0;i<8;i++){
   const [x0,y0]=rim[i],[x1,y1]=rim[(i+1)%8];
   if((y0>y+.5)!==(y1>y+.5))xs.push(x0+(x1-x0)*(y+.5-y0)/(y1-y0));
  }
  if(xs.length===2)solids.push([Math.min(...xs),y,Math.max(...xs),y+1]);
 }
 return {...model,solids};
};
PF.blaze=({seed})=>{
 const [model]=t3sprite(()=>{
  const m=T3();m.seed=seed;
  t3box(m,-1,-1,0,1,1,12,[104,65,41]);
  for(const z of [7,10])t3box(m,-1.2,-1.2,z,1.2,1.2,z+2,[231,215,164]);
  t3box(m,-1.3,-1.3,9,1.3,1.3,10,[180,46,25]);return m;
 },[0]);
 return {...model,solids:[[-1,-1,1,1]]};
};

const grove=[];
function hillTree(x,y,sz,seed,t='decid'){
 grove.push({id:'tree-'+seed,t,x,y,sz,seed,bt:'oak'});
}
const hillRand=mulberry(4281);
for(let i=0;i<132;i++){
 const a=i*2.39996,r=134+hillRand()*272;
 const x=Math.round(600+Math.cos(a)*r),y=Math.round(530+Math.sin(a)*r);
 if([true,false].some(outer=>Math.abs(r-hillBank(r,Math.atan2(y-530,x-600),outer))<18))continue;
 if(spiral.some(([u,v])=>Math.abs(u-x)<25 && y>v && y-v<87))continue;
 if((y>584 && y<674 && x>510 && x<745) || spiral.some(([u,v])=>Math.hypot(u-x,v-y)<37)||grove.some(o=>Math.hypot(x-o.x,y-o.y)<38))continue;
 hillTree(x,y,1+hillRand()*.51,8800+i,i%7?'decid':'rowan');
}
for(const [i,[x,y]] of [[954,562],[1055,497]].entries())hillTree(x,y,1.28,7726+i);
// Keep the upper landing open without changing the seeded lower slopes.
for(let i=grove.length-1;i>=0;i--)
 if(Math.hypot(grove[i].x-600,grove[i].y-530)<166)grove.splice(i,1);
// Low, worn stone edging at the inner bank. Passable like loose trail stones.
PF.hillStone=({seed})=>{
 const s=new Spr(16,10),r=mulberry(seed);
 const c=94+Math.floor(r()*40);
 s.ell(8,7,7,2,[58,46,34,95]);
 s.ell(8,5,6,3,[c-28,c-30,c-39]);s.ell(7,4,6,2,[c+20,c+14,c-1]);
 s.line(4,3,8,3,[c+40,c+34,c+13]);
 for(let i=0;i<14;i++)s.set(3+r()*8,3+r()*3,r()<.5?[114,107,58]:[c,c-8,c-12]);
 return {s,ax:8,ay:7,flat:true,solids:[]};
};
const stones=[];
for(const mid of [.13,.42,.67,.91]){
 for(let j=-6;j<=6;j++){
  const t=mid+j*13/(turn*(hillOuter-359*mid)),a=turn*t;
  const r=hillOuter-359*t-16-hillRand()*2;
  stones.push({id:'edge-'+stones.length,p:'hillStone',seed:214+stones.length,x:Math.round(600+r*Math.cos(a)),y:Math.round(530-r*Math.sin(a))});
 }
}
const markers=[];
for(let i=6;i<130;i+=8){
 const [x,y]=spiral[i],a=turn*i/132;
 markers.push({id:'mark-'+i,p:'blaze',seed:i,x:Math.round(x-22*Math.cos(a)),y:Math.round(y+22*Math.sin(a))});
}
PLACES.koltso={
 id:'koltso',name:'Дубовый холм',mapAt:[312,1230],mapAnchor:[600,530],
 size:[1200,1060],margin:[240,220],base:'forest',spawn:{x:600,y:591,heading:270},
 trail:{side:['east','west','south']},
 ground:[{id:'clearing',mat:'glade',ellipse:[600,530,457,455],rough:.09},
  {id:'summit',mat:'trodden',ellipse:[599,535,61,40],rough:.22},
  {id:'steps',mat:'path',line:[[600,591],[619,568],[629,546]],w:6},...hillPaths],
 objects:[
  {id:"oak",p:"ancientOak",x:553,y:510},
  {id:'rotunda',p:'rotunda',x:629,y:536},
  {id:'lookout',p:'fence',axis:'x',x:562,y:618,len:58,seed:42},
  {id:'bath',p:'birdbath',x:668,y:562},
  {id:'peak',p:'signpost',dir:-1,text:'СПУСК',x:582,y:569},
  {id:'fork',p:'signpost2',left:'ХОЛМ',right:'ШТОЛЬНЯ',x:1062,y:575},
  ...grove,...markers.filter(o=>Math.hypot(o.x-505,o.y-510)>17),...stones
 ],
 scatter:[{id:'herbs',in:'clearing',n:620,seed:523,clear:6,avoid:[[487,479,692,582]],kinds:[['grass',4],['fern',2],['mush',1],['lowshrub',2],['branch',1]]}],
 forest:{clearing:'clearing',cell:22,zone:.003,reach:2400,stands:[
  {id:'mixed',share:.8,bt:'oak',keep:.54,size:1.13,kinds:[['decid',8],['rowan',1],['birch',1]],underKeep:.48,under:[['fern',3],['lowshrub',2],['grass',3],['mush',1]]},
  {id:'hazel',share:.2,bt:'oak',keep:.4,kinds:[['decid',4],['bare',1],['aspen',1]],underKeep:.6,under:[['fern',3],['grass',3]]}
 ]},
 npcs:[],poi:[
  {id:'top',name:'Дубовый холм',hint:'Влево от беседки начинается спуск. Держитесь красно-белых меток.',x:629,y:543,r:90},
  {id:'foot',name:'Подножие',hint:'За указателем поворот на вершину. Спираль идёт против часовой стрелки.',x:1033,y:548,r:77}
 ],
 exits:[{id:'east',x:1200,y:500,to:'Старая штольня',km:2.2},{id:'west',x:0,y:151,to:'Брошенная деревня',km:2.2},{id:'south',x:570,y:1060,to:'Метеостанция',km:3.1}]
};
