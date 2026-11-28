"""Run after editing the prologue. Keeps the game and its sandboxes playable as single HTML files."""
from pathlib import Path
import subprocess
import sys

here = Path(__file__).resolve().parent
game = here.parent / 'index.html'
page = game.read_text(encoding='utf-8')
for name in ('characters.js', 'scenes.js'):
    start = f'// BEGIN prologue/{name}\n'
    end = f'// END prologue/{name}\n'
    if page.count(start) != 1 or page.count(end) != 1:
        raise ValueError(f'Missing or repeated prologue markers for {name}')
    before, rest = page.split(start)
    _, after = rest.split(end)
    source = (here / name).read_text(encoding='utf-8')
    if name == 'scenes.js':
        marker = '// INCLUDE prologue/story.js'
        if source.count(marker) != 1:
            raise ValueError('Expected one story include')
        source = source.replace(marker, (here / 'story.js').read_text(encoding='utf-8').rstrip('\n'))
    page = before + start + source.rstrip('\n') + '\n' + end + after
game.write_text(page, encoding='utf-8')
for builder in sorted(game.parent.parent.glob('Песочница */src/build.py')):
    subprocess.run([sys.executable, builder], check=True)
