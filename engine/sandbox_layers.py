"""Stable world order and per-pose vegetation clipping for scene builds."""
from pathlib import Path


def apply(rep):
    layers = Path(__file__).with_suffix('.js').read_text(encoding='utf-8')
    rep("function bucketAdd(o) {", layers + "\nfunction bucketAdd(o) { o.paintIndex ??= ++scenerySerial;")
    # Include roofs and spires even if the whole footprint is outside the viewport.
    rep("if (o.kind === 'prefab') for (const [a, b, c, d] of PF_SOLIDS(o))", """if (o.kind === 'prefab') {
    const {ax, ay, s} = pfBuild(o);
    bx0 = Math.min(bx0, o.x - ax); by0 = Math.min(by0, o.y - ay);
    bx1 = Math.max(bx1, o.x - ax + s.w); by1 = Math.max(by1, o.y - ay + s.h);
  }
  if (o.kind === 'prefab') for (const [a, b, c, d] of PF_SOLIDS(o))""")
    rep('VIS.map(o => [vegetationDepth(o, R, rkey, SOFT[o.t], RLIFT, ROXS, ROYS, RW, RH), o])',
        'VIS.map(o => [o.flat ? o.y - 1e4 : o.y, o])')
    rep("list.sort((a, b) => a[0] - b[0]);", "list.sort(sceneOrder);")
    rep("for (const b of INB) if (b.ready && VIS.includes(b)) drawSway(b, Math.round(b.x - b.ax + (b.kx || 0)), Math.round(b.y - b.ay + (b.ky || 0)), Math.round(R.y - RLIFT) - 2); continue }",
        "continue }")
    rep("if (o.fcv || o.bp && Math.abs(o.bp) > .02) drawSway(o, x, y);",
        """const clipped = clipPlant(o, R, RF, rkey, cx0, cy0);
    if (o.fcv || o.bp && Math.abs(o.bp) > .02) drawSway(o, x, y);""")
    rep("o._dx = x; o._dy = y;", "if (clipped) ctx.restore(); o._dx = x; o._dy = y;")
