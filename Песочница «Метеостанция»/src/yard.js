// Service slab. Conduits run flush with the paving, with removable lids
// at the tees. Keep the entrance clear for wheels as well as pedestrians.
function yardPixel(x,y){
 const [x0,y0,x1,y1]=wxYard,u=x-x0,v=y-y0;
 const edge=Math.min(u,v,x1-x,y1-y),p=h2(x,y,54);
 const grain=vn(x*.073,y*.073,838),damp=vn(x*.022,y*.044,83);
 const salt=grain*.6+p*.4,gate=x>=1257&&x<=1303;
 const dark=[68,68,60],joint=[99,95,82],bright=[184,173,144];
 if(edge<=4&&!(gate&&y>833))return edge<2?joint:bright;
 // Grated drains along the fence and across the threshold.
 if((Math.abs(y-836)<=2&&(gate||x<1242||x>1320))||
   (Math.abs(y-655)<=2&&x>1205&&x<1440))return x%3===0?joint:dark;
 const across=x>1221&&x<1448&&Math.abs(y-764)<=2;
 const branch=(Math.abs(x-1444)<=2&&y>=735&&y<765)||
  (Math.abs(x-1229)<=2&&y>=709&&y<796)||
  (Math.abs(x-1312)<=2&&y>=696&&y<765)||
  (Math.abs(x-1323)<=2&&y>=764&&y<797)||
  (Math.abs(x-1394)<=2&&y>=752&&y<765)||
  (Math.abs(x-1408)<=2&&y>=764&&y<806);
 if(across||branch){
  if(across&&Math.abs(y-764)===2)return dark;
  if((across?x:y)%12===0)return dark;
  return p>.48?[132,125,108]:[115,112,99];
 }
 if(y>=760&&y<=768&&[1229,1312,1408,1444].some(a=>Math.abs(a-x)<=4))
  return y===760||y===768?dark:joint;
 // Expansion joints, raised rims of pads and the worn yellow safety paint.
 const seam=Math.min(u%30,v%29);
 if(seam===0)return salt>.77?[106,110,60]:joint;
 if(seam===1&&p>.27)return bright;
 const ring=Math.hypot(x-wxMastBase[0],y-wxMastBase[1]);
 if((Math.abs(ring-23)<1.4||Math.abs(x-1280)===16&&y>790||
     (edge===9&&!(gate&&y>830)))&&p>.24)return [193,150,71];
 if(damp>.68&&Math.abs(vn(u*.12,v*.092,451)-.54)<.022)return joint;
 const k=.74+.18*salt+.11*damp+.06*h2(u/30,v/29,515);
 return cmul([165,158,142],k);
}

