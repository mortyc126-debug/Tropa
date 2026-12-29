"""Smoke test of the actual sprite workers, handover, coasting and remount."""
import shutil

from playwright.sync_api import sync_playwright

from bench import CAMP, ROOT, URL


def check_game(browser):
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    html = (ROOT / CAMP / "index.html").read_text().replace("window.__SB = {",
        "window.__SB = {parkingPlan,YSTEP,heroActNow,stepCam,ridePace,")
    page.route("**/*", lambda route: route.fulfill(body=html,content_type='text/html')
               if route.request.url == URL else route.abort())
    page.add_init_script("""localStorage.setItem('trail.hero','dasha');
        localStorage.setItem('trail.seed','1234')""")
    page.goto(URL)
    page.wait_for_function("window.__SB?.BGDBG.rs >= 24", timeout=120000)
    page.wait_for_function('document.getElementById("loading").hidden',timeout=120000)
    state = page.evaluate("""() => {
        const {R, RSETS, OBJS, rReady, RWORK, TW} = __SB;
        const expected = __SB.riderLocal(0, 180, 0, 0, 0, 0, -1, 0, 0, __SB.HERO.rc).d;
        const actual = RSETS.get(36*3+1)[0].getContext('2d').getImageData(0,0,48,48).data;
        if (!expected.every((v,i) => v === actual[i])) throw Error('Rider pixels differ');
        const tree = [...__SB.TLIB.values()].find(e => e.pix && e.cv);
        const pixels = tree.cv.getContext('2d').getImageData(0,0,tree.w,tree.h).data;
        if (!tree.pix.every((v,i) => i%4 !== 3 || v === pixels[i])) throw Error('Tree alpha differs');
        const rack = OBJS.filter(o => o.p === 'bike' && !o.gone);
        const bike = rack[0];
        // A decorative bike must never offer a rental.
        R.x = bike.x; R.y = bike.y + 7;
        if (__SB.heroActNow()?.k && __SB.heroActNow().k !== 'talk') throw Error('Rental');
        const {NPCS,parkingPlan,YSTEP,PLW,stepCam,ridePace}=__SB;
        for(const [id,x,y,deg] of [['mill',1350,651,90],['zales',518.8,834.6,340],['borovoe',579.45,342,115]]){
          const w=PLW.find(w=>w.P.id===id);
          const plan=parkingPlan(w.ox+x,w.oy+y,Math.round(deg/YSTEP));
          if(id==='mill'?plan:!plan)throw Error('Unsafe landing: '+id);
        }
        if([0,18,32,46].map(ridePace).join()!=='0,0.52,1,1.43')throw Error('Stick zones');
        const w=NPCS.find(n=>n.id==='warden');
        R.x=w.x+9;R.y=w.y+3;stepCam(0,true);
        return [R.foot, RSETS.size, rReady(36, 0), RWORK.length, TW.length, rack.length];
    }""")
    if not state[0] or state[1]<24 or not state[2] or min(state[3:]) < 1:
        raise AssertionError(state)
    page.locator('#bAct').wait_for(state="visible")
    page.keyboard.press("Escape")
    page.keyboard.press("e")
    assert page.evaluate("__SB.paused && __SB.R.foot")
    page.keyboard.press("Escape")
    page.keyboard.press("e")
    assert page.evaluate("__SB.heroActNow()?.k==='accept'")
    page.keyboard.press("e")
    page.wait_for_function("!__SB.R.foot && __SB.rReady(__SB.R.yi, 0)")
    page.keyboard.down("e")
    page.wait_for_function("!!__SB.R.dm")
    page.keyboard.press("Escape")
    frozen = "[__SB.R.dm.t,__SB.t,__SB.DAY.h,__SB.R.foot]"
    before = page.evaluate(frozen)
    page.keyboard.down("e")
    page.wait_for_timeout(400)
    assert before == page.evaluate(frozen)
    page.keyboard.press("Escape")
    page.wait_for_function("__SB.R.foot && __SB.BIKE")
    page.keyboard.down("e")
    assert page.evaluate("__SB.R.foot && !__SB.R.mountReq && !__SB.blocked(__SB.R.x,__SB.R.y,2.4)")
    page.keyboard.up("e")
    page.keyboard.press("e")
    page.wait_for_function("!__SB.R.foot && !__SB.R.dm && !__SB.BIKE")
    key=page.evaluate("Math.cos(__SB.R.psi)>0?'w':'s'")
    page.keyboard.down(key)
    page.wait_for_function("__SB.R.v>10")
    page.keyboard.up(key)
    page.wait_for_function("__SB.R.coast")
    page.evaluate("window.crank=__SB.R.crank")
    page.wait_for_timeout(130)
    assert page.evaluate("crank===__SB.R.crank")
    page.keyboard.down("Space")
    page.keyboard.down("x")
    page.wait_for_function("__SB.R.v===0")
    page.wait_for_timeout(230)
    assert page.evaluate("__SB.R.v===0 && __SB.R.autoRev===0")
    page.keyboard.up("x")
    page.keyboard.up("Space")
    page.wait_for_function("__SB.BGDBG.rs === 216", timeout=100000)
    counts = page.evaluate("""() => {
        const {RSETS, TLIB, R, rPick} = __SB;
        const sets = [...RSETS.values()];
        if (!sets.every(s => s.mask.some(Boolean) && s.n === 16 && s.length === 16))
            throw Error('Incomplete rider');
        if (!rPick(R.yi, R.li)) throw Error('No current rider');
        return [sets.length, [...TLIB.values()].filter(e=>e.fcv?.length === 16).length]
    }""")
    if counts[0] != 216 or counts[1] == 0:
        raise AssertionError(counts)
    # Ignore a legacy hero preference, retain Roma and his poses across mounts.
    assert page.evaluate("__SB.HERO.id === 'roma' && !document.querySelector('#bHero,#heroPick')")
    page.keyboard.press("e")
    page.wait_for_function("__SB.R.foot && __SB.BIKE")
    page.keyboard.press("e")
    page.wait_for_function("!__SB.R.foot && !__SB.R.dm && __SB.BGDBG.rs === 216")
    if errors:
        raise RuntimeError(errors)
    print("Handover, coast, pause, dismount, remount and legacy preference OK.", counts)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        check_game(browser)
        browser.close()
