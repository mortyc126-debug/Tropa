// Additions share a depth buffer with the house. The shed, raised attic
// and glazed porch all use the same material palette as the old cottages.
function zHouseDetails(m,form,w,d,h,peak,col,trim,roof,seed,wins){
 const {slab,pane,boarded,iron,timber,pine,stone}=ZV;
 if(form==='sealed'||form==='radio'||form==='shed')zVines(m,-w+1,-2.8,h-3,seed,1);
 if(form==='attic'||form==='bower'){
  const x=form==='attic'?-6:9,r=form==='attic'?14:10;
  slab(m,x,1,r*2,d*.4,h,15,col,{tex:fvBoards(col,2.1,seed)});
  pane(m,x,0,h+3,r,9,trim,seed,2);
  const a=[x-r-2,-2,h+15],b=[x+r+2,-2,h+15],c=[x,-2,h+25];
  t3face(m,[a,b,c],col,null,{both:true,tex:fvBoards(col,3,seed)});
  for(const p of [a,b]){
   t3face(m,[p,c,[x,d*.51,h+25],[p[0],d*.51,h+15]],roof,[x,4,h],{tex:fvTin(roof,seed),both:true});
   t3limb(m,p,c,1,1,trim);
  }
  t3ball(m,[x,-2.7,h+18],1.6,.6,1.6,timber);
 }
 if(form==='porch'){
  slab(m,-13,-13,44,13,0,22,col,{tex:fvBoards(col,3,seed)});
  for(const x of [-27,-13,1])pane(m,x,-13,9,11,10,trim,x+40,2);
  t3face(m,[[-37,-15,21],[11,-15,21],[11,1,27],[-37,1,27]],roof,[0,0,0],{tex:fvTin(roof,seed)});
 }
 if(form==='shed'){
  slab(m,w+10,1,21,d-4,0,18,timber,{tex:fvBoards(timber,2.5,seed)});
  for(const u of [4,14])t3limb(m,[w+u,0,1],[w+u,0,17],1,1,pine);
  t3face(m,[[w-2,-1,25],[w+24,-1,18],[w+24,d,18],[w-2,d,25]],iron,[w+11,5,0],{tex:fvShingle(iron,seed)});
  t3line(m,[w+4,0,3],[w+14,0,15],pine);
 }
 if(form==='sealed'||form==='shed')for(const x of wins)boarded(m,x,-2,13,6,x<0);
 if(form==='attic'||form==='porch'||form==='carved'){
  for(let i=-w+2;i<w;i+=3)slab(m,i,-4.1,1.5,1.3,h-5-(i%2===0?1:0),3,trim);
  for(const x of wins){
   for(const a of [-1,1])t3limb(m,[x+a*7,-2,21],[x,-2,24],.8,.8,trim);
   m.dots.push([[x,-2.1,22],pine]);
  }
 }
 if(form==='radio'||form==='sealed'){
  const x=w-9,n=d*.6;
  t3limb(m,[x,n,peak-6],[x+2,n,peak+23],.63,.43,iron);
  for(let i=0;i<4;i++)t3line(m,[x-4+i,n,peak+22-i*3],[x+8-i,n,peak+22-i*3],stone);
  t3line(m,[x+1,n,peak+12],[x-17,n,peak],iron);
 }
}
(()=>{
 const {model,slab,roof,pane,steps,door,pine,stone,timber,iron,chalk,ink}=ZV;
 PF.zBath=({seed,wide=false})=>{
  const m=T3(),c=wide?[114,79,56]:[99,76,58],w=wide?26:21,d=wide?40:32;
  m.seed=seed;
  slab(m,0,0,w*2,d,0,21,c,{tex:fvLogs(c,2.5,seed)});
  for(const a of [-1,1])for(let i=0;i<8;i++){
   const x=a*(w-1.6);
   t3limb(m,[x,-2,1.4+i*2.5],[x,1,1.4+i*2.5],1.2,1.2,c,{capCol:pine});
  }
  roof(m,0,-3,w*2+6,d+6,21,10,wide?[112,68,46]:[79,75,65],seed);
  door(m,7,0,2,11,17);steps(m,7,15,0,2);
  pane(m,-9,0,10,7,5,pine,seed,2);
  t3cyl(m,-9,d*.55,2.1,26,40,iron);t3cyl(m,-9,d*.55,3,40,41,stone);
  const x=-w-6;
  t3cyl(m,x,-1,5,0,9,pine,{topCol:[58,66,61]});
  for(const z of [1,7])t3cyl(m,x,-1,5.25,z,z+.9,iron);
  t3limb(m,[x-3,0,10],[x+6,-1,10],.7,.7,pine);
  for(let i=0;i<6;i++)t3limb(m,[w-3,-2,17],[w-4+i*.7,-2,11+i%2],.4,1,[101,93,51]);
  if(seed%2)zVines(m,-w+1,-2.5,16,seed,1);
  zTangle(m,0,-4,16,seed,5);
  return model(zAge(m,seed),[[-w,-d,w,1],[0,0,14,6],[x-5,-4,x+5,6]],[],1.45);
 };
 PF.zCellar=({seed})=>{
  const m=T3(),rnd=mulberry(seed),soil=[107,88,60];
  m.seed=seed;
  const turf=(x,n,z)=>vn(x*.18,n*.19,seed)>.39?[103,105,54]:soil;
  t3ball(m,[0,14,0],21,16,14,soil,{tex:turf,seg:14,vs:7,from:.5});
  slab(m,0,-3,20,11,0,12,soil,{tex:fvLogs(soil,2.4,seed)});
  door(m,0,-3,0,12,10);
  for(const x of [-8,8])slab(m,x,-5,2.1,3,0,13,pine);
  slab(m,0,-6,23,9,12,2.3,timber);
  for(let i=0;i<22;i++){
   const x=rnd()*20-10,n=rnd()*6-4;
   t3line(m,[x,n,14],[x+rnd()*3-1,n,15+rnd()*4],[136,124,62]);
  }
  t3cyl(m,6,16,1.5,10,20,iron);t3cyl(m,6,16,2.6,20,21,stone);
  if(seed%3===0)ZV.boarded(m,0,-6,5,8,true);
  zTangle(m,10,-4,12,seed,7);
  return model(zAge(m,seed),[[-11,-30,11,5],[-19,-23,19,-3]]);
 };
 PF.zBeds=({seed})=>{
  const m=T3(),rnd=mulberry(seed);
  m.seed=seed;
  for(let j=0;j<4;j++){
   const x=j*10;
   slab(m,x,0,8,35,0,1,[89,65,41],{tex:(x,n)=>cmul([86,60,37],.8+vn(x*.47,n*.51,seed)*.5)});
   for(const edge of [x-4,x+4])slab(m,edge,0,.8,34,0,1.4,timber);
   for(let i=0;i<11;i++){
    const u=x+rnd()*6-3,n=rnd()*31+1;
    for(const a of [-1,1])t3line(m,[u,n,1],[u+a*rnd()*3,n,2+rnd()*3],[114,107,48]);
    if(rnd()<.18)t3ball(m,[u,n,2.1],1.9,1.6,1.4,[174,91,36]);
   }
  }
  return {...model(m,[]),flat:true};
 };
 PF.zNotice=({seed})=>{
  const m=T3(),rnd=mulberry(seed);
  for(const x of [-12,12])slab(m,x,0,2,2,0,24,timber);
  slab(m,0,0,29,2,7,17,[65,91,86]);
  slab(m,0,-2,33,6,24,1.8,iron);
  for(let i=0;i<6;i++){
   const x=i%3*8-8,z=9+Math.floor(i/3)*7;
   if(i===2)continue;
   slab(m,x,-.6,5+rnd()*2,1,z,4+rnd()*2,i===4?[172,83,56]:chalk);
   for(let j=0;j<2;j++)t3line(m,[x-2,-1,z+1+2*j],[x+rnd()*2,-1,z+1+2*j],timber);
  }
  return model(m,[[-14,-2,14,1]]);
 };
})();

