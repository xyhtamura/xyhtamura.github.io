"""Make the wall card's small pictures and loops from card-wall.json.

Writes card/wall/<title>.jpg (960 px) or .mp4 (silent loop, 640 px) for every
work, plus card-wall.data.js. Existing files are kept unless the source is
newer; --force remakes them all. --check-links requests every work's link.

    python scripts/make-wall.py [--force] [--check-links]
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

SITE = Path(__file__).resolve().parent.parent
ROOT = SITE.parent
OUT = SITE / "card" / "wall"
PUBLIC = "https://xyhtamura.github.io/"
VIDEO = {".mp4", ".webm", ".mov"}


def slug(title: str) -> str:
    plain = unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", plain.lower()).strip("-")


def probe(path: Path, entries: str) -> list[str]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", entries,
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True).stdout
    return out.strip().split(",")


def make(work: dict, force: bool) -> dict:
    src = ROOT / work["src"]
    video = src.suffix.lower() in VIDEO
    dest = OUT / (slug(work["t"]) + (".mp4" if video else ".jpg"))
    if force or not dest.is_file() or dest.stat().st_mtime < src.stat().st_mtime:
        if video:
            length = float(probe(src, "format=duration")[0])
            take = work.get("len", 4)
            start = min(length * work.get("at", 0.3), max(0.0, length - take))
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.2f}", "-t", str(take), "-i", str(src),
                            "-vf", "scale='if(gt(iw,ih),640,-2)':'if(gt(iw,ih),-2,640)',fps=20",
                            "-an", "-c:v", "libx264", "-crf", "30", "-pix_fmt", "yuv420p",
                            "-movflags", "+faststart", str(dest)], check=True)
        else:
            with Image.open(src) as image:
                image = ImageOps.exif_transpose(image).convert("RGB")
                image.thumbnail((960, 960), Image.LANCZOS)
                image.save(dest, quality=80, optimize=True)
    poster = None
    if video:
        # A still shows while the loop loads, so no tile is ever blank.
        still = dest.with_suffix(".jpg").with_stem(dest.stem + "-still")
        if force or not still.is_file() or still.stat().st_mtime < dest.stat().st_mtime:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", str(dest),
                            "-frames:v", "1", "-q:v", "4", str(still)], check=True)
        poster = "wall/" + still.name
        width, height = (int(v) for v in probe(dest, "stream=width,height")[:2])
    else:
        with Image.open(dest) as image:
            width, height = image.size
    href = work.get("href")
    if href and not href.startswith("http"):
        href = PUBLIC + href
    return {"id": slug(work["t"]), "off": work.get("off", False), "t": work["t"], "k": work["k"], "href": href, "file": "wall/" + dest.name,
            "w": width, "h": height, "video": video, "poster": poster}


def check(url: str) -> str:
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (link check)"})
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return str(response.status)
    except urllib.error.HTTPError as error:
        return str(error.code)
    except Exception as error:  # report any network failure per link
        return type(error).__name__


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--check-links", action="store_true")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((SITE / "card" / "card-wall.json").read_text(encoding="utf-8"))

    missing = [w["src"] for g in manifest["groups"] for w in g["works"] if not (ROOT / w["src"]).is_file()]
    if missing:
        raise SystemExit("Missing sources:\n  " + "\n  ".join(missing))
    groups = [{"name": g["name"], "heading": g.get("heading", g["name"]), "id": slug(g["name"]), "works": [make(w, args.force) for w in g["works"]]}
              for g in manifest["groups"]]
    works = [w for g in groups for w in g["works"]]
    names = [f for w in works for f in (w["file"], w["poster"]) if f]
    # A changed file gets a new address, so a saved offline copy does not keep the old one.
    for work in works:
        for key in ("file", "poster"):
            if work[key]:
                work[key] += f"?v={(SITE / 'card' / work[key]).stat().st_size}"
    (SITE / "card" / "card-wall.data.js").write_text(
        "// Written by scripts/make-wall.py from card-wall.json. Edit that file.\n"
        "export const GROUPS = " + json.dumps(groups, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8", newline="\n")

    kept = {Path(f).name for f in names}
    # Retain media linked by the archive or manually added in the editor.
    protected = "".join((SITE / "card" / f).read_text(encoding="utf-8")
                        for f in ("archive/previous.data.js", "card-wall.picks.json"))
    for stale in OUT.iterdir():
        if stale.name not in kept and stale.name not in protected:
            stale.unlink()
    size = sum((SITE / "card" / f).stat().st_size for f in names)
    print(f"{len(works)} works, {size / 1e6:.1f} MB")
    if args.check_links:
        for work in works:
            if work["href"]:
                status = check(work["href"])
                if status != "200":
                    print("link", status, work["t"], work["href"])
        print("links checked")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
