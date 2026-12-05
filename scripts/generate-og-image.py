"""Generate the 1200x630 WhatsApp/Open Graph artwork.

Composition is built from the real reception frame assets (the same vintage
automobile seen in the scroll experience) and the same font families used on
the website, so the shared preview matches the invitation.
"""

from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / "scripts" / "og-fonts"
FRAMES = ROOT / "public" / "reception-frames"
OUT = ROOT / "public" / "og" / "reception-whatsapp.jpg"

W, H = 1200, 630

IVORY = (243, 232, 213)
INK = (42, 28, 20)
GOLD = (150, 118, 62)
GOLD_LIGHT = (183, 148, 86)


def font(name: str, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(FONT_DIR / name), size)
    if weight is not None:
        try:
            f.set_variation_by_axes([weight])
        except Exception:
            pass
    return f


def tracked_width(draw: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont, tracking: float) -> float:
    return sum(draw.textlength(ch, font=f) for ch in text) + tracking * max(0, len(text) - 1)


def draw_tracked(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    f: ImageFont.FreeTypeFont,
    fill,
    tracking: float,
    anchor_center: bool = True,
):
    width = tracked_width(draw, text, f, tracking)
    x = xy[0] - width / 2 if anchor_center else xy[0]
    y = xy[1]
    for ch in text:
        draw.text((x, y), ch, font=f, fill=fill, anchor="lm")
        x += draw.textlength(ch, font=f) + tracking
    return width


def parchment() -> Image.Image:
    base = Image.new("RGB", (W, H), IVORY)
    px = base.load()

    # Soft warm gradient + gentle vignette.
    for y in range(H):
        for x in range(W):
            nx, ny = x / W, y / H
            glow = max(0.0, 1.0 - math.hypot(nx - 0.34, ny - 0.32) / 0.95)
            shade = 1.0 - 0.05 * ny
            r, g, b = IVORY
            r = int(r * shade + 10 * glow)
            g = int(g * shade + 7 * glow)
            b = int(b * shade + 2 * glow)
            px[x, y] = (r, g, b)

    # Real parchment fibre lifted from the invitation card area of the frames.
    texture_src = Image.open(FRAMES / "0651.webp").convert("RGB")
    fibre = texture_src.crop((205, 500, 335, 720)).resize((W, H), Image.LANCZOS)
    fibre = fibre.filter(ImageFilter.GaussianBlur(0.6))
    base = Image.blend(base, fibre, 0.09)

    # Film grain keeps the JPEG organic instead of flat.
    rnd = random.Random(2816)
    grain = Image.new("L", (W, H))
    gp = grain.load()
    for y in range(H):
        for x in range(W):
            gp[x, y] = 128 + rnd.randint(-11, 11)
    grain = grain.filter(ImageFilter.GaussianBlur(0.35))
    base = Image.composite(
        Image.new("RGB", (W, H), (252, 245, 233)),
        base,
        grain.point(lambda v: max(0, min(255, int((v - 128) * 1.4 + 128)))),
    )
    return base


def arch_mask(x0: int, y0: int, x1: int, y1: int) -> Image.Image:
    w = x1 - x0
    radius = w // 2
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    d.pieslice((x0, y0, x1, y0 + radius * 2), 180, 360, fill=255)
    d.rectangle((x0, y0 + radius, x1, y1 - 24), fill=255)
    d.rounded_rectangle((x0, y1 - 48, x1, y1), radius=24, fill=255)
    return mask


def arch_outline(draw: ImageDraw.ImageDraw, box, inset: int, color, width: int):
    x0, y0, x1, y1 = box
    x0 += inset
    y0 += inset
    x1 -= inset
    y1 -= inset
    r = (x1 - x0) // 2
    draw.arc((x0, y0, x1, y0 + r * 2), 180, 360, fill=color, width=width)
    draw.line((x0, y0 + r, x0, y1 - 22), fill=color, width=width)
    draw.line((x1, y0 + r, x1, y1 - 22), fill=color, width=width)
    draw.line((x0, y1 - 22, x1, y1 - 22), fill=color, width=width)
    draw.arc((x0, y1 - 44, x0 + 44, y1), 90, 180, fill=color, width=width)
    draw.arc((x1 - 44, y1 - 44, x1, y1), 0, 90, fill=color, width=width)


def box(a: float, b: float, c: float, d: float) -> tuple[float, float, float, float]:
    return (min(a, c), min(b, d), max(a, c), max(b, d))


def corner_flourish(draw: ImageDraw.ImageDraw, cx: int, cy: int, sx: int, sy: int, color):
    """Restrained gold corner motif: a small diamond inside a fine L rule."""
    draw.line((cx + sx * 26, cy + sy * 13, cx + sx * 13, cy + sy * 13, cx + sx * 13, cy + sy * 26), fill=color, width=1)
    draw.line((cx + sx * 40, cy + sy * 20, cx + sx * 20, cy + sy * 20, cx + sx * 20, cy + sy * 40), fill=color, width=1)
    dx, dy = sx * 40, sy * 40
    draw.polygon([(dx, dy - 6), (dx + 6, dy), (dx, dy + 6), (dx - 6, dy)], outline=color)
    draw.line((cx + sx * 52, cy + sy * 40, cx + sx * 70, cy + sy * 40), fill=color, width=1)
    draw.line((cx + sx * 40, cy + sy * 52, cx + sx * 40, cy + sy * 70), fill=color, width=1)


