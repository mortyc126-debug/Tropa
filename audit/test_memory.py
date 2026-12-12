import unittest

from bench import ROOT, CAMP
from memory import analyze, instrument_memory
from streaming import instrument


class TraceTests(unittest.TestCase):
    def test_overlap(self):
        def event(name, ts, duration=0, tid=1):
            return dict(name=name, ts=ts, dur=duration, pid=1, tid=tid)

        rows = [dict(now=t) for t in (0, 60, 80, 140)]
        events = [event('tropa-'+str(i), row['now']*1000) for i, row in enumerate(rows)]
        events.extend([event('MajorGC', 52000, 12000), event('MinorGC', 70000, 500),
                       event('V8.GC_MC_MARK', 53000, 5000), event('MajorGC', 82000, 9000, 2),
                       event('MinorGC', 140000, 9000)])
        profile = dict(head=dict(selfSize=0, children=[
            dict(selfSize=n, callFrame=dict(functionName='test')) for n in (10, 20)]))
        result = analyze(events, profile, rows)
        self.assertEqual(result['total_ms'], 12.5)
        self.assertEqual(result['peak_ms'], 8)
        self.assertEqual(result['slow'], 2)
        self.assertEqual(result['slow_with_gc'], 1)
        self.assertEqual(result['slow_gc_over_5ms'], 1)
        self.assertEqual(result['top_bytes'], dict(test=30))

    def test_trace_markers(self):
        html = instrument_memory(instrument((ROOT/CAMP/'index.html').read_text()))
        self.assertIn("performance.mark('tropa-'+n)", html)
        self.assertIn('window.traceReady', html)
