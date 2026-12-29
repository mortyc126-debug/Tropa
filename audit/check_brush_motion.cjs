// Replay the production solver at several frame rates and approach angles.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const root = require('node:path').resolve(__dirname, '..');
const name = 'Осенняя тропа (2)/index.html';
const current = fs.readFileSync(root+'/'+name,'utf8');
const depth = new Function(fs.readFileSync(root+'/engine/canvas2d.js','utf8')+'\nreturn vegetationDepth')();
function solver(html) {
  const code = html.slice(html.indexOf('const SOFT = { bush:'),html.indexOf('function shakeLeaf(o)'));
  return new Function('o',`
    const R={x:0,y:0,psi:Math.PI/2,surf:'road'}, SND={on:false};
    const objsIn=()=>[o], clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
    let t=0;
    ${code}
    return (x,v,dt,y=0,psi=Math.PI/2,foot=false)=>{
      R.y=y; R.psi=psi; R.foot=foot;
      R.x=x; R.v=v; t+=dt;
      stepBrush(dt);
      return {speed:R.v,bend:o.bp||0,velocity:o.bv||0,contact:INB.has(o),active:BRUSH.has(o),soft:SOFT[o.t]};
    };
  `);
}
const make = solver(current);
let count=0;
for(const kind of ['rosehip','bush','juniper','barebush','lowshrub','fern','grass','reed','sapling']){
  for(const dt of [1/60,1/30,.05]){
    const plant={t:kind,ready:true,x:0,y:1,seed:7,ax:10,ay:14,mw:20,mh:16,sz:1};
    const b=make(plant);
    let touch=false, back=false, stopped=false, entry=false, state;
    function frame(x,v){
      state=b(x,v,dt);
      assert.ok(Math.abs(state.bend)<=1 && Number.isFinite(state.velocity));
      count++;
      const key=depth(plant,{x,y:0,foot:false},0,state.soft,0,24,28,48,48);
      if(Math.abs(x)<24) {
        assert.ok(key<0);
        if (!state.contact && v>0) entry=true;
      }
      if(state.contact && v===0) stopped=true;
      if(state.contact && v>0 && state.speed<v) touch=true;
      if(state.contact && v<0 && state.speed>v) back=true;
    }
    for(let i=-40;i<0;i++) frame(i,22);
    for(let i=0;i<30;i++) frame(0,0);
    assert.ok(state.bend>.8,kind+" springs upright while stopped");
    for(let i=0;i>=-40;i--) frame(i,-8);
    for(let i=0;i<240;i++) frame(-40,0);
    assert.ok(entry && touch && stopped && back,kind);
    assert.ok(!state.active && !state.contact && !state.bend);
  }
}
const juniper = {t:'juniper',ready:true,nk:true,seed:7,x:0,y:0,mw:19,mh:28,sz:1};
for (const dt of [1/60,1/30,.05]) for (const speed of [0.6,10,35,65]) {
  for (const side of [-1,1]) {
    const next=make({...juniper});
    for (let y=17; y>=-10; y-=speed*dt) {
      const r=next(-side*2,speed,dt,y,0);
      if (y<=12 && y>=-7.5) assert.ok(r.contact && r.speed<speed);
      if (y<=0 && y>=-7.5) assert.ok(side*r.bend>.64,'visible, stable bend');
      count++;
    }
    let r;
    for(let n=0;n<2/dt;n++) r=next(0,0,dt,-24,0);
    assert.ok(!r.active && !r.contact && r.bend===0);
  }
  for(const psi of [0,Math.PI/4,Math.PI,4*Math.PI/3]) {
    const x=-12*Math.sin(psi), y=12*Math.cos(psi);
    assert.ok(make({...juniper})(x,speed,dt,y,psi).contact);
    assert.ok(!make({...juniper})(x,speed,dt,y,psi,true).contact);
    assert.ok(make({...juniper})(0,speed,dt,0,psi,true).contact);
  }
}
console.log(count,'brush steps: entry, hold, wheel reach, walking, reverse, recovery');
