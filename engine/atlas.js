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
 #atlas canvas{width:100%;height:auto;cursor:pointer;display:block}
 #atlas nav{display:grid;gap:3px;padding:8px}
 #atlas nav button{display:flex;align-items:center;text-align:left;gap:10px;padding:5px 8px;font-size:13px;border:1px solid transparent;background:transparent;box-shadow:none}
 #atlas nav button b{color:#dba268}
 #atlas nav button[aria-pressed=true]{background:#68472a;border-color:#956339}
 #atlas button:hover{border-color:#f7d8a1}
 #atlas footer{font-size:12px;line-height:1.45}
 #atlas footer button{color:#ffcb80;white-space:nowrap;padding:9px}
 #atlas footer button:disabled{opacity:.55}
 @media(max-width:720px),(max-height:550px){
 #atlas{width:min(96vw,540px)}
 #map{width:63px;height:84px;top:104px}
 #atlas section{grid-template-columns:1fr}
 #atlas canvas{max-width:44dvh;margin:auto}
 #atlas nav{grid-template-columns:1fr 1fr;padding:4px;gap:0}
 #atlas nav button{font-size:11px;gap:4px;padding:4px}
 #atlas header,#atlas footer{padding:6px;flex-wrap:wrap}
 #atlas header strong{font-size:14px}
 #atlas footer{position:sticky;bottom:0;background:#271c14}
 }
 </style>
 <header><strong>ОСЕННЯЯ ТРОПА</strong><button id="foldMap">Закрыть · Esc</button></header>
 <section><canvas width="1500" height="1737" aria-label="Дороги, водоёмы и ваше положение"></canvas><nav></nav></section>
 <footer><span id="mapNote"></span><button id="travel">Переместиться</button></footer>`;
 document.body.appendChild(dialog);
 const map=dialog.querySelector('canvas'),g=map.getContext('2d'),nav=dialog.querySelector('nav');
 const note=$('mapNote'),go=$('travel'),paper=document.createElement('canvas');
 paper.width=MAPW.W;paper.height=MAPW.H;
 const X=x=>(x-MAPW.ox)/MAP_CELL,Y=y=>(y-MAPW.oy)/MAP_CELL;
 const damPoint=DAMR.pts[Math.floor(DAMR.pts.length*.51)];
 const stops=['kluchi','buhta','dam','mill','borovoe','shahty','koltso','zales','yuzhny','prioz','elnino','gorny','almaz'].map(id=>{
   if(id==='dam')return {id,name:'Дамба через залив',x:damPoint[0],y:damPoint[1],heading:90};
   // Arrive within sight of the landmarks, off the moving gates.
   const p=PLACES[id],s=({mill:{x:1473,y:494,heading:270},buhta:{x:565,y:409,heading:90}})[id]||p.spawn;
   const [x,y]=p.W.toW(s.x,s.y);
   return {id,name:p.name,x,y,heading:s.heading||0};
 });
 let ready=false,resume=false,pick=0;
 function printBase(){
   const c=paper.getContext('2d'),im=c.createImageData(MAPW.W,MAPW.H);
   for(let y=0,i=0;y<MAPW.H;y++)for(let x=0;x<MAPW.W;x++,i++){
     const water=MAPW.m[i],n=h2(x,y,54)*13-6;
     const shade=water?0:Math.round(vn(x*.016,y*.016,23)*6)*4;
     const k=4*i;
     im.data[k]=(water?88:233-shade)+n; im.data[k+1]=(water?147:206-shade*.66)+n;
     im.data[k+2]=(water?155:148-shade*.48)+n; im.data[k+3]=255;
   }
   c.putImageData(im,0,0);
   c.fillStyle='#58939b';
   for(const l of LAYERS)if(l.mat==='lake'&&(l.pit||l.oxbow)){
     const [a,b,u,v]=l.bb;
     for(let x=a;x<u;x+=MAP_CELL)for(let y=b;y<v;y+=MAP_CELL)
       if(localWater(l,x,y)<0)c.fillRect(X(x),Y(y),1.5,1.5);
   }
   c.strokeStyle='#76573640';c.lineWidth=2;c.beginPath();
   for(let y=0;y<1737;y+=100){c.moveTo(0,y);c.lineTo(1500,y)}
   for(let x=0;x<1500;x+=100){c.moveTo(x,0);c.lineTo(x,1737)}
   c.stroke();
   c.lineCap=c.lineJoin='round';
   const network=LAYERS.filter(l=>l.line&&!l.trail&&['road','path','bridge','dam'].includes(l.mat));
   for(const [color,width] of [['#644b33',10],['#fff0c8',5]]){
     c.strokeStyle=color;c.lineWidth=width;c.beginPath();
     for(const l of network)l.line.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));
     c.stroke();
   }
   c.fillStyle='#452e1e';c.font='bold 40px monospace';c.fillText('С ↑',1350,90);
   c.fillRect(64,1630,10000/MAP_CELL,9);c.fillText('1 км',115,1608);
   ready=true;
 }
 function draw(){
   if(!ready)printBase();
   g.drawImage(paper,0,0);
   g.textAlign='center';g.textBaseline='middle';g.font='bold 45px monospace';
   for(const [i,s] of stops.entries()){
     const x=X(s.x),y=Y(s.y);
     g.beginPath();g.arc(x,y,39,0,TAU);g.fillStyle=pick===i?'#963d1f':'#392519';g.fill();
     g.strokeStyle=pick===i?'#ffbf57':'#fff1c8';g.lineWidth=pick===i?10:5;g.stroke();
     g.fillStyle='#ffebba';g.fillText(i+1,x,y+2);
     nav.children[i].setAttribute('aria-pressed',String(i===pick));
   }
   function marker(o,color){
     g.save();g.translate(clamp(X(o.x),18,1482),clamp(Y(o.y),18,1719));
     g.rotate(TAU/8);g.fillStyle=color;g.fillRect(-14,-14,28,28);
     g.strokeStyle='#fff9de';g.lineWidth=6;g.strokeRect(-14,-14,28,28);g.restore();
   }

   // At a stop, ring its number instead of painting over it.
   const here=stops.find(s=>Math.hypot(s.x-R.x,s.y-R.y)<42*MAP_CELL);
   if(here){
     g.beginPath();g.arc(X(here.x),Y(here.y),52,0,TAU);g.strokeStyle='#bd381d';g.lineWidth=7;g.stroke();
   }else marker(R,'#d63716');
   if(BIKE)marker(BIKE,'#2064a0');
   const s=stops[pick],distance=Math.hypot(s.x-R.x,s.y-R.y);
   note.textContent=(here?'◯ Вы здесь':'◆ Вы здесь')+(BIKE?' · Синий ромб — велосипед':'')+' · '+s.name+
     (distance<70?' · рядом':' · '+(distance/10000).toFixed(2).replace('.',',')+' км по прямой');
   if(R.foot&&!BIKE)note.textContent+=' · Велосипеды слева от ворот турбазы. Взять — E.';
   go.disabled=R.foot||!!R.dm||!!R.mountReq||!!R.offReq||distance<70;
   go.textContent=R.foot?'Нужен велосипед':'Переместиться';
 }
 for(const [i,s] of stops.entries()){
    const b=document.createElement('button'),n=document.createElement('b');
    n.textContent=String(i+1).padStart(2,'0');b.append(n,s.name);
    b.onclick=()=>{pick=i;draw()};nav.append(b);
 }
 map.onclick=e=>{
   const rect=map.getBoundingClientRect(),x=(e.clientX-rect.left)*map.width/rect.width,y=(e.clientY-rect.top)*map.height/rect.height;
   const i=stops.findIndex(s=>Math.hypot(X(s.x)-x,Y(s.y)-y)<55);
   if(i>=0){pick=i;draw()}
 };
 function close(){
   dialog.close();if(resume&&paused)togglePause();
   $('bAtlas').blur();KEYS.clear();resetFrameTiming();
 }
 function open(){
   if(!elLoad.hidden||!$('heroPick').hidden||INTRO.on||dialog.open)return;
   resume=!paused;if(resume)togglePause();
   KEYS.clear();STICK.on=false;elStick.hidden=true;REVHOLD=false;
   const d=s=>Math.hypot(s.x-R.x,s.y-R.y);
   pick=stops.reduce((a,s,i)=>d(s)<d(stops[a])?i:a,0);
   draw();dialog.showModal();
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
