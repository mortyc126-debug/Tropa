// North and south edges of the cut. In the middle, two rocky spurs leave
// a narrow channel. Coordinates, including heights, are in decimetres.
const pitBox=[600,612,2550,1704];
const pitNorth=[[729,1052],[806,894],[1010,737],[1191,735],[1353,902],[1428,1023],[1487,1112],[1566,1140],[1652,1047],[1740,951],[1875,780],[2109,711],[2273,785],[2370,911],[2454,1155]];
const pitSouth=[[729,1052],[749,1278],[813,1331],[977,1491],[1118,1553],[1181,1487],[1269,1455],[1344,1370],[1391,1275],[1499,1223],[1637,1232],[1757,1317],[1872,1491],[2001,1578],[2211,1586],[2363,1472],[2454,1155]];
function pitEdge(points,x){
 for(let i=1;i<points.length;i++){
  const [u,v]=points[i], [a,b]=points[i-1];
  if(x<=u)return b+(v-b)*clamp((x-a)/(u-a),0,1);
 }
 return points[points.length-1][1];
}
// Cache signed distance once. Use Euclidean distances at slanting banks
// so ripples, pale gravel, water depth and the collision edge stay aligned.
const pitDistance=(()=>{
 const [x0,y0,x1,y1]=pitBox,w=(x1-x0)/2+1,h=(y1-y0)/2+1;
 const field=new Float32Array(w*h);
 for(let i=0;i<w;i++){
  const x=x0+i*2,top=pitEdge(pitNorth,x),base=pitEdge(pitSouth,x);
  for(let j=0;j<h;j++){
   const y=y0+j*2;
   let d=Math.min(segD(pitNorth,x,y),segD(pitSouth,x,y));
   if(x>729&&x<2454&&y>top&&y<base)d=-d;
   field[i+j*w]=d+(vn(x*.024,y*.026,173)-.5)*24+(vn(x*.11,y*.1,62)-.5)*8+(vn(x*.3,y*.28,142)-.5)*3;
  }
 }
 return (x,y)=>{
  if(x<=x0||x>=x1||y<=y0||y>=y1)return 100;
  const u=(x-x0)/2,v=(y-y0)/2,k=(u|0)+w*(v|0),a=u%1,b=v%1;
  return (field[k]*(1-a)+field[k+1]*a)*(1-b)+(field[k+w]*(1-a)+field[k+w+1]*a)*b;
 };
})();
// The haul road runs along a bench between two cuts. Both rock faces
// narrow to zero at the end ramps, where all three roads meet.
const pitRim=[[611,570],[747,464],[932,317],[1142,270],[1253,320],[1365,458],[1469,555],[1545,575],[1677,546],[1830,366],[2060,263],[2270,371],[2409,612]];
const pitBench=[[623,761],[711,697],[842,588],[996,523],[1146,489],[1227,520],[1376,687],[1500,790],[1592,807],[1678,769],[1791,632],[1904,528],[2080,477],[2208,490],[2350,652],[2410,780],[2520,891],[2619,921]];
const pitBanks=Array.from({length:3151},(_,x)=>{
 const k=smst(Math.min(x-746,2410-x)/196);
 if(!k)return [];
 const rim=pitEdge(pitRim,x),mid=pitEdge(pitBench,x),water=pitEdge(pitNorth,x);
 const cut=(a,b,seed)=>{
  const rough=(i)=>vn(x*.013,i,seed)*38+vn(x*.041,i,seed+20)*16+vn(x*.16,i,seed+7)*5;
  const start=a+rough(17),end=b-rough(41)*.67;
  return {top:start,base:start+k*Math.max(0,end-start),seed};
 };
 return [cut(mid+24,water-16,84),cut(rim+35,mid-22,53)];
});
function pitFaces(x){return pitBanks[Math.round(x)]||[]}
function pitHit(x,y,r){
 const w=PLACES.almaz.W;if(!w)return false;
 const X=x-w.ox,Y=y-w.oy;
 for(const {top,base} of pitFaces(X)){
  if(base-top>=3&&Y>top-r&&Y<base+r)
   return {id:'pit-wall',circle:[x,w.oy+(top+base)/2,(base-top)/2]};
 }
 return false;
}
function pitLevel(x,y){
 const w=PLACES.almaz.W;if(!w)return null;
 const X=x-w.ox,Y=y-w.oy;
 if(X<0||X>3150||Y<0||Y>2370)return null;
 // The side tracks gain height over the whole approach. Keep the two
 // landings level across the road and put the steep drops inside rock.
 const rim=pitEdge(pitRim,X),mid=pitEdge(pitBench,X),water=pitEdge(pitNorth,X);
 const access=clamp((1320-Y)*.168,0,126);
 const inland=smst(Math.min(X-675,2490-X)/476);
 const rise=clamp(Math.min((X-754)/791,(2360-X)/815),0,1);
 const upper=access+(126+161*rise-access)*smst(Math.min(X-625,2450-X)/138);
 const lower=access+(154-access)*inland;
 const above=smst((mid-27-Y)/Math.max(1,mid-rim-54));
 const below=smst((water-27-Y)/Math.max(1,water-mid-54));
 const shoulder=smst(Math.min(X-620,2530-X)/245);
 const low=access*(1-shoulder)*smst((pitDistance(X,Y)-4)/69);
 const z=4+low+(lower-low)*below+(upper-lower)*above+smst((Y-1650)/340)*32;
 const edge=clamp(X/602,0,1)*smst(Math.min(3150-X,Y,2370-Y)/170);
 return edge*z+(1-edge)*(tLarge(x,y)+tMid(x,y));
}
function pitSlipway(c,x,y,depth){
 const u=x-1101-(y-1586)*.31,dist=Math.abs(u),s=y-1477;
 if(s<0||s>119||dist>24)return c;
 const noise=vn(x*.18,y*.23,918);
 const sleeper=Math.floor(s/10);
 const tie=s%10<4&&sleeper!==3&&sleeper!==7&&sleeper!==10&&dist<21+noise*5;
 const rail=Math.abs(dist-16)<1.9&&(u<0?s>9:s>27);
 if(!tie&&!rail)return c;
 const col=rail?[122,74,45]:[74,63,45];
 return cmix(c,cmul(col,.74+.58*noise),(.82-.3*noise)*smst((s+4)/34)*smst((120-s)/14)*smst(1-depth/55));
}
function pitWater(x,y,d){
 const u=x-OX,v=y-OY,shimmer=vn(x*.046,y*.45,818),fleck=h2(x,y,85);
 const shelf=vn(x*.021,y*.032,76),depth=Math.max(0,-d+18*(shelf-.5));
 const chalk=cmix([185,212,176],[68,197,178],smst(depth/27));
 const blue=cmix([24,152,162],[14,81,111],smst((depth-54)/82));
 let c=cmix(chalk,blue,smst((depth-16)/42));
 const shade=smst(1-(v-pitEdge(pitNorth,u)+shimmer*18)/65);
 if(d>-11&&fleck>.84&&shelf>.49)c=cmix(c,[122,131,109],.6);
 if(u>1040&&u<1140&&v>1476&&v<1598)c=pitSlipway(c,u,v,-d);
 return cmul(c,(.89+.15*shimmer+.10*shelf+.035*fleck)*(1-.45*shade));
}
// Fracture planes run down the rock, crossing tilted mineral veins.
// Adjacent faces share some strata but each has its own joints and runoff.
function quarryRock(X,Y,bank,soil,fine,grain,patch){
 const {top,base,seed}=bank,h=base-top,dy=Y-top,t=Y-base;
 const swell=vn(X*.012,Y*.018,seed),jag=vn(X*.095,Y*.08,seed+3);
 const lip=dy-3-jag*5,depth=smst(dy/h);
 const slant=X+Y*.24+13*vn(X*.022,Y*.014,37)+4*jag;
 const vein=Y+.12*X+18*vn(X*.008,Y*.006,94)+5*jag+1.6*fine;
 const grit=.81+.22*fine+.14*grain;
 const grass=patch*.65+fine*.21+jag*.31;
 let rock;
 if(lip<0){
  const pale=cmul([208,186,149],grit*(.8+.26*swell));
  rock=cmix(soil,pale,smst((lip+24)/23));
  if(grass>.72)rock=cmul([118,113,62],grit);
 }else{
  // Displace a small set of ridges at different scales. No tiled block grid.
  const fissure=vn(slant*.031,vein*.004,seed+91);
  const split=vn((slant+4*jag)*.075,vein*.012,seed+12);
  const flange=vn(slant*.012,vein*.013,seed+26);
  const layer=vn(X*.002,vein*.037,70),bed=vn(X*.004,vein*.014,177);
  const wet=vn(slant*.09,vein*.003,76);
  const gash=Math.abs(fissure-.49),hair=Math.abs(split-.51);
  const crack=gash<.014+.012*fine&&jag>.24||hair<.019&&wet>.53;
  const ledge=layer>.7&&flange>.32;
  const face=(fissure>.5?.14:-.1)+(split>.52?.055:-.04)+Math.floor(flange*5)*.069;
  const sun=(.66+face+swell*.24)*(1-.30*depth);
  const warm=cmix([113,106,98],[185,160,129],smst((bed-.34)*2.5));
  const stone=cmix(warm,[199,183,153],smst((layer-.54)*3)*.65);
  let shade=grit*sun*(crack?.49:gash<.045?.72:gash<.076?1.13:1);
  if(wet>.65&&depth>.19)shade*=.84;
  if(ledge)shade*=layer<.75?1.17:.85;
  if(lip<6&&swell>.33)shade*=.66;
  rock=cmul(stone,shade);
  if(grass>.69&&(ledge||gash<.08||lip<9))rock=cmul([95,105,55],grit*(.69+jag*.48));
  // Talus obscures the base, then fades into the dusty track.
  const toe=t+26*patch+17*swell+8*jag;
  if(toe>0){
   const chip=vn(X*.14,Y*.21,63);
   const loose=cmul(cmix(soil,[133,115,91],.48),grit*(chip>.62?1.12:chip<.4?.53:.79));
   rock=cmix(rock,loose,smst(toe/14));
   rock=cmix(rock,soil,smst((t+5)/30));
  }
 }
 return cmix(soil,rock,smst((dy+26)/21)*smst(h/30));
}
// Small scree fans collect at the foot of the wall. Paint these into
// the terrain cache, including their contact shadows, once per chunk.
const pitDebris=(()=>{
 const pixels=new Map(),rnd=mulberry(8791);
 const dot=(x,y,c)=>pixels.set(Math.round(y)*3150+Math.round(x),c);
 function chips(x,y,s){
  const c=cmix([98,89,80],[193,169,132],rnd()),skew=rnd()-.5;
  for(let i=-s;i<=s;i++){
   const h=Math.floor(s*(1-Math.abs(i)/(s+1))*.54+1);
   const v=Math.floor(i*skew*.35);
   for(let j=-h;j<=h;j++)dot(x+i,y+v+j,cmul(c,j===h?.44:j<0?1.12:i<0?.91:.72));
  }
 }
 function tuft(x,y){
  const size=.47+.79*h2(x,y,287),hue=h2(x,y,109);
  for(let i=0;i<9;i++){
   const dx=(rnd()*12-6)*size,h=(2+rnd()*8)*size;
   const c=cmix([60,66,34],hue<.6?[133,139,70]:[173,131,72],rnd());
   for(let j=0;j<h;j++)dot(x+dx*j/h,y-j,cmul(c,.7+.49*j/h));
   if(rnd()<.16)dot(x+dx,y-h,[160,86,64]);
  }
 }
 for(let x=812;x<2320;x+=3+Math.floor(rnd()*8)){
  for(const f of pitFaces(x)){
   if(f.base-f.top<36)continue;
   if(rnd()<.6){
    for(let i=0;i<12;i++)
     chips(x+22*rnd()-11,f.base-7+17*rnd(),1+Math.floor(rnd()**3*5));
   }
   if(rnd()<.44)tuft(x,f.top+3);
   if(rnd()<.29)tuft(x,f.base-5);
   if(rnd()<.21){
    const y=f.top+8+rnd()*(f.base-f.top-20);
    const length=4+rnd()*9;
    for(let j=-length;j<=length;j++){
     const v=y+Math.round(1.7*Math.sin(j/5));
     dot(x+j,v+1,[66,58,47]);dot(x+j,v,[116,108,66]);
     if(rnd()<.26)tuft(x+j,v);
    }
   }
  }
 }
 return pixels;
})();
function pitSurface(c,x,y){
 const X=x-OX,Y=y-OY;
 if(X<190||X>2940||Y<95||Y>2180||pitDistance(X,Y)<0)return c;
 const k=smst(Math.min(X-190,2940-X,Y-95,2180-Y)/290);
 const detail=pitDebris.get(Y*3150+X);
 if(detail)return detail;
 const grain=h2(x,y,69),v=vn(X*.041,Y*.035,182),chip=vn(X*.25,Y*.27,177),p=vn(X*.013,Y*.017,136);
 const tint=111+v*34+p*27+grain*21+chip*23;
 let floor=cmix(c,[tint,tint*.92,tint*.8],k*clamp(.17+.47*v+.26*p-.2*chip,0,.84));
 for(const bank of pitFaces(X)){
  if(bank.base-bank.top>2&&Y>=bank.top-26&&Y<=bank.base+26)
   return quarryRock(X,Y,bank,floor,chip,grain,p);
 }
 // The old slipway runs between the pilings, just below the surface.
 if(X>1040&&X<1140&&Y>1476&&Y<1598)floor=pitSlipway(floor,X,Y,0);
 // A turning crawler leaves a pair of broken arcs behind the tracks.
 const dx=X-1432,dy=Y-1366;
 if(dx<0&&dx> -108&&dy<61&&dy> -102){
  const radius=Math.hypot(dx,Math.min(0,dy)),delta=Math.abs(radius-64);
  const trail=dy<0?Math.atan2(-dx,-dy)*64:101+dy;
  const wear=smst((150-trail)/72)*smst((pitDistance(X,Y)-5)/20);
  if(Math.abs(delta-17)<6+v*5){
   const cleat=(trail+chip*1.7)%7<3.6;
   floor=cmul(floor,1-wear*(.045+(cleat?.23:.04)*(.48+v)));
  }
 }
 return floor;
}
let pitHudHeight=0;
function pitLook(x,y,h,lead){
 // On a northbound approach, the forward camera lead used to push
 // the bicycle under the toolbar. Reserve space for the whole rider.
 const margin=h*.19;
 const ahead=lead*Math.cos(R.psi);

 const frame=(u,v)=>smst(1-Math.hypot((x-u)/238,(y-v)/194));
 const focus=Math.min(112,h*.297)*Math.max(frame(1548,1380)*.93,frame(2100,1659)*.65,frame(1112,1664)*.69,frame(2493,1281)*.34,frame(1580,1860)*1.01)
  -Math.min(94,h*.258)*frame(1545,575);
 // Keep the framing stable as hints appear. On narrow screens the action
 // button has its own row (62 CSS pixels), plus up to three lines of text.
 const bottom=innerWidth<=640
  ?clamp((pitHudHeight+62+78)/SC+24,margin,h*.55)
  :margin;
 return clamp(focus,margin-h*.55-ahead,h*.45-bottom-ahead);
}
const azStops=[
 ['Экскаватор',1548,1380,'На кожухе ещё виден номер 24. В гусеницах уже растёт трава.'],
 ['Старый причал',2100,1659,'Отсюда проверяли уровень воды. Нижние деления рейки давно под водой.'],
 ['Насосная',2493,1281,'Труба уходит в затопленный забой. В насосной давно тихо.'],
 ['Верхний уступ',1545,575,'По светлым полосам на стенках можно проследить пласты известняка.'],
 ['Шлагбаум',611,570,'За поворотом начинается дорога к пожарной вышке.'],
 ['Берёзки',666,1184,'В трещинах щебня прижились первые берёзки.'],
 ['Затон',1112,1664,'Из воды торчат сваи старого спуска. На барабане ещё намотан трос.'],
 ['Отвалы',1580,1860,'За отвалами видна рама конвейера. Лента порвалась и свисает с роликов.'],
 ['Средний ярус',1500,790,'Здесь самосвалы вывозили породу. Из трещин над дорогой осыпается щебень.']
];
PLACES.almaz=(()=>{
 const ground=[{id:'bench',mat:'glade',ellipse:[1575,1140,1398,1053],rough:.07},
  {id:'strand',mat:'beach',rect:pitBox,pit:true,bank:14},
  {id:'cut',mat:'lake',pal:'bay',rect:pitBox,pit:true,bank:0}];
 const objects=[],rnd=mulberry(723);
 function put(p,x,y,opts={}){
  objects.push({id:p+'-'+objects.length,p,x,y,seed:objects.length*97+53,...opts});
 }
 function grow(t,x,y,sz=1){objects.push({id:t+'-'+objects.length,t,x,y,sz,seed:rnd()*1e8|0})}
 function path(id,w,line,mat='path'){ground.push({id,mat,line,w,fixed:true})}
 path('inlet',17,[[-18,183],[258,216],[468,336],[611,570]],'road');
 path('west',16,[[611,570],[623,761],[539,966],[590,1134],[666,1184],[677,1352],[791,1511],[957,1641],[1112,1664],[1266,1602],[1427,1419],[1548,1380]],'road');
 path('east',16,[[1548,1380],[1689,1382],[1881,1611],[1982,1655],[2100,1659],[2288,1665],[2450,1541],[2493,1281],[2609,1104],[2619,921],[2409,612]],'road');
 path('rim',13,pitRim);path('terrace',10,pitBench);
 path('heap',13,[[1112,1664],[1187,1781],[1379,1847],[1580,1860],[1907,1865],[2100,1659]]);
 path('dip',10,[[1548,1380],[1644,1353],[1650,1305]]);
 path('jetty-way',9,[[2100,1659],[2100,1617]]);
 ground.push({id:'yard',mat:'trodden',ellipse:[1521,1334,148,63],rough:.27},
  {id:'jetty',mat:'bridge',line:[[2100,1485],[2100,1622]],w:24,bridge:{ux:0,uy:1},jetty:true,worn:true,fresh:[82,99]});
 put('azDigger',1451,1326);
 put('azWarning',1434,567);
 put('azBelt',1488,1680);
 put('barrels',2573,1257,{n:3});put('crates',2801,1208);
 put('barrels',415,554,{n:2});
 put('piling',1082,1517,{h:12,tire:true});put('piling',1125,1508,{h:7});
 put('piling',1136,1536,{h:5,tire:true});
 put('azPump',2687,1224);put('azIntake',2466,1202);
 put('azGate',472,539);put('barrier',683,576);
 put('signpost2',534,593,{left:'ВЫШКА',right:'КАРЬЕР'});
 for(const y of [1490,1553,1604])for(const x of [2076,2124])put('azPile',x,y,{moored:x===2124&&y===1553,gauge:x===2124&&y===1490});
 put('coil',2151,1622);put('boat',2184,1533,{L:78,water:true,col:[122,75,47]});
 for(const x of [1406,1470,1527,1595,1650,1710])put('azMarker',x,Math.round(pitEdge(pitRim,x))+(x>=1650?47:34));
 for(const [x,y,size] of [[1413,1743,1.14],[1644,1787,1.28],[1836,1730,.83],[1517,2019,.98],[971,182,.73],[1103,135,.52],[2283,219,.8]])put('azSpoil',x,y,{size:size*1.41});
 const lanes=ground.filter(l=>l.line);
 const clear=(x,y,r)=>!(x>1444&&x<1710&&y>1618&&y<1712)&&pitDistance(x,y)>r+2&&lanes.every(l=>segD(l.line,x,y)>l.w+r)
  &&!pitFaces(x).some(b=>y>b.top-r&&y<b.base+r)&&objects.every(o=>Math.hypot(x-o.x,y-o.y)>r+(o.radius||0));
 for(const o of objects)o.radius=({azDigger:143,azPump:102,azGate:92,azSpoil:109,azIntake:60,azBelt:55})[o.p]||28;
 for(const [x,y,sz] of [[1355,1410,1.02],[1694,1292,.85],[1775,1365,.92],[1194,1578,1.1],[714,1451,1.32],[590,1265,.95],[524,1197,1.3],[683,1097,.97],[486,1295,1.12],[2016,1611,.85],[2283,1604,.97],[2747,1308,1.1],[1565,507,.83],[1282,392,.84],[1194,332,.68]])grow('birch',x,y,sz);
 for(const [x,y] of [[1019,1505],[1155,1530],[774,1310],[2313,1506],[1971,1551]]){
  for(let j=0;j<12;j++){
   const u=x+j*4,v=y+Math.round(9*Math.sin(j));
   if(Math.abs(pitDistance(u,v))<10)grow('reed',u,v,.56+.42*rnd());
  }
 }
 for(let i=0;i<2700;i++){
  const x=Math.round(357+rnd()*2415),y=Math.round(218+rnd()*1838);
  if(Math.hypot((x-1575)/1251,(y-1143)/923)>1)continue;
  const f=rnd(),r=f<.1?28:f<.24?17:10;
  if(!clear(x,y,r)||azStops.some(([,a,b])=>Math.abs(a-x)<76&&y>b&&y<b+114))continue;
  if(f<.1)grow(rnd()<.84?'birch':'pine',x,y,.61+rnd()*.59);
  else if(f<.24){
   const room=Math.min(...lanes.map(l=>segD(l.line,x,y)-l.w));
   put('azStone',x,y,{size:Math.min(.52+rnd()*.82,(room-7)/16),radius:19});
  }
  else grow(f<.41?'rock':f<.53?'juniper':f<.75?'lowshrub':'grass',x,y,.64+rnd()*.65);
 }
 // Small equipment at the work sites. Keep the two road edges free.
 const posts=objects.filter(o=>o.p==='azMarker');
 for(const i of [1,2,4]){
  const a=posts[i],b=posts[i+1];
  put('azWire',a.x,a.y,{dx:b.x-a.x,dy:b.y-a.y});
 }
 put('azArrow',651,691,{dir:1});
 put('azArrow',2550,934,{dir:-1});
 put('azWinch',1101,1590);
 put('azTripod',1497,512);
 put('azRack',2051,1611);
 put('azFence',407,578,{width:66});
 put('azFence',691,577,{width:52});
 put('azFence',2590,1260,{width:56});
 for(const [x,size] of [[1515,.62],[1557,.55],[1569,.34],[1620,.7],[1434,.48]]){
  const b=pitFaces(x)[1];
  const base=Math.round(b.base+3);
  if(clear(x,base+11,8))put('azStone',x,base,{size});
 }
 return {id:'almaz',name:'Бирюзовый карьер',mapAt:[1404,1680],mapAnchor:[1548,1380],
  size:[3150,2370],margin:[240,220],base:'forest',spawn:{x:1548,y:1380,heading:90},
  trail:{side:['inlet']},objects,ground,power:{spans:[]},npcs:[],
  forest:{clearing:'bench',cell:23,zone:.003,reach:2400,stands:[
   {id:'birch',share:1,keep:.5,kinds:[['pine',3],['birch',8],['aspen',2]],underKeep:.37,under:[['rock',3],['juniper',1],['grass',3]]}
  ]},poi:azStops.map(([name,x,y,hint],i)=>({id:'az-'+i,x,y,name,hint,r:79})),
  exits:[{id:'inlet',road:'inlet',to:'Пожарная вышка',x:0,y:186,km:3.824}]};
})();
