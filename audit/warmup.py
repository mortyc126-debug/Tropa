"""Profile the first 25 s of play and observe background queues until they drain."""
import argparse
import hashlib
import json
import shutil
import subprocess

from playwright.sync_api import sync_playwright

from bench import CAMP, ROOT, URL, END, summarize

PROBE = """
  const stop = performance.now();
  if (!window.profile) {
    window.profile = {first_ms:Math.round(stop), series:[], samples:[]};
    WX.mode = 'downpour';
    Object.assign(WX, STATES.downpour);
  }
  const p = window.profile;
  const age = now - (p.start ??= now);
  if (!p.measured) {
    p.samples.push({now, cost:stop-window.frameStart, sections:{...FT},
      x:R.x, y:R.y, low:GFXLOW, busy:BGBUSY});
    if (age >= 25000) p.measured = true;
  }
  if (!BGBUSY && p.ready_ms == null) p.ready_ms = Math.round(age);
  if (age >= p.series.length * 1000) {
    const sets = [...RSETS.values()];
    p.series.push({ms:Math.round(age), riderFrames:sets.reduce((n,a)=>n+a.n,0),
      poses:sets.filter(a=>a.n===RIDER_N).length, treeRest:TLIB_ST.rest,
      treeSway:TLIB_ST.frames, treesQueued:LIB_NEED.length, treesActive:TWJ.size,
      objects:BQ.length, fallback:FBQ.length});
  }
  p.done = p.measured && (!BGBUSY || age >= 60000);
"""


def profile(browser, content):
    html = content.decode()
    start = 'function frame(now) {'
    if html.count(start) != 1 or html.count(END) != 1:
        raise ValueError('Check timing markers')
    html = html.replace(start, start + ' window.frameStart = performance.now();')
    html = html.replace(END, PROBE + END)
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8', body=html)
               if route.request.url == URL else route.abort())
    page.add_init_script("localStorage.setItem('trail.hero','roma'); localStorage.setItem('trail.seed','1234')")
    try:
        page.goto(URL)
        page.wait_for_function('window.profile?.done', timeout=130000)
        data = page.evaluate('window.profile')
        if errors:
            raise RuntimeError(errors)
        rows = data.pop('samples')
        data.update(summarize(rows))
        for lo, hi in [(0, 10000), (10000, 20000), (20000, 25000)]:
            group = [r for r in rows if lo <= r['now'] - rows[0]['now'] < hi]
            part = summarize(group)
            data[f'fps_{lo//1000}_{hi//1000}'] = part['fps']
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
