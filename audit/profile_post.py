"""Estimate deferred Canvas work with optional snapshot boundaries in a test copy."""
import shutil

from playwright.sync_api import sync_playwright
from compare_weather import compare


def profile(html):
    html = html.replace("WX.mode = 'downpour';", "WX.mode = 'clear';").replace(
        "Object.assign(WX, STATES.downpour);", "Object.assign(WX, STATES.clear);")
    marks = [
        ('  drawTracks(cx0, cy0);', 'terrain'),
        ('  SHSET = shWhole(sunSet(), cx0, cy0);', 'water'),
        ('  drawFlecks(cx0, cy0);', 'shadows'),
        ('  drawLeaves(true);', 'contact'),
        ('  // the rider behind a crown:', 'objects'),
        ('drawGlare(); drawMurk();', 'light'),
        ("drawPost(); ft('эффекты')", 'rays'),
    ]
    for marker, name in marks:
        assert html.count(marker) == 1, marker
        html = html.replace(marker, f"flushScene('{name}'); " + marker)
    marker = 'if (window.__SKETCH) window.G ='
    assert html.count(marker) == 1
    return html.replace(marker, """
const probe = document.createElement('canvas').getContext('2d');
function flushScene(k) {
  ft(k);
  if (window.mode === 'split') probe.drawImage(cvs,0,0,1,1);
  ft(k+'Raster');
}
window.useVersion = m => window.mode=m;
""" + marker)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        compare(browser, profile, ['split', 'orig', 'split'])
        browser.close()
