// Survey the actual road centre lines. Each edge keeps its bends, so the
// length and the ink on the map always describe the same route.
function roadSurvey(lines,anchor=null) {
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const nodes=[],grid=new Map(),edges=[];
  function point(p,road,end){
    const id=nodes.length;
    nodes.push(p);edges.push([]);
    const x=Math.floor(p[0]/16),y=Math.floor(p[1]/16);
    for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
      const bin=grid.get(i+j*65536);
      if(!bin)continue;
      for(const q of bin){
        if(q.road===road)continue;
        if(dist(p,nodes[q.id])<=(q.end||end?15:3.1))join(id,q.id);
      }
    }
    const key=x+y*65536;
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push({road,id,end});
    return id;
  }
  function join(a,b){
    const len=dist(nodes[a],nodes[b]);
    edges[a].push([b,len]);edges[b].push([a,len]);
  }
  // Sample local junctions densely. On inter-site roads only their ends
  // and actual crossings need to connect to other roads.
  for(const [road,line] of lines){
    let prev=point(line[0],road,true);
    for(let k=1;k<line.length;k++){
      const a=line[k-1],b=line[k],n=line.length>500?1:Math.max(1,Math.ceil(dist(a,b)/5));
      for(let j=1;j<=n;j++){
        const p=j===n?b:[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];
        const id=point(p,road,k===line.length-1&&j===n);
        join(prev,id);prev=id;
      }
    }
  }
  function nearest(p,allowed=null){
    let best=-1,d=Infinity;
    for(let i=0;i<nodes.length;i++){
      if(allowed&&!allowed[i])continue;
      const x=p[0]-nodes[i][0],y=p[1]-nodes[i][1],dd=x*x+y*y;
      if(dd<d){best=i;d=dd}
    }
    return best;
  }
  // Local garden paths can be closer than the road. Only snap the origin
  // to the connected network. Keep the actual destination on its own path.
  const network=anchor?new Uint8Array(nodes.length):null;
  if(network&&nodes.length){
    const stack=[nearest([anchor.x,anchor.y])];
    network[stack[0]]=1;
    while(stack.length){
      for(const [b] of edges[stack.pop()])if(!network[b]){network[b]=1;stack.push(b)}
    }
  }
  // One shortest-path tree per opening, shared by all destination buttons.
  return origin=>{
    const from=[origin.x,origin.y],root=nearest(from,network);
    const cost=new Float64Array(nodes.length).fill(Infinity);
    const prev=new Int32Array(nodes.length).fill(-1);
    const queue=[root],pending=new Uint8Array(nodes.length);
    cost[root]=0;
    for(let k=0;k<queue.length;k++){
      const a=queue[k];pending[a]=0;
      for(const [b,w] of edges[a]){
        const v=cost[a]+w;
        if(v>=cost[b])continue;
        prev[b]=a;cost[b]=v;
        if(!pending[b]){pending[b]=1;queue.push(b)}
      }
    }
    return stop=>{
      const to=[stop.x,stop.y],end=nearest(to);
      if(!Number.isFinite(cost[end])||dist(to,nodes[end])>30)return null;
      const path=[to];
      for(let i=end;i!==-1;i=prev[i])path.push(nodes[i]);
      const offset=dist(from,nodes[root]),offRoad=offset>30;
      if(!offRoad)path.push(from);
      return {path:path.reverse(),length:cost[end]+dist(to,nodes[end])+(offRoad?0:offset),offRoad};
    };
  };
}
