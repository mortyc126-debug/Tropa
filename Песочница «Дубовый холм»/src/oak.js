// The same cut edge masks the kits and defines the recessed bark. Light
// catches the lower and right inner walls, leaving the overhang in shade.
const oakCavity=[
 '.........d.......',
 '.......rdc.......',
 '......rccddd.....',
 '.....rcbbaaac....',
 '....rcba0000ac...',
 '...hrba000000bc..',
 '...rca00000012c..',
 '..src000000012bd.',
 '..rba0000000123c.',
 '..rba0000000123c.',
 '..hca0000001123c.',
 '..rba0000000123c.',
 '..rcb0000001123d.',
 '..src100001122rd.',
 '...rc211112233c..',
 '...hr3223323hrd..',
 '....hrrhsshrdc...',
 '.....rcbbcrdd....',
 '.....drhhhrc.....',
 '......bdcrd......',
 '.......d.d.......'
];
const hollowColors={
 d:[57,38,27],c:[77,49,32],r:[121,78,43],h:[158,107,61],s:[192,142,81],
 b:[45,29,23],a:[31,21,18],0:[16,12,14],1:[42,25,20],2:[73,45,29],3:[109,70,42]
};
function carveHollow(s,x,y){
 oakCavity.forEach((row,j)=>{
  for(let i=0;i<row.length;i++){
   const col=hollowColors[row[i]];
   if(col)s.set(x+i,y+j,col);
  }
 });
 // Splintered grain and dry grasses lining the floor of the hollow.
 for(const [a,b,u,v,tone] of [[2,9,1,6,'d'],[1,6,3,3,'r'],[14,10,15,14,'d'],
   [6,18,4,21,'d'],[5,14,8,15,'r'],[8,15,11,13,'c'],[9,15,12,14,'h'],[6,15,5,13,'c']])
  s.line(x+a,y+b,x+u,y+v,hollowColors[tone]);
}

// The same broadleaf skeleton, materials and light field as the surrounding grove.
// Two load-bearing limbs are trained to fixed anchors before rasterisation.
function summitOak(){
 const tree=growBroad(3178,{h:206,leaves:.93,lone:false},{
  ...BROAD.oak,stems:[1,1],r0:[10,1],lean:.28,trunk:[.68,.04],
  crown:[.52,.04],limbs:[7,2],depth:2,reach:.24,stubs:.12
 });
 tree.hollow=null;
 const stem=tree.S.filter(g=>g.kind==='trunk');
 function limb(start,...knots){
  let a=start;
  for(const [x,z,r] of knots){
   const b=[x,0,z];
   tree.S.push({a,b,r0:r*1.24,r1:r,kind:'limb',id:tree.S.length});
   a=b;
  }
 }
 limb(stem[9].b,[-21,66,8],[-36,76,6],[-59,78,5],[-73,81,4],[-87,96,2],[-93,109,1]);
 limb([-73,0,81],[-89,83,2],[-104,92,1],[-109,101,.5]);
 limb([-36,0,76],[-45,88,3],[-43,107,2],[-55,129,1]);
 limb(stem[10].b,[23,73,9],[39,83,7],[64,78,6],[91,89,5],[106,90,3],[121,108,2],[145,117,.7]);
 limb([91,0,89],[82,103,3],[88,117,1.8],[85,131,.7]);
 limb([39,0,83],[57,98,4],[55,119,2],[72,133,1]);
 const r=mulberry(308);
 for(const [x,z] of [[-93,109],[-109,101],[145,117],[85,131],[-55,129],[72,133]]){
  for(let i=0;i<34;i++)tree.LV.push({p:[x+(r()-.5)*18,r()*7,z+(r()-.5)*13],n:6});
 }
 // Fill the upper silhouette with younger forks, retaining gaps between sprays.
 function fork(a,angle,len,radius,depth){
  const b=[a[0]+Math.cos(angle)*len,a[1]+(r()-.5)*8,a[2]+Math.sin(angle)*len];
  tree.S.push({a,b,r0:radius,r1:radius*.68,kind:depth?'branch':'twig',id:tree.S.length});
  if(depth){
   for(const side of [-1,1])fork(b,angle+side*(.35+r()*.48),len*.74,radius*.61,depth-1);
  }else{
   for(let j=0;j<20;j++){
    const u=r()*TAU,d=Math.sqrt(r())*10;
    tree.LV.push({p:[b[0]+Math.cos(u)*d,b[1]+r()*5,b[2]+Math.sin(u)*d*.84],n:6});
   }
  }
 }
 for(const [x,z,a,l] of [[85,131,1.3,18],[72,133,2.1,19],[-55,129,1.35,22],
  [-93,109,1.6,17],[121,108,1.15,14],[-43,107,2.5,15]]){
  fork([x,0,z],a,l,2.2,2);
 }
 tree.tone=.14;
 // The old oak has a much deeper crown than a sapling. Keep soft skylight
 // in the bark furrows and let the sun reach the lower sprays.
 tree.bark=[[65,48,35],[90,66,46],[117,89,61],[149,118,82]];
 tree.shK=.26;
 tree.fixedBase=true;
 return tree;
}

