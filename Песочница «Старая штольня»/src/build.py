"""Build the single-place mine from the current engine and local scene files."""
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


rep('<title>Осенняя тропа</title>', '<title>Песочница «Старая штольня»</title>')
rep('aria-label="Осенняя тропа: езда по лесу"', 'aria-label="Песочница: свободная езда по месту карты"')
rep('<canvas id="map" width="96" height="128" aria-label="карта"></canvas>\n', '')
rep('<button id="bSeed" type="button" title="другой лес и другая тропа (турбаза, деревушка и дорога между ними остаются)">Новый лес</button><button id="bDev" type="button" hidden>Сетка: <b>выкл</b></button>',
    '<button id="bDev" type="button">Сетка: <b>выкл</b></button>')
rep('<div id="loading"><div class="plate" id="loadTxt">Строю лес…</div></div>', '<div id="loading"><div class="plate" id="loadTxt">Строю штольню…</div></div>')
rep('const GAMEMODE = true;', 'const GAMEMODE = false; // (the sandbox: one fixed forest, the place looks the same every time it is opened)')
rep("const PL = PLACES[(new URLSearchParams(location.search)).get('place') || 'kluchi'] || PLACES.kluchi;",
    "const PL = PLACES.shahty;")
def local(name):
    return (Path(HERE)/name).read_text(encoding="utf-8")

rep("const PL = PLACES.shahty;", local("weathering.js") + "\n" + local("derrick.js") + "\n" + local("blocks.js") + "\n" + local("quarry.js") + "\n" + local("mine.js") + "\nconst PL = PLACES.shahty;")
# Retain the normal shadow cache and include the back of each stone in tile bounds.
rep("const c = castShadowV(o.mask, o.mw", "const c = o.sp?.boxBase ? boxShadow(o,v) : castShadowV(o.mask, o.mw")
rep("function shadowBounds(o, v) {", """function shadowBounds(o, v) {
  if (o.sp?.boxBase) {
    const {cv,dx,dy}=objShadow(o,v), left=Math.round(o.x)+dx, top=Math.round(o.y)+dy;
    return {left,top,right:left+cv.width,bottom:top+cv.height};
  }""")
rep("path.ellipse(x, y, rx, Math.max(1.6, rx * .42), 0, 0, Math.PI * 2);", """if(o.sp?.boxBase){
        const {l,r,depth}=o.sp.boxBase, back=depth*o.sp.boxBase.shear;
        path.moveTo(x+l-1,y+1); path.lineTo(x+r+1,y+1);
        path.lineTo(x+r+1+back,y-depth-1); path.lineTo(x+l-1+back,y-depth-1);
        path.closePath();
      }else path.ellipse(x, y, rx, Math.max(1.6, rx * .42), 0, 0, Math.PI * 2);""")
rep("if (d < 0) return 0; return (tLarge(x, y)", "if (d < 0) return 0; return (quarryGrade(x, y) + tLarge(x, y)")
rep("ssm(6, 150, d) + rel", "quarryShore(x, y) + rel")
rep("  drawTracks(cx0, cy0);", "  drawMineRails(); drawTracks(cx0, cy0);")
rep("live && !R.foot ? R.v / 30", "live && !R.foot ? Math.abs(R.v) / 30")

# Reset the cached gain target when muting outside the normal audio tick.
rep("SND.master.gain.setTargetAtTime(0, SND.ctx.currentTime, .1);", "muteMineMaster();")
rep("last = performance.now(); resetFrameTiming() });", "last = performance.now(); resetFrameTiming(); if (document.hidden && SND.ready) muteMineMaster() });")

rep("DAY.h = 10.2; { const w = wxNow();", "DAY.h = 10.2; WX.mode = 'clear'; { const w = {...wxNow(), ...STATES.clear, name:'clear'};")
rep('Погода: <b>авто</b>', 'Погода: <b>Ясно</b>')
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
