function muteMineMaster() {
  const gain=SND.master.gain;
  gain.setTargetAtTime(0,SND.ctx.currentTime,.1);
  gain._last=0;
}

// Broken slate faces with a sunlit cap, dark cleavage and patches of lichen.
function mineStone(s,rng,x,y,w,h,moss) {
  const skew=Math.floor(w*(rng()-.5)*.4), shade=rng()*36-18;
  const cut=.55+rng()*.26, phase=rng()*6, seam=.32+rng()*.36;
  for(let j=0;j<h;j++) {
    const v=j/h, bevel=Math.max(0,.27-v,v-.81);
    const chip=h>14 ? Math.round(1.65*Math.sin(j*.38+phase)+.8*Math.sin(.85*j)) : 0;
    const start=Math.floor(x+chip+skew*(1-v)+w*bevel);
    const end=Math.floor(x+chip+skew*(1-v)+w*(1-bevel*.7));
    for(let i=start;i<=end;i++){
      const u=(i-start)/(end-start+1);
      const top=v<.12+.09*u+.035*Math.sin(i*.4+phase);
      const fracture=v-seam-.17*u-.025*Math.sin(i*.6);
      if(h>15 && (j<Math.abs(chip) || (u<.65 && Math.abs(fracture)<.011))){
        if(j>=Math.abs(chip))s.set(i,y+j,[63,57,53]);
        continue;
      }
      const light=top?44:u>cut-.12*v?-28:u<.13+.12*v?16:0;
      const c=85+shade+light-22*v+Math.floor(rng()*17)+(j%7===0?-7:0);
      if (j===0 || i===end || j===h-1) s.set(i,y+j,[58,54,52]);
      else if(top && moss && Math.sin(i*.5+j*.25+phase)+rng()>.06) s.set(i,y+j,[c*.67,c*.72,c*.36]);
      else s.set(i,y+j,[c+4,c+2,c+3]);
    }
  }
}

PF.outcrop=({seed,portal=false,heap=false})=>{
  const rng=mulberry(seed), s=new Spr(118,102), ax=59, ay=96;
  if(heap){
    for(let j=0;j<175;j++){
      const x=rng()*2-1, y=ay-2-rng()*(1-Math.abs(x))*23;
      const w=3+Math.floor(rng()*8);
      mineStone(s,rng,Math.round(ax+x*34-w/2),Math.floor(y)-3,w,3+Math.floor(rng()*6),false);
    }
    return {s,ax,ay,solids:[[-28,-11,28,0],[-16,-18,16,-10]]};
  }
  const height=portal?84:52+Math.floor(rng()*20);
  s.ell(ax,ay-29,46,29,[63,58,56]);
  for(let row=0;row<4;row++){
    for(let x=10;x<103;){
      const w=16+Math.floor(rng()*17);
      const h=Math.round((height-16*Math.abs(x-48)/50)*(1-row*.21)+rng()*8);
      const bottom=ay-Math.floor(rng()*4);
      mineStone(s,rng,x,bottom-h,Math.min(w,108-x),h,rng()>.3);
      x+=w-4;
    }
  }
  for(let j=0;j<65;j++){
    const x=Math.floor(rng()*96)+8;
    mineStone(s,rng,x,ay-4-Math.floor(rng()*10),4+Math.floor(rng()*8),5+Math.floor(rng()*6),rng()<.23);
  }
  if(portal){
    const dark=[36,28,26], iron=[54,50,45], oak=[135,89,51], rim=[197,141,81];
    s.rect(36,51,82,96,dark);
    for(let i=0;i<5;i++){
      const l=39+i*3,r=79-i*3,t=55+i*3;
      s.rect(l,t,r,95-i*2,[17+i,16+i,21+i]);
      s.line(l,t,l,95-i*2,[83-i*12,56-i*8,40-i*5]);
      s.line(l,t,r,t,[70-i*10,48-i*6,33-i*4]);
      s.line(r,t,r,95-i*2,[51,36,32]);
    }
    for(const dir of [-1,1]){
      const x=ax+dir*22;
      s.rect(x-4,50,x+4,95,dark);
      for(let j=-3;j<=3;j++)s.line(x+j,52,x+j,94,j===-3?rim:j%3===0?[100,61,40]:oak);
      s.line(x-2,70,x-2-dir*14,55,oak,5);
      s.line(x-2,70,x-2-dir*14,55,rim);
      for(const y of [59,85]){
        s.rect(x-4,y,x+4,y+3,iron);s.set(x,y+1,[190,163,112]);
      }
      s.line(ax+dir*5,96,ax+dir*3,84,[129,77,50],2);
    }
    for(let j=0;j<2;j++){
      const y=45+j*6;
      s.rect(29,y,89,y+5,dark);s.rect(30,y+1,88,y+4,oak);
      s.line(30,y+1,88,y+1,rim);
      for(let k=0;k<12;k++){const x=31+rng()*52;s.line(x,y+3,x+3,y+3,[106,68,43])}
    }
    // A faded red and ivory barrier, held with two iron bolts.
    for(let i=0;i<37;i++){
      const y=76-Math.floor(i/6);
      s.rect(41+i,y,41+i,y+4,Math.floor(i/6)%2?[216,186,133]:[156,53,31]);
      s.set(41+i,y+5,dark);
    }
    for(const x of [42,76])s.set(x,78-Math.floor((x-41)/6),iron);
  }
  s.outline(.54,.72);
  return {s,ax,ay,solids:[[-46,-41,46,0]]};
};

