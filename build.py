# -*- coding: utf-8 -*-
"""
Build index.html (single self-contained file) from the sources:

    src/head.html      page shell + CSS
    src/engine.js      animation engine (timeline player, intro, equalizer, controls)
    data/events.json   the texts + timing  {"total": seconds, "events": [[start, dur, kind, text, chapter, variant], ...]}
    assets/music.*     the soundtrack (mp3 / m4a / ogg / wav)

Usage:  python build.py
"""
import base64, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def main():
    data = json.loads((ROOT / "data" / "events.json").read_text(encoding="utf8"))
    music = next(iter(sorted((ROOT / "assets").glob("music.*"))), None)
    if music is None:
        sys.exit("No assets/music.* file found.")
    head = (ROOT / "src" / "head.html").read_text(encoding="utf8")
    engine = (ROOT / "src" / "engine.js").read_text(encoding="utf8")
    ev = json.dumps(data["events"], ensure_ascii=False, separators=(",", ":"))
    b64 = base64.b64encode(music.read_bytes()).decode("ascii")
    out = f'{head}const EV={ev},TOT={data["total"]},MUSIC="{b64}";\n{engine}'
    (ROOT / "index.html").write_text(out, encoding="utf8")
    print(f"index.html  {len(out) / 1048576:.1f} MB   ({len(data['events'])} events, {data['total']} s, music: {music.name})")

if __name__ == "__main__":
    main()
