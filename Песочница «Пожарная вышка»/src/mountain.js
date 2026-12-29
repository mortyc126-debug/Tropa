// Five traverses share four ledges. The projection uses decimetres.
const ridgeLeft=640,ridgeRight=1460,ridgeStep=215;
function trackY(i,x){
 const u=clamp((x-ridgeLeft)/(ridgeRight-ridgeLeft),0,1);
 return 402+ridgeStep*i+Math.sin(u*Math.PI)*(23*Math.sin(u*7+i*2)+11*Math.cos(u*14-i));
}
function trackLevel(i,x){
 const u=clamp((x-ridgeLeft)/(ridgeRight-ridgeLeft),0,1);
 return Math.max(0,Math.min(315,70*(5-i-(i%2?1-u:u))));
}
function ridgeHeight(x,y){
 const w=PLACES.gorny.W;if(!w)return null;
 const X=x-w.ox,Y=y-w.oy;
 if(X<0||X>2100||Y<0||Y>1500)return null;
 const i=clamp(Math.floor((Y-402)/ridgeStep),0,3);
 const a=Y<trackY(i,X)&&i>0?i-1:Y>trackY(i+1,X)&&i<3?i+1:i;
 const u=(Y-trackY(a,X))/(trackY(a+1,X)-trackY(a,X));
 const blend=smst((u-.17)/.66),h=trackLevel(a,X)*(1-blend)+trackLevel(a+1,X)*blend;
 // The road from the mill skirts the mountain on the west and south.
 // Let the west bank follow its bend. Preserve the full height of the
 // switchback at x=532.5 and leave room for the foot of the last turn.
 const west=318+.86*Math.max(0,Y-1230);
 const fade=smst((X-west)/211)*smst((2100-X)/400)*smst(Y/215)*smst((1350-Y)/60);
 return h*fade+(1-fade)*(tLarge(x,y)+tMid(x,y));
}
// Rocks and the collision boundary follow the same irregular crest. The
// taper ends clear of each bend, including room for the projecting wheel.
function escarpment(i,x){
 const length=i%2?1490:1480;
 const d=i%2?x-665:1435-x;
 if(d<0||d>length-300)return null;
 const k=smst(d/170)*smst((length-300-d)/230);
 const wave=(vn(x*.013,i*17,318)-.5)*55+(vn(x*.072,i,972)-.5)*14+6*Math.sin(x*.038+i);
 const top=(trackY(i,x)+trackY(i+1,x))/2+wave-26*k;
 return {top,base:top+k*(32+24*vn(x*.022,i,126)+9*Math.sin(x*.018+i)),k};
}
function ridgeHit(x,y,r){
 const w=PLACES.gorny.W;if(!w)return false;
 const X=x-w.ox,Y=y-w.oy,i=Math.floor((Y-402)/ridgeStep);
 if(i<0||i>3)return false;
 const e=escarpment(i,X);
 if(!e||e.k<.13||Y<e.top-r||Y>e.base+r)return false;
 return {id:'cliff',circle:[x,w.oy+(e.base+e.top)*.5,(e.base-e.top)*.5]};
}
function ridgeSurface(c,x,y){
 const X=x-OX,Y=y-OY;
 if(X<135||X>1970||Y<62||Y>1430)return c;
 const grain=h2(x,y,308),u=vn(X*.039,Y*.048,27);
 const f=smst(Math.min(X-135,1970-X,Y-62,1430-Y)/190)*(.42+.51*smst((1350-Y)/660));
 const i=Math.floor((Y-402)/ridgeStep),d=Y-402-i*ridgeStep;
 const patch=vn(X*.012,Y*.013,718),chip=vn(X*.29,Y*.30,296);
 const grit=75+38*patch+25*u+grain*21;
 const heather=patch+.3*u>.89&&chip>.5;
 const soil=heather?[grit*.99,grit*.66,grit*.68]:[grit,grit*.88,grit*.74];
 const road=Math.abs(Y-trackY(clamp(Math.round((Y-402)/ridgeStep),0,4),X))<27&&X>=640&&X<=1460;
 const k=f*(road?.23:.42+.4*u);
 let col=[0,1,2].map(j=>c[j]*(1-k)+soil[j]*k);
 if(i<0||i>3||d<14||d>210)return col;
 const e=escarpment(i,X);
 if(!e||Y<e.top-17||Y>e.base+32)return col;
 const v=Y-e.top,depth=v/(e.base-e.top+.01),toe=Y-e.base;
 const lip=1+u*4+chip*2;
 let surface;
 if(v<lip){
  const tone=125+u*45+grain*31+26*smst((v+10)/12);
  surface=u>.51?[tone*.91,tone*.83,tone*.51]:[tone,tone*.94,tone*.83];
 }else if(toe<0){
  const seam=(Y+X*.105+vn(X*.056,Y*.067,4)*10+grain*1.6)/8;
  const joint=(X+Y*.23+u*9+Math.floor(seam)*5)/17;
  const crack=seam%1<.17||joint%1<.10;
  const t=(.68+vn(X*.026,Y*.008,122)*.55)*(.84+.32*h2(Math.floor(joint),Math.floor(seam),124))*(1-depth*.44);
  const a=(116+28*chip+22*grain)*t*(crack?.53:1)*(v<lip+2?.49:1);
  surface=[a,a*.84+6,a*.71+12];
  if(chip+.39*patch>.96&&depth<.8)surface=[85+grain*32,93+grain*32,48+grain*18];
 }else{
  const a=.43+.57*smst(toe/(16+u*15));
  surface=col.map(v=>v*a);
 }
 const w=e.k*smst((v+17)/16);
 return col.map((v,j)=>v+(surface[j]-v)*w);
}
function towerLook(x,y,h){
 const v=smst(1-Math.hypot((x-1040)/245,(y-396)/220));
 return Math.min(h*.318,114)*v;
}
function ridgeReadout(){
 const h=ridgeHeight(R.x,R.y);
 return h>2?' · +'+(h/10).toFixed(1).replace('.',',')+' м':'';
}
const mtStops=[
 ['У вышки',1040,402,'Пост № 7. На столе у рации осталась карта с отметками последнего обхода.'],
 ['Верхний поворот',1567,510,'Под обрывом видна нижняя тропа. Дальше дорога огибает скалу.'],
 ['Гребень',987,Math.round(trackY(1,987)),'В расщелинах гранита цветёт вереск. На камнях растёт лишайник.'],
 ['Каменные туры',533,725,'Туры из плоских камней отмечают путь в тумане.'],
 ['Сосна на ветру',1567,940,'За сосной тропа меняет направление и возвращается к гребню.'],
 ['Заслон',533,1155,'Здесь начинается первый крутой поворот на подъёме.'],
 ['Подножие',1460,1262,'К вышке ведёт серпантин. Вдоль скал стоят столбики с белыми метками.'],
 ['Лесная дорога',862,1398,'На запад — к мельнице. На юго-восток — к Бирюзовому карьеру.']
];
PLACES.gorny=(()=>{
 const objects=[],rnd=mulberry(819),ground=[{id:'heath',mat:'glade',ellipse:[1050,760,943,687],rough:.06}];
 function put(p,x,y,options={}){
  objects.push({id:p+'-'+objects.length,p,x,y,seed:271+97*objects.length,...options});
 }
 function grow(t,x,y,sz){objects.push({id:t+'-'+objects.length,t,x,y,sz,seed:rnd()*1e8|0})}
 function path(id,w,line){ground.push({id,w,line,mat:'path',fixed:true})}
 const line=[];
 for(let i=0;i<5;i++){
  const start=i===0?1040:i%2?1460:640,end=i%2?640:1460;
  for(let j=0;j<=32;j++){
   const x=start+(end-start)*j/32;
   line.push([Math.round(x),Math.round(trackY(i,x))]);
  }
  if(i===4)break;
  for(let j=1;j<20;j++){
   const a=Math.PI*j/20;
   line.push([Math.round(end+(i%2?-1:1)*107.5*Math.sin(a)),Math.round(402+i*215+107.5*(1-Math.cos(a)))]);
  }
 }
 ground.push({id:'summit',mat:'trodden',ellipse:[1040,353,122,57],rough:.31});
 path('switchback',12,line);
 path('landing',8,[[1040,402],[1040,382]]);
 path('top',7,[[1040,402],[916,377],[845,337],[786,278],[661,294]]);
 path('foot',11,[[1460,1262],[1587,1298],[1615,1356],[1552,1390],[1320,1408],[1080,1368],[862,1398]]);
 path('mill',10,[[862,1398],[669,1360],[480,1385],[290,1267],[205,1054],[189,823],[93,689],[-18,645]]);
 path('quarry',10,[[1552,1390],[1698,1453],[1900,1476],[2090,1599]]);
 put('mtTower',1040,345);put('fireboard',918,323);put('mtRadio',1160,306);
 put('mtBench',805,246);put('mtCairn',657,251);
 put('mtCairn',488,682);put('mtCairn',590,754,{small:true});
 put('mtBench',464,1122);put('stand',1486,1216,{title:'ПЛАН',rules:'ПРАВИЛА'});
 put('signpost2',1590,1418,{left:'ВЫШКА',right:'КАРЬЕР'});
 put('signpost2',838,1356,{left:'МЕЛЬНИЦА',right:'ВЫШКА'});
 put('barrier',1529,1249);
 for(let i=0;i<4;i++){
  const x=i%2?640:1460,y=402+i*215+107.5;
  for(let j=0;j<7;j++){
   const a=.23+j*.448;
   put('mtMarker',Math.round(x+(i%2?-1:1)*142*Math.sin(a)),Math.round(y-142*Math.cos(a)),{index:4-i});
  }
 }
 const lanes=ground.filter(l=>l.line);
 const free=(x,y,pad)=>lanes.every(l=>segD(l.line,x,y)>l.w+pad);
 const onRock=(x,y,pad)=>{
  const i=Math.floor((y-402)/215);
  if(i<0||i>3)return false;
  const e=escarpment(i,x);
  return e&&y>e.top-pad&&y<e.base+pad;
 };
 const clear=(x,y)=>!(x>873&&x<1220&&y>144&&y<457)&&!onRock(x,y,13)&&free(x,y,19)&&objects.every(o=>Math.hypot(x-o.x,y-o.y)>(o.p==='mtGranite'?56:o.p?43:32));
 for(const [x,y,t,sz] of [[1218,352,'pine',1.14],[853,286,'pine',.93],[956,226,'pine',.75],[1633,889,'pine',1.31],[469,756,'pine',1.09],[1370,1312,'birch',1.05],[787,1319,'pine',.86],[507,510,'aspen',.91]])grow(t,x,y,sz);
 for(const [x,y,size] of [[952,349,.82],[1124,231,.91],[1199,258,1.23],[871,320,.8]])put('mtGranite',x,y,{size});
 for(let i=0;i<880;i++){
  const x=Math.round(184+1732*rnd()),y=Math.round(134+1263*rnd());
  if(!clear(x,y)||Math.hypot((x-1050)/890,(y-760)/661)>1)continue;
  const p=rnd(),tree=p<(y>1180||x<428||x>1670?.56:.086);
  if(tree&&mtStops.some(([,u,v])=>Math.abs(x-u)<62&&y>v&&y<v+153))continue;
  if(tree)grow(p<.035?'birch':'pine',x,y,.68+rnd()*.57);
  else if(p>.81)put('mtGranite',x,y,{size:.56+rnd()*.92});
  else grow(p>.44?'rock':'juniper',x,y,.68+rnd()*.74);
 }
 for(let i=0;i<900;i++){
  const x=Math.round(314+1472*rnd()),y=Math.round(192+1129*rnd());
  if(onRock(x,y,1)||!free(x,y,5)||objects.some(o=>o.p&&Math.abs(o.x-x)<(o.p==='mtTower'?67:20)&&Math.abs(o.y-y)<48))continue;
  grow(rnd()<.42?'lowshrub':'grass',x,y,.7+rnd()*.42);
 }
 put('mtDesk',1131,351);put('mtStore',916,266);
 for(const [x,y,t,sz] of [[884,205,'birch',1.33],[928,183,'pine',1.56],[1176,191,'pine',1.41],[1240,249,'birch',1.12],[1143,199,'juniper',1.18]])grow(t,x,y,sz);
 return {id:'gorny',name:'Пожарная вышка',mapAt:[1182,1110],mapAnchor:[1040,402],
  size:[2100,1580],margin:[240,220],base:'forest',spawn:{x:1040,y:402,heading:90},
  trail:{side:['mill','quarry']},objects,ground,power:{spans:[]},npcs:[],
  forest:{clearing:'heath',cell:23,zone:.003,reach:2400,stands:[
   {id:'bor',share:1,keep:.52,size:1.04,kinds:[['pine',7],['birch',2],['spruce',2]],underKeep:.45,under:[['juniper',2],['rock',2],['lowshrub',3]]}
  ]},poi:mtStops.map(([name,x,y,hint],i)=>({id:'mt-'+i,x,y,name,hint,r:82})),
  exits:[{id:'west',road:'mill',to:'Мельница',x:0,y:652,km:5.02},
   {id:'east',road:'quarry',to:'Бирюзовый карьер',x:2072,y:1580,km:3.824}]};
})();
