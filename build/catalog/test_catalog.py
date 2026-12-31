"""Run with python3 -B build/catalog/test_catalog.py."""
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from update import ROOT, WEB, TARGET, read, select


class Videos(unittest.TestCase):
    def setUp(self):
        self.base = read(ROOT / "base.json")
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.web = Path(self.tmp.name)
        covers = self.web / "media" / "covers"
        covers.mkdir(parents=True)
        self.mock = []
        for n in range(12):
            key = "BV" + str(n).zfill(10)
            (covers / (key + ".webp")).write_bytes(b"RIFF0000WEBPVP8L")
            self.mock.append(dict(bvid=key, title=f"测试 {n}", titleEn=f"Test {n}", date="2027-01-01",
                                  category="小剧场", episode=61 + n, unit="集", checked=True,
                                  douyinUrl=f"https://www.douyin.com/video/{8000000000000000000 + n}"))

    def test_base(self):
        rows, _, _ = select(self.base, read(ROOT / "additions.json"), WEB)
        self.assertEqual(rows, read(TARGET))
        for v in rows:
            if v["date"] >= "2026-06-14":
                self.assertTrue(v["bvid"] and v["douyinUrl"])
        self.assertTrue(any(v["id"] == "BV1m42CziESF" for v in rows))

    def test_batches(self):
        for n in (0, 1, 4, 5, 6, 9, 10, 12):
            rows, queued, blocked = select([], self.mock[:n], self.web)
            self.assertEqual((len(rows), queued, blocked), (n - n % 5, n % 5, 0))
            self.assertEqual((len(rows), queued), (len(select([], self.mock[:n], self.web)[0]), n % 5))

    def test_pending(self):
        self.mock[2]["checked"] = False
        rows, queued, blocked = select([], self.mock[:5], self.web)
        self.assertEqual((len(rows), queued, blocked), (0, 4, 1))

    def test_reject_bad_link(self):
        for url in ("https://www.douyin.com/search/guga", "https://www.douyin.com.evil/video/1234", ""):
            with self.assertRaises(ValueError):
                select([], [dict(self.mock[0], douyinUrl=url)], self.web)

    def test_duplicates(self):
        for key in ("bvid", "douyinUrl", "episode"):
            rows = self.mock[:5]
            rows[3] = dict(rows[3], **{key: rows[1][key]})
            with self.assertRaises(ValueError):
                select([], rows, self.web)

    def test_missing_image(self):
        with self.assertRaises(ValueError):
            select([], [dict(self.mock[0], bvid="BV9999999999")], self.web)


if __name__ == "__main__":
    unittest.main()
