"""Measure main-thread GC overlaps and sample JS allocations in a local Chromium replay."""
from collections import Counter


def instrument_memory(html):
    for marker, replacement in [
        ('else if (!BGBUSY) route =',
         'else if (!BGBUSY && (window.routeReady=true) && window.traceReady) route ='),
        ('const n = route.rows.length;', """const n = route.rows.length;
    if (!route.end) { performance.mark('tropa-'+n); performance.clearMarks('tropa-'+n); }"""),
    ]:
        if html.count(marker) != 1:
            raise ValueError(marker)
        html = html.replace(marker, replacement)
    return html


def trace_route(page):
    page.wait_for_function('window.routeReady', timeout=120000)
    session = page.context.new_cdp_session(page)
    events = []
    done = []
    session.on('Tracing.dataCollected', lambda batch: events.extend(batch['value']))
    session.on('Tracing.tracingComplete', lambda _: done.append(True))
    session.send('HeapProfiler.startSampling', dict(
        samplingInterval=65536, includeObjectsCollectedByMajorGC=True,
        includeObjectsCollectedByMinorGC=True))
    session.send('Tracing.start', dict(categories='-*,v8,blink.user_timing,devtools.timeline',
                                       transferMode='ReportEvents'))
    page.evaluate('window.traceReady=true')
    page.wait_for_function('window.result', timeout=210000)
    session.send('Tracing.end')
    profile = session.send('HeapProfiler.stopSampling')['profile']
    for _ in range(300):
        if done:
            break
        page.wait_for_timeout(100)
    assert done
    session.detach()
    return events, profile


def analyze(events, profile, rows):
    marks = sorted((int(e['name'][6:]), e['ts'], e['pid'], e['tid']) for e in events
                   if e['name'].startswith('tropa-') and e['name'][6:].isdigit())
    assert [m[0] for m in marks] == list(range(len(rows))), len(marks)
    assert all(m[2:] == marks[0][2:] for m in marks)
    main = [e for e in events if (e['pid'], e['tid']) == marks[0][2:] and e.get('dur')
            and marks[0][1] <= e['ts'] < marks[-1][1]]
    # Count outer timeline events. Nested V8 subphases describe the same work.
    gc = [e for e in main if e['name'] in ('MajorGC', 'MinorGC')]
    pauses = []
    for left, right in zip(marks, marks[1:]):
        start, stop = left[1], right[1]
        pauses.append(sum(max(0, min(stop, e['ts']+e['dur']) - max(start, e['ts']))
                          for e in gc) / 1000)
    slow = [i for i in range(len(rows)-1) if rows[i+1]['now'] - rows[i]['now'] > 50.1]
    sizes = Counter()
    stack = [profile['head']]
    while stack:
        node = stack.pop()
        stack.extend(node.get('children', []))
        if node['selfSize']:
            sizes[node['callFrame']['functionName'] or '(anonymous)'] += node['selfSize']
    return dict(events=Counter(e['name'] for e in gc), total_ms=round(sum(pauses), 2),
                peak_ms=round(max(pauses), 2), slow=len(slow),
                slow_with_gc=sum(pauses[i] > 0 for i in slow),
                slow_gc_over_5ms=sum(pauses[i] > 5 for i in slow),
                trace_counts=Counter(e['name'] for e in main if 'GC' in e['name']),
                sampled_bytes=sum(sizes.values()), top_bytes=dict(sizes.most_common(20)))
