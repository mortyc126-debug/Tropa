// Run in the sandbox after loading. Exercise the same collision query as the bicycle.
(() => {
  const {OBJS,blocked,LAYER}=window.__SB;
  const props=OBJS.filter(o=>o.kind==='prefab');
  const errors=new Set();
  for(const o of props)blocked(o.x,o.y,1);
  for(const o of props){
    if(!o.solids?.length && !['scree','workKit'].includes(o.p))errors.add('No footprint: '+o.id);
    for(const [a,b,c,d] of o.solids || []){
      if(!blocked((a+c)/2,(b+d)/2,1))errors.add('Open centre: '+o.id);
    }
    if(!o.sp?.boxBase)continue;
    const {l,r,depth,shear}=o.sp.boxBase;
    for(const n of [0,depth/2,depth])for(const x of [l+1,0,r-1]){
      const hit=blocked(o.x+x+shear*n,o.y-n,1);
      if(hit!==o)errors.add(o.id+' hit '+(hit?.id || 'nothing'));
    }
  }
  for(const key of ['loop','ridge','approach','portal-path','ramp','haul','rim']){
    const line=LAYER[key].line;
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i-1],[a,b]=line[i];
      for(let j=0;j<=100;j++){
        const hit=blocked(x+(a-x)*j/100,y+(b-y)*j/100,6);
        if(hit)errors.add(key+' blocked by '+hit.id);
      }
    }
  }
  if(errors.size)throw new Error([...errors].join('\n'));
  return 'OK';
})();
