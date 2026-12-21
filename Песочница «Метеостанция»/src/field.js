function muteFieldMaster(){
 const gain=SND.master.gain;
 gain.setTargetAtTime(0,SND.ctx.currentTime,.1);
 gain._last=0;
}

// A disused east-west strip. Slab seams wander, paint chips off and
// grass replaces concrete along broken edges.
function runwayPixel(x,y,c){
 const edge=Math.min(y-1020,1160-y,x-368,2072-x);
 const worn=vn(x*.053,y*.052,991),chip=h2(x,y,38);
 const shoulder=16*worn+chip*5;
 if(edge<shoulder)return gladeColor(x+OX,y+OY);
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
 const tone=cmul(c,.7+.16*worn+.09*chip);
 return paint&&chip>worn*.48?cmix(tone,[217,202,158],.85-worn*.35):tone;
}
function fieldLookUp(x,y,h){
 const frame=smst(clamp(1-Math.hypot((x-1190)/380,(y-880)/230),0,1));
 return Math.min(h*.18,63)*frame;
}
const wxStops=[
 ['Метеоплощадка',1192,879],['Дом дежурного',1070,864],['Ангар № 2',632,872],
 ['Ветроуказатель',1440,972],['Полоса 09',584,1090],['Полоса 27',1848,1090],
 ['Сенокос',1700,638],['Южное поле',1180,1370]
];
PLACES.yuzhny=(()=>{
 const objects=[],ground=[{id:'meadow',mat:'glade',ellipse:[1220,915,1100,738],rough:.08}];
 const put=(p,x,y,extra={})=>objects.push({id:p+'-'+objects.length,p,x,y,seed:objects.length*53+471,...extra});
 const path=(id,w,line,mat='path')=>ground.push({id,line,w,mat,fixed:true});
 const tree=(x,y,t,sz)=>objects.push({id:'tree-'+objects.length,x,y,t,sz,seed:objects.length*31+52});
 path('north',12,[[900,-20],[918,177],[826,365],[870,541],[830,708],[887,858]],'road');
 path('service',11,[[465,948],[567,887],[713,883],[887,858],[1070,864],[1192,879],[1408,864],[1590,820],[1760,887],[1940,1017]],'road');
 path('mowers',8,[[870,541],[1088,576],[1363,515],[1558,557],[1700,638],[1840,728],[1760,887]]);
 path('perimeter',8,[[465,948],[283,991],[282,1168],[451,1240],[848,1302],[1180,1370],[1470,1302],[1830,1331],[2096,1215],[2147,1050],[1940,1017]]);
 path('taxi',19,[[632,842],[632,935],[790,1034]],'gravel');
 path('cross',9,[[1192,879],[1144,977],[1152,1176],[1180,1370]]);
 path('windsock',6,[[1408,864],[1440,972],[1535,1029]]);
 path('front-door',6,[[1070,864],[1103,851],[1103,841]]);
 path('instruments',5,[[1192,879],[1238,843],[1238,777],[1270,777]]);
 ground.push({id:'runway',mat:'gravel',rect:[368,1020,2072,1160]},
  {id:'hangar-pad',mat:'gravel',rect:[539,776,726,858]},
  {id:'garden',mat:'bed',rect:[955,738,992,784]});
 put('wxOffice',1070,811);put('bench',1028,829);
 put('woodshed',960,817);put('barrels',993,836,{n:2});
 put('wxHangar',632,806);put('crates',562,843);put('barrels',698,834,{n:3});
 put('cart',749,810);put('logpile',985,695);
 put('wxMast',1297,790);put('wxScreen',1195,803,{large:true});
 put('wxScreen',1205,749);put('wxGauge',1266,813);
 put('wxSock',1483,959);put('wxSock',448,984);
 for(const [x,y,len,axis] of [[1160,709,185,'x'],[1160,847,138,'y'],[1345,847,138,'y'],[1160,847,60,'x'],[1256,847,89,'x']])
  put('fence',x,y,{len,axis});
 put('signpost2',895,828,{left:'АНГАР',right:'ЮЖНЫЙ'});
 put('signpost2',1630,858,{left:'ПОСТ',right:'ПОЛЕ'});
 for(let x=416;x<2030;x+=140){
  if(x!==696&&x!==1536)put('wxLight',x,1011);
  if(x!==1116)put('wxLight',x,1169);
 }
 for(const [x,y] of [[1520,488],[1572,465],[1662,536],[1820,584],[1861,630],[1722,724],
  [949,1410],[1012,1468],[1247,1433],[1401,1399],[1560,1244],[792,1208],[738,1256]]){
  put('haystack',x,y,{R:17,H:32+x%13});
 }
 for(const [x,y] of [[1543,511],[1624,527],[1753,621],[1787,660],[963,1468],[1327,1420],[719,1207]])
  put('bales',x,y,{n:2+x%2});
 for(const [x,y] of [[527,810],[511,786],[758,718],[780,741],[920,769],[937,688],[1016,701],
  [1128,688],[1389,761],[1434,748],[1517,816],[1568,702],[1665,755],[743,415],[810,484],
  [1290,421],[1370,392],[464,1190],[415,1178],[1083,1255],[1058,1272],[1890,1220],[1915,1237]])
  tree(x,y,x%3?'birch':'aspen',.91+x%7*.05);
 const avoid=[[360,1003,2080,1177],[505,686,775,858],[906,620,1395,865],[1432,919,1521,990]];
 for(const o of objects)if(o.p==='haystack'||o.p==='bales')avoid.push([o.x-22,o.y-23,o.x+29,o.y+21]);
 return {id:'yuzhny',name:'Метеостанция «Южный»',mapAt:[281,1521],mapAnchor:[1192,879],
  size:[2440,1830],margin:[240,220],base:'forest',spawn:{x:1192,y:879,heading:90},
  trail:{side:['north']},objects,ground,power:{spans:[]},
  scatter:[{id:'field',in:'meadow',avoid,n:3450,seed:447,clear:4,kinds:[['grass',11],['lowshrub',2],['fern',1],['mush',1]]},
   {id:'briar',in:'meadow',avoid,n:306,seed:79,clear:13,kinds:[['rosehip',1],['bush',2],['barebush',1]]}],
  forest:{clearing:'meadow',cell:22,zone:.003,reach:2400,stands:[
   {id:'birches',share:.75,bt:'birch',keep:.52,size:1.04,kinds:[['birch',7],['aspen',3],['decid',2]],underKeep:.5,under:[['fern',3],['grass',3]]},
   {id:'pine',share:.25,keep:.48,kinds:[['spruce',6],['birch',2]],underKeep:.4,under:[['grass',3],['mush',1]]}
  ]},
  npcs:[],poi:wxStops.map(([name,x,y],i)=>({id:'field-'+i,x,y,name,r:i<2?83:117,hint:[
   'Сквозь жалюзи белых будок свободно проходит воздух. На мачте крутятся чашки анемометра.',
   'Из трубы тянется дым. До Залесья три километра на север.',
   'За тяжёлыми створками пахнет маслом. В траву уходит рулёжная дорожка.',
   'Ветер расправляет полосатый рукав. За ним начинается старая полоса.',
   'Между бетонными плитами пробилась трава. На востоке ещё видна осевая линия.',
   'В конце полосы остались синие огоньки. Дальше только лес.',
   'Сено сложили в стога. Ветер гонит по полю сухие листья.',
   'Тропа огибает лётное поле и возвращается к ангару.'
  ][i]})),exits:[{id:'north',road:'north',to:'Залесье',x:900,y:0,km:3}]};
})();
