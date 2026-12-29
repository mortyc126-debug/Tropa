"""Build the single-place hill from the current engine and local scene files."""
from pathlib import Path
import os, sys
import hooks

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'engine', 'base.html')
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
hooks.tree(rep, local)
# The spiral is sampled analytically. Avoid multiplying segment count by eight.
rep("o.line = wanderLine(o.line,", "if (L.id !== 'spiral') o.line = wanderLine(o.line,")
rep("col = groundShade(groundColor(x, y, hit), x, y, grid)", "col = hillSurface(groundShade(groundColor(x, y, hit), x, y, grid), x, y)")
rep("function terrH(x, y, full = true) {", "function terrH(x, y, full = true) { const hill=hillHeight(x,y); if(hill!==null)return hill;")
rep("return deckBlocked(x, y, rad) || npcBlocks(x, y, rad);", "return hillHit(x, y, rad) || deckBlocked(x, y, rad) || npcBlocks(x, y, rad);")
hooks.life(rep, local)
sys.path.insert(0, str(Path(HERE).parents[1] / 'engine'))
import sandbox_motion
sandbox_motion.apply(rep)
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
