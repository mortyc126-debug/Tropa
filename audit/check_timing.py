"""Verify the in-game FPS readout against Chromium frame timestamps."""
import shutil

from playwright.sync_api import sync_playwright

from bench import CAMP, ROOT, URL

# Observe timestamps outside the game loop, without changing the HTML.
OBSERVER = """
const schedule = window.requestAnimationFrame.bind(window);
window.checks = [];
window.requestAnimationFrame = callback => schedule(time => {
  callback(time);
  if (callback.name !== 'frame') return;
  const game = window.__SB;
  checks.push([time, game.DEV.fps, game.paused]);
});
localStorage.setItem('trail.hero', 'roma');
localStorage.setItem('trail.seed', '1234');
"""


def verify(rows):
    start = None
    checked = 0
    for i, (stamp, actual, paused) in enumerate(rows):
        if paused:
            start = None
        elif start is None:
            start = i
        elif stamp - rows[start][0] >= 500:
            expected = 1000 * (i - start) / (stamp - rows[start][0])
            if abs(actual - expected) > 0.001:
                raise AssertionError((i, expected, actual))
            checked += 1
            start = i
    if checked < 3 or not any(row[2] for row in rows):
        raise AssertionError("Missing samples or pause")
    return checked


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for scene in [ROOT / CAMP, *sorted(p.parents[1] for p in ROOT.glob("Песочница */src/build.py"))]:
            scene = scene.resolve()
            page = browser.new_page(viewport={"width": 1280, "height": 720})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("**/*", lambda route: route.fulfill(path=scene / "index.html")
                       if route.request.url == URL else route.abort())
            page.add_init_script(OBSERVER)
            page.goto(URL)
            page.wait_for_function("checks.length > 0", timeout=60000)
            page.wait_for_timeout(1600)
            page.evaluate("__SB.paused = true")
            page.wait_for_function("checks.at(-1)[2]")
            page.wait_for_timeout(600)
            page.evaluate("__SB.paused = false")
            page.wait_for_timeout(1800)
            count = verify(page.evaluate("checks"))
            if errors:
                raise RuntimeError(errors)
            print(scene.name, count, "FPS windows OK", flush=True)
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
