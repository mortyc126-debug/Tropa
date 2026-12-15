// Local coordinates. mapAt is the Borovoe marker in karta-tropy.
PF.hive = ({paint,seed}) => {
  const [sprite] = t3sprite(() => {
    const m=T3(), wood=[108,73,43], rim=[202,181,137], tin=[139,151,145];
    m.seed=seed;
    for (const x of [-5,4]) t3box(m,x,0,0,x+1.6,9,4,wood);
    t3box(m,-7,-1,3,7,10,4.5,wood);
    for(let i=0;i<2;i++) {
      const z=4.5+i*6;
      t3box(m,-6.5,0,z,6.5,10,z+5.4,paint,{tex:fvBoards(paint,3,seed+i)});
      t3box(m,-6.6,-.2,z+5.4,6.6,10,z+6,rim);
      t3box(m,-1.7,-.7,z+3,1.7,0,z+4,wood);
    }
    t3box(m,-3,-.6,5,3,0,6,[43,33,23]);
    t3box(m,-4,-3,4,4,0,5,rim);
    t3box(m,-7.5,-1,16.5,7.5,11,18,wood);
    t3box(m,-8,-1.6,18,8,11.6,19,tin);
    if(seed%3===0) t3box(m,-3,3,19,3,6,21,[151,83,54]);
    return m;
  },[0]);
  return {...sprite,solids:[[-7,-10,7,1]].map(t3w)};
};

// The apiary has its own gable-end house. Keep the house tag for birds and
// ambient behaviour. Other houses still use the standard prefab.
const woodlandHouse = PF.house;
PF.house = (opt={}) => opt.apiary ? keeperHouse() : woodlandHouse(opt);

