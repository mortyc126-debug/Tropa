"""Regression checks for the summit, the abandoned village and their approach trails."""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCENES = {"hill": "Дубовый холм", "village": "Брошенная деревня"}
URL = "http://localhost/index.html"

CHECK = """scene => {
    const {OBJS, blocked, bikeBlocked, moveFoot, LAYER} = __SB;
    const find = id => OBJS.find(o => o.id === id);
    function solid(id, dx, dy) {
        const o = find(id), x = o.x + dx, y = o.y + dy;
        if (blocked(x, y, 2.4)?.id !== id || !bikeBlocked(x, y, 0))
            throw Error('Missing solid ' + [id, dx, dy, 'hit', blocked(x,y,2.4)?.id]);
    }
    const hill = scene === 'hill';
    if (hill) {
        const oak = find('oak');
        for (const [id, dx, dy] of [
            ['oak', 0, 17], ['oak', -12, 20], ['oak', 13, 17], ['oak', -47, 0],
            ['bath', 14, 0], ['lookout', 56, 0], ['peak', 0, 0], ['fork', 0, 0],
            ['rotunda', 0, 4], ['rotunda', -23, -20]
        ]) solid(id, dx, dy);
        for (const dx of [-12, 0, 12]) {
            const walker = {x: oak.x + dx, y: oak.y + 36, v: 30};
            for (let k = 0; k < 70; k++) moveFoot(walker, walker.x, walker.y - .5, 2.4);
            const stop = walker.y - oak.y;
            if (stop < 21 || stop > 25) throw Error('Oak stop ' + [dx, stop]);
        }
        for (let dy = -25; dy <= 23; dy++)
            if (blocked(oak.x + 40, oak.y + dy, 2.4)) throw Error('Gazebo passage ' + dy);
    } else {
        for (const [type, count] of Object.entries({house:12, zChurch:1, zClub:1, zShop:1,
                                                     zMemorial:1, zBath:4, zCellar:6, loo:8,
                                                     zStore:4, zGreenhouse:5, zCar:3, zStop:1})) {
            const group = OBJS.filter(o => o.p === type);
            if (group.length !== count) throw Error('Wrong count for ' + type);
            for (const o of group) solid(o.id, 0, -8);
        }
        for (const [name, x, y] of __SB.zStops) {
            for (let a = 0; a < 2*Math.PI; a += Math.PI/8) {
                if (bikeBlocked(x+__SB.OX, y+__SB.OY, a)) throw Error('Blocked stop ' + name);
            }
        }
        for (const o of OBJS.filter(o => o.p === 'zGate')) {
            for (let y = -12; y <= 8; y++) {
                if (blocked(o.x, o.y + y, 2.4)) throw Error('Gate obstructed ' + o.id);
            }
        }
        // Detached cycles cannot be rented. Tools left flat on the ground
        // should be safe to step over. Raised chopping blocks remain solid.
        const cycles = OBJS.filter(o => o.p === 'zCycle');
        if (cycles.length !== 5) throw Error('Lost cycle prop');
        for (const cycle of cycles) solid(cycle.id, 0, 0);
        for (const o of OBJS.filter(o => o.p === 'zTools')) {
            if (o.params.kind === 'wood') solid(o.id, -4, -3);
            else if (blocked(o.x, o.y, 1)?.id === o.id) throw Error('Solid loose tool');
        }
        solid('sweep', 0, 0);
        solid('sweep', 22, 0);
        solid('pales-6', 45, 0);
    }
    const paths = hill ? ['spiral', 'west', 'south', 'east', 'steps']
                       : __SB.PL.ground.filter(l => l.line).map(l => l.id);
    for (const key of paths) {
        const line = LAYER[key].line;
        for (let i = 1; i < line.length; i++) {
            const [x, y] = line[i-1], [u, v] = line[i], angle = Math.atan2(u-x, y-v);
            const count = Math.max(1, Math.ceil(Math.hypot(u-x, v-y)));
            for (let j = 0; j <= count; j++) {
                const px = x + (u-x)*j/count, py = y + (v-y)*j/count;
                const walk = ['steps', 'yard', 'chapel'].includes(key) ||
                    key.startsWith('home-') || key.endsWith('door');
                const hit = walk ? blocked(px, py, 2.4)
                    : bikeBlocked(px, py, angle) || bikeBlocked(px, py, angle + Math.PI);
                if (hit) throw Error('Blocked path ' + [key, px, py, hit.id]);
            }
        }
    }
}"""


def check(browser, scene):
    html = (ROOT / f'Песочница «{SCENES[scene]}»' / 'index.html').read_text(encoding="utf-8")
    html = html.replace("const { blocked, ride, moveFoot }", "const { blocked, ride, moveFoot, bikeBlocked }")
    html = html.replace("window.__SB = {", "window.__SB = {bikeBlocked, moveFoot,")
    if scene == 'village':
        html = html.replace("window.__SB = {", "window.__SB = {zStops, PL, OX, OY,")
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", lambda route: route.fulfill(body=html, content_type="text/html")
               if route.request.url == URL else route.abort())
    page.add_init_script("addEventListener('error', e => { window.sceneError = e.message })")
    page.goto(URL)
    page.wait_for_function('window.sceneError || document.getElementById("loading").hidden', timeout=120000)
    assert not errors, errors
    page.evaluate(CHECK, scene)
    if scene == 'village':
        page.keyboard.press('m')
        page.locator('#zSurvey nav button').nth(1).click()
        assert page.evaluate("""() => {
            const {R, zStops, OX, OY} = __SB;
            return !document.querySelector('#zSurvey').open &&
                R.x === OX + zStops[1][1] && R.y === OY + zStops[1][2];
        }""")
        page.click('#zMapBtn')
        page.keyboard.press('Escape')
        page.wait_for_selector('#zSurvey', state='hidden')
    assert not errors, errors
    page.close()
    print(SCENES[scene], 'OK', flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for scene in sys.argv[1:] or SCENES:
            check(browser, scene)
        browser.close()
