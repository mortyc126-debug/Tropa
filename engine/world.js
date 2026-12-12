// The map owns region contents. This module owns when to load or release them.
function createRegionStream({ size, radius, retention, regions, key, load, release }) {
  const offsets = [];
  for (let j = -radius; j <= radius; j++) for (let i = -radius; i <= radius; i++)
    offsets.push({ i, j, distance: i * i + j * j });
  offsets.sort((a, b) => a.distance - b.distance);
  let last = -Infinity, centerI, centerJ, settled = false;

  function update(x, y, now, force) {
    if (!force && now - last < .4) return false;
    last = now;
    const i = Math.floor(x / size), j = Math.floor(y / size);
    if (!force && settled && centerI === i && centerJ === j) return true;
    centerI = i; centerJ = j;
    settled = true;
    let made = 0;
    for (const offset of offsets) {
      const ci = i + offset.i, cj = j + offset.j;
      if (regions.has(key(ci, cj))) continue;
      if (!force && made === 2) { settled = false; break }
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
  const pending = new Set();
  const order = [];
  let dirty = false, sortedAt = -Infinity;
  function add(o) {
    pending.add(o);
    dirty = true;
  }
  function remove(o) {
    if (pending.delete(o)) {
      order.length = 0;
      dirty = true;
    }
  }
  function sortPending(x, y) {
    order.length = 0;
    for (const o of pending) {
      if (o.ready || o.waiting) pending.delete(o);
      else order.push(o);
    }
    // Set iteration keeps creation order for equal distances. Pop nearest first.
    order.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    order.reverse();
  }
  function prepare(x, y, now) {
    if (!pending.size || (!dirty && now - sortedAt <= 1500)) return;
    sortPending(x, y);
    dirty = false;
    sortedAt = now;
  }
  function step(build) {
    const o = order[order.length - 1];
    if (o.ready || o.waiting || build(o)) {
      order.pop();
      pending.delete(o);
    }
    return o;
  }
  return { add, remove, prepare, step, get length() { return pending.size } };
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
    entry.fcv = null;
    stats.dropped++;
  }
  entry.T = null;
  entry.frm = null;
  if (!entry.users.length) library.delete(entry.key);
}
