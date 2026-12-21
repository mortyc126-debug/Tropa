"""Build the single-place weather station from the current engine and local scene files."""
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


rep('<title>Осенняя тропа</title>', '<title>Песочница «Метеостанция»</title>')
rep('aria-label="Осенняя тропа: езда по лесу"', 'aria-label="Песочница: свободная езда по месту карты"')
rep('<canvas id="map" width="96" height="128" aria-label="карта"></canvas>\n', '')
rep('<button id="bSeed" type="button" title="другой лес и другая тропа (турбаза, деревушка и дорога между ними остаются)">Новый лес</button><button id="bDev" type="button" hidden>Сетка: <b>выкл</b></button>',
    '<button id="bDev" type="button">Сетка: <b>выкл</b></button>')
rep('<div id="loading"><div class="plate" id="loadTxt">Строю лес…</div></div>', '<div id="loading"><div class="plate" id="loadTxt">Готовлю метеостанцию…</div></div>')
rep('const GAMEMODE = true;', 'const GAMEMODE = false; // (the sandbox: one fixed forest, the place looks the same every time it is opened)')
rep("const PL = PLACES[(new URLSearchParams(location.search)).get('place') || 'kluchi'] || PLACES.kluchi;",
    "const PL = PLACES.yuzhny;")
def local(name):
    return (Path(HERE)/name).read_text(encoding="utf-8")

rep("const PL = PLACES.yuzhny;", local("yard.js")+"\n"+local("weather.js")+"\n"+local("airfield.js")+"\n"+local("field.js")+"\nconst PL = PLACES.yuzhny;")
# Reuse the game's open-backed van with the station's kit and wheelbase.
rep("PF.van = () => { const sp = t3sprite", "PF.van = () => { let shadowModel; const sp = t3sprite")
rep("""    return M }, [0]);
  return { s: sp[0].s, ax: sp[0].ax, ay: sp[0].ay, solids: [[-28, -16, 24, 4]].map(t3w) } };""",
    """    equipVan(M); t3scale(M,wxVanScale); shadowModel=M; return M }, [0]);
  return {...sp[0],shadowModel,solids:[[-22,-15,23,1],[-28,-5,-22,3]].map(a=>t3w(a.map(v=>v*wxVanScale)))} };""")
rep("function shadowBounds(o, v) {", "function shadowBounds(o, v) { if(o.sp?.shadowModel)return wxShadowBounds(o,v);")
rep("const c = castShadowV(o.mask,", "const c = o.sp?.shadowModel ? wxShadow(o,v) : castShadowV(o.mask,")
# The station, the road clearing and the runway each have a forest edge.
rep("if (layerD(W.C, x, y) < pad) return true;", "if (edgeD(x, y) < pad) return true;")
rep("const edgeD = (x, y) => { let m = 1e9; for (const W of PLW) { const d = layerD(W.C, x, y);",
    "const edgeD = (x, y) => { let m = 1e9; for (const L of layersNear(x,y)) { if(L.mat!=='glade')continue; const d = layerD(L, x, y);")
rep("!base.flat ", "base.flat !== true ")
rep("f.flat || base.flat ?", "f.flat || base.flat === true ?")
rep("else if (st < .03) c = PAL.stone[2] }", "else if (st < .03) c = PAL.stone[2]; if (L.id === 'runway' || L.id === 'hangar-pad') c=runwayPixel(x-OX,y-OY,c); else if(L.id === 'yard') c=yardPixel(x-OX,y-OY); }")
rep("if (o.sp && o.sp.pour) drawPour(o);", "if (o.p === 'wxMast' || o.p === 'wxSock') drawInstruments(o); if (o.sp && o.sp.pour) drawPour(o);")
rep("WX.wind=WIND.s;GUSTPOS", "stepInstruments(dt);WX.wind=WIND.s;GUSTPOS")
rep("ty = R.y - Math.cos(R.psi) * lead - H * .55;", "ty = R.y - Math.cos(R.psi) * lead - H * .55 - fieldLookUp(R.x-OX,R.y-OY,H);")
# The animated parts can extend beyond the narrow, stationary mast.
rep("if (x0 > cx0 + W + 2 || x0 + o.mw < cx0 - 2 || y0 > cy0 + H + 2 || y0 + o.mh < cy0 - 2) continue; VIS.push(o)",
    """const pad = o.p === 'wxSock' ? 50 : o.p === 'wxMast' ? 24 : 2;
    if (x0 > cx0 + W + pad || x0 + o.mw < cx0 - pad || y0 > cy0 + H + pad || y0 + o.mh < cy0 - pad) continue; VIS.push(o)""")
sys.path.insert(0, str(Path(HERE).parents[1] / 'engine'))
import sandbox_motion
sandbox_motion.apply(rep)
import sandbox_layers
sandbox_layers.apply(rep)
rep("live && !R.foot ? R.v / 30", "live && !R.foot ? Math.abs(R.v) / 30")

# Reset the cached gain target when muting outside the normal audio tick.
rep("SND.master.gain.setTargetAtTime(0, SND.ctx.currentTime, .1);", "muteFieldMaster();")
rep("last = performance.now(); resetFrameTiming() });", "last = performance.now(); resetFrameTiming(); if (document.hidden && SND.ready) muteFieldMaster() });")

rep("DAY.h = 10.2; { const w = wxNow();", "DAY.h = 10.2; WX.mode = 'clear'; { const w = {...wxNow(), ...STATES.clear, name:'clear'};")
rep('Погода: <b>авто</b>', 'Погода: <b>Ясно</b>')
rep("SC = Math.max(2, Math.round(Math.min(cw, ch * .62) / 180))", "SC = Math.max(2, Math.floor(ch / 355))")
rep("<button id=\"bDev\"", "<button id=\"wxMapBtn\" type=\"button\">Карта <b>M</b></button><button id=\"bDev\"")
rep("bDev.onclick = toggleDev;", "bDev.onclick = toggleDev;\n" + local("map.js"))
rep("if (L.mat === 'path' || L.mat === 'road' && L.id !== 'road') o.line", "if (!L.fixed && (L.mat === 'path' || L.mat === 'road' && L.id !== 'road')) o.line")
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
