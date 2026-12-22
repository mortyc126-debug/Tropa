function nearTower(){return Math.hypot(R.x-OX-1040,R.y-OY-345)<120}
(()=>{
 const sky=document.createElement('dialog');
 sky.id='mtSky';
 sky.setAttribute('aria-label','Панорама с пожарной вышки');
 sky.innerHTML=`<style>
 #mtSky{margin:auto;padding:0;background:#211d19;border:2px solid #8a6743;width:min(96vw,154dvh);font:14px var(--pixel);color:#f3dbb3}
 #mtSky::backdrop{background:#100f0ceb}
 #mtSky canvas{display:block;width:100%;height:auto;image-rendering:pixelated;cursor:grab;touch-action:none}
 #mtSky footer{display:flex;align-items:center;gap:12px;padding:8px 12px;flex-wrap:wrap}
 #mtSky span{flex:1;text-align:center;letter-spacing:1px}
 #mtSky button{font:inherit;color:inherit;background:#322618;border:1px solid #7e6043;padding:6px 12px}
 </style><canvas width="480" height="270" aria-label="Осенний лес и залив. Тяните в сторону, чтобы осмотреться."></canvas>
 <footer><button id="mtL" aria-label="Налево">←</button><span></span><button id="mtR" aria-label="Направо">→</button><button id="mtBack">Спуститься · Esc</button></footer>`;
 document.body.appendChild(sky);
 const canvas=sky.querySelector('canvas'),g=canvas.getContext('2d');
 const world=document.createElement('canvas'),p=world.getContext('2d');
 world.width=1200;world.height=270;
 let pan=360,target=360,resume=false,drag=null,raf,last;
 // Render the far view only when the gallery opens. The valley is a painted
 // interpretation of the map, independent of streamed ground chunks.
 function paint(){
  const r=mulberry(488),night=LT.dark,over=WX.rain*.48,red=LT.warm;
  const tone=([a,b,c])=>'rgb('+[a*(1-night*.83)+red*25-over*66,b*(1-night*.75)+red*4-over*35,c*(1-night*.56)-red*14+night*12].map(Math.round).join(',')+')';
  function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(x|0,y|0,w|0,h|0)}
  for(let y=0;y<129;y++)rect(0,y,1200,1,tone(cmix([100,157,187],[255,222,167],smst(y/117))));
  if(night>.6)for(let i=0;i<320;i++)rect(r()*1200,r()*94,1,1,'#eedbb7a6');
  const sun=night>.5?'#fff5d5':'#fff4c2';
  for(let j=-13;j<=13;j++){
   const w=Math.sqrt(170-j*j)|0;
   rect(690-w,53+j,w*2,1,sun);
  }
  for(let i=0;i<36;i++){
   const x=r()*1200,y=14+r()*70;
   for(let j=0;j<20;j++){
    const u=(r()-.5)*122,h=2+r()*13*(1-Math.abs(u)/64);
    rect(x+u,y-h,8+r()*36,h,tone([229,211,183]));
   }
  }
  for(let j=0;j<5;j++){
   const c=tone(cmix([177,166,151],[70,100,98],j/4));
   for(let x=0;x<1200;x++){
    const y=68+12*j+vn(x*.008,j,137)*22+vn(x*.047,j,302)*6+Math.sin(.022*x+j*2)*4;
    rect(x,y-r()*j,1,80,c);
   }
  }
  for(let y=132;y<210;y++){
   const base=cmix([166,187,172],[69,123,136],(y-132)/78);
   rect(0,y,1200,1,tone(base));
   for(let k=0;k<52;k++)rect(r()*1200,y,2+r()*14,1,tone(cmul(base,.89+r()*.21)));
   rect(685+Math.sin(y)*9-r()*20,y,4+r()*22,1,tone([247,219,156]));
  }
  function tree(x,y,h,col,fir){
   const shade=tone(cmul(col,.62)),light=tone(cmul(col,1.22)),mid=tone(col);
   rect(x-h*.024,y-h*.74,1+h*.048,h*.74,shade);
   if(!fir){
    // Several staggered clusters per broadleaf crown.
    for(let k=0;k<8;k++){
     const a=k*2.4,rad=h*(.12+r()*.1),cx=x+Math.sin(a)*h*.18,cy=y-h*(.57+Math.cos(a)*.21);
     for(let j=-Math.floor(rad);j<=rad;j++){
      const w=1+Math.sqrt(rad*rad-j*j)*(.79+r()*.36);
      rect(cx-w,cy+j,2*w,1,shade);
      rect(cx-w,cy+j,w*1.62,1,j<0?mid:shade);
      if(r()<.65)rect(cx-w+r()*w,cy+j,1+r()*w,1,j<0?light:mid);
     }
    }
    return;
   }
   for(let j=0;j<h*.88;j++){
    const w=1+j*.31*(.65+(j%5)/10)*(.77+r()*.4);
    rect(x-w,y-h+j,2*w,1,shade);
    rect(x-w+r()*w*.36,y-h+j,w*1.18,1,mid);
    if(r()<.7)rect(x-w,y-h+j,1+r()*w*.44,1,light);
   }
  }
  const ochre=[[183,98,40],[202,136,51],[167,59,32],[215,164,54],[114,119,51]];
  // Two overlapping peninsulas and an island with reflections.
  for(const [x0,span,y0] of [[-80,602,154],[857,412,158],[535,88,164]]){
   for(let x=x0;x<x0+span;x++){
    const d=Math.sin((x-x0)/span*Math.PI),y=y0+4*vn(x*.06,y0,99);
    rect(x,y-11*d,1,12*d+1,tone([86,91,57]));
    if(r()<.51)tree(x+r()*12-6,y-4*d,3+d*(8+r()*10),r()<.4?ochre[Math.abs(x%5)]:[61,91,71],r()<.8);
    rect(x,y+1,1,r()*6*d,tone([99,130,114]));
   }
  }
  // A fishing hamlet and its pier across the water.
  for(const [x,y,w] of [[292,150,15],[352,153,13],[391,154,9],[410,154,11],[434,152,8],[938,155,14],[991,158,10]]){
   rect(x,y-w*.5,w,w*.6,tone([158,105,66]));
   for(let j=0;j<=w*.4;j++)rect(x-1+j,y-w*.5-j,w+3-2*j,1,tone([96,52,35]));
   rect(x+2,y-4,2,2,night>.35?'#ffca76':tone([57,54,44]));
  }
  rect(396,159,27,2,tone([98,74,47]));
  for(let i=0;i<4;i++)rect(398+i*7,158,1,7,tone([65,56,39]));
  // Paint complete ridges first. Vary tree depth across the slope to break up rows.
  for(let j=0;j<5;j++){
   const height=x=>205+j*17-27*vn(x*.006,j,337)+Math.sin(x*.013+j)*7;
   for(let x=0;x<1200;x++)rect(x,height(x),1,120,tone([62,76,45]));
   for(let i=0;i<575;i++){
    const x=r()*1200,y=height(x)+r()*16;
    const fir=vn(x*.018,j,16)+r()*.47>.67;
    const c=fir?[47,78,59]:ochre[Math.floor(vn(x*.04,j,25)*14)%5];
    tree(x,y,10+j*3+r()*(8+j*4),cmul(c,.75+r()*.42),fir);
   }
  }
  for(let i=0;i<43;i++){
   const x=r()*1200;
   if(Math.abs(x-599)>130)tree(x,277,49+r()*82,[32,55,47],true);
  }
  // Timber frame and iron fasteners on the near handrail.
  for(const y of [0,248]){
   rect(0,y,1200,22,tone([62,41,26]));
   rect(0,y+1,1200,4,tone([160,103,54]));
   for(let i=0;i<480;i++)rect(r()*1200,y+5+r()*16,3+r()*24,1,tone(r()<.5?[87,51,31]:[47,32,25]));
  }
  for(let x=180;x<1200;x+=277){
   rect(x,0,14,270,tone([67,42,27]));rect(x,0,3,270,tone([124,74,40]));
   for(let j=0;j<46;j++)rect(x+3+r()*11,r()*270,1,r()*18,tone([49,32,24]));
   for(const y of [9,241]){
    rect(x-2,y,18,8,tone([49,49,44]));
    for(const k of [1,9])rect(x+k,y+2,3,3,tone([145,134,106]));
   }
  }
 }
 function update(now){
  if(!sky.open)return;
  pan+=(target-pan)*Math.min(1,(now-last)*.012);last=now;
  const x=Math.round(pan);
  g.drawImage(world,x,0,480,270,0,0,480,270);
  for(let i=0;i<6;i++){
   const u=Math.floor((now*.009+i*12)%1130)-x,v=Math.floor(84+Math.sin(now*.001+i)*2+Math.abs(i-3)*3);
   if((u+x-180+277)%277<18)continue;
   g.fillStyle='#372f29';g.fillRect(u,v,2,1);
   const dy=Math.sin(now*.005+i)>0?-1:1;
   g.fillRect(u-2,v+dy,2,1);g.fillRect(u+2,v+dy,2,1);
  }
  const angle=282+Math.round(x/720*104);
  sky.querySelector('span').textContent=(angle<293?'З':angle<338?'СЗ':angle<383?'С':'СВ')+' · '+String(angle%360).padStart(3,'0')+'°';
  raf=requestAnimationFrame(update);
 }
 function open(){
  if(!nearTower()||sky.open||$('mtSurvey').open||!$('loading').hidden||INTRO.on||!$('heroPick').hidden)return;
  resume=!paused;if(resume)togglePause();
  KEYS.clear();STICK.on=false;elStick.hidden=true;
  paint();sky.showModal();last=performance.now();update(last);
 }
 function close(){
  cancelAnimationFrame(raf);drag=null;sky.close();
  if(resume&&paused)togglePause();
  $('mtView').blur();
 }
 const move=step=>{target=clamp(target+step,0,720)};
 $('mtView').onclick=open;$('mtBack').onclick=close;
 $('mtL').onclick=()=>move(-100);$('mtR').onclick=()=>move(100);
 sky.oncancel=e=>{e.preventDefault();close()};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,pan]};
 canvas.onpointermove=e=>{if(drag)target=clamp(drag[1]+(drag[0]-e.clientX)*480/canvas.clientWidth,0,720)};
 canvas.onlostpointercapture=()=>{drag=null};
 addEventListener('keydown',e=>{
  if(sky.open){
   e.stopImmediatePropagation();
   if(e.code==='Escape'||e.code==='KeyV'){e.preventDefault();if(!e.repeat)close()}
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();move(e.code==='ArrowLeft'?-36:36)}
  }else if(e.code==='KeyV'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat)open();
 },true);
})();
