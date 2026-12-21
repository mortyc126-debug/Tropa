// Low spreading apple trees. Fruit follows the outer twigs in the wind.
function growApple(seed){
 const r=mulberry(seed+22);
 const T=growBroad(seed,{h:96+r()*19,lone:true,leaves:.82},{
  ...BROAD.oak,stems:[.8,1],trunk:[.38,.06],reach:.23,depth:2,limbs:[5,3],lean:1.6,
  env:[.43,.55,.3],r0:[6,2],angle:[.05,.34]
 });
 T.tone=.46;T.berryCol=[[121,28,21],[194,47,26],[246,122,44]];
 T.fruitRadius=1.05;T.BER=[];
 for(let i=0;i<32&&T.LV.length;i++){
  const [x,n,z]=T.LV[Math.floor(r()*T.LV.length)].p;
  if(T.BER.every(([u,v,h])=>Math.hypot(u-x,v-n,h-z)>6))T.BER.push([x,n-4,z-4]);
 }
 return T;
}
