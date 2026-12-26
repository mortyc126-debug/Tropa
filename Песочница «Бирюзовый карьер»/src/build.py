"""Build the single-place flooded quarry from the current engine and local scene files."""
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


rep('<title>Осенняя тропа</title>', '<title>Песочница «Бирюзовый карьер»</title>')
rep('aria-label="Осенняя тропа: езда по лесу"', 'aria-label="Песочница: свободная езда по месту карты"')
rep('<canvas id="map" width="96" height="128" aria-label="карта"></canvas>\n', '')
rep('<button id="bSeed" type="button" title="другой лес и другая тропа (турбаза, деревушка и дорога между ними остаются)">Новый лес</button><button id="bDev" type="button" hidden>Сетка: <b>выкл</b></button>',
    '<button id="bDev" type="button">Сетка: <b>выкл</b></button>')
rep('<div id="loading"><div class="plate" id="loadTxt">Строю лес…</div></div>', '<div id="loading"><div class="plate" id="loadTxt">Готовлю карьер…</div></div>')
rep('const GAMEMODE = true;', 'const GAMEMODE = false; // (the sandbox: one fixed forest, the place looks the same every time it is opened)')
rep("const PL = PLACES[(new URLSearchParams(location.search)).get('place') || 'kluchi'] || PLACES.kluchi;",
    "const PL = PLACES.almaz;")
def local(name):
    return (Path(HERE)/name).read_text(encoding="utf-8")

rep("const PL = PLACES.almaz;", "\n".join([local("shadows.js"),local("machinery.js"),local("quarry.js"),"const PL = PLACES.almaz;"]))
rep("function shadowBounds(o, v) {", "function shadowBounds(o, v) { if(o.sp?.shadowModel)return pitShadowBounds(o,v);")
rep("const c = castShadowV(o.mask,", "const c = o.sp?.shadowModel ? pitShadow(o,v) : castShadowV(o.mask,")
rep("!base.flat ", "base.flat !== true ")
rep("f.flat || base.flat ?", "f.flat || base.flat === true ?")
# The coarse campaign lake at this map pin would flood the western road.
rep("  mapwLayers(); // (the map's water)", "")
rep("if (L.mapw) return mapwD(x, y);", """if (L.mapw) return mapwD(x, y);
  if (L.pit) return pitDistance(x-OX,y-OY)-L.bank;
  if (L.jetty) return Math.max(L.line[0][1]-y,y-L.line[1][1],Math.abs(x-L.line[0][0])-L.w);""")
rep("const dw = MAPW.on ? mapwD(x, y) : -1, wet = dw < 0;", "const dw = pitDistance(x-OX,y-OY), wet = dw < 0;")
rep("c = bayColor(x, y, bayDist(x, y));", "c = pitWater(x,y,d);")
rep("if (hh < p) { const lr", "if (hh < p && !pitHit(x,y,1) && hh < p*.25) { const lr")
rep("col = groundShade(groundColor(x, y), x, y, grid)", "col = pitSurface(groundShade(groundColor(x, y), x, y, grid),x,y)")
rep("function terrH(x, y, full = true) {", "function terrH(x, y, full = true) { const z=pitLevel(x,y); if(z!==null)return z;")
rep("return deckBlocked(x, y, rad) || npcBlocks(x, y, rad);", "return pitHit(x,y,rad) || deckBlocked(x,y,rad) || npcBlocks(x,y,rad);")
rep("tx = R.x + Math.sin(R.psi) * lead - W / 2,", "tx = R.x + Math.sin(R.psi) * lead - W / 2 + Math.min(W*.18,82)*smst(1-Math.hypot((R.x-OX-2493)/310,(R.y-OY-1281)/260)),")
rep('@media (max-width:640px){#hint{bottom:', '@media (max-width:640px){#hint{box-sizing:border-box;width:calc(100vw - 32px);bottom:')
rep("hb.offsetHeight + 'px'", "(pitHudHeight = hb.offsetHeight) + 'px'")
rep("ty = R.y - Math.cos(R.psi) * lead - H * .55;", "ty = R.y - Math.cos(R.psi) * lead - H * .55 - pitLook(R.x-OX,R.y-OY,H,lead);")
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
rep("<button id=\"bDev\"", "<button id=\"azMapBtn\" type=\"button\">Карта <b>M</b></button><button id=\"bDev\"")
rep("bDev.onclick = toggleDev;", "bDev.onclick = toggleDev;\n" + local("map.js"))
rep("if (L.mat === 'path' || L.mat === 'road' && L.id !== 'road') o.line", "if (!L.fixed && (L.mat === 'path' || L.mat === 'road' && L.id !== 'road')) o.line")
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
