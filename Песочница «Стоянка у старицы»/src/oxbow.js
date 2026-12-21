// Old channel. Sample overlapping sections once, then use the same signed
// distance for shallow water, ripples, collision, reeds and the survey.
const bendBox=[320,130,1780,1150];
const bendDistance=(()=>{
 const [x0,y0,x1,y1]=bendBox,cols=(x1-x0)/2+1,rows=(y1-y0)/2+1;
 const field=new Float32Array(cols*rows).fill(96);
 for(let i=0;i<=240;i++){
  const a=-1.01+5.06*i/240;
  const x=1050+530*Math.cos(a)+14*Math.sin(5*a);
  const y=590+371*Math.sin(a)-12*Math.sin(4*a);
  const r=(71+12*Math.sin(a*3+1)+7*Math.cos(a*7))*(.62+.38*Math.min(1,i/34,(240-i)/33));
  const pad=r+34;
  for(let v=Math.ceil((y-y0-pad)/2);v<=(y-y0+pad)/2;v++){
   const dy=y0+2*v-y;
   for(let u=Math.ceil((x-x0-pad)/2);u<=(x-x0+pad)/2;u++){
    const dx=x0+2*u-x,k=v*cols+u;
    field[k]=Math.min(field[k],Math.sqrt(dx*dx+dy*dy)-r);
   }
  }
 }
 for(let v=0;v<rows;v++)for(let u=0;u<cols;u++){
  const k=v*cols+u;
  if(Math.abs(field[k])<32)field[k]+=(vn(u*.055,v*.055,91)-.5)*13+(vn(u*.29,v*.29,41)-.5)*4;
 }
 return (x,y)=>{
  if(x<=x0||y<=y0||x>=x1||y>=y1)return 96;
  const u=(x-x0)/2,v=(y-y0)/2,k=(v|0)*cols+(u|0),a=u%1,b=v%1;
  return (field[k]*(1-a)+field[k+1]*a)*(1-b)+(field[k+cols]*(1-a)+field[k+cols+1]*a)*b;
 };
})();
function oxbowColor(x,y,d){
 const weed=vn(x*.073,y*.105,756),fleck=h2(x,y,44);
 if(d>-2)return GW.mud[quant(weed,x,y,3)];
 if(d>-14&&weed+fleck*.2>.66-d*.014)return GW.duck[quant(fleck,x,y,3)];
 const depth=clamp(-d/56,0,1);
 const light=vn(x*.021,y*.095,451)*.55+vn(x*.07,y*.38,321)*.45;
 const c=cmix([84,115,98],[41,76,88],depth);
 return cmul(c,.81+.32*light+.07*fleck);
}
function campLook(x,y,h){
 const frame=(u,v)=>smst(clamp(1-Math.hypot((x-u)/325,(y-v)/220),0,1));
 return Math.min(h*.18,68)*Math.max(frame(1030,1187),frame(1280,1025)*.8,frame(1570,390)*.45);
}
let coveTimer=0;
function visitCove(dt,arriving=false){
 coveTimer=Math.max(0,coveTimer-dt);
 const x=OX+1490,y=OY+411;
 if(BTEST||coveTimer||DAY.h<6.5||DAY.h>19||WX.rain>.6||Math.hypot(x-R.x,y-R.y)>310)return;
 coveTimer=45;
 if(!bWater(x,y)||BIRDS.some(b=>b.K.feet==='water'&&!b.leave&&Math.hypot(x-b.x,y-b.y)<250))return;
 const visible=x>CAM.x-36&&x<CAM.x+W+36&&y>CAM.y-36&&y<CAM.y+H+36;
 bSpawnGroup('mallard',x,y,!arriving&&visible);
}
const pads=[],padSprites=new Map();
function lily(r,variant){
 const id=r*4+variant;
 if(padSprites.has(id))return padSprites.get(id);
 const cv=document.createElement('canvas');
 cv.width=cv.height=14;
 const g=cv.getContext('2d'),h=Math.round(.64*r);
 const col=['#7b8942','#647f4e','#999641','#586f43'][variant];
 for(let j=-h;j<=h;j++){
  const w=Math.round(r*Math.sqrt(1-(j/(h+.35))**2));
  g.fillStyle='#213f39';g.fillRect(7-w,8+j,2*w+1,1);
  g.fillStyle=j===-h?'#adb56c':col;g.fillRect(7-w,7+j,2*w+1,1);
  if(j===0)g.clearRect(7+(variant%2?0:-w),7,w+1,1);
 }
 padSprites.set(id,cv);
 return cv;
}
function drawPads(cx,cy){
 for(const [x,y,img,p] of pads){
  const u=OX+x,v=OY+y;
  if(u<cx-8||v<cy-8||u>cx+W+8||v>cy+H+8)continue;
  const a=u+Math.round(.7*Math.sin(t*.76+p)),b=v+Math.round(.55*Math.cos(t*.9+p));
  ctx.drawImage(img,a-7,b-7);
  if(p<.44){ctx.fillStyle='#ded6ad';ctx.fillRect(a-2,b-4,5,2);ctx.fillRect(a,b-5,1,3);ctx.fillStyle='#e2a53c';ctx.fillRect(a,b-3,1,1)}
 }
}
const oxStops=[
 ['У костра',1032,1186,'Над камнями висит котелок. Под лапником лежит свёрнутый спальник.'],
 ['Рыбацкие мостки',1280,1002,'Вода в старом русле почти неподвижна. Поплавок покачивается у камышей.'],
 ['Утиная заводь',1610,406,'Из укрытия на берегу удобно наблюдать за кряквами.'],
 ['Берёзовый мыс',1060,813,'Вода огибает мыс с трёх сторон. По ту сторону русла — стоянка.'],
 ['Кладка',526,580,'Среди тёмных досок видна светлая заплата. За мостом тропа расходится к мысу и грибной поляне.'],
 ['Грибная поляна',728,462,'На опушке под берёзами стоит плетёная корзина.'],
 ['Развилка',1035,176,'На северо-запад — к кордону лесника. На юге тропа уходит к Дубовому холму.'],
 ['Южная тропа',747,1310,'Впереди дорога на холм. За поворотом тропа ныряет в берёзовую рощу.']
];
PLACES.prioz=(()=>{
 const ground=[{id:'grove',mat:'glade',ellipse:[1050,730,846,626],rough:.13},
  {id:'strand',mat:'beach',rect:bendBox,oxbow:true,bank:10},
  {id:'oxbow',mat:'lake',pal:'bay',rect:bendBox,oxbow:true,bank:0}];
 const objects=[],rnd=mulberry(905);
 function put(p,x,y,opts={}){
  objects.push({id:p+'-'+objects.length,p,x,y,seed:objects.length*97+53,...opts});
 }
 function grow(t,x,y,sz=1){objects.push({id:t+'-'+objects.length,t,x,y,sz,seed:(rnd()*1e8)|0})}
 function path(id,w,line){ground.push({id,mat:'path',line,w,fixed:true})}
 path('west',11,[[1032,1186],[849,1160],[699,1082],[492,960],[359,796],[336,663],[397,580],[419,408],[539,258],[737,160],[885,132],[1035,176]]);
 path('east',10,[[1035,176],[1250,136],[1435,185],[1620,282],[1745,471],[1775,724],[1686,907],[1470,1078],[1280,1129],[1144,1192],[1032,1186]]);
 path('south',10,[[849,1160],[778,1227],[747,1310],[794,1460],[772,1610]]);
 path('north',10,[[1035,176],[967,108],[797,-28]]);
 path('neck',8,[[1035,176],[1002,285],[1071,454],[1012,616],[1054,762],[1060,813]]);
 path('grove-way',8,[[397,580],[643,580],[820,641],[1012,616]]);
 path('basket',5,[[643,580],[670,519],[728,462],[894,383],[1002,285]]);
 path('blind',6,[[1620,282],[1644,354],[1610,406],[1680,438],[1745,471]]);
 path('landing',8,[[1280,1129],[1280,1032],[1280,956]]);
 path('camp',6,[[1032,1186],[984,1152],[972,1119]]);
 path('shore',5,[[1144,1192],[1154,1092],[1196,1044],[1280,1032]]);
 ground.push({id:'hearth',mat:'trodden',ellipse:[1027,1118,126,60],rough:.26},
  {id:'crossing',mat:'bridge',line:[[406,580],[637,580]],w:21,bridge:{ux:1,uy:0},planks:true,worn:true,fresh:[68,84]},
  {id:'pier',mat:'bridge',line:[[1280,909],[1280,1038]],w:15,bridge:{ux:0,uy:1},planks:true,worn:true,fresh:[56,68]});
 put('oxShelter',958,1099);
 put('logpile',868,1087);put('oxChop',875,1118);
 put('fire',1043,1124,{kind:'tripod'});
 put('oxSeat',1067,1085,{len:52});put('oxSeat',1067,1150,{len:47});
 put('oxSeat',1009,1133,{len:38,across:false});
 put('oxPack',1112,1127);put('lantern',1101,1095,{h:21});
 put('oxDry',1193,1088);
 put('signpost2',814,1151,{left:'МОСТ',right:'ПРИВАЛ'});
 put('oxRail',412,560,{len:217});put('oxRail',412,600,{len:217});
 put('oxPost',1267,913);put('oxPost',1293,913);
 put('oxPost',1267,977,{mooring:true});put('oxPost',1293,977);
 put('oxRod',1291,945);put('boat',1234,974,{L:54,water:true,col:[62,116,112]});
 put('coil',1269,960);put('oxCreel',1318,1032);
 put('oxBlind',1566,351);
 put('oxPack',1607,374);put('oxSeat',1566,378,{len:32});
 put('oxHammock',1128,804);put('oxCreel',1169,824);
 put('oxBasket',748,432);put('oxSeat',700,422,{len:44});
 put('signpost2',1078,146,{left:'КОРДОН',right:'МЫС'});
 put('oxMarker',780,1322);put('oxMarker',616,550);
 // Clumps follow the actual mud line. Reserve a gap at the landings.
 const spans=ground.filter(l=>l.line);
 function clear(x,y,pad){return spans.every(l=>segD(l.line,x,y)>l.w+pad)}
 const blockedView=(x,y)=>objects.some(o=>o.p&&Math.abs(o.x-x)<(o.p==='oxShelter'?85:31)&&y>o.y-32&&y<o.y+92);
 for(let i=0;i<5900;i++){
  const x=Math.round(380+1340*rnd()),y=Math.round(172+937*rnd()),d=bendDistance(x,y);
  if(!clear(x,y,9)||Math.hypot(x-1234,y-974)<41)continue;
  if(d>=-8&&d<6&&rnd()<.7){
   const n=1+Math.floor(rnd()*4);
   for(let j=0;j<n;j++)grow('reed',x+j*4,y+Math.round(rnd()*7-3),.66+rnd()*.59);
  }
  if(d<-15&&d>-37&&rnd()<.31){
   for(let j=0;j<7;j++){
    const u=x+Math.round(rnd()*36-18),v=y+Math.round(rnd()*20-10);
    if(bendDistance(u,v)<-7&&clear(u,v,8)){
     const r=2+(rnd()*4|0),p=rnd()*TAU;
     if(j<4)pads.push([u,v,lily(r,Math.floor(p*.63)),p]);
    }
   }
  }
 }
 const avoid=[[840,1030,1180,1207],[1185,918,1361,1062],[1432,312,1597,476],[990,718,1210,881],[650,380,786,491],[393,528,664,642]];
 for(const [x,y] of [[814,1045],[835,1072],[890,1042],[1212,1138],[1355,1036],[1416,1068],[996,833],[971,814],[1245,690],[1264,736],[1380,243],[1506,276],[655,441],[788,463],[631,627],[393,543],[358,538],[1069,1291],[1239,1233]]){
  if(clear(x,y,9)&&bendDistance(x,y)>12)grow('birch',x,y,1+rnd()*.32);
 }
 for(let i=0;i<490;i++){
  const x=289+rnd()*1510,y=183+rnd()*1115;
  if(Math.hypot((x-1050)/806,(y-730)/573)>1||bendDistance(x,y)<16||!clear(x,y,21)||blockedView(x,y))continue;
  if(avoid.some(([a,b,c,d])=>x>a&&x<c&&y>b&&y<d))continue;
  if(objects.some(o=>o.t&&o.t!=='reed'&&Math.hypot(x-o.x,y-o.y)<30))continue;
  grow(rnd()<.82?'birch':rnd()>.5?'aspen':'rowan',x,y,.78+rnd()*.52);
 }
 return {id:'prioz',name:'Стоянка у старицы',mapAt:[390,792],mapAnchor:[1032,1186],
  size:[2100,1580],margin:[240,220],base:'forest',spawn:{x:1032,y:1186,heading:90},
  trail:{side:['north','south']},objects,ground,power:{spans:[]},
  scatter:[{id:'meadow',in:'grove',avoid,n:2550,seed:183,clear:5,kinds:[['grass',8],['fern',2],['mush',2],['lowshrub',2]]},
   {id:'scrub',in:'grove',avoid,n:243,seed:576,clear:12,kinds:[['rosehip',1],['bush',3],['barebush',1]]}],
  forest:{clearing:'grove',cell:22,zone:.003,reach:2400,stands:[
   {id:'birch',share:.78,bt:'birch',keep:.55,size:1.04,kinds:[['birch',8],['aspen',2],['rowan',1]],underKeep:.53,under:[['fern',3],['grass',3],['mush',1]]},
   {id:'bor',share:.22,keep:.52,kinds:[['spruce',4],['birch',4],['pine',2]],underKeep:.38,under:[['fern',2],['grass',2]]}
  ]},npcs:[],poi:oxStops.map(([name,x,y,hint],i)=>({id:'ox-'+i,x,y,name,hint,r:86})),
  exits:[{id:'north',road:'north',to:'Кордон лесника',x:797,y:0,km:3.929},
   {id:'south',road:'south',to:'Дубовый холм',x:772,y:1580,km:3.904}]};
})();
