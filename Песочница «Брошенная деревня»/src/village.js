function muteVillageMaster(){
 const gain=SND.master.gain;
 gain.setTargetAtTime(0,SND.ctx.currentTime,.1);
 gain._last=0;
}

// Leave a dark loft beneath missing shingles. Individual rafters dip into
// the breach, so the two ruins have different silhouettes and shadows.
function brokenRoof(m,half,d,h,ridge,col,tex,[gap,radius],seed){
 const rnd=mulberry(seed+712),beam=[98,69,46],edge=half+3;
 const damage=x=>smst(1-Math.abs(x-gap)/radius);
 t3box(m,-half,0,h-2,half,d,h-1,[42,32,28]);
 for(const x of [-half,half]){
  t3face(m,[[x,0,h],[x,d,h],[x,d/2,ridge]],beam,[0,d/2,1],{both:true});
 }
 const n=Math.ceil(edge*2/4),dx=2*edge/n;
 for(let i=0;i<n;i++){
  const x=-edge+dx*i,u=x+dx,center=(x+u)/2;
  const fail=damage(center),sag=fail*(ridge-h+5);
  for(const back of [false,true]){
   const base=back?d+3:-3,sign=back?-1:1;
   const missing=fail>(back?.58:.19)+rnd()*.18;
   const end=missing?rnd()*.38:1;
   const pt=(a,t)=>[a,base+sign*(d/2+3)*t,h-1.6+t*(ridge-h+1.6-sag)-fail*2];
   t3face(m,[pt(x,0),pt(u,0),pt(u,end),pt(x,end)],col,[0,d/2,0],{tex,both:true});
   const spar=pt(x,1);
   if(missing){
    spar[2]+=rnd()*8-4;
    spar[0]+=rnd()*6-3;
    if(i%2)t3limb(m,pt(x,0),spar,.85,.66,beam);
    else t3limb(m,pt(x,0),pt(x,.36+rnd()*.28),.75,.65,[138,108,76]);
   }else if(!back)t3line(m,pt(x,1),pt(u,1),[67,49,38]);
   t3line(m,pt(x,0),pt(u,0),[60,44,32]);
  }
 }
 for(let i=0;i<6;i++){
  const x=gap+(rnd()-.5)*radius;
  t3limb(m,[x,2,h+.2],[x+5+rnd()*7,d*.5,h+rnd()*4],.7,.58,beam);
 }
}

// A counterweighted well sweep. The pole hangs above the centre of the shaft.
PF.sweepWell=()=>{
 const [sp]=t3sprite(()=>{
  const m=T3(),oak=[110,79,51],sun=[164,126,78],iron=[50,47,45];
  const pole=(a,b,r,s,c=oak)=>t3limb(m,a,b,r,s,c,{capCol:sun});
  for(let i=0;i<4;i++){
   const z=1.1+i*2.15;
   for(const a of [-7,7]){
    pole([-9,a,z],[9,a,z],1.2,1.2,i%2?oak:sun);
    pole([a,-9,z],[a,9,z],1.2,1.2,oak);
   }
  }
  t3box(m,-6,-6,0,6,6,2,[19,26,26]);
  t3line(m,[-4,2,2.1],[1,2,2.1],[97,123,122]);
  pole([22,0,0],[20,0,29],2.4,1.6);
  for(const n of [-2,2]){
   pole([20,0,23],[20,n,34],1.4,.9);
   pole([29,n,0],[21,n,14],1.1,.9);
  }
  pole([20,-4,31],[20,4,31],.85,.85,iron);
  pole([46,0,13],[0,0,45],2.3,.78);
  t3box(m,39,-3,9,47,3,14,[78,68,57]);
  for(const x of [40,45])pole([x,0,9],[x,0,17],.55,.55,iron);
  for(let i=0;i<4;i++)t3line(m,[17+i,-1,35-i*.7],[18+i,-1,31-i*.7],[189,156,98]);
  pole([0,0,45],[0,0,14],.51,.64,sun);
  t3cyl(m,0,0,2.6,10,14,[91,92,81],{topCol:iron});
  t3cyl(m,0,0,2.75,10,10.7,iron);
  return m;
 },[0]);
 return {...sp,solids:[[-10,-10,10,10],[18,-3,30,3],[30,-2,39,2],[39,-3,47,3]]};
};

// Each segment has two snapped rails. Clear spaces between sections stay open.
PF.wattle=({len,seed})=>{
 const [sp]=t3sprite(()=>{
  const m=T3(),r=mulberry(seed),wood=[103,77,52],n=Math.ceil(len/13);
  let prev;
  for(let i=0;i<=n;i++){
   const x=i*len/n,h=5+r()*9,lean=(r()-.5)*6;
   const p=t=>[x+lean*t,0,h*t];
   t3limb(m,[x,0,0],p(1),1.2,.95,wood,{capCol:[162,132,90]});
   if(i)for(const z of [.38,.78]){
    const a=prev(z),b=p(z);
    if(r()<.34){b[0]-=2+r()*4;b[2]=.5}
    t3limb(m,a,b,.6,.54,z>.5?[133,105,73]:wood);
   }
   prev=p;
  }
  return m;
 },[0]);
 return {...sp,solids:[[-1.4,-1.7,len+1.4,1.7]]};
};

PF.windfalls=({seed})=>{
 const s=new Spr(47,25),r=mulberry(seed);
 for(let i=0;i<13;i++){
  const x=3+r()*40,y=3+r()*18;
  s.ell(x+1,y+1,1.8,1,[46,26,20,110]);
  s.ell(x,y,1.2,1.1,i%4?[150,42,19]:[156,132,49]);
  s.set(x-1,y,[233,146,69]);s.set(x,y-1,[92,66,33]);
 }
 return {s,ax:23,ay:12,solids:[],flat:true};
};

