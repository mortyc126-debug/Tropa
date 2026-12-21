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

rep("const PL = PLACES.zales;", "\n".join(local(f + ".js") for f in ("patina","landmarks","yards","houses","relics","public","plots","village")) + "\nconst PL = PLACES.zales;")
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
# RGB arrays inherit Array.prototype.flat, only a boolean flag disables light.
rep("!base.flat ", "base.flat !== true ")
rep("f.flat || base.flat ?", "f.flat || base.flat === true ?")
# The damaged roofs use the original house walls, weathering and projection.
rep("shutBad = [], fallen = 0,", "shutBad = [], form = null, collapse = null, fallen = 0,")
rep("    // the roof: two slopes, a ridge, the gables", """    if(collapse) brokenRoof(M,HW,D,WALL,RIDGE,roofCol,roofP,collapse,seed);
    else {
    // the roof: two slopes, a ridge, the gables""")
rep("    // the chimney: brick, or a tin pipe with a cap","    }\n    // the chimney: brick, or a tin pipe with a cap")
rep("    return M };\n  const sp = t3sprite(build, [0]), ax = sp[0].ax, ay = sp[0].ay;\n  const P = (x, n, z) => t3p([x, n, z]);\n  const L = [], WINS = []; wins.forEach",
    """    if(form)zHouseDetails(M,form,HW,D,WALL,RIDGE,col,trim,roofCol,seed,wins);
    zTangle(M,door<0?HW-10:-HW+10,-6,18,seed,7);
    return ZV.raise(zAge(M,seed),1.43) };
  const sp = t3sprite(build, [0]), ax = sp[0].ax, ay = sp[0].ay;
  const P = (x, n, z) => t3p([x, n, z]);
  const L = [], WINS = []; wins.forEach""")
rep("  // the things set about it are in the way too", """  if(form==='porch')solids.push([-35,0,9,13]);
  if(form==='shed')solids.push([HW,-D+4,HW+21,0]);
  // the things set about it are in the way too""")
rep("door - 4.5, -.4", "door - 5.6, -.4", 2)
rep("door + 4.5, -.4", "door + 5.6, -.4", 2)
# Keep the original vent and bucket, vary the repairs on each outhouse.
rep("PF.loo = () =>", "PF.loo = ({seed=1}) =>")
rep("// a bucket by the wall\n    return M }, [0]);", """// a bucket by the wall
    if(seed%3===0)ZV.boarded(M,0,-1.4,6,6,true);
    if(seed%3===1)zVines(M,-6,-2,14,seed,1);
    zTangle(M,5,-2,7,seed,6);
    return ZV.raise(zAge(M,seed),1.38) }, [0]);""")
# Cold stoves and unlit windows throughout the village.
rep("smoke: chim === 'none' ? [] : [[ch[0], ch[1]]]", "smoke: []")
rep("lights: L, wins: WINS, drip: [[e0[0], e0[1], e1[0], e1[1], eave]]",
    "lights: [], wins: [], drip: [[e0[0], e0[1]-.43*eave, e1[0], e1[1]-.43*eave, 1.43*eave]]")
sys.path.insert(0, str(Path(HERE).parents[1] / 'engine'))
import sandbox_motion
sandbox_motion.apply(rep)
import sandbox_layers
sandbox_layers.apply(rep)
rep("live && !R.foot ? R.v / 30", "live && !R.foot ? Math.abs(R.v) / 30")

# Reset the cached gain target when muting outside the normal audio tick.
rep("SND.master.gain.setTargetAtTime(0, SND.ctx.currentTime, .1);", "muteVillageMaster();")
rep("last = performance.now(); resetFrameTiming() });", "last = performance.now(); resetFrameTiming(); if (document.hidden && SND.ready) muteVillageMaster() });")

rep("DAY.h = 10.2; { const w = wxNow();", "DAY.h = 10.2; WX.mode = 'clear'; { const w = {...wxNow(), ...STATES.clear, name:'clear'};")
rep('Погода: <b>авто</b>', 'Погода: <b>Ясно</b>')
rep("SC = Math.max(2, Math.round(Math.min(cw, ch * .62) / 180))", "SC = Math.max(2, Math.floor(ch / 355))")
rep("<button id=\"bDev\"", "<button id=\"zMapBtn\" type=\"button\">Карта <b>M</b></button><button id=\"bDev\"")
rep("bDev.onclick = toggleDev;", "bDev.onclick = toggleDev;\n" + local("map.js"))
rep("    // the shoulders: loose and lighter", """    if (u < .25 && vn(x*.038,y*.05,53)>.43 && h2(x,y,26)>.23+u*2.7)
      c=cmix(c,G.grass[1],.68);
    // the shoulders: loose and lighter""")

rep("else if (st < .03) c = PAL.stone[2] }", "else if (st < .03) c = PAL.stone[2]; if (L.id === 'square') c=zSquare(c,x,y) }")
rep("ty = R.y - Math.cos(R.psi) * lead - H * .55;", "ty = R.y - Math.cos(R.psi) * lead - H * .55 - zalesLookUp(R.x-OX,R.y-OY,H);")
rep("if (L.mat === 'path' || L.mat === 'road' && L.id !== 'road') o.line", "if (!L.fixed && (L.mat === 'path' || L.mat === 'road' && L.id !== 'road')) o.line")
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