function keeperHouse() {
  const cream=[237,210,157], teal=[54,127,122], dark=[69,47,37], wood=[165,102,54];
  const roof=[128,62,43], brass=[244,171,58], glass=[54,76,80];
  const windows=[-14,14];
  const [sprite]=t3sprite(()=>{
    const m=T3(); m.seed=47;
    const box=(...args)=>t3box(m,...args), line=(a,b,c)=>t3line(m,a,b,c);
    const panel=(points,col,opt={})=>t3face(m,points,col,null,{both:true,...opt});
    box(-26,0,0,26,34,4,[102,95,84]);
    box(-25,0,4,25,34,29,wood,{tex:fvLogs(wood,3,47)});
    for (const n of [0,34]) panel([[-25,n,29],[25,n,29],[0,n,54]],wood,{tex:fvBoards(wood,3,8)});
    // Slate-red wooden shingles and paired carved verge boards.
    const shingle=fvShingle(roof,32);
    for(const side of [-1,1]){
      const x=side*29;
      panel([[0,-3,56],[x,-3,26],[x,37,26],[0,37,56]],roof,
        {tex:(u,n,z)=>shingle(n,Math.abs(u)*1.5,z)});
      panel([[0,-3.3,56],[x,-3.3,26],[x,-3.3,23],[0,-3.3,53]],teal);
      line([0,-3.8,56],[x,-3.8,26],cream);
      for(let i=3;i<27;i+=3) box(side*i-.6,-4,50-i,side*i+.6,-3,53-i,cream);
      box(side*24-1,-1,3,side*24+1,1,29,teal);
    }
    box(-1,-4,55,1,38,57,dark);
    box(11,19,37,17,25,56,[153,80,54],{tex:(x,n,z)=>Math.floor(z)%3?[159,86,57]:[103,71,57]});
    box(10,18,56,18,26,58,[64,59,57]);
    // The amber six-sided loft window echoes a honeycomb.
    for(const [rad,n,c] of [[7,-.5,cream],[5.6,-1,teal],[4.3,-1.5,brass]]){
      panel(Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3)*rad,n,39+Math.sin(i*Math.PI/3)*rad]),c);
    }
    line([0,-2,35],[0,-2,43],dark);
    line([-4,-2,39],[4,-2,39],dark);
    for(const x of windows){
      box(x-6,-1,9,x+6,0,23,cream);
      box(x-4,-1.5,11,x+4,-1,21,glass);
      line([x,-2,11],[x,-2,21],cream);
      line([x-4,-2,17],[x+4,-2,17],cream);
      for(const side of [-1,1]){
        const u=x+side*7.5;
        box(u-1.6,-1.6,10,u+1.6,-.5,22,teal);
        for(const z of [12,20]) line([u-1,-2,z],[u+1,-2,z],dark);
      }
      box(x-6,-4,7,x+6,-1,10,teal);
      for(let j=0;j<12;j++) m.dots.push([[x-5+j,-3,10+h2(j,x,11)*3],j%2?brass:[178,52,34]]);
    }
    box(-5,-1,3,5,0,23,dark);
    box(-4,-2,3,4,-1,22,teal,{tex:fvBoards(teal,2,43)});
    box(2,-2.5,12,3,-2,13,brass);
    for(let i=0;i<4;i++) box(-9,-14+i*3,0,9,-11+i*3,i+1,wood);
    for(const x of [-8,8]) box(x-1,-9,3,x+1,-7,26,teal);
    panel([[-11,-11,25],[11,-11,25],[11,0,31],[-11,0,31]],roof,{tex:fvBoards(roof,3,12)});
    box(-11,-11,23,11,-10,25,cream);
    // A side drying rack with spare honey frames.
    for(const x of [26,39]) box(x,1,0,x+1.5,3,20,dark);
    panel([[24,-1,24],[43,-1,18],[43,24,18],[24,24,24]],teal,{tex:fvBoards(teal,4,13)});
    for(let i=0;i<3;i++){
      const x=27+i*4;
      box(x,2,5,x+3.5,6,14,wood);
      box(x+.6,1.7,6,x+2.9,2,13,brass);
    }
    return m;
  },[0]);
  return {...sprite,solids:[[-26,-34,26,0],[-9,0,9,14],[26,-23,41,0]].map(t3w),
    smoke:[t3p([14,22,58])],drip:[[-30,-23,28,-23,26]],
    wins:windows.map(x=>({x0:x-4,y0:-20,x1:x+4,y1:-10,cx:x,cz:-15})),
    lights:windows.map((x,win)=>({x,y:-15,r:17,c:'255,194,97',k:'window',a:.65,win}))};
}

// Jars and canopy share one depth buffer. The front lip lies at screen y=-20,
// leaving clear space above even the tallest lid.
PF.honey = () => {
  const [sprite]=t3sprite(()=>{
    const m=T3(), oak=[131,83,47], trim=[235,201,133], green=[59,108,94];
    for(const x of [-20,19]) {
      t3box(m,x,0,0,x+2,2,26,oak);
      t3box(m,x,13,0,x+2,15,29,oak);
    }
    t3box(m,-16,0,0,16,8,8,green,{tex:fvBoards(green,4,9)});
    t3box(m,-17,-1,8,17,9,9,trim);
    for(let i=0;i<6;i++){
      const x=-13+i*5, n=2, h=i%3===0?12.5:14;
      t3cyl(m,x,n,2,9,h,i%2?[221,106,12]:[131,56,17]);
      t3cyl(m,x,n,2,h,h+1,trim);
      t3box(m,x-1,n-2,10,x+1,n-1,11,[255,230,174]);
    }
    for(let i=0;i<11;i++){
      const x=-22+i*4,c=i%2?trim:green;
      t3face(m,[[x,-3,26],[x+4,-3,26],[x+4,17,31],[x,17,31]],c,null,{both:true});
      t3box(m,x,-3,23,x+4,-2,26,c);
    }
    return m;
  },[0]);
  return {...sprite,solids:[[-21,-15,21,1]].map(t3w),drip:[[-23,-23,21,-23,26]]};
};