def botanical_divider(draw: ImageDraw.ImageDraw, cx: int, cy: int, half: int, color):
    draw.line((cx - half, cy, cx + half, cy), fill=color, width=1)
    for direction in (-1, 1):
        for i in range(3):
            bx = cx + direction * (14 + i * 17)
            draw.arc((bx - 9, cy - 9, bx + 9, cy + 9), 300 if direction > 0 else 120, 60 if direction > 0 else 240, fill=color, width=1)
    draw.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=color)
    draw.polygon([(cx, cy - 7), (cx + 5, cy), (cx, cy + 7), (cx - 5, cy)], outline=color)


def main():
    img = parchment()
    draw = ImageDraw.Draw(img)

    # --- Outer antique-gold double frame -------------------------------------
    draw.rectangle((22, 22, W - 22, H - 22), outline=(166, 132, 74), width=2)
    draw.rectangle((34, 34, W - 34, H - 34), outline=(196, 168, 118), width=1)
    for cx, cy in ((54, 54), (W - 54, 54), (54, H - 54), (W - 54, H - 54)):
        draw.polygon([(cx, cy - 5), (cx + 5, cy), (cx, cy + 5), (cx - 5, cy)], outline=(166, 132, 74))

    # --- Right: arched window with the signature vintage automobile ----------
    ax0, ay0, ax1, ay1 = 790, 58, 1162, 592
    shadow = arch_mask(ax0, ay0 + 16, ax1, ay1 + 16).filter(ImageFilter.GaussianBlur(18))
    img.paste(Image.new("RGB", (W, H), (120, 96, 62)), (0, 0), shadow.point(lambda v: int(v * 0.35)))

    car_frame = Image.open(FRAMES / "0326.webp").convert("RGB")
    car = car_frame.crop((55, 100, 485, 745))
    pw, ph = ax1 - ax0, ay1 - ay0
    car = car.resize((pw, ph), Image.LANCZOS)
    # Warm the window slightly so it sits in the parchment light.
    warm = Image.new("RGB", car.size, (255, 236, 208))
    car = Image.blend(car, warm, 0.05)
    mask = arch_mask(ax0, ay0, ax1, ay1)
    img.paste(car, (ax0, ay0), mask.crop((ax0, ay0, ax1, ay1)).resize(car.size))

    arch_outline(draw, (ax0, ay0, ax1, ay1), -7, (166, 132, 74), 3)
    arch_outline(draw, (ax0, ay0, ax1, ay1), 1, GOLD_LIGHT, 1)

    # --- Left: invitation typography -----------------------------------------
    cx = 400
    f_title = font("Cinzel-SemiBold.ttf", 21, 600)
    f_names = font("BerkshireSwash-Regular.ttf", 92)
    f_tagline = font("CinzelDecorative-Regular.ttf", 22)
    f_date = font("Cinzel-SemiBold.ttf", 42, 700)
    f_time = font("CinzelDecorative-Regular.ttf", 24)
    f_venue = font("Cinzel-SemiBold.ttf", 22, 700)
    f_addr = font("Cinzel-SemiBold.ttf", 14, 600)

    # Crest above the title
    crest_y = 84
    draw_tracked(draw, (cx, crest_y), "✦", font("CinzelDecorative-Regular.ttf", 18), GOLD, 0)
    draw.line((cx - 96, crest_y, cx - 34, crest_y), fill=(180, 148, 92), width=1)
    draw.line((cx + 34, crest_y, cx + 96, crest_y), fill=(180, 148, 92), width=1)

    draw_tracked(draw, (cx, 122), "RECEPTION INVITATION", f_title, (110, 82, 44), 8.5)
    draw_tracked(draw, (cx, 211), "Akshay & Payal", f_names, INK, 0)

    botanical_divider(draw, cx, 285, 176, (150, 118, 62))
    draw_tracked(draw, (cx, 320), "Where forever begins", f_tagline, (94, 68, 46), 0.4)

    draw_tracked(draw, (cx, 388), "28TH FEBRUARY", f_date, (52, 32, 20), 1.2)
    draw_tracked(draw, (cx, 434), "7:30 PM onwards", f_time, (86, 60, 38), 2.2)

    draw.line((cx - 210, 474, cx + 210, 474), fill=(198, 170, 122), width=1)
    draw_tracked(draw, (cx, 499), "RAMA CELEBRATIONS", f_venue, (62, 42, 26), 3.4)
    draw_tracked(draw, (cx, 532), "Hudkeshwar Road, near New Outer Ring Road", f_addr, (98, 74, 50), 1.1)
    draw_tracked(draw, (cx, 556), "Nagpur, Maharashtra 441204", f_addr, (98, 74, 50), 1.1)

    # Fine gold sparkle near the crest for a hand-finished feel.
    for sx, sy, r in ((300, 96, 2), (512, 88, 1), (478, 300, 1), (286, 300, 1)):
        draw.ellipse((sx - r, sy - r, sx + r, sy + r), fill=(176, 140, 78))

    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, "JPEG", quality=99, subsampling=0, optimize=True, progressive=True)
    print(OUT, img.size, f"{OUT.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
