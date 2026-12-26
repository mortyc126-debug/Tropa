"""Pack the continuous world, including the game's audio library, for file://."""
import argparse
import base64
import json
from pathlib import Path
import re

GAME = Path(__file__).resolve().parents[1] / 'Осенняя тропа (2)'


def pack(out):
    html = (GAME/'index.html').read_text(encoding='utf-8')
    sounds = {p.stem: 'data:audio/mpeg;base64,' + base64.b64encode(p.read_bytes()).decode('ascii')
              for p in sorted((GAME/'snd').glob('*.mp3'))}
    html, count = re.subn(r"fetch\('snd/'\s*\+\s*(name|n)\s*\+\s*'.mp3'\)", r'fetch(gameSounds[\1])', html)
    if count != 3 or not sounds:
        raise ValueError('Missing game sound library or sound loaders')
    html = html.replace('const GAMEMODE = true;', 'const gameSounds = '+json.dumps(sounds)+';\nconst GAMEMODE = true;', 1)
    out.write_text(html, encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('out', type=Path)
    pack(parser.parse_args().out)
