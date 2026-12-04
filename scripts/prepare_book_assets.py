#!/usr/bin/env python3
"""
prepare_book_assets.py — 绘本合集统一透明立绘自动裁边与 WebP 批量转码工具
用法：
  python3 scripts/prepare_book_assets.py <src_dir_or_file> <dst_art_dir> [--bg]
"""
import argparse
import os
from pathlib import Path
from PIL import Image


def trim_alpha(im: Image.Image, pad: int = 8) -> Image.Image:
    if im.mode != "RGBA":
        im = im.convert("RGBA")
    alpha = im.getchannel("A")
    bbox = alpha.point(lambda a: 255 if a > 8 else 0).getbbox()
    if not bbox:
        return im
    l = max(0, bbox[0] - pad)
    t = max(0, bbox[1] - pad)
    r = min(im.width, bbox[2] + pad)
    b = min(im.height, bbox[3] + pad)
    return im.crop((l, t, r, b))


def process_image(src: Path, dst_dir: Path, is_bg: bool = False):
    im = Image.open(src)
    dst_dir.mkdir(parents=True, exist_ok=True)
    out_path = dst_dir / f"{src.stem}.webp"

    if is_bg or im.mode == "RGB":
        im = im.convert("RGB")
        max_w = 1920
        if im.width > max_w:
            im = im.resize((max_w, round(im.height * max_w / im.width)), Image.Resampling.LANCZOS)
    else:
        im = trim_alpha(im, pad=8)
        max_h = 960
        if im.height > max_h:
            im = im.resize((round(im.width * max_h / im.height), max_h), Image.Resampling.LANCZOS)

    im.save(out_path, "WEBP", quality=86, method=6)
    kb = os.path.getsize(out_path) / 1024
    print(f"[OK] {src.name} -> {out_path.name} ({im.size[0]}x{im.size[1]}, {kb:.1f} KB)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("src", type=Path)
    parser.add_argument("dst", type=Path)
    parser.add_argument("--bg", action="store_true", help="按 16:9 场景底图最大宽度 1920px 处理")
    args = parser.parse_args()

    if args.src.is_file():
        process_image(args.src, args.dst, is_bg=args.bg or args.src.stem.startswith("bg_"))
    else:
        files = sorted(p for p in args.src.iterdir() if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"})
        for p in files:
            process_image(p, args.dst, is_bg=args.bg or p.stem.startswith("bg_"))


if __name__ == "__main__":
    main()
