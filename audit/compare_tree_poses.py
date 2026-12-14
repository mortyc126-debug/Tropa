"""Alternate full and trimmed tree images after loading one scene."""
import shutil

from playwright.sync_api import sync_playwright
from compare_weather import compare


def instrument_poses(html):
    html = html.replace("WX.mode = 'downpour';", "WX.mode = 'clear';").replace(
        "Object.assign(WX, STATES.downpour);", "Object.assign(WX, STATES.clear);")
    start = html.index('  function drawVegetation(')
    end = html.index('  // Integer world coordinates', start)
    ref = html[start:end].replace('function drawVegetation(', 'function drawFull(').replace(
        'paintPose(ctx, o.fcv[', 'ctx.drawImage(o.fcv[')
    current = html[start:end].replace('    const local =', """
    if (window.fullTrees) return drawFull(o, x, y, pose, shear, clipY);
    const local =""")
    assert current != html[start:end] and 'paintPose(' not in ref
    html = html[:start] + ref + current + html[end:]
    marker = "if (window.__SKETCH) window.G ="
    assert html.count(marker) == 1
    return html.replace(marker, """
let pairs;
window.useVersion = mode => {
  if (!pairs) {
    pairs = [...TLIB.values()].filter(e=>e.fcv).map(e => {
      const full = e.fcv.map(f => {
        const c = document.createElement('canvas');
        c.width = f.width; c.height = f.height;
        c.getContext('2d').drawImage(f.tile, f.dx, f.dy);
        return c;
      });
      return {e,full,trim:e.fcv};
    });
    if (!pairs.length) throw Error('Missing poses');
  }
  for (const pair of pairs) {
    pair.e.fcv = pair[mode];
    for (const o of pair.e.users) o.fcv = pair[mode];
  }
  window.fullTrees = mode === 'full';
};
""" + marker)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        compare(browser, instrument_poses, ['full','trim','trim','full','trim','full','full','trim'])
        browser.close()
