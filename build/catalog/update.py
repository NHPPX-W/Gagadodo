#!/usr/bin/env python3
"""Rebuild a verified public catalogue in groups of five. Python 3.9+, no network."""
import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parent
WEB = ROOT.parent.parent / "web"
TARGET = WEB / "data/videos.json"
FIRST = date(2026, 6, 14)
BATCH = 5
CATS = {
    "小剧场": "Episodes", "短视频": "Shorts", "小咕嘎剧场": "Little Guga",
    "衍生故事": "Spin-offs", "异世界": "Other Worlds", "番外与特辑": "Specials",
    "合集": "Collections", "音乐分享": "Music"
}
DIRECT = re.compile(r"https://www\.douyin\.com/video/[0-9]{18,20}")
PLAYLIST = re.compile(r"https://www\.douyin\.com/collection/[0-9]{18,20}/([1-9]\d*)")
BVID = re.compile(r"BV[A-Za-z0-9]{10}")


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def check_video(v, seen, web):
    key = v["id"]
    require(isinstance(key, str) and re.fullmatch(r"[A-Za-z0-9_-]{3,40}", key), "无效作品编号")
    require(key not in seen, f"{key} 编号重复")
    seen.add(key)
    require(isinstance(v["series"], str) and re.fullmatch(r"[A-Za-z0-9_-]{1,48}", v["series"]), f"{key} 系列编号有误")
    require(type(v["order"]) is int and v["order"] > 0, f"{key} 剧集排序应为正整数")
    slot = (v["series"], v["order"])
    require(slot not in seen, f"{key} 在同一系列中顺序重复，请核对分段")
    seen.add(slot)
    date_value = date.fromisoformat(v["date"])
    require(v["date"] == date_value.isoformat(), f"{key} 请使用 YYYY-MM-DD")
    bvid = v["bvid"]
    if bvid:
        require(BVID.fullmatch(bvid) and bvid == key, f"{key} 请检查 BV 号")
        require(v["bilibiliUrl"] == "https://www.bilibili.com/video/" + bvid, f"{key} B 站链接不匹配")
    else:
        require(date_value < FIRST and not v["bilibiliUrl"], f"{key} 超过早期抖音截止日")
    dy = v["douyinUrl"]
    match = PLAYLIST.fullmatch(dy)
    if match:
        require(v["douyinCollectionIndex"] == int(match.group(1)), f"{key} 合集序号不符")
    else:
        require(DIRECT.fullmatch(dy) and v["douyinCollectionIndex"] is None, f"{key} 请填写抖音原帖链接")
    require(dy not in seen, f"{key} 抖音链接重复")
    seen.add(dy)
    for field in ("title", "titleEn", "category", "categoryEn"):
        require(isinstance(v[field], str) and 0 < len(v[field].strip()) <= 220, f"{key} 请检查 {field}")
    for field in ("views", "likes", "favorites", "comments", "danmaku", "duration", "episode"):
        value = v[field]
        require(value is None or (type(value) is int and value >= (1 if field in ("duration","episode") else 0)),
                f"{key} 请检查 {field}")
    require(v["unit"] in ("集", "期", "篇", "") and bool(v["unit"]) == bool(v["episode"]), f"{key} 期号或单位不符")
    require(re.fullmatch(r"/media/(?:covers|covers-douyin|placeholders)/[a-zA-Z0-9_-]+\.webp", v["image"]),
            f"{key} 封面须为站内 WebP")
    img = web / v["image"].lstrip("/")
    require(img.is_file(), f"{key} 缺少本地封面 {img}")
    with img.open("rb") as f:
        header = f.read(16)
    require(header[:4] == b"RIFF" and header[8:15] == b"WEBPVP8", f"{key} 缺少可用封面 {img}")
    for typ, prop in (("prompts", "hasPrompt"), ("stories", "hasStory")):
        if v[prop]:
            ref = bvid or key
            require((web / "content" / typ / (ref + ".txt")).is_file(), f"{key} 缺少 {typ} 文件")


