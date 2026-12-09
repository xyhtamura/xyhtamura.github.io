"""Build the study's wall and stone textures from Xyh's local texture packs.

Writes, into skybox-city/textures/:
  plaster.png  512 x 512, three tileable detail maps, one per channel, each
               normalised to mean 0.5 and a fixed spread so the shader can
               use them as multiplicative grain:
                 R  STUCCO8  (rough lime plaster, about 2 m per tile in the shader)
                 G  DRYMUD3  (cracked dry mud, for the darker mud towers)
                 B  STUCCO10 (broad blotches, used at a larger scale)
  rubble.jpg   512 x 192, the rubble-stone band of BUILD264, tileable left to right
               only (the shader clamps it vertically to the base course).

Sources, inside the folder given by --packs:
  Autodesk - Texture Universe/ARCHITEC/STUCCO8.png, STUCCO10.png
  Autodesk - Texture Universe/GROUDCR/DRYMUD3.png
  520 Photoreal Seamless Textures/TEXTURES/BUILDING/BUILD264.TGA

Usage:
    python scripts/make_textures.py
    python scripts/make_textures.py --packs ../3d/textures --out textures
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HERE = Path(__file__).resolve().parent.parent


def detail(path, size=512, spread=0.16):
    """Greyscale, resized to a square tile, mean 0.5, standard deviation `spread`."""
    im = Image.open(path).convert("L").resize((size, size), Image.LANCZOS)
    a = np.asarray(im, dtype=np.float32) / 255.0
    a = (a - a.mean()) / max(a.std(), 1e-6) * spread + 0.5
    return np.clip(a, 0.0, 1.0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--packs", default=str(HERE.parent / "3d" / "textures"), help="folder holding the texture packs")
    ap.add_argument("--out", default=str(HERE / "textures"))
    a = ap.parse_args()
    packs, out = Path(a.packs), Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    au = packs / "Autodesk - Texture Universe"
    chans = [detail(au / "ARCHITEC/STUCCO8.png"), detail(au / "GROUDCR/DRYMUD3.png", spread=0.2),
             detail(au / "ARCHITEC/STUCCO10.png", spread=0.18)]
    rgb = (np.stack(chans, axis=-1) * 255 + 0.5).astype(np.uint8)
    Image.fromarray(rgb, "RGB").save(out / "plaster.png", optimize=True)

    # BUILD264: plaster above, rubble stone below. Keep the stone band.
    stone = Image.open(packs / "520 Photoreal Seamless Textures/TEXTURES/BUILDING/BUILD264.TGA").convert("RGB")
    w, h = stone.size
    band = stone.crop((0, int(h * 0.47), w, h)).resize((512, 192), Image.LANCZOS)
    band.save(out / "rubble.jpg", quality=90)
    for name in ("plaster.png", "rubble.jpg"):
        p = out / name
        print(f"wrote {p} ({p.stat().st_size // 1024} KB, {Image.open(p).size})")


if __name__ == "__main__":
    main()
