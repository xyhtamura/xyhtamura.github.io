"""Generate the study's window and crack texture libraries.

Writes, into skybox-city/textures/:
  windows.png          atlas of 32 window tiles (8 x 4), each 32 x 40 px inside a
                       4 px border copied from its edge pixels so mipmaps do not
                       bleed between tiles. Channels, all read by the tower shader:
                         R  tone (dithered to a few levels)
                         G  dye mask: takes the window's main colour
                         B  accent mask: takes a second, unrelated colour
                       Where G and B are both 0 the pixel is neutral: dark room,
                       bare wood, iron.
  windows.json         tile names in atlas order, and the atlas geometry.
  window-library.png   preview sheet: every tile recoloured with two sample
                       palettes, enlarged 4x, with its name. Not read by the study.
  cracks.png           atlas of 8 crack tiles (4 x 2), 64 x 64 px each. R is the
                       crack line, G a soft halo around it. Every crack starts at
                       the tile's top-left corner and runs down and right.

The tiles are lo-fi on purpose: few tone levels with ordered dither, rows
shifted sideways, smeared or missing bottom rows, colour masks out of register,
and corrupt blocks that show the accent colour. Each tile is built from its own
seed, so the library is the same on every run.

Usage:
    python scripts/make_glitch_textures.py
    python scripts/make_glitch_textures.py --seed 3 --out textures
"""
import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

HERE = Path(__file__).resolve().parent.parent
W, H, PAD = 32, 40, 4
COLS, ROWS = 8, 4
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def blank(r=0.07):
    return np.full((H, W), r, np.float32), np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)


def room(rng):
    """A dark interior with a little dithered depth."""
    R, G, B = blank()
    R += 0.05 * (YY / H) + 0.04 * rng.random((H, W))
    return R, G, B


