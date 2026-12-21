// The survey uses the actual footprints and road polylines. It is an
// overlay in the sandbox only, so no transitions affect the campaign.
(()=>{
 const dialog=document.createElement('dialog');
 dialog.id='oxSurvey';
 dialog.setAttribute('aria-label','План стоянки');
 dialog.innerHTML=`<style>
 #oxSurvey{padding:0;border:2px solid #6c492e;background:#271c14;color:#f8dfaf;font:14px var(--pixel);width:min(1120px,96vw);max-height:94dvh;overflow:auto;touch-action:pan-y}
 #oxSurvey::backdrop{background:#160f09bb}
 #oxSurvey header,#oxSurvey footer{display:flex;align-items:center;justify-content:space-between;padding:11px 16px;gap:8px;flex-wrap:wrap}
 #oxSurvey header{font-size:19px;letter-spacing:2px}
 #oxSurvey footer{font-size:13px;color:#dcbd89}
 #oxSurvey section{display:grid;grid-template-columns:1fr 194px;align-items:center;background:#39281b}
 #oxSurvey canvas{width:100%;height:auto;max-height:72dvh;object-fit:contain;display:block;cursor:pointer;background:#271c14}
 #oxSurvey nav{display:grid;gap:6px;padding:8px}
 #oxSurvey nav button{display:flex;align-items:center;gap:9px;text-align:left;background:#2c1e14;padding:8px;border:1px solid #65472d;font-size:13px}
 #oxSurvey nav b{color:#efb570}
 #oxSurvey button:hover,#oxSurvey button:focus-visible{background:#68472a}
 #oxSurvey button:disabled{opacity:.6;cursor:default}
 @media(max-width:740px),(max-height:570px){#oxSurvey section{grid-template-columns:1fr}#oxSurvey nav{grid-template-columns:repeat(3,1fr);gap:3px}#oxSurvey nav button{font-size:11px;padding:4px;gap:3px}#oxSurvey header,#oxSurvey footer{padding:6px 9px}}
 </style>
 <header><strong>СТАРИЦА</strong><button type="button" id="oxClose">Закрыть · Esc</button></header>
 <section><canvas width="1260" height="948" aria-label="План старицы и ваше положение"></canvas><nav></nav></section>
 <footer><span id="oxNote"></span><span style="color:#ffa376">Вы здесь</span></footer>`;
 document.body.appendChild(dialog);
 const map=dialog.querySelector('canvas'),g=map.getContext('2d'),nav=dialog.querySelector('nav');
 let resume=false;

 let paper;
 function draw(){
  const ink='#593923',rnd=mulberry(43);
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const label=(str,x,y,size,c=ink)=>{
   g.font='bold '+size+'px monospace';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
   g.fillText(str,x,y);
  };
  g.setTransform(.6,0,0,.6,0,0);
  if(!paper){
   g.fillStyle='#e3c697';g.fillRect(0,0,2100,1580);
   for(let i=0;i<12000;i++){
    const x=rnd()*2100,y=rnd()*1580;
    dot(x,y,rnd()*5,'#80552812');
    if(Math.hypot((x-1050)/850,(y-730)/650)>1+rnd()*.12)dot(x,y,rnd()*14+5,'#7c733a46');
   }
   for(const o of PL.objects)if(o.t==='birch'||o.t==='aspen'||o.t==='rowan'){
    dot(o.x,o.y,17,'#8e854351');dot(o.x-4,o.y-3,10,'#7b773f');
   }
   for(let y=140;y<1140;y+=3)for(let x=320;x<1780;x+=3){
    const d=bendDistance(x,y);
    if(d>10)continue;
    g.fillStyle=d>0?'#ab915b':d>-10?'#78988b':d>-26?'#54808a':'#396477';
    g.fillRect(Math.floor(.6*x)/.6,Math.floor(.6*y)/.6,2/.6,2/.6);
   }
   g.lineCap='round';g.lineJoin='round';
   for(const pass of [0,1])for(const l of PL.ground)if(l.line){
    g.beginPath();for(const [x,y] of l.line)g.lineTo(x,y);
    g.strokeStyle=pass?l.planks?'#c19862':'#fff0c4':'#7a5232';
    g.lineWidth=l.w*1.6+(pass?0:6);g.stroke();
   }
   for(const [text,x,y] of [['К кордону ↖',713,72],['На холм ↓',968,1495],['Старица',1064,952],['Мыс',1176,731],['Привал',1032,1280],['Заводь',1440,255]])
    label(text,x,y,37,text==='Старица'?'#ffebc1':ink);
   label('С ↑',1910,133,44);
   g.fillStyle=ink;g.fillRect(122,1440,250,6);
   for(const x of [122,247,372])g.fillRect(x,1428,6,26);
   label('25 м',247,1397,34);
   paper=document.createElement('canvas');paper.width=map.width;paper.height=map.height;
   paper.getContext('2d').drawImage(map,0,0);
  }else g.drawImage(paper,0,0,2100,1580);
  const mark=(o,c)=>{
   g.save();g.translate(clamp(o.x-OX,18,2082),clamp(o.y-OY,18,1562));g.rotate(TAU/8);
   g.fillStyle='#fff0c4';g.fillRect(-18,-18,36,36);g.fillStyle=c;g.fillRect(-14,-14,28,28);g.restore();
  };
  const here=oxStops.findIndex(([,x,y])=>Math.hypot(R.x-OX-x,R.y-OY-y)<37);
  for(const [i,[name,x,y]] of oxStops.entries()){
   if(i===here)dot(x,y,52,'#b63d1f');
   dot(x,y,44,'#ffecbf');dot(x,y,38,ink);label(i+1,x,y,42,'#ffe7b0');
  }
  if(BIKE)mark(BIKE,'#29506c');
  if(here<0)mark(R,'#c33a18');
  dialog.querySelector('footer span:last-child').textContent=(here>=0?'◯':'◆')+' Вы здесь';
 }
 function close(){
  dialog.close();if(resume&&paused)togglePause();
  $('oxMapBtn').blur();
 }
 function jump(i){
  if(R.foot||R.dm||R.mountReq||R.offReq)return;
  const [,x,y]=oxStops[i];
  Object.assign(R,{x:x+OX,y:y+OY,v:0,steer:0,autoRev:0,forceTurn:0});
  stepCam(0,true);
  visitCove(0,true);
  close();
 }
 function open(){
  if(!$('loading').hidden||!$('heroPick').hidden||INTRO.on)return;
  resume=!paused;if(resume)togglePause();
  KEYS.clear();STICK.on=false;elStick.hidden=true;
  const canRide=!(R.foot||R.dm||R.mountReq||R.offReq);
  for(const btn of nav.children)btn.disabled=!canRide;
  $('oxNote').textContent=canRide?'Выберите точку на карте или в списке, чтобы переместиться.':
    'Для перемещения сядьте на велосипед. Синий ромб показывает, где он стоит.';
  draw();dialog.showModal();
 }
 for(const [i,[name]] of oxStops.entries()){
  const b=document.createElement('button');b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+name;
  b.onclick=()=>jump(i);nav.appendChild(b);
 }
 map.onclick=e=>{

  const b=map.getBoundingClientRect(),s=Math.min(b.width/2100,b.height/1580);
  const x=(e.clientX-b.left-b.width/2)/s+1050,y=(e.clientY-b.top-b.height/2)/s+790;
  const i=oxStops.findIndex(([,u,v])=>Math.hypot(x-u,y-v)<60);
  if(i>=0)jump(i);
 };
 $('oxMapBtn').onclick=open;$('oxClose').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};
 addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)(dialog.open?close:open)();
  }else if(dialog.open)e.stopImmediatePropagation();
 },true);
})();
