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
 tree.tone=.14;
 return renderTree(tree);
}

PF.ancientOak=()=>{
 const model=summitOak(),{s,ax:X,ay:Y}=model,r=mulberry(171);
 const wood=[[42,30,24],[66,44,28],[98,64,39],[138,93,56],[186,140,83],[211,178,116]];
 const line=(x,y,u,v,c)=>s.line(X+x,Y+y,X+u,Y+v,wood[c]);
 const oval=(x,y,w,h,c)=>s.ell(X+x,Y+y,w,h,wood[c]);
 oval(-5,-39,7,10,2);oval(-5,-40,6,9,1);
 s.ell(X-5,Y-39,5,8,[28,20,17]);
 for(let i=0;i<7;i++)line(-11+i,-34+i%3,-10+i,-32+i%2,2+i%2);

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
 return {...model,solids:[[-15,-10,15,8],[-20,-4,20,4],[-61,-5,-35,2]]};
};
