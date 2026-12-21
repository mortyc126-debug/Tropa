// The last bus and the little playground behind the club.
(()=>{
 const {slab,model,iron,stone,timber,ink,chalk}=ZV;
 const red=[162,68,43],gold=[201,146,56],blue=[61,111,125],rust=[121,67,48];
 const tube=(m,a,b,r,c)=>t3limb(m,a,b,r,r,c);
 PF.zStop=({seed})=>{
  const m=T3(),cream=[187,171,139];
  slab(m,0,0,51,18,0,2,stone);
  // Worn tesserae form a sun over rows of fields on the rear wall.
  const mosaic=(x,n,z)=>{
   const u=Math.floor(x/1.5),v=Math.floor(z/1.5);
   if(h2(u,v,seed)>.87||Math.abs(x)%1.5<.16||z%1.5<.13)return stone;
   const d=Math.hypot(u+5,v-11),s=Math.sin(u*.39);
   if(v<6+s)return v<4+s?[82,98,61]:gold;
   if(d<3.6)return red;
   if(d<5||Math.cos(11*Math.atan2(v-11,u+5))>.62)return cream;
   return blue;
  };
  slab(m,0,15,49,2.4,2,26,stone,{tex:mosaic});
  // The wings project clear of the roof. The outer panel faces the road.
  slab(m,14,-1,18,2,2,21,cream);
  slab(m,14,-1.7,16,.8,3,19,blue,{tex:(x,n,z)=>mosaic(x-21,0,z+2)});
  for(const s of [-1,1]){
   slab(m,s*24,3,2,14,2,25,cream,ZV.wall(cream,seed+s));
   tube(m,[22*s,0,2],[22*s,0,27],.84,s===1?rust:blue);
  }
  for(const x of [-14,3])slab(m,x,8,2,4,2,4,iron);
  for(const n of [8,10,12])slab(m,-6,n,24,1.6,6,1,timber);
  for(const z of [8,10])slab(m,-6,12,24,1,z,1.45,timber);
  slab(m,0,-2,54,22,27,2,stone);
  slab(m,0,-3,54,2,23,7,blue);
  slab(m,-17,4,8,1,7,13,timber);
  slab(m,-17,3.4,6,1,8,11,chalk);
  for(let i=0;i<5;i++)t3line(m,[-19,3,10+2*i],[-16+i%3,3,10+2*i],iron);
  zCrack(m,12,14,26,13,551);
  zVines(m,22,-2,18,seed,1);zTangle(m,-16,-2,16,seed,6);
  return model(zAge(m,seed,true),[[-25,-18,25,1]],[['ЗАЛЕСЬЕ',0,-3,26.8,chalk]],1.27);
 };
 // Playground slide with steel rails, a missing rung and a landing.
 PF.zSlide=({seed})=>{
  const m=T3();
  for(const n of [0,8]){
   tube(m,[-10,n,0],[-10,n,22],.64,red);
   tube(m,[-17,n,0],[-11,n,21],.72,blue);
   tube(m,[-11,n,21],[-4,n,21],.7,blue);
   tube(m,[-4,n,21],[-4,n,15],.6,rust);
   tube(m,[-5,n,17],[12,n,3],.86,red);
   tube(m,[12,n,3],[16,n,3],.64,red);
   tube(m,[4,n,0],[4,n,8],.75,blue);
  }
  for(let j=1;j<=6;j++)if(j!==2)tube(m,[-17+j*.8,0,j*2.5],[-17+j*.8,8,j*2.5],.55,rust);
  slab(m,-8,0,8,8,14,1.4,gold);
  t3face(m,[[-5,0,15],[-5,8,15],[12,8,1.5],[12,0,1.5]],stone,[0,4,0],
   {both:true,tex:(x,n,z)=>carWear(stone,x,n,z,seed)});
  slab(m,14,0,5,8,1,1,iron);
  zTangle(m,4,-2,17,seed,6);
  return model(m,[[-17,-8,16,0]]);
 };
 PF.zSandpit=({seed})=>{
  const m=T3();
  slab(m,0,0,25,21,0,1,[149,121,79]);
  for(const x of [-12,12])slab(m,x,0,1.5,22,0,2.7,blue);
  for(const n of [0,21])slab(m,0,n,25,1.5,0,2.7,gold);
  for(const x of [-10,10])slab(m,x,0,4,5,2.5,.9,red);
  tube(m,[0,10,1],[1,10,18],1.2,timber);
  for(let i=0;i<10;i++){
   if(i===3||i===4)continue;
   const p=j=>[1+12*Math.cos(j*TAU/10),10+12*Math.sin(j*TAU/10),15];
   t3face(m,[p(i),p(i+1),[1,10,22]],i%2?red:gold,[1,10,14],{both:true});
   t3line(m,p(i),[1,10,22],timber);
  }
  t3cyl(m,-5,2,1.5,1,3.8,red,{topCol:ink});
  zTangle(m,7,1,10,seed,6);
  return model(zAge(m,seed),[[-13,-22,13,0]]);
 };
 PF.zSwing=({seed})=>{
  const m=T3();
  for(const x of [-17,17]){
   for(const n of [-5,5])tube(m,[x,n,0],[x,0,23],.78,blue);
   tube(m,[x,-3,10],[x,3,10],.55,rust);
  }
  tube(m,[-18,0,23],[18,0,23],1,red);
  for(const x of [-12,-4,4,12]){
   const end=x<0?5:x===4?10:17;
   t3line(m,[x,0,23],[x,0,end],ink);
   for(let z=22;z>end;z-=2)m.dots.push([[x,0,z],stone]);
  }
  slab(m,-8,-2,10,4,4,1.3,timber);
  zTangle(m,14,-5,8,seed,6);
  return model(m,[[-18,-5,-16,5],[16,-5,18,5],[-13,-2,-3,2]]);
 };
})();
