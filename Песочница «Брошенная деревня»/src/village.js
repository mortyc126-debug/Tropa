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
  zAbandon(m,'well');return m;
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
const palings=[[222,434,85],[358,434,59],[442,393,30],[516,391,37],[638,442,32],[698,452,85],
 [290,510,55],[400,510,49],[503,507,64],[672,512,97],[406,675,81],[530,676,78]]
 .map(([x,y,len],i)=>({id:'pales-'+i,p:'wattle',x,y,len,seed:713+i}));
const cottages=[
 {id:'west-ruin',p:'house',x:322,y:394,w:74,d:49,h:26,wall:'log',col:[114,85,58],trim:[168,151,108],
  roof:'shingle',roofCol:[96,81,62],collapse:[-10,32],chimX:21,door:14,wins:[-23,-4],shut:[76,103,91],
  shutBad:[1,2,0,1],fallen:-1,decay:1,seed:69},
 {id:'blue-house',p:'house',x:484,y:348,w:84,d:56,h:32,form:'carved',wall:'board',col:[83,111,113],trim:[195,178,135],
  roof:'tin',roofCol:[119,65,41],chimX:-26,door:0,wins:[-26,26],shut:[57,89,82],shutBad:[1,0,0,0],
  deco:['barrel'],decay:.84,seed:118},
 {id:'east-ruin',p:'house',x:698,y:409,w:86,d:43,h:25,wall:'log',col:[98,77,60],trim:[123,107,79],
  roof:'shingle',roofCol:[91,78,56],collapse:[11,44],chim:'none',porch:false,door:-22,wins:[0,24],
  shut:[100,56,40],shutBad:[2,1,1,2],fallen:1,decay:1.1,seed:15}
];

