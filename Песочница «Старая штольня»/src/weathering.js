// Applied once at sprite construction. Preserve the central mass and drop
// the last few metres of rock into a broken skirt of talus on each flank.
function wearFace(s,ax,ay,rng,height,portal=false){
  const phase=rng()*6, src=s.d.slice(), w=s.w;
  s.d.fill(0);
  for(let x=0;x<w;x++){
    const dx=Math.abs(x-ax), edge=smst((dx-24)/31);
    const irregular=2*Math.sin(x*.27+phase)+1.4*Math.cos(x*.51)+rng();
    // Trim the silhouette without bending the bedding planes.
    const cap=height+8-edge*(height*.67+3)+Math.floor(irregular*1.6);
    const foot=ay-2+Math.round(irregular+2*Math.sin(x*.13+phase));
    for(let y=foot;y>=0;y--){
      const yy=y;
      if(yy<0)break;
      const i=4*(yy*w+x);
      if(src[i+3] && ay-y<cap && dx<54+irregular+Math.sin(y*.6)){
        const k=.99-.13*edge-.14*smst((y-foot+12)/12)+(cap-ay+y<3?.28:0);
        s.set(x,y,[src[i]*k,src[i+1]*k,src[i+2]*k]);
      }
    }
  }
  // Start fissures on solid stone, with lighter chips on their sunward bank.
  for(let i=0;i<11;i++){
    let x=11+Math.floor(rng()*(w-22)), y=3+Math.floor(rng()*43);
    while(y<ay-12 && !s.has(x,y))y++;
    y+=2;
    const slope=rng()<.5?-1:1, len=8+Math.floor(rng()*20);
    const root=Math.floor(len*.6);
    for(let j=0;j<len && y<ay-2;j++,y++){
      x+=rng()<.35?slope:rng()<.38?-slope:0;
      if(!s.has(x,y))break;
      s.mul(x,y,.37);s.mul(x+1,y,1.22);
      if(j===root){
        for(let q=1;q<7;q++)s.mul(x-q*slope,y+Math.floor(q*.55),.55);
        if(i%3===0 || i===5)quarryPlant(s,rng,x,y,i%4);
      }
    }
  }
  for(let i=0;i<42;i++){
    const x=4+Math.floor(rng()*(w-10));
    if(portal && Math.abs(x-ax)<29)continue;
    const y=ay-1-Math.floor(rng()*8);
    mineStone(s,rng,x-3,y-3,3+Math.floor(rng()*7),4+Math.floor(rng()*4),rng()<.42);
    if(i%4===0)quarryPlant(s,rng,x,y+1,i%3);
  }
}

// Tufts of dry grass, broad fern fronds and trailing leaves.
function quarryPlant(s,rng,x,y,kind){
  const green=[[122,130,55],[169,136,62],[92,119,60],[116,136,63]][kind];
  const shade=[57,68,35], lit=green.map(v=>v+32);
  s.ell(x,y,4,1,[60,58,37]);
  for(let i=-3;i<=3;i++){
    const dx=i*2, dy=3+Math.floor(rng()*6)-Math.abs(i);
    s.line(x,y,x+dx,y-dy,shade,2);
    s.line(x,y-1,x+dx,y-dy-1,green);
    s.set(x+dx,y-dy-1,lit);
    if(kind===2)s.line(x+dx,y-dy,x+dx+2,y-dy-1,green);
  }
  if(kind===3 || kind===0){
    let u=x;
    const n=3+Math.floor(rng()*6);
    for(let j=0;j<n;j++){
      u+=Math.round(rng()*2)-1;
      const v=y+2*j;
      s.line(u,v,u,v+2,shade);
      s.line(u,v,u+(j%2?2:-2),v+1,green,2);
      s.set(u,v,lit);
    }
  }
}

// Cached ground stains and loose chips extend past the sprite bounds.
// They are painted under the tracks so they can never obscure the rider.
let mineSkirt;
function drawMineSkirt(w){
  if(!mineSkirt){
    const c=document.createElement('canvas');c.width=1500;c.height=1050;
    const g=c.getContext('2d'),rng=mulberry(72108);
    for(const o of PLACES.shahty.objects){
      if(o.p!=='strata' && o.p!=='outcrop')continue;
      const width=o.heap?33:51;
      for(let j=0;j<320;j++){
        const a=rng()*Math.PI*2,r=1+rng()**2*.63;
        const x=Math.round(o.x+width*r*Math.cos(a)),y=Math.round(o.y-9+r*15*Math.sin(a));
        if(o.portal && Math.abs(x-o.x)<11)continue;
        if(j<140){
          g.fillStyle=j%3?'rgba(75,63,48,.09)':'rgba(128,115,93,.13)';
          g.beginPath();g.ellipse(x,y,4+rng()*9,2+rng()*4,0,0,Math.PI*2);g.fill();
        }else{
          const n=rng()<.76?1:2;
          g.fillStyle='#504539aa';g.fillRect(x,y,n+1,n);
          g.fillStyle=rng()<.6?'#a29883ba':'#827965ba';g.fillRect(x,y-1,n,n);
        }
      }
    }
    mineSkirt=c;
  }
  ctx.drawImage(mineSkirt,w.ox,w.oy);
}
