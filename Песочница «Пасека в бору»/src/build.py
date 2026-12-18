"""Build the single-place apiary from the current engine and local scene files."""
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


rep('<title>Осенняя тропа</title>', '<title>Песочница «Пасека в бору»</title>')
rep('aria-label="Осенняя тропа: езда по лесу"', 'aria-label="Песочница: свободная езда по месту карты"')
rep('<canvas id="map" width="96" height="128" aria-label="карта"></canvas>\n', '')
rep('<button id="bSeed" type="button" title="другой лес и другая тропа (турбаза, деревушка и дорога между ними остаются)">Новый лес</button><button id="bDev" type="button" hidden>Сетка: <b>выкл</b></button>',
    '<button id="bDev" type="button">Сетка: <b>выкл</b></button>')
rep('<div id="loading"><div class="plate" id="loadTxt">Строю лес…</div></div>', '<div id="loading"><div class="plate" id="loadTxt">Строю пасеку…</div></div>')
rep('const GAMEMODE = true;', 'const GAMEMODE = false; // (the sandbox: one fixed forest, the place looks the same every time it is opened)')
rep("const PL = PLACES[(new URLSearchParams(location.search)).get('place') || 'kluchi'] || PLACES.kluchi;",
    "const PL = PLACES.borovoe;")
def local(name):
    return (Path(HERE)/name).read_text(encoding="utf-8")

rep("const PL = PLACES.borovoe;", local("apiary.js") + "\n" + local("bees.js") + "\nconst PL = PLACES.borovoe;")
rep("function drawLife() { worldT();", "function drawLife() { worldT(); drawApiaryBees();")

rep("  sndUpdate(dt);", "  if (!paused && !document.hidden) stepApiary(dt);\n  sndUpdate(dt);")
rep("sndCamp(dt); if (!SND.on", "sndCamp(dt); updateApiaryAudio(dt); if (!SND.on")
# Leave space in the mix near the hives. The forest keeps its original levels.
rep("lvl(SND.windT, (.075", "const clearingMix = apiaryPresence();\n  lvl(SND.windT, (1 - .28 * clearingMix) * (.075")
rep("lvl(SND.birds, .33 * act", "lvl(SND.birds, (1 - .35 * clearingMix) * .33 * act")
rep("live && !R.foot ? R.v / 30", "live && !R.foot ? Math.abs(R.v) / 30")

# Reset the cached gain target when muting outside the normal audio tick.
rep("SND.master.gain.setTargetAtTime(0, SND.ctx.currentTime, .1);", "muteApiaryMaster();")
rep("last = performance.now(); resetFrameTiming() });", "last = performance.now(); resetFrameTiming(); if (document.hidden && SND.ready) muteApiaryMaster() });")

rep("DAY.h = 10.2; { const w = wxNow();", "DAY.h = 10.2; WX.mode = 'clear'; { const w = {...wxNow(), ...STATES.clear, name:'clear'};")
rep('Погода: <b>авто</b>', 'Погода: <b>Ясно</b>')
s = "\n".join(line.rstrip() for line in s.split("\n"))
os.makedirs(out_dir, exist_ok=True)
open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write(s)
print('built', out_dir, len(s), 'bytes')
