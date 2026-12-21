// Local props in the same east, north, height space as the rider.
(()=>{
 const bark=[94,65,41],honey=[168,118,69],cut=[197,155,97],twine=[184,149,93],ink=[47,45,38],
  pine=[63,78,50],olive=[96,106,65],enamel=[55,109,113],metal=[123,137,129],light=[218,206,169],rust=[172,70,42];
 const box=t3box,line=t3line,rod=t3limb;
 function pack(m,solids,lamps=[]){
  const frames=t3sprite(()=>m,lamps.length?[0,1]:[0]);
  return {...frames[0],night:frames[1]?.s,shadowModel:m,solids:solids.map(t3w),lights:lamps};
 }
 function post(m,x,n,z,r=1.6){
  t3cyl(m,x,n,r,0,z,bark,{topCol:cut});
  line(m,[x-r*.55,n-r,1],[x-r*.55,n-r,z-1],honey);
  for(const dz of [2,4])t3cyl(m,x,n,r+.3,z-dz,z-dz+.9,twine);
 }
 function mug(m,x,n,z){
  t3cyl(m,x,n,1.9,z,z+3.4,light,{topCol:ink});
  t3cyl(m,x,n,2,z+3,z+3.6,enamel,{topCol:bark});
  for(const h of [.8,2.8])line(m,[x+1,n,z+h],[x+3,n,z+h],light);
  line(m,[x+3,n,z+.8],[x+3,n,z+2.8],light);
 }
 function lamp(m,x,n,z){
  box(m,x-2,n-2,z,x+2,n+2,z+5,[239,180,89],{inside:true,fabric:true,clean:true});
  for(const h of [z-1,z+5])t3cyl(m,x,n,3,h,h+1.5,ink);
  for(const dx of [-2,2])line(m,[x+dx,n-2,z],[x+dx,n-2,z+5],ink);
  const [u,v]=t3p([x,n,z+2]);
  return [{x:u,y:v,r:14,a:1,c:'255,189,86',glare:true,k:'lamp'},
   {x:u,y:v+10,r:75,sy:.84,a:.78,c:'255,166,68',fall:'sq',k:'lamp'}];
 }
 function packRoll(m,x,n,z){
  box(m,x-7,n-4,z,x+7,n+4,z+14,olive,{fabric:true});
  box(m,x-6,n-5,z+10,x+6,n+4,z+16,pine);
  box(m,x-4,n-6,z+2,x+4,n-4,z+9,honey);
  t3roll(m,x-9,x+9,n,3.1,rust,{z0:z+16,endCol:[121,65,43]});
  for(const s of [-1,1]){
   const u=x+s*5;
   line(m,[u,n-5.3,z+4],[u,n-3.5,z+20],twine);
   line(m,[u,n-3.5,z+20],[u,n+3,z+22],twine);
   box(m,u-.8,n-6,z+10,u+.8,n-5,z+12,metal);
  }
 }
 PF.oxShelter=({seed})=>{
  const m=T3(),rnd=mulberry(seed);
  // Open gable, raised sleeping platform and a low rear windbreak.
  for(let n=0;n<40;n+=4)box(m,-44,n,2,44,n+3.7,5,n%8?honey:bark);
  for(let z=4;z<33;z+=4)rod(m,[-42,38,z],[42,38,z],2.1,2.2,bark);
  for(const s of [-1,1]){
   for(const n of [0,19,39])post(m,s*40,n,35,2.35);
   for(const z of [8,15,22])rod(m,[s*40,1,z],[s*40,39,z],1.45,1.7,bark);
   rod(m,[s*40,0,20],[s*24,0,33],1.8,1.7,honey);
   rod(m,[s*40,-4,33],[s*40,43,33],2,2,bark);
  }
  rod(m,[-47,-1,33],[47,-1,33],2.2,2.3,honey);
  rod(m,[0,-11,53],[0,48,53],2.1,2.4,bark);
  for(let i=0;i<5;i++)rod(m,[-32,9+4*i,8],[30,9+4*i,8],2.1,2.2,honey);
  box(m,-31,6,9,13,28,12,[102,123,107]);
  box(m,-31,6,12,-19,27,15,light);
  box(m,-16,5,12,16,29,14,rust);
  for(const x of [-13,-9,9,12])box(m,x,5,12.5,x+1,29,14.4,twine);
  packRoll(m,29,13,5);
  // Overlapping spruce boughs, needles, projecting branch tips and lashings.
  for(const s of [-1,1]){
   const at=(u,n,h=0)=>[s*u,n,54-u*.51+h];
   t3face(m,[at(0,-7),at(49,-7),at(49,45),at(0,45)],pine,[0,20,0],{both:true});
   for(const n of [-7,6,20,33,45])rod(m,at(-3,n),at(53,n),1.6,1.4,honey);
   for(let j=0;j<4;j++)rod(m,at(5+j*13,-7,1),at(5+j*13,45,1),.8,.85,bark);
   for(let u=36;u>=0;u-=9)for(let n=-8;n<48;n+=2.6){
    const l=12+rnd()*7,p=n+rnd()*2,k=rnd(),c=cmul(pine,.76+k*.64);
    const h=3+(.5-rnd())*2+(36-u)*.06;
    t3face(m,[at(u,p,h),at(u+6,p-4,h),at(u+l,p-2,h-2),at(u+9,p+3,h)],c,[0,20,1],{both:true,clean:true});
    for(let i=0;i<9;i++){
     const a=u+rnd()*l*.86,b=p+(rnd()-.55)*6;
     line(m,at(a,b,h+.2),at(a+4+rnd()*3,b-3*rnd(),h-1),cmul(c,.68+rnd()*.74));
    }
   }
   for(const q of [5,23,41])rod(m,at(q,-7,5),at(q,45,5),.85,.85,bark);
   for(const n of [-9,44])rod(m,at(0,n,3),at(50,n,2),1.15,1.4,honey);
   for(const z of [28,30,32])t3cyl(m,s*40,0,2.7,z,z+.8,twine);
  }
  rod(m,[0,-11,60],[0,49,60],1.7,1.7,honey);
  line(m,[-37,-5,33],[-37,-5,26],ink);
  return pack(m,[[-43,-40,43,2]],lamp(m,-37,-5,20));
 };
 PF.oxSeat=({len,across=true,seed})=>{
  const m=T3(),r=mulberry(seed);
  const at=(u,n,z)=>across?[u,n,z]:[n,u,z];
  for(const i of [-1,1]){
   const u=i*(len/2-5);
   rod(m,at(u,-5,2),at(u,5,2),2.1,2.1,bark);
  }
  const a=len/2;
  rod(m,at(-a,0,6),at(a,0,6),4.3,4,bark,{seg:10});
  for(const s of [-1,1])rod(m,at(a*s,0,6),at((a+.6)*s,0,6),3.7,3.8,cut);
  for(let i=0;i<17;i++){
   const u=(r()-.5)*(len-6),n=r()*2.9;
   line(m,at(u,-n,9.7),at(u+3,-n,9.7),i%4?cut:honey);
  }
  if(across)mug(m,a-7,0,10);
  return pack(m,[across?[-a,-5,a,5]:[-5,-a,5,a]]);
 };
 PF.oxPack=()=>{
  const m=T3();packRoll(m,0,4,0);
  t3cyl(m,10,3,2.3,0,9,enamel);t3cyl(m,10,3,2,9,12,metal);
  mug(m,10,-2,0);
  return pack(m,[[-7,-9,12,2]]);
 };
 PF.oxChop=()=>{
  const m=T3();
  t3cyl(m,0,4,8,0,10,bark,{topCol:cut});
  rod(m,[-2,3,14],[12,4,25],1.1,1.4,honey);
  t3face(m,[[-5,2,10],[3,2,11],[1,2,17],[-4,2,16]],metal,null,{both:true});
  for(let i=0;i<4;i++)t3log(m,[-12+i,10,0],[-13+i,-4,0],1.35,i%2?cut:bark);
  return pack(m,[[-13,-11,9,4]]);
 };
 PF.oxDry=()=>{
  const m=T3();post(m,-21,0,29);post(m,21,0,29);
  for(let i=-21;i<21;i++){
   const z=x=>22+4*x*x/441;
   line(m,[i,0,z(i)],[i+1,0,z(i+1)],twine);
   if(i>=-14&&i<-2||i>4&&i<14){
    const c=i<0?(i%4===0?twine:rust):enamel;
    box(m,i,-1,z(i)-(i<0?14:10),i+1,1,z(i)+1,c);
   }
  }
  return pack(m,[[-23,-2,-19,2],[19,-2,23,2]]);
 };
 PF.oxRail=({len})=>{
  const m=T3(),n=7;
  for(let i=0;i<=n;i++){
   const x=i*len/n;
   post(m,x,0,19,1.75);
   if(!i)continue;
   const a=x-len/n;
   rod(m,[a,0,16],[x,0,16],1.3,1.3,honey);
   line(m,[a,0,9],[x,0,6],twine);line(m,[x,0,9],[a,0,6],bark);
   rod(m,[a,0,2],[x,0,2],1,1,bark);
  }
  return pack(m,[[-2,-1,len+2,1]]);
 };
 PF.oxPost=({mooring})=>{
  const m=T3();post(m,0,0,10,2.2);
  if(mooring){
   line(m,[0,0,6],[-4,1,1],twine);line(m,[-4,1,1],[-9,3,3],twine);
   t3cyl(m,0,0,2.5,4,6,twine);
  }
  return pack(m,[[-2,-2,2,2]]);
 };
 PF.oxRod=()=>{
  const m=T3();post(m,0,0,10,1);
  rod(m,[-3,-1,7],[18,10,21],1,.5,honey);line(m,[18,10,21],[29,14,24],bark);
  return pack(m,[[-1,-1,1,1]]);
 };
 PF.oxCreel=()=>{
  const m=T3();t3cyl(m,0,4,5,0,10,metal,{topCol:ink});
  t3cyl(m,0,4,5.3,8.5,10,enamel,{topCol:ink});
  for(const x of [-5,5])line(m,[x,4,8],[0,4,15],ink);
  box(m,6,1,0,17,8,6,olive);box(m,6,1,5,17,8,7,honey);
  box(m,10,0,3,12,1,6,metal);return pack(m,[[-5,-9,17,1]]);
 };
 PF.oxBasket=()=>{
  const m=T3(),rnd=mulberry(287);
  for(let i=0;i<7;i++)t3cyl(m,0,5,5+i*.48,i*1.35,i*1.35+1.4,i%2?honey:twine);
  for(let i=0;i<22;i++){
   const u=rnd()*12-6,n=2+rnd()*7;
   t3ball(m,[u,n,9+rnd()*3],2,2,1.6,i%3?rust:bark);
  }
  const p=i=>[7*Math.cos(i*Math.PI/12),5,8+10*Math.sin(i*Math.PI/12)];
  for(let i=0;i<12;i++)rod(m,p(i),p(i+1),.85,.85,honey);
  return pack(m,[[-7,-12,7,2]]);
 };
 PF.oxMarker=()=>{
  const m=T3();post(m,0,0,26,2.5);
  for(const z of [15,19])t3cyl(m,0,0,2.6,z,z+3,z===15?rust:light);
  return pack(m,[[-2,-2,2,2]]);
 };
 PF.oxHammock=()=>{
  const m=T3();
  for(const x of [-38,38]){
   post(m,x,0,32,2.5);
   for(const n of [-6,0,6])line(m,[x,0,27],[x*.75,n,18+n*.24],twine);
  }
  const p=(u,n)=>[u,n,9+9*(u/29)**2+n*n*.095+n*.28];
  for(let i=-29;i<29;i+=2)for(let j=-6;j<6;j+=2){
   const c=j===-6||j===4?rust:i%6===1?enamel:twine;
   t3face(m,[p(i,j),p(i+2,j),p(i+2,j+2),p(i,j+2)],c,null,{both:true});
  }
  return pack(m,[[-40,-6,40,6]]);
 };
 PF.oxBlind=()=>{
  const m=T3(),rnd=mulberry(584);
  for(const x of [-27,0,27])post(m,x,1,39);
  for(const z of [4,22,32])rod(m,[-29,0,z],[29,0,z],1.35,1.35,bark);
  for(let i=-28;i<=28;i++){
   const h=36+rnd()*6,c=cmul(twine,.55+.5*rnd());
   line(m,[i,1,0],[i,1,21+rnd()*2],c);
   line(m,[i,1,Math.abs(i)>19?20:30],[i+.6,1,h],c);
  }
  for(const z of [6,17,33])line(m,[-28,-1,z],[28,-1,z],bark);
  box(m,-19,-6,19,19,1,21,honey);
  for(const x of [6,10])t3cyl(m,x,-3,1.9,21,27,ink,{topCol:metal});
  for(const x of [-27,27])rod(m,[x,0,20],[x,-12,0],1.2,1.3,honey);
  return pack(m,[[-28,-2,28,3],[-28,3,-26,12],[26,3,28,12]]);
 };
})();

// Work in whole world pixels, like the line on the rod itself.
function drawFloat(o){
 const x=Math.round(o.x+33),y=Math.round(o.y-38);
 const dx=11+Math.round(1.35*Math.sin(t*.61)),dy=20+Math.round(Math.cos(t*2.15));
 ctx.fillStyle='#bead80';
 for(let i=0;i<dy;i++){
  const u=i/dy;
  ctx.fillRect(x+Math.round(dx*u+1.4*Math.sin(u*Math.PI)),y+i,1,1);
 }
 const a=x+dx,b=y+dy,r=1+Math.floor((t%3)*2);
 ctx.fillStyle='#afc4a676';
 for(const side of [-1,1])ctx.fillRect(a+side*r,b,1,1);
 ctx.fillStyle='#263a37';ctx.fillRect(a-1,b-2,3,3);
 ctx.fillStyle='#e97633';ctx.fillRect(a,b-4,1,4);
 ctx.fillStyle='#fff0c3';ctx.fillRect(a,b-2,1,1);
}
