// Local coordinates. mapAt is the Borovoe marker in karta-tropy.
PF.hive = ({paint,seed}) => {
  const [sprite] = t3sprite(() => {
    const m=T3(),wood=[101,73,46],rim=[161,129,86],tin=[125,137,129];
    const top=seed%4===0?10:seed%4===1?8:9;
    const faded=cmix(paint,[156,141,108],.26);
    const boards=(x,n,z)=>{
      const grain=h2(Math.floor((x+n)*.58),Math.floor(z),seed);
      const worn=vn((x+n)*.38,z*.57,seed)+.18*grain;
      if(worn>.81||z<4&&grain<.33)return cmul(wood,.91+grain*.48);
      return cmul(faded,(.83+.25*grain)*(Math.floor(z)===6?.79:1));
    };
    m.seed=seed;
    for(const x of [-3.6,2.1])t3box(m,x,.1,0,x+1.6,6,2.8,wood);
    t3box(m,-4.7,-.4,2,4.7,6.6,3,wood);
    t3box(m,-4.3,0,3,4.3,6.5,top,paint,{tex:boards});
    t3box(m,-2,-.55,3.3,2,0,4.2,[48,31,20]);
    t3box(m,-2.8,-1.7,2.8,2.8,0,3.3,rim);
    t3box(m,-4.8,-.4,top,4.8,7,top+1,wood);
    t3box(m,-5,-.7,top+1,5,7.3,top+2,tin,{tex:(x,n,z)=>
      vn(x*.33,n*.3,seed+7)>.69?[129,82,53]:cmul(tin,.8+.32*h2(x,n,seed))});
    if(seed%3===0)t3box(m,-2,2,top+2,1.8,4,top+3,[130,82,56]);
    if(seed%4===2)t3box(m,2,-.4,5,4,0,8,rim);
    return m;
  },[0]);
  return {...sprite,solids:[[-4.5,-6.5,4.5,.7]].map(t3w)};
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
    const m=T3(), oak=[120,80,48], trim=[201,175,125], green=[67,99,81];
    for(const x of [-20,19]) {
      t3box(m,x,0,0,x+2,2,26,oak);
      t3box(m,x,13,0,x+2,15,29,oak);
    }
    t3box(m,-16,0,0,16,8,8,green,{tex:fvBoards(green,4,9)});
    t3box(m,-17,-1,8,17,9,9,trim);
    // Buckwheat, linden and creamed honey. A folded cloth and beeswax
    // candles leave open counter space in front of the rack of comb.
    const linen=[205,183,140],wax=[220,165,65],amber=[179,94,23];
    const jar=(x,n,r,h,col,lid,label)=>{
      t3cyl(m,x,n,r,9,h-.9,col);
      t3cyl(m,x,n,r*.76,h-.9,h,cmul(col,.85));
      t3cyl(m,x,n,r*.88,h,h+.8,lid);
      if(label)t3box(m,x-r*.68,n-r-.1,10.1,x+r*.68,n-r+.4,11.6,linen);
      t3line(m,[x-r*.6,n-r,10],[x-r*.6,n-r,h-1],[249,208,129]);
    };
    jar(-13,2.6,2.55,15.5,[119,56,22],linen,true);
    t3cyl(m,-13,2.6,2.6,14.4,15.6,linen);
    t3cyl(m,-13,2.6,2.65,14.4,14.9,[124,60,37]);
    jar(-8.1,1.7,1.7,12.4,wax,[125,54,34],false);
    jar(-4,3.7,2.05,14.4,amber,[116,124,105],true);
    jar(1,1.6,2.15,12,[213,168,95],linen,false);
    t3box(m,5,4,9,14,5,14.6,oak);
    t3box(m,6,3.8,10,13,4,13.8,wax,{tex:(x,n,z)=>h2(x,z,81)<.47?amber:wax});
    for(const x of [6,8,10]){
      const z=x===8?14:12.5;
      t3cyl(m,x,1,.76,9,z,wax);
      t3line(m,[x,1,z],[x,1,z+1],oak);
    }
    t3box(m,12,-.9,9,16,2,9.5,linen);
    t3box(m,12,-1.4,5,16,-1,9.5,linen);
    t3line(m,[12,-1.6,6],[16,-1.6,6],[134,65,41]);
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
// Draw and pollinate exactly the same flower heads, including the outer stems.
function apiaryBlooms(seed){
  const r=mulberry(seed),gold=seed%3===0;
  return Array.from({length:11+seed%9},()=>{
    const x=4+Math.floor(r()*20),y=11+Math.floor(r()*4);
    return {x,y,tip:x+Math.round(r()*4)-2,top:y-3-Math.floor(r()*(gold?7:5)),gold};
  });
}
PF.aster = ({seed}) => {
  const s=new Spr(28,16);
  const heads=apiaryBlooms(seed);
  for(const {x,y,tip,top} of heads){
    s.line(x,y,tip,top,x%2?[83,94,43]:[102,109,47]);
    s.line(x,y-2,x+(x%2?2:-2),y-3,[117,116,54]);
  }
  for(const {tip:x,top:y,gold} of heads){
    if(gold){
      s.line(x-1,y+1,x+1,y-1,[194,135,44]);
      s.set(x,y-1,[231,183,70]); s.set(x+1,y+1,[213,156,52]);
    }else{
      const petal=x%2?[178,135,166]:[162,128,172];
      s.set(x-1,y,petal); s.set(x+1,y,petal);
      s.set(x,y-1,[211,167,191]); s.set(x,y,[237,189,76]);
    }
  }
  return {s,ax:14,ay:13,solids:[]};
};

const hivePaint=[[88,151,158],[213,155,60],[132,159,99],[184,98,67],[121,147,178],[219,187,115]];
// Small family groups, with the keeper's walk left open between them.
const apiaryHives = [
  [401,359],[427,341],[462,366],[502,349],[535,361],[548,334],
  [405,448],[431,462],[474,436],[498,451],[533,463],[551,446]
].map(([x,y],i)=>({
  id:'hive-'+(i+1),p:'hive',seed:123+i,paint:hivePaint[[0,4,2,3,5,1,1,2,4,0,5,3][i]],x,y
}));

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
    ...[[398,380],[437,378],[537,378],[411,433],[439,425],[522,429],[571,430],[576,342],
        [595,485],[387,339],[409,327],[479,326],[557,480],[447,446],[324,313],[320,436],
        [376,264],[454,253],[511,263],[566,248],[630,257],[696,298],[694,376],[694,429],
        [666,483],[607,532],[548,542],[438,532],[391,525],[246,395],[255,358],[327,384],
        [738,455],[758,382],[746,333],[375,452],[489,374],[349,422],[584,369],[507,522]]
        .map(([x,y],i)=>({id:'aster-'+i,p:'aster',underRide:true,seed:345+i,x,y})),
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
  exits:[{id:'north',road:'road-n',x:737,y:0,to:'Мельница'},{id:'south',road:'road-s',x:74,y:800,to:'Старая штольня'}]
};
