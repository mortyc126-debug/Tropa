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
      ctx.drawImage(o.fcv[k], x, y);
      if (f > .1 && k + 1 < o.fcv.length) {
        ctx.globalAlpha = Math.min(1, f * 1.1);
        ctx.drawImage(o.fcv[k + 1], x, y);
        ctx.globalAlpha = 1;
      }
    }
    if (local) ctx.restore();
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

  return { drawContact, paintLamp, drawVegetation, drawBloom };
}
