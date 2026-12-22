const frStops=[
 ['Сторожка',1041,821,'Ельнино. У крыльца сохнут сапоги, над трубой вьётся дым.'],
 ['Колодец',826,797,'За колодцем тропа уходит на север, к кормушке и солонцу.'],
 ['Дровяной двор',616,779,'Под навесом сложены сухие дрова. На козлах осталось недопиленное бревно.'],
 ['Птичий двор',1306,787,'У плетня роются куры. Отсюда можно подняться к питомнику.'],
 ['Питомник',1420,455,'У каждой грядки своя бирка. В дальнем ряду уже подросли ёлочки.'],
 ['Солонец',826,328,'На пне оставлен кусок соли для лосей. Рядом под крышей лежит сено.'],
 ['Лесной пост',1570,946,'Просека открыта. На востоке дорога сворачивает к старице.'],
 ['Развилка',380,934,'Северная тропа идёт к Студёному ключу, южная — в Залесье.']
];
function rangerLook(x,y,h){
 const frame=(u,v)=>smst(clamp(1-Math.hypot((x-u)/310,(y-v)/235),0,1));
 return Math.min(h*.18,65)*Math.max(frame(1041,828),.74*frame(1420,455),.68*frame(1306,787),.58*frame(616,779));
}
PLACES.elnino=(()=>{
 const ground=[{id:'plot',mat:'glade',ellipse:[1010,741,810,603],rough:.07}];
 const objects=[],rnd=mulberry(3917);
 function put(p,x,y,options={}){
  objects.push({id:p+'-'+objects.length,p,x,y,seed:53+167*objects.length,...options});
 }
 function grow(t,x,y,sz){objects.push({id:t+'-'+objects.length,t,x,y,sz,seed:rnd()*1e8|0})}
 function path(id,w,line){ground.push({id,mat:'path',line,w,fixed:true})}
 function clearing(id,x,y,rx,ry){ground.push({id,mat:'trodden',ellipse:[x,y,rx,ry],rough:.24})}
 clearing('yard',1024,759,146,69);
 clearing('sawpit',618,728,102,90);
 clearing('coop',1304,718,96,60);
 clearing('nursery',1420,404,138,88);
 clearing('lick',827,279,72,48);
 clearing('post',1569,921,77,59);
 path('east',14,[[380,934],[544,898],[676,915],[856,885],[1041,902],[1171,896],[1305,914],[1443,956],[1570,946],[1767,1009],[1945,1160],[2120,1177]]);
 path('north',10,[[380,934],[328,726],[367,580],[354,442],[448,270],[441,146],[538,-22]]);
 path('south',10,[[380,934],[455,1059],[442,1198],[522,1352],[478,1463],[493,1604]]);
 path('gate',9,[[1041,902],[1041,821],[1049,794]]);
 path('yard-lane',8,[[676,915],[616,779],[737,781],[826,797],[935,792],[1049,794],[1154,785],[1306,787],[1305,914]]);
 path('nursery-lane',8,[[1306,787],[1418,760],[1471,694],[1470,568],[1420,455],[1420,345],[1360,254],[1144,228],[962,308],[826,328]]);
 path('round',7,[[826,328],[704,407],[562,432],[458,535],[367,580]]);
 path('well-lane',7,[[826,797],[750,710],[757,590],[820,504],[826,328]]);
 path('return',8,[[1570,946],[1621,824],[1554,747],[1471,694]]);
 path('spur',6,[[616,779],[592,716],[592,664],[474,594],[367,580]]);
 // The porch faces the opening in the split timber fence.
 put('frHouse',1020,746);
 put('frRails',862,823,{len:140});put('frRails',1080,823,{len:122});
 put('frRails',846,656,{len:116});put('frRails',1121,656,{len:88});
 put('frMail',1010,828);
 put('frKennel',904,734);
 put('logpile',1128,730);put('frPails',1107,763);
 put('bike',943,750,{rot:90});put('frTea',987,762);
 put('lantern',1087,813,{h:27});
 put('well',813,727);put('barrels',848,738);
 put('woodshed',634,688);put('frSaw',661,737);put('logpile',547,745);
 put('cart',531,694);put('fireboard',682,681);put('frRails',625,642,{len:88});
 put('henhouse',1282,695);put('strawpad',1343,710);
 put('frRails',1242,748,{len:122,gate:true});put('frRails',1242,655,{len:122});
 put('fence',1237,744,{axis:'y',len:85});put('fence',1369,744,{axis:'y',len:85});
 put('trough',1328,678);put('sacks',1210,734);
 for(const x of [1344,1496])for(const [y,age] of [[462,0],[411,1],[360,2]])put('frBed',x,y,{age});
 put('frPails',1376,492);put('frRails',1282,311,{len:86});put('frRails',1450,311,{len:94});
 put('frTools',1514,502);put('cart',1316,509);
 put('frRack',800,266);put('frSalt',864,275);put('trough',887,294);
 put('barrier',1574,909);put('stand',1510,897,{title:'ПЛАН',rules:'ПРАВИЛА'});
 put('frRails',1613,912,{len:84});put('lantern',1610,888);
 put('signpost2',1598,983,{left:'КОРДОН',right:'СТАРИЦА'});
 put('signpost2',418,883,{left:'КЛЮЧ',right:'КОРДОН'});
 put('board',318,943);put('bench',343,970);
 const avoid=[[848,597,1214,876],[775,672,858,809],[480,623,728,810],[1193,629,1410,819],
  [1260,286,1580,546],[731,199,932,370],[1452,833,1725,1024],[276,835,485,1004]];
 const lanes=ground.filter(l=>l.line);
 const free=(x,y,pad)=>lanes.every(l=>segD(l.line,x,y)>l.w+pad);
 for(const [x,y,t,sz] of [[883,635,'spruce',1.64],[942,647,'spruce',1.3],[1026,645,'spruce',1.4],[1074,629,'spruce',1.6],[1166,642,'spruce',1.27],
  [855,704,'rowan',1.02],[1178,726,'spruce',1.35],[1203,697,'birch',1.19],[866,846,'spruce',1.04],[1185,859,'rowan',1.06],[765,770,'birch',1.22],
  [603,640,'spruce',1.32],[1390,691,'aspen',1.04],[914,992,'spruce',1.4],[1133,1000,'spruce',1.18]])grow(t,x,y,sz);
 // Place denser clumps off the paths. Keep the near side of each clearing open.
 // A tall crown must not cover the arrival point, signs or the nursery tools.
 const sightlines=[[616,779,45],[1570,946,95],[1420,455,120],[826,328,40],[1306,787,51],[380,934,49]];
 for(let i=0;i<1650;i++){
  const x=218+rnd()*1584,y=149+rnd()*1180;
  if(Math.hypot((x-1010)/792,(y-741)/582)>1||!free(x,y,17))continue;
  if(avoid.some(([a,b,c,d])=>x>a&&x<c&&y>b&&y<d))continue;
  if(objects.some(o=>Math.hypot(x-o.x,y-o.y)<30))continue;
  const r=rnd();
  grow(r<.71?'spruce':r<.84?'birch':r<.93?'rowan':'aspen',x,y,.78+rnd()*.68);
 }
 // Thin only after scattering so a clear view doesn't shift the rest of the forest.
 const visible=objects.filter(o=>!o.t||!sightlines.some(([u,v,w])=>Math.abs(o.x-u)<w&&o.y>v&&o.y<v+153));
 return {id:'elnino',name:'Кордон лесника',mapAt:[96,498],mapAnchor:[1041,821],
  size:[2100,1580],margin:[240,220],base:'forest',spawn:{x:1041,y:821,heading:90},
  trail:{side:['north','south','east']},objects:visible,ground,power:{spans:[]},
  scatter:[{id:'floor',in:'plot',avoid,n:2310,seed:631,clear:5,kinds:[['grass',6],['fern',3],['branch',2],['mush',2],['lowshrub',2]]},
   {id:'brush',in:'plot',avoid,n:320,seed:113,clear:12,kinds:[['bush',3],['rosehip',1],['barebush',1]]}],
  forest:{clearing:'plot',cell:22,zone:.003,reach:2400,stands:[
   {id:'spruce',share:.81,keep:.64,size:1.13,kinds:[['spruce',7],['birch',1],['aspen',.5]],underKeep:.54,under:[['fern',3],['lowshrub',3],['mush',2],['branch',2]]},
   {id:'birch',share:.19,bt:'birch',keep:.55,size:1,kinds:[['birch',6],['rowan',2],['spruce',3]],underKeep:.43,under:[['grass',2],['fern',3]]}
  ]},
  dogs:[{x:908,y:765,home:[908,765],r:18}],
  hens:['rooster','ginger','white','speck','brown'].map((coat,i)=>({coat,x:1264+i*21,y:719+i%2*13,box:[1250,708,1351,740]})),
  npcs:[{id:'ranger',look:{id:'ranger',sex:'m',h:18.4,build:1.12,skin:1,hair:[102,89,71],cut:'short',beard:[123,107,89],hat:'cap',
     hatCol:[83,92,55],top:[70,94,58],topKind:'jacket',legs:[76,70,56],boots:[46,40,36],carry:'bucket'},
    route:[[1069,780,7,225],[981,788,0],[931,779,5,300],[832,778,0],[808,751,12,0],[818,786,0],[986,788,0],
     [1170,781,0],[1299,763,11,0],[1378,771,0],[1419,756,0],[1467,693,0],[1463,571,0],[1420,458,0],[1421,408,16,270],
     [1420,458,0],[1463,571,0],[1467,693,0],[1419,756,0],[1378,771,0],[1288,781,0],[1164,782,0]]}],
  poi:frStops.map(([name,x,y,hint],i)=>({id:'fr-'+i,x,y,name,hint,r:89})),
  exits:[{id:'north',road:'north',to:'Студёный ключ',x:527,y:0,km:5.53},
   {id:'south',road:'south',to:'Залесье',x:492,y:1580,km:4.172},
   {id:'east',road:'east',to:'Стоянка у старицы',x:2100,y:1175,km:3.929}]};
})();
