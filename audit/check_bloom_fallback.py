"""Compare the default and failed WebGL paths to the pre-refactor Canvas code."""
import shutil
import subprocess
from playwright.sync_api import sync_playwright
from bench import ROOT, CAMP, URL


def module(source):
    start = source.index('function fxInit()')
    return source[start:source.index('// ---- from the game: weather', start)]


def test(browser, mode):
    old = subprocess.check_output(['git', 'show', f'404a701:{CAMP}/index.html'], cwd=ROOT).decode()
    current = (ROOT / CAMP / 'index.html').read_text()
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(content_type='text/html', body='<body></body>'))
    page.goto(URL + ('' if mode == 'default' else '?bloom=webgl2'))
    script = """(mode) => {
        let calls = 0;
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
          if(type==='webgl2') {
            calls++;
            if(mode==='denied') return null;
            throw new Error('test context exception');
          }
          return get.call(this,type,...args);
        };
        const cvs = document.createElement('canvas'), ctx = cvs.getContext('2d');
        document.body.append(cvs);
        const LT={dark:0,warm:.2,side:1,useMap:true}, sunAmt=()=>.65;
        const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
        let BGBUSY=true, SC=2;
        function oldBackend() { const FX={}; OLD_CODE
          return {FX,fxSize,drawPost}; }
        function newBackend() { const FX={}; NEW_CODE
          return {FX,fxSize,drawPost}; }
        const old=oldBackend(), next=newBackend();
        const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        for(const [w,h,scale,busy,dark] of [[641,361,2,true,0],[641,361,2,false,0],
            [196,423,2,false,.22],[512,300,3,false,.9],[512,300,3,false,0]]) {
          SC=scale; LT.dark=dark; BGBUSY=busy;
          cvs.width=w; cvs.height=h;
          const g=ctx.createLinearGradient(0,0,w,h);
          g.addColorStop(0,'black'); g.addColorStop(1,'white');
          ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
          for(const backend of [old,next]) {backend.fxSize(w*SC,h*SC);backend.drawPost()}
          if (busy && calls) throw Error('eager context request');
          const a=old.FX.b,b=next.FX.b;
          if (!b.isConnected || a.width!==b.width || a.height!==b.height ||
              a.style.cssText!==b.style.cssText) throw Error('overlay mismatch');
          const target=pixels(b);
          if(pixels(a).some((v,i)=>v!==target[i])) throw Error('pixel mismatch');
        }
        return [calls,next.FX.bloom.name];
    }""".replace('OLD_CODE',module(old)).replace('NEW_CODE',module(current))
    assert page.evaluate(script, mode) == [0 if mode=='default' else 1,'canvas2d']
    print(mode, 'matched Canvas reference',flush=True)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for mode in ('default','denied','exception'):
            test(browser,mode)
        browser.close()
