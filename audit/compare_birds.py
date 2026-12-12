"""Time the same 440 sprite requests per pass, without frame or scene variation."""
import json
import shutil
import subprocess
from playwright.sync_api import sync_playwright
from bench import ROOT, CAMP


def generator(html):
    start = html.index('const BSCALE =')
    end = html.index('const BIRDS =', start)
    noise = html[html.index('function h2('):html.index('function vn(')]
    return '(()=>{' + noise + html[start:end] + '\nreturn {BKIND,birdArt};})()'


if __name__ == '__main__':
    name = f'{CAMP}/index.html'
    old = subprocess.check_output(['git', 'show', '538d9cd:'+name], cwd=ROOT).decode()
    new = (ROOT/name).read_text()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page()
        page.evaluate('window.birds = ['+generator(old)+','+generator(new)+']')
        result = page.evaluate("""() => {
          const calls = [];
          for (const id of Object.keys(birds[0].BKIND))
            for (const pose of 'stand hop peck swim dabble cling hammer fup fmid fdn fold'.split(' '))
              for (const flip of [false,true]) calls.push([id,pose,flip]);
          function run(index) {
            const {BKIND,birdArt} = birds[index], start = performance.now();
            for (const [id,pose,flip] of calls) birdArt(BKIND[id],pose,flip);
            return Math.round((performance.now()-start)*10)/10;
          }
          run(0); run(1);
          const order = [0,1,1,0,1,0,0,1];
          return {count:calls.length,order,ms:order.map(run)};
        }""")
        print(json.dumps(dict(chromium=browser.version, **result)))
        browser.close()
