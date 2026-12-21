"""Pack the built scene and its sounds into a single offline HTML."""
import base64
import json
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
html = (root / 'index.html').read_text(encoding='utf-8')
audio = {p.stem:'data:audio/mpeg;base64,' + base64.b64encode(p.read_bytes()).decode('ascii')
         for p in sorted((root / 'snd').glob('*.mp3'))}
assert audio
for arg in ('n','name'):
    for join in ('+', ' + '):
        html = html.replace("fetch('snd/'" + join + arg + join + "'.mp3')", 'fetch(villageSound[' + arg + '])')
assert html.count('fetch(villageSound[') == 3
html = html.replace('const GAMEMODE = false;', 'const villageSound = ' + json.dumps(audio) + ';\nconst GAMEMODE = false;', 1)
Path(sys.argv[1]).write_text(html, encoding='utf-8')
