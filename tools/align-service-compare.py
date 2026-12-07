#!/usr/bin/env python3
"""Crop service compare pairs to a shared canvas (shared focal box)."""
from __future__ import annotations

from pathlib import Path
from typing import NamedTuple

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]

# Output canvas for services preview (3:4, fills sticky frame with object-fit: cover).
OUT_W, OUT_H = 1086, 1448


class Crop(NamedTuple):
    fx: float
    fy: float
    zoom: float


class PairJob(NamedTuple):
    name: str
    sources: tuple[Path, Path]
    outputs: tuple[Path, Path]
    crop: Crop
    crop_after: Crop | None = None


def focal_crop(im: Image.Image, tw: int, th: int, crop: Crop) -> Image.Image:
    sw, sh = im.size
    vw = sw / crop.zoom
    vh = vw * th / tw
    if vh > sh:
        vh = sh
        vw = vh * tw / th
    if vw > sw:
        vw = sw
        vh = vw * th / tw
    cx, cy = crop.fx * sw, crop.fy * sh
    left = int(round(cx - vw / 2))
    top = int(round(cy - vh / 2))
    left = max(0, min(sw - int(vw), left))
    top = max(0, min(sh - int(vh), top))
    return im.crop((left, top, left + int(vw), top + int(vh))).resize((tw, th), Image.Resampling.LANCZOS)


def process(job: PairJob) -> None:
    crops = (job.crop, job.crop_after or job.crop)
    for src, out, crop in zip(job.sources, job.outputs, crops, strict=True):
        im = Image.open(src).convert("RGB")
        cropped = focal_crop(im, OUT_W, OUT_H, crop)
        out.parent.mkdir(parents=True, exist_ok=True)
        cropped.save(out, "WEBP", quality=88, method=6)
        print(f"{job.name}: {src.name} {im.size} -> {out.name} {cropped.size} ({crop})")


def main() -> None:
    svc = ROOT / "images/services"
    src = svc / "source"
    works = ROOT / "images/works"

    jobs = [
        PairJob(
            "antichrome",
            (src / "antichrome-before.webp", src / "antichrome-after.webp"),
            (svc / "antichrome-before.webp", svc / "antichrome-after.webp"),
            Crop(fx=0.5, fy=0.80, zoom=2.8),
        ),
        PairJob(
            "tint",
            (src / "tint-before.webp", src / "tint-after.webp"),
            (svc / "tint-before.webp", svc / "tint-after.webp"),
            Crop(fx=0.5, fy=0.56, zoom=2.35),
        ),
        PairJob(
            "polish",
            (works / "work-19.webp", works / "work-02.webp"),
            (svc / "polish-before.webp", svc / "polish-after.webp"),
            Crop(fx=0.55, fy=0.54, zoom=2.05),
        ),
    ]
    for job in jobs:
        process(job)


if __name__ == "__main__":
    main()