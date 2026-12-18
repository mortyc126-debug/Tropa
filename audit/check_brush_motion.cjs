// Feed identical paths through the production contact solver and its predecessor.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const root = require('node:path').resolve(__dirname, '..');
const name = 'Осенняя тропа (2)/index.html';
const original = execFileSync('git',['show','ee98fbe:'+name],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const current = fs.readFileSync(root+'/'+name,'utf8');
const depth = new Function(fs.readFileSync(root+'/engine/canvas2d.js','utf8')+'\nreturn vegetationDepth')();
function solver(html) {
  const code = html.slice(html.indexOf('const SOFT = { bush:'),html.indexOf('function shakeLeaf(o)'));
  return new Function('o',`
    const R={x:0,y:0,psi:Math.PI/2,surf:'road'}, SND={on:false};
    const objsIn=()=>[o], clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
    let t=0;
    ${code}
    return (x,v,dt)=>{
      R.x=x; R.v=v; t+=dt;
      stepBrush(dt);
      return {speed:R.v,bend:o.bp||0,velocity:o.bv||0,contact:INB.has(o),active:BRUSH.has(o),soft:SOFT[o.t]};
    };
  `);
}
let count=0;
for(const kind of ['rosehip','bush','juniper','barebush','lowshrub','fern','grass','reed','sapling']){
  for(const dt of [1/60,1/30,.05]){
    const plant={t:kind,ready:true,x:0,y:1,seed:7,ax:10,ay:14,mw:20,mh:16,sz:1};
    const a=solver(original)({...plant}), b=solver(current)(plant);
    let touch=false, back=false, stopped=false, entry=false, state;
    function frame(x,v){
      state=b(x,v,dt);
      assert.deepEqual(state,a(x,v,dt));
      count++;
      const key=depth(plant,{x,y:0,foot:false},0,state.soft,0,24,28,48,48);
      if(Math.abs(x)<20) {
        assert.ok(key<0);
        if (!state.contact && v>0) entry=true;
      }
      if(state.contact && v===0) stopped=true;
      if(state.contact && v>0 && state.speed<v) touch=true;
      if(state.contact && v<0 && state.speed>v) back=true;
    }
    for(let i=-40;i<0;i++) frame(i,22);
    for(let i=0;i<30;i++) frame(0,0);
    for(let i=0;i>=-40;i--) frame(i,-8);
    for(let i=0;i<240;i++) frame(-40,0);
    assert.ok(entry && touch && stopped && back,kind);
    assert.ok(!state.active && !state.contact && !state.bend);
  }
}
console.log(count,'brush steps match, including entry, stop, reverse and recovery');
