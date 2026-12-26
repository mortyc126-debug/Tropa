// Map cells have a common origin, even when starting the ride at another site.
// Snap to world pixels so masonry joints and other hand-placed pixels line up.
function locate(P) {
  const K=PLACES.kluchi;
  return WORLD_AT[P.id]=P.mapAt.map((v,i)=>Math.round(
    WORLD_AT.kluchi[i]+K.mapAnchor[i]+(v-K.mapAt[i])*MAP_CELL-P.mapAnchor[i]));
}
function nearSite(id,x,y,margin=220) {
  const p=PLACES[id], a=WORLD_AT[id];
  return x>a[0]-margin && x<a[0]+p.size[0]+margin && y>a[1]-margin && y<a[1]+p.size[1]+margin;
}
const siteShadows={
  almaz:[pitShadowBounds,pitShadow], elnino:[rangerShadowBounds,rangerShadow],
  gorny:[towerShadowBounds,towerShadow], prioz:[campShadowBounds,campShadow],
  yuzhny:[wxShadowBounds,wxShadow]
};
for(const o of PLACES.zales.objects) {
  if(o.p==='house')o.p='zHouse';
  if(o.p==='loo')o.p='zLoo';
}
for(const o of PLACES.yuzhny.objects)if(o.p==='van')o.p='wxVan';
function localWater(L,x,y) {
  if(L.W?.P.id==='almaz')return pitDistance(x-almazOX,y-almazOY);
  if(L.W?.P.id==='prioz')return bendDistance(x-priozOX,y-priozOY);
  return mapwD(x,y);
}
function siteSurface(c,x,y){
  if(nearSite('almaz',x,y))return pitSurface(c,x,y);
  if(nearSite('koltso',x,y))return hillSurface(c,x,y);
  if(nearSite('gorny',x,y))return ridgeSurface(c,x,y);
  return c;
}
function siteScatter(x,y,v,p){
  if(nearSite('almaz',x,y))return !pitHit(x,y,1)&&v<p*.25;
  if(nearSite('gorny',x,y))return !ridgeHit(x,y,1)&&(y-gornyOY>1210||v<p*.32);
  return true;
}
function siteLook(h,lead){
  const {x,y}=R;
  if(nearSite('almaz',x,y))return pitLook(x-almazOX,y-almazOY,h,lead);
  const focus=zalesLookUp(x-zalesOX,y-zalesOY,h)+fieldLookUp(x-yuzhnyOX,y-yuzhnyOY,h)
    +campLook(x-priozOX,y-priozOY,h)+towerLook(x-gornyOX,y-gornyOY,h)+rangerLook(x-elninoOX,y-elninoOY,h);
  const ahead=lead*Math.cos(R.psi);
  const bottom=innerWidth<=640?clamp((pitHudHeight+140)/SC+24,h*.19,h*.55):h*.19;
  return clamp(focus,-h*.36-ahead,h*.45-bottom-ahead);
}

// Control points on karta-tropy. Exact joins come from the laid layers,
// including their actual endpoints after the local paths were rounded.
const links=[];
const roadNames={kluchi:'КЛЮЧ',elnino:'КОРДОН',prioz:'СТАРИЦА',zales:'ЗАЛЕСЬЕ',koltso:'ХОЛМ',
  yuzhny:'МЕТЕОСТАНЦИЯ',shahty:'ШТОЛЬНЯ',borovoe:'ПАСЕКА',mill:'МЕЛЬНИЦА',gorny:'ВЫШКА',almaz:'КАРЬЕР'};
