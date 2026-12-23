#!/usr/bin/env python3
"""Сжимает фото сайта ML Detailing в лёгкий WebP. Исходники не удаляет.
Запуск из корня репозитория: python3 tools/сжать-фото.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "images"
LIMITS = {
    "works": 1000,
    "services": 1200,
    "before-after": 1400,
    "hero": 1920,
    "backdrops": 1600,
}
QUALITY = 68

def limit_for(path: Path) -> int:
    name = path.name.lower()
    if "narrow-bg" in name:
        return 1200
    for folder, width in LIMITS.items():
        if folder in path.parts:
            if path.stem.endswith("-800"):
                return 800
            if path.name.endswith("4k.webp"):
                return 1600
            if folder == "services" and ("-before" in name or "-after" in name):
                return 1200
            return width
    return 1200

def compress(path: Path) -> None:
    before = path.stat().st_size
    with Image.open(path) as im:
        im.load()
        w = limit_for(path)
        if im.width > w:
            h = round(im.height * w / im.width)
            im = im.resize((w, h), Image.Resampling.LANCZOS)
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGB")
        target = path.with_suffix(".webp")
        tmp = target.with_name(target.name + ".tmp")
        im.save(tmp, "WEBP", quality=QUALITY, method=6)
    after = tmp.stat().st_size
    if path.suffix.lower() == ".webp" and after >= before:
        tmp.unlink()
        print(f"ok   {path.relative_to(ROOT)} уже лёгкое ({before // 1024} КБ)")
        return
    tmp.replace(target)
    print(f"done {path.relative_to(ROOT)} {before // 1024} КБ -> {target.relative_to(ROOT)} {after // 1024} КБ")

def main():
    for folder in LIMITS:
        d = IMG / folder
        if not d.is_dir():
            continue
        for path in sorted(d.rglob("*")):
            if path.suffix.lower() in {".webp", ".jpg", ".jpeg", ".png"}:
                compress(path)

if __name__ == "__main__":
    main()
