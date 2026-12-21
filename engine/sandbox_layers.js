// A spatial bucket is a visibility query, never a drawing priority.
// Give equal-depth scenery a fixed order even when the camera crosses a cell.
let scenerySerial = 0;
function sceneOrder(a, b) {
  return a[0] - b[0] || (a[1]?.paintIndex ?? Infinity) - (b[1]?.paintIndex ?? Infinity) || 0;
}

// A plant must not jump behind a fence, a car or another plant when the
// rider touches it. Cut a hole only over the exact opaque pixels of the pose.
// Clipping the plant also preserves any intervening wall covering the rider.
const figureHoles = new WeakMap();
function outsidePose(F, foot) {
  let holes = figureHoles.get(F.img);
  if (!holes) figureHoles.set(F.img, holes = []);
  const limit = foot ? Math.min(F.h, Math.round(F.fy) - F.ry - 2) : F.h;
  if (holes[limit]) return holes[limit];
  const path = new Path2D(), mask = bFrameMask(F.img);
  for (let y = 0; y < limit; y++) {
    for (let x = 0; x < F.w;) {
      const start = x;
      while (x < F.w && mask[y * F.w + x]) x++;
      if (x > start) path.rect(start, y, x - start, 1);
      else x++;
    }
  }
  return holes[limit] = path;
}

function clipPlant(o, rider, F, depth, cx, cy) {
  if (!F.img || !(o.inB || SOFT[o.t] || o.params?.underRide) ||
      vegetationDepth(o, rider, depth, SOFT[o.t], RLIFT, ROXS, ROYS, RW, RH) >= depth) return false;
  const path = new Path2D();
  path.rect(cx - F.rx - 2, cy - F.ry - 2, W + 4, H + 4);
  path.addPath(outsidePose(F, rider.foot));
  ctx.save();
  ctx.translate(F.rx, F.ry);
  ctx.clip(path, 'evenodd');
  ctx.translate(-F.rx, -F.ry);
  return true;
}
