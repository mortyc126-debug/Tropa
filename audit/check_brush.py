"""Replay the actual painter with an opaque test shrub over a real bike sprite."""
import json
import shutil
import subprocess

from playwright.sync_api import sync_playwright
from bench import ROOT, CAMP, URL

PROBE = """
window.brushTest = () => {
  const sprite = document.createElement('canvas');
  sprite.width=48; sprite.height=48;
  const g=sprite.getContext('2d');
  g.fillStyle='#ff0066';g.fillRect(0,0,48,48);
  const x = Math.round(R.x), y = Math.round(R.y);
  const bush = {x,y:y+7,ax:24,ay:36,mw:48,mh:48,t:'rosehip',type:'rosehip',
                ready:true,cv:sprite,bp:.25,fcv:null};
  STAND.cv=null;
  R.foot=false; R.xf=null; R.v=0; R.li=0; R.f=0;
  RLIFT=0;
  const night=false;
  function before() { OLD_PASS }
  function after() { NEW_PASS }
  function render(run, object, touch) {
    VIS.length=0; INB.clear();
    if (object) {
      object.inB=touch?9:0;
      if (touch) INB.add(object);
      VIS.push(object);
    }
    ctx.setTransform(1,0,0,1,ROXS-x,ROYS-y);
    ctx.clearRect(x-ROXS,y-ROYS,RW,RH);
    run();
    return ctx.getImageData(0,0,RW,RH).data;
  }
  let checks=0, oldErrors=0, newErrors=0, treeErrors=0;
  const directions = new Set();
  for (const yaw of [0,18,36,54]) {
    R.yi=yaw;
    directions.add(rPick(yaw,0)[0]);
    const reference=render(after,null,false);
    function errors(frame) {
      let count=0,total=0;
      for(let j=0;j<frame.length;j+=4) if(reference[j+3]===255) {
        total++;
        if(reference[j]!==frame[j] || reference[j+1]!==frame[j+1] || reference[j+2]!==frame[j+2]) count++;
      }
      if(total<25) throw Error('Empty bike');
      return count;
    }
    for(const kind of ['rosehip','bush','juniper','barebush','lowshrub','fern','grass','reed','sapling']) {
      bush.t=bush.type=kind;
      for(const touch of [false,true]) {
        oldErrors+=errors(render(before,bush,touch));
        newErrors+=errors(render(after,bush,touch));
        checks++;
      }
    }
    const trunk={...bush,t:'pine',type:'pine',bp:0};
    treeErrors+=errors(render(after,trunk,false));
  }
  return {checks,directions:directions.size,oldErrors,newErrors,treeErrors};
};
"""


def painter(html):
    start = html.index('  const rkey = riderKey(), list = VIS.map(')
    middle = html.index('  for (const C of COWS)',start)
    end = html.index('  // the rider behind a crown:', middle)
    return html[start:middle]+html[html.index('list.sort((a, b)',middle):end]


if __name__ == '__main__':
    old = subprocess.check_output(['git','show',f'ee98fbe:{CAMP}/index.html'],cwd=ROOT).decode()
    scene = (ROOT/'Песочница «Пасека в бору»'/'index.html').read_text()
    probe = PROBE.replace('OLD_PASS',painter(old)).replace('NEW_PASS',painter(scene))
    marker = 'if (window.__SKETCH) window.G ='
    assert scene.count(marker)==1
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(viewport={'width':1280,'height':720})
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.route('**/*',lambda route:route.fulfill(body=scene.replace(marker,probe+marker),
                   content_type='text/html; charset=utf-8') if route.request.url==URL else route.abort())
        page.goto(URL)
        page.wait_for_function('window.__SB && __SB.BGDBG.rs >= 24',timeout=90000)
        data=page.evaluate('brushTest()')
        print(json.dumps(data))
        assert not errors,errors[:3]
        assert data['directions']==4 and data['oldErrors'] and not data['newErrors'] and data['treeErrors']
        browser.close()
