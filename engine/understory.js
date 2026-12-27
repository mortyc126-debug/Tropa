function fieldHint(type,x,y,seed,stand){
  if(type==='grass')return {herb:fieldHerb(x,y,seed,stand)};
  if(type==='lowshrub'){
    const s=stand||standAt(x,y);
    // Adjacent shoots turn together, with occasional late green leaves.
    const turn=.75*vn(x/84,y/73,SEED+734)+.25*h2(seed,13,SEED+735);
    const damp=s===BIOMES.flood||s===BIOMES.bank||s===BIOMES.spruce||s.id==='bog';
    const dry=s===BIOMES.heath||s===BIOMES.scree||s===BIOMES.pasture||s===BIOMES.meadow;
    const t=turn+(dry?.13:damp?-.14:0);
    return {foliage:t<.37?'moss':t<.55?'sedge':t<.71?'ochre':'copper'};
  }
  if(type!=='mush')return null;
  const s=stand||standAt(x,y);
  const guild=s===BIOMES.birch||s===BIOMES.bank?'birch':
    s===BIOMES.spruce||s===BIOMES.pine||s===BIOMES.ridge?'conif':
    s===BIOMES.hazel||s===BIOMES.young?'russula':'decid';
  return {guild};
}

// Pick a dominant species per patch, leaving short grass between patches.
// Only vary existing soft plants; a change of species cannot close a path.
function fieldHerb(x,y,seed,stand){
  const s=stand||standAt(x,y);
  const a=vn(x/94,y/67,SEED+731),b=vn(x/154,y/124,SEED+732);
  if(h2(seed,19,SEED+733)>.15+.79*a)return null;
  if(s===BIOMES.flood||s===BIOMES.bank||s.id==='bog'){
    if(wetMargin(x,y)>.55&&a>.50)return 'cattail';
    return b>.39?'rush':'dock';
  }
  if(s===BIOMES.meadow||s===BIOMES.pasture)
    return b<.33?'umbel':b<.61?'oats':b<.78?'tansy':'dock';
  if(s===BIOMES.heath||s===BIOMES.pine||s===BIOMES.ridge||s===BIOMES.scree)
    return b<.71?'heather':'oats';
  if(s===BIOMES.spruce||s===BIOMES.oak)return a>.62?'dock':null;
  return b>.48?'fireweed':'umbel';
}

