"""Cross six region boundaries and return. Only the served copy moves on rails."""
import argparse
import hashlib
import json
import shutil
import subprocess

from playwright.sync_api import sync_playwright

from bench import ROOT, CAMP, URL, END, summarize, split_sections

BEGIN = """
let route = null, hits = 0, blocking = 0, syncShadows = 0;
let fleckMisses = 0, fleckWarm = 0, paintingFlecks = false;
let scans = 0, examined = 0, builds = 0, regionDrops = 0;
function inventory() {
  const active = new Set(OBJS);
  const missing = {};
  for (const o of OBJS) if (!o.ready) {
    const type = o.t || o.p;
    missing[type] = (missing[type] || 0) + 1;
  }
  const trees = [...TLIB.values()];
  const treePoses = {count:0, logical:0, stored:0, bitmaps:0};
  for (const tree of trees) if (tree.fcv) for (const frame of tree.fcv) {
    const image = frame.tile || frame;
    treePoses.count++;
    if (!image.getContext) treePoses.bitmaps++;
    treePoses.logical += frame.width * frame.height;
    treePoses.stored += image.width * image.height;
  }

  return {treePoses, plants:typeof plantJobs === 'undefined' ? null : plantJobs.stats(), missing, scans, examined, builds, regionDrops, objects:OBJS.length, queued:BQ.length,
    staleTreeUsers:trees.reduce((s,e)=>s+e.users.filter(o=>!active.has(o)).length,0),
    unusedTrees:trees.filter(e=>!e.users.length).length,
    unusedPoses:trees.filter(e=>!e.users.length && e.fcv).length,
    regions:REGIONS.size, ground:CHUNKS.size, partial:CBAND.size,
    grids:typeof TGRIDS === 'undefined' ? [...CBAND.values()].filter(b=>b.grid).length : TGRIDS.size,
    shadows:SHCH.size, jobs:SHJOB.size, orphanJobs:[...SHJOB.keys()].filter(k=>!SHQ.has(k)).length};
}
// At the finish line compare clean visible tiles with a full redraw using the original object query.
function compareShadows() {
  const x = Math.floor(CAM.x), y = Math.floor(CAM.y);
  const out = {checked:0, different:0};
  for (const [v] of SHSET) for (let j = Math.floor(y/CK); j <= Math.floor((y+H)/CK); j++)
    for (let i = Math.floor(x/CK); i <= Math.floor((x+W)/CK); i++) {
      const key = ckey(i,j)*16+v;
      if (!SHCH.has(key) || SHDIRTY.has(key) || SHJOB.has(key)) continue;
      const cv = document.createElement('canvas'), x0=i*CK, y0=j*CK;
      cv.width = cv.height = CK;
      const c = cv.getContext('2d');
      for (const o of objsIn(x0-SHM, y0-SHM, x0+CK+SHM, y0+CK+SHM)) {
        if (!o.ready || o.noShadow) continue;
        const s = objShadow(o,v);
        c.drawImage(s.cv,Math.round(o.x)+s.dx-x0,Math.round(o.y)+s.dy-y0);
      }
      const expected = c.getImageData(0,0,CK,CK).data;
      const actual = SHCH.get(key).getContext('2d').getImageData(0,0,CK,CK).data;
      out.checked++;
      if (expected.some((value, index) => actual[index] !== value)) out.different++;
    }
  return out;
}
// Only after timing is over, compare cached lighting with a fresh on-demand bake.
function compareFlecks() {
  const result = {checked:0, empty:0, different:0};
  const pixels = c => c.getContext('2d').getImageData(0,0,CK,CK).data;
  for (const [key, cached] of [...FLK]) {
    const tile = Math.floor(key/2);
    FLK.delete(key);
    const fresh = fleckChunk(tile%65536-32768, Math.floor(tile/65536)-32768, key%2);
    result.checked++;
    if (!cached || !fresh) {
      if (cached!==fresh) result.different++;
      else result.empty++;
    } else {
      const expected = pixels(fresh);
      if (pixels(cached).some((value,i)=>value!==expected[i])) result.different++;
    }
  }
  return result;
}
// A region may be registered before its objects finish building. Check both
// milestones on the arrival frame as well, so a ready scene records zero.
function checkDrain() {
  const i=Math.floor(R.x/RG), j=Math.floor(R.y/RG);
  let missing=0;
  for(let y=j-2;y<=j+2;y++) for(let x=i-2;x<=i+2;x++)
    if (!REGIONS.has(lkey(x,y))) missing++;
  if (!route.drain_frames) route.missing_regions = missing;
  if (missing) return false;
  const elapsed = () => route.drain_frames ? Math.round(performance.now()-route.stopped) : 0;
  if (route.regions_ready_ms === undefined) {
    route.regions_ready_ms = elapsed();
    route.regions_ready_frame = route.drain_frames;
  }
  if (BQ.length || !OBJS.every(o=>o.ready)) return false;
  route.drain_ms = elapsed();
  delete route.stopped;
  route.settled = inventory();
  route.fleck_pixels = compareFlecks();
  window.result = route;
  return true;
}
function frame(now) {
  const started = performance.now();
  fleckMisses = fleckWarm = 0;
  hits = blocking = syncShadows = 0;
  if (route) {
    const n = route.rows.length;
    if (route.end) { R.v = 0; } else {
      R.x = route.x + 2 * Math.min(n,1536-n);
      R.psi = n < 768 ? Math.PI/2 : -Math.PI/2;
      R.v = 60;
    }
  }
"""
FINISH = """
  if (!window.firstFrame) {
    WX.mode = 'clear';
    Object.assign(WX, STATES.clear);
    window.firstFrame = true;
  }
  if (route) {
    if (route.end) {
      route.drain_frames++;
      if (checkDrain()) return;
      if (route.drain_frames > 900) throw Error('Objects still pending '+JSON.stringify(inventory()));
    } else {
      route.rows.push({now, cost:performance.now()-started, sections:{...FT},
        x:R.x, y:R.y, low:GFXLOW, busy:BGBUSY, hits, blocking, syncShadows, fleckMisses, fleckWarm});
      if (route.rows.length === 769) route.turn = inventory();
      if (route.rows.length === 1537) {
        route.end = inventory();
        route.sync_ms = Math.round(PC.shMs - route.before);
        delete route.before;
        route.shadow_pixels = compareShadows();
        route.stopped = performance.now();
        route.drain_frames = 0;
        if (checkDrain()) return;
      }
    }
  } else if (!BGBUSY) route = {rows:[], x:R.x, start:inventory(), before:PC.shMs};
"""


