// Coordinates in the game's model space: east, north, height.
(()=>{
 const box=t3box,rod=t3limb,line=t3line,face=t3face,cyl=t3cyl;
 const timber=[128,83,50],dark=[77,53,39],cut=[197,151,92],birch=[218,202,164],
  pine=[55,103,87],mint=[105,158,138],iron=[67,73,71],tin=[125,137,135],
  slate=[85,90,92],brick=[151,69,46],ink=[38,37,35],gold=[232,165,66];
 function finish(m,solids,extra={}){
  return {...t3sprite(()=>m,[0])[0],shadowModel:m,solids:solids.map(t3w),...extra};
 }
 // Split shingles. Offset joints on alternate courses, with moss catching at the eaves.
 function gable(m,c,w,front,back,low,high,col,scale=1){
  const at=(s,d,n,z=0)=>[c+s*d,n,high-(high-low)*d/w+z];
  for(const s of [-1,1]){
   face(m,[at(s,0,front),at(s,w,front),at(s,w,back),at(s,0,back)],col,[c,0,0],{both:true,tex:(x,n,z)=>{
    const u=Math.abs(x-c)/(6.2*scale),i=Math.floor(u),v=n/(4.8*scale)+(i%2)*.5,j=Math.floor(v);
    const edge=u-i,crack=v-j;
    if(edge>.84||crack>.93)return cmul(col,.56);
    const moss=h2(i,j,41)>.8&&i>w*.106/scale;
    return cmul(moss?[96,104,72]:col,(edge<.17?1.13:.88)+.25*h2(i,j,75));
   }});
   rod(m,at(s,w,front),at(s,w,back),1.6*scale,1.6*scale,dark);
   for(const n of [front,back]){
    rod(m,at(s,0,n),at(s,w+2,n),2*scale,2*scale,timber);
    line(m,at(s,0,n,1.55*scale),at(s,w+2,n,1.55*scale),cut);
   }
  }
  rod(m,[c,front-2,high+1],[c,back+2,high+1],2*scale,2*scale,iron);
 }
 function lantern(m,x,n,z){
  box(m,x-2,n-2,z,x+2,n+2,z+5,gold);
  for(const h of [z-.8,z+5])cyl(m,x,n,3,h,h+1.2,iron);
  for(const dx of [-2,2])line(m,[x+dx,n-2,z],[x+dx,n-2,z+5],ink);
  const [u,v]=t3p([x,n,z+2]);
  return [{x:u,y:v,r:14,a:1,c:'255,196,108',glare:true,k:'lamp'},
   {x:u,y:v+16,r:62,sy:.72,a:.74,c:'255,171,83',fall:'sq',k:'lamp'}];
 }
 function casement(m,c,z,w,h,shutters){
  box(m,c-w-2,-4,z-2,c+w+2,-2,z+h+2,pine);
  box(m,c-w,-4.5,z,c+w,-4,z+h,[72,104,112]);
  for(let i=0;i<2;i++)line(m,[c-w+1,-4.8,z+h-2-i*3],[c-1,-4.8,z+h-1-i*3],tin);
  for(const x of [c-w,c,c+w])box(m,x-.6,-5,z,x+.6,-4.5,z+h,birch);
  for(const y of [z,z+h*.63,z+h])box(m,c-w,-5,y-.5,c+w,-4.5,y+.5,birch);
  for(const s of [-1,1]){
   if(shutters){
    const x=c+s*(w+5);
    box(m,x-3,-4,z-1,x+3,-2,z+h+1,mint);
    for(const v of [z+2,z+h-2])box(m,x-3,-4.6,v,x+3,-4,v+1,pine);
    line(m,[x-2,-5,z+3],[x+2,-5,z+h-3],pine);
   }
   for(let j=1;j<=3;j++)box(m,c+s*3*j-1,-5,z+h+3,c+s*3*j+1,-4,z+h+6-j,mint);
  }
  box(m,c-w-3,-6,z-2,c+w+3,-4,z-1,cut);
  box(m,c-w-3,-5,z+h+2,c+w+3,-3,z+h+3,birch);
  return {x0:c-w,y0:5-z-h,x1:c+w,y1:5-z,cx:c,cz:5-z-Math.round(.63*h)};
 }
 PF.frHouse=({seed})=>{
  const m=T3(),rnd=mulberry(seed);
  m.seed=seed;
  box(m,-53,0,0,53,58,40,dark);
  for(let i=0;i<12;i++){
   const x=-54+i*9;
   box(m,x,-2,0,x+8.7,2,6,cmul(tin,.55+rnd()*.4));
  }
  for(let i=0;i<9;i++){
   const z=5+i*4;
   t3roll(m,-56,56,0,2.25,cmul(timber,.92+.23*rnd()),{z0:z,endCol:cut});
   for(const x of [-52,52]){
    rod(m,[x,-3,z+2],[x,58,z+2],2.35,2.35,timber);
    rod(m,[x,-4,z+2],[x,-3,z+2],2,2,cut);
   }
  }
  // Loft, fretwork, shuttered main room and glazed attic.
  face(m,[[-54,0,40],[54,0,40],[0,0,79]],timber,[0,20,45],{tex:(x,n,z)=>{
   const u=(x+55)/3.3;
   return cmul(timber,u%1<.27?.65:1+.2*h2(u|0,1,71));
  }});
  box(m,-54,-3,39,54,1,42,dark);
  for(let i=-49;i<=49;i+=4)box(m,i,-3.4,37,i+1,-2,40,cut);
  const wins=[casement(m,-32,14,7,15,true),casement(m,0,14,7,15,true),casement(m,0,48,5,10,false)];
  gable(m,0,61,-7,63,38,81,slate);
  for(const s of [-1,1]){
   for(let d=4;d<56;d+=4){
    const z=80-d*.70;
    line(m,[s*d,-8,z-1],[s*(d+2),-8,z-5],birch);
    line(m,[s*(d+2),-8,z-5],[s*(d+4),-8,z-4],cut);
   }
   rod(m,[0,-7,81],[-s*7,-7,87],1.6,1,cut);
  }
  // Brick chimney and metal rain cap, with a vent below the cap.
  for(let i=0;i<13;i++){
   const z=62+i*2.35;
   box(m,14,32,z,24,41,z+2.25,cmul(brick,.85+rnd()*.4));
   line(m,[17+i%2*4,31.8,z],[17+i%2*4,31.8,z+2],cut);
  }
  box(m,13,31,91,25,42,93,dark);
  for(const x of [14,24])for(const n of [32,41])cyl(m,x,n,.6,93,97,iron);
  box(m,12,30,97,26,43,98,tin);
  // Raised porch. The stairs and platform have independent ground footprints.
  for(let j=0;j<5;j++)box(m,16,-4-j*3,3,51,-1.2-j*3,7,cmul(timber,1.13+rnd()*.2));
  for(let j=0;j<3;j++)box(m,25,-20-3*j,0,42,-17-3*j,6-j*2,cmul(cut,1-j*.1));
  box(m,24,-3,7,43,0,32,pine);
  for(let x=26;x<=40;x+=3)box(m,x,-3.6,7,x+2.8,-2,30,cmul(timber,1+rnd()*.3));
  box(m,28,-4,20,39,-3.6,28,iron);
  line(m,[33,-4.3,20],[33,-4.3,28],birch);
  box(m,38,-5,15,40,-4,17,gold);
  for(const x of [18,49]){
   cyl(m,x,-15,1.7,4,34,pine,{topCol:birch});
   for(const z of [8,18,29])cyl(m,x,-15,2,z,z+1,birch);
   box(m,x-1,-16,17,x+1,-1,19,cut);
   for(let n=-13;n<-2;n+=4)cyl(m,x,n,.75,7,17,pine);
  }
  face(m,[[13,-16,35],[54,-16,35],[54,-2,38],[13,-2,38]],pine,[30,0,0],{tex:plankX(pine,4)});
  box(m,13,-17,33,54,-15,35,mint);
  for(const i of [0,1]){cyl(m,21+i*3,-9,1.4,7,13,iron);box(m,20+i*3,-12,7,22+i*3,-9,9,ink)}
  const lights=lantern(m,47,-16,23);
  wins.forEach(({cx,cz},win)=>{
   lights.push({x:cx,y:cz,r:16,c:'255,197,108',a:.72,k:'window',win});
   if(win<2)lights.push({x:cx,y:6,r:35,sy:.55,c:'255,182,89',a:.48,k:'window',win});
  });
  return finish(m,[[-55,-59,55,3],[16,3,51,17],[25,17,42,26]],
   {wins,lights,smoke:[t3p([19,36,99])],drip:[[-62,-31,60,-31,38],[8,-19,49,-19,35]]});
 };
 PF.frKennel=()=>{
  const m=T3();
  box(m,-10,0,1,10,15,12,timber,{tex:plankX(timber,3)});
  face(m,[[-10,0,12],[10,0,12],[0,0,20]],cut,[0,3,12]);
  gable(m,0,12,-2,17,11,20,pine,.55);
  box(m,-4,-1,1,4,0,8,ink);box(m,-3,-1,8,3,0,10,ink);
  for(let i=0;i<8;i++)line(m,[i-4,-2,1],[i-3,1,2],cut);
  cyl(m,10,-4,3.8,0,2,brick,{topCol:tin});
  return finish(m,[[-10,-15,10,1],[6,1,14,7]]);
 };
 PF.frRails=({len,seed,gate})=>{
  const m=T3(),rnd=mulberry(seed),count=Math.round(len/25);
  for(let i=0;i<=count;i++){
   const x=i*len/count;
   cyl(m,x,0,1.65,0,16+rnd()*3,timber,{topCol:cut});
   if(!i)continue;
   if(gate&&i===Math.ceil(count/2)){
    const start=x-len/count;
    for(let j=start+2;j<x-1;j+=3.4)box(m,j,-2,2,j+3,0,15+rnd()*2,cut);
    for(const z of [4,12])box(m,start,-3,z,x,-2,z+1.6,dark);
    rod(m,[start,-3,4],[x,-3,13],.9,.9,timber);
    box(m,x-4,-4,10,x+1,-3,11.4,iron);
    continue;
   }
   for(const z of [6,12]){
    rod(m,[x-len/count-1,-1.7,z],[x+1,-1.7,z+rnd()*1.3],1.2,1.1,timber);
    line(m,[x-1,-3,z-1],[x+1,-3,z+2],cut);
    line(m,[x+1,-3,z-1],[x-1,-3,z+2],dark);
   }
  }
  return finish(m,[[-2,-2,len+2,3]]);
 };
 PF.frSaw=()=>{
  const m=T3();
  for(const x of [-15,15]){
   for(const s of [-1,1])rod(m,[x,s*7,0],[x,-s*5,16],1.6,1.3,cut);
   cyl(m,x,0,1,8,10,iron);
  }
  t3roll(m,-23,27,0,3.4,timber,{z0:10,endCol:cut});
  for(const x of [-20,-7,9,20])line(m,[x,-2,15],[x+3,0,17],dark);
  face(m,[[-10,-4,12],[9,-4,18],[9,-4,22],[-10,-4,13]],tin,null,{both:true});
  for(let i=0;i<9;i++)line(m,[-10+i*2,-4,11+i*.65],[-9+i*2,-4,12+i*.65],iron);
  box(m,8,-5,17,14,-3,23,brick);box(m,10,-5.5,19,12,-5,21,ink);
  return finish(m,[[-23,-7,27,7]]);
 };
 PF.frBed=({seed,age})=>{
  const m=T3(),rnd=mulberry(seed);
  box(m,-38,0,0,38,25,2.4,dark);
  for(const n of [0,25])box(m,-39,n-1,0,39,n+1,3,timber);
  for(const x of [-38,38])box(m,x-1,0,0,x+1,25,3,cut);
  for(const n of [6,18])for(let x=-30;x<36;x+=12){
   if(rnd()<.07)continue;
   const h=7+rnd()*5+age*4,tint=cmix([45,78,59],[94,127,59],rnd());
   cyl(m,x,n,.55,2,h,timber);
   for(let j=0;j<3;j++){
    const z=4+j*h*.23;
    for(let i=0;i<8;i++){
     const a=i*TAU/8+j,r=2.9+age*.64-j*.79+rnd(),col=cmul(tint,.72+j*.15+rnd()*.38);
     rod(m,[x,n,z+3],[x+r*Math.cos(a),n+r*Math.sin(a),z],1.6,.45,col);
    }
   }
   line(m,[x,n,h],[x,n,h+2],mint);
  }
  cyl(m,-35,-2,.65,0,9,dark);box(m,-39,-3,6,-31,-2,10,birch);
  line(m,[-38,-3.4,8],[-34,-3.4,8],iron);
  return finish(m,[[-39,-26,39,2]]);
 };
 PF.frTools=()=>{
  const m=T3();
  for(const x of [-14,14])cyl(m,x,0,1.5,0,21,timber,{topCol:cut});
  for(const z of [5,17])t3roll(m,-16,16,-1,1,dark,{z0:z});
  // Spade, rake and a pair of well-worn work gloves.
  rod(m,[-10,-5,2],[-7,-1,25],.9,.9,cut);
  box(m,-14,-6,1,-7,-5,7,tin);
  line(m,[-13,-6,1],[-8,-6,1],iron);
  for(const x of [-10,-4])line(m,[-7,-1,23],[x,-1,26],iron);
  line(m,[-10,-1,26],[-4,-1,26],iron);
  rod(m,[3,-6,2],[8,0,27],.85,.85,cut);
  box(m,-3,-7,2,10,-6,4,iron);
  for(let x=-3;x<=10;x+=2)line(m,[x,-7,2],[x,-9,0],tin);
  for(let x=-3;x<=0;x+=3)box(m,x,-3,14,x+2,1,19,brick);
  return finish(m,[[-16,-2,16,8]]);
 };
 PF.frTea=()=>{
  const m=T3();
  for(const x of [-11,11])for(const n of [0,6])cyl(m,x,n,1,0,7,dark);
  box(m,-14,-2,7,14,8,8,cut,{tex:plankX(cut,4)});
  cyl(m,4,4,3.8,8,14,pine,{topCol:tin});
  cyl(m,4,4,1,14,15,ink);
  for(const s of [-1,1])line(m,[4+4*s,4,12],[4+s,4,18],iron);
  line(m,[3,4,18],[5,4,18],iron);
  rod(m,[7,4,10],[11,4,14],1.3,.8,mint);
  for(const x of [-9,-4]){
   cyl(m,x,1,1.65,8,11,birch,{topCol:dark});
   line(m,[x-1,1,11],[x-3,1,10],birch);
  }
  return finish(m,[[-14,-8,14,2]]);
 };
 PF.frPails=()=>{
  const m=T3();
  cyl(m,-6,5,6,0,15,timber,{topCol:[69,103,114]});
  for(const z of [2,12])cyl(m,-6,5,6.6,z,z+1,iron);
  cyl(m,6,3,4,0,7,mint,{topCol:iron});
  rod(m,[8,3,2],[15,3,9],1.6,1,mint);
  rod(m,[15,3,9],[17,3,10],1,2.4,tin);
  for(const x of [3,9])line(m,[x,3,7],[x,3,11],iron);
  line(m,[3,3,11],[9,3,11],iron);
  return finish(m,[[-12,-11,11,1]]);
 };
 PF.frRack=({seed})=>{
  const m=T3(),rnd=mulberry(seed);
  for(const x of [-27,27])for(const n of [1,22])cyl(m,x,n,1.7,0,31,timber);
  for(const n of [1,22]){
   for(const z of [5,17,27])t3roll(m,-29,29,n,1.1,cut,{z0:z});
   for(let x=-23;x<26;x+=5)rod(m,[x,11,8],[x,n,28],1.1,1,timber);
  }
  for(let i=0;i<120;i++){
   const x=rnd()*46-23,n=11+(rnd()-.5)*16;
   line(m,[x,11,8],[x+4*rnd()-2,n,20+8*rnd()],cmix(cut,gold,rnd()));
  }
  gable(m,0,34,-4,26,30,44,[110,84,55],.8);
  return finish(m,[[-29,-24,29,1]]);
 };
 PF.frSalt=()=>{
  const m=T3();
  cyl(m,0,0,5,0,13,timber,{topCol:cut});
  box(m,-4,-3,13,4,3,18,birch);
  for(const s of [-1,1])line(m,[5*s,0,2],[4*s,-1,11],dark);
  return finish(m,[[-5,-5,5,5]]);
 };
 PF.frMail=()=>{
  const m=T3();
  box(m,-1,-1,0,1,1,20,timber);
  box(m,-5,-3,10,5,2,19,pine);
  box(m,-6,-4,19,6,3,20,brick);
  box(m,-4,-3.6,16,4,-3,17,ink);
  box(m,-3,-4,14,3,-3.6,16,birch);
  cyl(m,0,0,1.4,20,22,cut);
  return finish(m,[[-2,-2,2,2]]);
 };
})();