def curtain(rng, mode):
    R, G, B = room(rng)
    period = rng.uniform(3.5, 6.5)
    phase = rng.uniform(0, 6.3)
    fold = 0.62 + 0.3 * np.sin(XX * 2 * math.pi / period + phase + 0.5 * np.sin(YY * 0.15 + phase))
    pattern = rng.integers(0, 3)
    if pattern == 1:   # stripes
        fold *= np.where(((YY + rng.integers(0, 6)) // rng.integers(4, 8)) % 2 == 0, 1.0, 0.72)
    elif pattern == 2:  # small print
        fold *= np.where(((XX // 3 + YY // 3) % 3 == 0) & ((YY // 3) % 2 == 0), 0.6, 1.0)
    cloth = np.ones((H, W), bool)
    if mode == "parted":
        gap = 1.5 + 6.0 * (YY / H) ** 1.4
        cloth = np.abs(XX - W / 2 + rng.uniform(-3, 3)) > gap
    elif mode == "half":
        edge = W * rng.uniform(0.45, 0.7) - 4 * (YY / H) ** 2
        cloth = XX < edge if rng.random() < 0.5 else XX > W - edge
    elif mode == "tied":
        waist = H * rng.uniform(0.5, 0.7)
        width = 3 + 10 * np.clip(np.abs(YY - waist) / waist, 0, 1) ** 0.7
        cloth = (XX < width) | (XX > W - width)
    R = np.where(cloth, fold, R)
    G = np.where(cloth, 1.0, 0.0)
    # A valance across the top.
    if rng.random() < 0.6:
        v = rng.integers(3, 6)
        R[:v] = 0.85 - 0.25 * ((XX[:v] // 2) % 2)
        G[:v] = 0.0
        B[:v] = 1.0
    return R, G, B


def shutter(rng, mode):
    R, G, B = room(rng)
    slat = np.choose((YY.astype(int) % 3), [0.78, 0.55, 0.3]).astype(np.float32)
    leaf = np.ones((H, W), bool)
    stile = np.abs(XX - W / 2 + 0.5) < 1
    frame = (XX < 2) | (XX >= W - 2) | (YY < 2) | (YY >= H - 2) | stile
    if mode == "open":
        leaf = XX < W / 2
        frame &= leaf | (XX >= W - 3)
        leaf |= XX >= W - 3
    R = np.where(leaf, slat, R)
    G = np.where(leaf, 1.0, 0.0)
    if mode == "broken":
        for _ in range(rng.integers(3, 7)):
            y0 = rng.integers(3, H - 4) // 3 * 3
            x0 = rng.integers(2, W - 8)
            w = rng.integers(4, 14)
            R[y0:y0 + 3, x0:x0 + w] = 0.06
            G[y0:y0 + 3, x0:x0 + w] = 0.0
    R = np.where(frame, 0.48, R)
    G = np.where(frame, 0.0, G)
    B = np.where(frame & (rng.random() < 0.5), 1.0, B)
    return R, G, B


def clothes(rng):
    R, G, B = room(rng)
    line = rng.integers(4, 8)
    R[line] = 0.5
    x = rng.integers(0, 4)
    while x < W - 4:
        w = int(rng.integers(6, 13))
        h = int(rng.integers(10, H - line - 2))
        tone = rng.uniform(0.45, 0.95)
        kind = rng.integers(0, 3)
        m = np.zeros((H, W), bool)
        m[line + 1:line + 1 + h, x:x + w] = True
        if kind == 1:   # a shirt: sleeves, narrower body
            m[line + 1:line + 1 + h, x:x + w] = False
            m[line + 1:line + 4, x:x + w] = True
            m[line + 1:line + 1 + h, x + 2:x + w - 2] = True
        elif kind == 2:  # trousers: two legs
            m[line + 1 + h // 3:line + 1 + h, x + w // 2 - 1:x + w // 2 + 1] = False
        shade = tone * (0.85 + 0.15 * np.sin(XX * 1.3 + x))
        R = np.where(m, shade, R)
        accent = rng.random() < 0.4
        G = np.where(m, 0.0 if accent else 1.0, G)
        B = np.where(m, 1.0 if accent else 0.0, B)
        x += w + int(rng.integers(1, 4))
    return R, G, B


def lattice(rng):
    R, G, B = room(rng)
    p = rng.uniform(4.5, 7.0)
    a = np.abs(((XX + YY) / p) % 1 - 0.5)
    b = np.abs(((XX - YY) / p) % 1 - 0.5)
    bar = (a > 0.32) | (b > 0.32)
    painted = rng.random() < 0.4
    R = np.where(bar, 0.5 + 0.2 * (a > 0.4), R)
    G = np.where(bar & painted, 1.0, 0.0)
    return R, G, B


def blind(rng):
    R, G, B = room(rng)
    d = int(H * rng.uniform(0.35, 0.85))
    reed = 0.62 + 0.18 * ((YY.astype(int) % 2) == 0) + 0.05 * rng.random((H, W))
    ties = (np.abs(XX - W * 0.25) < 0.8) | (np.abs(XX - W * 0.75) < 0.8)
    m = YY < d
    R = np.where(m, np.where(ties, 0.3, reed), R)
    G = np.where(m & ~ties, 0.55, 0.0)
    R[max(0, d - 2):d + 1] = 0.9
    B[max(0, d - 2):d + 1] = 1.0
    return R, G, B


def bars(rng):
    R, G, B = room(rng)
    gap = rng.integers(4, 7)
    m = (XX.astype(int) % gap == gap // 2) | (np.abs(YY - H * 0.45) < 0.8)
    R = np.where(m, 0.36, R)
    if rng.random() < 0.6:  # a pot on the sill
        pot = (YY > H - 7) & (np.abs(XX - W * rng.uniform(0.3, 0.7)) < 3)
        leaves = (np.hypot(XX - W / 2, (YY - H + 12) * 1.4) < 7) & (rng.random((H, W)) < 0.7)
        R = np.where(leaves, 0.5, np.where(pot, 0.55, R))
        B = np.where(leaves, 1.0, 0.0)
        G = np.where(pot, 1.0, 0.0)
    return R, G, B


def boarded(rng):
    R, G, B = room(rng)
    t = YY + (XX * rng.uniform(-0.6, 0.6) if rng.random() < 0.6 else 0)
    plank = (t // 5) % 2
    tone = 0.45 + 0.15 * plank + 0.08 * np.sin(XX * 0.9 + t)
    gaps = (t % 5) < 0.8
    R = np.where(gaps, 0.06, tone)
    for _ in range(rng.integers(2, 5)):  # nails
        R[rng.integers(0, H), rng.integers(0, W)] = 0.95
    if rng.random() < 0.5:
        G = np.where(~gaps & (plank == 1), 1.0, 0.0)
    return R, G, B


def lamp(rng):
    R, G, B = room(rng)
    cx, cy = W * rng.uniform(0.25, 0.75), H * rng.uniform(0.3, 0.6)
    glow = np.exp(-np.hypot(XX - cx, YY - cy) / rng.uniform(4, 8))
    R += 0.8 * glow
    G = (glow > 0.25).astype(np.float32)
    B = (glow > 0.6).astype(np.float32)
    return R, G, B


def checker(rng):
    s = int(rng.integers(3, 6))
    c = ((XX // s + YY // s) % 2).astype(np.float32)
    return 0.8 + 0.0 * c, c, 1.0 - c


def noise(rng):
    R, G, B = blank()
    s = 4
    for y in range(0, H, s):
        for x in range(0, W, s):
            k = rng.random()
            R[y:y + s, x:x + s] = rng.random()
            G[y:y + s, x:x + s] = 1.0 if k < 0.4 else 0.0
            B[y:y + s, x:x + s] = 1.0 if 0.4 <= k < 0.6 else 0.0
    return R, G, B


TILES = (
    [("curtain closed", lambda r: curtain(r, "closed"))] * 2
    + [("curtain parted", lambda r: curtain(r, "parted"))] * 2
    + [("curtain half", lambda r: curtain(r, "half")), ("curtain tied", lambda r: curtain(r, "tied")),
       ("curtain tied", lambda r: curtain(r, "tied"))]
    + [("shutters", lambda r: shutter(r, "closed"))] * 2
    + [("shutter open", lambda r: shutter(r, "open"))] * 2
    + [("shutters broken", lambda r: shutter(r, "broken"))] * 2
    + [("clothes", clothes)] * 5
    + [("lattice", lattice)] * 3
    + [("reed blind", blind)] * 3
    + [("bars", bars)] * 2
    + [("boarded", boarded)] * 2
    + [("lamp", lamp)] * 2
    + [("missing texture", checker), ("noise", noise)]
)
assert len(TILES) == COLS * ROWS


def glitch(R, G, B, rng):
    """Few tones with ordered dither, then the faults of a damaged texture."""
    levels = int(rng.integers(4, 7))
    dither = BAYER[(YY.astype(int) % 4), (XX.astype(int) % 4)]
    R = np.floor(np.clip(R, 0, 1) * (levels - 1) + dither) / (levels - 1)
    ch = np.stack([R, G, B], -1)
    if rng.random() < 0.55:  # rows shifted sideways
        for _ in range(rng.integers(1, 4)):
            y = rng.integers(0, H - 1)
            h = rng.integers(1, 4)
            ch[y:y + h] = np.roll(ch[y:y + h], int(rng.integers(-5, 6)), axis=1)
    if rng.random() < 0.35:  # a corrupt block in the accent colour
        bw, bh = rng.integers(4, 11), rng.integers(2, 7)
        x, y = rng.integers(0, W - bw), rng.integers(0, H - bh)
        ch[y:y + bh, x:x + bw, 0] = rng.random((bh, bw)).round(1)
        ch[y:y + bh, x:x + bw, 1] = 0.0
        ch[y:y + bh, x:x + bw, 2] = 1.0
    if rng.random() < 0.25:  # data runs out: the last good row is repeated
        y = rng.integers(H * 2 // 3, H - 2)
        ch[y:] = ch[y]
    if rng.random() < 0.2:  # a column smeared across
        x = rng.integers(0, W)
        y, h = rng.integers(0, H - 6), rng.integers(3, 8)
        ch[y:y + h, x:] = ch[y:y + h, x:x + 1]
    if rng.random() < 0.3:  # colour masks out of register
        ch[..., 1:] = np.roll(ch[..., 1:], 1, axis=1)
    return ch


def tile_image(ch):
    return (np.clip(ch, 0, 1) * 255 + 0.5).astype(np.uint8)


def recolour(ch, dye, accent):
    R, G, B = ch[..., 0:1], ch[..., 1:2], ch[..., 2:3]
    neutral = np.array([0.06, 0.05, 0.045]) + R * np.array([0.42, 0.36, 0.3])
    c = neutral * (1 - G) + np.array(dye) * (0.3 + 0.85 * R) * G
    c = c * (1 - B) + np.array(accent) * (0.35 + 0.8 * R) * B
    return (np.clip(c, 0, 1) * 255).astype(np.uint8)


def crack_tile(rng, size=64):
    s = 4
    img = Image.new("L", (size * s, size * s), 0)
    d = ImageDraw.Draw(img)

    def walk(x, y, ang, length, width):
        for i in range(int(length)):
            ang += rng.normal(0, 0.35)
            ang = min(max(ang, 0.15), 1.42)  # keep heading down and right
            nx, ny = x + math.cos(ang) * 1.6 * s, y + math.sin(ang) * 1.6 * s
            w = max(1, int(width * s * (1 - i / length) + 0.5))
            d.line([(x, y), (nx, ny)], fill=255, width=w)
            if rng.random() < 0.05 and length > 12:
                walk(nx, ny, ang + rng.choice([-1, 1]) * rng.uniform(0.4, 0.9), length * rng.uniform(0.25, 0.5), width * 0.6)
            x, y = nx, ny

    walk(1.5 * s, 1.5 * s, rng.uniform(0.5, 1.1), rng.uniform(30, 48), rng.uniform(2.2, 3.4))
    core = np.asarray(img.resize((size, size), Image.LANCZOS), np.float32) / 255
    halo = np.asarray(img.resize((size, size), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 255
    return np.stack([core, np.clip(halo * 1.6, 0, 1), np.zeros_like(core)], -1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--out", default=str(HERE / "textures"))
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    cw, chh = W + 2 * PAD, H + 2 * PAD
    atlas = np.zeros((ROWS * chh, COLS * cw, 3), np.uint8)
    tiles, names = [], []
    for i, (name, make) in enumerate(TILES):
        rng = np.random.default_rng(a.seed * 1000 + i)
        ch = glitch(*make(rng), rng)
        img = tile_image(ch)
        padded = np.pad(img, ((PAD, PAD), (PAD, PAD), (0, 0)), mode="edge")
        r, c = divmod(i, COLS)
        atlas[r * chh:(r + 1) * chh, c * cw:(c + 1) * cw] = padded
        tiles.append(ch)
        names.append(name)
    Image.fromarray(atlas).save(out / "windows.png")
    (out / "windows.json").write_text(json.dumps({
        "tile": [W, H], "pad": PAD, "cols": COLS, "rows": ROWS, "names": names}, indent=1), encoding="utf-8")

    # Preview sheet: each tile in two palettes, 4x, labelled.
    palettes = [((0.30, 0.38, 0.62), (0.78, 0.36, 0.24)), ((0.74, 0.55, 0.22), (0.24, 0.55, 0.50))]
    z = 4
    cellw, cellh = (W * z * 2 + 18), (H * z + 26)
    sheet = Image.new("RGB", (COLS * cellw + 10, ROWS * cellh + 10), (38, 40, 70))
    dr = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("arial.ttf", 13)
    except OSError:
        font = ImageFont.load_default()
    for i, ch in enumerate(tiles):
        r, c = divmod(i, COLS)
        x0, y0 = 10 + c * cellw, 10 + r * cellh
        for k, (dye, acc) in enumerate(palettes):
            im = Image.fromarray(recolour(ch, dye, acc)).resize((W * z, H * z), Image.NEAREST)
            sheet.paste(im, (x0 + k * (W * z + 4), y0))
        dr.text((x0, y0 + H * z + 4), f"{i:02d} {names[i]}", fill=(255, 230, 179), font=font)
    sheet.save(out / "window-library.png")

    crack_atlas = np.zeros((128, 256, 3), np.uint8)
    for i in range(8):
        rng = np.random.default_rng(a.seed * 7919 + i)
        r, c = divmod(i, 4)
        crack_atlas[r * 64:(r + 1) * 64, c * 64:(c + 1) * 64] = tile_image(crack_tile(rng))
    Image.fromarray(crack_atlas).save(out / "cracks.png")
    print(f"wrote windows.png ({len(tiles)} tiles), windows.json, window-library.png, cracks.png to {out}")


if __name__ == "__main__":
    main()
