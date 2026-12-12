"""Alternate cable passes on a live map and check pixels on the same backgrounds."""
import shutil
import subprocess
import sys
from playwright.sync_api import sync_playwright
from bench import ROOT, CAMP
from compare_weather import compare


def prepare(html):
    old = subprocess.check_output(['git','show',f'c4ed9ab:{CAMP}/index.html'],cwd=ROOT).decode()
    source = old[old.index('function drawWire(Wr)'):old.index('function puff(',old.index('function drawWire(Wr)'))]
    marker = 'if (window.__SKETCH) window.G ='
    assert html.count(marker)==1
    html = html.replace("WX.mode = 'downpour';","WX.mode = 'clear';").replace('Object.assign(WX, STATES.downpour);','Object.assign(WX, STATES.clear);')
    return html.replace(marker,source.replace('function drawWire','function oldWire')+"""
const currentCable=drawWire, currentShadow=drawWireShadows;
window.useVersion = mode => {
  drawWire = mode==='original' ? oldWire : currentCable;
  drawWireShadows = mode==='original' ? oldWireShadows : currentShadow;
};
window.checkCables = () => {
  const x=Math.floor(CAM.x), y=Math.floor(CAM.y);
  const scene=ctx.getImageData(0,0,W,H);
  const visible=WIRES.filter(w=>w.bb[2]>x && w.bb[0]<x+W && w.bb[3]>y && w.bb[1]<y+H);
  if (!visible.length) throw Error('Empty test scene');
  const wires=visible.concat([
    {a:[x+10,y+10],b:[x+10,y+11],sag:15,ph:1},
    {a:[x+20,y+65],b:[x+550,y+130],sag:30,ph:2,hv:true},
    {a:[x+2,y+5],b:[x+150,y+135],sag:10,ph:3,thin:true}
  ]);
  let checks=0;
  for (const shift of [0,11,-41]) for (const wind of [0,.5,1]) {
    WIND.s=wind; t+=1;
    for (const v of [0,1,2]) {
      SHSET=[[v,.35]];
      function paint(mode) {
        useVersion(mode);
        ctx.save();
        ctx.putImageData(scene,0,0);
        ctx.setTransform(1,0,0,1,-x-shift,-y);
        drawWireShadows(x+shift,y);
        for (const w of wires) drawWire(w);
        ctx.restore();
        return ctx.getImageData(0,0,W,H).data;
      }
      const a=paint('original'), b=paint('updated');
      const i=a.findIndex((value,i)=>value!==b[i]);
      if(i!==-1)throw Error('byte '+i+' '+a[i]+' vs '+b[i]+' shift '+shift+' wind '+wind+' v '+v);
      checks++;
    }
  }
  return {checks,visible:visible.length};
};
"""+marker)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        compare(browser,prepare,['original','updated','updated','original']*2,
                lambda page: print(page.evaluate('checkCables()'),file=sys.stderr))
        browser.close()
