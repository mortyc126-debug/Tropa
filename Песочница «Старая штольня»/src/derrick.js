// Timber shear legs, a riveted lattice jib and a two-part hoist.
PF.derrick=()=>{
  const s=new Spr(103,99),iron=[49,41,37],metal=[93,83,73],gold=[201,146,78],
    oak=[141,87,46],rust=[157,77,39],bright=[212,181,125],rng=mulberry(317);
  function beam(x,y,a,b,w){
    s.line(x,y,a,b,iron,w);s.line(x+1,y,a+1,b,oak,w-2);
    s.line(x+1,y,a+1,b,gold);
    for(let i=0;i<10;i++){
      const t=rng();s.set(x+2+(a-x)*t,y+(b-y)*t,[101,60,37]);
    }
  }
  function bolt(x,y){
    s.ell(x,y,2,2,iron);s.ell(x,y,1,1,metal);s.set(x,y-1,bright);
  }
  function pulley(x,y,r){
    s.ell(x,y,r,r,iron);s.ell(x,y,r-1,r-1,rust);s.ell(x,y,r-2,r-2,iron);
    for(let i=0;i<6;i++)s.line(x,y,x+(r-1)*Math.cos(i*Math.PI/3),y+(r-1)*Math.sin(i*Math.PI/3),metal);
    bolt(x,y);
  }
  for(const x of [3,20,38]){
    s.rect(x,86,x+13,94,metal);s.rect(x,86,x+13,88,[164,149,121]);
    s.rect(x+10,89,x+13,94,iron);
  }
  for(let i=0;i<3;i++)beam(4+i*2,88-i*2,49+i*2,88-i*2,2);
  s.rect(4,86,52,89,oak);s.line(4,86,52,86,gold);
  beam(4,85,24,23,6);beam(42,85,26,34,6);beam(22,86,22,6,9);
  for(const y of [11,23,39,62,81]){
    s.rect(21,y,31,y+3,iron);s.line(22,y+1,30,y+1,metal);
    s.set(23,y+1,bright);s.set(29,y+1,bright);
  }
  for(let j=0;j<7;j++)s.line(15,35+j*6,22,35+j*6,gold);
  s.line(15,32,15,76,iron,2);
  // Separate support and lifting lines.
  s.line(3,85,25,5,iron);s.line(26,5,89,26,iron);
  s.line(28,9,65,41,metal);s.line(20,73,28,5,iron);
  s.line(28,5,90,24,bright);
  for(let i=0;i<6;i++){
    const x=29+i*10,y=60-i*6;
    s.line(x,y,x+5,y+7,iron,2);s.line(x+5,y+7,x+10,y-6,metal,2);
  }
  beam(27,61,87,25,5);beam(27,72,87,30,5);
  for(let i=0;i<6;i++)bolt(30+i*10,60-i*6);
  for(let i=0;i<4;i++){
    const x=36+i*14,y=67-i*10;
    s.line(x,y,x+2,y+2,iron,3);s.set(x+1,y,bright);
  }
  s.rect(10,65,29,81,iron);
  for(let x=11;x<28;x+=2)s.line(x,67,x+1,79,x%4===1?gold:[148,105,66]);
  pulley(16,73,10);pulley(26,7,5);pulley(89,27,6);
  s.line(16,73,8,79,metal,2);s.line(5,79,10,79,gold);
  for(const x of [7,28,46])bolt(x,87);
  for(const x of [86,93]){
    s.line(x,29,x,60,iron);
    for(let j=32;j<60;j+=4)s.set(x,j,[178,132,81]);
  }
  pulley(89,61,5);
  s.line(89,66,89,70,iron,2);s.line(89,70,86,73,iron,2);
  s.line(86,73,83,71,iron,2);s.line(83,71,83,68,metal,2);
  s.line(85,71,87,71,bright);
  s.outline(.58,.75);
  return {s,ax:27,ay:94,solids:[[-24,-10,24,0]]};
};

// Small work sites are traversable. Keep every detail at the rider's scale.
PF.workKit=({kit,seed})=>{
  const rng=mulberry(seed),s=new Spr(58,30),iron=[56,48,41], steel=[134,133,117],
    edge=[197,181,145],oak=[155,98,51],lit=[206,148,83],rust=[138,68,37];
  function stick(x,y,a,b){
    s.line(x,y+1,a,b+1,iron,2);s.line(x,y,a,b,oak,2);s.line(x,y,a,b,lit);
  }
  for(let i=0;i<26;i++){
    const x=3+Math.floor(rng()*50),y=14+Math.floor(rng()*11);
    s.line(x,y,x+1,y,rng()<.5?rust:iron);
  }
  if(kit==='pick'){
    stick(23,23,36,9);
    s.line(30,7,37,9,iron,2);s.line(37,9,40,16,iron,2);
    s.line(30,6,37,8,steel);s.line(37,8,41,15,steel);s.set(36,9,edge);
    s.rect(46,15,52,21,steel);s.line(46,15,52,15,edge);
    s.line(46,15,49,11,iron);s.line(49,11,52,15,iron);
  }else if(kit==='rope'){
    for(let i=0;i<3;i++){
      s.ell(14,21-i*3,10,4,iron);s.ell(14,20-i*3,9,3,lit);s.ell(14,20-i*3,7,2,oak);
    }
    s.ell(14,14,6,1,iron);s.line(23,19,30,23,lit);s.line(30,23,37,20,oak);
    for(let i=0;i<8;i++)s.rect(28+i*2,12+i%2,29+i*2,13+i%2,i%2?steel:iron);
  }else if(kit==='hammer'){
    stick(6,23,21,12);s.line(18,9,23,15,iron,5);s.line(19,9,24,15,steel,3);
    s.line(18,9,22,9,edge);
    for(let i=0;i<4;i++){
      const x=31+i*5,y=14+i%2*4;
      s.line(x,y,x-3,y+6,iron,2);s.line(x,y,x+1,y,edge);
    }
  }else{
    for(let i=0;i<4;i++)stick(4+i*3,16+i*2,25+i*2,7+Math.floor(rng()*16));
    s.line(8,10,21,22,rust,3);s.set(11,13,edge);
    s.rect(36,14,46,19,rust);s.rect(37,13,44,14,lit);
    s.line(35,15,35,18,iron,2);s.line(44,14,44,19,iron,2);
  }
  return {s,ax:29,ay:25,flat:true,solids:[]};
};

PF.toolChest=()=>{
    const s=new Spr(20,18),x=2,y=5,iron=[56,48,41], steel=[134,133,117],
      edge=[197,181,145],oak=[155,98,51],lit=[206,148,83];
    s.rect(x,y,x+15,y+10,iron);s.rect(x+1,y+1,x+14,y+3,[83,50,31]);
    for(let j=4;j<=8;j+=3){
      s.rect(x,y+j,x+14,y+j+2,oak);s.line(x,y+j,x+14,y+j,lit);
    }
    for(const i of [1,12]){
      s.rect(x+i,y+4,x+i+1,y+9,iron);s.set(x+i,y+5,edge);
    }
    s.line(x+2,y+3,x+4,y-4,steel,2);s.line(x+8,y+3,x+12,y-3,lit,2);
    s.outline(.58,.75);
    return {s,ax:10,ay:15,solids:[[-8,-5,7,0]],boxBase:{l:-8,r:7,depth:5,height:7,shear:0}};
};