// Preserve the original western yards and the track through the orchard.
for(const o of [...orchards,...palings,...cottages]){o.x+=30;o.y+=445}
function zalesLookUp(x,y,h){
 const frame=(u,v)=>smst(clamp(1-Math.hypot((x-u)/280,(y-v)/165),0,1));
 return Math.min(h*.26,105)*frame(912,521)+Math.min(h*.16,61)*frame(1170,902);
}
const zStops=[
 ['Площадь',1170,912],['Храм',925,522],['У колодца',529,912],['Магазин',1742,922],
 ['Яблоневый сад',502,1052],['Берёзовая',1480,568],['Банный проезд',482,1229],
 ['Садовая',1410,1408],['Окраина',1935,1320],
 ['Детская площадка',1180,1072],['Остановка',1955,920],['Теплицы',1562,1203]
];
PLACES.zales=(()=>{
 const objects=[...cottages,...orchards,...palings],spans=[];
 const put=(p,x,y,extra={},id=p+'-'+objects.length)=>objects.push({id,p,x,y,seed:objects.length*97+21,...extra});
 const ground=[{id:'meadow',mat:'glade',ellipse:[1220,915,1088,784],rough:.07}];
 const ellipse=(id,mat,x,y,a,b)=>ground.push({id,mat,ellipse:[x,y,a,b],rough:.15});
 const lane=(id,w,line,mat='road',fixed=false)=>ground.push({id,w,line,mat,fixed});
 const path=(id,w,line)=>lane(id,w,line,'path',true);
 ellipse('square','gravel',1214,881,205,64);
 ellipse('porch','trodden',1740,878,94,50);
 ellipse('parish','trodden',898,514,109,48);
 ellipse('green','trodden',527,874,60,30);
 lane('street',15,[[-25,853],[234,918],[347,911],[447,917],[529,912],[640,907],[781,931],
  [915,920],[1050,908],[1170,912],[1360,915],[1510,919],[1742,922],[1900,911],[2140,937],[2450,1056]]);
 lane('north',10,[[1452,917],[1440,758],[1480,568],[1453,375],[1380,193],[1430,-20]]);
 lane('south',10,[[1452,917],[1484,1064],[1432,1190],[1410,1408],[1490,1587],[1472,1840]]);
 lane('birch',12,[[610,597],[740,553],[900,540],[1095,557],[1266,572],[1480,568],[1662,574],[1835,630],[1926,759],[1921,829],[1900,911]]);
 lane('church-road',10,[[915,920],[905,790],[934,683],[900,540]]);
 lane('well-road',8,[[640,907],[613,850],[611,733],[610,597]],'path');
 lane('garden',12,[[650,1350],[863,1374],[1090,1360],[1250,1385],[1410,1408],[1655,1400],[1814,1368],[1950,1290]]);
 lane('east',9,[[1900,911],[1886,1100],[1950,1290],[2104,1389]],'path');
 lane('mill-lane',9,[[640,907],[652,953],[642,1042],[710,1167],[650,1350],[579,1498]],'path');
 lane('grove',8,[[1050,908],[1074,1052],[1036,1200],[1090,1360]],'path');
 path('orchard',7,[[347,911],[410,951],[392,1038],[484,1049],[580,1055],[642,1042]]);
 path('yard',6,[[529,912],[493,883],[520,838],[514,821]]);
 path('chapel',6,[[900,540],[926,520],[927,472]]);
 path('church-door',5,[[860,543],[834,521],[830,463]]);
 path('store-door',9,[[1742,922],[1740,869]]);
 path('kiln',6,[[610,597],[507,651],[399,679],[312,730]]);
 path('back',6,[[1095,557],[1132,649],[1250,681],[1440,758]]);
 path('bath-way',7,[[650,1350],[532,1314],[477,1299],[482,1229],[467,1208]]);
 path('pond-way',6,[[1484,1064],[1599,1091],[1726,1072],[1886,1100]]);
 path('fields',6,[[1090,1360],[1114,1478],[1214,1550],[1367,1549],[1490,1587]]);
 path('corn',6,[[1510,919],[1557,798],[1665,748],[1812,725],[1926,759]]);
 path('play',5,[[1126,910],[1132,971],[1144,1027],[1180,1072],[1240,1081]]);
 ellipse('playground','trodden',1217,1035,69,32);
 put('zChurch',900,445,{},'church');
 put('zClub',1134,829,{},'club');
 put('zMemorial',1320,846,{},'memorial');
 put('zShop',1740,842,{},'shop');
 put('sweepWell',536,864,{},'sweep');
 put('logpile',289,829);put('woodshed',410,763);
 put('zNotice',1011,852);put('zNotice',1818,870);
 put('bench',1020,878);put('bench',1238,860);
 put('urn',1220,860);put('urn',1838,861);
 put('oldcar',966,882,{rods:false,color:[140,90,54]});
 put('cart',1602,858);put('crates',1664,844);put('barrels',1664,814,{n:2});
 put('oldcar',1852,800,{flip:true,rods:false,color:[86,112,103]});
 put('signpost2',1510,883,{left:'КЛУБ',right:'ХОЛМ'});
 put('signpost2',865,894,{left:'САД',right:'ЦЕНТР'});
 put('signpost2',1403,601,{left:'ХРАМ',right:'КОРДОН'});
 put('signpost2',1144,1323,{left:'БАНИ',right:'САДОВАЯ'});
 put('signpost2',2187,904,{left:'ЗАЛЕСЬЕ',right:'ХОЛМ'});
 // Fenced churchyard, avenues and the memorial garden.
 const fence=(x,y,len,axis='x',old=false)=>put(axis==='y'?'zHedge':old?'wattle':'fence',x,y,{len,axis});
 for(const [x,w] of [[748,60],[855,46],[950,98],[1272,97]])fence(x,x===1272?793:499,w);
 fence(748,499,117,'y');fence(1048,499,136,'y');
 for(const x of [910,944])put('bollard',x,501);
 for(const x of [1264,1377]){
  fence(x,846,53,'y');
  put('bench',x,877);
 }
 for(const x of [1290,1350])put('urn',x,872);
 // Residential lots. The path joins the actual porch, with a different
 // gate position and return fence for each plot.
 const homes=[
  ['mansard',1248,488,98,61,57,'merchant',-28,[-7,14,34],[84,115,124],[117,64,43],['bucket']],
  ['schoolmaster',1642,491,76,51,29,'radio',20,[-27,-5],[142,103,71],[81,87,82],['bench']],
  ['post',2060,846,102,64,31,'porch',27,[-27,-7,8],[124,127,99],[117,65,41],['barrel']],
  ['smoke',552,1265,57,43,24,'black',-14,[6],[96,76,61],[76,68,58],[]],
  ['lace',858,1284,79,63,29,'lace',0,[-26,26],[78,112,102],[101,73,55],['kennel']],
  ['gable',1220,1297,100,60,53,'tower',27,[-8,10],[131,82,60],[106,104,86],['bucket','logs']],
  ['lean',1588,1317,52,41,24,'lean',10,[-10],[97,85,69],[82,75,60],['barrel']],
  ['red',1788,1274,92,58,31,'sealed',27,[-30,-12,6],[129,80,54],[90,85,71],['logs']],
  ['farmer',839,1113,66,54,24,'farm',-19,[2,19],[121,109,77],[114,66,48],['bucket']]
 ];
 const roadY=[571,573,928,1314,1374,1380,1402,1373,1173];
 path('farm-road',7,[[710,1167],[839,1173],[961,1158],[1042,1167]]);
 homes.forEach(([id,x,y,w,d,h,form,door,wins,col,roofCol,deco],i)=>{
  const seed=158+i*39,log=[1,3,5,6,8].includes(i),broken=i===7;
  put('house',x,y,{w,d,h,form,door,wins,col,roofCol,deco,seed,wall:log?'log':'board',
   trim:i===4?[223,202,158]:i%2?[166,153,119]:[187,181,151],shut:i===2?null:i%2?[79,97,77]:[68,85,95],
   shutBad:[i%3,i===6?2:0,1,i%2,0,1],fallen:i===6?-1:0,decay:.64+(seed%7)*.07,
   roof:[3,4,6].includes(i)?'shingle':'tin',chim:i===3?'none':i%3?'pipe':'brick',chimX:door>0?-23:19,
   collapse:broken?[-21,34]:null,porch:i!==3&&i!==6,pw:i===4?8:9},id);
  const gate=x+door,east=x+(broken||form==='tower'?84:71),fy=i===3?y+26:y+35+(i%3)*3;
  objects[objects.length-1].gateY=fy;
  path('home-'+id,4.6,[[gate+3,roadY[i]],[gate,fy],[gate,y+23]]);
  fence(x-70,fy,gate-14-(x-70),'x',i%3!==1);
  fence(gate+14,fy,east-gate-14,'x',i%2===1);
  if(i!==3)fence(i%2?east:x-70,fy,70+i*5,'y');
 });
 // Back lanes, bathhouse yards and kitchen gardens.
 for(const [x,y,wide] of [[450,1187,true],[470,713,false],[1726,1027,true],[1323,1500,false]])put('zBath',x,y,{wide});
 for(const [x,y] of [[266,743],[1363,420],[964,1121],[1154,1458],[1649,1183],[1987,773]])put('zCellar',x,y);
 for(const [x,y] of [[493,588],[1141,407],[1741,450],[2071,715],[590,1176],[922,1187],[1310,1192],[1804,1135]])put('loo',x,y);
 for(const [x,y] of [[390,711],[1530,430],[764,1047],[940,1250],[1168,1205],[1519,1171],[1826,1190],[2011,744],[1216,1513]])put('zBeds',x,y);
 put('scarecrow',790,1059);put('scarecrow',1171,1216);
 put('henhouse',968,1196);put('henhouse',1702,1128);
 put('woodshed',1248,1185);put('woodshed',1739,1151);
 put('trough',878,1500);put('cart',946,1540);put('logpile',1805,1033);
 put('haystack',991,1467);put('haystack',834,1545,{H:22,R:12});
 put('barrels',511,1201,{n:2});put('crates',2155,824);put('trough',1383,1502);
 put('logpile',1389,1483);put('henhouse',1537,486);put('cart',1114,450);
 for(const [x,y,len] of [[416,620,60],[741,1001,90],[861,1011,59],[801,1494,49],[971,1501,85],[1176,1146,127],[1630,1117,42],[1766,973,84],[1510,392,78],[2010,715,29]])fence(x,y,len,'x',true);
 for(const [x,y,len] of [[370,765,42],[962,1510,78],[1025,1050,74],[1780,1049,58],[1419,1511,75],[1285,1228,64]])fence(x,y,len,'y');
 // Sagging overhead wires stop short of the square where a span has fallen.
 const line=[[251,886],[467,874],[691,877],[863,964],[1032,973],[1246,963],[1485,970],[1715,960],[1912,954],[2111,975]];
 line.forEach(([x,y],i)=>{
  put('pole',x,y,{lean:i%3===0?4:-2,dead:true,lamp:i%2===0,sign:i===6,nest:i===1,strut:i===9?1:0},'wire'+i);
  if(i&&i!==5&&i!==3)spans.push(['wire'+(i-1),'wire'+i]);
 });
 zDressVillage(objects,put,homes);
 let treeIndex=0;
 const tree=(x,y,t='birch',sz=1)=>objects.push({id:'tree-'+treeIndex,x,y,t,sz,seed:2815+treeIndex++*7});
 for(const [x,y] of [[786,461],[781,403],[1014,466],[1026,392],[770,331],[1015,302],[776,591],[830,611],[978,599],
  [1094,438],[1092,475],[1065,513],[1297,649],[1003,779],[1410,788],[1406,848],[1260,785],[1571,826],[1605,795],
  [1870,851],[1824,687],[1978,821],[450,813],[747,752],[279,772],[690,690],[683,666],[696,626],
  [988,1320],[1004,1288],[1514,1362],[1489,1254],[1480,1191],[1904,1375],[1086,1124],[750,1272]])tree(x,y);
 for(const [x,y] of [[378,976],[805,799],[1256,743],[869,752],[405,1264],[1001,1106],[1685,710],[1148,1067],[1160,1117],[1768,1485],[2150,878]])tree(x,y,'bare');
 const groves=[[350,646],[755,707],[988,665],[1333,644],[1572,684],[1731,649],[1188,1044],[1314,1090],[2055,1052],[1687,1492],[759,1456],[535,517],[1901,688],[2023,1240],[591,1513],[1080,356],[1522,325],[1888,558],[948,1607],[933,989]];
 const random=mulberry(799);
 for(const [cx,cy] of groves)for(let i=0;i<11;i++){
  const x=Math.round(cx+(random()-.5)*140),y=Math.round(cy+(random()-.5)*104);
  if(objects.some(o=>Math.abs(o.x-x)<(o.p?63:25)&&Math.abs(o.y-y)<(o.p?62:25)))continue;
  if(ground.some(L=>L.line&&lineDistance(L.line,x,y,false,false,null)<L.w+34))continue;
  tree(x,y,['birch','aspen','decid','spruce'][i%4],.85+random()*.35);
 }
 const yards=[[1536,1183,1600,1228],[1145,996,1285,1074],[1905,835,1980,895],[1362,566,1442,625],[838,854,897,904],[1463,857,1546,903],[1098,1290,1186,1339],[509,833,595,889],[998,726,1411,917],[755,214,1052,514],[1642,763,1830,889]];
 for(const o of objects){
  if(['woodshed','loo','henhouse','logpile','cart','haystack','crates','barrels','zPump'].includes(o.p))
   yards.push([o.x-24,o.y-31,o.x+33,o.y+10]);
  if(o.p==='house')yards.push([o.x-o.w/2-13,o.y-o.d-14,o.x+o.w/2+32,o.y+26]);
  if(o.relic&&['zGreenhouse','zStore','zCar'].includes(o.p))yards.push([o.x-39,o.y-43,o.x+49,o.y+15]);
  if(o.p==='zBath'||o.p==='zBeds'||o.p==='zCellar')yards.push([o.x-36,o.y-49,o.x+48,o.y+14]);
 }
 return {id:'zales',name:'Залесье',mapAt:[99,1050],mapAnchor:[1170,912],
  size:[2440,1830],margin:[240,220],base:'forest',spawn:{x:1170,y:912,heading:270},
  trail:{side:['street','north','south']},ground,objects,power:{spans},
  scatter:[{id:'weeds',in:'meadow',avoid:yards,n:3450,seed:457,clear:5,kinds:[['grass',8],['fern',2],['lowshrub',2],['branch',1],['mush',1]]},
   {id:'thicket',in:'meadow',avoid:yards,n:510,seed:160,clear:16,kinds:[['rosehip',1],['barebush',2],['bush',2]]}],
  forest:{clearing:'meadow',cell:22,zone:.003,reach:2400,stands:[
   {id:'birches',share:.7,bt:'birch',keep:.56,size:1.1,kinds:[['birch',6],['aspen',3],['decid',2]],underKeep:.5,under:[['fern',3],['grass',3]]},
   {id:'spruces',share:.3,keep:.5,kinds:[['spruce',6],['birch',2]],underKeep:.4,under:[['grass',3],['mush',1]]}
  ]},
  npcs:[],poi:[
   ['Остановка','На стене ещё можно разглядеть мозаику. Расписание давно выцвело.',1955,895,78],
   ['Детская площадка','Уцелело одно сиденье. Под горкой пробилась трава.',1211,1047,83],
   ['Теплицы','Вместо стекла кое-где остались только рамы.',1589,1163,79],
   ['Площадь','У клуба ещё висят афиши. До храма ведёт дорога слева от площади.',1150,891,129],
   ['Памятник','На потемневших плитах едва различимы фамилии.',1320,864,91],
   ['Храм','В пустой звоннице остался один колокол.',900,491,145],
   ['Сельмаг','За прилавком темно. У крыльца так и стоят два бидона.',1742,870,108],
   ['Старая улица','За изгородью напротив колодца сохранился яблоневый сад.',532,873,92],
   ['Старый сад','Между яблонями можно проехать к баням.',514,1045,103],
   ['Банный проезд','На двери ещё висит сухой веник.',461,1201,93],
   ['Садовая','Вдоль улицы за заборами тянутся огороды.',1220,1350,117],
   ['Берёзовая','Из-за крыш виднеется старая телевизионная антенна.',1573,548,102]
  ].map(([name,hint,x,y,r],i)=>({id:'poi-'+i,name,hint,x,y,r})),
  exits:[{id:'east',road:'street',to:'Дубовый холм',x:2440,y:1052,km:2.2},
   {id:'north',road:'north',to:'Кордон лесника',x:1425,y:0,km:4.2},{id:'south',road:'south',to:'Метеостанция',x:1472,y:1830,km:3}]
 };
})();

// Concrete tiles surviving under the gravel. The same noise damages the
// joints and the surface, leaving some rows nearly buried under grass.
function zSquare(c,x,y){
 const u=x-OX,v=y-OY,a=Math.floor(u/14),b=Math.floor(v/11);
 if(v>905||v<822||u<1035||u>1384)return c;
 const moss=vn(u*.047,v*.066,345),wear=h2(a,b,24),chip=h2(x,y,652);
 if(wear>.94||moss>.79)return c;
 const seam=(v%11===0||u%14===0);
 if(seam&&chip<.64)return moss>.52?[105,103,54]:cmul(c,.68);
 if(wear<.16&&Math.abs(u%14-v%11-Math.sin(v*1.4))<.8)return cmul(c,.62);
 const base=cmul([141,128,107],.85+wear*.15+chip*.09);
 return cmix(c,moss>.6?[117,113,75]:base,.65);
}
