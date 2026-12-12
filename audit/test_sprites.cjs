const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'Осенняя тропа (2)', 'index.html'), 'utf8');
const code = html.match(/^const SE=.*$/m)[0] + html.match(/^const smst=.*$/m)[0] + '\n' +
  html.slice(html.indexOf('function h2('), html.indexOf('// ================= rider')) +
  html.slice(html.indexOf('function genPost('), html.indexOf('\n',html.indexOf('const swayU=')));
const stats = {before:0, after:0};
const counted = code.replace('for(let i=3;i<a.length;i+=4){', '$& stats.after++;');
const {Spr, distinctPose, uniquePlantFrame, NF} = new Function('stats',
  'const GAMEMODE=false;\n' + counted + '\nreturn {Spr, distinctPose, uniquePlantFrame, NF}'
)(stats);

function reference(s, prev, need) {
  let minimum = Infinity;
  for (const p of prev) {
    stats.before += s.d.length/4;
    let count = 0;
    for (let i=0; i<s.d.length; i+=4) {
      if (s.d[i] !== p.d[i] || s.d[i+1] !== p.d[i+1] || s.d[i+3] !== p.d[i+3]) count++;
    }
    minimum = Math.min(minimum,count);
  }
  return minimum >= need;
}
const slow = new Function('stats', 'const GAMEMODE=false;\n' + code +
  '\ndistinctPose = ' + reference.toString() + '; return uniquePlantFrame')(stats);
let checked = 0;
for (const type of ['barebush','bush','juniper','grass','fern','reed','rosehip']) {
  for (let seed=0; seed<12; seed++) {
    const config = {type, seed, hint:{sz:1}}, prev = [];
    for (let k=0; k<NF; k++) {
      const frame = uniquePlantFrame(config,k,prev);
      assert.deepEqual(frame.d,slow(config,k,prev).d);
      const {before,after} = stats;
      for (const n of [4,6]) assert.equal(distinctPose(frame,prev,n),reference(frame,prev,n));
      // Count only the work inside the actual generator.
      Object.assign(stats,{before,after});
      prev.push(frame);
      checked++;
    }
  }
}

assert.ok(stats.after>0 && stats.after<stats.before);
console.log("Pixels checked during generation",stats);
const src = new Spr(13,9);
for (let i=0;i<src.d.length;i++) src.d[i]=(i*37)%256;
for (let x=-15;x<=15;x++) for (let y=-10;y<=10;y++) {
  const dst=src.cropTo(x,y,x+12,y+7);
  const bytes=new Uint8ClampedArray(13*8*4);
  for (let j=0;j<8;j++) for(let i=0;i<13;i++) {
    if (i+x<0 || i+x>=13 || j+y<0 || j+y>=9) continue;
    const pos=((j+y)*13+i+x)*4;
    for(let c=0;c<4;c++) bytes[(j*13+i)*4+c]=src.d[pos+c];
  }
  assert.deepEqual(dst.d,bytes);
}
const empty=new Spr(3,3);
assert.equal(empty.crop().s,empty);
empty.d[19]=255;
const {s,dx,dy}=empty.crop();
assert.deepEqual([dx,dy,s.w,s.h,s.d[3]],[1,1,1,1,255]);
console.log(checked,'plant poses and 651 clipped rectangles match');