PF.sleepers=()=>{
  const s=new Spr(40,23),rng=mulberry(73);
  for(let j=0;j<4;j++){
    const x=1+Math.floor(rng()*6),y=j*5+1;
    s.rect(x,y,x+30,y+5,[55,37,29]);
    s.rect(x+1,y,x+29,y+2,[142,96,59]);
    s.line(x+2,y+3,x+28,y+3,[97,65,41]);
    for(let i=0;i<6;i++){
      const a=x+Math.floor(rng()*24);
      s.line(a,y+1,a+4,y+1,[174,129,79]);
    }
    for(const a of [x+6,x+23])s.rect(a,y+1,a+1,y+2,[60,42,33]);
  }
  s.outline();return {s,ax:20,ay:21,solids:[[-15,-10,15,0]]};
};

PF.tub=()=>{
  const s=new Spr(44,34),rng=mulberry(351), iron=[53,43,37];
  for(const x of [11,32]){
    s.ell(x,28,5,5,iron);s.ell(x,28,3,3,[128,75,47]);s.ell(x,28,1,1,iron);
  }
  s.rect(2,22,41,25,iron);
  s.rect(4,6,39,14,[51,36,32]);
  for(let i=0;i<16;i++)mineStone(s,rng,6+Math.floor(rng()*26),2+Math.floor(rng()*5),7,6,false);
  for(let j=0;j<14;j++){
    const dx=Math.floor(j*.33);
    for(let i=3+dx;i<41-dx;i++){
      const c=rng()*26-j;
      s.set(i,9+j,[146+c,68+c,38+c]);
    }
    for(const x of [5+dx,19,34-dx]){
      s.rect(x,9+j,x+2,9+j,iron);
      if(j%8===2)s.set(x+1,9+j,[209,147,86]);
    }
  }
  s.rect(2,8,41,10,iron);s.line(2,8,41,8,[193,123,73]);
  s.outline();return {s,ax:22,ay:32,solids:[[-18,-12,18,0]]};
};

// Pre-render the sleepers and rails below tracks, puddles and riders.
let mineTrack;
function drawMineRails(){
  const w=PLACES.shahty.W;
  if(!w)return;
  if(!mineTrack){
    const c=document.createElement('canvas'); c.width=196;c.height=100;
    const g=c.getContext('2d'), rng=mulberry(541);
    const dot=(x,y,color,size=1)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),size,size)};
    function point(t,d,color,size){
      const a=Math.min(t,Math.PI/2);
      dot(20+60*(1-Math.cos(a))+60*(t-a)+d*Math.cos(a),8+(60-d)*Math.sin(a),color,size);
    }
    for(let i=0;i<25;i++){
      if(i===18 || i===23)continue;
      for(let d=-10;d<=10;d++)point(i*.13,d,rng()<.5?'#74452e':'#553b2d',3);
    }
    for(const d of [-5,5])for(let i=0;i<191;i++){
      point(i/64,d,'#492d25',2);point(i/64,d,rng()<.6?'#bb7040':'#995636',1);
    }
    mineTrack=c;
  }
  ctx.drawImage(mineTrack,w.ox+490,w.oy+360);
}

