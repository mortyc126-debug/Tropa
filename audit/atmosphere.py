"""Measure live frames at full quality, with optional single-effect exclusions."""
import argparse
import hashlib
import json
import shutil
import subprocess
from statistics import mean

from playwright.sync_api import sync_playwright

from bench import CAMP, ROOT, URL, END, summarize

HOOK = """
  const stop = performance.now();
  if (!window.fxStarted) {
    window.fxStarted = true;
    WX.mode = 'downpour';
    Object.assign(WX, STATES.downpour);
  }
  if (!BGBUSY) window.fxReady = true;
  if (window.fxRows && !window.fxDone) {
    fxRows.push({now, cost:stop-window.fxStart, sections:{...FT},
      x:R.x, y:R.y, low:GFXLOW, busy:BGBUSY, drops:drops.length, smoke:SMOKE.length});
    if (now - fxRows[0].now >= window.fxDuration) window.fxDone = true;
  }
"""
EFFECTS = ['Rain', 'Fog', 'Smoke', 'Light']


def instrument(html):
    for effect in EFFECTS:
        marker = f'function draw{effect}() {{'
        if html.count(marker) != 1:
            raise ValueError(marker)
        html = html.replace(marker, marker + f" if (window.fxSkip === '{effect}') return;")
    start = 'function frame(now) {'
    for marker in (END, start, 'else sampleFrameTiming(now, BGBUSY);'):
        if html.count(marker) != 1:
            raise ValueError(marker)
    return (html.replace(start, start + ' window.fxStart = performance.now();')
            .replace('else sampleFrameTiming(now, BGBUSY);', 'else GFXLOW = false;')
            .replace(END, HOOK + END))


def run(browser, content, version, order, seconds):
    html = instrument(content.decode())
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8', body=html)
               if route.request.url == URL else route.abort())
    page.add_init_script("""localStorage.setItem('trail.hero','roma');
        localStorage.setItem('trail.seed','1234');""")
    try:
        page.goto(URL)
        page.wait_for_function('window.fxReady', timeout=120000)
        page.wait_for_timeout(1500)
        for skip in order:
            page.evaluate("s => {window.fxSkip = s; window.fxRows = null}", skip)
            page.wait_for_timeout(450)
            page.evaluate("ms => {window.fxDuration = ms; window.fxDone = false; window.fxRows = []}",
                          seconds * 1000)
            page.wait_for_function('window.fxDone', timeout=seconds * 1000 + 30000)
            rows = page.evaluate('fxRows')
            data = summarize(rows)
            if errors or data['busy_frames'] or data['low_frames']:
                raise RuntimeError((errors, data))
            print(json.dumps(dict(version=version, skip=skip, seconds=seconds,
                                  sha256=hashlib.sha256(content).hexdigest(),
                                  chromium=browser.version,
                                  drops=round(mean(r['drops'] for r in rows)),
                                  smoke=round(mean(r['smoke'] for r in rows)),
                                  callback_mean_ms=round(mean(r['cost'] for r in rows[:-1]), 2),
                                  **data), ensure_ascii=False), flush=True)
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('versions', nargs='+')
    parser.add_argument('--isolate', action='store_true')
    parser.add_argument('--seconds', type=int, default=8)
    args = parser.parse_args()
    order = [None, *EFFECTS, None, *reversed(EFFECTS), None] if args.isolate else [None]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for ref in args.versions:
            content = ((ROOT / CAMP / 'index.html').read_bytes() if ref == 'WORKTREE' else
                       subprocess.check_output(['git', 'show', f'{ref}:{CAMP}/index.html'], cwd=ROOT))
            run(browser, content, ref, order, args.seconds)
        browser.close()


if __name__ == '__main__':
    main()
