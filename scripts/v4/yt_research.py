#!/usr/bin/env python3
"""What already works on YouTube for a topic, with real numbers (no API key).

  python3 scripts/v4/yt_research.py search "two cups poison shorts" "princess bride iocane" [--shorts] [--n 20] [--min-views 1000]
  python3 scripts/v4/yt_research.py comments <video id or URL> [--n 30]

search: the top results of each query with views, age, channel size and the outlier score (views / subscribers,
        so a small channel that broke out ranks above a big one that did its usual). The outliers' angles and hooks
        are what to study. --shorts keeps videos of 3 minutes or less.
comments: a video's top comments by likes: the viewers' own questions and words, for hooks, titles and the pinned comment.

Uses yt-dlp, installed on first use into scratch/.pydeps (git-ignored). Prints "FAILED: <error>" for a query that fails.
"""
import argparse
import datetime
import os
import subprocess
import sys

DEPS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "scratch", ".pydeps")
os.makedirs(DEPS, exist_ok=True)  # must exist before it goes on the path, or Python caches it as empty
sys.path.insert(0, DEPS)
try:
    import yt_dlp
except ImportError:
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages", "--target", DEPS, "yt-dlp"], check=True)
    import importlib
    importlib.invalidate_caches()
    import yt_dlp


# node is in the image; without a JS runtime yt-dlp warns and YouTube extraction is deprecated
BASE = {"quiet": True, "no_warnings": True, "skip_download": True, "js_runtimes": {"node": {}}}


def outlier(views, subs):
    """Views per subscriber; a channel hiding its count gets None."""
    return round(views / subs, 2) if views is not None and subs else None


def age_days(upload_date, today):
    return (today - datetime.date(int(upload_date[:4]), int(upload_date[4:6]), int(upload_date[6:]))).days if upload_date else None


def search(queries, n, shorts, min_views):
    today = datetime.date.today()
    opts = {**BASE, "ignoreerrors": True}
    seen = {}
    with yt_dlp.YoutubeDL(opts) as ydl:
        for q in queries:
            try:
                info = ydl.extract_info(f"ytsearch{n}:{q}", download=False) or {}
            except Exception as e:  # noqa: BLE001  one bad query must not end the run
                print(f"[{q}] FAILED: {e}")
                continue
            for v in info.get("entries") or []:
                if not v or (shorts and (v.get("duration") or 999) > 180):
                    continue
                seen.setdefault(v["id"], {**v, "query": q})
    # a tiny video on a tiny channel is noise, not an outlier: under min_views it sorts last
    rows = sorted(seen.values(), key=lambda v: ((v.get("view_count") or 0) < min_views, -(outlier(v.get("view_count"), v.get("channel_follower_count")) or 0)))
    print(f"score | views | days | subs | channel | title | url  (score = views per subscriber; under {min_views} views listed last)")
    for v in rows:
        print(f"{outlier(v.get('view_count'), v.get('channel_follower_count'))} | {v.get('view_count')} | "
              f"{age_days(v.get('upload_date'), today)} | {v.get('channel_follower_count')} | {v.get('channel')} | "
              f"{v.get('title')} | https://youtu.be/{v['id']}")
    if not rows:
        print("no results" + (" of 3 minutes or less: add \"shorts\" to the queries" if shorts else ""))


def comments(video, n):
    opts = {**BASE, "getcomments": True,
            "extractor_args": {"youtube": {"comment_sort": ["top"], "max_comments": [str(n * 3), str(n * 3), "0", "0"]}}}
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(video if "/" in video else f"https://youtu.be/{video}", download=False)
    top = sorted((c for c in info.get("comments") or [] if c.get("parent") == "root"), key=lambda c: -(c.get("like_count") or 0))[:n]
    print(f"{info.get('title')} | {info.get('view_count')} views | {info.get('comment_count')} comments")
    for c in top:
        print(f"{c.get('like_count')} likes | {' '.join((c.get('text') or '').split())[:300]}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("search")
    s.add_argument("queries", nargs="+")
    s.add_argument("--n", type=int, default=20)
    s.add_argument("--shorts", action="store_true")
    s.add_argument("--min-views", type=int, default=1000)
    c = sub.add_parser("comments")
    c.add_argument("video")
    c.add_argument("--n", type=int, default=30)
    a = ap.parse_args()
    search(a.queries, a.n, a.shorts, a.min_views) if a.cmd == "search" else comments(a.video, a.n)


if __name__ == "__main__":
    assert outlier(5000, 100) == 50 and outlier(5000, None) is None and outlier(None, 10) is None
    assert age_days("20261210", datetime.date(2026, 12, 17)) == 7 and age_days(None, datetime.date.today()) is None
    main()
