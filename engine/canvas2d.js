// The caller chooses poses and orders the scene. The renderer owns Canvas operations and caches.
function createCanvasRenderer({ ctx, objLift, treeTypes, falloff, clamp }) {
  // World-space paths follow the camera transform at fill time. Weak keys let unloaded trees go.
  const contactPaths = new WeakMap();
  function drawContact(o) {
    const x = o.x + .5, y = o.y + .5 - objLift(o);
    let entry = contactPaths.get(o);
    if (!entry || entry.x !== x || entry.y !== y || entry.mw !== o.mw || entry.type !== o.type) {
      const rx = treeTypes.has(o.type) ? clamp(o.mw * .12, 4, 9) : clamp(o.mw * .28, 2.5, 8);
      const path = new Path2D();
      path.ellipse(x, y, rx, Math.max(1.6, rx * .42), 0, 0, Math.PI * 2);
      entry = { x, y, mw: o.mw, type: o.type, path };
      contactPaths.set(o, entry);
    }
    ctx.fill(entry.path);
  }

  // Lamps have fixed geometry and colour. Keep only the last gradient at the exact current
  // intensity. Flickering lights replace it, so no rounding or history of old levels is needed.
  function lampGradient(L, S, fl, tint) {
    const key = tint ? 'tintGradient' : 'poolGradient';
    const previous = S[key];
    if (previous && previous.level === fl) return previous.gradient;
    const r = tint ? S.r * .85 : S.r, g = L.createRadialGradient(0, 0, 0, 0, 0, r);
    if (tint) {
      g.addColorStop(0, `rgba(${S.tint},${.75 * fl})`);
      g.addColorStop(.5, `rgba(${S.tint},${.35 * fl})`);
      g.addColorStop(1, `rgba(${S.tint},0)`);
    } else {
      const a = S.a * fl;
      if (S.fall === 'sq') for (const [u, k] of falloff) g.addColorStop(u, `rgba(${S.c},${a * k})`);
      else { g.addColorStop(0, `rgba(${S.c},${a})`); g.addColorStop(1, `rgba(${S.c},0)`) }
    }
    S[key] = { level: fl, gradient: g };
    return g;
  }
  function paintLamp(L, S, fl, tint) {
    L.save(); L.translate(S.x, S.y); L.scale(1, S.sy || 1);
    const r = tint ? S.r * .85 : S.r;
    L.fillStyle = lampGradient(L, S, fl, tint);
    L.fillRect(-r, -r, r * 2, r * 2);
    L.restore();
  }

  function drawVegetation(o, x, y, pose, shear, clipY) {
    const local = shear || clipY !== undefined;
    if (local) {
      ctx.save();
      if (clipY !== undefined) {
        ctx.beginPath();
        ctx.rect(x - 20, clipY, o.mw + 40, o.mh + 20);
        ctx.clip();
      }
      if (shear) {
        const foot = Math.round(o.y + (o.ky || 0));
        ctx.transform(1, 0, -shear, 1, shear * foot, 0);
      }
    }
    if (!o.fcv) ctx.drawImage(o.cv, x, y);
    else {
      const c = clamp(pose, 0, o.fcv.length - 1), k = Math.floor(c), f = c - k;
      paintPose(ctx, o.fcv[k], x, y);
      if (f > .1 && k + 1 < o.fcv.length) {
        ctx.globalAlpha = Math.min(1, f * 1.1);
        paintPose(ctx, o.fcv[k + 1], x, y);
        ctx.globalAlpha = 1;
      }
    }
    if (local) ctx.restore();
  }

  // Integer world coordinates keep the cable crisp under camera translation.
  // Overlaps require another paint because these colours are translucent.
  function pixelLine(points) {
    const path = new Path2D(), seen = new Set(), repeats = [];
    for (let i = 2; i < points.length; i += 2) {
      const x = points[i-2], y = points[i-1];
      const dx = points[i]-x, dy = points[i+1]-y;
      const steps = points.length === 4 ? Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))
        : Math.max(Math.abs(dx), Math.abs(dy));
      for (let k = i === 2 ? 0 : 1; k <= steps; k++) {
        const px = Math.round(x + (steps ? dx*k/steps : 0));
        const py = Math.round(y + (steps ? dy*k/steps : 0));
        const key = px + ',' + py;
        if (seen.has(key)) repeats.push(px, py);
        else { seen.add(key); path.rect(px, py, 1, 1); }
      }
    }
    return {path, repeats};
  }

  const cables = new WeakMap(), projections = new WeakMap();
  function lineFor(cache, wire, points) {
    let entry = cache.get(wire);
    if (!entry || entry.points.length !== points.length ||
        points.some((value, i) => value !== entry.points[i])) {
      entry = {points, ...pixelLine(points)};
      cache.set(wire, entry);
    }
    return entry;
  }

  function paintLine({path, repeats}) {
    ctx.fill(path);
    for (let i = 0; i < repeats.length; i += 2)
      ctx.fillRect(repeats[i], repeats[i+1], 1, 1);
  }

  function paintCable(wire, points) {
    const line = lineFor(cables, wire, points);
    if (!wire.thin) {
      ctx.save();
      ctx.translate(0, 1);
      ctx.fillStyle = 'rgba(20,20,24,.35)';
      paintLine(line);
      ctx.translate(0, -2);
      ctx.fillStyle = wire.hv ? 'rgba(200,204,210,.4)' : 'rgba(150,150,156,.3)';
      paintLine(line);
      ctx.restore();
    }
    ctx.fillStyle = wire.thin ? 'rgba(34,32,34,.85)' : wire.hv ? 'rgba(78,80,86,.95)' : 'rgba(22,22,26,.97)';
    paintLine(line);
  }

  function paintCableShadow(wire, x0, y0, x1, y1) {
    if (x0 === x1 && y0 === y1) return;
    paintLine(lineFor(projections, wire, [x0, y0, x1, y1]));
  }

  function drawBloom(source, target, scale) {
    const w = Math.max(8, (source.width * scale) >> 3);
    const h = Math.max(8, (source.height * scale) >> 3);
    if (target.width !== w || target.height !== h) {
      target.width = w;
      target.height = h;
    }
    const bg = target.getContext('2d');
    bg.imageSmoothingEnabled = true;
    bg.globalCompositeOperation = 'copy';
    bg.drawImage(source, 0, 0, w, h);
    bg.globalCompositeOperation = 'multiply';
    for (let n = 0; n < 3; n++) bg.drawImage(target, 0, 0);
  }

  return { paintCable, paintCableShadow, drawContact, paintLamp, drawVegetation, drawBloom };
}

