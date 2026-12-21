"""Build the single-place oxbow camp from the current engine and local scene files."""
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


rep('<title>Осенняя тропа</title>', '<title>Песочница «Стоянка у старицы»</title>')
rep('aria-label="Осенняя тропа: езда по лесу"', 'aria-label="Песочница: свободная езда по месту карты"')
rep('<canvas id="map" width="96" height="128" aria-label="карта"></canvas>\n', '')
rep('<button id="bSeed" type="button" title="другой лес и другая тропа (турбаза, деревушка и дорога между ними остаются)">Новый лес</button><button id="bDev" type="button" hidden>Сетка: <b>выкл</b></button>',
    '<button id="bDev" type="button">Сетка: <b>выкл</b></button>')
rep('<div id="loading"><div class="plate" id="loadTxt">Строю лес…</div></div>', '<div id="loading"><div class="plate" id="loadTxt">Готовлю стоянку…</div></div>')
rep('const GAMEMODE = true;', 'const GAMEMODE = false; // (the sandbox: one fixed forest, the place looks the same every time it is opened)')
rep("const PL = PLACES[(new URLSearchParams(location.search)).get('place') || 'kluchi'] || PLACES.kluchi;",
    "const PL = PLACES.prioz;")
def local(name):
    return (Path(HERE)/name).read_text(encoding="utf-8")

rep("const PL = PLACES.prioz;", "\n".join([local("shadows.js"),local("camp.js"),local("oxbow.js"),"const PL = PLACES.prioz;"]))
rep("function shadowBounds(o, v) {", "function shadowBounds(o, v) { if(o.sp?.shadowModel)return campShadowBounds(o,v);")
rep("const c = castShadowV(o.mask,", "const c = o.sp?.shadowModel ? campShadow(o,v) : castShadowV(o.mask,")
rep("!base.flat ", "base.flat !== true ")
rep("f.flat || base.flat ?", "f.flat || base.flat === true ?")
# The lake, its damp banks and both decks share one shoreline with collision,
# duck habitat, the sound mixer and the map.
rep("if (L.mapw) return mapwD(x, y);", """if (L.mapw) return mapwD(x, y);
  if (L.oxbow) return bendDistance(x-OX,y-OY)-L.bank;
  if (L.planks) {
    const [a,b]=L.line, across=L.bridge.ux!==0;
    return across ? Math.max(a[0]-x,x-b[0],Math.abs(y-a[1])-L.w)
                  : Math.max(a[1]-y,y-b[1],Math.abs(x-a[0])-L.w);
  }""")
rep("const dw = MAPW.on ? mapwD(x, y) : -1, wet = dw < 0;", "const dw = bendDistance(x-OX,y-OY), wet = dw < 0;")
rep("c = bayColor(x, y, bayDist(x, y));", "c = oxbowColor(x,y,d);")
rep("drawWater(cx0, cy0); drawCulvertFlow", "drawWater(cx0, cy0); drawPads(cx0,cy0); drawCulvertFlow")
rep("if (!BFIRST) { BFIRST = true;", "if (!BFIRST) { BFIRST = true; if(!BTEST)bSpawnGroup('mallard',OX+1088,OY+958,false);")
rep("if (o.sp && o.sp.pour) drawPour(o);", "if (o.p === 'oxRod') drawFloat(o); if (o.sp && o.sp.pour) drawPour(o);")
rep("function stepBirds(dt) { if (!BSTART) bInit();", "function stepBirds(dt) { if (!BSTART) bInit(); visitCove(dt);")
rep("const lit = r() < .55, st = 18 + r() * 3.5, en = 22 + r() * 5, morn = r() < .3, ms = 7 + r() * 1.6, me = ms + .6 + r() * 1.1;",
    "const lit = true, st = 17 + r(), en = 23 + r() * 2, morn = true, ms = 7 + r(), me = 11.5;")
rep("ty = R.y - Math.cos(R.psi) * lead - H * .55;", "ty = R.y - Math.cos(R.psi) * lead - H * .55 - campLook(R.x-OX,R.y-OY,H);")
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
rep("<button id=\"bDev\"", "<button id=\"oxMapBtn\" type=\"button\">Карта <b>M</b></button><button id=\"bDev\"")
rep("bDev.onclick = toggleDev;", "bDev.onclick = toggleDev;\n" + local("map.js"))
rep("if (L.mat === 'path' || L.mat === 'road' && L.id !== 'road') o.line", "if (!L.fixed && (L.mat === 'path' || L.mat === 'road' && L.id !== 'road')) o.line")
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
