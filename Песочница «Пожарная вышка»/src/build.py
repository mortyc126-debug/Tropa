"""Build the single-place fire lookout from the current engine and local scene files."""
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


rep('<title>Осенняя тропа</title>', '<title>Песочница «Пожарная вышка»</title>')
rep('aria-label="Осенняя тропа: езда по лесу"', 'aria-label="Песочница: свободная езда по месту карты"')
rep('<canvas id="map" width="96" height="128" aria-label="карта"></canvas>\n', '')
rep('<button id="bSeed" type="button" title="другой лес и другая тропа (турбаза, деревушка и дорога между ними остаются)">Новый лес</button><button id="bDev" type="button" hidden>Сетка: <b>выкл</b></button>',
    '<button id="bDev" type="button">Сетка: <b>выкл</b></button>')
rep('<div id="loading"><div class="plate" id="loadTxt">Строю лес…</div></div>', '<div id="loading"><div class="plate" id="loadTxt">Прокладываю серпантин…</div></div>')
rep('const GAMEMODE = true;', 'const GAMEMODE = false; // (the sandbox: one fixed forest, the place looks the same every time it is opened)')
rep("const PL = PLACES[(new URLSearchParams(location.search)).get('place') || 'kluchi'] || PLACES.kluchi;",
    "const PL = PLACES.gorny;")
def local(name):
    return (Path(HERE)/name).read_text(encoding="utf-8")

rep("const PL = PLACES.gorny;", "\n".join([local("shadows.js"),local("tower.js"),local("mountain.js"),"const PL = PLACES.gorny;"]))
rep("function shadowBounds(o, v) {", "function shadowBounds(o, v) { if(o.sp?.shadowModel)return towerShadowBounds(o,v);")
rep("const c = castShadowV(o.mask,", "const c = o.sp?.shadowModel ? towerShadow(o,v) : castShadowV(o.mask,")
rep("!base.flat ", "base.flat !== true ")
rep("f.flat || base.flat ?", "f.flat || base.flat === true ?")
rep("const { blocked, ride, moveFoot }", "const { blocked, ride, moveFoot, bikeBlocked }")
rep("if (hh < p) { const lr", "if (hh < p && !ridgeHit(x,y,1) && (y-OY>1210 || hh < p*.32)) { const lr")
rep("col = groundShade(groundColor(x, y), x, y, grid)", "col = ridgeSurface(groundShade(groundColor(x, y), x, y, grid), x, y)")
rep("function terrH(x, y, full = true) {", "function terrH(x, y, full = true) { const high = ridgeHeight(x,y); if(high!==null)return high;")
rep("return deckBlocked(x, y, rad) || npcBlocks(x, y, rad);", "return ridgeHit(x,y,rad) || deckBlocked(x,y,rad) || npcBlocks(x,y,rad);")
rep("partOfDay(DAY.h) + slopeText()", "partOfDay(DAY.h) + slopeText() + ridgeReadout()")
rep("if (o.sp && o.sp.pour) drawPour(o);", "if (o.p==='mtTower') drawSignal(o); if (o.sp && o.sp.pour) drawPour(o);")
rep("ty = R.y - Math.cos(R.psi) * lead - H * .55;", "ty = R.y - Math.cos(R.psi) * lead - H * .55 - towerLook(R.x-OX,R.y-OY,H);")
sys.path.insert(0, str(Path(HERE).parents[1] / 'engine'))
import sandbox_motion
sandbox_motion.apply(rep)
import sandbox_layers
sandbox_layers.apply(rep)
rep("live && !R.foot ? R.v / 30", "live && !R.foot ? Math.abs(R.v) / 30")

# Reset the cached gain target when muting outside the normal audio tick.
rep("SND.master.gain.setTargetAtTime(0, SND.ctx.currentTime, .1);", "SND.master.gain.setTargetAtTime(0,SND.ctx.currentTime,.1); SND.master.gain._last=0;")
rep("last = performance.now(); resetFrameTiming() });", "last = performance.now(); resetFrameTiming(); if (document.hidden && SND.ready) { SND.master.gain.setTargetAtTime(0,SND.ctx.currentTime,.1); SND.master.gain._last=0; } });")

rep("DAY.h = 10.2; { const w = wxNow();", "DAY.h = 10.2; WX.mode = 'clear'; { const w = {...wxNow(), ...STATES.clear, name:'clear'};")
rep('Погода: <b>авто</b>', 'Погода: <b>Ясно</b>')
rep("SC = Math.max(2, Math.round(Math.min(cw, ch * .62) / 180))", "SC = Math.max(2, Math.floor(ch / 355))")
rep("<button id=\"bDev\"", "<button id=\"mtView\" type=\"button\" hidden>С вышки <b>V</b></button><button id=\"mtMapBtn\" type=\"button\">Карта <b>M</b></button><button id=\"bDev\"")
rep("bDev.onclick = toggleDev;", "bDev.onclick = toggleDev;\n" + local("map.js") + local("panorama.js"))
rep("if (L.mat === 'path' || L.mat === 'road' && L.id !== 'road') o.line", "if (!L.fixed && (L.mat === 'path' || L.mat === 'road' && L.id !== 'road')) o.line")
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
