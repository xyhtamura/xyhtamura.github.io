"""Make web-sized stills of newer work for card-next.html.

Each source is a picture, or a video from which frames are taken at the given
fractions of its length. Output goes to card/new/<name>.jpg, longest side
1100 px. Missing sources are reported and skipped.

Usage, from anywhere:  python scripts/make-card-stills.py [--sheet out.jpg]
"""
from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

SITE = Path(__file__).resolve().parent.parent
ROOT = SITE.parent
OUT = SITE / "card" / "new"

PICTURES = {
    "confluence-1": "confluence/stills/desktop-idle.png",
    "confluence-2": "confluence/stills/drawn.png",
    "confluence-3": "confluence/stills/reaper-7.png",
    "orchard-1": "orchard-estate/stills/default.png",
    "orchard-2": "orchard-estate/stills/grounds/head.png",
    "orchard-3": "orchard-estate/stills/grounds/pond.png",
    "orchard-4": "orchard-estate/stills/grounds/drapery.png",
    "orchard-5": "orchard-estate/stills/grounds/gate.png",
}

VIDEOS = {
    "hallway": ("renderedwork/in-the-outer-hallway/renders/export/"
                "in-the-outer-hallway-vertical-subtitled-1080x1920-30fps-social.mp4", (0.15, 0.55)),
    "xpfountain": ("renderedwork/xp-fountain/xp-fountain-square.mp4", (0.2, 0.7)),
    "goblincore": ("renderedwork/goblincore/renders/goblincore-reel-1920x1270-30fps.mp4", (0.2, 0.65)),
    "knowmedo": ("renderedwork/know-me-do/assembly/know-me-do_v5_social.mp4", (0.25, 0.6)),
    "skybox": ("social-video/skybox-city-reel/skybox-city-reel-v5.mp4", (0.2, 0.6)),
}


def duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def save(image: Image.Image, name: str) -> None:
    image = image.convert("RGB")
    image.thumbnail((1100, 1100), Image.LANCZOS)
    image.save(OUT / f"{name}.jpg", quality=84, optimize=True)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--sheet", type=Path, help="also write a contact sheet here")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)

    for name, rel in PICTURES.items():
        src = ROOT / rel
        if not src.is_file():
            print("missing", rel, file=sys.stderr)
            continue
        save(Image.open(src), name)

    for name, (rel, fractions) in VIDEOS.items():
        src = ROOT / rel
        if not src.is_file():
            print("missing", rel, file=sys.stderr)
            continue
        length = duration(src)
        for index, fraction in enumerate(fractions, 1):
            tmp = OUT / "_frame.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{length * fraction:.2f}",
                            "-i", str(src), "-frames:v", "1", str(tmp)], check=True)
            save(Image.open(tmp), f"{name}-{index}")
            tmp.unlink()

    files = sorted(OUT.glob("*.jpg"))
    for f in files:
        with Image.open(f) as image:
            print(f.stem, image.width, image.height, f.stat().st_size // 1024, "KB")
    if args.sheet:
        cols, cell = 6, 260
        sheet = Image.new("RGB", (cols * cell, ((len(files) + cols - 1) // cols) * (cell + 18)), (30, 26, 48))
        draw = ImageDraw.Draw(sheet)
        for i, f in enumerate(files):
            image = Image.open(f)
            image.thumbnail((cell - 6, cell - 6))
            x, y = (i % cols) * cell, (i // cols) * (cell + 18)
            sheet.paste(image, (x + 3, y + 3))
            draw.text((x + 4, y + cell), f.stem, fill=(235, 225, 200))
        sheet.save(args.sheet, quality=85)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
