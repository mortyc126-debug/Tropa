// Remnants of village life. Size reference: a door is 19–21 units high,
// a bicycle wheel 6.4 in diameter. Ground litter has no solid volume.
(()=>{
 const {model,slab,iron,stone,pine,timber,chalk,ink}=ZV;
 const rust=[128,62,34],patina=[60,99,93],rubber=[45,40,37];
 const enamel=[[160,64,43],[204,156,62],[68,126,133],[174,158,121],[78,117,78]];
 const grass=[87,95,46];
 function tube(m,a,b,r,c){t3limb(m,a,b,r,r,c)}
 function quad(m,ps,c,opt={}){t3face(m,ps,c,null,{both:true,...opt})}
 function hoop(m,x,n,z,r,c,spokes=false){
  const p=i=>[x+Math.cos(i*Math.PI/8)*r,n,z+Math.sin(i*Math.PI/8)*r];
  for(let i=0;i<16;i++){
   t3line(m,p(i),p(i+1),c);
   if(spokes&&i%3===0)t3line(m,[x,n,z],p(i),stone);
  }
 }
 function flowers(m,x,n,z,seed,count){
  const rand=mulberry(seed);
  for(let j=0;j<count;j++){
   const a=x+rand()*5-2.5,v=n+rand()*4-2,h=z+rand()*5+1;
   t3line(m,[x,n,z],[a,v,h],grass);
   t3line(m,[a,v,h-2],[a+(j%2?2:-2),v,h-1],[117,126,51]);
   if(j%3===1){
    const c=[[202,135,43],[180,61,34],[194,149,119],[124,66,42]][(j+seed)%4];
    m.dots.push([[a,v,h],c],[[a+1,v,h],c],[[a,v,h+1],[225,169,73]]);
   }
  }
 }
 function tyre(m,x,n,z,r,col,seed){
  const ring=(i,a,v)=>[x+Math.cos(i*TAU/18)*a,n+Math.sin(i*TAU/18)*a,z+v];
  for(let i=0;i<18;i++){
   const c=h2(i,1,seed)<.13?rubber:col;
   for(const [a,b,y,u,k] of [[r-.4,r,0,.7,.5],[r,r,.7,1.9,.85],[r,r-.65,1.9,2.4,1.15],
     [r-.65,r*.61,2.4,2.4,1],[r*.61,r*.59,2.4,.5,.44]])
    quad(m,[ring(i,a,y),ring(i+1,a,y),ring(i+1,b,u),ring(i,b,u)],cmul(c,k));
   if(i%2)t3line(m,ring(i,r,.8),ring(i+.2,r,1.8),cmul(c,.55));
  }
 }
 PF.zTyre=({seed,tint=1,empty})=>{
  const m=T3(),c=enamel[tint];
  tyre(m,0,0,0,6.1,c,seed);
  t3cyl(m,0,0,3.55,0,1.9,[64,48,37]);
  if(!empty)flowers(m,0,0,2,seed,9);
  zTangle(m,3,-4,6,seed,4);
  return {...t3sprite(()=>m,[0])[0],solids:[[-5,-5,5,5]]};
 };
 PF.zBarrow=({seed,flip})=>{
  const m=T3(),c=flip?patina:rust;
  hoop(m,-5,-.4,2.1,2.1,rubber,true);
  for(const n of [0,5]){
   tube(m,[-6,n,2],[10,n,5],.46,iron);
   tube(m,[7,n,4.4],[10,n,5],.5,timber);
   tube(m,[3,n,3],[4,n,0],.4,iron);
   quad(m,[[-5,n,7],[6,n,7],[3,n,3],[-2,n,3]],c,{tex:(x,v,z)=>carWear(c,x,v,z,seed)});
   t3line(m,[-5,n,7],[6,n,7],stone);
  }
  quad(m,[[3,0,3],[6,0,7],[6,5,7],[3,5,3]],cmul(c,.72));
  slab(m,0,0,6,5,3,.6,timber);
  for(let i=0;i<7;i++)t3ball(m,[-2+i*.7,2,4.7+i%2],1.3,1.25,1.2,i%2?stone:timber);
  t3line(m,[-2,1,5],[9,4,8],pine);
  zTangle(m,-3,-1,6,seed,4);
  return model(flip?t3flipX(m):m,[[-6,-5,6,0]]);
 };
 PF.zCycle=({seed,flip})=>{
  const m=T3(),c=flip?[149,54,30]:[62,124,111];
  for(const x of [-5.5,5.5])hoop(m,x,.1,3.35,2.94,[115,103,84],true);
  TENT_ITEMS.bike(m,-5.5,0,c);
  t3line(m,[-8,0,7],[-2,0,7],iron);t3line(m,[-5,0,3],[-7,0,7],iron);
  t3line(m,[-2,0,8],[-1,0,9],ink);t3line(m,[4,0,9],[7,1,10],stone);
  t3line(m,[4,0,8],[6,0,5],c);
  t3line(m,[-6,-.6,3],[-1,-.6,2],rust);
  zTangle(m,-4,-1.7,10,seed,5);
  for(let i=0;i<7;i++)m.dots.push([[-4+Math.sin(i),-.8,2+i*.8],i%2?grass:[135,107,39]]);
  t3scale(m,1.28);
  return model(flip?t3flipX(m):m,[[-11,-1.3,11,1.7]]);
 };
 PF.zCar=({seed,hood=false,flip=false,color})=>{
  const m=T3();
  copeikaModel(m,{body:color,rods:false});
  // Rotten sills, missing glass and a flat rear tyre.
  for(const f of m.faces){
   const old=f.tex;
   f.tex=(x,n,z,c,l)=>{
    const col=old?old(x,n,z,c,l):c;
    if(!col)return col;
    if(n<3&&x<-2&&z>8.5&&z<13.2)return [40,35,32];
    if(z<3.6&&x<0)return ink;
    if(vn(x*.23,n*.33+z*.3,seed)>.58)return cmix(col,rust,.77);
    return carWear(col,x,n,z,seed,{age:5});
   };
  }
  if(hood){
   slab(m,14,2,10,11,8.44,.45,ink);
   for(const n of [4,7,10])slab(m,14,n,5,1.7,8.9,1,iron);
   quad(m,[[7,1,8.5],[12,1,19],[12,14,19],[7,14,8.5]],color,{tex:(x,n,z)=>carWear(color,x,n,z,seed)});
   t3line(m,[18,2,9],[12,2,19],ink);
  }else{
   // A bent roof rack, one cross bar down on the ground.
   for(const n of [2,12])tube(m,[-10,n,14],[4,n,14.4],.5,iron);
   for(const x of [-8,-3,2])t3line(m,[x,2,14],[x,12,14.6],rust);
   t3line(m,[-18,-3,.5],[-5,-4,1],iron);
  }
  zTangle(m,-12,-2,18,seed,7);zTangle(m,16,-2,7,seed+7,6);
  zVines(m,-19,-1,9,seed,1);
  // Scale the actual vehicle, including wheels, hood and collision hull.
  const scale=1.4;
  t3scale(m,scale);
  return model(flip?t3flipX(m):m,[[-22,-16,22,1].map(v=>v*scale)]);
 };
 PF.zScrap=({seed})=>{
  const m=T3();
  tyre(m,-6,3,0,4,rubber,seed);tyre(m,-6.8,3,2.4,4,rubber,seed+7);
  t3roll(m,0,9,5,2.8,rust,{endCol:ink});
  for(const dx of [-1,1])t3line(m,[dx+3,0,.5],[dx+12,1,1],iron);
  hoop(m,4,-.5,2,2,stone);
  zTangle(m,1,-1,14,seed,5);
  return model(m,[[-10,-7,8,1]]);
 };
 // A padlocked cabinet, split wall planks and fallen rafters. The open
 // side exposes three shelves of jars and the remnants of the pantry.
 PF.zStore=({seed,use="pantry"})=>{
  const m=T3(),r=mulberry(seed);
  slab(m,0,0,42,25,0,1.7,timber,{tex:fvBoards(timber,2,seed)});
  for(let i=0;i<16;i++){
   const x=-19+i*2.5,h=i<9?23-r()*2:4+r()*14;
   slab(m,x,23,2.35,1.5,1,h,i%2?timber:pine);
  }
  for(const x of [-20,-2,19])tube(m,[x,0,1],[x+1,0,x===19?9:23],1,timber);
  if(use==='pantry'||use==='garden'){
  slab(m,-12,8,14,8,1.8,16,[89,101,82],{tex:fvBoards([89,101,82],3,seed)});
  for(const x of [-19,-12,-5])slab(m,x,7,1.2,1.5,1,17,ink);
  slab(m,-12,6,3,1,8,2,stone);
  for(const x of [1,17])slab(m,x,13,1.4,7,2,17,timber);
  for(const z of [3,9,15]){
   slab(m,9,12,18,8,z,1,pine);
   for(let j=0;j<4;j++){
    if(r()<.3)continue;
    const x=3+j*3.6;
    t3cyl(m,x,14,1.4,z+1,z+4,j%2?patina:[139,80,40],{topCol:chalk});
    m.dots.push([[x-.5,12.7,z+3],chalk]);
   }
  }
  }else if(use==='repair'){
   // An open repair bay. The car is standing on the grass outside it.
   slab(m,-2,14,32,8,8,1.5,pine);
   for(const x of [-16,11])slab(m,x,14,2,7,1,8,timber);
   slab(m,4,14,6,4,9,5,patina);
   for(const x of [-14,-9,-4])t3cyl(m,x,16,1.6,9,12,rust);
   for(let j=0;j<3;j++)tyre(m,-12,6,1.6+j*2.4,4.2,rubber,seed+j);
   hoop(m,2,12,6,4,iron,true);
  }else{
   // Stacked logs and an old ladder, no surviving cabinet.
   for(let i=0;i<5;i++)for(let j=0;j<4-i;j++)
    tube(m,[-15+j*3+i*1.5,2,3+i*2.6],[-15+j*3+i*1.5,13,3+i*2.6],1.45,pine);
   for(const x of [2,8])tube(m,[x,-2,0],[x,17,14],.65,pine);
   for(const n of [1,5,13,17])tube(m,[2,n,(n+2)*.74],[8,n,(n+2)*.74],.5,timber);
  }
  for(let j=0;j<(use==='garden'?10:use==='wood'?4:6);j++){
   const x=-20+j*3;
   quad(m,[[x,-1,23],[x+2.9,-1,23],[x+2.9,25,26],[x,25,26]],j%2?pine:timber);
  }
  for(const x of [-1,9,18])tube(m,[x,23,x===-1?25:16],[x+5,0,x===-1?21:4],.88,timber);
  for(let i=0;i<7;i++){
   const x=1+r()*16,y=-3-r()*6;
   tube(m,[x,y,1],[x+6,10,3+r()*3],.65,i%2?pine:timber);
  }
  zTangle(m,-9,-3,22,seed,7);zVines(m,-19,-1,19,seed,1);
  const mirrored=use==='garden'||use==='repair';
  if(mirrored)t3flipX(m);
  return model(zAge(m,seed),[[-21,-25,21,0],mirrored?[-19,0,-1,5]:[1,0,19,5]],[],1.24);
 };
 PF.zTools=({seed,kind})=>{
  const m=T3();
  if(kind==='wood'){
   t3cyl(m,-4,3,3.2,0,4,timber,{topCol:pine});
   slab(m,-4,2,3,1.3,4,1.7,iron);
   tube(m,[-4,2,5],[2,1,9],.48,pine);
   for(let i=0;i<4;i++)tube(m,[i+2,i*1.6,.7],[i+7,i*1.6,.7],.8,i%2?pine:timber);
   zTangle(m,-5,0,6,seed,4);
   return model(m,[[-7,-6,-1,0]]);
  }
  // Flat rake or spade left across the grass.
  tube(m,[-6,0,.3],[4,4,.4],.48,pine);
  if(kind==='rake'){
   t3line(m,[2,6,.45],[5,1,.45],rust);
   for(let i=0;i<5;i++)t3line(m,[2+i*.65,6-i,.4],[3+i*.65,6-i,.6],iron);
  }else{
   quad(m,[[3,5,.5],[4,2,.5],[7,3,.5],[7,5,.5],[6,6,.5]],iron);
   t3line(m,[4,4,.6],[7,5,.6],stone);
  }
  return {...model(m,[]),flat:true};
 };


 PF.zGreenhouse=({seed,w=54,d=30,broken=false})=>{
  const m=T3(),r=mulberry(seed),left=-w/2,count=Math.round(w/10);
  const c=[157,153,122],col=[c,[121,138,122],[184,171,141],timber];
  // Thin glazing with spaces left for the beds to show through.
  const pane=(pts,id,roof)=>{
   const k=r(),shade=id%3?[119,141,129]:[136,146,132];
   if(k<(broken?.53:.23))return;
   quad(m,pts,shade,{tex:(x,n,z)=>{
    const u=x-left,v=roof?n:z;
    if(k<.73&&Math.sin(u*.75+id*.22)*3+Math.sin(v*.34)*2>1.3)return null;
    if(k<.84&&h2(Math.floor(x),Math.floor(v),seed)>.65)return null;
    return (u*.55+v)%13<1.6?[164,180,158]:shade;
   }});
  };
  for(const n of [4,d-10]){
   slab(m,0,n,w-3,7,0,1.3,[79,56,40]);
   for(let i=0;i<5;i++)flowers(m,left+4+i*(w-8)/4,n+3,1,seed+i,6);
  }
  for(const n of [0,d]){
   slab(m,0,n,w+1,1.7,0,2,timber);
   for(let i=0;i<=count;i++){
    const x=left+w*i/count,u=x+w/count;
    const frame=col[(i+seed)%4],h=broken&&i===count?8:16;
    tube(m,[x,n,1],[x,n,h],.75,frame);
    if(i===count)continue;
    if(broken&&i===count-1){tube(m,[x,n,h],[u,n,8],.68,timber);continue}
    const door=n===0&&i===1;
    const a=door?n-6:n,b=door?u-2:u;
    if(door)tube(m,[b,a,1],[b,a,16],.65,c);
    for(const z of [1,11,16])tube(m,[x,n,z],[b,a,z],.56,frame);
    if(door)tube(m,[x,n,16],[u,n,16],.8,timber);
    pane([[x,n,1],[b,a,1],[b,a,11],[x,n,11]],i,false);
    pane([[x,n,11],[b,a,11],[b,a,16],[x,n,16]],i+7,false);
    if(i===0)tube(m,[x,n,1],[b,a,15],.5,timber);
   }
  }
  for(let i=0;i<=count;i++){
   const x=left+w*i/count,u=x+w/count,top=broken&&i===count?15:24;
   for(const n of [0,d]){
    const a=[x,n,top===15?8:16],b=[x,d/2,top];
    tube(m,a,b,.65,c);
    if(i===count||broken&&i===count-1)continue;
    pane([a,[u,n,16],[u,d/2,24],b],i,true);
    tube(m,[x,n*.5+d*.25,20],[u,n*.5+d*.25,20],.43,timber);
   }
   if(i<count)tube(m,[x,d/2,24],[u,d/2,broken&&i===count-1?15:24],.8,timber);
  }
  for(const x of [left,-left])for(let n=0;n<d;n+=d/3){
   const h=x>0&&broken?8:16;
   for(const z of [1,h])tube(m,[x,n,z],[x,n+d/3,z],.7,timber);
   tube(m,[x,n,1],[x,n,h],.65,c);
   pane([[x,n,1],[x,n+d/3,1],[x,n+d/3,h],[x,n,h]],3,false);
  }
  zVines(m,w/2-5,-1,broken?10:17,seed,-1);
  zTangle(m,0,-2,w,seed,6);
  return model(m,[[left,-d,w/2,0],[left+w/count,0,left+2*w/count,6]],[],1.25);
 };
 // Repeating welded diamonds and half circles from old municipal railings.
 PF.zRail=({len,seed,tint=2})=>{
  const m=T3(),p=enamel[tint],n=Math.max(1,Math.round(len/12)),w=len/n;
  for(let i=0;i<=n;i++){
   const x=i*w;
   tube(m,[x,0,0],[x,0,9],.64,i%4?p:rust);
   t3ball(m,[x,0,9.4],.88,.8,.8,stone);
   if(i===n)continue;
   for(const z of [2,8])tube(m,[x,0,z],[x+w,0,z],.55,p);
   for(const k of [-1,1])for(const v of [-1,1])
    t3line(m,[x+w/2,0,5+3*k],[x+w/2+v*w*.42,0,5],i%3?p:cmul(p,1.2));
   if((i+seed)%2)hoop(m,x+w/2,0,5,1.75,chalk);
  }
  zTangle(m,len*.25,-1,len*.36,seed,4);
  return {...t3sprite(()=>m,[0])[0],solids:[[-.9,-1,len+1,1]]};
 };
 PF.zGate=({seed,tint=2,side=1})=>{
  const m=T3(),c=enamel[tint],r=mulberry(seed);
  const a=12*side,end=10*side;
  for(const x of [-12,12]){
   slab(m,x,-1,2.4,2.4,0,16,timber);
   slab(m,x,-1.6,3,3,15,1,c);
  }
  // An unlatched gate, left folded into the yard. Keep the centre clear.
  for(const z of [3,11])tube(m,[a,0,z],[end,16,z-1],.76,timber);
  for(let i=1;i<=6;i++){
   const u=i/6,x=a-2*side*u;
   if(i===4&&seed%2===1)continue;
   tube(m,[x,16*u,1],[x+.4,16*u,13+r()*3-u*2],.85,i===2?timber:c);
  }
  tube(m,[a,0,3],[end,16,10],.45,pine);
  slab(m,-a,-2,5,2,7,6,c);slab(m,-a,-2.5,4,1,11,1,ink);
  slab(m,-a,-3,6,3,13,1,iron);
  zTangle(m,-a,-3,5,seed,5);
  return {...t3sprite(()=>m,[0])[0],solids:[[Math.min(a,end)-1.4,-16,Math.max(a,end)+1.4,1.4],[-a-2,-1,-a+2,2]]};
 };
 PF.zPicket=({seed,len,tint=2})=>{
  const m=T3(),r=mulberry(seed),c=enamel[tint];
  for(const h of [3,9])tube(m,[0,0,h],[len,0,h-1],.88,timber);
  for(let x=0;x<len;x+=3.5){
   if(r()<.11)continue;
   const h=10+Math.sin(Math.PI*x/len)*3+r()*1.5,u=x+r()*1.5-1;
   quad(m,[[x-1,0,1],[x+1,0,1],[u+1,0,h-1],[u,0,h],[u-1,0,h-1]],c,{tex:(a,b,z)=>vn(a*.38,z*.29,seed)>.56?timber:c});
  }
  zTangle(m,len/2,-1,len*.75,seed,5);
  return {...t3sprite(()=>m,[0])[0],solids:[[-1,-1.4,len+1,1.4]]};
 };
 PF.zPump=({seed})=>{
  const m=T3();
  slab(m,0,-2,10,7,0,1.7,stone);
  t3cyl(m,0,0,1.6,1,12,patina);t3cyl(m,0,0,2.2,12,13,rust);
  tube(m,[-4,0,9],[0,0,9],.76,iron);tube(m,[-4,0,9],[-4,0,7],.64,rust);
  tube(m,[0,0,13],[5,0,9],.55,iron);tube(m,[5,0,9],[6,0,5],.53,timber);
  t3cyl(m,-4,-1,1.7,1.7,4.7,stone,{topCol:ink});
  zTangle(m,3,-3,8,seed,6);
  return model(m,[[-5,-4,5,2]]);
 };
 PF.zWash=({seed})=>{
  const m=T3();
  for(const x of [-15,15])tube(m,[x,0,0],[x+1,0,18],.72,timber);
  for(let j=0;j<20;j++){
   const pt=i=>[-14+1.5*i,0,16-4*Math.sin(i*Math.PI/20)];
   t3line(m,pt(j),pt(j+1),stone);
   if(j%4===0)m.dots.push([pt(j),pine]);
  }
  quad(m,[[-11,0,15],[-4,0,12.5],[-5,0,6],[-7,0,8],[-9,0,5],[-11,0,7]],[119,101,70]);
  zTangle(m,14,-1,6,seed,7);
  return {...t3sprite(()=>m,[0])[0],solids:[[-16,-1,-14,1],[14,-1,16,1]]};
 };
})();
