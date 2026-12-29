function muteFieldMaster(){
 const gain=SND.master.gain;
 gain.setTargetAtTime(0,SND.ctx.currentTime,.1);
 gain._last=0;
}

// A disused east-west strip. Slab seams wander, paint chips off and
// grass replaces concrete along broken edges.
const airX=5300; // 10 world units per metre, east of the station.
function runwayPixel(worldX,y,c){
 const x=worldX-airX;
 const lead=Math.min(x-412,794-x);
 const edge=Math.max(Math.min(y-1020,1160-y,x-368,2072-x),Math.min(lead,y-722,1130-y));
 const worn=vn(x*.053,y*.052,991),chip=h2(x,y,38);
 const shoulder=16*worn+chip*5;
 if(edge<shoulder){
  // Let the dirt roads run right up to the irregular edges of the slabs.
  const X=worldX+OX,Y=y+OY;
  for(const l of layersNear(X,Y)){
   if((l.mat==='road'||l.mat==='path')&&layerD(l,X,Y)<0)
    return cmix(G.road[chip>.5?2:3],c,.32*edge/shoulder);
  }
  return gladeColor(X,Y);
 }
 const warp=vn(x*.16,y*.17,113)*2.5;
 const fault=vn(x*.024,y*.042,881)+.067*warp;
 const crack=Math.abs(fault-.58)<.021&&worn>.54;
 const join=crack||(x+warp)%46<1.6||(y+warp)%34<1.5;
 if(join)return worn>.54?[102,98,53]:[74,66,54];
 const a=Math.min(x-368,2072-x),b=Math.abs(y-1090);
 let paint=(a>35&&a<97&&b<52&&b%14<7)||(a>206&&a%88<46&&b<2.5)||Math.abs(b-56)<1.6;
 // Threshold numbers, read in the direction of approach.
 if(a>125&&a<165&&b<27){
  const u=Math.floor((a-125)/8),v=Math.floor(((x<1220?y-1090:1090-y)+27)/7);
  const numerals=x<1220?['111','101','101','101','111','000','111','101','111','001','111']:['111','001','111','100','111','000','111','001','010','010','010'];
  paint=numerals[4-u+(v>3?6:0)]?.[v%4]==='1';
 }
 // One continuous paved apron, with a quarter-turn onto the centreline.
 if(y<1020||lead>0&&y<1050)paint=false;
 const guide=y<=1010?Math.abs(x-550):Math.abs(Math.hypot(x-630,y-1010)-80);
 if(x<=630&&guide<1.6&&chip>.19)return [194,145,64];
 if(y<1020&&y>760&&(Math.abs(lead-25)<1.5||Math.abs(y-828)<1.5&&Math.abs(x-550)<52))
  paint=chip>.24;
 const tone=cmul(c,.7+.16*worn+.09*chip);
 return paint&&chip>worn*.48?cmix(tone,[217,202,158],.85-worn*.35):tone;
}
function fieldLookUp(x,y,h){
 const frame=smst(clamp(1-Math.hypot((x-1300)/570,(y-880)/320),0,1));
 const apron=smst(clamp(1-Math.hypot((x-airX-640)/570,(y-930)/320),0,1));
 return Math.max(Math.min(h*.264,95)*frame,Math.min(h*.24,86)*apron);
}
const wxStops=[
 ['Метеоплощадка',1280,882],['Служебный корпус',1040,868],['Ангар № 2',airX+550,814],
 ['Ветроуказатель',airX+1440,972],['Полоса 09',airX+584,1090],['Полоса 27',airX+1848,1090],
 ['Сенокос',airX+1700,638],['Южное поле',airX+1180,1370],
 ['Ан-2',airX+700,992],['Машина смены',937,864],['Просека',3460,960]
];
const wxYard=[1293,727,1343,761],wxMastBase=[1317,747];
PLACES.yuzhny=(()=>{
 const objects=[],ground=[],power={spans:[],drops:[],exits:[]};
 const put=(p,x,y,extra={})=>{
  const id=p+'-'+objects.length;
  objects.push({id,p,x,y,seed:objects.length*53+471,...extra});
  return id;
 };
 const path=(id,w,line,mat='path')=>ground.push({id,line,w,mat,fixed:true});
 const tree=(x,y,t,sz)=>objects.push({id:'tree-'+objects.length,x,y,t,sz,seed:objects.length*31+52});
 const glade=(id,x,y,w,h)=>ground.push({id,mat:'glade',ellipse:[x,y,w,h],rough:.08});
 glade('station',1150,770,653,485);
 glade('ride',3400,955,447,242);
 glade('meadow',airX+1220,915,1100,738);

 path('north',12,[[900,-20],[918,177],[826,365],[870,541],[862,697],[879,810],[891,858]],'road');
 path('service',12,[[891,858],[937,864],[1070,868],[1280,882],[1500,885],[1650,848]],'road');
 path('parking',8,[[937,864],[956,841]],'gravel');
 path('front-door',6,[[1070,868],[1103,851],[1103,841]]);
 path('instruments',5,[[1280,882],[1277,843],[1280,823],[1295,798],[1299,780],[1317,757]]);
 path('utility',5,[[897,858],[902,737],[957,691],[994,691]]);
 ground.push({id:'parking-bay',mat:'gravel',rect:[911,790,996,843]},
  {id:'transformer-pad',mat:'gravel',rect:[947,642,1011,682]},
  {id:'yard',mat:'gravel',rect:wxYard});
 const office=put('wxOffice',1070,811);
 put('van',952,822);put('wxKit',926,837);
 put('wxBarograph',...wxMastBase);
 // Grass against the chain link. Keep a ragged mown strip to the shelter.
 const yardRng=mulberry(6233);
 for(let i=0;i<148;i++){
  const x=1180+Math.floor(yardRng()*288),y=653+Math.floor(yardRng()*184);
  if((y>719&&Math.abs(x-1317)<32)||(y>760&&Math.abs(x-1281-(832-y)*.34)<16))continue;
  const border=x<1202||x>1442||y<673||y>818;
  const t=border&&i%7===0?'rosehip':i%6===0?'lowshrub':i%9===1?'fern':'grass';
  objects.push({id:'verge-'+i,t,x,y,seed:658+i,sz:border?1:.8});
 }
 put('wxBox',1444,735);
 put('wxGateLight',1253,841,{dir:-1});put('wxGateLight',1307,841,{dir:1});
 for(const [x,y,len,axis] of [[1174,645,300,'x'],[1174,847,202,'y'],[1474,847,202,'y'],[1174,847,83,'x'],[1303,847,171,'x']])
  put('wxFence',x,y,{len,axis});
 put('signpost2',851,826,{left:'ЗАЛЕСЬЕ',right:'АНГАР'});
 put('signpost2',1539,848,{left:'ПОСТ',right:'ВПП'});
 for(const [x,y] of [[748,741],[762,707],[1140,607],[1525,732],[1568,702],[1665,755],[743,415],[810,484],
  [1290,421],[1370,392],[681,899],[700,925],[1071,1085],[1098,1108],[1420,1091],[1558,1015]])
  tree(x,y,x%3?'birch':'aspen',.91+x%7*.05);

 // A continuous service road and a feeder along the north shoulder.
 const road=[[1650,848],[1870,823],[2110,847],[2330,922],[2550,985],[2780,996],[3010,969],
  [3240,941],[3460,960],[3690,1008],[3890,1017],[4130,947],[4350,875],[4580,850],
  [4810,853],[5050,884],[5280,913],[airX+180,907],[airX+370,867],[airX+550,867]];
 path('link',13,road,'road');
 put('signpost2',3440,920,{left:'ПОСТ',right:'АНГАР'});
 for(const [x,y] of [[3150,845],[3210,827],[3356,1035],[3422,1082],[3650,883],[3681,1120]])
  tree(x,y,x%3?'birch':'aspen',.93);
 put('bales',3515,1018,{n:3});put('haystack',3580,1051,{R:15,H:35});

 // Three-phase inlet, transformer, low-voltage drops and the lamp circuit.
 const hv=put('pole',752,564,{kind:'hv'}),ktp=put('ktp',977,669);
 const feed=put('pole',1148,666,{kind:'concrete',lamp:true});
 const nw=put('wxLamp',1189,672,{dir:1}),ne=put('wxLamp',1459,672,{dir:-1});

 power.exits.push({from:hv,dx:-610,dy:-302,line:'station-in'});
 power.spans.push([hv,ktp],[ktp+':out',feed],[feed,nw],[nw,ne]);
 power.drops.push([feed,office,62,-55]);
 let prev=ne;
 for(const [i,[x,y]] of road.slice(0,-1).entries()){
  // The last span crosses the west access lane to the hangar wall.
  const pole=put('pole',x===airX+370?x+36:x,y-61,{lamp:i===0||i===8||i>=16,dir:1,sign:i%4===0});
  power.spans.push([prev,pole]);prev=pole;
 }

 // The runway, apron and scenery use a common local coordinate frame.
 const at=(p,x,y,params)=>put(p,x+airX,y,params);
 const way=(id,w,line,mat)=>path(id,w,line.map(([x,y])=>[x+airX,y]),mat);
 way('west',9,[[370,867],[355,729],[470,573],[740,541],[980,616],[1130,822],[1192,879]],'road');
 way('east',10,[[1192,879],[1408,864],[1590,820],[1760,887],[1940,1017]],'road');
 way('mowers',8,[[740,541],[1088,576],[1363,515],[1558,557],[1700,638],[1840,728],[1760,887]]);
 way('perimeter',8,[[550,981],[403,975],[283,991],[282,1168],[451,1240],[848,1302],[1180,1370],[1470,1302],[1830,1331],[2096,1215],[2147,1050],[1940,1017]]);
 way('taxi',19,[[550,781],[550,1010],[556,1041],[574,1067],[600,1084],[630,1090]],'gravel');
 way('cross',9,[[1192,879],[1144,977],[1152,1176],[1180,1370]]);
 way('windsock',6,[[1408,864],[1440,972],[1535,1029]]);
 ground.push({id:'runway',mat:'gravel',rect:[airX+368,1020,airX+2072,1160]},
  {id:'hangar-pad',mat:'gravel',rect:[airX+412,722,airX+794,1020]});
 const hangar=at('wxHangar',550,754);
 power.drops.push([prev,hangar,-92,-43]);
 at('crates',451,785);at('barrels',665,776,{n:3});
 at('wxPlane',695,898+wxPlanePivot[1]);at('wxWing',774,1007);
 at('wxSock',1483,959);at('wxSock',360,930);
 at('signpost2',330,840,{left:'ПОСТ',right:'АНГАР'});
 at('signpost2',1630,858,{left:'АНГАР',right:'ПОЛЕ'});
 for(let x=416;x<2030;x+=140){
  if(x!==556&&x!==836&&x!==696&&x!==1536)at('wxLight',x,1011);
  if(x!==1116)at('wxLight',x,1169);
 }
 for(const [x,y] of [[1520,488],[1572,465],[1662,536],[1820,584],[1861,630],[1722,724],
  [949,1410],[1012,1468],[1247,1433],[1401,1399],[1560,1244],[792,1208],[738,1256]])
  at('haystack',x,y,{R:17,H:32+x%13});
 for(const [x,y] of [[1543,511],[1624,527],[1753,621],[1787,660],[963,1468],[1327,1420],[719,1207]])
  at('bales',x,y,{n:2+x%2});
 for(const [x,y] of [[780,663],[805,688],[942,750],[937,688],[1016,701],
  [1128,688],[1389,761],[1434,748],[1517,816],[1568,702],[1665,755],[743,415],[810,484],
  [1290,421],[1370,392],[464,1190],[415,1178],[1083,1255],[1058,1272],[1890,1220],[1915,1237]])
  tree(airX+x,y,x%3?'birch':'aspen',.91+x%7*.05);
 const avoid=[[airX+360,1003,airX+2080,1177],[airX+389,610,airX+862,1020],
  [906,608,1498,866],[airX+1432,919,airX+1521,990]];
 for(const o of objects)if(o.p==='haystack'||o.p==='bales')avoid.push([o.x-22,o.y-23,o.x+29,o.y+21]);
 const scatter=[];
 for(const [area,n,seed] of [['station',1300,44],['ride',480,187],['meadow',3450,447]]){
  scatter.push({id:area+'-field',in:area,avoid,n,seed,clear:4,kinds:[['grass',11],['lowshrub',2],['fern',1],['mush',1]]},
   {id:area+'-briar',in:area,avoid,n:Math.round(n/11),seed:seed+79,clear:13,kinds:[['rosehip',1],['bush',2],['barebush',1]]});
 }
 return {id:'yuzhny',name:'Метеостанция «Южный»',mapAt:[281,1521],mapAnchor:[1280,882],
  size:[airX+2440,1830],margin:[240,220],base:'forest',spawn:{x:1280,y:882,heading:90},
  trail:{side:['north']},objects,ground,power,scatter,
  forest:{clearing:'meadow',cell:22,zone:.003,reach:2400,stands:[
   {id:'birches',share:.75,bt:'birch',keep:.52,size:1.04,kinds:[['birch',7],['aspen',3],['decid',2]],underKeep:.5,under:[['fern',3],['grass',3]]},
   {id:'pine',share:.25,keep:.48,kinds:[['spruce',6],['birch',2]],underKeep:.4,under:[['grass',3],['mush',1]]}
  ]},
  npcs:[],poi:[{id:'pressure',x:1317,y:758,r:45,name:'Барограф М-22А',hint:'За стеклом перо выводит на свежей ленте кривую давления.'},...wxStops.map(([name,x,y],i)=>({id:'field-'+i,x,y,name,r:i<2?83:117,hint:[
   'От калитки тропа ведёт к старому барографу.',
   'Под антенной — аппаратная и пост наблюдателей. До Залесья три километра на север.',
   'За тяжёлыми створками пахнет маслом. Жёлтая линия выводит прямо на полосу.',
   'Ветер расправляет полосатый рукав. За ним начинается старая полоса.',
   'Между бетонными плитами пробилась трава. На востоке ещё видна осевая линия.',
   'В конце полосы остались синие огоньки. Дальше только лес.',
   'Сено сложили в стога. Ветер гонит по полю сухие листья.',
   'Тропа огибает лётное поле и возвращается к ангару.',
   'У старого Ан-2 оторвало правую консоль верхнего крыла. На обшивке ещё видны полосы.',
   'УАЗ привёз смену наблюдателей. У задней двери ждут разгрузки штатив и кофры.',
   'В просеке видны опоры линии. На западе метеостанция, на востоке аэродром.'
  ][i]}))],exits:[{id:'north',road:'north',to:'Залесье',x:900,y:0,km:3}]};
})();
