// One anchor per stone. Use the same dimensions for the model, collider
// and projected shadows, in the engine's east/north/height coordinates.
PF.cutStone=({seed,width,depth,height})=>{
  const l=-width/2,r=width/2, rng=mulberry(seed);
  const [sprite]=t3sprite(()=>{
    const m=T3(), tone=145+Math.floor(rng()*27);
    m.seed=seed;
    t3box(m,l,0,0,r,depth,height,[tone+9,tone,tone-20]);
    const chisel=[90,79,67];
    for(let x=l+3;x<r-1;x+=4){
      const size=.6+rng()*1.7;
      t3line(m,[x,0,height-size],[x,0,height],chisel);
      t3line(m,[x,0,height],[x,size,height],[127,113,89]);
    }
    for(let i=0;i<width;i++){
      const x=l+1+rng()*(width-2), z=1+rng()*(height-2);
      t3line(m,[x,0,z],[x+.6,0,z],i%3?[122,110,93]:[173,159,130]);
    }
    return m;
  },[0]);
  return {...sprite,solids:[t3w([l,-depth,r,0])],boxBase:{l,r,depth,height,shear:T3S}};
};

// Sweep the base along the sun vector. The rear face starts at -depth,
// not at the front edge like a vertical billboard.
function boxShadow(o,v){
  const {l,r,depth,height,shear}=o.sp.boxBase,[sx,sy]=SUNV[v];
  const dx=Math.floor(l+Math.min(0,sx*height))-2,dy=-depth-2;
  const cv=document.createElement('canvas');
  cv.width=Math.ceil(r+shear*depth+Math.max(0,sx*height))-dx+3;
  cv.height=Math.ceil(sy*height)-dy+3;
  const g=cv.getContext('2d');
  for(let n=0;n<=depth;n++){
    for(let z=0;z<=height;z++){
      g.fillRect(Math.round(l+shear*n+sx*z)-dx,Math.round(sy*z)-n-dy,r-l+1,1);
    }
  }
  return {cv,dx,dy};
}
