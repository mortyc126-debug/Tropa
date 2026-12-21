// Group small remnants by their former use. Coordinates are local to
// Zalesye. A missing plank or bucket never depends on camera position.
function zDressVillage(objects,put,homes){
 const add=(p,x,y,o={})=>put('z'+p,x,y,{relic:true,...o});
 function tyres(x,y,tints,dy=0){
  tints.forEach((tint,i)=>add('Tyre',x+i*13,y+i*dy,{tint,empty:tint===3}));
 }
 for(const o of objects){
  if(o.p==='oldcar'){
   o.p='zCar';o.hood=!o.flip;o.relic=true;
  }
  if(o.p==='fence'&&[793,499].includes(o.y)){
   o.p='zRail';o.tint=o.y===793?2:4;o.relic=true;
  }
 }
 // The club's old beds, flaking municipal railings and repair pit.
 tyres(1056,867,[2,3,0],2);tyres(1186,871,[1,4,0],-2);
 tyres(1276,852,[3]);tyres(1363,853,[0]);
 add('Rail',1060,889,{len:54});add('Rail',1160,889,{len:52});
 add('Rail',1292,891,{len:55,tint:4});
 add('Scrap',968,842);
 add('Cycle',1019,865);
 add('Tools',986,845,{kind:'spade'});
 add('Pump',1394,829);
 // Parish garden and the bent side gate.
 tyres(758,476,[3,4]);tyres(976,477,[4,3,2]);
 add('Gate',832,499,{side:-1,tint:4});
 add('Barrow',868,476,{flip:true});
 add('Tools',886,470,{kind:'spade'});
 add('Tools',989,443,{kind:'rake'});
 // The shopkeeper's dismantled pantry and the remains of a garage.
 add('Store',1608,829);
 add('Tools',1580,840,{kind:'wood'});
 add('Scrap',1834,827);
 add('Cycle',1785,872,{flip:true});
 tyres(1672,866,[1,2],2);
 add('Rail',1662,883,{len:42,tint:4});
 add('Tools',1624,833,{kind:'spade'});
 add('Car',2016,1044,{color:[128,133,109],hood:true});
 add('Scrap',2051,1054);add('Store',2090,1017,{use:'repair'});
 // The old street: the well, the blue cottage and its former kitchen garden.
 add('Pump',458,852);
 add('Cycle',395,889);
 add('Barrow',571,813);
 add('Tools',562,821,{kind:'spade'});
 add('Wash',767,778);
 add('Greenhouse',540,709,{broken:true,w:48});
 add('Tools',518,722,{kind:'rake'});
 add('Gate',520,840,{side:-1,tint:2});
 tyres(478,817,[2,1]);
 add('Tools',306,872,{kind:'wood'});
 add('Store',699,740,{use:'wood'});
 add('Scrap',745,736);
 // Bath lanes, the glasshouses and the large southern yard.
 add('Barrow',552,1191,{flip:true});add('Tools',547,1199,{kind:'rake'});
 add('Wash',404,1200);add('Tools',395,1181,{kind:'wood'});
 add('Greenhouse',941,1083,{w:56,d:31});
 add('Tools',944,1098,{kind:'spade'});
 add('Wash',784,1230);
 add('Greenhouse',1215,1118,{w:48,d:27,broken:true});
 add('Barrow',1156,1202);add('Tools',1146,1211,{kind:'rake'});
 add('Wash',1252,1501);add('Tools',1356,1516,{kind:'wood'});
 add('Pump',1528,1339);add('Tools',1709,1048,{kind:'wood'});
 add('Greenhouse',1589,1163,{w:52});
 add('Barrow',1616,1184,{flip:true});add('Tools',1593,1182,{kind:'rake'});
 add('Store',1754,1189,{use:'garden'});
 add('Cycle',1746,1320);
 // Plots on Birch Street.
 add('Greenhouse',1316,370,{broken:true,w:43,d:29});
 add('Wash',1397,460);add('Tools',1551,451,{kind:'rake'});
 add('Barrow',1585,464);add('Scrap',1770,504);
 add('Cycle',1315,535);
 add('Tools',2030,761,{kind:'wood'});
 add('Gate',366,878,{tint:3});add('Gate',715,887,{tint:0,side:-1});
 for(const [i,[id,x,y,w,d,h,form,entry]] of homes.entries()){
  const plot=objects.find(o=>o.id===id);
  const fy=plot.gateY;
  const tint=[2,4,3,0,2,4,1,3,4][i];
  if(i!==3)add('Gate',x+entry,fy,{side:i%2?-1:1,tint});
  if([0,2,4,5,8].includes(i)){
   for(const f of objects.filter(f=>f.y===fy&&(f.p==='wattle'||f.p==='fence')&&Math.abs(f.x-x)<74)){
    f.p=i===0?'zRail':'zPicket';f.relic=true;f.tint=tint;
   }
  }
 }
 tyres(1264,512,[2,1,0]);
 tyres(823,1312,[1,0]);tyres(882,1313,[4,2]);
 tyres(1192,1321,[3,2,1]);
 tyres(2020,868,[4,1]);
 add('Stop',1948,884);add('Rail',1926,853,{len:39});
 add('Slide',1183,1027);add('Sandpit',1231,1051);add('Swing',1271,1030);
 add('Rail',1170,994,{len:68,tint:0});
 put('bench',1124,1074);
}
