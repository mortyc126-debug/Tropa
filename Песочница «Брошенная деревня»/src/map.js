// The survey uses the actual footprints and road polylines. It is an
// overlay in the sandbox only, so no transitions affect the campaign.
(()=>{
 const dialog=document.createElement('dialog');
 dialog.id='zSurvey';
 dialog.setAttribute('aria-label','План Залесья');
 dialog.innerHTML=`<style>
 #zSurvey{padding:0;border:2px solid #6c492e;background:#271c14;color:#f8dfaf;font:14px var(--pixel);width:min(1120px,96vw);max-height:94dvh;overflow:auto;touch-action:pan-y}
 #zSurvey::backdrop{background:#160f09bb}
 #zSurvey header,#zSurvey footer{display:flex;align-items:center;justify-content:space-between;padding:11px 16px;gap:8px;flex-wrap:wrap}
 #zSurvey header{font-size:19px;letter-spacing:2px}
 #zSurvey footer{font-size:13px;color:#dcbd89}
 #zSurvey section{display:grid;grid-template-columns:1fr 194px;align-items:center;background:#39281b}
 #zSurvey canvas{width:100%;height:auto;max-height:72dvh;object-fit:contain;display:block;cursor:pointer;background:#271c14}
 #zSurvey nav{display:grid;gap:6px;padding:8px}
 #zSurvey nav button{display:flex;align-items:center;gap:9px;text-align:left;background:#2c1e14;padding:8px;border:1px solid #65472d;font-size:13px}
 #zSurvey nav b{color:#efb570}
 #zSurvey button:hover,#zSurvey button:focus-visible{background:#68472a}
 #zSurvey button:disabled{opacity:.6;cursor:default}
 @media(max-width:740px),(max-height:570px){#zSurvey section{grid-template-columns:1fr}#zSurvey nav{grid-template-columns:repeat(3,1fr);gap:3px}#zSurvey nav button{font-size:11px;padding:4px;gap:3px}#zSurvey header,#zSurvey footer{padding:6px 9px}}
 </style>
 <header><strong>ЗАЛЕСЬЕ</strong><button type="button" id="zClose">Закрыть · Esc</button></header>
 <section><canvas width="1464" height="1008" aria-label="Улицы деревни и ваше положение"></canvas><nav></nav></section>
 <footer><span id="zNote"></span><span style="color:#ffa376">Вы здесь</span></footer>`;
 document.body.appendChild(dialog);
 const map=dialog.querySelector('canvas'),g=map.getContext('2d'),nav=dialog.querySelector('nav');
 let resume=false;
 function draw(){
  const ink='#533a27',paper='#e0c493',rust='#9a4829',green='#727345',rnd=mulberry(52);
  g.setTransform(.6,0,0,.6,0,-45);
  function circle(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  function label(str,x,y,size,c=ink){
   g.font='bold '+size+'px monospace';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
   g.fillText(str,x,y);
  }
  g.fillStyle=paper;g.fillRect(0,75,2440,1680);
  for(let i=0;i<19000;i++)circle(rnd()*2440,rnd()*1830,rnd()*4,'#6441180e');
  for(let i=0;i<5300;i++){
   const x=rnd()*2440,y=rnd()*1830;
   if(Math.hypot((x-1220)/1088,(y-915)/784)>1+rnd()*.16)circle(x,y,10+rnd()*17,'#74723b42');
  }
  for(const o of PL.objects)if(o.t&&o.t!=='stump'){
   circle(o.x,o.y,19,'#77733f65');circle(o.x-4,o.y-4,9,green);
  }
  g.fillStyle='#be9f70';g.fillRect(1010,820,395,102);
  g.lineJoin='round';g.lineCap='round';
  for(const color of ['#886243','#f6dfa7'])for(const L of PL.ground){
   if(!L.line)continue;
   const line=LAYER[L.id].line;
   g.beginPath();for(const [x,y] of line)g.lineTo(x-OX,y-OY);
   g.lineWidth=L.w*1.4+(color==='#886243'?5:0);g.strokeStyle=color;g.stroke();
  }
  const footprints={zClub:[164,82],zChurch:[174,60],zShop:[110,56],zMemorial:[62,28],
   zStop:[50,18],zGreenhouse:[48,30],zStore:[42,25],zBath:[45,36],zCellar:[34,28],loo:[15,14],sweepWell:[25,21]};
  for(const o of PL.objects){
   if(o.p==='fence'||o.p==='zRail'||o.p==='zPicket'||o.p==='zHedge'||o.p==='wattle'){
    g.fillStyle='#8c6f49';g.fillRect(o.x,o.y,o.axis==='y'?3:o.len,o.axis==='y'?-o.len:3);
   }
   const dims=o.p==='house'?[o.w,o.d]:footprints[o.p];
   if(!dims)continue;
   const [w,d]=dims;
   g.fillStyle=ink;g.fillRect(o.x-w/2-2,o.y-d-2,w+4,d+4);
   g.fillStyle=o.p==='zChurch'?'#477067':o.p==='house'?'#ad6844':rust;
   g.fillRect(o.x-w/2,o.y-d,w,d*.5);
  }
  for(const [text,x,y] of [['ДК',1134,787],['Храм',885,325],['Памятник',1334,754],
   ['Старая улица',538,974],['Садовая',1540,1483],['К холму →',2210,1100],['↑ Кордон',1425,139],
   ['Метеостанция ↓',1430,1695],['Бани',432,1127]])label(text,x,y,32,text==='ДК'?paper:ink);
  for(const [i,[name,x,y]] of zStops.entries()){
   circle(x,y,43,'#f8eaca');circle(x,y,37,'#573826');label(i+1,x,y+1,42,'#ffe5ac');
  }
  const marker=(obj,c)=>{
   const x=clamp(obj.x-OX,20,2420),y=clamp(obj.y-OY,95,1735);
   g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle='#fff7dd';g.fillRect(-18,-18,36,36);
   g.fillStyle=c;g.fillRect(-13,-13,26,26);g.restore();
  };
  if(BIKE)marker(BIKE,'#305d74');
  const here=zStops.some(([,x,y])=>Math.hypot(x+OX-R.x,y+OY-R.y)<37);
  dialog.querySelector('footer span:last-child').textContent=(here?'◯':'◆')+' Вы здесь';
  if(here){
   g.strokeStyle='#c13b16';g.lineWidth=8;g.beginPath();g.arc(R.x-OX,R.y-OY,51,0,TAU);g.stroke();
  }else marker(R,'#d03212');
  g.fillStyle=ink;g.fillRect(115,1612,250,6);
  for(const x of [115,240,365])g.fillRect(x,1595,6,25);
  label('25 м',240,1564,36);
  label('С',2230,205,44);label('↑',2230,280,84);
 }
 function close(){
  dialog.close();if(resume&&paused)togglePause();
  $('zMapBtn').blur();
 }
 function jump(i){
  if(R.foot||R.dm||R.mountReq||R.offReq)return;
  const [,x,y]=zStops[i];
  Object.assign(R,{x:x+OX,y:y+OY,v:0,steer:0,autoRev:0,forceTurn:0});
  stepCam(0,true);
  close();
 }
 function open(){
  if(!$('loading').hidden||!$('heroPick').hidden||INTRO.on)return;
  resume=!paused;if(resume)togglePause();
  KEYS.clear();STICK.on=false;elStick.hidden=true;
  const canRide=!(R.foot||R.dm||R.mountReq||R.offReq);
  for(const btn of nav.children)btn.disabled=!canRide;
  $('zNote').textContent=canRide?'Выберите точку на карте или в списке, чтобы переместиться.':
    'Для перемещения сядьте на велосипед. Синий ромб показывает, где он стоит.';
  draw();dialog.showModal();
 }
 for(const [i,[name]] of zStops.entries()){
  const b=document.createElement('button');b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+name;
  b.onclick=()=>jump(i);nav.appendChild(b);
 }
 map.onclick=e=>{
  const box=map.getBoundingClientRect(),s=Math.min(box.width/2440,box.height/1680);
  const x=(e.clientX-box.left-box.width/2)/s+1220,y=(e.clientY-box.top-box.height/2)/s+915;
  const i=zStops.findIndex(([,u,v])=>Math.hypot(u-x,v-y)<68);
  if(i>=0)jump(i);
 };
 $('zMapBtn').onclick=open;$('zClose').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};
 addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)(dialog.open?close:open)();
  }else if(dialog.open)e.stopImmediatePropagation();
 },true);
})();