// Retain the logical dimensions for branch coordinates. One transparent texel
// around the visible pixels keeps the same sampling at sheared edges.
function treePose(width, height, pixels, bounds) {
  const [left, top, right, bottom] = bounds;
  const dx = right < 0 ? 0 : Math.max(0, left - 1);
  const dy = right < 0 ? 0 : Math.max(0, top - 1);
  const w = Math.min(width, right + 2) - dx, h = Math.min(height, bottom + 2) - dy;
  const worker = typeof document === 'undefined';
  const surface = worker ? new OffscreenCanvas(w, h) : document.createElement('canvas');
  if (!worker) { surface.width = w; surface.height = h; }
  surface.getContext('2d').putImageData(new ImageData(pixels, width, height), -dx, -dy);
  const tile = worker ? surface.transferToImageBitmap() : surface;
  return {tile, dx, dy, width, height};
}

// Keep the raw arrays intact until the whole batch has transferred. If the
// browser cannot create or send bitmaps, the caller can still send the arrays.
function sendTreeBitmaps(job, frames, bounds) {
  const poses = [];
  try {
    for (let i = 0; i < frames.length; i++) {
      poses.push(treePose(job.box.w, job.box.h, frames[i], bounds[i]));
    }
    postMessage({id:job.id, poses}, poses.map(p => p.tile));
    return true;
  } catch {
    for (const pose of poses) pose.tile.close();
    return false;
  }
}

function treeBitmapSource() {
  return '\n' + treePose.toString() + '\n' + sendTreeBitmaps.toString();
}

function paintPose(target, frame, x, y) {
  if (frame.tile) target.drawImage(frame.tile, x + frame.dx, y + frame.dy);
  else target.drawImage(frame, x, y);
}

function poseMask(frame) {
  const image = frame.tile || frame;
  const {width, height} = image;
  let surface = image;
  if (!image.getContext) {
    surface = document.createElement('canvas');
    surface.width = width; surface.height = height;
    surface.getContext('2d').drawImage(image, 0, 0);
  }
  const data = surface.getContext('2d').getImageData(0, 0, width, height).data;
  const mask = new Uint8Array(frame.width * frame.height);
  const offset = frame.tile ? frame.dy * frame.width + frame.dx : 0;
  for (let y = 0; y < height; y++) {
    const row = offset + y * frame.width;
    for (let x = 0; x < width; x++) mask[row + x] = data[(y * width + x) * 4 + 3] > 0;
  }
  return mask;
}

// A bush can overlap a wheel before its root touches the bike. Use projected
// bounds, including the lean of a bent plant, even when the bike is stopped.
function vegetationDepth(o, rider, depth, soft, lift, ox, oy, width, height) {
  if (o.flat) return o.y - 1e4;
  if (o.inB) return Math.min(o.y, depth - .05);
  if (rider.foot || o.y < depth || !(soft || o.params?.underRide)) return o.y;
  const x = o.x - o.ax + (o.kx || 0);
  const y = o.y - o.ay + (o.ky || 0) + (o.wob || 0);
  const left = rider.x - ox, top = rider.y - lift - oy;
  const lean = Math.abs((o.bp || 0) * (soft?.sh || 0)) * o.mh + 1;
  if (x + o.mw + lean < left || x - lean > left + width ||
      y + o.mh + 1 < top || y - 1 > top + height) return o.y;
  return depth - .05;
}
