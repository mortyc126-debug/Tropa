// A district describes conditions, not a circle of a single species. The
// named anchors follow the paper map. The remaining ones follow watersheds,
// pastures and the moraine between roads. Columns are canopy, conifers,
// drainage (higher = drier), exposed stone. All lengths below are world px.
const woodSurvey = [
  ['kluchi', .73,.64,.42,.04], ['buhta', .49,.88,.84,.12],
  ['elnino', .91,.90,.24,.05], ['mill', .39,.26,.34,.06],
  ['prioz', .29,.15,.13,.01], ['borovoe', .66,.91,.84,.04],
  ['zales', .27,.19,.52,.02], ['koltso', .69,.09,.62,.11],
  ['shahty', .35,.74,.77,.94], ['yuzhny', .12,.18,.72,.01],
  ['gorny', .76,.90,.57,.60], ['almaz', .26,.68,.78,.96],
  // Northern fir belt, sandy gulf islands and eastern headland.
  [[90,24],.88,.92,.35,.08], [[611,245],.34,.87,.86,.54],
  [[1240,210],.7,.83,.68,.28], [[1430,500],.65,.45,.37,.08],
  // River valleys break up the dark woodland between the two north roads.
  [[329,560],.37,.23,.26,.04], [[542,548],.76,.39,.45,.04],
  [[745,670],.43,.30,.48,.06], [[149,766],.66,.49,.43,.01],
  [[608,865],.76,.76,.76,.03], [[1080,768],.77,.82,.39,.16],
  [[1355,879],.48,.65,.76,.50], [[368,1001],.52,.23,.45,.06],
  // Field boundaries, old coppice, a dry saddle and the eastern lake belt.
  [[76,1266],.23,.12,.58,.02], [[200,1352],.54,.08,.56,.05],
  [[452,1284],.55,.29,.45,.12], [[846,1210],.49,.64,.81,.62],
  [[440,1527],.16,.22,.66,.01], [[515,1612],.44,.37,.33,.06],
  [[150,1690],.63,.65,.46,.12], [[734,1512],.79,.65,.57,.07],
  [[1005,1450],.47,.34,.24,.05], [[1240,1380],.59,.66,.38,.16],
  [[1032,1700],.72,.47,.45,.21]
];

// Species mixes, understory and ground are shared by all consumers. 'keep'
// is a candidate probability before the engine's crown/road clearance test.
function woodProfile(id,name,ink,keep,size,kinds,underKeep,under,options={}){
  return {id,name,ink,keep,size,kinds,underKeep,under,litter:Math.min(1,.035+keep*2),...options};
}
const BIOMES = {
  spruce:woodProfile('spruce','Ельник',[107,126,83],.72,1.12,
    [['spruce',10],['birch',1],['aspen',.6],['pine',.4]],.40,
    [['fern',4],['mush',2],['snag',.4],['branch',2],['log',1],['stump',.6],['lowshrub',2]]),
  pine:woodProfile('bor','Сосновый бор',[147,146,86],.53,1.12,
    [['pine',11],['birch',1.4],['spruce',.5]],.39,
    [['juniper',3],['lowshrub',3],['mush',2],['branch',2],['grass',2],['anthill',.35]]),
  oak:woodProfile('oak','Дубрава',[191,135,68],.44,1.08,
    [['decid',7],['bare',1],['rowan',1],['birch',.4]],.51,
    [['fern',2],['bush',2],['barebush',1],['log',1],['mush',2],['branch',3],['grass',2]],{bt:'oak'}),
  mixed:woodProfile('mixed','Смешанный лес',[155,151,81],.55,1,
    [['birch',2],['aspen',2],['decid',3],['spruce',2],['pine',1.4],['rowan',1]],.46,
    [['bush',2],['sapling',1],['mush',1],['branch',2],['log',1],['fern',2],['grass',2]]),
  birch:woodProfile('birch','Березняк',[197,170,86],.46,.92,
    [['birch',9],['aspen',2],['rowan',1],['bare',.4]],.56,
    [['grass',6],['fern',2],['branch',1],['mush',1],['rosehip',1],['lowshrub',2]]),
  hazel:woodProfile('hazel','Орешник',[173,138,76],.23,.84,
    [['decid',3],['bare',2],['aspen',2],['rowan',1]],.77,
    [['barebush',3],['bush',3],['fern',2],['mush',1],['grass',2],['branch',1]],{bt:'oak'}),
  wind:woodProfile('wind','Ветровал',[149,134,91],.24,.91,
    [['spruce',3],['bare',2],['birch',2],['aspen',1]],.63,
    [['snag',1],['log',2],['stump',2],['branch',3],['fern',2],['sapling',3],['grass',2]]),
  young:woodProfile('young','Молодняк',[193,165,101],.18,.68,
    [['birch',5],['aspen',4],['rowan',2],['pine',.6]],.67,
    [['sapling',3],['rosehip',2],['grass',6],['bush',2],['stump',.6]]),
  pasture:woodProfile('pasture','Заросший покос',[219,178,101],.042,.78,
    [['birch',4],['aspen',2],['rowan',1]],.64,
    [['grass',12],['rosehip',2],['lowshrub',2],['sapling',1],['bush',.6]],{open:true}),
  meadow:woodProfile('meadow','Суходольный луг',[244,206,132],0,.8,
    [['birch',1]],.56,[['grass',16],['lowshrub',1],['rosehip',.35]],{open:true}),
  flood:woodProfile('flood','Пойменный луг',[176,182,117],.009,.72,
    [['birch',4],['aspen',2]],.69,
    [['grass',12],['lowshrub',3],['fern',2],['bush',.6]],{open:true}),
  bank:woodProfile('bank','Прибрежная роща',[135,157,101],.26,.84,
    [['birch',4],['aspen',4],['bare',1],['rowan',1]],.64,
    [['grass',5],['fern',4],['barebush',2],['lowshrub',2],['branch',1]]),
  heath:woodProfile('heath','Сосновое редколесье',[206,176,114],.105,.84,
    [['pine',7],['birch',2],['bare',.5]],.46,
    [['grass',4],['juniper',3],['lowshrub',3],['rock',1],['branch',1]]),
  scree:woodProfile('scree','Каменистая пустошь',[195,165,132],.024,.67,
    [['pine',4],['birch',3],['bare',1]],.42,
    [['rock',4],['juniper',1.5],['grass',4],['lowshrub',2]]),
  ridge:woodProfile('ridge','Горный бор',[135,139,103],.41,.94,
    [['pine',6],['spruce',3],['birch',1],['bare',.6]],.48,
    [['juniper',3],['rock',3],['grass',3],['lowshrub',2],['branch',1],['stump',.6]])
};

