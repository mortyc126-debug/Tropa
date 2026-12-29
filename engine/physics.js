// Coordinates and radii are world pixels. A hit is false, true (water), or the first
// blocking object. Keep the order: the escape rule depends on which object was hit.
function createPhysics({ bucketSize, objectsIn, prepare, terrainHit, inSolid, gateBlocks, clamp, wrapA, wheelbase }) {
  // objectsIn returns whole buckets, in row order. Only identical bucket ranges
  // are interchangeable. This cache is local to one synchronous movement step.
  function nearby(x, y, ranges) {
    const x0 = x - 30, y0 = y - 30, x1 = x + 30, y1 = y + 30;
    if (!ranges) return objectsIn(x0, y0, x1, y1);
    const i = Math.floor(x0 / bucketSize), j = Math.floor(y0 / bucketSize);
    const right = Math.floor(x1 / bucketSize), bottom = Math.floor(y1 / bucketSize);
    for (const range of ranges) {
      if (range.i === i && range.j === j && range.right === right && range.bottom === bottom)
        return range.objects;
    }
    const objects = objectsIn(x0, y0, x1, y1);
    ranges.push({ i, j, right, bottom, objects });
    return objects;
  }

  function capsuleHit(segment, x, y, radius) {
    const [ax, ay, bx, by, r] = segment, reach = r + radius;
    const dx = bx - ax, dy = by - ay, px = x - ax, py = y - ay;
    const length2 = dx * dx + dy * dy || 1;
    const u = clamp((px * dx + py * dy) / length2, 0, 1);
    const ex = px - dx * u, ey = py - dy * u;
    return Math.abs(ex) < reach && Math.abs(ey) < reach && Math.hypot(ex, ey) < reach;
  }

  function blocked(x, y, radius, ranges) {
    const obstacle = terrainHit(x, y, radius);
    if (obstacle) return obstacle;
    for (const o of nearby(x, y, ranges)) {
      prepare(o);
      if (o.circle) {
        const c = o.circle, dx = c[0] - x, dy = c[1] - y, reach = c[2] + radius;
        if (Math.abs(dx) < reach && Math.abs(dy) < reach && Math.hypot(dx, dy) < reach) return o;
      }
      if (o.solids) for (const s of o.solids) if (inSolid(s, x, y, radius)) return o;
      if (o.p === 'wgate' && gateBlocks(o, x, y, radius)) return o;
      if (o.caps) for (const segment of o.caps) if (capsuleHit(segment, x, y, radius)) return o;
    }
    return false;
  }

  function bikeBlocked(x, y, psi, ranges = []) {
    const sx = Math.sin(psi), sy = -Math.cos(psi);
    return blocked(x + sx * 12, y + sy * 12, 1.4, ranges) ||
      blocked(x + sx * 6, y + sy * 6, 1.8, ranges) ||
      blocked(x - sx * 7.5, y - sy * 7.5, 1.4, ranges) ||
      blocked(x, y, 2.2, ranges);
  }

  function movingAway(rider, obstacle, x, y) {
    const cx = obstacle.circle ? obstacle.circle[0] : obstacle.x;
    const cy = obstacle.circle ? obstacle.circle[1] : obstacle.y - 4;
    return Math.hypot(x - cx, y - cy) > Math.hypot(rider.x - cx, rider.y - cy) + .01;
  }

  // Integrate steering and resolve the footprint before advancing the animation.
  function ride(r, dt, want, brake, reverse, speed, slope, wobble) {
    const ranges = [];
    let target = 0, steering = 0, refused = false;
    r.walk = false;
    if (brake) r.autoRev = 0;
    else if (r.autoRev > 0) r.autoRev -= dt;
    if (!brake && (reverse || r.autoRev > 0)) {
      target = -9;
      r.walk = true;
    } else if (want && !brake) {
      const turn = wrapA(Math.atan2(want[0], -want[1]) - r.psi);
      steering = clamp(turn * 1.4, -.55, .55);
      target = want[2] * speed * (Math.abs(turn) > 1.4 ? .55 : 1) * slope.k;
      if (r.v < 3 && Math.abs(turn) > .25) {
        const angle = r.psi + clamp(turn, -1, 1) * Math.min(1, dt * 2.4);
        if (!bikeBlocked(r.x, r.y, angle, ranges) || bikeBlocked(r.x, r.y, r.psi, ranges) || r.forceTurn > 0)
          r.psi = angle;
        else refused = true;
        r.walk = true;
      }
    }

    const grip = r.road?.grip ?? 1;
    const acc = brake ? 80 * grip : target > r.v ? (r.v < 0 ? 40 : 24 * Math.sqrt(grip))
      : (target < 0 || want) ? 30 : (r.road?.drag ?? 12);
    const ox = r.x, oy = r.y;
    if (!brake) r.v += slope.a * dt;
    r.v += clamp(target - r.v, -acc * dt, acc * dt);
    r.steer += clamp(steering - r.steer, -dt * 2.4, dt * 2.4);
    const ds = r.v * dt, wob = wobble * clamp(r.v / 18, 0, 1);
    // A held brake also pins the wheels against lateral slope drift.
    if (brake && !r.v) {
      r.blockT = 0;
      r.forceTurn = 0;
      return 0;
    }
    const psi = r.psi + ds * Math.tan(r.steer + wob) / wheelbase;
    const x = r.x + Math.sin(psi) * ds + slope.dx * dt;
    const y = r.y - Math.cos(psi) * ds + slope.dy * dt;
    const stuck = bikeBlocked(r.x, r.y, r.psi, ranges);
    const unchanged = x === r.x && y === r.y && psi === r.psi;
    if (stuck === true || (stuck ? movingAway(r, stuck, x, y) : unchanged || !bikeBlocked(x, y, psi, ranges))) {
      r.x = x; r.y = y; r.psi = psi;
    } else if (!stuck && x !== r.x && !bikeBlocked(x, r.y, psi, ranges)) {
      // A zero-length slide must not reset the automatic reverse timer.
      r.x = x; r.psi = psi; r.v *= .7;
    } else if (!stuck && y !== r.y && !bikeBlocked(r.x, y, psi, ranges)) {
      r.y = y; r.psi = psi; r.v *= .7;
    } else {
      r.v = 0;
      if (target > 0) refused = true;
      if (target < 0 && r.autoRev > 0) { r.autoRev = 0; r.forceTurn = .8 }
    }
    if (r.forceTurn > 0) r.forceTurn -= dt;
    if (want && !reverse && r.autoRev <= 0 && refused) {
      r.blockT = (r.blockT || 0) + dt;
      if (r.blockT > .4) { r.autoRev = .9; r.blockT = 0 }
    } else if (!refused) r.blockT = 0;
    r.psi = wrapA(r.psi);
    return Math.sign(ds) * Math.hypot(r.x-ox, r.y-oy);
  }

  function moveFoot(r, x, y, radius) {
    if (x === r.x && y === r.y) return;
    const ranges = [];
    const obstruction = blocked(x, y, radius, ranges);
    if (!obstruction || (obstruction !== true && obstruction === blocked(r.x, r.y, radius, ranges)
        && movingAway(r, obstruction, x, y))) {
      r.x = x; r.y = y;
    } else if (!blocked(x, r.y, radius, ranges)) {
      r.x = x; r.v *= .85;
    } else if (!blocked(r.x, y, radius, ranges)) {
      r.y = y; r.v *= .85;
    } else r.v = Math.min(r.v, 2);
  }

  return { blocked, bikeBlocked, ride, moveFoot };
}