const trailPalette={
  // From contact shadow through lit upper edges.
  wood:P(['#382a20','#563922','#784f2a','#ad7541','#d2a15d']),
  bark:P(['#43392c','#796954','#ab9675','#c6b89a','#e3d3b1']),
  moss:P(['#383725','#4a4b24','#63632b','#818139','#9b9b52']),
  rust:P(['#452d23','#774033','#a45738','#c67a43','#dfaa61']),
  slate:P(['#3d3630','#585045','#726958','#92866f','#b7a88e'])
};
// A small item is stamped only once, while baking the terrain, beneath the
// rider, rain, tree shadows and moving leaves. Keep its radius within 6 px:
// neighbouring chunks bake one extra 6 px cell around their edges.
function trailFind(set,x,y,mat,s){
  const v=h2(x,y,SEED+734);
  if(v>.057)return;
  const sand=mat==='beach',yard=mat==='glade'||mat==='dirt';
  if(!s&&!sand&&!yard&&mat!=='gravel')return;
  const patch=vn(x/71,y/43,SEED+735);
  if(v>(yard ? .009 : sand ? .026 : s?.open ? .015 : .048)*(.28+1.24*patch))return;
  const r=mulberry((h2(x,y,SEED+736)*4294967296)>>>0);
  const sx=r()<.5?-1:1,sy=r()<.5?-1:1;
  const {wood,bark,moss,rust,slate}=trailPalette;
  const dot=(u,v,c)=>set(x+u*sx,y+v,c);
  const roll=r();
  if(sand||mat==='gravel'||s===BIOMES.scree||s===BIOMES.ridge){
    // Debris fans: thin shale flakes, quartz chips and the odd open shell.
    const pal=sand||r()<.21?bark:slate;
    for(let i=0;i<2+Math.floor(patch*4);i++){
      const u=Math.floor(r()*8)-4,v=Math.floor(r()*5)-2;
      dot(u,v+1,pal[1]);dot(u,v,pal[3]);
      if(r()<.6){dot(u+1,v,pal[2]);dot(u-1,v,pal[4])}
    }
    if(!sand||roll>.26)return;
    for(let i=-2;i<=2;i++){dot(i,1,bark[1]);dot(i,0,bark[3]);dot(i,-1+Math.floor(Math.abs(i)/2),bark[4])}
    dot(0,-1,bark[2]);dot(0,-2,bark[4]);
  }else if(roll<.09){
    // A barred flight feather, broken quill still showing.
    for(let i=-4;i<=3;i++){
      const v=Math.floor(i*.55)*sy;
      if(i>-3&&i<3){dot(i,v+1,slate[1]);dot(i,v-1,i%2?slate[3]:slate[2])}
      dot(i,v,i<0?bark[3]:slate[4]);
    }
  }else if(yard){
    // Split kindling and curls of shavings by inhabited or derelict buildings.
    const pal=r()<.65?wood:bark;
    for(let i=-3;i<=3;i++){
      const v=Math.round(i*.28)*sy;
      dot(i,v+1,wood[0]);dot(i,v,pal[2]);dot(i,v-1,r()<.25?pal[3]:pal[4]);
    }
    dot(4,2,pal[3]);dot(-3,3,pal[4]);dot(-2,3,pal[2]);
  }else if(s===BIOMES.oak||s===BIOMES.hazel){
    // Broken acorns in pairs under the oaks.
    for(const [u,v] of [[-2,-1],[2,1]]){
      const palette=r()<.6?wood:rust;
      dot(u,v+1,wood[0]);dot(u-1,v,palette[3]);dot(u,v,palette[2]);
      dot(u-1,v-1,wood[1]);dot(u,v-1,wood[0]);dot(u+1,v-2,wood[2]);
    }
  }else if(s===BIOMES.birch||s===BIOMES.bank||s===BIOMES.young){
    // Rolled, peeling strips of silver birch bark.
    for(let i=-3;i<=3;i++){
      const v=Math.round(.46*i)*sy;
      dot(i,v+1,bark[0]);dot(i,v,i===-1||i===2?bark[1]:bark[3]);
      if(i<3)dot(i,v-1,r()<.36?bark[2]:bark[4]);
    }
    dot(-3,-2*sy-2,bark[3]);
  }else if(s===BIOMES.wind||(!s.open&&roll<.29)){
    // Snapped mossy bough. A few have small shelf fungi.
    for(let i=-5;i<=5;i++){
      const v=Math.round(i*.35)*sy;
      dot(i,v+1,wood[0]);dot(i,v,i===5?wood[4]:wood[1]);
      dot(i,v-1,r()<.58?moss[2]:wood[2]);
      if(i<0&&r()<.55)dot(i,v-2,moss[3]);
    }
    dot(0,-2,wood[1]);dot(1,-3,wood[2]);dot(1,-4,wood[1]);
    if(roll<.2){dot(-2,1,rust[1]);dot(-3,1,rust[3]);dot(-2,2,bark[3])}
  }else if(s===BIOMES.spruce||s===BIOMES.pine||s===BIOMES.heath){
    const len=s===BIOMES.spruce?4:3;
    for(let i=-len;i<=len;i++){
      const v=Math.round(i*.44)*sy;
      dot(i,v+1,wood[0]);dot(i,v,wood[(i&1)?1:2]);
      if(Math.abs(i)<len)dot(i,v-1,wood[(i&1)?3:2]);
    }
  }else{
    // Sorrel rosettes with bronze edges and a few spent flowers.
    for(let i=0;i<7;i++){
      const a=i*.898+r()*.3,u=Math.round(3*Math.cos(a)),v=Math.round(2*Math.sin(a));
      dot(u,v+1,moss[0]);dot(u*.55,v*.55,moss[1]);
      dot(u,v,r()<.28?rust[2]:moss[3]);dot(u,v-1,moss[4]);
    }
    if(roll>.64){dot(0,-1,rust[3]);dot(1,-1,bark[4])}
  }
}
