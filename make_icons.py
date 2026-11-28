#!/usr/bin/env python3
"""내 웹앱 아이콘 생성기 (PIL 전용).

파란 그라데이션 사각형 위에 흰 둥근 사각형 4개(앱 서랍)를 그린 뒤
아이폰 홈 화면(180px)과 PWA(192·512px·maskable) 크기로 줄여 저장한다.

    python3 make_icons.py
"""
import os

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SIZE = 1024
TARGETS = [
    (512, "icon-512.png"),
    (192, "icon-192.png"),
    (180, "icon-180.png"),
    (512, "icon-maskable-512.png"),
]


def gradient(size):
    top = (78, 149, 248)      # #4E95F8
    bottom = (27, 100, 218)   # #1B64DA
    img = Image.new("RGB", (size, size))
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        d.line(
            [(0, y), (size, y)],
            fill=(
                int(top[0] + (bottom[0] - top[0]) * t),
                int(top[1] + (bottom[1] - top[1]) * t),
                int(top[2] + (bottom[2] - top[2]) * t),
            ),
        )
    return img


def draw_tiles(d, size, inset, radius_ratio=0.27):
    s = size * inset
    gap = size * 0.052
    tile = (size - 2 * s - gap) / 2
    r = int(tile * radius_ratio)
    spots = [(s, s, 1.0), (s + tile + gap, s, 0.92), (s, s + tile + gap, 0.92),
             (s + tile + gap, s + tile + gap, 0.62)]
    for x, y, alpha in spots:
        d.rounded_rectangle(
            [x, y, x + tile, y + tile],
            radius=r,
            fill=(255, 255, 255, int(255 * alpha)),
        )


def main():
    size = SIZE
    img = gradient(size).convert("RGBA")

    # 부드러운 원 장식
    deco = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    dd = ImageDraw.Draw(deco)
    dd.ellipse([size * .66, -size * .18, size * 1.2, size * .36], fill=(255, 255, 255, 26))
    dd.ellipse([-size * .28, size * .62, size * .3, size * 1.2], fill=(15, 79, 184, 70))
    img = Image.alpha_composite(img, deco)

    d = ImageDraw.Draw(img)
    draw_tiles(d, size, inset=0.226)

    for px, name in TARGETS:
        out = img.convert("RGB")
        if name.startswith("icon-maskable"):
            # 마스커블: 안전 영역(가운데 80%) 안에 들어오도록 여백을 넓힌다
            canvas = Image.new("RGB", (size, size), (78, 149, 248))
            tile_layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            td = ImageDraw.Draw(tile_layer)
            draw_tiles(td, size, inset=0.30)
            canvas = Image.alpha_composite(canvas.convert("RGBA"), tile_layer)
            out = canvas.convert("RGB")
        out.resize((px, px), Image.LANCZOS).save(os.path.join(HERE, name), "PNG", optimize=True)
        print("saved", name, px)


if __name__ == "__main__":
    main()