// Interpolate the survey on a coarse grid. Memo tables are bounded even
// after long rides. The atlas doesn't need a full-sized forest object grid.
const districts=new Map();
function districtNode(i,j){
  const key=lkey(i,j);
  let d=districts.get(key);
  if(d)return d;
  const x=i*640/MAP_CELL,y=j*640/MAP_CELL;
  let sum=0,c=0,f=0,s=0,r=0;
  for(const a of woodSurvey){
    const point=typeof a[0]==='string'?PLACES[a[0]].mapAt:a[0];
    const dist=(x-point[0])**2+(y-point[1])**2+2500,w=1/(dist*dist);
    sum+=w;c+=w*a[1];f+=w*a[2];s+=w*a[3];r+=w*a[4];
  }
  d=[c/sum,f/sum,s/sum,r/sum];
  if(districts.size>=24576)districts.clear();
  districts.set(key,d);
  return d;
}
function forestAt(x,y){
  const u=(x-MAPW.ox)/640,v=(y-MAPW.oy)/640,i=Math.floor(u),j=Math.floor(v);
  const a=districtNode(i,j),b=districtNode(i+1,j),c=districtNode(i,j+1),d=districtNode(i+1,j+1);
  const fx=u-i,fy=v-j;
  const mix=k=>(a[k]*(1-fx)+b[k]*fx)*(1-fy)+(c[k]*(1-fx)+d[k]*fx)*fy;
  return {canopy:mix(0),conifer:mix(1),dry:mix(2),stone:mix(3)};
}
function wetMargin(x,y){
  const i=Math.floor((x-MAPW.ox)/MAP_CELL),j=Math.floor((y-MAPW.oy)/MAP_CELL);
  // The actual water mask, sampled at the bank and up to ~110 m inland.
  let wet=0;
  if(mwCount(i-24,j-24,i+24,j+24)){
    const near=mwCount(i-3,j-3,i+3,j+3),middle=mwCount(i-11,j-11,i+11,j+11);
    wet=near?1:middle ? .55+Math.min(.4,middle/320) : .27;
  }
  if(wet===1)return wet;
  // Include local water that isn't encoded in the large shoreline mask.
  for(const l of layersNear(x,y)){
    if(l.mapw||!(l.mat==='river'||l.mat==='lake'||l.mat==='pond'||l.mat==='brook'||l.mat==='bog'))continue;
    let dist;
    if(l.line)dist=segD(l.line,x,y)-l.w;
    else if(l.oxbow||l.pit)dist=localWater(l,x,y);
    else if(l.ellipse){
      const [cx,cy,rx,ry]=l.ellipse;
      dist=(Math.hypot((x-cx)/rx,(y-cy)/ry)-1)*Math.min(rx,ry);
    }else continue;
    wet=Math.max(wet,1-clamp(dist/(l.mat==='brook'?58:156),0,1));
  }
  return wet;
}
function habitat(x,y){
  // The regional character persists when the player regenerates the wood.
  // Warp stand boundaries, then combine drainage, relief and succession at
  // three scales (large woods, smaller groves, fine gaps inside the canopy).
  const a=x+740*(vn(x/2520,y/2640,SEED+710)-.5);
  const b=y+740*(vn(x/2880,y/1980,SEED+711)-.5);
  const region=forestAt(a,b),wet=wetMargin(x,y),rise=tLarge(x,y)/8.5;
  const block=vn(a/3300,b/2200,SEED+712)-.5;
  const patch=vn(x/731,y/544,SEED+713)-.5;
  const small=vn(x/162,y/116,SEED+714)-.5;
  const age=vn(a/1180,b/1490,SEED+715);
  const rock=region.stone+.37*patch+.14*rise;
  const dry=region.dry+.27*block+.15*rise+.16*small;
  const fir=region.conifer+.49*(age-.5)+.22*patch;
  const cover=region.canopy+.57*block+.38*patch+.18*small;
  if(rock>.58&&cover<.52)return patch+.26*rise<-.2 ? BIOMES.heath : BIOMES.scree;
  if(rock>.53)return BIOMES.ridge;
  if(wet>.12&&dry<.57+.1*wet){
    if(cover<.31+wet*.13)return BIOMES.flood;
    if(wet>.55||cover<.54)return BIOMES.bank;
  }
  if(cover<.23)return dry<.28?BIOMES.flood:BIOMES.meadow;
  if(cover<.36)return dry>.67&&fir>.5?BIOMES.heath:BIOMES.pasture;
  if(cover<.48){
    if(dry>.64&&fir>.5)return BIOMES.heath;
    if(age<.39)return BIOMES.young;
    return fir<.45&&dry>.44?BIOMES.hazel:BIOMES.birch;
  }
  if(fir>.5&&age<.23&&patch<.02)return BIOMES.wind;
  if(fir>.55)return dry>.53?BIOMES.pine:BIOMES.spruce;
  if(fir<.32&&dry>.44)return BIOMES.oak;
  if(age<.36||cover<.53)return BIOMES.birch;
  return BIOMES.mixed;
}