// Twining wild grapes. Stems pass in front of the masonry but behind the
// projecting cornices. Sparse leaves stay on the tips of the stems.
function zVines(m,x,n,height,seed,side){
 const rand=mulberry(seed);
 const reds=[[111,52,30],[139,56,28],[173,65,35],[187,96,39],[129,92,44],[87,87,41]];
 const leaf=(cx,z)=>{
  const c=reds[Math.floor(rand()*reds.length)],d=rand()>.5?1:-1,k=1.5+rand()*1.25;
  const p=(u,v)=>[cx+d*u*k,n-.5,z+v*k];
  t3face(m,[p(0,0),p(.2,.8),p(.9,.6),p(1,0),p(.6,-.9),p(.1,-.4)],c,null,{both:true,zb:.32});
  m.dots.push([p(.65,.48),cmul(c,1.27)]);
 };
 for(let i=0;i<4;i++){
  const len=height*(.45+rand()*.55);
  let u=x+i;
  for(let z=1;z<len;z+=2){
   const b=u+(rand()-.49)*3+side*.27;
   t3line(m,[u,n,z],[b,n,z+2],[68,59,32]);
   if(rand()>.26)leaf(b,z+2);
   if(rand()<.21){
    const end=b+side*(4+rand()*6);
    t3line(m,[b,n,z+2],[end,n,z+3],[91,61,32]);
    for(let j=0;j<5;j++)leaf(end+rand()*4-2,z+rand()*4);
   }
   u=b;
  }
 }
}

// Model the long side rails slightly askew. Short consecutive solids follow
// their bend instead of blocking the empty part of the bounding rectangle.
PF.zHedge=({len,seed})=>{
 const r=mulberry(seed),m=T3(),solids=[],count=Math.ceil(len/13);
 let prev;
 for(let i=0;i<=count;i++){
  const u=len*i/count,x=Math.sin(i*.68)*2.1,h=10+r()*4,lean=r()*2-1;
  const post=z=>[x-.3*u+lean*z,u,h*z];
  t3limb(m,post(0),post(1),1.6,1.4,ZV.timber,{capCol:ZV.pine});
  if(i){
   const last=prev(0),lx=last[0]+last[1]*.3;
   solids.push([Math.min(x,lx)-1.4,-u,Math.max(x,lx)+1.4,-last[1]]);
   for(const a of [-1,1]){
    if(a===1&&r()<.32)continue;
    const p=prev(a===1?.83:.44),q=post(a===1?.83:.44);
    p[0]+=a*1.6;q[0]+=a*1.6;
    t3limb(m,p,q,.65,.68,ZV.pine);
   }
   if(i%2===0){
    for(let j=0;j<8;j++){
     const a=post(.05);
     t3line(m,a,[a[0]+r()*9-4,a[1]+r()*7,2+r()*6],[114,111,52]);
    }
   }
  }
  prev=post;
 }
 return {...t3sprite(()=>m,[0])[0],solids};
};
