// Same height field for light on the gravel and the bicycle's slope forces.
// Leave the lake datum alone. Long ramps rise from the cut to the wooded rim.
function quarryGrade(x,y){
  const w=PLACES.shahty.W;
  if(!w)return 0;
  x-=w.ox;y-=w.oy;
  const r=Math.hypot((x-986)/332,(y-585)/301);
  const rim=smst((r-.32)/.82)*smst((1.85-r)/.71);
  const shelf=smst((355-y)/190)*smst((y-10)/140)*smst(1-Math.abs(x-497)/464);
  return 16*rim+13*shelf;
}

// Jointed stone beds. Each section has its own pitch, clefts and broken edges.
PF.strata=({seed,height=74})=>{
  const rng=mulberry(seed),s=new Spr(120,105),ax=60,ay=99;
  const pitch=(rng()-.5)*.24, wave=rng()*6;
  for(let row=0; row<5;row++){
    const base=ay-Math.floor((4-row)*height/5);
    for(let start=7;start<108;){
      const span=20+Math.floor(rng()*36),tone=75+rng()*36;
      const split=rng()*.52+.24, offset=rng()*5;
      for(let x=start;x<Math.min(start+span,113);x++){
        const dx=x-start, u=dx/span;
        const lip=Math.round(base+(x-60)*pitch+3*Math.sin(wave+x*.073)+offset);
        const h=Math.round(height/5+9-7*Math.max(0,1-dx/5,1-(span-dx)/5));
        for(let j=0;j<h;j++){
          const y=lip-h+j, face=u+.12*j/h;
          const cut=j<4+u*3, vein=Math.abs(j-h*.66+u*4)<.65;
          const k=tone+(cut?42:face>split?0:-17)+(vein?18:0)+rng()*14-j*.64;
          const xx=x+Math.floor((h-j)*.16+Math.sin(j*.55));
          if(y>ay)continue;
          if(dx<1||j===h-1)s.set(xx,y,[49,45,43]);
          else if(cut && row<3 && Math.sin(xx*.17+wave)+rng()>1.1)s.set(xx,y,[k*.77,k*.78,k*.41]);
          else s.set(xx,y,[k+9,k+3,k]);
        }
      }
      start+=span-2;
    }
  }
  for(let i=0;i<38;i++){
    const x=5+Math.floor(rng()*105);
    mineStone(s,rng,x,ay-5-Math.floor(rng()*7),3+Math.floor(rng()*10),4+Math.floor(rng()*8),false);
  }
  s.outline(.53,.71);
  return {s,ax,ay,solids:[[-49,-34,49,1]]};
};

// A timber derrick with a stay, a winding drum and a hook on a loose chain.
PF.derrick=()=>{
  const s=new Spr(92,95), iron=[53,43,38],gold=[201,146,78];
  function beam(x,y,a,b,w){
    s.line(x,y,a,b,iron,w);s.line(x+1,y,a+1,b,[134,83,44],w-2);
    s.line(x+1,y,a+1,b,gold);
  }
  s.rect(1,86,47,90,iron);s.rect(2,86,46,87,[135,91,53]);
  beam(2,85,24,18,5);beam(39,85,24,33,5);beam(21,86,21,6,8);
  s.line(3,85,25,5,iron);s.line(25,5,82,26,iron);
  beam(23,67,80,26,6);beam(24,70,62,40,4);
  for(const y of [10,23,61,79])s.rect(21,y,29,y+2,iron);
  s.line(15,72,25,7,iron);s.line(25,7,82,28,iron);
  for(const [x,y,r] of [[25,7,4],[82,27,4],[16,73,9]]){
    s.ell(x,y,r,r,iron);s.ell(x,y,r-2,r-2,[142,87,46]);
    s.line(x-r+1,y,x+r-1,y,iron);s.line(x,y-r+1,x,y+r-1,iron);s.set(x,y,gold);
  }
  s.line(84,27,84,61,iron,2);
  for(let y=31;y<61;y+=3)s.set(84,y,[167,133,91]);
  s.ell(84,62,3,3,iron);s.line(84,64,84,68,iron,2);
  s.line(84,68,80,68,iron,2);s.line(80,68,80,66,iron);
  s.outline();return {s,ax:24,ay:90,solids:[[-22,-10,23,0]]};
};

PF.scree=({seed})=>{
  const rng=mulberry(seed),s=new Spr(66,32);
  for(let i=0;i<28;i++){
    const x=Math.floor(rng()*53),y=8+Math.floor(rng()*19);
    const n=2+Math.floor(rng()**3*9);
    mineStone(s,rng,x,y-Math.floor(n*.6),n,Math.ceil(n*.76),rng()<.1);
  }
  return {s,ax:33,ay:27,solids:[]};
};

PF.cutStone=({seed})=>{
  const rng=mulberry(seed), s=new Spr(58,36);
  for(const [x,y,w] of [[9,2,25],[27,11,27],[2,17,21]]){
    s.rect(x,y+5,x+w,y+15,[119,110,97]);
    for(let j=0;j<6;j++)s.line(x+j,y+5-j,x+w+j,y+5-j,[187,172,146]);
    for(let j=0;j<5;j++)s.line(x+w+j,y+5-j,x+w+j,y+15-j,[83,78,73]);
    for(let i=0;i<45;i++)s.mul(x+Math.floor(rng()*w),y+Math.floor(rng()*15),.79);
    for(let j=3;j<w;j+=5)s.line(x+j,y+5,x+j,y+7,[82,74,63]);
  }
  s.outline();return {s,ax:29,ay:32,solids:[[-24,-15,23,0]]};
};

// The lake layer's spatial index ends before the 150 px height blend.
// Continue the falloff analytically so its bounding box never forms a ridge.
function quarryShore(x,y){
  const pool=LAYER.pool;
  if(!pool)return 1;
  const [cx,cy,rx,ry]=pool.ellipse;
  return smst((Math.hypot((x-cx)/rx,(y-cy)/ry)-1.12)/1.31);
}