def instrument_uploads(html):
    marker = "function treePose(width, height, pixels, bounds) {"
    assert html.count(marker) == 1
    # Worker callbacks may run between RAF calls. Count a complete interval
    # from the start of one frame to the start of the next.
    frame_start = "  const started = performance.now();\n  fleckMisses"
    assert html.count(frame_start) == 1
    for call in ('=> treePose(E.w,', 'E.frm.push(treePose(', 'createTreeUploads(treePose,'):
        html = html.replace(call, call.replace('treePose', 'measuredPose'))
    assert 'measuredPose' in html
    return html.replace(marker, """
let uploadCount = 0, uploadTime = 0;
function measuredPose(width, height, pixels, bounds) {
  const start = performance.now();
  const result = treePose(width, height, pixels, bounds);
  uploadTime += performance.now() - start;
  uploadCount++;
  return result;
}
""" + marker).replace(
        frame_start, """
  const started = performance.now();
  if (route && route.rows.length && !route.end) {
    const row = route.rows[route.rows.length-1];
    row.uploads = uploadCount;
    row.uploadMs = uploadTime;
  }
  uploadCount = uploadTime = 0;
  fleckMisses""")


def instrument(html):
    for marker, repl in [
        ("function frame(now) {", BEGIN),
        ("const dt = Math.abs(rdt", "const dt = route ? 1/30 : Math.abs(rdt"),
        ("if (R.foot) stepFoot(dt)", "if (R.foot && !route) stepFoot(dt)"),
        ("else sampleFrameTiming(now, BGBUSY);", "else GFXLOW = false;"),
        ("if (!cv) { if (CBAND.has(key))", "if (!cv) { hits++; const wait = performance.now(); if (CBAND.has(key))"),
        ("else cv = bakeChunk(ci, cj) }", "else cv = bakeChunk(ci, cj); blocking += performance.now()-wait }"),
        ("function shadowBuild(key) {", "function shadowBuild(key) { syncShadows++;"),
        ("  drawFlecks(cx0, cy0);", "  paintingFlecks=true; drawFlecks(cx0, cy0); paintingFlecks=false;"),
        ("FLK.set(key, cv = n ? c : null);", "if (paintingFlecks) fleckMisses++; else fleckWarm++; FLK.set(key, cv = n ? c : null);"),
        (END, FINISH + END),
    ]:
        if html.count(marker) != 1:
            raise ValueError(marker)
        html = html.replace(marker, repl)
    # Align region updates with the replay clock, independent of startup duration.
    html = html.replace('regionStream.update(x, y, t, force)',
                        'regionStream.update(x, y, route ? 1000 + (route.rows.length + (route.drain_frames || 0))/30 : t, force)')
    if 'function buildQueue() {' in html:
        scan = ('function buildQueue() {', 'scans++; examined+=OBJS.length;')
    else:
        scan = ('function sortPending(x, y) {', 'scans++; examined+=pending.size;')
    for marker, counter in [
        ('function regionMake(i, j) {', 'builds++;'),
        ('function regionDrop(key) {', 'regionDrops++;'),
        scan,
    ]:
        if html.count(marker) != 1:
            raise ValueError(marker)
        html = html.replace(marker, marker + counter)
    return html


