"""Offline Playwright benchmark. Run from any directory with Python 3.10+."""
import argparse
import hashlib
import json
import math
import shutil
from pathlib import Path
from statistics import mean

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CAMP = "Осенняя тропа (2)"
DAM = "Песочница «Дамба»"
URL = "http://localhost/index.html"
# Insert only in the in-memory response. Fail explicitly if the loop changes.
END = "  requestAnimationFrame(frame) }"
PROBE = """
  const probeEnd = performance.now()
  if (!window.firstFrame) {
    window.firstFrame = probeEnd
    WX.mode = window.weather
    Object.assign(WX, STATES[window.weather])
  }
  if (!BGBUSY && !window.readyAt) window.readyAt = probeEnd
  if (window.samples && !window.finished) {
    samples.push({now, cost:probeEnd-window.frameStart, sections:{...FT},
                  x:R.x, y:R.y, low:GFXLOW, busy:BGBUSY})
    if (now - samples[0].now >= window.duration) window.finished = true
  }
"""


def summarize(rows):
    gaps = [b["now"] - a["now"] for a, b in zip(rows, rows[1:])]
    frames = rows[:-1]
    if len(gaps) < 10:
        raise ValueError("Too few frames")
    def p95(values):
        return sorted(values)[math.ceil(len(values) * .95) - 1]

    keys = sorted(set().union(*(row["sections"] for row in frames)))
    return dict(frames=len(gaps), fps=round(1000 / mean(gaps), 2),
                gap_p95_ms=round(p95(gaps), 2), over_50=sum(g > 50.1 for g in gaps),
                max_gap_ms=round(max(gaps), 2),
                callback_p95_ms=round(p95([r["cost"] for r in frames]), 2),
                low_frames=sum(r["low"] for r in frames),
                busy_frames=sum(r["busy"] for r in frames),
                displacement_px=round(math.dist(*[(r["x"], r["y"]) for r in (rows[0], rows[-1])])),
                section_mean_ms={k: round(mean(r["sections"].get(k, 0) for r in frames), 3)
                                 for k in keys})


def split_sections(html):
    """Split coarse engine counters in the served copy, retaining total frame work."""
    pooled = 'const drawOrder = createDrawOrder()' in html
    build = '  const rkey = riderKey(), list = ' + ('drawOrder' if pooled else 'VIS.map(')
    paint = '  for (const entry of list) {' if pooled else '  for (const [, o] of list) {'
    marks = [
        ("  VIS.length = 0; for (const o of objsIn(", "земля и вода"),
        ("  SHSET = shWhole(sunSet(), cx0, cy0);", "выбор видимых объектов"),
        ("  drawFlecks(cx0, cy0);", "отбрасываемые тени"),
        (build, "поверхность и контактные тени"),
        (paint, "сборка и сортировка"),
        ("  // the rider behind a crown:", "отрисовка списка"),
        ("  drawRain();", "силуэт и брызги"),
        ("drawFog(); drawLight(); drawLife();", "дым"),
        ("drawLight(); drawLife();", "туман"),
        ("drawLife(); ft('свет')", "освещение"),
        ("  drawRays(Math.max(sunAmt()", "блики и дымка"),
        (" drawPost(); ft('эффекты')", "лучи"),
    ]
    for marker, label in marks:
        if html.count(marker) != 1:
            raise ValueError(f"Check section marker {marker}")
        html = html.replace(marker, f"ft('{label}'); " + marker)
    return html.replace("drawWorld(); ft('мир')", "drawWorld(); ft('дождь')").replace(
        "drawLife(); ft('свет')", "drawLife(); ft('живность')")


def measure(browser, scene, weather, seconds, detailed=False):
    content = (ROOT / scene / "index.html").read_bytes()
    html = content.decode()
    start = "function frame(now) {"
    if html.count(END) != 1 or html.count(start) != 1:
        raise ValueError("Check probe insertion points")
    html = html.replace(start, start + " window.frameStart = performance.now();")
    html = html.replace(END, PROBE + END)
    if detailed:
        html = split_sections(html)
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", lambda route: route.fulfill(content_type="text/html; charset=utf-8", body=html)
               if route.request.url == URL else route.abort())
    page.add_init_script(f"""localStorage.setItem('trail.hero','roma');
        localStorage.setItem('trail.seed','1234');
        window.weather = {json.dumps(weather)}; window.duration = {seconds * 1000};""")
    try:
        page.goto(URL)
        page.wait_for_function("window.firstFrame > 0", timeout=60000)
        if detailed:
            page.wait_for_function("window.readyAt > 0", timeout=120000)
        page.wait_for_function("window.readyAt || performance.now()-firstFrame > 15000",
                               timeout=30000)
        page.wait_for_timeout(1500)
        if scene == DAM:
            page.keyboard.down("w")
        page.evaluate("window.samples = []")
        page.wait_for_function("window.finished", timeout=seconds * 1000 + 30000)
        result = page.evaluate("""() => ({first_ms:Math.round(firstFrame),
            ready_ms: Math.round(window.readyAt)||null, cores:navigator.hardwareConcurrency,
            samples, weather:__SB.WX.mode})""")
        result.update(summarize(result.pop("samples")))
        if errors or result["weather"] != weather or (scene == DAM and not result["displacement_px"]):
            raise RuntimeError((errors, result))
        return dict(scene=scene, sha256=hashlib.sha256(content).hexdigest(), **result)
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--runs", type=int, default=3)
    parser.add_argument("--seconds", type=int, default=8)
    parser.add_argument("--detail", action="store_true", help="Wait for full warmup and split render phases")
    parser.add_argument("--scenario", choices=["clear", "downpour", "ride"])
    args = parser.parse_args()
    if args.runs < 1 or args.seconds < 1:
        parser.error("Use positive runs and seconds")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for run in range(1, args.runs + 1):
            for scene, weather in [(CAMP, "clear"), (CAMP, "downpour"), (DAM, "clear")]:
                if args.scenario and args.scenario != ("ride" if scene == DAM else weather):
                    continue
                data = measure(browser, scene, weather, args.seconds, args.detail)
                data.update(detail=args.detail, seconds=args.seconds)
                print(json.dumps(dict(run=run, chromium=browser.version, **data),
                                 ensure_ascii=False), flush=True)
        browser.close()


if __name__ == "__main__":
    main()
