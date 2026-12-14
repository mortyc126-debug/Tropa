// The map owns region contents. This module owns when to load or release them.
function createRegionStream({ size, radius, retention, regions, key, load, release }) {
  const offsets = [];
  for (let j = -radius; j <= radius; j++) for (let i = -radius; i <= radius; i++)
    offsets.push({ i, j, distance: i * i + j * j });
  offsets.sort((a, b) => a.distance - b.distance);
  let last = -Infinity, centerI, centerJ, settled = false;

  function update(x, y, now, force) {
    const i = Math.floor(x / size), j = Math.floor(y / size);
    // Respond to a boundary crossing immediately. Pace the remaining strip
    // one region at a time so object generation can start between loads.
    if (!force && centerI === i && centerJ === j && (settled || now - last < .06))
      return false;
    last = now;
    centerI = i; centerJ = j;
    settled = true;
    let made = 0;
    for (const offset of offsets) {
      const ci = i + offset.i, cj = j + offset.j;
      if (regions.has(key(ci, cj))) continue;
      if (!force && made === 1) { settled = false; break }
      load(ci, cj);
      made++;
    }
    for (const [id, region] of regions) {
      if (Math.abs(region.i - i) > retention || Math.abs(region.j - j) > retention)
        release(id);
    }
    return true;
  }
  return { update };
}

// Objects enter once at creation. Worker-owned and already built items leave the
// queue even if they finished during startup or through a collision lookup.
function createBuildQueue() {
  const pending = new Map();
  const order = [];
  let dirty = false, sortedAt = -Infinity;
  function add(o) {
    if (pending.has(o)) return;
    pending.set(o, { object: o, distance: 0 });
    dirty = true;
  }
  // Worker replies arrive between frames. Insert against the last sorted
  // position, keeping earlier entries ahead of new ones at equal distance.
  let originX, originY;
  function resume(o) {
    if (dirty || sortedAt === -Infinity) return add(o);
    if (pending.has(o) || o.ready || o.waiting) return;
    const distance = Math.hypot(o.x - originX, o.y - originY);
    let lo = 0, hi = order.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (order[mid].distance > distance) lo = mid + 1;
      else hi = mid;
    }
    const item = {object:o, distance};
    pending.set(o, item);
    order.splice(lo, 0, item);
  }
  function remove(o) {
    if (pending.delete(o)) {
      order.length = 0;
      dirty = true;
    }
  }
  function sortPending(x, y) {
    order.length = 0;
    for (const item of pending.values()) {
      const o = item.object;
      if (o.ready || o.waiting) pending.delete(o);
      else {
        item.distance = Math.hypot(o.x - x, o.y - y);
        order.push(item);
      }
    }
    // Stable sort preserves insertion order for ties. Reverse once to pop the nearest.
    order.sort((a, b) => a.distance - b.distance);
    order.reverse();
  }
  function prepare(x, y, now) {
    if (!pending.size || (!dirty && now - sortedAt <= 1500)) return;
    originX = x; originY = y;
    sortPending(x, y);
    dirty = false;
    sortedAt = now;
  }
  function step(build) {
    const o = order[order.length - 1].object;
    if (o.ready || o.waiting || build(o)) {
      order.pop();
      pending.delete(o);
    }
    return o;
  }
  return { add, resume, remove, prepare, step, get length() { return pending.size } };
}

// Preserve iteration order and the original array reference when releasing a region.
function removeMembers(list, gone) {
  let write = 0;
  for (let read = 0; read < list.length; read++) {
    const o = list[read];
    if (!gone.has(o)) list[write++] = o;
  }
  list.length = write;
}

// Called when the tree library refreshes its priorities. Retain the shared rest
// sprite while any region needs it, and never invalidate a pending worker reply.
function expireTree(library, entry, now, stats) {
  if (now - entry.used <= 25 || entry.asked || entry.fasked) return;
  if (entry.fcv) {
    for (const o of entry.users) o.fcv = null;
    for (const pose of entry.fcv) pose.tile?.close?.();
    entry.fcv = null;
    stats.dropped++;
  }
  entry.T = null;
  entry.frm = null;
  if (!entry.users.length) library.delete(entry.key);
}
