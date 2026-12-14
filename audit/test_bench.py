import unittest

from bench import CAMP, DAM, END, ROOT, split_sections, summarize


class BenchTests(unittest.TestCase):
    def test_slow_sections(self):
        from streaming import section_profile
        frames = [dict(cost=50, sections={"world": 42}) for _ in range(98)]
        frames.extend([dict(cost=51, sections={"world": 45, "post": 5}),
                       dict(cost=80, sections={"world": 70})])
        profile = section_profile(frames)
        self.assertEqual(profile["world"], dict(peak_ms=70, p99_ms=45, total_in_slow_ms=115))
        self.assertEqual(profile["post"], dict(peak_ms=5, p99_ms=0, total_in_slow_ms=5))
        self.assertEqual(section_profile([]), {})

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
            self.assertIn("ft('лучи')", detailed)
            self.assertIn("ft('блики и дымка')", detailed)
            self.assertIn("ft('дождь')", detailed)
            self.assertIn("ft('живность')", detailed)


if __name__ == "__main__":
    unittest.main()
