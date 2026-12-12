"""Exercise both glow backends on the same live scene and simulate context loss."""
import json
import shutil
import sys
from playwright.sync_api import sync_playwright
from atmosphere import instrument
from bench import ROOT, CAMP, URL, summarize

HOOK = """
window.testBloom = () => {
  const b = FX.b, gl = b.getContext('webgl2');
  if (FX.bloom?.name !== 'webgl2' || !gl) throw Error('Expected the WebGL2 backend');
  const ref = document.createElement('canvas'), copy = document.createElement('canvas');
  const cpu = canvasBloom(ref);
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'unknown';
  const checks = [];
  function compare(source, w, h, name) {
    cpu.draw(source,w,h);
    drawBloom(source,w,h);
    copy.width=w; copy.height=h;
    const c=copy.getContext('2d');
    c.drawImage(b,0,0);
    const a=ref.getContext('2d').getImageData(0,0,w,h).data;
    const d=c.getImageData(0,0,w,h).data;
    let sum=0, max=0;
    for (let i=0;i<a.length;i++) {
      const diff=Math.abs(a[i]-d[i]);
      sum+=diff; max=Math.max(max,diff);
    }
    checks.push({name,w,h,max,mean:sum/(w*h*3)});
  }
  compare(cvs,b.width,b.height,'scene');
  const src=document.createElement('canvas');
  src.width=256; src.height=128;
  const c=src.getContext('2d');
  for(let i=0;i<256;i++) {
    c.fillStyle='rgb('+i+','+(255-i)+',0)';
    c.fillRect(i,0,1,64);
    c.fillStyle='rgb(0,0,'+i+')';
    c.fillRect(i,64,1,64);
  }
  compare(src,256,128,'ramp');
  compare(src,83,49,'resize');
  c.fillStyle='white'; c.fillRect(0,0,256,128);
  compare(src,83,49,'next');
  compare(cvs,Math.max(8,(cvs.width*SC)>>3),Math.max(8,(cvs.height*SC)>>3),'return');
  gl.getExtension('WEBGL_lose_context').loseContext();
  drawBloom(cvs,b.width,b.height);
  cpu.draw(cvs,b.width,b.height);
  const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const restored=pixels(FX.b);
  if (FX.bloom.name!=='canvas2d' || b.isConnected || !FX.b.isConnected ||
      b.style.cssText!==FX.b.style.cssText || pixels(ref).some((v,i)=>v!==restored[i]))
    throw Error('Fallback failed');
  return {checks,gpu};
};
window.backend = () => FX.bloom?.name;
"""


def sample(page):
    page.wait_for_timeout(1000)
    page.evaluate("window.fxDuration=5000;window.fxDone=false;window.fxRows=[]")
    page.wait_for_function("window.fxDone")
    return summarize(page.evaluate("fxRows"))


def run(browser):
    html = instrument((ROOT/CAMP/'index.html').read_text())
    marker = "if (window.__SKETCH) window.G ="
    assert html.count(marker) == 1
    html = html.replace(marker, HOOK+marker)
    url = URL+'?bloom=webgl2'
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: print(m.text[:180], file=sys.stderr, flush=True) if 'Bloom switched' in m.text else None)
    page.route('**/*', lambda route: route.fulfill(content_type='text/html; charset=utf-8', body=html)
               if route.request.url == url else route.abort())
    page.add_init_script("localStorage.setItem('trail.hero','roma');localStorage.setItem('trail.seed','1234')")
    page.goto(url)
    page.wait_for_function("window.fxReady && backend()", timeout=120000)
    assert page.evaluate('backend()') == 'webgl2'
    gpu = sample(page)
    result = page.evaluate('testBloom()')
    cpu = sample(page)
    assert not errors and page.evaluate('backend()') == 'canvas2d', errors
    result.update(chromium=browser.version,webgl2=gpu,canvas2d=cpu)
    print(json.dumps(result,ensure_ascii=False),flush=True)
    for check in result['checks']:
        assert check['mean'] < .5 and check['max'] <= 12, check
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        run(browser)
        browser.close()
