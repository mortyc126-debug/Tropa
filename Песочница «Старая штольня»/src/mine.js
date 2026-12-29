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
  const height=portal?89:57+Math.floor(rng()*20);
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
  wearFace(s,ax,ay,rng,height,portal);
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
      s.line(ax+dir*3,96,ax+dir*3,84,[129,77,50],2);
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
  s.outline();return {s,ax:20,ay:21,solids:[[-17,-14,17,0]],boxBase:{l:-17,r:17,depth:14,height:7,shear:0}};
};

PF.tub=()=>{
  const s=new Spr(20,16),iron=[52,44,40];
  for(const x of [5,14]){
    s.ell(x,12,2,2,iron);s.set(x,12,[198,128,69]);
  }
  s.rect(1,10,18,11,iron);
  for(const [x,y] of [[5,4],[8,3],[12,4],[15,5]]){
    s.ell(x,y,2,2,[93,85,80]);s.line(x-1,y-1,x,y-1,[176,167,142]);
  }
  for(let j=0;j<6;j++){
    const d=Math.floor(j/2);
    s.rect(2+d,5+j,17-d,5+j,[158-6*j,79-4*j,42]);
    for(const x of [3+d,10,16-d])s.set(x,5+j,iron);
  }
  s.line(1,4,18,4,iron);s.line(2,5,16,5,[202,115,55]);
  s.outline();return {s,ax:10,ay:14,solids:[[-9,-7,9,1]]};
};

// Pre-render the sleepers and rails below tracks, puddles and riders.
let mineTrack;
function drawMineRails(){
  const w=PLACES.shahty.W;
  if(!w)return;
  drawMineSkirt(w);
  if(!mineTrack){
    const c=document.createElement('canvas'); c.width=240;c.height=100;
    const g=c.getContext('2d'), rng=mulberry(541);
    const dot=(x,y,color,size=1)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),size,size)};
    function point(t,d,color,size){
      const a=Math.min(t,Math.PI/2);
      dot(20+60*(1-Math.cos(a))+60*(t-a)+d*Math.cos(a),8+(60-d)*Math.sin(a),color,size);
    }
    for(let i=0;i<41;i++){
      if(i===18 || i===23)continue;
      for(let d=-6;d<=6;d++)point(i*.095,d,rng()<.5?'#74452e':'#553b2d',2);
    }
    for(const d of [-3,3])for(let i=0;i<244;i++){
      point(i/64,d,'#492d25',2);point(i/64,d,rng()<.6?'#bb7040':'#995636',1);
    }
    mineTrack=c;
  }
  ctx.drawImage(mineTrack,w.ox+490,w.oy+360);
}