// Small clumps of late asters and goldenrod. They never block the bicycle.
PF.aster = ({seed}) => {
  const s=new Spr(28,16), rng=mulberry(seed);
  const petals=seed%3 ? [194,142,184] : [235,164,45];
  for(let i=0;i<32;i++){
    const x=2+Math.floor(rng()*24), y=11+Math.floor(rng()*4);
    const top=y-2-Math.floor(rng()*8), lean=Math.round(rng()*4)-2;
    s.line(x,y,x+lean,top,i%2?[83,94,43]:[102,109,47]);
    s.set(x+lean-1,top,petals); s.set(x+lean+1,top,petals);
    s.set(x+lean,top-1,petals); s.set(x+lean,top,[255,213,101]);
  }
  return {s,ax:14,ay:13,solids:[]};
};

const hivePaint=[[88,151,158],[213,155,60],[132,159,99],[184,98,67],[121,147,178],[219,187,115]];
const apiaryHives = Array.from({length:12},(_,i)=>({
  id:'hive-'+(i+1),p:'hive',seed:123+i,paint:hivePaint[(i+(i>=6?2:0))%6],
  x:396+(i%6)*33+(i>=6?7:0), y:(i<6?362:459)+[0,2,-1,1,-2,0][i%6]
}));
function drawApiaryBees() {
  const place=PLACES.borovoe.W;
  if (!place || LT.day<.5 || WX.rain>.15) return;
  for (const hive of apiaryHives) {
    const x=place.ox+hive.x, y=place.oy+hive.y;
    if (x<CAM.x-22 || x>CAM.x+W+22 || y<CAM.y-18 || y>CAM.y+H+30) continue;
    for(let i=0;i<3;i++){
      const a=t*(1.8+i*.31)+hive.seed*7+i*2, r=6+5*Math.sin(a*.53);
      const px=Math.round(x+Math.cos(a)*r), py=Math.round(y-5+Math.sin(a*1.7)*r*.62);
      ctx.fillStyle='#553319'; ctx.fillRect(px,py,2,1);
      ctx.fillStyle='#ffd05a'; ctx.fillRect(px,py,1,1);
      if(Math.sin(a*9)>0){ctx.fillStyle='#ffefd2';ctx.fillRect(px+1,py-1,1,1)}
    }
  }
}

