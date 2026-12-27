// The HUD and the open map use the same surveyed layers. Keep the world
// shoreline above soft ground but under bridges, embankments and roads.
function chartTerrain(g,x0,y0,K,hud) {
  const {width:w,height:h}=g.canvas, x1=x0+w*K,y1=y0+h*K;
  const X=x=>(x-x0)/K,Y=y=>(y-y0)/K;
  const detail=hud||K<4,water=hud?'#3d6a86':'#65999b';
  const visible=l=>l.bb[0]<x1&&l.bb[1]<y1&&l.bb[2]>x0&&l.bb[3]>y0;
  let layers;
  if(hud){
    const set=new Set();
    for(let j=Math.floor(y0/LGC);j<=Math.floor(y1/LGC);j++)
      for(let i=Math.floor(x0/LGC);i<=Math.floor(x1/LGC);i++)
        for(const l of LGRID.get(lkey(i,j))||[])set.add(l);
    layers=[...set].filter(visible);
  }else layers=LAYERS.filter(visible);
  const ground=hud?{glade:'#56663a',beach:'#c8b88a',trodden:'#706343',bed:'#896245',dirt:'#786035'}:
    {glade:'#e9cf95',beach:'#f3dfa9',trodden:'#d5b479',bed:'#a77848',dirt:'#d1a96b'};
  g.save();
  g.lineJoin=g.lineCap='round';
  function area(l,color){
    g.fillStyle=g.strokeStyle=color;
    if(l.oxbow||l.pit){
      const step=hud?1:Math.max(1,Math.floor(4/K)),[a,b,c,d]=l.bb;
      for(let j=Math.max(0,Math.floor(Y(b)));j<Math.min(h,Y(d));j+=step)
        for(let i=Math.max(0,Math.floor(X(a)));i<Math.min(w,X(c));i+=step)
          if(localWater(l,x0+(i+step/2)*K,y0+(j+step/2)*K)<l.bank)g.fillRect(i,j,step,step);
    }else if(l.rect){
      const [a,b,c,d]=l.rect;
      g.fillRect(X(a),Y(b),(c-a)/K,(d-b)/K);
    }else if(l.ellipse){
      const [a,b,c,d]=l.ellipse;
      g.beginPath();g.ellipse(X(a),Y(b),c/K,d/K,0,0,TAU);g.fill();
    }else if(l.line){
      g.beginPath();line(l);g.lineWidth=Math.max(hud?1:2,2*l.w/K);g.stroke();
    }
  }
  function line(l){
    l.line.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));
  }
  if(hud){
    // A small number of stand samples suffices at the HUD scale.
    for(let i=0;i<w;i+=4)for(let j=0;j<h;j+=4){
      const s=standAt(x0+(i+2)*K,y0+(j+2)*K);
      g.fillStyle=s.open?'#777037':s===BIOMES.scree?'#6c5840':
        s===BIOMES.spruce?'#263521':s===BIOMES.oak?'#644322':
        s===BIOMES.bank?'#435c3e':s===BIOMES.birch?'#64632b':'#414823';
      g.fillRect(i,j,4,4);
    }
  }
  if(detail)for(const l of layers)if(ground[l.mat])area(l,ground[l.mat]);
  if(detail&&MAPW.on&&layers.includes(MWL)){
    // Sample the signed distance at the same positions as the ride.
    const step=hud?1:4;
    g.fillStyle=water;
    for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step)
      if(mapwD(x0+(i+step/2)*K,y0+(j+step/2)*K)<0)g.fillRect(i,j,step,step);
  }
  // Trace only the impassable banks, including real gaps at switchbacks.
  // Limit sampling to the current site's bounds, independently of zoom.
  if(detail)for(const [id,hit] of [['koltso',hillHit],['gorny',ridgeHit],['almaz',pitHit]]){
    const place=PLACES[id],{ox,oy}=place.W;
    const step=hud?1:5, right=Math.min(w,X(ox+place.size[0])),bottom=Math.min(h,Y(oy+place.size[1]));
    const left=Math.max(0,Math.floor(X(ox))),top=Math.max(0,Math.floor(Y(oy)));
    if(left>=right||top>=bottom)continue;
    for(let i=left;i<right;i+=step){
      let edge=true;
      for(let j=top;j<bottom;j+=step){
        if(!hit(x0+(i+step/2)*K,y0+(j+step/2)*K,0)){edge=true;continue}
        g.fillStyle=hud?'#877050':edge?'#765330':'#b9915d';
        g.fillRect(i,j,step,step);
        edge=false;
      }
    }
  }
  for(const l of layers)if(!l.mapw){
    if(['lake','pond','river','brook'].includes(l.mat))area(l,water);
    if(l.mat==='bog')area(l,hud?'#3e3a26':'#889569');
    if(l.mat==='gravel'||l.mat==='weir')area(l,hud?'#8a867c':'#a48e6d');
  }
  // Stroke each class together. Thousands of short road pieces then meet
  // without dark seams. Do not lose the rectangular jetty at the bay.
  for(const mat of ['path','road','dam','bridge']){
    const ways=layers.filter(l=>l.mat===mat);
    if(!ways.length)continue;
    const c=hud?{path:'#b89a6a',road:'#c9954a',dam:'#aaa490',bridge:'#e0b679'}[mat]:
      {path:'#edd19b',road:'#ffefc3',dam:'#e4c487',bridge:'#c99459'}[mat];
    const groups=new Map();
    for(const l of ways){
      if(!l.line){area(l,c);continue}
      const width=Math.max(hud?1:mat==='path'?3:6,Math.round(2*l.w/K));
      if(!groups.has(width))groups.set(width,[]);
      groups.get(width).push(l);
    }
    for(const edge of hud?[0]:[4,0]){
      g.strokeStyle=edge?'#745534':c;
      for(const [width,lines] of groups){
        g.lineWidth=width+edge;g.beginPath();lines.forEach(line);g.stroke();
      }
    }
  }
  if(detail){
    for(const o of objsIn(x0,y0,x1,y1)){
      if(!hud&&o.kind==='gen'&&CROWN_R[o.t]&&o.from!=='forest'){
        const r=Math.max(3,Math.min(14,(o.sz||1)*10/K));
        g.fillStyle='#758044';g.beginPath();g.arc(X(o.x),Y(o.y),r,0,TAU);g.fill();
      }
      if(o.kind!=='prefab'||o.flat)continue;
      for(const [a,b,c,d] of o.solids||PF_SOLIDS(o)){
        if((c-a)*(d-b)<(hud?650:52))continue;
        const x=X(a),y=Y(b),dx=(c-a)/K,dy=(d-b)/K;
        const rock=o.id.startsWith('shahty/cut-')||o.id.startsWith('shahty/ledge-');
        g.fillStyle=hud?'#e1c798':rock?'#84745d':'#69432d';g.fillRect(x,y,dx,dy);
        if(!hud&&dx>5&&dy>5){
          g.fillStyle=rock?'#b4a07d':'#b56843';g.fillRect(x+2,y+2,dx-4,dy-4);
        }
      }
    }
  }
  g.restore();
}
