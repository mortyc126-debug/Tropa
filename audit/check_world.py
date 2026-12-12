"""Hold simulation time and the loaded scene fixed to compare generated region contents."""
import shutil
import subprocess
from playwright.sync_api import sync_playwright
from bench import ROOT, CAMP, URL

PROBE = """
window.replayRegions = () => {
  const events=[], origin=R.x;
  const seen=new Set(REGIONS.values());
  // Let both schedules finish the last strip before comparing the world.
  for(let n=0;n<=1536+60;n++) {
    t=10+n/30;
    R.x=origin+2*Math.max(0,Math.min(n,1536-n));
    regionsAbout(R.x,R.y);
    for(const g of REGIONS.values()) if(!seen.has(g)) {
      seen.add(g);
      events.push([g.i,g.j,g.list.map(o=>[o.id,o.type,o.x,o.y])]);
    }
  }
  const active=new Set(OBJS);
  for (const g of REGIONS.values()) for(const o of g.list)
    if(!active.has(o)) throw Error('Missing object '+o.id);
  return {events, objects:OBJS.map(o=>o.id), regions:REGIONS.size};
};
"""


def replay(browser, raw):
    marker = 'if (window.__SKETCH) window.G ='
    assert raw.count(marker)==1
    page=browser.new_page(viewport={'width':1280,'height':720})
    html=raw.replace(marker,PROBE+marker)
    page.route('**/*',lambda route:route.fulfill(content_type='text/html; charset=utf-8',body=html)
               if route.request.url==URL else route.abort())
    page.add_init_script("localStorage.setItem('trail.hero','roma');localStorage.setItem('trail.seed','1234')")
    try:
        page.goto(URL)
        page.wait_for_function('window.__SB && __SB.t > 1',timeout=90000)
        return page.evaluate('replayRegions()')
    finally:
        page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        old=subprocess.check_output(['git','show',f'c2ea387:{CAMP}/index.html'],cwd=ROOT).decode()
        # Match the saved seed in the baseline's early random initialization too.
        before=replay(browser,old.replace('let SEED=(Math.random()*1e9)|0;', 'let SEED=1234;', 1))
        after=replay(browser,(ROOT/CAMP/'index.html').read_text())
        repeat=replay(browser,(ROOT/CAMP/'index.html').read_text())
        assert repeat==after, 'world changed across restarts'
        if before!=after:
            for a,b in zip(before['events'],after['events']):
                if a!=b: print(a[:2],b[:2],len(a[2]),len(b[2]),list(set(o[0] for o in a[2])^set(o[0] for o in b[2]))[:6])
            raise AssertionError('Region contents differ')
        print(len(after['events']),'region loads,',len(after['objects']),'remaining objects match')
        browser.close()
