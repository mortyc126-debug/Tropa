"""Measure loading and the first ten seconds of play in a fresh browser context."""
import argparse
import hashlib
import json
import shutil
import subprocess

from playwright.sync_api import sync_playwright

from bench import CAMP, ROOT, URL, END, split_sections, summarize

MARKS = [
    ('async function startUp() {', 'script'),
    ('const near = OBJS.filter(o => Math.hypot(o.x - R.x', 'regions'),
    ('{ const t0 = performance.now(); while (near.some', 'objects'),
    ("{ elLoadT.textContent = 'Земля…';", 'tree_wait'),
    ("if (R.foot) { elLoadT.textContent = HERO.name", 'ground'),
    ("elLoad.hidden = true; if (GAMEMODE", 'hero'),
]

PROBE = """
  const stop = performance.now();
  const log = window.startupLog;
  if (!log.first_ms) {
    log.first_ms = Math.round(stop);
    log.first_chunks = CHUNKS.size;
    log.first_trees = TLIB_ST.rest;
    log.first_shadows = PC.sh;
    WX.mode = 'downpour';
    Object.assign(WX, STATES.downpour);
  }
  if (!log.done) {
    log.samples.push({now, cost:stop-window.frameStart, sections:{...FT},
      x:R.x, y:R.y, low:GFXLOW, busy:BGBUSY});
    if (now - log.samples[0].now >= 10000) {
      log.done = true;
      log.chunks = CHUNKS.size;
      log.trees = TLIB_ST.rest;
      log.sway = TLIB_ST.frames;
      log.shadows = PC.sh;
      log.worst_job = {...PMAX};
    }
  }
"""


def instrument(html):
    html = split_sections(html)
    # New builds start ground while the tree workers finish, then warm shadows.
    marks = list(MARKS)
    if 'await warmVisibleShadows();' in html:
        marks[2:] = [(MARKS[3][0], 'objects'), (MARKS[2][0], 'ground'),
                     (MARKS[4][0], 'tree_wait'), ('await warmVisibleShadows();', 'hero'),
                     (MARKS[5][0], 'shadows')]
    for marker, key in marks:
        if html.count(marker) != 1:
            raise ValueError(marker)
        js = f"window.startupLog.times.{key}=performance.now(); "
        html = html.replace(marker, marker + js if key == 'script' else js + marker)
    start = 'function frame(now) {'
    if html.count(END) != 1 or html.count(start) != 1:
        raise ValueError('Check frame timing markers')
    return html.replace(start, start+' window.frameStart = performance.now();').replace(END, PROBE + END)


def profile(browser, content):
    html = instrument(content.decode())
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8', body=html)
               if route.request.url == URL else route.abort())
    page.add_init_script("""localStorage.setItem('trail.hero','roma');
        localStorage.setItem('trail.seed','1234');
        window.startupLog={times:{},samples:[]};""")
    try:
        page.goto(URL)
        page.wait_for_function('window.startupLog.done', timeout=90000)
        data = page.evaluate('window.startupLog')
        if errors:
            raise RuntimeError(errors)
        rows = data.pop('samples')
        data.update(summarize(rows))
        last = 0
        data['phase_ms'] = {}
        for key, stamp in data.pop('times').items():
            data['phase_ms'][key] = round(stamp - last)
            last = stamp
        data['first_frame_ms'] = round(rows[0]['cost'])
        data['first_sections_ms'] = {k: round(v, 1) for k,v in rows[0]['sections'].items() if v >= 1}
        data['post_first'] = summarize(rows[1:])
        return dict(sha256=hashlib.sha256(content).hexdigest(), chromium=browser.version, **data)
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('versions', nargs='+', help='Git ref or WORKTREE')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for ref in args.versions:
            content = ((ROOT / CAMP / 'index.html').read_bytes() if ref == 'WORKTREE' else
                       subprocess.check_output(['git', 'show', f'{ref}:{CAMP}/index.html'], cwd=ROOT))
            print(json.dumps(dict(version=ref, **profile(browser, content)), ensure_ascii=False), flush=True)
        browser.close()


if __name__ == '__main__':
    main()