PF.ancientOak=()=>{
 const tree=summitOak(),rest=renderTree(tree),pad=Math.ceil(tree.H*.13)+2;
 const X=rest.ax+pad,Y=rest.ay,s=new Spr(rest.s.w+2*pad,rest.s.h+2),r=mulberry(171);
 for(let y=0;y<rest.s.h;y++){
  const i=y*rest.s.w*4;
  s.d.set(rest.s.d.subarray(i,i+rest.s.w*4),(y*s.w+pad)*4);
 }
 const model={s,ax:X,ay:Y,tree,leafPts:rest.leafPts.map(([x,y])=>[x+pad,y])};
 const wood=[[42,30,24],[66,44,28],[98,64,39],[138,93,56],[186,140,83],[211,178,116]];
 const line=(x,y,u,v,c)=>s.line(X+x,Y+y,X+u,Y+v,wood[c]);
 const oval=(x,y,w,h,c)=>s.ell(X+x,Y+y,w,h,wood[c]);
 carveHollow(s,X-13,Y-49);

 // Four continuous runs of rope, each looped over the limb and knotted below the plank.
 for(const side of [-1,1]){
  const x=-48+side*9, top=side<0?-82:-80;
  for(const d of [-1,1]){
   const u=x+d*2;
   line(u,top,u,-9,1);line(u-1,top,u-1,-9,4);
   for(let j=top+3;j<-12;j+=5)line(u-1,j,u,j-1,3);
   for(let i=0;i<3;i++)line(u-1,top+i*2,u+1,top+i*2-1,5);
   oval(u,-8,1.5,1.5,1);line(u-1,-9,u+1,-8,4);
  }
 }
 s.rect(X-61,Y-14,X-35,Y-9,wood[0]);
 for(let i=0;i<2;i++){
  const y=-14+i*3;
  line(-60,y,-36,y,4);line(-60,y+1,-36,y+1,3);
  line(-53+i*6,y+1,-48+i*6,y+1,2);
  for(const x of [-59,-55,-41,-37])oval(x,y,1,1,1);
 }
 // Interwoven sticks around a grass-lined cup in the right fork.
 oval(94,-96,11,5,0);oval(94,-98,10,4,3);oval(94,-98,8,3,1);
 for(const [x,y] of [[90,-98],[95,-99],[99,-97]]){
  s.ell(X+x,Y+y,2,2.7,[152,171,140]);s.ell(X+x-1,Y+y-1,1,1.6,[222,218,178]);
  s.set(X+x+1,Y+y,[101,95,67]);
 }
 for(let i=0;i<53;i++){
  const x=r()*18-9,y=-96+Math.floor(r()*5)-Math.abs(x)*.25;
  line(91+x,y,97+x,y+(i%2?2:-2),1+i%4);
 }
 line(85,-95,80,-99,2);line(102,-96,107,-100,3);
 // At the front, the root flare extends much farther than the trunk.
 // Scan only the grounded part of the rest pose, excluding the swing.
 const solids=[[-61,-4,-35,2]],reach=Math.ceil(tree.R0*2.35);
 for(let y=-Math.ceil(tree.R0);y<s.h-Y;y++){
  let left=null;
  for(let x=-reach;x<=reach+1;x++){
   if(x<=reach&&s.has(X+x,Y+y)){
    if(left===null)left=x;
   }else if(left!==null){
    const prev=solids[solids.length-1];
    if(prev[3]===y&&prev[0]===left&&prev[2]===x)prev[3]++;
    else solids.push([left,y,x,y+1]);
    left=null;
   }
  }
 }
 return {...model,solids};
};

// Copy the decorated foot and nest into every pose. All upper branches and
// leaves are projected from the bent 3D skeleton, including their lighting.
function finishOakWind(job,frames){
 const o=job.summit,{w,h,ay,ax}=job,rest=o.sp.s.d;
 o.fcv=frames.map(pixels=>{
  const base=(ay-89)*w*4;
  pixels.set(rest.subarray(base),base);
  for(let y=ay-103;y<ay-89;y++){
   const first=(y*w+ax+79)*4;
   pixels.set(rest.subarray(first,first+30*4),first);
  }
  return new Spr(w,h,pixels).canvas();
 });
 o.sp.tree=null;
 o.windJob=null;
}
function oakWind(o){
 if(o.fcv||o.windJob?.fasked)return;
 const summit=o.sp.tree,box={ax:o.ax,ay:o.ay,w:o.mw,h:o.mh};
 const job=o.windJob={...box,summit:o,seed:summit.seed,nk:{k:'oak'},cv:o.cv,fasked:true};
 if(twSend(job,{summit,box,bends:LIB_B}))return;
 // Browsers without workers can build one pose per idle callback.
 const frames=[];
 function next(){
  frames.push(renderTree(summit,LIB_B[frames.length],box).s.d);
  if(frames.length===LIB_B.length)finishOakWind(job,frames);
  else (window.requestIdleCallback||window.setTimeout)(next);
 }
 requestAnimationFrame(next);
}