(()=>{
 const zinc=[147,155,146],cream=[218,212,182],ink=[50,52,48],steel=[74,89,87],
  signal=[186,75,37],paint=[76,115,116],amber=[226,167,59],glass=[63,87,97];
 function pad(m,w,d){
  t3box(m,-w,-2,0,w,d,2,zinc);
  for(const x of [2-w,w-2])for(const n of [0,d-2])m.dots.push([[x,n,2.4],ink]);
 }
 function pack(m,foot){
  return {...t3sprite(()=>m,[0])[0],shadowModel:m,solids:[t3w(foot)]};
 }
 function glow(x,y,r,c,a,glare=false){
  return {x,y,r,c,a,glare,k:'lamp',sy:glare?1:.76,fall:'sq'};
 }
 PF.wxLamp=({dir})=>{
  const m=T3(),x=dir*15;
  pad(m,5,6);
  t3cyl(m,0,0,2.8,1,7,steel);
  t3cyl(m,0,0,1.35,6,66,zinc);
  t3cyl(m,0,0,1.6,8,13,ink);
  for(let z=9;z<13;z+=2)t3cyl(m,0,0,1.7,z,z+1,amber);
  t3box(m,-3,-2,17,3,1,25,paint);
  t3line(m,[-1,-3,21],[1,-3,21],amber);
  t3line(m,[0,-1.7,26],[0,-1.7,59],ink);
  t3box(m,-4,-1,59,4,1,61,steel);
  for(const u of [-3,3])t3cyl(m,u,0,1.2,61,64,cream);
  t3limb(m,[0,0,55],[x,0,65],.9,.9,steel);
  t3limb(m,[0,0,64],[x,0,65],1.2,1.1,zinc);
  t3box(m,x-5,-3,60,x+5,3,64,steel);
  t3box(m,x-4,-3.5,59,x+4,2,61,cream,{clean:true});
  for(const u of [-3,0,3])t3line(m,[x+u,-4,59],[x+u,-4,61],zinc);
  const out=pack(m,[-4,-5,4,2]);
  out.top=[0,-65];
  out.lights=[glow(x,-60,13,'255,224,164',1,true),{...glow(x*2.7,-9,138,'255,192,105',.94),tint:'255,211,154'},
   glow(x,-36,53,'255,207,144',.52)];
  return out;
 };
 PF.wxGateLight=({dir})=>{
  const m=T3(),x=dir*9;
  pad(m,4,4);
  t3box(m,-1.7,-1,1,1.7,2,23,steel);
  t3box(m,-2.5,-2,18,2.5,2,22,cream,{clean:true});
  t3box(m,-3,-2,22,3,3,23,paint);
  t3box(m,-1,-1,11,1,1,15,amber);
  if(dir<0){
   t3box(m,x-9,0,9,x+9,1,17,paint);
   t3box(m,x-8,-1,10,x+8,0,16,cream);
   for(const z of [11,13,14])t3line(m,[x-6,-1,z],[x+(z===14?1:6),-1,z],z===14?signal:steel);
  }
  const out=pack(m,[-4,-4,4,2]);
  out.lights=[glow(0,-18,9,'255,231,173',1,true),glow(0,-4,53,'255,188,109',.75)];
  return out;
 };
 PF.wxBox=()=>{
  const m=T3();
  pad(m,10,9);
  for(const x of [-6,6])t3cyl(m,x,3,1.3,1,12,steel);
  t3box(m,-8,0,9,8,7,31,paint);
  t3box(m,-7,-1,10,7,0,30,zinc);
  t3box(m,-9,-2,31,9,9,33,steel);
  t3face(m,[[-4,-2,18],[0,-2,26],[4,-2,18]],amber,null,{both:true,clean:true});
  for(const [a,b] of [[[1,-2,24],[-1,-2,22]],[[-1,-2,22],[1,-2,22]],[[1,-2,22],[-1,-2,19]]])
   t3line(m,a,b,ink);
  for(let z=12;z<=16;z+=2)t3line(m,[-5,-2,z],[3,-2,z],steel);
  t3line(m,[5,-2,20],[5,-2,23],ink);
  for(const x of [-4,0,4])t3limb(m,[x,0,10],[x,2,2],.9,.9,ink);
  m.dots.push([[-4,-2,28],[151,223,108]]);
  const out=pack(m,[-9,-9,9,2]);
  out.lights=[glow(-4,-26,4,'150,245,124',.75,true)];
  return out;
 };
 PF.wxLogger=()=>{
  // Remote recorder with a tilted solar panel and a ventilated
  // temperature / humidity probe on the other end of the crossarm.
  const m=T3();
  pad(m,10,8);
  t3cyl(m,0,3,1.4,1,55,zinc);
  t3box(m,-9,0,12,8,8,31,cream);
  t3box(m,-7,-1,20,6,0,27,steel);
  t3box(m,-6,-2,22,3,-1,25,[135,159,123]);
  for(let i=0;i<4;i++)t3box(m,i*3-6,-1,15,i*3-5,0,17,i===0?signal:steel);
  t3line(m,[-7,1,12],[-4,1,6],ink);t3line(m,[-4,1,6],[1,1,3],ink);
  t3limb(m,[-19,3,42],[15,3,42],.85,.85,steel);
  t3line(m,[0,3,36],[-15,3,42],steel);
  t3line(m,[0,3,48],[0,3,65],ink);
  t3cyl(m,14,3,2,41,52,steel);
  for(let z=42;z<54;z+=2)t3cyl(m,14,3,5,z,z+1,cream);
  const point=(u,t)=>[-25+21*u,8*t-2,38+10*t];
  t3face(m,[point(0,0),point(1,0),point(1,1),point(0,1)],glass,null,{both:true,clean:true});
  for(let i=0;i<=5;i++)t3line(m,point(i/5,0),point(i/5,1),i%5?[99,126,133]:zinc);
  for(let i=0;i<=3;i++)t3line(m,point(0,i/3),point(1,i/3),i%3?[101,119,122]:cream);
  const out=pack(m,[-10,-8,10,2]);
  out.lights=[glow(-2,-21,6,'157,239,154',.68,true),glow(0,-9,42,'183,211,204',.37)];
  return out;
 };
 PF.wxRadiometer=()=>{
  const m=T3();
  pad(m,10,9);
  t3cyl(m,0,3,2,1,28,steel);
  for(const x of [-8,8])t3limb(m,[x,1,2],[0,3,19],.7,.7,zinc);
  t3box(m,-12,1,26,12,6,28,cream);
  for(const x of [-8,8]){
   t3cyl(m,x,3,4,28,30,ink);
   t3cyl(m,x,3,6,30,31,cream);
   t3ball(m,[x,3,31],3,3,3,glass);
   m.dots.push([[x-1,2,34],cream]);
  }
  for(let i=0;i<12;i++){
   const p=j=>[8+9*Math.cos(j*Math.PI/12),3,31+9*Math.sin(j*Math.PI/12)];
   t3limb(m,p(i),p(i+1),.76,.76,ink);
  }
  t3line(m,[8,1,27],[2,1,19],ink);t3line(m,[2,1,19],[2,1,2],ink);
  return pack(m,[-9,-8,9,2]);
 };
})();
