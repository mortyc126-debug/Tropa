// Test the atlas and the actual shoreline independently. Four-neighbour
// connectivity rejects a join that only touches at a cell corner.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'..','Осенняя тропа (2)','index.html'),'utf8');
const range = (a,b) => html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
assert.doesNotMatch(html,/ensureTrail\(|trail-east|лесная тропа на север|to-trail-/);
const {MAPW,MAP_CELL,mapwD} = new Function(`
  const PLW=[], PLACES={kluchi:{mapAt:[213,243],mapAnchor:[528,272]},almaz:{mapAt:[1404,1680]}};
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  ${range('function h2(x,y,s)', 'function vnP(')}
  ${html.match(/^const ssm = .+$/m)[0]}
  ${html.match(/^const WORLD_AT = .+$/m)[0]}
  ${range('const MAPW_RLE =', 'function mapwLayers()')}
  mapwInit();
  return {MAPW,MAP_CELL,mapwD};
`)();
const {W,H,m,ox,oy}=MAPW;
const index=([x,y])=>y*W+x;
const basins=[
  [[430,995],[407,1018],[388,925],[350,895],[316,821],[339,768],
    [336,498],[343,428],[388,441],[452,401],[578,318],
    [1180,173],[1039,494],[999,523],[1109,589],[1496,645]],
  [[3,1468],[148,1417],[180,1417],[248,1428],[324,1379],
    [378,1424],[459,1420],[557,1588],[575,1694]],
  [[216,697],[205,733],[222,769],[214,797]]
];
function verify(water,label){
  const seen=new Uint8Array(m.length), queue=new Int32Array(m.length);
  for(const reach of basins){
    const first=index(reach[0]);
    assert.ok(water[first]&&!seen[first],label+' distinct basin '+reach[0]);
    let n=1;
    seen[first]=1;
    queue[0]=first;
    for(let i=0;i<n;i++){
      const p=queue[i];
      for(const q of [p-1,p+1,p-W,p+W]){
        if(!water[q]||seen[q]||Math.abs(q%W-p%W)>1)continue;
        queue[n++]=q;
        seen[q]=1;
      }
    }
    for(const point of reach)assert.ok(seen[index(point)],label+' disconnected at '+point);
  }
  assert.equal(seen[index([303,202])],0,'isolated pond near camp');
  assert.equal(water[index([390,792])],0,'main channel covers campsite');
}
verify(m,'atlas');
const wet=new Uint8Array(W*H);
for(let i=0;i<m.length;i++){
  if(m[i] && mapwD(ox+(i%W+.5)*MAP_CELL,oy+(Math.floor(i/W)+.5)*MAP_CELL)<-8)wet[i]=1;
}
verify(wet,'world');
console.log('Connected channels on atlas and in world, separate lakes and dry camp OK');
