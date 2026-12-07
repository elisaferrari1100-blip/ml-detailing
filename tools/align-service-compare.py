#!/usr/bin/env python3
"""Center-crop service compare pairs to a shared canvas (cover). Overwrites .webp in place."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]

PAIRS = [
    (
        "antichrome",
        1086,
        1448,
        (
            ROOT / "images/services/antichrome-before.webp",
            ROOT / "images/services/antichrome-after.webp",
        ),
    ),
    (
        "tint",
        1086,
        1086,
        (
            ROOT / "images/services/tint-before.webp",
            ROOT / "images/services/tint-after.webp",
        ),
    ),
]


def cover_crop(im: Image.Image, tw: int, th: int) -> Image.Image:
    sw, sh = im.size
    scale = max(tw / sw, th / sh)
    nw, nh = round(sw * scale), round(sh * scale)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    top = (nh - th) // 2
    return im.crop((left, top, left + tw, top + th))


def main() -> None:
    for name, tw, th, paths in PAIRS:
        for path in paths:
            im = Image.open(path).convert("RGB")
            out = cover_crop(im, tw, th)
            out.save(path, "WEBP", quality=88, method=6)
            print(f"{name}: {path.name} {im.size} -> {out.size}")


if __name__ == "__main__":
    main()