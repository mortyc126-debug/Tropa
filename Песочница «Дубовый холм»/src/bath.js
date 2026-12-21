// Fixed footprint and rim. Only the surface changes as the basin fills.
let bathWater=.42, bathStage=2, bathObject;
PF.birdbath=()=>{
 const s=new Spr(40,29),stone=[133,121,99],dark=[73,66,54],rim=[183,163,126];
 s.ell(20,23,11,4,dark);s.ell(20,22,10,3,stone);
 s.ell(20,21,8,2,rim);s.rect(15,13,25,21,dark);s.rect(16,14,21,21,stone);
 s.line(17,16,17,20,rim);
 s.ell(20,11,13,6,dark);s.ell(19,10,12,6,stone);
 s.ell(20,9,15,6,dark);s.ell(20,8,15,6,rim);
 s.ell(20,8,13,5,[85,79,63]);s.ell(20,9,12,4,[111,103,79]);
 const k=bathStage,w=7+k,y=11-Math.floor(k/2);
 s.ell(20,y,w,1+k*.59,[53,89,85]);s.ell(19,y,w-2,1+k*.36,[97,143,141]);
 s.line(21,y-1,25,y-1,[194,205,172]);s.set(18,y,[162,188,171]);
 s.line(26,14,25,12,dark);s.line(25,12,28,12,dark);
 const r=mulberry(274),moss=[81,91,44],leaf=[125,135,58];
 for(const [x,y] of [[12,22],[26,22],[28,14],[9,12],[12,4]]){
  for(let i=0;i<16;i++)s.set(x+Math.floor(r()*6)-3,y+Math.floor(r()*3)-1,r()<.7?moss:leaf);
 }
 const vine=[[16,24],[13,21],[14,17],[10,15],[8,11],[6,9],[7,6]];
 for(let i=1;i<vine.length;i++){
  const [x,y]=vine[i],d=i%2?1:-1;
  s.line(...vine[i-1],x,y,[55,69,32]);
  s.ell(x+d*2,y,2,1,[60,84,38]);s.line(x+d,y-1,x+3*d,y-1,leaf);s.set(x+d*3,y+1,moss);
 }
 s.outline();return {s,ax:20,ay:23,solids:[[-9,-5,9,4],[-13,-4,13,3],[-15,-2,15,2]]};
};
const bathVisitors=[{kind:'tit',side:-1},{kind:'bluetit',side:1}];
function stepBath(dt){
 bathWater=clamp(bathWater+dt*(WX.rain*.055-.0008*LT.day),.12,1);
 if(!bathObject?.ready)bathObject=OBJS.find(o=>o.p==='birdbath');
 const o=bathObject;
 if(!o?.ready)return;
 const stage=Math.round(bathWater*5);
 if(stage!==bathStage){
  bathStage=stage;
  o.cv=PF.birdbath().s.canvas();
 }
 const d=Math.hypot(R.x-o.x,R.y-o.y);
 if(d>180)return;
 const calm=WX.rain<.35&&LT.day>.41;
 for(const v of bathVisitors){
  const side=v.side;
  let b=v.bird;
  if(!b||!BIRDS.includes(b)){
   if(!calm||d<44)continue;
   const rim={x:o.x+side*13,y:o.y+1,z:16,key:'rim'+side,hill:true};
   v.branch={x:o.x-24+side*14,y:o.y-51,z:side<0?86:95,hill:true,key:'bough'+side};
   v.rim=rim;
   v.bird=b=bMake(v.kind,rim.x,rim.y,rim.z);
   b.st='perch';b.node=rim;b.f=-side;BOCC.add(rim.key);
  }
  if(b.st!=='perch')continue;
  if(b.node===v.rim){
   v.wait=0;
   if(!calm||d<31-5*side)bFlit(b,v.branch);
  }else if(calm&&d>46){
   v.wait+=dt;
   if(v.wait>5+side*2)bFlit(b,v.rim);
  }else v.wait=0;
 }
}
