// Test scheduling in isolation. Real Web Workers are covered by check_bike.py.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'Осенняя тропа (2)', 'index.html'), 'utf8');
function section(first, last) {
  const a = html.indexOf(first);
  const b = html.indexOf(last, a);
  assert.ok(a >= 0 && b > a, first);
  return html.slice(a, b);
}
const createQueue = new Function(`
  const RIDER_N=16, NY=72;
  const R={foot:true, yi:13, li:0, f:0};
  ${section('const RSETS = new Map()', 'function rStore(yi')}
  ${section('const rReady = (yi, li)', 'const RWORK = []')}
  ${section('const WALK_POSES =', 'function rWarm()')}
  ${section('function riderWarmPending()', 'function bgCheck()')}
  function store([y, lean, frame]) {
    const k = rk(y, lean);
    if (!RSETS.has(k)) RSETS.set(k, {n:0});
    const a=RSETS.get(k);
    if (a[frame]) throw Error('duplicate frame');
    a[frame]=true;
    a.n++;
  }
  return { R, RSETS, RPND, rk, rNext, rideOrder, store, riderWarmPending };
`);
const { R, RSETS, RPND, rk, rNext, rideOrder, store, riderWarmPending } = createQueue();
const first = rNext();
assert.deepEqual(first, [36, 0, 0]);
const pending = rk(36, 0) * 32;
RPND.add(pending);
assert.deepEqual(rNext(), [36, 0, 1]);
RPND.delete(pending);
assert.ok(riderWarmPending());
for (let n = 0; n < 384; n++) store(rNext());
assert.equal(rNext(), null);
assert.equal(RSETS.size, 24);
assert.equal(riderWarmPending(), false);
for (let i = 0; i < 72; i += 3) assert.equal(RSETS.get(rk(i, 0)).n, 16);
R.foot = false;
R.li = -1;
R.f = 7;
assert.equal(riderWarmPending(), true);
assert.deepEqual(rNext(), [13, -1, 7]);
store(rNext());
R.foot = true;
assert.equal(rNext(), null);
assert.equal(riderWarmPending(), false);
R.foot = false;
assert.deepEqual(rNext(), [13, -1, 8]);
for (let y = 0; y < 72; y++) for (const lean of [-1, 0, 1]) {
  const order = rideOrder(y, lean);
  assert.deepEqual(order[0], [y, lean]);
  assert.equal(order.length, 216);
  assert.equal(new Set(order.map(([a, b]) => rk(a, b))).size, 216);
}
for (let n = 385; n < 3456; n++) store(rNext());
assert.equal(rNext(), null);
assert.equal(riderWarmPending(), false);
assert.equal(RSETS.size, 216);
console.log('On-foot / riding schedules, queued frames and resume OK');
