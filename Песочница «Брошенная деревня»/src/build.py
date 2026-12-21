"""Build the single-place village from the current engine and local scene files."""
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


rep('<title>Осенняя тропа</title>', '<title>Песочница «Брошенная деревня»</title>')
rep('aria-label="Осенняя тропа: езда по лесу"', 'aria-label="Песочница: свободная езда по месту карты"')
rep('<canvas id="map" width="96" height="128" aria-label="карта"></canvas>\n', '')
rep('<button id="bSeed" type="button" title="другой лес и другая тропа (турбаза, деревушка и дорога между ними остаются)">Новый лес</button><button id="bDev" type="button" hidden>Сетка: <b>выкл</b></button>',
    '<button id="bDev" type="button">Сетка: <b>выкл</b></button>')
rep('<div id="loading"><div class="plate" id="loadTxt">Строю лес…</div></div>', '<div id="loading"><div class="plate" id="loadTxt">Строю деревню…</div></div>')
rep('const GAMEMODE = true;', 'const GAMEMODE = false; // (the sandbox: one fixed forest, the place looks the same every time it is opened)')
rep("const PL = PLACES[(new URLSearchParams(location.search)).get('place') || 'kluchi'] || PLACES.kluchi;",
    "const PL = PLACES.zales;")
def local(name):
    return (Path(HERE)/name).read_text(encoding="utf-8")

rep("const PL = PLACES.zales;", local("village.js") + "\nconst PL = PLACES.zales;")
# A tree species available to both renderers, including the default worker.
import json
apple=local("apple.js")
rep("const TREE_KINDS = { oak:", "const TREE_KINDS = { apple:growApple, oak:",2)
rep("function growBroad(seed, o, P) { const r = mulberry(seed), S = [], LV = [], MK = [];\n",
    apple+"\nfunction growBroad(seed, o, P) { const r = mulberry(seed), S = [], LV = [], MK = [];\n")
rep("const TREE_WSRC = ", "const TREE_WSRC = "+json.dumps('"use strict";'+apple+"\n")+" + ")
rep("function newKind(o) {", "function newKind(o) { if(o.hint?.bt==='apple')return {k:'apple'};")
rep("T.BER) sp.push({ c: p, R: .75", "T.BER) sp.push({ c: p, R: T.fruitRadius || .75",2)
rep("const NEW_LSP = { oak:", "const NEW_LSP = { apple:'oak', oak:")
rep("TREE_N = { spruce:", "TREE_N = { apple:8, spruce:")
# Both damaged roofs use the original house walls, weathering and projection.
rep("shutBad = [], fallen = 0,", "shutBad = [], collapse = null, fallen = 0,")
rep("    // the roof: two slopes, a ridge, the gables", """    if(collapse) brokenRoof(M,HW,D,WALL,RIDGE,roofCol,roofP,collapse,seed);
    else {
    // the roof: two slopes, a ridge, the gables""")
rep("    // the chimney: brick, or a tin pipe with a cap","    }\n    // the chimney: brick, or a tin pipe with a cap")
# Cold stoves and unlit windows in all three empty cottages.
rep("smoke: chim === 'none' ? [] : [[ch[0], ch[1]]]", "smoke: []")
rep("lights: L, wins: WINS, drip: [[e0[0], e0[1], e1[0], e1[1], eave]]",
    "lights: [], wins: [], drip: [[e0[0], e0[1], e1[0], e1[1], eave]]")
sys.path.insert(0, str(Path(HERE).parents[1] / 'engine'))
import sandbox_motion
sandbox_motion.apply(rep)
rep("live && !R.foot ? R.v / 30", "live && !R.foot ? Math.abs(R.v) / 30")

# Reset the cached gain target when muting outside the normal audio tick.
rep("SND.master.gain.setTargetAtTime(0, SND.ctx.currentTime, .1);", "muteVillageMaster();")
rep("last = performance.now(); resetFrameTiming() });", "last = performance.now(); resetFrameTiming(); if (document.hidden && SND.ready) muteVillageMaster() });")

rep("DAY.h = 10.2; { const w = wxNow();", "DAY.h = 10.2; WX.mode = 'clear'; { const w = {...wxNow(), ...STATES.clear, name:'clear'};")
rep('Погода: <b>авто</b>', 'Погода: <b>Ясно</b>')
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