// Cache the expensive part of ground shading per 1.2 m. Jittered samples
// in groundColor soften seams. Store full coordinates to disambiguate slots.
const standCache=new Array(65536);
function standAt(x,y){
  const i=Math.floor(x/12),j=Math.floor(y/12),k=(i&255)+((j&255)<<8);
  let e=standCache[k];
  if(!e||e.i!==i||e.j!==j){
    e={i,j,stand:habitat(i*12+6,j*12+6)};
    standCache[k]=e;
  }
  return e.stand;
}

const meadowGold=P(['#64542e','#786434','#89723a','#9c8043','#aa9352']);
const meadowDamp=P(['#384b27','#46572d','#596538','#6b7540','#858a49']);
const wasteStone=P(['#554838','#665641','#79664d','#8a7356','#978360']);
function openFloor(s,x,y,g){
  const tuft=vn(x*.013,y*.017,SEED+716);
  const idx=quant(clamp(.52*g+.48*tuft,0,1),x,y,5,.82);
  const grain=h2(x,y,SEED+717);
  if(s===BIOMES.scree)return tuft+.33*(grain-.5)>.74?BG.borL[idx>>1]:wasteStone[idx];
  if(s===BIOMES.bank||s===BIOMES.flood)return meadowDamp[idx];
  if(s===BIOMES.heath||s===BIOMES.ridge)return tuft+.4*(grain-.5)>.55?BG.bor[idx]:BG.borL[Math.min(2,idx>>1)];
  if(s===BIOMES.young)return G.grass[idx];
  const dry=tuft+.25*(g-.5)+.46*(grain-.5);
  return dry>(s===BIOMES.pasture ? .58 : .39) ? meadowGold[idx] : BG.glade[idx];
}

// Stamp the short basal vegetation when baking the ground. Taller grass
// remains a swaying, yielding sprite. The same 6 px grid is used for leaf
// litter, so seed heads that straddle a chunk survive both bake orders.
const dryBlades=P(['#564725','#857636','#ab944e','#d4b56d']);
const dampBlades=P(['#34401e','#54612e','#75803e','#ad9f5d']);
const gravelChips=P(['#4e4235','#765f49','#a99373','#cab28c']);
function meadowDetail(set,x,y,s,r){
  const patch=vn(x*.024,y*.045,SEED+718);
  if(r>.12+.64*patch)return;
  const stone=s===BIOMES.scree||(s===BIOMES.heath&&patch<.52);
  const blade=s===BIOMES.flood||h2(x,y,SEED+719)<.28?dampBlades:dryBlades;
  const n=1+Math.floor(patch*4);
  for(let i=0;i<n;i++){
    const a=h2(x+i,y,SEED+720),b=h2(x,y+i,SEED+721);
    const u=x+Math.floor(a*7)-3,v=y+Math.floor(b*4)-2;
    if(stone){
      set(u,v,gravelChips[0]);set(u,v-1,gravelChips[b>.7?3:2]);
      if(a>.6)set(u+1,v,gravelChips[1]);
    }else{
      const tall=b>.47&&patch>.48;
      set(u,v,blade[0]);set(u,v-1,blade[tall?1:2]);
      if(tall){
        const dx=a>.5?1:0;
        set(u+dx,v-2,blade[2]);
        if(b>.8)set(u+dx,v-3,blade[3]);
      }
    }
  }
}