def new_video(item, web):
    bvid = item["bvid"]
    require(isinstance(bvid, str) and BVID.fullmatch(bvid), "请填写 B 站原视频的 BV 号")
    require(item.get("checked") is True, f"{bvid} 需先核对两站作者、期号及内容，再设 checked 为 true")
    require(item["category"] in CATS, f"{bvid} 分类应为 {'、'.join(CATS)}")
    require(DIRECT.fullmatch(item["douyinUrl"]), f"{bvid} 新收录需给出抖音视频直链")
    require(date.fromisoformat(item["date"]) >= FIRST, f"{bvid} 早期补录应复核 base.json")
    v = {
        "id": bvid, "bvid": bvid, "bilibiliUrl": "https://www.bilibili.com/video/" + bvid,
        "douyinUrl": item["douyinUrl"], "douyinCollectionIndex": None,
        "title": item["title"], "titleEn": item["titleEn"], "category": item["category"],
        "categoryEn": CATS[item["category"]], "episode": item.get("episode"), "unit": item.get("unit", ""),
        "date": item["date"], "image": "/media/covers/" + bvid + ".webp", "featured": item.get("featured") is True,
        "hasPrompt": (web / "content/prompts" / (bvid + ".txt")).is_file(),
        "hasStory": (web / "content/stories" / (bvid + ".txt")).is_file(),
    }
    v["series"] = item.get("series") or {"小剧场": "episode", "短视频": "short", "小咕嘎剧场": "little", "音乐分享": "music"}.get(v["category"], bvid)
    v["order"] = item.get("order", (v["episode"] or 1) * 10)
    for field in ("duration", "views", "likes", "favorites", "comments", "danmaku"):
        v[field] = item.get(field)
    return v


def select(base, entries, web):
    require(isinstance(entries, list), "请检查 additions.json，最外层应为数组")
    checked = [item for item in entries if item.get("checked") is True]
    seen = set()
    for v in base:
        check_video(v, seen, web)
    additions = []
    for item in checked:
        row = new_video(item, web)
        check_video(row, seen, web)
        additions.append(row)
    # The append order is the review order. Old releases stay intact when a later entry is backdated.
    amount = len(additions) // BATCH * BATCH
    published = base + additions[:amount]
    return sorted(published, key=lambda v: v["date"], reverse=True), len(additions) - amount, len(entries) - len(checked)


def write_if_changed(path, rows):
    data = json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + "\n"
    if path.exists() and path.read_text(encoding="utf-8") == data:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as f:
        f.write(data)
        temp = Path(f.name)
    temp.chmod(0o644)
    temp.replace(path)
    return True


def main():
    ap = argparse.ArgumentParser(description="按每五条已核实双平台投稿更新作品清单")
    ap.add_argument("--check", action="store_true", help="只检查，若部署清单与源数据不一致则返回非零")
    args = ap.parse_args()
    base = read(ROOT / "base.json")
    rows, queue, unreviewed = select(base, read(ROOT / "additions.json"), WEB)
    if TARGET.exists():
        removed = {v["id"] for v in read(TARGET)} - {v["id"] for v in rows}
        require(not removed, f"本次会移除 {len(removed)} 条已收录作品，请先检查原有记录是否误删或重排")
    if args.check:
        require(TARGET.exists() and read(TARGET) == rows, "已有完整批次或清单不一致，请运行 update.py")
        result = "检查通过"
    else:
        result = "已生成" if write_if_changed(TARGET, rows) else "无变动"
    print(f"{result}，公开 {len(rows)} 条。本轮候选中已核实待满批 {queue}/5，未确认 {unreviewed} 条。")


if __name__ == "__main__":
    try:
        main()
    except (OSError, KeyError, TypeError, ValueError, AttributeError) as exc:
        print(f"未更新，原因是 {exc}", file=sys.stderr)
        sys.exit(1)
