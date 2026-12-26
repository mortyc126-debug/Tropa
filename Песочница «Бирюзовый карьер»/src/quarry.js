// North and south edges of the cut. In the middle, two rocky spurs leave
// a narrow channel. Coordinates, including heights, are in decimetres.
const pitBox=[400,408,1700,1136];
const pitNorth=[[486,701],[537,596],[673,491],[794,490],[902,601],[962,660],[1090,684],[1160,634],[1250,520],[1406,474],[1515,523],[1580,607],[1636,770]];
const pitSouth=[[486,701],[499,852],[542,887],[651,994],[745,1035],[787,991],[846,970],[896,913],[927,850],[999,815],[1091,821],[1171,878],[1248,994],[1334,1052],[1474,1057],[1575,981],[1636,770]];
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
   if(x>486&&x<1636&&y>top&&y<base)d=-d;
   field[i+j*w]=d+(vn(x*.024,y*.026,173)-.5)*24+(vn(x*.11,y*.1,62)-.5)*8+(vn(x*.3,y*.28,142)-.5)*3;
  }
 }
 return (x,y)=>{
  if(x<=x0||x>=x1||y<=y0||y>=y1)return 100;
  const u=(x-x0)/2,v=(y-y0)/2,k=(u|0)+w*(v|0),a=u%1,b=v%1;
  return (field[k]*(1-a)+field[k+1]*a)*(1-b)+(field[k+w]*(1-a)+field[k+w+1]*a)*b;
 };
})();
const pitBanks=Array.from({length:2101},(_,x)=>{
 const k=smst(Math.min(x-469,1646-x)/161);
 if(k<=0)return [];
 const y=pitEdge(pitNorth,x),v=vn(x*.014,3,118),a=vn(x*.031,1,73);
 const base=y-10-19*v-13*a,top=base-k*(66+28*vn(x*.019,1,63)+11*a);
 const upper=top-13-19*vn(x*.023,7,82)-21*v;
 return [{top,base},{top:upper-k*(42+31*vn(x*.02,2,37)),base:upper}];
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
 if(X<0||X>2100||Y<0||Y>1580)return null;
 const north=pitEdge(pitNorth,X),ramp=smst((north-Y-6)/225);
 const z=4+106*ramp+smst((Y-1040)/265)*28;
 const edge=smst(Math.min(X,2100-X,Y,1580-Y)/175);
 return edge*z+(1-edge)*(tLarge(x,y)+tMid(x,y));
}
function pitWater(x,y,d){
 const u=x-OX,v=y-OY,shimmer=vn(x*.046,y*.45,818),fleck=h2(x,y,85);
 const shelf=vn(x*.021,y*.032,76),depth=Math.max(0,-d+18*(shelf-.5));
 const chalk=cmix([185,212,176],[68,197,178],smst(depth/27));
 const blue=cmix([24,152,162],[14,81,111],smst((depth-54)/82));
 let c=cmix(chalk,blue,smst((depth-16)/42));
 const shade=smst(1-(v-pitEdge(pitNorth,u)+shimmer*18)/65);
 if(d>-11&&fleck>.84&&shelf>.49)c=cmix(c,[122,131,109],.6);
 return cmul(c,(.89+.15*shimmer+.10*shelf+.035*fleck)*(1-.45*shade));
}
function pitSurface(c,x,y){
 const X=x-OX,Y=y-OY;
 if(X<130||X>1960||Y<72||Y>1450||pitDistance(X,Y)<0)return c;
 const k=smst(Math.min(X-130,1960-X,Y-72,1450-Y)/210);
 const grain=h2(x,y,69),v=vn(X*.041,Y*.035,182),chip=vn(X*.25,Y*.27,177),p=vn(X*.013,Y*.017,136);
 const tint=111+v*34+p*27+grain*21+chip*23;
 const floor=cmix(c,[tint,tint*.94,tint*.84],k*clamp(.19+.58*v+.35*p-.22*chip,0,.93));
 // Beds of ochre, white limestone and slate, broken by near-vertical joints.
 for(const {top,base} of pitFaces(X)){
  const dy=Y-top,h=base-top;
  if(h<2||dy< -9||Y>base+21)continue;
  const z=clamp(dy/h,0,1),t=Y-base;
  let rock;
  if(dy<2+v*3){
   const b=162+38*chip+36*grain;
   rock=p+v>.99?[b*.74,b*.7,b*.42]:[b,b*.95,b*.84];
  }else if(t<=0){
   const bed=(Y+.072*X+Math.sin(X*.022)*3+vn(X*.046,Y*.018,426)*6+grain+4*chip)/12;
   const band=bed%1,idx=Math.floor(bed);
   const slit=(X+Y*.23+v*6+Math.floor(bed*.45)*11)/21,cut=slit%1;
   const b=h2(Math.floor(slit),idx,137),oxide=h2(idx,0,93);
   const tone=(.89+.28*b+.23*chip+.16*grain)*(.99-z*.34)*
    (cut<.068||band<.07?.51:band<.23?1.18:cut>.8?.77:1);
   rock=cmul(oxide<.21?[168,113,72]:oxide<.43?[123,122,118]:[186,174,151],tone);
   if(p+chip*.5>1.01&&(band<.29||cut<.19))rock=[84+grain*50,96+grain*42,52];
  }else rock=cmul(floor,.5+.5*smst(t/(10+9*v)));
  return cmix(floor,rock,smst((dy+9)/10)*smst(h/16));
 }
 return floor;
}
function pitLook(x,y,h){
 const frame=(u,v)=>smst(1-Math.hypot((x-u)/238,(y-v)/194));
 return Math.min(112,h*.297)*Math.max(frame(1032,920),frame(1400,1106)*.65,frame(1662,854)*.34,frame(1067,1260)*.62)
  -Math.min(83,h*.21)*frame(1030,397);
}
const azStops=[
 ['Экскаватор',1032,920,'На кожухе ещё виден номер 24. В гусеницах уже растёт трава.'],
 ['Старый причал',1400,1106,'Отсюда проверяли уровень воды. Нижние деления рейки давно под водой.'],
 ['Насосная',1662,854,'Труба уходит в затопленный забой. В насосной давно тихо.'],
 ['Верхний уступ',1030,397,'По светлым полосам на стенках можно проследить пласты известняка.'],
 ['Шлагбаум',407,380,'За поворотом начинается дорога к пожарной вышке.'],
 ['Берёзки',444,789,'В трещинах щебня прижились первые берёзки.'],
 ['Затон',741,1109,'Под прозрачной водой видна старая кромка выработки.'],
 ['Отвалы',1067,1260,'За отвалами видна рама конвейера. Лента порвалась и свисает с роликов.']
];
PLACES.almaz=(()=>{
 const ground=[{id:'bench',mat:'glade',ellipse:[1050,760,932,702],rough:.07},
  {id:'strand',mat:'beach',rect:pitBox,pit:true,bank:14},
  {id:'cut',mat:'lake',pal:'bay',rect:pitBox,pit:true,bank:0}];
 const objects=[],rnd=mulberry(723);
 function put(p,x,y,opts={}){
  objects.push({id:p+'-'+objects.length,p,x,y,seed:objects.length*97+53,...opts});
 }
 function grow(t,x,y,sz=1){objects.push({id:t+'-'+objects.length,t,x,y,sz,seed:rnd()*1e8|0})}
 function path(id,w,line,mat='path'){ground.push({id,mat,line,w,fixed:true})}
 path('inlet',12,[[-12,122],[172,144],[312,224],[407,380]],'road');
 path('west',11,[[407,380],[415,507],[359,644],[393,756],[444,789],[451,901],[527,1007],[638,1094],[741,1109],[844,1068],[951,946],[1032,920]],'road');
 path('east',11,[[1032,920],[1126,921],[1254,1074],[1321,1103],[1400,1106],[1525,1110],[1633,1027],[1662,854],[1739,736],[1746,614],[1606,408]],'road');
 path('rim',9,[[407,380],[498,309],[621,211],[761,180],[835,213],[910,305],[979,386],[1030,397],[1118,364],[1220,244],[1373,175],[1513,247],[1606,408]]);
 path('heap',9,[[741,1109],[791,1187],[919,1231],[1067,1260],[1271,1243],[1400,1106]]);
 path('dip',7,[[1032,920],[1096,902],[1100,870]]);
 path('jetty-way',9,[[1400,1106],[1400,1078]]);
 ground.push({id:'yard',mat:'trodden',ellipse:[1014,889,99,42],rough:.27},
  {id:'jetty',mat:'bridge',line:[[1400,990],[1400,1081]],w:16,bridge:{ux:0,uy:1},jetty:true,worn:true,fresh:[55,66]});
 put('azDigger',967,884);
 put('azWarning',913,361);
 put('azBelt',992,1120);
 put('barrels',1715,838,{n:3});put('crates',1852,805);
 put('barrels',291,369,{n:2});
 put('piling',721,1011,{h:12,tire:true});put('piling',750,1005,{h:7});
 put('piling',757,1024,{h:5,tire:true});
 put('azPump',1776,816);put('azIntake',1644,801);
 put('azGate',328,357);put('barrier',455,384);
 put('signpost2',356,395,{left:'ВЫШКА',right:'КАРЬЕР'});
 for(const y of [993,1035,1069])for(const x of [1384,1416])put('azPile',x,y,{moored:x===1416&&y===1035,gauge:x===1416&&y===993});
 put('coil',1434,1081);put('boat',1456,1022,{L:55,water:true,col:[122,75,47]});
 for(const [x,y] of [[937,389],[974,417],[1018,433],[1063,429],[1100,409],[1140,375]])put('azMarker',x,y);
 for(const [x,y,size] of [[942,1162,1.14],[1096,1191,1.28],[1224,1153,.83],[1011,1346,.98],[647,121,.73],[735,90,.52],[1522,146,.8]])put('azSpoil',x,y,{size});
 const lanes=ground.filter(l=>l.line);
 const clear=(x,y,r)=>!(x>963&&x<1140&&y>1079&&y<1141)&&pitDistance(x,y)>r+2&&lanes.every(l=>segD(l.line,x,y)>l.w+r)
  &&!pitFaces(x).some(b=>y>b.top-r&&y<b.base+r)&&objects.every(o=>Math.hypot(x-o.x,y-o.y)>r+(o.radius||0));
 for(const o of objects)o.radius=({azDigger:86,azPump:68,azGate:61,azSpoil:73,azIntake:40,azBelt:37})[o.p]||18;
 for(const [x,y,sz] of [[903,940,1.02],[1129,861,.85],[1183,910,.92],[796,1052,1.1],[476,967,1.32],[393,843,.95],[349,798,1.3],[455,731,.97],[324,863,1.12],[1344,1074,.85],[1522,1069,.97],[1831,872,1.1],[1043,338,.83],[869,318,.84],[796,259,.68]])grow('birch',x,y,sz);
 for(const [x,y] of [[679,1003],[770,1020],[516,873],[1542,1004],[1314,1034]]){
  for(let j=0;j<12;j++){
   const u=x+j*3,v=y+Math.round(9*Math.sin(j));
   if(Math.abs(pitDistance(u,v))<10)grow('reed',u,v,.56+.42*rnd());
  }
 }
 for(let i=0;i<1150;i++){
  const x=Math.round(238+rnd()*1610),y=Math.round(145+rnd()*1225);
  if(Math.hypot((x-1050)/834,(y-762)/615)>1)continue;
  const f=rnd(),r=f<.1?28:f<.24?17:10;
  if(!clear(x,y,r)||azStops.some(([,a,b])=>Math.abs(a-x)<56&&y>b&&y<b+114))continue;
  if(f<.1)grow(rnd()<.84?'birch':'pine',x,y,.61+rnd()*.59);
  else if(f<.24)put('azStone',x,y,{size:.45+rnd()*.67,radius:14});
  else grow(f<.41?'rock':f<.53?'juniper':f<.75?'lowshrub':'grass',x,y,.64+rnd()*.65);
 }
 return {id:'almaz',name:'Бирюзовый карьер',mapAt:[1404,1680],mapAnchor:[1032,920],
  size:[2100,1580],margin:[240,220],base:'forest',spawn:{x:1032,y:920,heading:90},
  trail:{side:['inlet']},objects,ground,power:{spans:[]},npcs:[],
  forest:{clearing:'bench',cell:23,zone:.003,reach:2400,stands:[
   {id:'birch',share:1,keep:.5,kinds:[['pine',3],['birch',8],['aspen',2]],underKeep:.37,under:[['rock',3],['juniper',1],['grass',3]]}
  ]},poi:azStops.map(([name,x,y,hint],i)=>({id:'az-'+i,x,y,name,hint,r:79})),
  exits:[{id:'inlet',road:'inlet',to:'Пожарная вышка',x:0,y:124,km:3.824}]};
})();
