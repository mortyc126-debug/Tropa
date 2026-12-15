"""Replay the same inputs against both versions within one frozen, loaded world."""
import hashlib
import json
import shutil
import subprocess

from playwright.sync_api import sync_playwright
from bench import ROOT, CAMP, DAM, URL

PROBE = """
window.comparePhysics = () => {
  // No animation loop runs during the replay. Release the dam rider's idle stand pose.
  STAND.k = STAND.go = 0;
  const start = {x:R.x, y:R.y, psi:R.psi};
  const old = (() => {
    OLD_COLLISIONS
    OLD_RIDER
    function walk(nx,ny,rad) {
      OLD_WALK
    }
    return {stepRider, blocked, walk};
  })();
  const inputs = [
    [90,'KeyW'], [50,'KeyD','KeyW'], [25,'Space'], [55,'KeyX'],
    [90,'KeyS'], [70,'KeyA'], [40,'KeyW'], [30], [30,'Space']
  ];
  const fields = ['x','y','psi','v','steer','walk','surf','autoRev','blockT',
                  'forceTurn','crank','f','yi','li'];
  function replay(step, record) {
    const trace = [];
    let backwards=0, stopped=0;
    bucketQueries=surfaceQueries=0;
    const began=performance.now();
    for(const dt of [1/60,1/30,.05]) for(let i=0;i<4;i++) {
      Object.assign(R,start,{psi:start.psi+i*Math.PI/2,foot:false,v:0,steer:0,crank:0,
        autoRev:0,forceTurn:0,blockT:0,walk:false});
      Object.assign(SLOPE,{f:0,l:0,k:1,a:0,dx:0,dy:0});
      Object.assign(JOLT,{t:9,k:0,keys:[null,null]});
      t=1;
      for(const [count,...keys] of inputs) {
        KEYS.clear();
        for(const key of keys) KEYS.add(key);
        for(let j=0;j<count;j++) {
          t+=dt;
          step(dt);
          if(record) trace.push(fields.map(key=>R[key]));
          if(R.v<0) backwards++;
          if(R.v===0) stopped++;
        }
      }
    }
    return {trace,bucketQueries,surfaceQueries,backwards,stopped,ms:performance.now()-began};
  }
  replay(old.stepRider,false);
  replay(stepRider,false);
  const baseline = replay(old.stepRider,true), updated = replay(stepRider,true);
  for(let i=0;i<baseline.trace.length;i++) {
    for(let k=0;k<fields.length;k++) {
      if(!Object.is(baseline.trace[i][k],updated.trace[i][k]))
        throw Error('step '+i+' '+fields[k]+' '+baseline.trace[i][k]+' vs '+updated.trace[i][k]);
    }
  }
  const steps=baseline.trace.length;
  delete baseline.trace; delete updated.trace;
  delete baseline.ms; delete updated.ms;
  const times = {before:[],after:[]};
  for(const name of ['before','after','after','before','before','after'])
    times[name].push(Math.round(replay(name==='before'?old.stepRider:stepRider,false).ms*10)/10);
  let probes=0, hits=0, walks=0;
  for(let i=-30;i<=30;i++) for(let j=-20;j<=20;j++) {
    const x=start.x+i*8,y=start.y+j*8;
    for(const radius of [0,1.4,2.4]) {
      const expected=old.blocked(x,y,radius);
      if(expected!==blocked(x,y,radius)) throw Error('hit mismatch '+[x,y,radius]);
      probes++;
      if(expected) hits++;
    }
    const mobile={x,y,v:23};
    Object.assign(R,mobile);
    const nx=x+.8,ny=y-1.2;
    old.walk(nx,ny,2.4);
    moveFoot(mobile,nx,ny,2.4);
    if(R.x!==mobile.x || R.y!==mobile.y || R.v!==mobile.v) throw Error('walk mismatch');
    walks++;
  }
  return {steps,baseline,updated,times,probes,hits,walks};
};
"""


def prepare(html):
    old = subprocess.check_output(['git', 'show', f'ee98fbe:{CAMP}/index.html'], cwd=ROOT).decode()
    def section(first, end):
        a = old.index(first)
        return old[a:old.index(end, a)]
    probe = (PROBE.replace('OLD_COLLISIONS',section('function blocked(', '// The rider is drawn'))
             .replace('OLD_RIDER',section('function stepRider(', '// ---- on foot:'))
             .replace('OLD_WALK',section('  const free = (x, y) => !blocked', '// the feet:')))
    marker = 'if (window.__SKETCH) window.G ='
    for key, value in [('function objsIn(x0, y0, x1, y1) {', ' bucketQueries++;'),
                       ('const matAt = (x, y) => {', ' surfaceQueries++;')]:
        assert html.count(key)==1
        html=html.replace(key,key+value)
    assert html.count(marker)==1
    return html.replace('const matAt =', 'let bucketQueries=0, surfaceQueries=0;\nconst matAt =').replace(marker,probe+marker)


def test(browser, scene):
    raw=(ROOT/scene/'index.html').read_bytes()
    html=prepare(raw.decode())
    page=browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.route('**/*',lambda route: route.fulfill(content_type='text/html; charset=utf-8',body=html)
               if route.request.url==URL else route.abort())
    page.add_init_script("localStorage.setItem('trail.hero','roma');localStorage.setItem('trail.seed','1234')")
    try:
        page.goto(URL)
        page.wait_for_function("window.__SB && __SB.t > 1",timeout=90000)
        data=page.evaluate("comparePhysics()")
        assert 0 < data['updated']['backwards'] < data['steps'], data
        assert data['updated']['stopped'] < data['steps'], data
        assert data['hits'] and data['updated']['bucketQueries'] < data['baseline']['bucketQueries']
        print(json.dumps(dict(scene=scene,sha256=hashlib.sha256(raw).hexdigest(),
                              chromium=browser.version,**data),ensure_ascii=False),flush=True)
    finally:
        page.close()
        if errors:
            raise RuntimeError(errors[:3])


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
        for scene in [CAMP,DAM,'Песочница «Мельница»','Песочница «Пасека в бору»']:
            test(browser,scene)
        browser.close()