PLACES.borovoe={
  id:'borovoe',name:'Пасека в бору',mapAt:[828,891],mapAnchor:[510,402],
  size:[1000,800],margin:[240,220],base:'forest',spawn:{x:379,y:402,heading:90},
  trail:{side:['road-n','road-s']},
  ground:[
    {id:'clearing',mat:'glade',ellipse:[510,398,278,180],rough:.28},
    {id:'yard',mat:'trodden',ellipse:[617,341,68,34],rough:.32},
    {id:'honey-yard',mat:'trodden',ellipse:[611,456,48,29],rough:.28},
    {id:'road-n',mat:'road',line:[[747,-20],[676,111],[463,163],[301,249],[284,402]],w:12},
    {id:'road-s',mat:'road',line:[[284,402],[252,516],[140,645],[64,823]],w:12},
    {id:'lane',mat:'road',line:[[284,402],[360,402],[500,402],[654,402],[731,400]],w:11},
    {id:'loop',mat:'path',line:[[284,402],[305,491],[399,559],[579,567],[701,502],[731,400],[719,280],[644,233],[526,220],[382,236],[301,249],[270,328],[284,402]],w:8},
    {id:'porch',mat:'path',line:[[617,346],[635,372],[650,402],[622,426]],w:6},
    {id:'well-walk',mat:'path',line:[[363,402],[356,356],[383,319],[412,308],[548,306],[560,318],[567,335],[596,350]],w:4.5},
    {id:'south-walk',mat:'path',line:[[355,402],[365,476],[436,493],[537,490],[620,468],[654,501],[660,517]],w:5}
  ],
  objects:[
    ...apiaryHives,
    ...[[398,380],[437,378],[537,378],[546,379],[411,433],[426,435],[527,434],[561,438],[576,342],[650,346],[593,480],[365,345],[422,327],[479,326],[557,480],[452,474]].map(([x,y],i)=>({id:'aster-'+i,p:'aster',underRide:true,seed:345+i,x,y})),
    {id:'cabin',p:'house',apiary:true,x:615,y:321,w:52,d:34,h:29,seed:47},
    {id:'well',p:'well',x:426,y:298,seed:4},
    {id:'wood',p:'logpile',x:515,y:293,seed:39},
    {id:'honey',p:'honey',x:610,y:467},
    {id:'barrels',p:'barrels',x:653,y:463,seed:8},
    {id:'cart',p:'cart',x:482,y:531,seed:4},
    {id:'seat',p:'bench',x:341,y:473},
    {id:'fork',p:'signpost2',x:313,y:373,left:'МЕЛЬНИЦА 3,3',right:'ПАСЕКА'},
    {id:'fence-n',p:'fence',axis:'x',x:345,y:282,len:143,seed:7},
    {id:'fence-w',p:'fence',axis:'n',x:345,y:367,len:85,seed:4},
    {id:'fence-s',p:'fence',axis:'x',x:382,y:508,len:210,seed:13},
    {id:'fence-se',p:'fence',axis:'x',x:592,y:508,len:38,seed:17},
    {id:'fence-e',p:'fence',axis:'n',x:674,y:373,len:78,seed:22},
    {id:'fence-ne',p:'fence',axis:'x',x:542,y:276,len:132,seed:24},
    ...[[331,347],[381,311],[455,285],[486,279],[545,290],[687,319],[685,454],[674,551],[352,509],[320,454],[244,302],[704,347]].map(([x,y],i)=>({id:'pine-'+i,t:i%4===1?'birch':'pine',x,y,sz:1,seed:542+i})),
  ],
  scatter:[{id:'floor',in:'clearing',n:104,seed:751,clear:6,avoid:[[355,335,668,477],[573,286,667,349]],kinds:[['grass',4],['lowshrub',2],['juniper',1],['mush',1],['branch',1],['fern',1]]}],
  forest:{clearing:'clearing',cell:22,zone:.003,reach:2400,stands:[
    {id:'bor',share:.84,keep:.53,size:1.07,kinds:[['pine',8],['birch',1],['spruce',.6]],underKeep:.48,under:[['juniper',2],['lowshrub',2],['mush',1],['branch',2],['grass',1]]},
    {id:'mixed',share:.16,keep:.48,kinds:[['birch',2],['pine',3],['aspen',1],['rowan',1]],under:[['fern',2],['bush',1],['grass',2],['log',1]]}
  ]},
  npcs:[{id:'beekeeper',look:{id:'beekeeper',sex:'m',age:'old',h:17,build:1.08,skin:1,hair:[185,180,164],cut:'short',beard:[218,211,193],hat:'cap',hatCol:[189,157,99],top:[217,208,166],topKind:'jacket',legs:[83,94,83],boots:[63,45,33]},
    route:[[599,345,12,180],[586,372,0],[553,380,10,0],[405,380,12,0],[380,395,0],[380,476,0],[405,476,10,0],[560,478,12,0],[582,440,0],[631,424,0],[633,374,0]]}],
  poi:[
    {id:'hives',name:'Пасека в бору',hint:'За синими ульями тропинка ведёт к колодцу.',x:435,y:402,r:75},
    {id:'home',name:'Дом пасечника',hint:'От крыльца можно объехать поляну по лесной тропе.',x:618,y:347,r:40},
    {id:'jars',name:'Медовый прилавок',hint:'Под навесом стоят банки последнего сбора.',x:611,y:478,r:40},
    {id:'water',name:'Колодец',hint:'За изгородью начинается старый сосняк.',x:424,y:312,r:30}
  ],
  exits:[{id:'north',x:737,y:0,to:'Мельница',km:3.3,road:'road-n'},{id:'south',x:74,y:800,to:'Старая штольня',km:3,road:'road-s'}]
};
