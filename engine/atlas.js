// The folded map reads the same road segments and shore masks as the ride.
(()=>{
 const dialog=document.createElement('dialog');
 dialog.id='atlas';
 dialog.setAttribute('aria-label','Карта тропы');
 dialog.innerHTML=`<style>
 #atlas{padding:0;background:#271c14;border:2px solid #6c492e;color:#ffe4ae;font:14px var(--pixel);width:min(96vw,calc(70dvh * .864 + 320px));max-height:94dvh;overflow:auto;touch-action:pan-y}
 #atlas::backdrop{background:#1b130dc7}
 #atlas header,#atlas footer{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px}
 #atlas header strong{letter-spacing:2px;font-size:17px}
 #atlas section{display:grid;grid-template-columns:1fr 300px;align-items:center;background:#39281b}
 #atlas canvas{width:100%;height:auto;cursor:pointer;display:block;touch-action:none}
 #atlas .zoom{display:flex;align-items:center;gap:4px}
 #atlas .zoom button{font-size:15px;min-width:36px;padding:5px}
 #atlas .zoom button:disabled{opacity:.55}
 #atlas .key{margin:12px 16px 0;padding-top:12px;border-top:1px solid #795533;display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12px}
 #atlas .key i{display:inline-block;width:11px;height:11px;margin-right:6px;vertical-align:middle}
 #atlas nav{display:grid;gap:3px;padding:8px}
 #atlas nav button{display:flex;align-items:center;text-align:left;gap:10px;padding:5px 8px;font-size:13px;border:1px solid transparent;background:transparent;box-shadow:none}
 #atlas nav button b{color:#dba268}
 #atlas nav button[aria-pressed=true]{background:#68472a;border-color:#956339}
 #atlas button:hover{border-color:#f7d8a1}
 #atlas footer{font-size:12px;line-height:1.45}
 #atlas footer button{color:#ffcb80;white-space:nowrap;padding:9px}
 #atlas footer button:disabled{opacity:.55}
 @media all{
 #atlas{width:calc(var(--field) - 12px)}

 #atlas section{grid-template-columns:1fr}
 #atlas canvas{max-width:44dvh;margin:auto}
 #atlas nav{grid-template-columns:1fr 1fr;padding:4px;gap:0}
 #atlas nav button{font-size:11px;gap:4px;padding:4px}
 #atlas header,#atlas footer{padding:6px;flex-wrap:wrap}
 #atlas .key{grid-template-columns:repeat(3,1fr);margin:0 6px 6px;padding-top:6px;gap:4px;font-size:10px}
 #atlas header strong{display:none}
 #atlas footer{position:sticky;bottom:0;background:#271c14}
 }
 </style>
 <header><strong>ОСЕННЯЯ ТРОПА</strong>
 <div class="zoom"><button id="atlasMinus" aria-label="Отдалить">−</button>
 <button id="atlasHome" title="Вся карта"></button>
 <button id="atlasPlus" aria-label="Приблизить выбранное место">+</button></div>
 <button id="foldMap">Закрыть<span> · Esc</span></button></header>
 <section><canvas width="1500" height="1737" aria-label="Дороги, водоёмы и ваше положение"></canvas>
 <aside><nav></nav><div class="key" aria-label="Условные обозначения"></div></aside></section>
 <footer><span id="mapNote"></span><button id="travel">Переместиться</button></footer>`;
 document.body.appendChild(dialog);
 const map=dialog.querySelector('canvas'),g=map.getContext('2d'),nav=dialog.querySelector('nav');
 for(const [biome,label] of [['spruce','Хвойный лес'],['oak','Лиственный'],['birch','Березняк'],['meadow','Луг'],['flood','Пойма'],['scree','Камни']]){
   const item=document.createElement('span'),chip=document.createElement('i');
   chip.style.background='rgb('+BIOMES[biome].ink.join(',')+')';
   item.append(chip,label);dialog.querySelector('.key').append(item);
 }
 const note=$('mapNote'),go=$('travel'),paper=document.createElement('canvas');
 paper.width=MAPW.W;paper.height=MAPW.H;

 const damPoint=DAMR.pts[Math.floor(DAMR.pts.length*.51)];
 const stops=['kluchi','buhta','dam','mill','borovoe','shahty','koltso','zales','yuzhny','prioz','elnino','gorny','almaz'].map(id=>{
   if(id==='dam')return {id,name:'Дамба через залив',x:damPoint[0],y:damPoint[1],heading:90};
   // Arrive within sight of the landmarks, off the moving gates.
   const p=PLACES[id],s=({mill:{x:1473,y:494,heading:270},buhta:{x:565,y:409,heading:90}})[id]||p.spawn;
   const [x,y]=p.W.toW(s.x,s.y);
   return {id,name:p.name,x,y,heading:s.heading||0};
 });
 const levels=[1,4,16,48], W=map.width,H=map.height;
 let level=0,ox,oy,K,focusX,focusY,ready=false,resume=false,pick=0,drag=null,frame=0;
 // A new selection only moves the ink markers on the overview.
 const overview=document.createElement('canvas');
 const X=x=>(x-ox)/K,Y=y=>(y-oy)/K;
 function center(x,y){
   // Keep the requested focus even when the viewport hits a map edge.
   focusX=x;focusY=y;
   K=MAP_CELL/levels[level];
   ox=clamp(x-W*K/2,MAPW.ox,MAPW.ox+W*(MAP_CELL-K));
   oy=clamp(y-H*K/2,MAPW.oy,MAPW.oy+H*(MAP_CELL-K));
 }
 // Print the coarse survey once. Symbols are sampled from the stands of
 // this seed. No forest regions or sprite workers are needed for the map.
 function printBase(){
   if(!NOTRAIL)ensureTrail(MAPW.oy);
   const c=paper.getContext('2d'),im=c.createImageData(W,H),m=MAPW.m;
   for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
     const water=m[i],n=h2(x,y,54)*17-8;
     const shade=water?0:Math.round(vn(x*.016,y*.016,23)*6)*4;
     const coast=m[i-1]!==water||m[i+1]!==water||m[i+W]!==water||m[i-W]!==water;
     const k=4*i;
     im.data[k]=(water?coast?146:94:coast?155:239-shade)+n;
     im.data[k+1]=(water?coast?185:153:coast?132:213-shade*.66)+n;
     im.data[k+2]=(water?coast?174:157:coast?86:154-shade*.48)+n;
     im.data[k+3]=255;
   }
   c.putImageData(im,0,0);
   c.fillStyle='#77543121';
   for(let y=0;y<H;y+=100)c.fillRect(0,y,W,2);
   for(let x=0;x<W;x+=100)c.fillRect(x,0,2,H);
   ready=true;
 }
 // Resample the actual habitat model, without requesting physics regions.
 const wash=document.createElement('canvas');
 function landCover(){
   const step=level===0?6:level===1?10:14;
   const cols=wash.width=Math.ceil(W/step), rows=wash.height=Math.ceil(H/step);
   const c=wash.getContext('2d'),im=c.createImageData(cols,rows);
   for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k+=4){
     const x=ox+(i+.5)*step*K,y=oy+(j+.5)*step*K;
     if(level<2&&MAPW.m[Math.floor((y-MAPW.oy)/MAP_CELL)*W+Math.floor((x-MAPW.ox)/MAP_CELL)])continue;
     const ink=standAt(x,y).ink;
     im.data[k]=ink[0];im.data[k+1]=ink[1];im.data[k+2]=ink[2];im.data[k+3]=level<2?152:191;
   }
   c.putImageData(im,0,0);
   g.save();g.imageSmoothingEnabled=true;
   g.drawImage(wash,0,0,cols*step,rows*step);
   g.restore();
 }
 function woods(){
   // Resample at each scale so trees never turn into giant map pixels.
   const cell=Math.round(K*23);
   for(let j=Math.floor(oy/cell);j<=(oy+H*K)/cell;j++)for(let i=Math.floor(ox/cell);i<=(ox+W*K)/cell;i++){
     const a=(i+h2(i,j,7))*cell,b=(j+h2(i,j,9))*cell;
     const x=Math.round(X(a)),y=Math.round(Y(b));
     const s=standAt(a,b),r=h2(i,j,13);
     if(r>s.keep*.93)continue;
     if(level<2?MAPW.m[Math.floor((b-MAPW.oy)/MAP_CELL)*W+Math.floor((a-MAPW.ox)/MAP_CELL)]:mapwD(a,b)<0){
       if(level<2&&r<.07){g.fillStyle='#d3e4c080';g.fillRect(x-9,y,18,2);g.fillRect(x,y+5,9,2)}
       continue;
     }
     const pine=['spruce','pine','larch'].includes(wpick(mulberry((h2(i,j,83)*1e9)|0),s.kinds));
     g.fillStyle=pine?'#55602a40':'#b26e2536';
     g.fillRect(x-7,y-6,14,9);
     g.fillStyle=pine?'#55602aa3':'#945b2b96';
     g.fillRect(x-1,y,3,6);
     if(pine){
       for(let n=1;n<=6;n++)g.fillRect(x-n,y-13+n*2,n*2+1,2);
     }else{
       g.fillRect(x-5,y-10,11,3);g.fillRect(x-7,y-7,3,7);g.fillRect(x+5,y-7,3,7);
     }
   }
 }
 function legend(){
   g.save();
   g.fillStyle='#442e1b';g.strokeStyle='#ffedbd';g.lineWidth=7;g.lineJoin='round';
   g.font='bold 39px Georgia,serif';g.textAlign='center';
   const meters=[1000,250,100,30][level],len=meters*10/K,txt=level?meters+' м':'1 км';
   g.strokeText(txt,60+len/2,H-95);g.fillText(txt,60+len/2,H-95);
   g.strokeRect(60,H-79,len,12);g.fillRect(60,H-79,len,12);
   g.fillStyle='#fff0c1';g.fillRect(60+len*.5,H-77,len*.5-2,8);
   g.translate(W-104,128);
   g.fillStyle='#49341e';g.strokeText('С',0,-55);g.fillText('С',0,-55);
   for(let i=0;i<4;i++){
     g.beginPath();g.moveTo(-11,0);g.lineTo(0,-49);g.lineTo(11,0);g.lineTo(0,11);g.closePath();
     g.stroke();g.fill();g.rotate(TAU/4);
   }
   g.restore();
 }
 const labels=['Ключ','Бухта','Дамба','Мельница','Пасека','Штольня','Дубовый холм','Залесье','Южный','Старица','Кордон','Вышка','Карьер'];
 const labelOffset=[[0,86],[-8,-78],[38,85],[160,-34],[144,0],[12,86],[23,85],[84,-80],[6,-85],[152,0],[139,-6],[132,0],[-146,-7]];
 let survey,fromHere,routeCache;
 function routeFor(i){
   if(!fromHere){
     if(!survey){
       const paths=LAYERS.filter(l=>l.line&&!l.wroad&&['road','path','bridge','gravel'].includes(l.mat)&&!l.id?.startsWith('link-'));
       // The packed forecourt is a gravel area. Its three worn approaches
       // meet at the gate, including the first few metres after handover.
       const yard=line=>line.map(([x,y])=>PLACES.kluchi.W.toW(x,y));
       survey=roadSurvey([
         ['forecourt',yard([[396,374],[443,376],[480,378],[480,342]])],
         ['forecourt-east',yard([[480,378],[555,367],[704,346]])],
         ...paths.map(l=>[l.id,l.line]),...[...links,...WORLD_ROADS].map(l=>[l.id,l.pts]),
         ['dam',DAMR.pts],['mill',DAMR.mill]],stops[0]);
     }
     fromHere=survey(R);routeCache=new Map();
   }
   if(!routeCache.has(i))routeCache.set(i,fromHere(stops[i]));
   return routeCache.get(i);
 }
 function draw(){
   if(!ready)printBase();
   const z=levels[level];
   if(!level&&overview.width===W)g.drawImage(overview,0,0);
   else{
     if(level<2)g.drawImage(paper,(ox-MAPW.ox)/MAP_CELL,(oy-MAPW.oy)/MAP_CELL,W/z,H/z,0,0,W,H);
     else{g.fillStyle='#c9be82';g.fillRect(0,0,W,H)}
     landCover();
     woods();
     chartTerrain(g,ox,oy,K,false);
     legend();
     if(!level){
       overview.width=W;overview.height=H;
       overview.getContext('2d').drawImage(map,0,0);
     }
   }
   const s=stops[pick],distance=Math.hypot(s.x-R.x,s.y-R.y);
   const route=distance<70?null:routeFor(pick);
   if(route){
     g.save();g.lineJoin='round';g.lineCap='round';g.beginPath();
     for(const [x,y] of route.path)g.lineTo(X(x),Y(y));
     g.lineWidth=15;g.strokeStyle='#ffedbb';g.stroke();
     g.lineWidth=8;g.strokeStyle='#ac3b20';g.stroke();g.restore();
   }
   g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
   for(const [i,s] of stops.entries()){
     const x=X(s.x),y=Y(s.y);
     nav.children[i].setAttribute('aria-pressed',String(i===pick));
     if(x<-44||y<-44||x>W+44||y>H+44)continue;
     const [dx,dy]=labelOffset[i];
     // In a local plan keep the arrival point clear of the number.
     const py=y-(level>=2?94:0);
     if(level>=2){
       g.strokeStyle='#803715';g.lineWidth=5;g.beginPath();g.moveTo(x,y-48);g.lineTo(x,y);g.stroke();
     }else{
       g.font='bold 40px Georgia,serif';g.strokeStyle='#f8e6bb';g.lineWidth=12;
       g.strokeText(labels[i],x+dx,y+dy);g.fillStyle='#49321b';g.fillText(labels[i],x+dx,y+dy);
     }
     g.beginPath();g.arc(x,py,39,0,TAU);g.fillStyle=pick===i?'#963d1f':'#392519';g.fill();
     g.strokeStyle=pick===i?'#ffbf57':'#fff1c8';g.lineWidth=pick===i?10:5;g.stroke();
     g.font='bold 45px monospace';g.fillStyle='#ffebba';g.fillText(i+1,x,py+2);
   }
   function marker(o,color,dx=0,dy=0){
     if(level&&(X(o.x)<0||X(o.x)>W||Y(o.y)<0||Y(o.y)>H))return;
     g.save();g.translate(clamp(X(o.x)+dx,21,W-21),clamp(Y(o.y)+dy,21,H-21));
     g.rotate(TAU/8);g.fillStyle=color;g.fillRect(-14,-14,28,28);
     g.strokeStyle='#fff9de';g.lineWidth=6;g.strokeRect(-14,-14,28,28);g.restore();
   }

   // At a stop, ring its number instead of painting over it.
   $('atlasMinus').disabled=level===0;
   $('atlasPlus').disabled=level===levels.length-1;
   $('atlasHome').textContent=level?'Вся карта · ×'+z:'Вся карта';
   map.style.cursor=level?'grab':'pointer';
   const here=level<2&&stops.find(s=>Math.hypot(s.x-R.x,s.y-R.y)<42*K);
   if(here){
     g.beginPath();g.arc(X(here.x),Y(here.y),52,0,TAU);g.strokeStyle='#bd381d';g.lineWidth=7;g.stroke();
   }else marker(R,'#d63716');
   if(BIKE){
     // At country scale even a short walk is subpixel. Give the bike
     // a tether to the true position rather than hiding one of the two.
     const x=X(BIKE.x),y=Y(BIKE.y);
     const overlap=Math.hypot(x-X(R.x),y-Y(R.y))<43||
       (here&&Math.hypot(x-X(here.x),y-Y(here.y))<76);
     const dx=overlap?(x>W/2?-64:64):0,dy=overlap?(y>H/2?-52:52):0;
     if(overlap){
       g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);
       g.strokeStyle='#1d4057';g.lineWidth=5;g.stroke();
     }
     marker(BIKE,'#2064a0',dx,dy);
   }
   note.textContent=(here?'◯ Вы здесь':'◆ Вы здесь')+(BIKE?' · Синий ромб — велосипед':'')+' · '+s.name+
     (distance<70?' · рядом':!route?' · вне сети дорог':' · '+(route.length/10000).toFixed(2).replace('.',',')+
       (route.offRoad?' км от ближайшей дороги':' км по дороге'));
   if(R.foot&&!BIKE)note.textContent+=' · Смотритель в зелёной куртке у крыльца выдаёт велосипед.';
   go.disabled=R.foot||!!R.dm||!!R.mountReq||!!R.offReq||distance<70;
   go.textContent=R.foot?'Нужен велосипед':'Переместиться';
 }
 function select(i){
   pick=i;
   if(level)center(stops[i].x,stops[i].y);
   draw();
 }
 for(const [i,s] of stops.entries()){
    const b=document.createElement('button'),n=document.createElement('b');
    n.textContent=String(i+1).padStart(2,'0');b.append(n,s.name);
    b.onclick=()=>select(i);nav.append(b);
 }
 function zoom(n){
   const s=stops[pick],x=level?focusX:s.x,y=level?focusY:s.y;
   level=clamp(level+n,0,levels.length-1);
   center(x,y);draw();
 }
 $('atlasPlus').onclick=()=>zoom(1);
 $('atlasMinus').onclick=()=>zoom(-1);
 $('atlasHome').onclick=()=>zoom(-levels.length);
 map.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   map.setPointerCapture(e.pointerId);
   drag={x:e.clientX,y:e.clientY,ox,oy,moved:false};
 };
 map.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>5)drag.moved=true;
   if(!level||!drag.moved)return;
   const k=K*W/map.getBoundingClientRect().width;
   center(drag.ox+W*K/2-dx*k,drag.oy+H*K/2-dy*k);
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()});
 };
 map.onpointercancel=()=>{drag=null};
 map.onpointerup=e=>{
   if(!drag||!e.isPrimary)return;
   const moved=drag.moved;drag=null;if(moved)return;
   const r=map.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
   const i=stops.findIndex((s,n)=>{
     const dx=x-X(s.x),dy=y-Y(s.y),[u,v]=labelOffset[n];
     if(level>=2)return Math.hypot(dx,dy+94)<60;
     return Math.hypot(dx,dy)<60||(Math.abs(dx-u)<labels[n].length*11&&Math.abs(dy-v)<28);
   });
   if(i>=0)select(i);
 };
 function close(){
   cancelAnimationFrame(frame);frame=0;drag=null;dialog.close();if(resume&&paused)togglePause();
   $('bAtlas').blur();KEYS.clear();resetFrameTiming();
 }
 function open(){
   if(!elLoad.hidden||INTRO.on||dialog.open||paused||busyBike())return;
   fromHere=null;routeCache=null;
   resume=!paused;if(resume)togglePause();
   KEYS.clear();STICK.on=false;elStick.hidden=true;REVHOLD=false;
   const d=s=>Math.hypot(s.x-R.x,s.y-R.y);
   pick=stops.reduce((a,s,i)=>d(s)<d(stops[a])?i:a,0);
   level=0;center(R.x,R.y);draw();dialog.showModal();
 }
 go.onclick=()=>{
   if(go.disabled)return;
   const s=stops[pick],psi=s.heading*D2R;
   if(bikeBlocked(s.x,s.y,psi)){note.textContent='Место занято. Выберите другую точку или попробуйте позже.';return}
   Object.assign(R,{x:s.x,y:s.y,v:0,psi,yi:Math.round(s.heading/YSTEP)%NY,steer:0,autoRev:0,blockT:0,forceTurn:0,walk:false});
   // The idle pose and wake-up frames were made for the old heading.
   SQ.length=0;RORDER=null;R.li=0;
   Object.assign(STAND,{k:0,go:0,still:0,g:null,gp:0,cv:null,yi:R.yi});
   Object.assign(SLOPE,{f:0,l:0,k:1,a:0,dx:0,dy:0});
   stepCam(0,true);regionsAbout(R.x,R.y,true);hintUpdate();placeHud();mapT=-9;close();
 };
 dialog.oncancel=e=>{e.preventDefault();close()};
 $('foldMap').onclick=close;
 $('bAtlas').onclick=$('map').onclick=open;
 addEventListener('keydown',e=>{
   if(e.code==='KeyM'){
     e.stopImmediatePropagation();e.preventDefault();
     if(!e.repeat)dialog.open?close():open();
   }else if(dialog.open)e.stopImmediatePropagation();
 },true);
})();
