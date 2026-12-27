"""Survey the actual continuous game with several forest seeds in Chromium."""
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright

MAIN = Path(__file__).resolve().parents[1] / 'Осенняя тропа (2)' / 'index.html'
SURVEY = """()=>{
  const {MAPW:m,PLW,standAt,matAt,groundColor,REGIONS}=__SB;
  const cell=__SB.MAP_CELL;
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const counts={},first={},areas={},trace=[],before=REGIONS.size;
  let land=0,open=0,longest=0;
  for(let j=1;j<m.H;j+=6){
    let run=0;
    for(let i=1;i<m.W;i+=6){
      if(m.m[j*m.W+i]){run=0;continue}
      const x=m.ox+i*cell,y=m.oy+j*cell,s=standAt(x,y);
      check(s.kinds.length&&s.under.length&&s.name&&s.ink.length===3,'Bad profile '+s.id);
      counts[s.id]=(counts[s.id]||0)+1;
      if(!first[s.id]&&matAt(x,y)==='forest')first[s.id]=[x,y];
      land++;
      if(s.open){open++;run++;longest=Math.max(longest,run)}else run=0;
      if(land%157===0)trace.push([x,y,s.id]);
    }
  }
  check(open/land>.07&&open/land<.45,'Open area ratio '+open/land);
  check(longest>=10,'No contiguous meadows');
  check(Object.keys(first).length===15,'Missing habitat '+Object.keys(first));
  for(const [id,[x,y]] of Object.entries(first)){
    check(groundColor(x,y).every(Number.isFinite),'Missing floor '+id);
    // Deliberately displace the direct-mapped cache entry.
    standAt(x+3072,y-3072);
    check(standAt(x,y).id===id,'Cache conflict '+id);
  }
  for(const {P} of PLW){
    let keep=0,n=0;
    for(let i=-64;i<=64;i+=4)for(let j=-64;j<=64;j+=4){
      const r=Math.hypot(i,j);
      if(r<24||r>64)continue;
      const x=m.ox+(P.mapAt[0]+i)*cell,y=m.oy+(P.mapAt[1]+j)*cell;
      if(matAt(x,y)!=='forest')continue;
      keep+=standAt(x,y).keep;n++;
    }
    check(n>50,'No surroundings '+P.id);
    areas[P.id]=keep/n;
  }
  check(areas.elnino>areas.yuzhny+.20,'Station and deep forest too alike');
  check(areas.borovoe>areas.almaz+.12,'Pine forest and pit too alike');
  for(const [x,y,id] of trace.reverse())check(standAt(x,y).id===id,'Order-dependent stand');
  check(REGIONS.size===before,'Survey loaded playable regions');
  return {land,open,longest,counts};
}"""


def main():
    html = MAIN.read_text(encoding='utf-8')
    assert all(v not in html for v in ('heroPick', 'setHero(', 'bHero', 'hero-dasha'))
    html = html.replace('window.__SB = {', 'window.__SB = {MAP_CELL,')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for seed in (67481, 1234, 0):
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.route('**/*', lambda route: route.fulfill(body=html, content_type='text/html'))
            page.add_init_script(f"window.__SKETCH=true;localStorage.setItem('trail.seed','{seed}')")
            page.goto('http://localhost/index.html', timeout=150000)
            report = page.evaluate(SURVEY)
            assert not errors, errors
            print(seed,report,flush=True)
            page.close()
        browser.close()


if __name__ == '__main__':
    main()
