const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const survey=new Function(fs.readFileSync(path.join(__dirname,'../engine/routes.js'),'utf8')+';return roadSurvey')();
const routes=survey([
  ['bend',[[0,0],[0,15000],[20000,15000]]],
  ['hill',[[20000,15000],[20000,10000]]],
  ['island',[[80000,0],[80000,5000]]]
]);
const a={x:0,y:0},b={x:20000,y:10000};
for(const [start,end] of [[a,b],[b,a]]){
  const route=routes(start)(end);
  assert.equal(route.length,40000);
  assert.equal(route.offRoad,false);
  assert.deepEqual(route.path[0],[start.x,start.y]);
  assert.deepEqual(route.path.at(-1),[end.x,end.y]);
}
assert.equal(routes(a)({x:80000,y:0}),null);
assert.equal(routes({x:-300,y:0})(b).offRoad,true);
console.log('Route lengths, bends, reverse direction and disconnected roads OK');
const linked=survey([['highway',[[0,0],[1000,0]]],['garden',[[200,70],[230,70]]]],a);
const fromGarden=linked({x:225,y:70})(a);
assert.equal(fromGarden.offRoad,true);
assert.equal(fromGarden.length,225);
assert.equal(linked(a)({x:225,y:70}),null);
