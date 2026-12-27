"""Smoke test of the actual sprite workers, rental, ride and remount."""
import shutil

from playwright.sync_api import sync_playwright

from bench import CAMP, ROOT, URL


def check_game(browser):
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", lambda route: route.fulfill(path=ROOT / CAMP / "index.html")
               if route.request.url == URL else route.abort())
    page.add_init_script("""localStorage.setItem('trail.hero','dasha');
        localStorage.setItem('trail.seed','1234')""")
    page.goto(URL)
    page.wait_for_function("window.__SB?.BGDBG.rs === 24", timeout=60000)
    page.wait_for_timeout(400)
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
        // Put the player next to the first rental. All actions use real controls.
        R.x = bike.x; R.y = bike.y + 7;
        return [R.foot, RSETS.size, rReady(36, 0), RWORK.length, TW.length, rack.length];
    }""")
    if state[:3] != [True, 24, True] or min(state[3:]) < 1:
        raise AssertionError(state)
    page.locator('#bAct').wait_for(state="visible")
    page.keyboard.press("e")
    page.wait_for_function("!__SB.R.foot && __SB.rReady(__SB.R.yi, 0)")
    page.wait_for_function("__SB.BGDBG.rs > 24")
    page.evaluate("window.startXY = [__SB.R.x, __SB.R.y]")
    page.keyboard.down("s")
    page.wait_for_function("Math.hypot(__SB.R.x-startXY[0],__SB.R.y-startXY[1]) > 12")
    page.keyboard.up("s")
    page.keyboard.down("Space")
    page.wait_for_function("Math.abs(__SB.R.v) < 0.8")
    page.keyboard.up("Space")
    page.keyboard.press("e")
    page.wait_for_function("__SB.R.foot && __SB.BIKE")
    page.keyboard.press("e")
    page.wait_for_function("!__SB.R.foot && !__SB.R.dm && !__SB.BIKE")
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
    print("Rental, ride, dismount, remount and legacy preference OK.", counts)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        check_game(browser)
        browser.close()
