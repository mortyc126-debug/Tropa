"""Alternate renderers without reloading the scene."""
import shutil
import json
import hashlib
from statistics import mean

from playwright.sync_api import sync_playwright

from atmosphere import instrument
from bench import CAMP, ROOT, URL, summarize
from check_atmosphere import with_reference


def compare(browser, reference=with_reference, modes=None, verify=None):
    content = (ROOT / CAMP / 'index.html').read_bytes()
    html = reference(instrument(content.decode()))
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8', body=html)
               if route.request.url == URL else route.abort())
    page.add_init_script("""localStorage.setItem('trail.hero','roma');
        localStorage.setItem('trail.seed','1234');""")
    page.goto(URL)
    page.wait_for_function('window.fxReady', timeout=120000)
    page.wait_for_timeout(3000)
    modes = modes or ['original', 'rain', 'updated', 'fog', 'original', 'fog', 'updated', 'rain', 'original']
    for mode in modes:
        page.evaluate("s => {window.fxRows = null; useVersion(s)}", mode)
        page.wait_for_timeout(450)
        page.evaluate("window.fxDuration = 4000; window.fxDone = false; window.fxRows = []")
        page.wait_for_function('window.fxDone')
        rows = page.evaluate('fxRows')
        data = summarize(rows)
        if errors or data['busy_frames'] or data['low_frames']:
            raise RuntimeError((errors, data))
        print(json.dumps(dict(mode=mode, sha256=hashlib.sha256(content).hexdigest(),
                              chromium=browser.version,
                              callback_mean_ms=round(mean(r['cost'] for r in rows[:-1]), 2),
                              **data), ensure_ascii=False), flush=True)
    if verify:
        verify(page)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        compare(browser)
        browser.close()
