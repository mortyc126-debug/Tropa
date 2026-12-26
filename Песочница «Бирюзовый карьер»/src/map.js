// The survey uses the actual footprints and road polylines. It is an
// overlay in the sandbox only, so no transitions affect the campaign.
(()=>{
 const dialog=document.createElement('dialog');
 dialog.id='azSurvey';
 dialog.setAttribute('aria-label','План карьера');
 dialog.innerHTML=`<style>
 #azSurvey{padding:0;border:2px solid #6c492e;background:#271c14;color:#f8dfaf;font:14px var(--pixel);width:min(1120px,96vw);max-height:94dvh;overflow:auto;touch-action:pan-y}
 #azSurvey::backdrop{background:#160f09bb}
 #azSurvey header,#azSurvey footer{display:flex;align-items:center;justify-content:space-between;padding:11px 16px;gap:8px;flex-wrap:wrap}
 #azSurvey header{font-size:19px;letter-spacing:2px}
 #azSurvey footer{font-size:13px;color:#dcbd89}
 #azSurvey section{display:grid;grid-template-columns:1fr 194px;align-items:center;background:#39281b}
 #azSurvey canvas{width:100%;height:auto;max-height:72dvh;object-fit:contain;display:block;cursor:pointer;background:#271c14}
 #azSurvey nav{display:grid;gap:6px;padding:8px}
 #azSurvey nav button{display:flex;align-items:center;gap:9px;text-align:left;background:#2c1e14;padding:8px;border:1px solid #65472d;font-size:13px}
 #azSurvey nav b{color:#efb570}
 #azSurvey button:hover,#azSurvey button:focus-visible{background:#68472a}
 #azSurvey button:disabled{opacity:.6;cursor:default}
 @media(max-width:740px),(max-height:570px){#azSurvey section{grid-template-columns:1fr}#azSurvey nav{grid-template-columns:repeat(3,1fr);gap:3px}#azSurvey nav button{font-size:11px;padding:4px;gap:3px}#azSurvey header,#azSurvey footer{padding:6px 9px}}
 </style>
 <header><strong>БИРЮЗОВЫЙ КАРЬЕР</strong><button type="button" id="azClose">Закрыть · Esc</button></header>
 <section><canvas width="1260" height="948" aria-label="План карьера и ваше положение"></canvas><nav></nav></section>
 <footer><span id="azNote"></span><span style="color:#ffa376">Вы здесь</span></footer>`;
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
    dot(o.x/1.5,o.y/1.5,17,'#8e854351');dot(o.x/1.5-4,o.y/1.5-3,10,'#7b773f');
   }
   for(let x=390;x<1710;x+=3){
    for(const ledge of pitFaces(x*1.5)){
     g.fillStyle='#7757428c';g.fillRect(x,ledge.top/1.5,4,(ledge.base-ledge.top)/1.5);
     g.fillStyle='#f6dcac';g.fillRect(x,ledge.top/1.5,4,5);
    }
    for(let y=410;y<1130;y+=3){
     const d=pitDistance(x*1.5,y*1.5);
     if(d>10)continue;
     g.fillStyle=d>0?'#ab915b':d>-15?'#93cabe':d>-54?'#4ca7a4':'#217987';
     g.fillRect(Math.floor(.6*x)/.6,Math.floor(.6*y)/.6,2/.6,2/.6);
    }
   }
   g.lineCap='round';g.lineJoin='round';
   for(const pass of [0,1])for(const l of PL.ground)if(l.line){
    g.beginPath();for(const [x,y] of l.line)g.lineTo(x/1.5,y/1.5);
    g.strokeStyle=pass?l.jetty?'#c19862':'#fff0c4':'#7a5232';
    g.lineWidth=l.w*1.08+(pass?0:6);g.stroke();
   }
   label('К вышке ↖',260,66,36);
   label('Верхний уступ',1050,158,36);
   label('Карьер',754,777,42,'#fff4d5');
   label('Отвалы',951,1393,36);
   label('Насосная',1808,833,32);
   label('С ↑',1910,133,44);
   g.fillStyle=ink;g.fillRect(122,1440,200,6);
   for(const x of [122,222,322])g.fillRect(x,1428,6,26);
   label('30 м',222,1397,34);
   paper=document.createElement('canvas');paper.width=map.width;paper.height=map.height;
   paper.getContext('2d').drawImage(map,0,0);
  }else g.drawImage(paper,0,0,2100,1580);
  const mark=(o,c)=>{
   g.save();g.translate(clamp((o.x-OX)/1.5,18,2082),clamp((o.y-OY)/1.5,18,1562));g.rotate(TAU/8);
   g.fillStyle='#fff0c4';g.fillRect(-18,-18,36,36);g.fillStyle=c;g.fillRect(-14,-14,28,28);g.restore();
  };
  const here=azStops.findIndex(([,x,y])=>Math.hypot(R.x-OX-x,R.y-OY-y)<37);
  for(const [i,[name,u,v]] of azStops.entries()){
   const x=u/1.5,y=v/1.5;
   if(i===here)dot(x,y,52,'#b63d1f');
   dot(x,y,44,'#ffecbf');dot(x,y,38,ink);label(i+1,x,y,42,'#ffe7b0');
  }
  if(BIKE)mark(BIKE,'#29506c');
  if(here<0)mark(R,'#c33a18');
  dialog.querySelector('footer span:last-child').textContent=(here>=0?'◯':'◆')+' Вы здесь';
 }
 function close(){
  dialog.close();if(resume&&paused)togglePause();
  $('azMapBtn').blur();
 }
 function jump(i){
  if(R.foot||R.dm||R.mountReq||R.offReq)return;
  const [,x,y]=azStops[i];
  Object.assign(R,{x:x+OX,y:y+OY,v:0,steer:0,autoRev:0,blockT:0,forceTurn:0});
  Object.assign(SLOPE,{f:0,l:0,k:1,a:0,dx:0,dy:0});
  stepCam(0,true);hintUpdate();
  close();
 }
 function open(){
  if(!$('loading').hidden||!$('heroPick').hidden||INTRO.on)return;
  resume=!paused;if(resume)togglePause();
  KEYS.clear();STICK.on=false;elStick.hidden=true;
  const canRide=!(R.foot||R.dm||R.mountReq||R.offReq);
  for(const btn of nav.children)btn.disabled=!canRide;
  $('azNote').textContent=canRide?'Выберите точку на карте или в списке, чтобы переместиться.':
    'Для перемещения сядьте на велосипед. Синий ромб показывает, где он стоит.';
  draw();dialog.showModal();
 }
 for(const [i,[name]] of azStops.entries()){
  const b=document.createElement('button');b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+name;
  b.onclick=()=>jump(i);nav.appendChild(b);
 }
 map.onclick=e=>{

  const b=map.getBoundingClientRect(),s=Math.min(b.width/2100,b.height/1580);
  const x=(e.clientX-b.left-b.width/2)/s+1050,y=(e.clientY-b.top-b.height/2)/s+790;
  const i=azStops.findIndex(([,u,v])=>Math.hypot(x*1.5-u,y*1.5-v)<72);
  if(i>=0)jump(i);
 };
 $('azMapBtn').onclick=open;$('azClose').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};
 addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)(dialog.open?close:open)();
  }else if(dialog.open)e.stopImmediatePropagation();
 },true);
})();
