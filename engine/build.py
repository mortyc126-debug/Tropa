"""Build the shared template, continuous world and individual previews."""
import argparse
import campaign
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MAIN = ROOT / 'Осенняя тропа (2)' / 'index.html'


def embed(html, name, source):
    start, end = f'// BEGIN {name}\n', f'// END {name}\n'
    if html.count(start) != 1 or html.count(end) != 1 or html.index(start) >= html.index(end):
        raise ValueError(f'Invalid inline markers for {name}')
    if '</script' in source.lower() or start in source or end in source:
        raise ValueError(f'Invalid inline content in {name}')
    return html[:html.index(start)+len(start)] + source.rstrip() + '\n' + html[html.index(end):]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true', help='Verify generated files without writing to the project')
    args = parser.parse_args()
    template = ROOT/'engine/base.html'
    original = template.read_text(encoding='utf-8')
    result = original
    for name in ('engine/canvas2d.js', 'engine/physics.js', 'engine/journey.js', 'engine/road.js', 'engine/shore.js', 'engine/rivers.js', 'engine/world.js', 'engine/plants.js', 'engine/trail_audio.js'):
        result = embed(result, name, (ROOT/name).read_text(encoding='utf-8'))
    if result != original:
        if args.check:
            sys.exit(f'Outdated module in {template}')
        template.write_text(result, encoding='utf-8')
    game = campaign.compose(result)
    if not MAIN.exists() or MAIN.read_text(encoding='utf-8') != game:
        if args.check:
            sys.exit(f'Outdated game {MAIN}')
        MAIN.write_text(game, encoding='utf-8')
    for script in sorted(ROOT.glob('Песочница */src/build.py')):
        target = script.parents[1] / 'index.html'
        with tempfile.TemporaryDirectory() as output:
            subprocess.run([sys.executable, str(script), output], check=True, stdout=subprocess.DEVNULL)
            data = (Path(output)/'index.html').read_bytes()
        if not target.exists() or data != target.read_bytes():
            if args.check:
                sys.exit(f'Outdated scene {target}')
            target.write_bytes(data)
        print(target.parent.name, 'OK')
    print(MAIN.parent.name, 'OK')


if __name__ == '__main__':
    main()
