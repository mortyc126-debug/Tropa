"""Compare the original and updated weather renderers on the same live canvas."""
import shutil
import subprocess

from playwright.sync_api import sync_playwright

from bench import CAMP, ROOT, URL


def with_reference(html):
    old = subprocess.check_output(['git', 'show', f'a62b353:{CAMP}/index.html'], cwd=ROOT).decode()
    def extract(name, end):
        start = old.index(f'function draw{name}()')
        return old[start:old.index(end, start)].replace(f'draw{name}()', f'original{name}()')
    ref = extract('Rain', '// ================= drawing') + extract('Fog', '// ---- the lamp')
    marker = 'if (window.__SKETCH) window.G ='
    assert html.count(marker) == 1
    return html.replace(marker, ref + """
const currentRain = drawRain, currentFog = drawFog;
window.useVersion = mode => {
  drawRain = (mode === 'updated' || mode === 'rain') ? currentRain : originalRain;
  drawFog = (mode === 'updated' || mode === 'fog') ? currentFog : originalFog;
};
""" + marker)


CHECK = """
window.testWeather = () => {
  resize();
  const rand = mulberry(345);
  const oldFill = ctx.fillRect.bind(ctx), oldDraw = ctx.drawImage.bind(ctx);
  let count = 0;
  ctx.fillRect = (...args) => { count++; oldFill(...args) };
  ctx.drawImage = (...args) => { count++; oldDraw(...args) };
  function render(mode, part) {
    useVersion(mode);
    scrT(); ctx.globalAlpha = 1;
    const gradient = ctx.createLinearGradient(0,0,W,H);
    gradient.addColorStop(0, '#160b08'); gradient.addColorStop(1, '#e2efe9');
    ctx.fillStyle = gradient; oldFill(0,0,W,H);
    count = 0;
    if (part === 'rain') drawRain();
    else drawFog();
    if (ctx.globalAlpha !== 1 || !ctx.getTransform().isIdentity) throw Error('Canvas state');
    return {pixels:ctx.getImageData(0,0,W,H).data, count};
  }
  const tests = [];
  for (const [rain, fog, wind] of [[0,0,0],[.12,.03,0],[.35,.9,-.15],[.41,.4,.5],
                                     [1,.1,.08],[1,1,-.28],[.95,.18,.391]]) {
    WX.rain = rain; WX.fog = fog; RAINSL = wind; RAINW = wind * 205;
    t = rand()*90;
    CAM.x = rand()*9000-4500; CAM.y = rand()*6000-3000;
    FOGX = rand()*9000-4500; FOGY = rand()*9000-4500;
    drops = []; splashes = [];
    if (rain) {
      for (let i=0; i<Math.round(Math.pow(rain,1.15)*W*H/165); i++)
        drops.push({x:rand()*(W+80)-40, y:rand()*(H+40)-20, l:i%3});
      for (const x of [-1,0,.5,W-1,W]) for (const y of [-1,0,2,H-1,H,H+1])
        for (const l of [0,1,2]) drops.push({x,y,l});
      for (let i=0;i<70;i++) splashes.push({x:rand()*W, y:rand()*H,t:rand()*.26,b:1+i%2});
    }
    for (const effect of ['rain','fog']) {
      const old = render('original',effect), next = render('updated',effect);
      let diff = 0, max = 0;
      for (let i=0; i<old.pixels.length; i++) {
        const d = Math.abs(old.pixels[i]-next.pixels[i]);
        if (d) { diff++; max = Math.max(d,max) }
      }
      tests.push({W,H,rain,fog,wind,effect,diff,max,before:old.count,after:next.count});
    }
  }
  ctx.fillRect = oldFill; ctx.drawImage = oldDraw;
  return tests;
};
"""


def check(browser):
    html = with_reference((ROOT / CAMP / 'index.html').read_text())
    html = html.replace('if (window.__SKETCH) window.G =', CHECK + 'if (window.__SKETCH) window.G =')
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8', body=html)
               if route.request.url == URL else route.abort())
    page.add_init_script("window.__SKETCH = true; localStorage.setItem('trail.seed','1234')")
    page.goto(URL)
    for width, height in [(1280,720), (390,844), (800,520), (1280,720)]:
        page.set_viewport_size(dict(width=width, height=height))
        results = page.evaluate('testWeather()')
        bad = [r for r in results if r['diff']]
        print(width, height, len(results), 'checks,', len(bad), 'differences', flush=True)
        for r in results:
            if r['rain'] == 1 and r['fog'] == .1:
                print(r, flush=True)
        if bad:
            raise AssertionError(bad[:3])
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        check(browser)
        browser.close()