PLACES.shahty={
  id:'shahty',name:'Старая штольня',mapAt:[564,1140],mapAnchor:[510,368],
  size:[1000,800],margin:[240,220],base:'forest',spawn:{x:459,y:416,heading:90},
  trail:{side:['approach']},
  ground:[
    {id:'clearing',mat:'glade',ellipse:[504,399,243,156],rough:.26},
    {id:'yard',mat:'trodden',ellipse:[516,397,173,85],rough:.2},
    {id:'approach',mat:'road',line:[[855,-20],[786,90],[738,226],[768,324],[722,423],[683,483],[548,510],[394,492],[345,432],[391,416],[452,416]],w:13},
    {id:'loop',mat:'path',line:[[452,416],[504,416],[563,396],[646,395],[680,430],[652,475],[579,484],[493,466],[452,416]],w:9},
    {id:'portal-path',mat:'path',line:[[452,416],[473,390],[510,381]],w:8},
    {id:'ridge',mat:'path',line:[[345,432],[320,368],[358,287],[475,248],[612,258],[670,308],[646,395]],w:7}
  ],
  objects:[
    ...[[426,353],[596,359],[510,368]].map(([x,y],i)=>({id:'ledge-'+i,p:'outcrop',portal:i===2,seed:80+i,x,y})),
    ...[[389,391],[419,465],[566,463],[607,379]].map(([x,y],i)=>({id:'heap-'+i,p:'outcrop',heap:true,seed:38+i,x,y})),
    {id:'tub',p:'tub',x:601,y:433},
    {id:'timber',p:'sleepers',x:450,y:376,seed:37},
    {id:'oil',p:'barrels',x:561,y:377,seed:7},
    {id:'fork',p:'signpost2',left:'ПАСЕКА 3',right:'ШТОЛЬНЯ',x:416,y:403},
    {id:'seat',p:'bench',x:528,y:240},
    ...[[357,352],[392,310],[437,299],[492,290],[550,304],[606,294],[644,325],[367,477],[475,527],[614,517],[697,399],[335,311]].map(([x,y],i)=>({id:'pine-'+i,t:i%4===0?'birch':'pine',x,y,sz:1,seed:931+i}))
  ],
  scatter:[{id:'floor',in:'clearing',n:95,seed:462,clear:7,avoid:[[366,305,665,484]],kinds:[['grass',4],['lowshrub',2],['juniper',1],['mush',1],['branch',1],['fern',1]]}],
  forest:{clearing:'clearing',cell:22,zone:.003,reach:2400,stands:[
    {id:'bor',share:.84,keep:.53,size:1.07,kinds:[['pine',8],['birch',1],['spruce',.6]],underKeep:.48,under:[['juniper',2],['lowshrub',2],['mush',1],['branch',2],['grass',1]]},
    {id:'mixed',share:.16,keep:.48,kinds:[['birch',2],['pine',3],['aspen',1],['rowan',1]],under:[['fern',2],['bush',1],['grass',2],['log',1]]}
  ]},
  npcs:[],
  poi:[
    {id:'portal',name:'Старая штольня',hint:'Вход заколочен. Рельсы уходят вправо к вагонетке.',x:510,y:375,r:75},
    {id:'rail',name:'Узкоколейка',hint:'За отвалом тропа поворачивает обратно к пасеке.',x:603,y:432,r:44},
    {id:'rest',name:'Верхняя тропа',hint:'За соснами виден край каменного уступа.',x:528,y:245,r:40}
  ],
  exits:[{id:'north',x:850,y:0,to:'Пасека в бору',km:3}]
};