def section_profile(frames):
    """Report where time was observed, including deferred Canvas work."""
    keys = sorted(set().union(*(row["sections"] for row in frames)))
    slow = [row for row in frames if row["cost"] > 50]
    result = {}
    for key in keys:
        values = sorted((row["sections"].get(key, 0) for row in frames), reverse=True)
        result[key] = dict(peak_ms=round(values[0], 2),
                           p99_ms=round(values[len(values)//100], 2),
                           total_in_slow_ms=round(sum(row["sections"].get(key, 0)
                                                      for row in slow), 2))
    return result


def measure(browser, ref, simulation=False, memory=False, plants=False, detailed=False):
    url = URL + ("?plantWorkers=1" if plants else "")
    name = f"{CAMP}/index.html"
    raw = ((ROOT/name).read_bytes() if ref == "WORKTREE" else
           subprocess.check_output(["git", "show", f"{ref}:{name}"], cwd=ROOT))
    html = raw.decode()
    if detailed:
        html = split_sections(html)
    early = 'let SEED=(Math.random()*1e9)|0;'
    fixed = early in html.split("const TREE_WSRC =", 1)[0]
    # Previous versions laid out the trail before reading the saved seed.
    html = instrument(html.replace(early, 'let SEED=1234;', 1) if fixed else html)
    if detailed and 'function treePose(' in html:
        html = instrument_uploads(html)
    if simulation:
        from simulation import instrument_simulation, summarize_simulation
        html = instrument_simulation(html)
    if memory:
        from memory import instrument_memory, trace_route, analyze
        html = instrument_memory(html)
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("**/*", lambda route: route.fulfill(content_type="text/html; charset=utf-8", body=html)
               if route.request.url == url else route.abort())
    page.add_init_script("localStorage.setItem('trail.hero','roma'); localStorage.setItem('trail.seed','1234')")
    try:
        page.goto(url)
        if memory:
            events, profile = trace_route(page)
        else:
            page.wait_for_function("window.result", timeout=210000)
        data = page.evaluate("window.result")
    finally:
        page.close()
        if errors:
            raise RuntimeError(errors[:3])
    rows = data.pop("rows")
    assert len(rows) == 1537 and rows[768]["x"] == data["x"]+1536 and rows[-1]["x"] == data["x"]
    if ref == "WORKTREE":
        assert data["fleck_pixels"]["checked"] and not data["fleck_pixels"]["different"], data
        assert data["shadow_pixels"]["checked"] and not data["shadow_pixels"]["different"], data
        for phase in ("start", "turn", "end"):
            assert not data[phase]["orphanJobs"] and not data[phase]["staleTreeUsers"], data
        stats = data["settled"]["plants"]
        assert not stats["pending"] and not stats["failed"], stats
        assert bool(stats["completed"]) == plants, stats
        assert data["end"]["regionDrops"] > 0, data
    if memory:
        data["memory"] = analyze(events, profile, rows)
    frames = rows[:-1]
    if detailed:
        data["section_profile"] = section_profile(frames)
        if 'uploads' in frames[0]:
            data['tree_uploads'] = dict(
                poses=sum(r['uploads'] for r in frames),
                intervals=sum(r['uploads'] > 0 for r in frames),
                peak=max(r['uploads'] for r in frames),
                peak_ms=round(max(r['uploadMs'] for r in frames), 2),
                total_ms=round(sum(r['uploadMs'] for r in frames), 2))
    region_ms = [r['sections']['мир: участки'] for r in frames]
    data['region_peak_ms'] = round(max(region_ms), 2)
    data['region_total_ms'] = round(sum(region_ms), 2)
    if simulation:
        data["simulation"] = summarize_simulation(frames)
    # The next RAF timestamp includes scheduling delays outside the callback.
    # Record both to avoid attributing every long interval to the game.
    data['visible_fleck_builds'] = sum(r['fleckMisses'] for r in frames)
    data['peak_visible_flecks'] = max(r['fleckMisses'] for r in frames)
    data['background_fleck_builds'] = sum(r['fleckWarm'] for r in frames)
    data['peak_background_flecks'] = max(r['fleckWarm'] for r in frames)
    ordered = sorted(enumerate(frames), key=lambda item:item[1]['cost'], reverse=True)
    data['callback_p99_ms'] = round(ordered[len(frames)//100][1]['cost'], 2)
    data['callbacks_over_50'] = sum(r['cost'] > 50 for r in frames)
    data['slowest'] = [
        dict(frame=i, x=r['x'], cost=round(r['cost'], 2),
             gap=round(rows[i+1]['now']-r['now'], 2), sync_shadows=r['syncShadows'], flecks=r['fleckMisses'],
             sections={k:round(v,2) for k,v in r['sections'].items() if v>=1})
        for i,r in ordered[:12]
    ]
    return dict(ref=ref, plant_workers=plants, fixed_early_seed=fixed, sha256=hashlib.sha256(raw).hexdigest(), chromium=browser.version,
                **data, **summarize(rows), ground_misses=sum(r["hits"] for r in frames),
                blocked_ms=round(sum(r["blocking"] for r in frames), 1),
                max_block_ms=round(max(r["blocking"] for r in frames), 1),
                sync_shadows=sum(r["syncShadows"] for r in frames))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("refs", nargs="*", default=["WORKTREE"])
    parser.add_argument("--simulation", action="store_true")
    parser.add_argument("--memory", action="store_true")
    parser.add_argument("--plants", action="store_true")
    parser.add_argument("--detailed", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for ref in args.refs:
            print(json.dumps(measure(browser, ref, args.simulation, args.memory, args.plants, args.detailed), ensure_ascii=False), flush=True)
        browser.close()
