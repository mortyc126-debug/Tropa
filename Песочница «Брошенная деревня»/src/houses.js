// End-on log houses, a masonry merchant's house and a towered dacha.
// The common house prefab still supplies the older row by the well.
(()=>{
 const nativeHouse=PF.house;
 const {model,slab,steps,pane,door,boarded,stone,pine,timber,chalk,iron,ink}=ZV;
 function gable(m,x,n,w,d,z,rise,c,t,r,sd){
  const half=w*.5,mid=x,peak=z+rise,metal=fvTin(r,sd);
  t3face(m,[[x-half,n,z],[x+half,n,z],[mid,n,peak]],c,null,
    {both:true,tex:fvBoards(c,2.4,sd)});
  const crest=[mid,n-3,peak+1];
  for(const a of [-1,1]){
   const edge=x+a*(half+3),foot=[edge,n-3,z-1.6];
   t3face(m,[foot,crest,[mid,n+d+2,peak+1],[edge,n+d+2,z-1.6]],r,[x,n,z-1],
    {both:true,tex:(u,v,h)=>metal(v,u,h)});
   t3limb(m,foot,crest,1.5,1.2,t);
   t3line(m,[edge,n-3,z-4],[mid,n-3,peak-2],timber);
   for(let j=2;j<half;j+=3){
    const y=peak-j*(rise+2)/(half+3);
    t3line(m,[x+j*a,n-3,y],[x+j*a,n-3,y-2.6],t);
   }
  }
  t3limb(m,[mid,n-3,peak+1],[mid,n+d+2,peak+1],.86,.86,cmul(r,.68));
  if(rise>15){
   pane(m,x,n,z+3.4,10,7,t,sd,2);
   t3limb(m,[mid,n-3,peak-1],[mid,n-3,peak+5],.75,.65,t);
  }else t3ball(m,[x,n-1,z+4],2,.6,2,ink);
 }
 function dressed(m,x,n,z,w,h,t,seed,bad){
  pane(m,x,n,z,w,h,t,seed,2);
  const a=w/2+2;
  for(const side of [-1,1]){
   if(bad&&side===1)continue;
   t3limb(m,[x+a*side,n-2,z+h+1],[x,n-2,z+h+4],.77,.82,t);
   const shutter=[78,100,86];
   slab(m,x+(a+1)*side,n-1.45,2.4,1,z, h,shutter);
   for(const v of [z+2,z+h-3])slab(m,x+(a+1)*side,n-1.8,2.6,1,v,.7,ink);
  }
  if(bad)boarded(m,x,n-2.7,z+h*.38,a,true);
  else m.dots.push([[x,n-2,z+h+2],timber]);
 }
 function balcony(m,x,z,w,c,seed){
  slab(m,x,-11,w,12,z,1.8,timber,{tex:fvBoards(pine,2,seed)});
  for(const a of [-1,1]){
   const p=x+a*(w*.5-1);
   t3limb(m,[p,-1,z-8],[p,-10,z],1,1,c);
   t3limb(m,[p,-10,z],[p,-10,z+10],1,1,c);
  }
  for(let i=3;i<w-1;i+=2.6){
   if(i>w*.6&&i<w*.79)continue;
   const p=x-w*.5+i;
   t3limb(m,[p,-10,z+1],[p,-10,z+9],.48,.5,c);
   t3ball(m,[p,-10,z+5],.9,.7,1.25,c);
  }
  t3limb(m,[x-w*.5,-10,z+10],[x+w*.5,-10,z+9],.98,.8,c);
 }
 function stack(m,x,n,z,sd){
  slab(m,x,n,6,6,z-18,27,timber,{tex:(a,b,h)=>zBrick(a,b,h,sd)});
  slab(m,x,n-1,8,8,z+9,1.6,stone);
  slab(m,x,n+1,4,4,z+10.6,.5,ink);
 }
 function high(o){
  const {w,d,trim:t,col:c,roofCol:r,form,seed,door:entry}=o;
  const m=T3(),hw=w/2,merchant=form==='merchant',h=merchant?57:53;
  const foot=[[-hw,-d,hw,1],[entry-11,0,entry+11,16]];
  m.seed=seed;
  slab(m,0,0,w+2,d,0,4,stone);
  slab(m,0,0,w,d,4,24,c,merchant?{tex:(x,n,z)=>zBrick(x,n,z,seed)}:{tex:fvLogs([119,86,60],3.2,seed)});
  slab(m,0,0,w,d,28,h-28,c,{tex:fvBoards(c,2.8,seed)});
  for(const z of [4,27,29,h-3])slab(m,0,-1.7,w+3,d+3,z,1.6,z===27?timber:t);
  for(const x of [-hw+1,hw-1])slab(m,x,-1.2,3,2,4,h-4,t);
  for(let x=-hw;x<hw;x+=3.8)slab(m,x,-2,1.35,2,h-5,3,t);
  door(m,entry,0,5,12,19,[90,73,53]);steps(m,entry,22,-4,4);
  slab(m,entry,-5,21,5,0,5,stone);
  for(const side of [-1,1])t3limb(m,[entry+side*9,-11,0],[entry+side*9,-10,23],.97,1.23,timber);
  for(const n of [d*.28,d*.67])for(const z of [8,34]){
   slab(m,hw+.4,n-5,1,11,z,13,iron);
   for(const zz of [z,z+8,z+13])slab(m,hw+.5,n-6,1.7,13,zz,1,t);
  }
  if(merchant){
   const plaster=ZV.wall([184,160,119],seed);
   for(const x of [-46,-14,5,24,46])slab(m,x,-1,3,1.5,4,22,stone,plaster);
   for(const x of [-5,14,34])dressed(m,x,0,9,10,12,chalk,seed+x,x===14);
   for(const x of [-35,-17,0,18,36])dressed(m,x,0,35,9,12,t,seed+x,x===-35);
   ZV.roof(m,0,-3,w+7,d+6,h,20,r,seed,24);
   gable(m,-4,-1,33,24,h,17,c,t,r,seed);
   balcony(m,-27,28,34,t,seed);
   zCrack(m,22,-1.8,26,18,53);zDrain(m,hw,-3,h,true);
   stack(m,31,34,h+16,seed);
   zCave(m,-29,19,h+60/(d/2+3),10,9,20/(d/2+3),26,r);
   zVines(m,40,-3,44,31,-1);
  }else{
   // A narrow projecting bay with an eight-sided cap and a separate gallery.
   for(const x of [-13,12,32])dressed(m,x,0,8,9,12,t,seed+x,x===32);
   for(const x of [-14,3,21,36])dressed(m,x,0,34,8,12,t,seed+x,x===21);
   balcony(m,3,28,36,t,seed);
   gable(m,entry,-12,21,13,23,10,c,t,r,seed);
   ZV.roof(m,0,-2,w+6,d+6,h,17,r,seed,9);
   const bay=-32;
   slab(m,bay,-8,26,31,1,65,c,{tex:fvBoards([93,119,108],3,seed)});
   for(const z of [5,28,52,63])slab(m,bay,-9,29,33,z,2,t);
   for(const z of [9,35])for(const x of [bay-6,bay+6])pane(m,x,-8,z,8,13,t,seed+x+z,2);
   for(let i=0;i<8;i++){
    const pt=(j,rad,z)=>[bay+rad*Math.cos(j*TAU/8+.39),7+rad*Math.sin(j*TAU/8+.39),z];
    t3face(m,[pt(i,22,65),pt(i+1,22,65),pt(i+1,2,88),pt(i,2,88)],iron,[bay,7,65],{tex:fvTin([65,88,87],seed)});
    t3line(m,pt(i,22,65),pt(i,2,88),[109,103,75]);
   }
   t3limb(m,[bay,7,87],[bay-1,7,97],1,.5,timber);
   t3line(m,[bay-5,7,94],[bay+5,7,94],iron);
   stack(m,24,34,h+15,seed);
   zVines(m,bay-9,-10,40,369,1);
   foot.push([bay-13,0,bay+13,8]);
  }
  zTangle(m,hw-14,-5,25,seed,7);
  return model(zAge(m,seed),foot,[],1.43);
 }
 function cabin(o){
  const {w,d,h,trim:t,col:c,roofCol:r,form,door:entry,seed}=o;
  const m=T3(),hw=w/2,lean=form==='lean',burnt=form==='black',lace=form==='lace';
  const foot=[[-hw,-d,hw,0],[entry-8,0,entry+8,8]];
  m.seed=seed;
  slab(m,0,0,w+2,d,0,3,stone);
  slab(m,0,0,w,d,3,h-3,c,{tex:fvLogs(c,2.8,seed)});
  for(const s of [-1,1])for(let i=3;i<h-1;i+=2.8)
   t3limb(m,[s*(hw-1),-2,i],[s*(hw-1),1,i],1.45,1.45,timber,{capCol:i%3<1?pine:c});
  for(const x of o.wins)dressed(m,x,0,8,8,10,t,seed+x,burnt||x===o.wins[0]&&!lace);
  door(m,entry,0,2.7,11,18,timber);steps(m,entry,16,0,2);
  const rise=lace?26:lean?15:19;
  gable(m,0,0,w,d,h,rise,c,t,r,seed);
  if(lace){
   gable(m,entry,-10,20,10,20,9,c,t,r,seed);
   for(const s of [-1,1])t3limb(m,[entry+s*8,-8,0],[entry+s*8,-8,20],1,1,t);
   for(let i=-hw;i<hw;i+=3)slab(m,i,-1.9,1.35,1,h-3,3,t);
   t3line(m,[-hw,-2,h],[hw,-2,h],t);
   zVines(m,hw-5,-3,23,397,-1);
  }else if(lean){
   zHouseDetails(m,'shed',hw,d,h,h+rise,c,t,r,seed,o.wins);
   foot.push([hw,-d+4,hw+21,0]);
  }else if(burnt){
   boarded(m,entry,-3,8,6,true);
   zVines(m,-hw+4,-3,25,618,1);
  }else{
   zHouseDetails(m,'radio',hw,d,h,h+rise,c,t,r,seed,o.wins);
   const dx=entry+5;
   slab(m,dx,-11,28,11,0,3,pine);
   for(const s of [-1,1])slab(m,dx+s*12,-10,2,2,3,17,timber);
   t3face(m,[[dx-15,-13,20],[dx+15,-13,20],[dx+15,0,25],[dx-15,0,25]],iron,[dx,0,0],{tex:fvShingle(r,seed)});
   foot.push([dx-14,0,dx+14,11]);
  }
  if(!burnt)stack(m,-hw*.39,d*.5,h+rise*.66,seed);
  zTangle(m,entry<0?hw-7:-hw+7,-5,16,seed,9);
  return model(zAge(m,seed),foot,[],1.49);
 }
 PF.house=o=>{
  if(['merchant','tower'].includes(o.form))return high(o);
  if(['black','lean','lace','farm'].includes(o.form))return cabin(o);
  return nativeHouse(o);
 };
})();