PLACES.shahty={
  id:'shahty',name:'Старая штольня',mapAt:[564,1140],mapAnchor:[510,368],
  size:[1500,1050],margin:[240,220],base:'forest',spawn:{x:485,y:419,heading:90},
  trail:{side:['approach']},
  ground:[
    {id:'clearing',mat:'glade',ellipse:[737,504,606,411],rough:.19},
    {id:'yard',mat:'gravel',ellipse:[525,388,254,123],rough:.23},
    {id:'pit',mat:'gravel',ellipse:[977,551,302,210],rough:.19},
    {id:'cut',mat:'gravel',ellipse:[526,669,189,102],rough:.25},
    {id:'pool',mat:'lake',pal:'bay',ellipse:[985,586,117,64],rough:.19},
    {id:'approach',mat:'road',line:[[1325,-20],[1260,121],[1168,189],[997,224],[864,202],[789,248],[770,344],[710,417],[570,417],[485,419]],w:13},
    {id:'loop',mat:'path',line:[[485,419],[387,438],[333,480],[337,550],[430,611],[533,652],[648,651],[773,604],[802,527],[710,417]],w:10},
    {id:'portal-path',mat:'path',line:[[485,419],[484,392],[510,381]],w:8},
    {id:'ridge',mat:'path',line:[[333,480],[245,414],[224,324],[273,242],[412,175],[593,159],[701,189],[789,248]],w:8},
    {id:'ramp',mat:'road',line:[[802,527],[882,482],[995,469],[1127,498],[1191,552],[1171,628],[1103,687],[986,709],[850,695],[773,604]],w:12},
    {id:'haul',mat:'path',line:[[430,611],[359,672],[380,736],[541,812],[757,823],[915,786],[986,709]],w:9},
    {id:'rim',mat:'path',line:[[997,224],[1103,294],[1210,362],[1277,477],[1264,558],[1191,552]],w:8}
  ],
  objects:[
    ...[[331,350,56],[397,301,71],[483,296,88],[569,302,81],[652,318,64],[682,367,51],
      [821,408,52],[875,396,76],[960,382,89],[1050,397,68],[1140,437,62],[1171,475,42],
      [913,325,56],[1003,331,62],[452,563,44],[521,592,72],[608,596,47],[590,765,32],[672,765,36]
    ].map(([x,y,height],i)=>({id:'cut-'+i,p:'strata',x,y,height,seed:127+i})),
    ...[[426,353],[596,359],[510,368]].map(([x,y],i)=>({id:'ledge-'+i,p:'outcrop',portal:i===2,seed:80+i,x,y})),
    ...[[333,397],[406,485],[608,499],[670,399],[833,442],[1126,629],[765,692],[538,708],[316,309],[1084,445]]
      .map(([x,y],i)=>({id:'heap-'+i,p:'outcrop',heap:true,seed:38+i,x,y})),
    ...[[295,363],[365,379],[404,380],[543,389],[620,384],[625,478],[643,509],[527,482],[302,419],[412,511],
      [478,542],[560,612],[454,652],[477,674],[565,693],[630,624],[750,633],[839,555],[829,529],
      [884,444],[985,431],[1034,454],[1165,509],[1136,600],[1080,668],[845,662],[1013,750],[711,711],[355,316],
      [629,291],[1187,683],[1175,412],[831,380],[885,359],[689,518],[281,464],[467,753],[735,444]]
      .map(([x,y],i)=>({id:'chip-'+i,p:'scree',x,y,underRide:true,seed:890+i})),
    // Two work benches, a delivery row and two isolated offcuts.
    ...[[420,690,22,12,10],[447,692,18,11,9],
        [490,715,24,12,10],[523,736,15,12,9],[489,738,12,9,6],
        [602,705,25,11,10],[627,704,12,14,8],
        [1083,463,17,10,7],[738,554,21,13,9]]
      .map(([x,y,width,depth,height],i)=>({id:'block-'+i,p:'cutStone',x,y,width,depth,height,seed:674+i})),
    ...[['pick',572,400],['scrap',397,407],['rope',990,457],['scrap',880,463],['hammer',497,692],['pick',611,683],['scrap',1079,521],['rope',606,460]]
      .map(([kit,x,y],i)=>({id:'tools-'+i,p:'workKit',x,y,kit,seed:324+i,underRide:true})),
    ...[[554,394],[1006,448],[593,677],[622,451]]
      .map(([x,y],i)=>({id:'chest-'+i,p:'toolChest',x,y})),
    {id:'crane',p:'derrick',x:933,y:452},
    {id:'tub',p:'tub',x:588,y:431},
    {id:'timber',p:'sleepers',x:438,y:384},
    {id:'oil',p:'barrels',x:1033,y:511,seed:7},
    {id:'fork',p:'signpost2',left:'ШТОЛЬНЯ',right:'КАРЬЕР',x:678,y:463},
    {id:'back',p:'signpost2',left:'УСТУП',right:'ПАСЕКА',x:819,y:248},
    {id:'seat',p:'bench',x:535,y:149},
    ...[[315,278],[356,262],[440,221],[482,231],[604,239],[648,211],[685,268],[275,392],[282,507],[357,586],
      [673,556],[689,582],[768,470],[797,444],[824,348],[887,282],[930,276],[1068,302],[1080,339],[1145,365],
      [734,738],[705,784],[809,780],[879,743],[1020,770],[1159,726],[1200,687],[1241,640],[676,217],
      [511,551],[386,546],[356,525],[352,622],[310,670],[350,745],[269,450],[313,510],[505,222],[649,562]]
      .map(([x,y],i)=>({id:'pine-'+i,t:i%5===0?'birch':i%4===0?'spruce':'pine',x,y,sz:.82+(i%4)*.11,seed:931+i}))
  ],
  scatter:[{id:'floor',in:'clearing',n:510,seed:462,clear:8,avoid:[[316,300,695,487],[807,370,1203,682],[405,554,664,736]],kinds:[['grass',4],['lowshrub',2],['juniper',1],['mush',1],['branch',1],['fern',1]]}],
  forest:{clearing:'clearing',cell:22,zone:.003,reach:2400,stands:[
    {id:'bor',share:.84,keep:.53,size:1.07,kinds:[['pine',8],['birch',1],['spruce',.6]],underKeep:.48,under:[['juniper',2],['lowshrub',2],['mush',1],['branch',2],['grass',1]]},
    {id:'mixed',share:.16,keep:.48,kinds:[['birch',2],['pine',3],['aspen',1],['rowan',1]],under:[['fern',2],['bush',1],['grass',2],['log',1]]}
  ]},
  npcs:[],
  poi:[
    {id:'portal',name:'Старая штольня',hint:'У входа в штольню осталась вагонетка. Рельсы спускаются к карьеру.',x:510,y:375,r:86},
    {id:'rail',name:'Конец узкоколейки',hint:'Вниз от указателя идёт старая дорога для вывоза камня.',x:698,y:425,r:52},
    {id:'lake',name:'Затопленный карьер',hint:'У воды остался кран. Объехать чашу можно по берегу.',x:943,y:498,r:112},
    {id:'stone',name:'Каменотёсный двор',hint:'На блоках ещё видны следы клиньев.',x:527,y:676,r:91},
    {id:'rest',name:'Верхняя тропа',hint:'За соснами проходит кромка старой выработки.',x:528,y:167,r:57}
  ],
  exits:[{id:'north',road:'approach',x:1315,y:0,to:'Пасека в бору'}]
};
