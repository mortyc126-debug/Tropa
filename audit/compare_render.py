"""Alternate the old and new render passes on one live scene, then compare their pixels."""
import shutil
import subprocess
import sys

from playwright.sync_api import sync_playwright

from bench import ROOT, CAMP
from compare_weather import compare


def reference(html):
    old = subprocess.check_output(['git', 'show', f'0df34ad:{CAMP}/index.html'], cwd=ROOT).decode()
    parts = []
    for name, end in [('World', '// a swaying thing:'), ('Light', '// ---- fog:'),
                      ('Glare', 'function drawMurk'), ('Post', '// ---- from the game: weather')]:
        start = old.index(f'function draw{name}()')
        parts.append(old[start:old.index(end, start)].replace(f'draw{name}()', f'old{name}()'))
    # The historical headlight pass expects an untrimmed Canvas as its source.
    parts[1] = parts[1].replace('B.drawImage(o.fcv ? o.fcv[o.fi || 0] : o.cv, x, y)',
                                'B.drawImage(fullPose(o.fcv ? o.fcv[o.fi || 0] : o.cv), x, y)')
    contact = old.split('// soft contact shadows under everything that stands')[1].split('ctx.beginPath(); ctx.ellipse(R.x')[0]
    marker = 'if (window.__SKETCH) window.G ='
    assert html.count(marker) == 1
    if '--night' in sys.argv:
        html = html.replace("WX.mode = 'downpour';", "DAY.h = 22; WX.mode = 'downpour';")
    return html.replace(marker, '\n'.join(parts) + '\nfunction oldContact(){' + contact + '}' + """
const fullPoses = new WeakMap();
function fullPose(frame) {
  if (!frame.tile) return frame;
  if (!fullPoses.has(frame)) {
    const cv = document.createElement('canvas');
    cv.width = frame.width; cv.height = frame.height;
    cv.getContext('2d').drawImage(frame.tile,frame.dx,frame.dy);
    fullPoses.set(frame,cv);
  }
  return fullPoses.get(frame);
}
FX.bt = document.createElement('canvas');
const updated = [drawWorld, drawLight, drawGlare, drawPost];
window.useVersion = mode => {
  [drawWorld, drawLight, drawGlare, drawPost] = mode === 'original'
    ? [oldWorld, oldLight, oldGlare, oldPost] : updated;
};
window.verifyRender = () => {
  const pixels = c => c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const same = (a,b,label) => {
    const n = a.findIndex((v,i)=>v!==b[i]);
    if (n !== -1 || a.length!==b.length) throw Error(label+' byte '+n+' '+a[n]+' vs '+b[n]);
  };
  const scene = ctx.getImageData(0,0,W,H);
  const lamp = {k:'lamp',dly:0,x:CAM.x+60,y:CAM.y+80,tint:'255,190,75',
                glare:true,c:'255,220,110',a:.8,r:95};
  LIGHTS.push(lamp,{...lamp,x:CAM.x-95,r:160});
  let checks = 0;
  for (const h of [12,19,23,7]) {
    DAY.h = h; computeLight();
    for (const shift of [0,11,-39]) {
      CAM.x += shift;
      const paint = old => {
        scrT(); ctx.putImageData(scene,0,0);
        worldT(); ctx.fillStyle='rgba(10,14,8,.2)';
        if (old) oldContact();
        else for (const o of VIS) if (!o.flat && o._wk!==3) drawContact(o);
        const contact = pixels(cvs);
        if (old) {oldLight();oldGlare();oldPost()}
        else {drawLight();drawGlare();drawPost()}
        return [contact,pixels(cvs),pixels(FX.b)];
      };
      const a=paint(true), b=paint(false);
      for (let i=0;i<3;i++) same(a[i],b[i],['contact','lights','glow'][i]+' at '+h);
      checks++;
    }
  }
  return {checks, objects:VIS.length};
};
""" + marker)


def verify(page):
    print(page.evaluate("verifyRender()"), file=sys.stderr)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        compare(browser, reference, ['original','updated','updated','original'] * 2, verify)
        browser.close()
