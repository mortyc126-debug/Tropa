"""Movement shared by the hill and village previews."""
from pathlib import Path


def apply(rep):
    # Include the frame between the wheel contacts for thin sign and trail posts.
    rep("blocked(x - sx * 7.5, y - sy * 7.5, 1.4, ranges) ||", """blocked(x - sx * 7.5, y - sy * 7.5, 1.4, ranges) ||
          blocked(x + sx * 9, y + sy * 9, 1.5, ranges) ||
          blocked(x + sx * 3, y + sy * 3, 1.8, ranges) ||
          blocked(x - sx * 3.75, y - sy * 3.75, 1.8, ranges) ||""")
    # Trial gait for all playable characters in this sandbox.
    rep("walk: 13, run: 34", "walk: 13, run: 30")
    rep("HERO_RUN = 24", "HERO_RUN = 22")
    rep("moveFoot(R, nx, ny, rad);", "const oldX=R.x, oldY=R.y; moveFoot(R, nx, ny, rad); const travelled=Math.hypot(R.x-oldX,R.y-oldY);")
    rep("if (R.v > .4) { const g0", "if (R.v > .4 && travelled > .001) { const g0")
    rep("R.gp += s / cyc", "R.gp += travelled / cyc")
    rep(".3 + (1 - Math.abs(cw)) * 1.1", ".08 + sw * sw * .56")
    rep("pose.lean ?? (run ? 1.1", "pose.lean ?? (run ? 1.45")
    rep("1 - ph * 1.9 - sg * 1.6, lift(legH * .52) + sg * 2.4 + Math.max(0, ph) * .5",
        "1 - ph * 1.85 - sg * 2.1, lift(legH * .51) + sg * 1.23 + Math.max(0, ph) * .48")
    rep("1 - ph * 3.2 + Math.max(0, -ph) * 1.2 + sg * .6, bob + .6 + sg * 1.8 + Math.max(0, -ph - .2) * 3.4",
        "1 - ph * 3.55 + sg * 1.25, .6 + sg * 1.65 + Math.max(0, -ph - .5) * 2 + sw * sw * .42")
    rep("1 - LN - ph * 1.7 + .5, lift(shZ) - H * .16", "1 - LN - ph * 2.46 + 1.02, lift(shZ) - H * .168 + .66 * Math.max(0,-ph)")
    rep("s * (shW - .25), el[1] - 1.9 - ph * .5, el[2] + 1.1 + Math.max(0, ph) * .6",
        "s * (shW + .06), el[1] - 2.76, el[2] + .48 + ph * 1.46")
    # Renderer-only overrides. Dasha keeps the original eight frames.
    rep("function heroSprite(kind, d, f) {", Path(__file__).with_name("roma.js").read_text(encoding="utf-8") + "\nfunction heroSprite(kind, d, f) {")
    rep("kind === 'run' ? { run: f / NPC_WALKN }", "kind === 'run' ? (HERO.id === 'roma' ? romaStride(f / heroFrames(kind)) : { run: f / NPC_WALKN })")
    rep("kind === 'walk' || kind === 'run' ? NPC_WALKN : 2", "heroFrames(kind)")
    rep("R.gf = Math.floor(R.gp) % NPC_WALKN", "const frames = heroFrames(R.gk); R.gf = Math.floor(R.gp * frames / NPC_WALKN) % frames")
    rep("bob = walk == null ? 0", "bob = pose.rise ?? (walk == null ? 0")
    rep("Math.abs(cw) * .6, sway", "Math.abs(cw) * .6), sway")
    rep("if (hx) { hd = hx[0]; el = hx[1] }", "if (pose.arms) [hd, el] = pose.arms[s]; else if (hx) { hd = hx[0]; el = hx[1] }")
