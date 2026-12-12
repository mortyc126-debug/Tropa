"""Compare visible terrain and static shadow pixels before and after the startup changes."""
import argparse
import shutil
import subprocess

from playwright.sync_api import sync_playwright

from bench import CAMP, DAM, END, ROOT, URL


# Stop immediately after drawing the first frame, before the next update.
CAPTURE = """
  const tiles = {};
  const left = Math.floor(CAM.x), top = Math.floor(CAM.y);
  for (let j = Math.floor(top/CK); j <= Math.floor((top+H)/CK); j++) {
    for (let i = Math.floor(left/CK); i <= Math.floor((left+W)/CK); i++) {
      const key = ckey(i,j);
      tiles['ground/'+key] = CHUNKS.get(key);
      for (const [v] of SHSET) tiles['shadow/'+key+'/'+v] = SHCH.get(key*16+v);
    }
  }
  window.tiles = tiles;
  return;
"""

HASHES = """async () => {
    const out = {};
    for (const [key, canvas] of Object.entries(window.tiles)) {
        const {width:w, height:h} = canvas;
        const pixels = canvas.getContext('2d').getImageData(0,0,w,h).data;
        const digest = await crypto.subtle.digest('SHA-256', pixels);
        out[key] = [...new Uint8Array(digest)].join('.');
    }
    return out;
}"""


def capture(browser, html, seed, width, height):
    if html.count(END) != 1:
        raise ValueError('Check frame end marker')
    page = browser.new_page(viewport={'width': width, 'height': height})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8',
                                                    body=html.replace(END, CAPTURE + END))
               if route.request.url == URL else route.abort())
    page.add_init_script(f"""localStorage.setItem('trail.hero','roma');
        localStorage.setItem('trail.seed','{seed}');""")
    try:
        page.goto(URL)
        page.wait_for_function('window.tiles', timeout=90000)
        hashes = page.evaluate(HASHES)
        if errors or not any(k.startswith('shadow/') for k in hashes):
            raise AssertionError((errors, list(hashes)))
        return hashes
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='2d3eae5')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for scene, seed, width, height in [(CAMP, 1234, 1280, 720), (CAMP, 742, 390, 844),
                                          (DAM, 1234, 1280, 720)]:
            old = subprocess.check_output(['git', 'show', f'{args.base}:{scene}/index.html'], cwd=ROOT)
            expected = capture(browser, old.decode(), seed, width, height)
            actual = capture(browser, (ROOT/scene/'index.html').read_text(), seed, width, height)
            diff = [k for k in expected.keys() | actual.keys() if expected.get(k) != actual.get(k)]
            if diff:
                raise AssertionError((scene, seed, diff))
            print(scene, seed, width, height, len(actual), 'tiles match', flush=True)
        browser.close()


if __name__ == '__main__':
    main()
