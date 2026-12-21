// The survey uses the actual footprints and road polylines. It is an
// overlay in the sandbox only, so no transitions affect the campaign.
(()=>{
 const dialog=document.createElement('dialog');
 dialog.id='wxSurvey';
 dialog.setAttribute('aria-label','План метеостанции');
 dialog.innerHTML=`<style>
 #wxSurvey{padding:0;border:2px solid #6c492e;background:#271c14;color:#f8dfaf;font:14px var(--pixel);width:min(1120px,96vw);max-height:94dvh;overflow:auto;touch-action:pan-y}
 #wxSurvey::backdrop{background:#160f09bb}
 #wxSurvey header,#wxSurvey footer{display:flex;align-items:center;justify-content:space-between;padding:11px 16px;gap:8px;flex-wrap:wrap}
 #wxSurvey header{font-size:19px;letter-spacing:2px}
 #wxSurvey footer{font-size:13px;color:#dcbd89}
 #wxSurvey section{display:grid;grid-template-columns:1fr 194px;align-items:center;background:#39281b}
 #wxSurvey canvas{width:100%;height:auto;max-height:72dvh;object-fit:contain;display:block;cursor:pointer;background:#271c14}
 #wxSurvey nav{display:grid;gap:6px;padding:8px}
 #wxSurvey nav button{display:flex;align-items:center;gap:9px;text-align:left;background:#2c1e14;padding:8px;border:1px solid #65472d;font-size:13px}
 #wxSurvey nav b{color:#efb570}
 #wxSurvey button:hover,#wxSurvey button:focus-visible{background:#68472a}
 #wxSurvey button:disabled{opacity:.6;cursor:default}
 @media(max-width:740px),(max-height:570px){#wxSurvey section{grid-template-columns:1fr}#wxSurvey nav{grid-template-columns:repeat(3,1fr);gap:3px}#wxSurvey nav button{font-size:11px;padding:4px;gap:3px}#wxSurvey header,#wxSurvey footer{padding:6px 9px}}
 </style>
 <header><strong>ЮЖНЫЙ</strong><button type="button" id="wxClose">Закрыть · Esc</button></header>
 <section><canvas width="1464" height="1008" aria-label="План аэродрома и ваше положение"></canvas><nav></nav></section>
 <footer><span id="wxNote"></span><span style="color:#ffa376">Вы здесь</span></footer>`;
 document.body.appendChild(dialog);
 const map=dialog.querySelector('canvas'),g=map.getContext('2d'),nav=dialog.querySelector('nav');
 let resume=false;
 const targets=[];
 function draw(){
  const ink='#533a27',paper='#e0c493',rust='#9a4829',green='#727345',rnd=mulberry(52);
  const [width,height]=PL.size;
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const label=(str,x,y,size,c=ink)=>{
   g.font='bold '+size+'px monospace';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
   g.fillText(str,x,y);
  };
  const features=PL.ground.filter(l=>l.ellipse);
  const marker=(x,y,c)=>{
   g.save();g.translate(x,y);g.rotate(Math.PI/4);
   rect(-11,-11,22,22,'#fff7dd');rect(-8,-8,16,16,c);g.restore();
  };
  const here=wxStops.findIndex(([,x,y])=>Math.hypot(x+OX-R.x,y+OY-R.y)<37);
  dialog.querySelector('footer span:last-child').textContent=(here>=0?'◯':'◆')+' Вы здесь';
  rect(0,0,map.width,map.height,ink);
  targets.length=0;
  // Three panes with their own scale bars. Use canvas coordinates for
  // both the painted markers and the hit targets, including letterboxing.
  function pane(left,top,w,h,cx,cy,scale,title,indices,metres){
   const X=x=>left+w/2+(x-cx)*scale,Y=y=>top+h/2+(y-cy)*scale;
   const box=(x,y,a,b,c)=>rect(X(x),Y(y),a*scale,b*scale,c);
   g.save();g.beginPath();g.rect(left,top,w,h);g.clip();
   rect(left,top,w,h,paper);
   for(let i=0;i<8500;i++){
    const x=left+rnd()*w,y=top+rnd()*h;
    circle(x,y,1+rnd()*3,'#6441180e');
    if(i>2900)continue;
    if(!features.some(({ellipse:[u,v,a,b]})=>Math.hypot((x-X(u))/(a*scale),(y-Y(v))/(b*scale))<1+rnd()*.12))
     circle(x,y,3+rnd()*8,'#77733f40');
   }
   for(const o of PL.objects)if(o.t){
    circle(X(o.x),Y(o.y),18*scale,'#77733f65');circle(X(o.x-4),Y(o.y-4),9*scale,green);
   }
   for(const l of PL.ground)if(l.rect){
    const [x,y,a,b]=l.rect;
    box(x,y,a-x,b-y,l.id==='runway'||l.id==='hangar-pad'?'#857461':'#b5956c');
   }
   for(let x=385;x<2050;x+=90)box(x+airX,1087,45,6,'#e6d6aa');
   g.lineJoin='round';g.lineCap='round';
   for(const color of ['#886243','#f6dfa7'])for(const L of PL.ground){
    if(!L.line)continue;
    g.beginPath();for(const [x,y] of LAYER[L.id].line)g.lineTo(X(x-OX),Y(y-OY));
    g.lineWidth=L.w*1.45*scale+(color==='#886243'?3:0);g.strokeStyle=color;g.stroke();
   }
   g.strokeStyle='#785944';g.lineWidth=1.5;g.setLineDash([5,4]);
   for(const wire of WIRES){
    const [x,y]=wire.ga,[a,b]=wire.gb;
    g.beginPath();g.moveTo(X(x-OX),Y(y-OY));g.lineTo(X(a-OX),Y(b-OY));g.stroke();
   }
   g.setLineDash([]);
   for(const {p,x,y} of PL.objects){
    if(p==='haystack')circle(X(x),Y(y),18*scale,'#ab762f');
    if(p==='wxOffice'||p==='wxHangar'){
     const half=p==='wxHangar'?110:68,deep=p==='wxHangar'?101:64;
     box(x-half,y-deep,half*2,deep,ink);
     box(x-half+4,y-deep+4,half*2-8,deep*.64,rust);
    }
    if(p==='wxWing')box(x-49,y-42,98,31,rust);
    if(p==='van')box(x-34,y-26,68,26,green);
    if(p==='pole'||p==='wxLamp')circle(X(x),Y(y),3,ink);
    if(['wxLogger','wxRadiometer','wxMast','wxSun','wxScreen','wxGauge','wxBox','ktp'].includes(p))
     circle(X(x),Y(y),6*scale,ink);
    if(p==='wxPlane'){
     g.save();g.translate(X(x),Y(y-wxPlanePivot[1]));g.scale(scale,scale);
     g.transform(.811,.38,-.658,.925,0,0);
     rect(-85,-11,167,22,ink);rect(-79,-32,14,64,ink);rect(-8,-119,33,210,ink);g.restore();
    }
   }
   const labels=top===0?[['↑ Залесье',900,248],['Станция',1170,1120],['Просека',3460,660],['Аэродром',airX+1100,1410]]:
    left===0?[['Приборы',1330,594],['КТП',977,603]]:[['Ангар',airX+550,591],['ВПП 09 / 27',airX+1080,1100],['Сенокос',airX+1680,424]];
   for(const [text,x,y] of labels)label(text,X(x),Y(y),23);
   for(const i of indices){
    const [,u,v]=wxStops[i],x=X(u),y=Y(v);
    targets.push({x,y,i});
    circle(x,y,23,'#f8eaca');circle(x,y,20,'#573826');label(i+1,x,y+1,23,'#ffe5ac');
    if(here===i){g.strokeStyle='#c13b16';g.lineWidth=4;g.beginPath();g.arc(x,y,26,0,TAU);g.stroke()}
   }
   if(BIKE)marker(X(BIKE.x-OX),Y(BIKE.y-OY),'#305d74');
   if(!indices.includes(here))marker(X(R.x-OX),Y(R.y-OY),'#d03212');
   const bar=metres*10*scale;
   rect(left+23,top+h-25,bar,4,ink);
   for(const a of [0,.5,1])rect(left+23+bar*a,top+h-31,3,14,ink);
   label(metres+' м',left+23+bar/2,top+h-50,20);
   rect(left,top,244,43,'#593823');label(title,left+122,top+22,21,'#ffe5ac');
   if(!top)label('С ↑',left+w-59,top+38,23);
   g.restore();
  }
  pane(0,0,1464,360,width/2,height/2,1464/width,'ОБЩИЙ МАРШРУТ',[10],100);
  pane(0,369,554,639,1180,782,.65,'МЕТЕОСТАНЦИЯ',[0,1,9],20);
  pane(563,369,901,639,airX+1175,930,.42,'АЭРОДРОМ',[2,3,4,5,6,7,8],25);
 }
 function close(){
  dialog.close();if(resume&&paused)togglePause();
  $('wxMapBtn').blur();
 }
 function jump(i){
  if(R.foot||R.dm||R.mountReq||R.offReq)return;
  const [,x,y]=wxStops[i];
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
  $('wxNote').textContent=canRide?'Выберите точку на карте или в списке, чтобы переместиться.':
    'Для перемещения сядьте на велосипед. Синий ромб показывает, где он стоит.';
  draw();dialog.showModal();
 }
 for(const [i,[name]] of wxStops.entries()){
  const b=document.createElement('button');b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+name;
  b.onclick=()=>jump(i);nav.appendChild(b);
 }
 map.onclick=e=>{
  const box=map.getBoundingClientRect(),s=Math.min(box.width/map.width,box.height/map.height);
  const x=(e.clientX-box.left-box.width/2)/s+map.width/2,y=(e.clientY-box.top-box.height/2)/s+map.height/2;
  let i=-1,d=34;
  for(const t of targets){
   const r=Math.hypot(t.x-x,t.y-y);
   if(r<d){i=t.i;d=r}
  }
  if(i>=0)jump(i);
 };
 $('wxMapBtn').onclick=open;$('wxClose').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};
 addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)(dialog.open?close:open)();
  }else if(dialog.open)e.stopImmediatePropagation();
 },true);
})();
