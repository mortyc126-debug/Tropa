"""Build the single-place hill from the current engine and local scene files."""
from pathlib import Path
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'Осенняя тропа (2)', 'index.html')
out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..')
s = open(SRC, encoding='utf-8').read()


def rep(old, new, n=1):
    global s
    c = s.count(old)
    if c != n:
        sys.exit(f'expected {n} match(es), found {c} for: {old[:100]!r}')
    s = s.replace(old, new)


rep('<title>Осенняя тропа</title>', '<title>Песочница «Дубовый холм»</title>')
rep('aria-label="Осенняя тропа: езда по лесу"', 'aria-label="Песочница: свободная езда по месту карты"')
rep('<canvas id="map" width="96" height="128" aria-label="карта"></canvas>\n', '')
rep('<button id="bSeed" type="button" title="другой лес и другая тропа (турбаза, деревушка и дорога между ними остаются)">Новый лес</button><button id="bDev" type="button" hidden>Сетка: <b>выкл</b></button>',
    '<button id="bDev" type="button">Сетка: <b>выкл</b></button>')
rep('<div id="loading"><div class="plate" id="loadTxt">Строю лес…</div></div>', '<div id="loading"><div class="plate" id="loadTxt">Строю дубраву…</div></div>')
rep('const GAMEMODE = true;', 'const GAMEMODE = false; // (the sandbox: one fixed forest, the place looks the same every time it is opened)')
rep("const PL = PLACES[(new URLSearchParams(location.search)).get('place') || 'kluchi'] || PLACES.kluchi;",
    "const PL = PLACES.koltso;")
def local(name):
    return (Path(HERE)/name).read_text(encoding="utf-8")

rep("const PL = PLACES.koltso;", local("relief.js") + "\n" + local("hill.js") + "\n" + local("oak.js") + "\n" + local("fur.js") + "\n" + local("squirrels.js") + "\n" + local("bath.js") + "\nconst PL = PLACES.koltso;")
# Reuse the forest worker for an already-grown skeleton. Keep the two
# bearing limbs rigid in both the worker and the foreground renderer.
rep("const T = scaleTree(TREE_KINDS[j.k]", "const T = j.summit || scaleTree(TREE_KINDS[j.k]")
rep("const dx = bend * H * .045", "const dx = (T.fixedBase ? clamp((z-88)/42,0,1) : 1) * bend * H * .045", 2)
rep("if (m.poses) {\n    if (!E.cv", "if (E.summit) return finishOakWind(E, m.frames);\n  if (m.poses) {\n    if (!E.cv")
# The spiral is sampled analytically. Avoid multiplying segment count by eight.
rep("o.line = wanderLine(o.line,", "if (L.id !== 'spiral') o.line = wanderLine(o.line,")
rep("col = groundShade(groundColor(x, y), x, y, grid)", "col = hillSurface(groundShade(groundColor(x, y), x, y, grid), x, y)")
rep("function terrH(x, y, full = true) {", "function terrH(x, y, full = true) { const hill=hillHeight(x,y); if(hill!==null)return hill;")
rep("return deckBlocked(x, y, rad) || npcBlocks(x, y, rad);", "return hillHit(x, y, rad) || deckBlocked(x, y, rad) || npcBlocks(x, y, rad);")
rep("stepBirds(dt); stepTracks(dt)", "stepSquirrels(dt); stepBath(dt); stepBirds(dt); stepTracks(dt)")
rep("list.push([rkey, null]);", "list.push([rkey, null]); queueSquirrels(list);")
rep("if (o && o.bird) { drawBird(o.bird);", "if (o?.oakLife) { o.oakLife(); continue } if (o && o.bird) { drawBird(o.bird);")
rep("treeBird && r < .32", "treeBird && !B.node?.hill && r < .32")
rep("objsIn(cx0 - 60, cy0 - 20, cx0 + W + 60, cy0 + H + 110)", "objsIn(cx0 - 165, cy0 - 20, cx0 + W + 165, cy0 + H + 310)")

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
rep("function heroSprite(kind, d, f) {", local("roma.js") + "\nfunction heroSprite(kind, d, f) {")
rep("kind === 'run' ? { run: f / NPC_WALKN }", "kind === 'run' ? (HERO.id === 'roma' ? romaStride(f / heroFrames(kind)) : { run: f / NPC_WALKN })")
rep("kind === 'walk' || kind === 'run' ? NPC_WALKN : 2", "heroFrames(kind)")
rep("R.gf = Math.floor(R.gp) % NPC_WALKN", "const frames = heroFrames(R.gk); R.gf = Math.floor(R.gp * frames / NPC_WALKN) % frames")
rep("bob = walk == null ? 0", "bob = pose.rise ?? (walk == null ? 0")
rep("Math.abs(cw) * .6, sway", "Math.abs(cw) * .6), sway")
rep("if (hx) { hd = hx[0]; el = hx[1] }", "if (pose.arms) [hd, el] = pose.arms[s]; else if (hx) { hd = hx[0]; el = hx[1] }")
rep("partOfDay(DAY.h) + slopeText()", "partOfDay(DAY.h) + slopeText() + hillReadout()")
rep("live && !R.foot ? R.v / 30", "live && !R.foot ? Math.abs(R.v) / 30")

# Reset the cached gain target when muting outside the normal audio tick.
rep("SND.master.gain.setTargetAtTime(0, SND.ctx.currentTime, .1);", "muteHillMaster();")
rep("last = performance.now(); resetFrameTiming() });", "last = performance.now(); resetFrameTiming(); if (document.hidden && SND.ready) muteHillMaster() });")

rep("DAY.h = 10.2; { const w = wxNow();", "DAY.h = 10.2; WX.mode = 'clear'; { const w = {...wxNow(), ...STATES.clear, name:'clear'};")
rep('Погода: <b>авто</b>', 'Погода: <b>Ясно</b>')
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