const orchards=[];
for(const [i,[x,y]] of [[249,414],[404,402],[620,388],[764,436],[343,578],[404,548],[461,573],[523,554],[576,586],[648,557],[727,571],[387,638],[472,635],[570,650]].entries()){
 orchards.push({id:'apple-'+i,t:'decid',bt:'apple',x,y,seed:232+i*17},
  {id:'fruit-'+i,p:'windfalls',x,y:y+7,seed:475+i});
}
const palings=[[222,434,85],[358,434,59],[442,393,30],[516,391,37],[638,442,41],[718,452,65],
 [290,510,55],[400,510,49],[503,507,64],[672,512,97],[406,675,81],[530,676,78]]
 .map(([x,y,len],i)=>({id:'pales-'+i,p:'wattle',x,y,len,seed:713+i}));
const cottages=[
 {id:'west-ruin',p:'house',x:322,y:394,w:74,d:49,h:26,wall:'log',col:[114,85,58],trim:[168,151,108],
  roof:'shingle',roofCol:[96,81,62],collapse:[-10,32],chimX:21,door:14,wins:[-23,-4],shut:[76,103,91],
  shutBad:[1,2,0,1],fallen:-1,decay:1,seed:69},
 {id:'blue-house',p:'house',x:484,y:348,w:84,d:56,h:32,wall:'board',col:[83,111,113],trim:[195,178,135],
  roof:'tin',roofCol:[119,65,41],chimX:-26,door:0,wins:[-26,26],shut:[57,89,82],shutBad:[1,0,0,0],
  deco:['barrel'],decay:.84,seed:118},
 {id:'east-ruin',p:'house',x:698,y:409,w:86,d:43,h:22,wall:'log',col:[98,77,60],trim:[123,107,79],
  roof:'shingle',roofCol:[91,78,56],collapse:[11,44],chim:'none',porch:false,door:-22,wins:[0,24],
  shut:[100,56,40],shutBad:[2,1,1,2],fallen:1,decay:1.1,seed:15}
];
const yards=[[479,388,565,444],[278,340,367,427],[431,281,536,383],[645,355,744,434]];
PLACES.zales={
 id:'zales',name:'Брошенная деревня',mapAt:[99,1050],mapAnchor:[500,450],
 size:[1000,880],margin:[240,220],base:'forest',spawn:{x:499,y:467,heading:270},
 trail:{side:['street','north','south']},
 ground:[
  {id:'meadow',mat:'glade',ellipse:[504,450,409,322],rough:.13},
  {id:'square',mat:'trodden',ellipse:[504,429,60,30],rough:.21},
  {id:'street',mat:'road',w:11,line:[[-20,408],[204,473],[317,466],[417,472],[499,467],[610,462],[751,486],[895,527],[1010,616]]},
  {id:'north',mat:'path',w:9,line:[[610,462],[583,405],[581,288],[474,181],[352,100],[304,-20]]},
  {id:'south',mat:'path',w:9,line:[[610,462],[622,508],[612,597],[674,711],[672,891]]},
  {id:'orchard',mat:'path',w:7,line:[[317,466],[380,506],[362,593],[454,604],[550,610],[612,597]]},
  {id:'yard',mat:'path',w:6,line:[[499,467],[463,438],[490,393],[484,376]]}
 ],
 objects:[...cottages,...orchards,...palings,
  {id:'sweep',p:'sweepWell',x:506,y:419},
  {id:'logs',p:'logpile',x:265,y:384,seed:67},
  {id:'east-stump',t:'stump',x:751,y:431,seed:73},
  {id:'old-road',p:'signpost2',left:'ЗАЛЕСЬЕ',right:'ХОЛМ',x:802,y:470},
  {id:'birch',t:'birch',x:439,y:356,seed:714},
  {id:'birch2',t:'birch',x:747,y:376,seed:721},
  {id:'deadwood',t:'bare',x:308,y:534,seed:782},
  {id:'old-aspen',t:'aspen',x:221,y:383,seed:129}],
 scatter:[{id:'weeds',in:'meadow',avoid:yards,n:730,seed:457,clear:5,kinds:[['grass',8],['fern',2],['lowshrub',2],['branch',1],['mush',1]]},
  {id:'thicket',in:'meadow',avoid:yards,n:108,seed:160,clear:16,kinds:[['rosehip',1],['barebush',2],['bush',2]]}],
 forest:{clearing:'meadow',cell:22,zone:.003,reach:2400,stands:[
  {id:'birches',share:.7,bt:'birch',keep:.56,size:1.1,kinds:[['birch',6],['aspen',3],['decid',2]],underKeep:.5,under:[['fern',3],['grass',3]]},
  {id:'spruces',share:.3,keep:.5,kinds:[['spruce',6],['birch',2]],underKeep:.4,under:[['grass',3],['mush',1]]}
 ]},
 npcs:[],poi:[
  {id:'well',name:'Залесье',hint:'За старой изгородью сохранился яблоневый сад. Въезд слева от колодца.',x:503,y:428,r:86},
  {id:'fruit',name:'Старый сад',hint:'Тропинка между яблонями возвращается на деревенскую улицу.',x:484,y:597,r:97}],
 exits:[{id:'east',road:'street',to:'Дубовый холм',x:1000,y:611,km:2.2},{id:'north',road:'north',to:'Кордон лесника',x:310,y:0,km:4.2},
 {id:'south',road:'south',to:'Метеостанция',x:672,y:880,km:3}]
};
