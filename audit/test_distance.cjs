const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname,'..','Осенняя тропа (2)','index.html'),'utf8');
const code = src.slice(src.indexOf('function pastEnd('),src.indexOf('const hashStr ='));
const {segD,segDW,segDOpen,width} = new Function(code+'\nreturn {segD,segDW,segDOpen,width:()=>LW}')();

// Independent exhaustive reference, including ties and zero-length segments.
function reference({line,open0,open1,ws},x,y) {
  let d=1e9, w=ws?.[0];
  const last=line.length-1;
  for (const [open,i,j] of [[open0,0,1],[open1,last,last-1]]) {
    if (!open) continue;
    const [a,b]=line[i], [c,e]=line[j];
    if ((x-a)*(c-a)+(y-b)*(e-b)<0) return [d,w];
  }
  for (let i=0;i<last;i++) {
    const [a,b]=line[i], [c,e]=line[i+1], dx=c-a, dy=e-b;
    const t=((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1);
    if (!ws && ((i===0 && open0 && t<0) || (i===last-1 && open1 && t>1))) continue;
    const u=Math.max(0,Math.min(1,t));
    const dist=Math.hypot(x-a-dx*u,y-b-dy*u);
    if (dist<d) {
      d=dist;
      if (ws) w=ws[i]+(ws[i+1]-ws[i])*u;
    }
  }
  return [d,w];
}

let seed=1234, checked=0;
function random() {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return (seed/4294967296-.5)*10000;
}
function check(line,x,y) {
  const ws=line.map((_,i)=>2+i*.75);
  assert.equal(segD(line,x,y), reference({line},x,y)[0]);
  for (const open0 of [false,true]) for (const open1 of [false,true]) {
    const L={line,open0,open1};
    assert.equal(segDOpen(L,x,y),reference(L,x,y)[0]);
    L.ws=ws;
    assert.deepEqual([segDW(L,x,y),width()],reference(L,x,y));
  }
  checked+=9;
}
for (const line of [[[0,0],[0,0],[3,4]],[[0,0],[4,0],[4,4],[0,4]],[[2,2],[2,2]]])
  for (let y=-5;y<=5;y++) for(let x=-5;x<=5;x++) check(line,x,y);
for (let n=0;n<5000;n++) {
  const line=Array.from({length:2+n%12},()=>[random(),random()]);
  check(line,random(),random());
}
console.log(checked,'distance and width comparisons match');

// Pipe a previous HTML build to verify the complete layer calculation, including noise.
if (process.argv.includes('--baseline')) {
  function load(html) {
    const helpers=html.slice(html.indexOf('const wrapA ='),html.indexOf('const hashStr ='));
    const noise=html.slice(html.indexOf('function h2('),html.indexOf('function vnP('));
    const layers=html.slice(html.indexOf('function layerD('),html.indexOf('const HIT = { L:'));
    return new Function(`
      const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v)), JUNCT=[[0,0],[12,2],[9,7]];
      const MAPW={on:true}, mapwD=(x,y)=>Math.hypot(x,y)-5;
      ${helpers}
      ${noise}
      ${layers}
      return (L,x,y)=>[layerD(L,x,y),LW];`)();
  }
  const old=load(fs.readFileSync(0,'utf8')), now=load(src);
  const line=[[-11,3],[1,-1],[9,7]];
  const shapes=[{rect:[-5,-2,7,9]},{ellipse:[1,2,9,7]},{ellipse:[0,0,9,7],shore:3},
    {line,mat:'path'},{line,mat:'path',junctions:[[1,3]],open1:true},
    {line,mat:'road',open0:true},{line,ws:[2,4,3],open1:true}];
  let total=0;
  for (const shape of shapes) {
    const layer={w:3,sd:1234,bb:[-18,-18,18,18],...shape};
    for (let x=-20;x<=20;x+=.5) for(let y=-20;y<=20;y+=.5) {
      assert.deepEqual(now(layer,x,y),old(layer,x,y));
      total++;
    }
  }
  console.log(total,'layer comparisons match');
}
