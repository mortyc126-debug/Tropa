"""Measure opt-in forest batches and compare each composited run against the same Canvas poses."""
import json
import shutil
import sys
from playwright.sync_api import sync_playwright
from atmosphere import instrument
from bench import ROOT, CAMP, URL
from check_bloom import sample

PROBE = """
const metrics = {batches:0, poses:0, uploads:0, checks:0, max:0, sum:0, pixels:0};
window.stats = metrics;
window.setBatch = enabled => {forestBatch.disabled = !enabled};
window.readyForest = () => !!forestBatch.renderer;
function referenceRun(items, cx, cy) {
  const temp = document.createElement('canvas');
  temp.width=W;temp.height=H;
  const c=temp.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.drawImage(cvs,0,0);
  for(const item of items) {
    c.globalAlpha=item.alpha;
    c.drawImage(item.image,item.x-cx,item.y-cy);
  }
  return c.getImageData(0,0,W,H).data;
}
function compareRun(expected) {
  const actual=ctx.getImageData(0,0,W,H).data;
  for(let i=0;i<actual.length;i++) {
    const d=Math.abs(actual[i]-expected[i]);
    metrics.max=Math.max(metrics.max,d);
    metrics.sum+=d;
  }
  metrics.pixels+=W*H;
  metrics.checks++;
}
"""


def inject(html):
    for marker, replacement in [
        ('function createForestRenderer() {', PROBE+'function createForestRenderer() {'),
        ('const size = 2048, limit', 'window.forestGL=gl; const size = 2048, limit'),
        ('slot = { x, y };', 'metrics.uploads++; slot = { x, y };'),
        ('ctx.drawImage(layer, left, top, w, h, cx + left, cy + top, w, h);', '''
          metrics.batches++;metrics.poses+=items.length;
          const ref=window.checkPixels && metrics.checks<12 ? referenceRun(items,cx,cy) : null;
          ctx.drawImage(layer, left, top, w, h, cx + left, cy + top, w, h);
          if(ref) compareRun(ref);'''),
        ('batch.disabled = true;', 'window.forestFailed = true; batch.disabled = true;'),
    ]:
        assert html.count(marker) == 1, marker
        html = html.replace(marker,replacement)
    return html


def run(browser):
    html = inject(instrument((ROOT/CAMP/'index.html').read_text()))
    url = URL+'?forest=webgl2'
    page = browser.new_page(viewport={'width':1280,'height':720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: print(m.text[:220],file=sys.stderr) if 'Forest switched' in m.text else None)
    page.route('**/*',lambda route: route.fulfill(content_type='text/html; charset=utf-8',body=html)
               if route.request.url==url else route.abort())
    page.add_init_script("localStorage.setItem('trail.hero','roma');localStorage.setItem('trail.seed','1234')")
    page.goto(url)
    page.wait_for_function('window.fxReady && (readyForest() || window.forestFailed)',timeout=120000)
    assert page.evaluate('readyForest()'), errors
    result = {'chromium':browser.version}
    for mode in ('canvas','batch'):
        page.evaluate('enabled => setBatch(enabled)',mode=='batch')
        before = page.evaluate('stats')
        result[mode] = sample(page)
        after = page.evaluate('stats')
        result[mode]['counts_including_settle'] = {k:after[k]-before[k] for k in ('poses','batches','uploads')}
    page.evaluate('window.checkPixels=true')
    page.wait_for_function('stats.checks>=12')
    result['pixels'] = page.evaluate('({checks:stats.checks,max:stats.max,mean:stats.sum/(stats.pixels*3)})')
    result['renderer'] = page.evaluate("""() => {
      const ext=forestGL.getExtension('WEBGL_debug_renderer_info');
      return ext ? forestGL.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
    }""")
    page.evaluate("forestGL.getExtension('WEBGL_lose_context').loseContext()")
    page.wait_for_function('window.forestFailed')
    count=page.evaluate('stats.batches')
    page.wait_for_timeout(500)
    assert page.evaluate('stats.batches')==count and not errors, errors
    print(json.dumps(result,ensure_ascii=False),flush=True)
    assert result['pixels']['max']<=12 and result['pixels']['mean']<.1
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        run(browser)
        browser.close()
