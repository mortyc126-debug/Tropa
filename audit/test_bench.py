import unittest

from bench import CAMP, DAM, END, ROOT, split_sections, summarize


class BenchTests(unittest.TestCase):
    def test_intervals(self):
        rows = [dict(now=t, sections={"world": 3}, cost=4, busy=False,
                     low=False, x=0, y=0) for t in range(0, 200, 20)]
        rows.append(dict(now=380, sections={"world": 999}, cost=999,
                         busy=True, low=True, x=3, y=4))
        result = summarize(rows)
        self.assertEqual(result["frames"], 10)
        self.assertEqual(result["displacement_px"], 5)
        self.assertEqual(result["fps"], 26.32)
        self.assertEqual(result["gap_p95_ms"], 200)
        self.assertEqual(result["callback_p95_ms"], 4)
        self.assertEqual(result["over_50"], 1)
        self.assertEqual(result["section_mean_ms"], {"world": 3})
        self.assertEqual(result["busy_frames"], 0)

    def test_source_markers(self):
        for scene in (CAMP, DAM):
            source = (ROOT / scene / "index.html").read_text(encoding="utf-8")
            self.assertEqual(source.count(END), 1)
            detailed = split_sections(source)
            self.assertIn("ft('отрисовка списка')", detailed)
            self.assertIn("ft('дождь')", detailed)
            self.assertIn("ft('живность')", detailed)


if __name__ == "__main__":
    unittest.main()