function linkSites(){
  const cell=([x,y])=>[MAPW.ox+x*MAP_CELL, MAPW.oy+y*MAP_CELL];
  const end=(key)=>{
    const [id,road,i]=key.split(':'), W=PLACES[id].W, L=LAYER[W.pre+road];
    JOINED.add(L.id);
    return L.line.at(+i);
  };
  function link(a,b,via){
    const from=a.split(':')[0], to=b.split(':')[0], id='link-'+from+'-'+to;
    const points=[end(a),...via.map(cell),end(b)], pts=[];
    const length=mapRoad(id,points,12,hashStr(id)%9973,pts);
    links.push({id,from,to,pts,length});
    for(const [key,dest] of [[a,to],[b,from]]) {
      const [source,road]=key.split(':'),P=PLACES[source];
      const exit=P.exits.find(e=>(e.road||e.id)===road || (road==='trail-west'&&e.id==='west'));
      const km=+(length/10000).toFixed(1);
      if(exit){
        if(exit.linked){exit.to+=' / '+PLACES[dest].name;exit.km=null}
        else {exit.linked=true;exit.to=PLACES[dest].name;exit.km=km;exit.road=road}
      }
      // A direction post past each fork, set off the road and any crossing.
      const forward=source===from;
      for(let j=40;j<130;j+=4){
        const i=forward?j:pts.length-1-j, [x,y]=pts[i],[u,v]=pts[i+(forward?1:-1)];
        const d=Math.hypot(u-x,v-y),sx=x-(v-y)*29/d,sy=y+(u-x)*29/d;
        if(mapwD(sx,sy)<8||wayD(sx,sy)<9)continue;
        WORLD_SIGNS.push({id:id+'-'+dest,p:'signpost',x:sx,y:sy,params:{
          dir:u>x?1:-1,text:roadNames[dest]+' '+km.toFixed(1).replace('.',',')}});
        break;
      }
    }
    // A crossing uses the same planks as the mill, with a landing on each bank.
    for(let i=0;i<pts.length;i++){
      if(mapwD(...pts[i])>4)continue;
      const start=Math.max(0,i-3);
      while(i<pts.length&&mapwD(...pts[i])<12)i++;
      const line=pts.slice(start,i+4),[x,y]=line[0],[u,v]=line.at(-1),d=Math.hypot(u-x,v-y);
      addLayer({id:id+'-bridge-'+start,mat:'bridge',line,w:13,rough:0,
        bridge:{ux:(u-x)/d,uy:(v-y)/d}},600000);
      for(let j=1;j<line.length-1;j+=2){
        const [a,b]=line[j],[c,e]=line[j+1],k=15/Math.hypot(c-a,e-b);
        for(const side of [-1,1])WATERS.posts.push([a-side*(e-b)*k,b+side*(c-a)*k,9000000+WATERS.posts.length]);
      }
    }
  }
  // Long-distance signs are placed on the actual links below.
  PLACES.kluchi.objects.find(o=>o.id==='sign-west').text='КОРДОН';
  PLACES.borovoe.objects.find(o=>o.id==='fork').left='МЕЛЬНИЦА';
  PLACES.shahty.objects.find(o=>o.id==='back').right='ПАСЕКА';
  link('kluchi:trail-west:-1','elnino:north:-1',[[166,258],[134,284],[108,301],[49,317],[63,344],[112,364],[130,398],[104,449],[72,440]]);
  link('elnino:south:-1','zales:north:-1',[[91,560],[52,574],[67,615],[132,649],[115,708],[110,764],[145,797],[72,847],[136,902],[115,917],[181,946],[179,994],[132,1018]]);
  link('elnino:east:-1','prioz:north:-1',[[164,474],[205,482],[208,522],[267,503],[301,522],[324,498],[362,498],[338,542],[390,565],[323,586],[392,617],[364,670],[401,707],[349,741]]);
  link('zales:street:-1','koltso:west:-1',[[173,1062],[203,1104],[183,1149],[248,1185],[271,1207]]);
  link('zales:south:-1','yuzhny:north:0',[[105,1144],[139,1184],[144,1272],[183,1298],[165,1335],[204,1356],[211,1412],[176,1417],[204,1460],[238,1456]]);
  link('prioz:south:-1','koltso:east:-1',[[409,850],[350,904],[381,941],[344,952],[341,1004],[401,1025],[379,1072],[398,1127],[379,1170],[348,1190]]);
  link('koltso:south:-1','yuzhny:north:0',[[331,1286],[381,1264],[419,1213],[472,1208],[505,1242],[464,1281],[420,1280],[397,1349],[337,1350],[280,1392],[226,1407],[212,1429],[247,1449]]);
  link('koltso:east:-1','shahty:ridge:1',[[380,1216],[444,1220],[494,1243],[550,1243],[569,1196],[536,1170],[536,1141]]);
  link('shahty:approach:0','borovoe:road-s:-1',[[605,1112],[645,1154],[686,1153],[730,1099],[721,1065],[769,1065],[793,1012],[781,978],[852,953],[813,924]]);
  link('borovoe:road-n:0','mill:road-s:-1',[[851,865],[798,824],[834,768],[766,713],[817,659],[770,630],[795,577],[861,617],[887,559],[942,554]]);
  link('mill:road-s:-1','gorny:mill:-1',[[938,548],[952,605],[1028,611],[950,650],[982,716],[1038,699],[993,801],[1084,801],[1077,860],[1039,895],[1088,918],[1134,925],[1104,946],[1137,1009],[1102,1054],[1121,1095]]);
  link('gorny:quarry:-1','almaz:inlet:0',[[1188,1148],[1094,1153],[1145,1197],[1061,1226],[1119,1252],[1164,1318],[1203,1363],[1232,1428],[1318,1431],[1337,1498],[1394,1522],[1396,1603],[1372,1642]]);
}
