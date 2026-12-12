"""Instrument individual simulation phases only in the served route replay."""
from statistics import mean

# Split within the frame body. Some calls are also used by other game modes.
PHASES = [
    ('stepBrush(dt);', 'hero'),
    ('stepLife(dt);', 'brush'),
    ('stepCam(dt);', 'wildlife'),
    ('stepNpcs(dt);', 'camera_fire'),
    ('stepCows(dt);', 'people'),
    ('stepGates(dt);', 'farm'),
    ('stepSparks(dt);', 'gates'),
    ('stepLeaves(dt, VIS);', 'particles'),
    ('stepRain(dt) }', 'leaves'),
    ("ft('движение');", 'rain'),
]


def instrument_simulation(html):
    start = html.index('function frame(now) {')
    end = html.index('sndUpdate(dt);', start)
    body = html[start:end]
    for marker, name in PHASES:
        if body.count(marker) != 1:
            raise ValueError(marker)
        body = body.replace(marker, f"ft('sim_{name}'); " + marker)
    return instrument_sprites(html[:start] + body + html[end:])


def summarize_simulation(frames):
    out = {}
    for _, name in PHASES:
        values = [frame['sections']['sim_' + name] for frame in frames]
        peak = max(values)
        out[name] = dict(mean=round(mean(values),4), p99=round(sorted(values,reverse=True)[len(values)//100],2),
                         peak=round(peak,2), frame=values.index(peak), over_5=sum(v>5 for v in values))
    out["sprites"] = sprite_stats(frames)
    return out


def instrument_sprites(html):
    probes = [
        ('  const started = performance.now();', """  const started = performance.now();
  const counters = window.simStats = {guard:0, guardMs:0, birds:0, birdMs:0, warm:0};"""),
        ("const pose = kind === 'guard' ? gpose(frame)", "const spriteStart = performance.now(); const pose = kind === 'guard' ? gpose(frame)"),
        ('NPC_SPR.set(key, r);', """NPC_SPR.set(key, r);
    if (kind==='guard' && window.simStats) {
      window.simStats.guard++; window.simStats.guardMs+=performance.now()-spriteStart;
    }"""),
        ('r = birdArt(BKIND[id], pose, flip);', """const birdStart = performance.now();
    r = birdArt(BKIND[id], pose, flip);
    if (window.simStats) { window.simStats.birds++; window.simStats.birdMs+=performance.now()-birdStart; }"""),
        ('function guardWarm(P) {', 'function guardWarm(P) { if(window.simStats) window.simStats.warm++;'),
        ('route.rows.push({now,', 'route.rows.push({counters, now,'),
    ]
    for marker, replacement in probes:
        if html.count(marker) != 1:
            raise ValueError(marker)
        html = html.replace(marker, replacement)
    return html


def sprite_stats(frames):
    out = {k: round(sum(r['counters'][k] for r in frames), 2) for k in frames[0]['counters']}
    for k in ('guardMs', 'birdMs'):
        peak = max(range(len(frames)), key=lambda i:frames[i]['counters'][k])
        out[k+'_max'] = dict(frame=peak, peak=round(frames[peak]['counters'][k],2))
    return out
