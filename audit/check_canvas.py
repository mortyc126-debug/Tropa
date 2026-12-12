"""Serve only the game HTML in memory and deny all other requests."""
import shutil

from playwright.sync_api import sync_playwright

from bench import CAMP, ROOT, URL


def check(browser):
    game = ROOT / CAMP / 'index.html'
    url = URL+'?forest=webgl2&bloom=webgl2'
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda route: route.fulfill(path=game)
               if route.request.url == url else route.abort())
    page.add_init_script("""
      localStorage.setItem('trail.hero','roma');
      localStorage.setItem('trail.seed','1234');
      const get = HTMLCanvasElement.prototype.getContext;
      window.kinds = new Set();
      HTMLCanvasElement.prototype.getContext = function(kind,...args) {
        kinds.add(kind);
        return get.call(this,kind,...args);
      };
    """)
    try:
        page.goto(url)
        page.wait_for_function('window.__SB && __SB.t > 1', timeout=90000)
        start = page.evaluate('__SB.t')
        page.set_viewport_size({'width':390,'height':844})
        page.wait_for_function('start => __SB.t > start + 1', arg=start)
        assert page.evaluate('Array.from(kinds)') == ['2d']
        assert page.evaluate("document.getElementById('scene').height > 400")
    finally:
        page.close()
        if errors:
            raise RuntimeError(errors[:3])
    print('Isolated HTML, old query parameters and portrait resize OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        check(browser)
        browser.close()
