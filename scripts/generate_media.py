import math
import os
import subprocess
import tempfile
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE_DIR = Path(__file__).resolve().parent.parent
IMG_DIR = BASE_DIR / "public" / "images" / "shiva"
GIF_DIR = BASE_DIR / "public" / "gifs"
VID_DIR = BASE_DIR / "public" / "videos"
AUD_DIR = BASE_DIR / "public" / "audio"

for d in (IMG_DIR, GIF_DIR, VID_DIR, AUD_DIR):
    d.mkdir(parents=True, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def _radial_glow(h: int, w: int, cx: float, cy: float, radius: float, color: tuple, intensity: float = 1.0) -> np.ndarray:
    y, x = np.ogrid[:h, :w]
    dist2 = ((x - cx) ** 2 + (y - cy) ** 2) / (radius ** 2)
    falloff = np.exp(-dist2 * 2.2) * intensity
    out = np.zeros((h, w, 3), dtype=np.float32)
    for c in range(3):
        out[:, :, c] = falloff * color[c]
    return out


def _mist_layer(h: int, w: int, seed: int = 1, scale: float = 0.01) -> np.ndarray:
    rng = np.random.default_rng(seed)
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(0, 1, w)[None, :]
    acc = np.zeros((h, w), dtype=np.float32)
    for k in range(1, 6):
        px = rng.uniform(0, 6.28)
        py = rng.uniform(0, 6.28)
        fx = k * 3.1
        fy = k * 2.4
        acc += (np.sin(x * fx + px) * np.cos(y * fy + py) + 1.0) * (0.5 / k)
    return acc / acc.max()


def _add_stars(canvas: np.ndarray, count: int = 180, seed: int = 42, max_y_frac: float = 0.72) -> None:
    h, w, _ = canvas.shape
    rng = np.random.default_rng(seed)
    for _ in range(count):
        sx = int(rng.integers(20, w - 20))
        sy = int(rng.integers(20, int(h * max_y_frac)))
        bright = float(rng.uniform(0.45, 1.0))
        r = int(rng.choice([1, 1, 1, 2]))
        canvas[max(0, sy - r):min(h, sy + r + 1), max(0, sx - r):min(w, sx + r + 1)] += np.array([235, 244, 255]) * bright * 0.65


def _draw_gold_border(img: Image.Image) -> Image.Image:
    draw = ImageDraw.Draw(img, "RGBA")
    w, h = img.size
    draw.rounded_rectangle([20, 20, w - 20, h - 20], radius=18, outline=(232, 184, 78, 190), width=4)
    draw.rounded_rectangle([32, 32, w - 32, h - 32], radius=12, outline=(253, 230, 138, 110), width=2)
    return img


def generate_neelkanth_art() -> None:
    out = IMG_DIR / "neelkanth-manthan.png"
    w, h = 1200, 800
    y_grad = np.linspace(0, 1, h)[:, None, None]
    top = np.array([[[10, 22, 52]]], dtype=np.float32)
    mid = np.array([[[22, 68, 108]]], dtype=np.float32)
    canvas = np.broadcast_to(top * (1 - y_grad) + mid * y_grad, (h, w, 3)).copy()

    mist = _mist_layer(h, w, seed=11)
    canvas += mist[:, :, None] * np.array([[[22, 46, 78]]], dtype=np.float32)
    _add_stars(canvas, count=210, seed=7, max_y_frac=0.65)

    # Sacred golden halo & intense sapphire throat radiance
    canvas += _radial_glow(h, w, 600, 330, 270, (255, 206, 105), 0.55)
    canvas += _radial_glow(h, w, 600, 315, 95, (30, 215, 255), 0.92)
    canvas += _radial_glow(h, w, 600, 315, 34, (215, 252, 255), 1.0)

    img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(img, "RGBA")

    # Distant Mount Mandara silhouette
    draw.polygon([(80, 560), (260, 360), (350, 425), (460, 260), (570, 410), (650, 385), (760, 270), (880, 405), (990, 345), (1130, 560)], fill=(12, 34, 62, 195))

    # Concentric golden meditation rings
    for rad, alpha in [(230, 110), (185, 155), (145, 90)]:
        draw.ellipse([600 - rad, 330 - rad, 600 + rad, 330 + rad], outline=(245, 196, 86, alpha), width=2)

    # Churning Ocean waves
    for idx, (y0, col, amp) in enumerate([
        (535, (14, 82, 112, 245), 18),
        (585, (10, 58, 86, 250), 15),
        (645, (7, 39, 64, 255), 12),
        (710, (5, 24, 44, 255), 10),
    ]):
        pts = []
        for x in range(0, w + 20, 20):
            yy = y0 + int(math.sin(x * 0.015 + idx * 1.4) * amp)
            pts.append((x, yy))
        pts.extend([(w, h), (0, h)])
        draw.polygon(pts, fill=col)
        # Shimmer highlight line
        draw.line(pts[:-2], fill=(125, 232, 252, 95), width=2)

    # Sacred Lotus Throne
    for dx, dy, rx, ry, col in [
        (-130, 558, 70, 24, (219, 88, 146, 220)),
        (130, 558, 70, 24, (219, 88, 146, 220)),
        (-75, 550, 62, 26, (244, 114, 182, 235)),
        (75, 550, 62, 26, (244, 114, 182, 235)),
        (0, 545, 78, 30, (251, 207, 232, 245)),
    ]:
        draw.ellipse([600 + dx - rx, dy - ry, 600 + dx + rx, dy + ry], fill=col)

    # Seated Neelkanth Shiva Figure
    # Hair & Jata bun
    draw.ellipse([570, 178, 630, 248], fill=(22, 16, 14, 255))
    draw.ellipse([583, 154, 617, 192], fill=(22, 16, 14, 255))
    # Crescent Moon
    draw.pieslice([560, 160, 594, 194], 110, 320, fill=(255, 250, 220, 255))
    draw.ellipse([569, 162, 596, 189], fill=(22, 16, 14, 255))
    # Flowing locks
    draw.polygon([(568, 210), (528, 280), (512, 385), (546, 365), (562, 270)], fill=(22, 16, 14, 245))
    draw.polygon([(632, 210), (672, 280), (688, 385), (654, 365), (638, 270)], fill=(22, 16, 14, 245))

    # Head & Peaceful Face
    draw.ellipse([562, 212, 638, 296], fill=(122, 166, 206, 255))
    # Tripundra & Third eye glow
    for ty in (232, 238, 244):
        draw.line([(579, ty), (621, ty)], fill=(248, 250, 252, 230), width=2)
    draw.ellipse([597, 246, 603, 258], fill=(255, 220, 110, 255))
    # Closed serene eyes
    draw.arc([575, 255, 593, 267], 10, 170, fill=(20, 32, 54, 255), width=3)
    draw.arc([607, 255, 625, 267], 10, 170, fill=(20, 32, 54, 255), width=3)

    # Neck & glowing Neelkanth jewel
    draw.rectangle([583, 288, 617, 328], fill=(112, 156, 198, 255))
    draw.ellipse([585, 304, 615, 324], fill=(45, 225, 255, 245))

    # Shoulders, Torso & Tiger skin dhoti
    draw.polygon([(530, 360), (555, 322), (645, 322), (670, 360), (656, 465), (544, 465)], fill=(112, 156, 198, 255))
    draw.polygon([(540, 452), (660, 452), (722, 535), (478, 535)], fill=(217, 119, 6, 255))
    # Rudraksha necklace
    draw.arc([562, 316, 638, 392], 0, 180, fill=(110, 56, 24, 255), width=6)
    draw.arc([554, 318, 646, 412], 0, 180, fill=(234, 179, 8, 230), width=3)
    # Meditating arms & padmasana
    draw.line([(536, 355), (500, 460), (580, 505)], fill=(112, 156, 198, 255), width=24)
    draw.line([(664, 355), (700, 460), (620, 505)], fill=(112, 156, 198, 255), width=24)
    draw.ellipse([485, 495, 715, 550], fill=(104, 146, 186, 255))

    img = _draw_gold_border(img)
    img.save(out, format="PNG", optimize=True)
    print("Generated", out)


def generate_wedding_art() -> None:
    out = IMG_DIR / "shiva-parvati-wedding.png"
    w, h = 1200, 800
    y_grad = np.linspace(0, 1, h)[:, None, None]
    top = np.array([[[28, 12, 38]]], dtype=np.float32)
    bot = np.array([[[98, 34, 48]]], dtype=np.float32)
    canvas = np.broadcast_to(top * (1 - y_grad) + bot * y_grad, (h, w, 3)).copy()
    _add_stars(canvas, count=140, seed=21, max_y_frac=0.45)

    # Warm havan fire & wedding glow
    canvas += _radial_glow(h, w, 600, 460, 320, (255, 190, 92), 0.72)
    canvas += _radial_glow(h, w, 600, 625, 145, (255, 235, 150), 0.85)
    for lx in (210, 320, 880, 990):
        canvas += _radial_glow(h, w, lx, 675, 58, (255, 210, 105), 0.7)

    img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(img, "RGBA")

    # Distant Himalayan peaks
    draw.polygon([(0, 540), (190, 330), (370, 440), (600, 210), (830, 440), (1020, 320), (1200, 540), (1200, 800), (0, 800)], fill=(36, 15, 40, 200))

    # Sacred Temple Archway
    draw.arc([100, 70, 1100, 650], 180, 360, fill=(245, 196, 86, 200), width=5)
    draw.line([(100, 360), (100, 760)], fill=(245, 196, 86, 175), width=5)
    draw.line([(1100, 360), (1100, 760)], fill=(245, 196, 86, 175), width=5)

    # Hanging jasmine & marigold toran garlands
    for gx0, gx1 in [(120, 360), (360, 600), (600, 840), (840, 1080)]:
        pts = [(x, 190 + int(math.sin((x - gx0) / (gx1 - gx0) * math.pi) * 65)) for x in range(gx0, gx1 + 1, 12)]
        draw.line(pts, fill=(251, 191, 36, 210), width=5)
        for px, py in pts[::2]:
            draw.ellipse([px - 4, py - 4, px + 4, py + 4], fill=(254, 240, 138, 220))

    # Halo behind couple
    draw.ellipse([415, 205, 785, 575], outline=(253, 224, 71, 130), width=2)

    # Shiva (left)
    draw.ellipse([440, 240, 480, 285], fill=(30, 24, 58, 255))  # Jata
    draw.pieslice([432, 232, 460, 260], 110, 320, fill=(254, 240, 138, 255))
    draw.ellipse([434, 278, 486, 336], fill=(104, 160, 214, 255))
    draw.polygon([(412, 344), (508, 344), (522, 535), (398, 535)], fill=(86, 136, 192, 255))
    draw.polygon([(398, 520), (522, 520), (538, 685), (386, 685)], fill=(234, 88, 12, 255))
    draw.line([(496, 365), (570, 400)], fill=(104, 160, 214, 255), width=20)

    # Parvati (right)
    draw.ellipse([712, 282, 764, 340], fill=(244, 178, 72, 255))
    draw.chord([710, 272, 766, 316], 180, 360, fill=(24, 16, 22, 255))
    draw.ellipse([735, 294, 742, 301], fill=(220, 38, 38, 255))  # Bindi
    draw.polygon([(698, 348), (778, 348), (805, 685), (675, 685)], fill=(190, 18, 60, 255))
    draw.line([(745, 282), (805, 420), (812, 675)], fill=(251, 191, 36, 210), width=4)
    draw.line([(706, 368), (630, 400)], fill=(244, 178, 72, 255), width=18)

    # Exchanged Varmala garland
    v_pts = [(x, 392 + int(math.sin((x - 510) / 180 * math.pi) * 48)) for x in range(510, 691, 12)]
    draw.line(v_pts, fill=(254, 240, 138, 245), width=9)

    # Sacred Havan Fire
    draw.polygon([(525, 710), (675, 710), (652, 672), (548, 672)], fill=(120, 53, 15, 255), outline=(245, 196, 86, 220))
    draw.polygon([(600, 575), (632, 672), (568, 672)], fill=(251, 146, 60, 240))
    draw.polygon([(600, 605), (616, 672), (584, 672)], fill=(254, 240, 138, 250))

    # Brass Diyas & falling rose petals
    for lx in (210, 320, 880, 990):
        draw.ellipse([lx - 22, 695, lx + 22, 710], fill=(217, 119, 6, 255))
        draw.polygon([(lx, 658), (lx + 10, 692), (lx - 10, 692)], fill=(254, 240, 138, 245))

    rng = np.random.default_rng(55)
    for _ in range(45):
        px = int(rng.integers(240, 960))
        py = int(rng.integers(210, 620))
        draw.ellipse([px - 6, py - 3, px + 6, py + 3], fill=(253, 164, 175, 210))

    img = _draw_gold_border(img)
    img.save(out, format="PNG", optimize=True)
    print("Generated", out)


def generate_jyotirlinga_art() -> None:
    out = IMG_DIR / "jyotirlinga-shrine.png"
    w, h = 1200, 800
    y_grad = np.linspace(0, 1, h)[:, None, None]
    top = np.array([[[20, 10, 6]]], dtype=np.float32)
    bot = np.array([[[58, 26, 10]]], dtype=np.float32)
    canvas = np.broadcast_to(top * (1 - y_grad) + bot * y_grad, (h, w, 3)).copy()

    # Radiant Jyotirlinga light pillar + twin brass lamp glow
    canvas += _radial_glow(h, w, 600, 370, 310, (255, 198, 92), 0.72)
    canvas += _radial_glow(h, w, 600, 340, 130, (255, 242, 188), 0.78)
    canvas += _radial_glow(h, w, 305, 505, 95, (255, 200, 88), 0.85)
    canvas += _radial_glow(h, w, 895, 505, 95, (255, 200, 88), 0.85)

    img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(img, "RGBA")

    # Carved temple pillars
    for px, pw in [(80, 95), (225, 65), (910, 65), (1025, 95)]:
        draw.rectangle([px, 50, px + pw, 750], fill=(24, 14, 10, 240), outline=(92, 52, 24, 210), width=2)

    # Hanging Temple Bell
    draw.line([(600, 0), (600, 105)], fill=(234, 179, 8, 240), width=5)
    draw.polygon([(565, 105), (635, 105), (652, 160), (548, 160)], fill=(217, 158, 26, 255))
    draw.ellipse([592, 158, 608, 174], fill=(254, 240, 138, 255))

    # Sacred rings behind Lingam
    draw.ellipse([410, 180, 790, 560], outline=(251, 191, 36, 130), width=2)
    draw.ellipse([455, 225, 745, 515], outline=(254, 240, 138, 155), width=2)

    # Peetham base & Shiva Lingam
    draw.ellipse([380, 575, 820, 655], fill=(38, 38, 44, 255), outline=(217, 165, 36, 220), width=3)
    draw.rounded_rectangle([440, 505, 760, 595], radius=24, fill=(28, 28, 34, 255), outline=(82, 82, 91, 200), width=2)
    draw.ellipse([425, 492, 775, 548], fill=(38, 38, 44, 255), outline=(217, 165, 36, 220), width=2)

    # Vertical Lingam body & dome
    draw.rectangle([526, 338, 674, 520], fill=(24, 24, 30, 255))
    draw.pieslice([526, 264, 674, 412], 180, 360, fill=(24, 24, 30, 255))
    # Subtle stone sheen
    draw.line([(545, 340), (545, 505)], fill=(113, 113, 122, 130), width=6)

    # Tripundra ash lines & red kumkum dot
    for ty in (362, 376, 390):
        draw.arc([546, ty - 8, 654, ty + 14], 15, 165, fill=(248, 250, 252, 235), width=5)
    draw.ellipse([592, 372, 608, 388], fill=(239, 68, 68, 255))

    # Fresh green Bilva leaves on top
    draw.ellipse([587, 235, 613, 270], fill=(34, 197, 94, 245))
    draw.ellipse([562, 252, 594, 272], fill=(22, 163, 74, 245))
    draw.ellipse([606, 252, 638, 272], fill=(22, 163, 74, 245))
    draw.ellipse([593, 260, 607, 274], fill=(254, 240, 138, 255))

    # Flower garland draped on Lingam
    garland = [(x, 476 + int(math.sin((x - 524) / 152 * math.pi) * 28)) for x in range(524, 677, 12)]
    draw.line(garland, fill=(245, 158, 11, 245), width=11)

    # Brass Lamp Stands
    for lx in (305, 895):
        draw.rectangle([lx - 7, 540, lx + 7, 670], fill=(217, 158, 26, 255))
        draw.ellipse([lx - 34, 532, lx + 34, 550], fill=(234, 179, 8, 255))
        draw.ellipse([lx - 26, 665, lx + 26, 682], fill=(180, 120, 16, 255))
        draw.polygon([(lx, 482), (lx + 13, 530), (lx - 13, 530)], fill=(254, 240, 138, 250))

    img = _draw_gold_border(img)
    img.save(out, format="PNG", optimize=True)
    print("Generated", out)


def generate_family_art() -> None:
    out = IMG_DIR / "shiva-family.png"
    w, h = 1200, 800
    y_grad = np.linspace(0, 1, h)[:, None, None]
    top = np.array([[[26, 36, 86]]], dtype=np.float32)
    mid = np.array([[[148, 72, 92]]], dtype=np.float32)
    bot = np.array([[[246, 173, 85]]], dtype=np.float32)
    canvas = np.broadcast_to(np.where(y_grad < 0.5, top * (1 - y_grad * 2) + mid * (y_grad * 2), mid * (1 - (y_grad - 0.5) * 2) + bot * ((y_grad - 0.5) * 2)), (h, w, 3)).copy()
    canvas += _radial_glow(h, w, 600, 440, 340, (255, 224, 135), 0.78)
    _add_stars(canvas, count=90, seed=99, max_y_frac=0.35)

    img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(img, "RGBA")

    # Kailash sunrise peaks
    draw.polygon([(0, 540), (190, 340), (370, 460), (600, 200), (830, 450), (1020, 335), (1200, 540), (1200, 800), (0, 800)], fill=(52, 34, 68, 215))
    draw.polygon([(0, 610), (260, 520), (540, 575), (860, 505), (1200, 610), (1200, 800), (0, 800)], fill=(28, 20, 42, 245))

    # Peaceful lotus pond
    draw.rectangle([0, 650, w, h], fill=(22, 36, 78, 240))
    draw.ellipse([390, 668, 810, 706], fill=(251, 191, 36, 105))

    # Silhouettes: Nandi (left), Shiva, young Ganesha, Parvati, Kartikeya (right)
    fig_col = (20, 14, 30, 255)
    # Nandi
    draw.ellipse([210, 558, 336, 632], fill=fig_col)
    draw.ellipse([190, 525, 242, 572], fill=fig_col)
    draw.line([(204, 530), (196, 505)], fill=fig_col, width=5)
    draw.line([(226, 530), (234, 505)], fill=fig_col, width=5)

    # Shiva
    draw.ellipse([448, 386, 492, 434], fill=fig_col)
    draw.pieslice([444, 376, 472, 404], 110, 320, fill=(254, 240, 138, 255))
    draw.ellipse([442, 424, 498, 484], fill=fig_col)
    draw.polygon([(416, 490), (524, 490), (554, 632), (386, 632)], fill=fig_col)

    # Parvati
    draw.ellipse([650, 442, 700, 494], fill=fig_col)
    draw.polygon([(628, 500), (722, 500), (748, 632), (602, 632)], fill=fig_col)

    # Young Ganesha between them
    draw.ellipse([555, 508, 601, 554], fill=fig_col)
    draw.arc([570, 528, 608, 576], 290, 120, fill=fig_col, width=10)
    draw.ellipse([544, 556, 612, 632], fill=fig_col)

    # Young Kartikeya with Vel spear
    draw.ellipse([805, 490, 847, 534], fill=fig_col)
    draw.polygon([(788, 538), (864, 538), (880, 632), (772, 632)], fill=fig_col)
    draw.line([(892, 435), (892, 632)], fill=(251, 191, 36, 235), width=4)
    draw.polygon([(892, 412), (904, 442), (880, 442)], fill=(251, 191, 36, 235))

    img = _draw_gold_border(img)
    img.save(out, format="PNG", optimize=True)
    print("Generated", out)


def generate_gifs() -> None:
    print("Generating animated GIFs...")
    # 1. Kailash twilight aura GIF
    base = Image.open(IMG_DIR / "kailash-meditation.png").convert("RGB").resize((540, 680), Image.Resampling.LANCZOS)
    w, h = base.size
    frames = []
    rng = np.random.default_rng(10)
    particles = [(rng.uniform(0, w), rng.uniform(0, h * 0.7), rng.uniform(0.6, 1.8)) for _ in range(42)]
    for i in range(24):
        phase = i / 24.0 * 2 * math.pi
        arr = np.array(base, dtype=np.float32)
        pulse = 0.65 + 0.35 * math.sin(phase)
        arr += _radial_glow(h, w, w * 0.5, h * 0.31, 90, (255, 224, 130), 0.38 * pulse)
        arr += _radial_glow(h, w, w * 0.5, h * 0.34, 18, (255, 240, 180), 0.65 * pulse)
        frame = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        d = ImageDraw.Draw(frame, "RGBA")
        for px, py, spd in particles:
            ny = (py + i * 3.5 * spd) % (h * 0.7)
            alpha = int(120 + 110 * math.sin(phase + px * 0.05))
            d.ellipse([px - 1.5, ny - 1.5, px + 1.5, ny + 1.5], fill=(255, 250, 220, max(30, alpha)))
        frames.append(frame.quantize(colors=128))
    frames[0].save(GIF_DIR / "kailash-meditation-aura.gif", save_all=True, append_images=frames[1:], duration=90, loop=0, optimize=True)

    # 2. Nataraja cosmic dance GIF
    base_nat = Image.open(IMG_DIR / "nataraja-cosmic.png").convert("RGB").resize((540, 720), Image.Resampling.LANCZOS)
    nw, nh = base_nat.size
    frames_nat = []
    stars = [(rng.uniform(20, nw - 20), rng.uniform(20, nh - 20), rng.uniform(0, 6.28)) for _ in range(55)]
    for i in range(24):
        phase = i / 24.0 * 2 * math.pi
        arr = np.array(base_nat, dtype=np.float32)
        pulse = 0.6 + 0.4 * math.sin(phase)
        arr += _radial_glow(nh, nw, nw * 0.5, nh * 0.42, 165, (255, 190, 75), 0.32 * pulse)
        frame = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        d = ImageDraw.Draw(frame, "RGBA")
        for sx, sy, off in stars:
            tw = 0.5 + 0.5 * math.sin(phase + off)
            r = 1.5 + 2.0 * tw
            d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(255, 236, 179, int(80 + 170 * tw)))
        frames_nat.append(frame.quantize(colors=128))
    frames_nat[0].save(GIF_DIR / "nataraja-cosmic-dance.gif", save_all=True, append_images=frames_nat[1:], duration=90, loop=0, optimize=True)

    # 3. Jyotirlinga Aarti flame GIF
    base_j = Image.open(IMG_DIR / "jyotirlinga-shrine.png").convert("RGB").resize((640, 426), Image.Resampling.LANCZOS)
    jw, jh = base_j.size
    frames_j = []
    petals = [(rng.uniform(120, jw - 120), rng.uniform(0, jh * 0.8), rng.uniform(1.0, 2.2)) for _ in range(28)]
    for i in range(24):
        phase = i / 24.0 * 2 * math.pi
        arr = np.array(base_j, dtype=np.float32)
        flicker = 0.72 + 0.28 * math.sin(phase * 2)
        arr += _radial_glow(jh, jw, jw * 0.5, jh * 0.46, 130, (255, 210, 110), 0.35 * flicker)
        arr += _radial_glow(jh, jw, jw * 0.254, jh * 0.62, 52, (255, 215, 100), 0.55 * flicker)
        arr += _radial_glow(jh, jw, jw * 0.746, jh * 0.62, 52, (255, 215, 100), 0.55 * flicker)
        frame = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        d = ImageDraw.Draw(frame, "RGBA")
        for px, py, spd in petals:
            ny = (py + i * 4.5 * spd) % jh
            nx = px + math.sin(phase + py * 0.05) * 6
            d.ellipse([nx - 3, ny - 1.5, nx + 3, ny + 1.5], fill=(253, 164, 175, 185))
        frames_j.append(frame.quantize(colors=128))
    frames_j[0].save(GIF_DIR / "jyotirlinga-aarti-flame.gif", save_all=True, append_images=frames_j[1:], duration=90, loop=0, optimize=True)

    # 4. Sacred Rotating Om & Lotus Mandala GIF
    mw, mh = 520, 520
    frames_m = []
    bg_m = np.zeros((mh, mw, 3), dtype=np.float32)
    bg_m += np.array([[[11, 14, 28]]], dtype=np.float32)
    bg_m += _radial_glow(mh, mw, mw / 2, mh / 2, 195, (237, 137, 54), 0.55)
    bg_m += _radial_glow(mh, mw, mw / 2, mh / 2, 90, (253, 224, 71), 0.45)
    bg_m_img = Image.fromarray(np.clip(bg_m, 0, 255).astype(np.uint8))

    for i in range(24):
        angle = i / 24.0 * 360.0
        frame = bg_m_img.copy()
        d = ImageDraw.Draw(frame, "RGBA")
        cx, cy = mw // 2, mh // 2
        for r, col in [(210, (246, 173, 85, 130)), (165, (253, 224, 71, 170)), (110, (255, 245, 200, 190))]:
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=col, width=2)
        # Rotating lotus petals
        for p in range(12):
            a = math.radians(angle + p * 30)
            px = cx + math.cos(a) * 145
            py = cy + math.sin(a) * 145
            d.ellipse([px - 18, py - 18, px + 18, py + 18], outline=(253, 224, 71, 180), width=2)
        for p in range(8):
            a = math.radians(-angle * 0.5 + p * 45)
            px = cx + math.cos(a) * 85
            py = cy + math.sin(a) * 85
            d.ellipse([px - 12, py - 12, px + 12, py + 12], fill=(251, 191, 36, 95), outline=(254, 240, 138, 210))
        # Glowing central bindu & crescent
        d.ellipse([cx - 28, cy - 28, cx + 28, cy + 28], fill=(254, 240, 138, 220))
        d.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=(255, 255, 255, 255))
        frames_m.append(frame.quantize(colors=128))
    frames_m[0].save(GIF_DIR / "om-namah-shivaya-mandala.gif", save_all=True, append_images=frames_m[1:], duration=90, loop=0, optimize=True)
    print("Generated all 4 GIFs.")


def _synth_flute_tanpura_audio(duration_sec: float, sr: int, scale_freqs: list[float], tempo_bpm: float, add_damaru: bool = False, seed: int = 1) -> np.ndarray:
    n_samples = int(duration_sec * sr)
    t = np.linspace(0, duration_sec, n_samples, endpoint=False)
    rng = np.random.default_rng(seed)

    # 1. Warm Tanpura drone (Sa3=138.59, Pa3=207.65, Sa4=277.18) with cyclical pluck modulation
    sa = scale_freqs[0] / 2.0
    pa = sa * 1.5
    drone = np.zeros(n_samples, dtype=np.float32)
    pluck_period = 4.0  # 4s gentle tanpura cycle
    for idx, (f, amp, offset) in enumerate([(pa, 0.12, 0.0), (sa * 2, 0.14, 0.9), (sa * 2, 0.13, 1.8), (sa, 0.18, 2.7)]):
        cycle_t = (t - offset) % pluck_period
        env = np.exp(-cycle_t * 0.55) * (1.0 - np.exp(-cycle_t * 35.0))
        wave = np.sin(2 * math.pi * f * t) + 0.35 * np.sin(4 * math.pi * f * t) + 0.12 * np.sin(6 * math.pi * f * t)
        drone += amp * env * wave

    # 2. Bansuri Flute meditative melody
    melody = np.zeros(n_samples, dtype=np.float32)
    beat_sec = 60.0 / tempo_bpm
    cur_t = 0.5
    while cur_t < duration_sec - 2.0:
        note_dur = float(rng.choice([beat_sec * 1.5, beat_sec * 2.0, beat_sec * 3.0]))
        if cur_t + note_dur > duration_sec - 0.8:
            note_dur = duration_sec - 0.8 - cur_t
        freq = float(rng.choice(scale_freqs))
        i0 = int(cur_t * sr)
        i1 = min(n_samples, int((cur_t + note_dur) * sr))
        seg_t = np.linspace(0, (i1 - i0) / sr, i1 - i0, endpoint=False)
        attack = np.minimum(1.0, seg_t / 0.18)
        release = np.minimum(1.0, (note_dur - seg_t) / 0.25)
        env = np.maximum(0.0, attack * release)
        vibrato = 1.0 + 0.005 * np.sin(2 * math.pi * 4.8 * seg_t) * np.minimum(1.0, seg_t / 0.4)
        phase = 2 * math.pi * freq * np.cumsum(vibrato) / sr
        flute_wave = np.sin(phase) + 0.18 * np.sin(2 * phase) + 0.04 * np.sin(3 * phase)
        melody[i0:i1] += 0.22 * env * flute_wave
        cur_t += note_dur + float(rng.choice([0.1, 0.25, 0.5]))

    # 3. Temple Singing Bowl / Bell chimes every ~8 seconds
    bells = np.zeros(n_samples, dtype=np.float32)
    for bt in np.arange(1.0, duration_sec - 2.0, 9.0):
        i0 = int(bt * sr)
        dur = min(4.5, duration_sec - bt)
        i1 = min(n_samples, int((bt + dur) * sr))
        seg_t = np.linspace(0, (i1 - i0) / sr, i1 - i0, endpoint=False)
        b_env = np.exp(-seg_t * 1.1) * (1.0 - np.exp(-seg_t * 80.0))
        b_wave = (
            np.sin(2 * math.pi * 528.0 * seg_t)
            + 0.45 * np.sin(2 * math.pi * 1056.0 * seg_t)
            + 0.22 * np.sin(2 * math.pi * 1588.0 * seg_t)
        )
        bells[i0:i1] += 0.09 * b_env * b_wave

    # 4. Optional soft Damaru / Tabla heartbeat pulse
    perc = np.zeros(n_samples, dtype=np.float32)
    if add_damaru:
        step = beat_sec
        for pt in np.arange(0.5, duration_sec - 0.5, step):
            for sub in (0.0, 0.14):
                i0 = int((pt + sub) * sr)
                dur = 0.16
                i1 = min(n_samples, i0 + int(dur * sr))
                if i1 <= i0:
                    continue
                seg_t = np.linspace(0, (i1 - i0) / sr, i1 - i0, endpoint=False)
                p_env = np.exp(-seg_t * 24.0)
                f_drop = 195.0 - 55.0 * (seg_t / dur)
                perc[i0:i1] += 0.14 * p_env * np.sin(2 * math.pi * f_drop * seg_t)

    mix = drone + melody + bells + perc
    # Smooth fade-in and fade-out for seamless looping feel
    fade = int(1.5 * sr)
    mix[:fade] *= np.linspace(0, 1, fade)
    mix[-fade:] *= np.linspace(1, 0, fade)

    peak = float(np.max(np.abs(mix)))
    if peak > 0:
        mix = mix / max(peak, 1e-5) * 0.82
    return mix


def _write_mp3_from_float(samples: np.ndarray, sr: int, out_mp3: Path) -> None:
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        wav_path = tf.name
    try:
        import wave
        with wave.open(wav_path, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(pcm.tobytes())
        subprocess.run(
            [FFMPEG, "-y", "-i", wav_path, "-codec:a", "libmp3lame", "-qscale:a", "4", str(out_mp3)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)


def generate_bhajans() -> None:
    print("Synthesizing 6 classical Raag Shiva Bhajans...")
    sr = 22050
    # C#4=277.18 base swaras
    tracks = [
        # Raag Shivaranjani: Sa Re ga Pa Dha Sa'
        ("om-namah-shivaya-dhun.mp3", 72, [277.18, 311.13, 329.63, 415.30, 466.16, 554.37], 58, False, 1),
        # Raag Bhairav: Sa re Ga ma Pa dha Ni Sa'
        ("om-jai-shiv-omkara.mp3", 76, [277.18, 293.66, 349.23, 369.99, 415.30, 440.00, 523.25, 554.37], 64, True, 2),
        # Raag Malkauns: Sa ga ma dha ni Sa' (deep meditative)
        ("maha-mrityunjaya-chant.mp3", 78, [277.18, 329.63, 369.99, 440.00, 493.88, 554.37], 48, False, 3),
        # Raag Yaman: Sa Re Ga Ma# Pa Dha Ni Sa'
        ("karpura-gauram-meditation.mp3", 70, [277.18, 311.13, 349.23, 392.00, 415.30, 466.16, 523.25], 54, False, 4),
        # Raag Bhupali + Damaru: Sa Re Ga Pa Dha Sa'
        ("shiv-tandav-raag.mp3", 74, [277.18, 311.13, 349.23, 415.30, 466.16, 554.37], 76, True, 5),
        # Raag Yaman Kalyan lullaby
        ("bhole-bhandari-flute.mp3", 80, [277.18, 311.13, 349.23, 369.99, 415.30, 466.16], 46, False, 6),
    ]
    for name, dur, scale, bpm, damaru, seed in tracks:
        audio = _synth_flute_tanpura_audio(dur, sr, scale, bpm, add_damaru=damaru, seed=seed)
        _write_mp3_from_float(audio, sr, AUD_DIR / name)
        print("Generated", name)


def generate_videos() -> None:
    print("Compiling 5 H.264 MP4 devotional videos...")
    specs = [
        ("kailash-darshan.mp4", "kailash-meditation.png", "om-namah-shivaya-dhun.mp3", (255, 224, 130)),
        ("nataraja-cosmic-motion.mp4", "nataraja-cosmic.png", "shiv-tandav-raag.mp3", (255, 190, 80)),
        ("jyotirlinga-aarti.mp4", "jyotirlinga-shrine.png", "om-jai-shiv-omkara.mp3", (255, 210, 105)),
        ("shiva-parvati-darshan.mp4", "shiva-parvati-wedding.png", "karpura-gauram-meditation.mp3", (253, 180, 190)),
        ("neelkanth-compassion.mp4", "neelkanth-manthan.png", "maha-mrityunjaya-chant.mp3", (110, 225, 255)),
    ]
    vw, vh = 960, 540
    fps = 24
    dur = 14
    total_frames = fps * dur
    rng = np.random.default_rng(77)

    for vid_name, img_name, aud_name, glow_col in specs:
        src_img = Image.open(IMG_DIR / img_name).convert("RGB")
        # Create zoomed canvas bigger than 960x540 for gentle Ken Burns pan/zoom
        sw, sh = src_img.size
        target_ratio = vw / vh
        if sw / sh < target_ratio:
            base_w = 1160
            base_h = int(base_w * sh / sw)
        else:
            base_h = 680
            base_w = int(base_h * sw / sh)
        scaled = src_img.resize((base_w, base_h), Image.Resampling.LANCZOS)

        particles = [(rng.uniform(0, vw), rng.uniform(0, vh), rng.uniform(0.5, 1.5)) for _ in range(36)]

        with tempfile.TemporaryDirectory() as tmpdir:
            for f_idx in range(total_frames):
                prog = f_idx / max(1, total_frames - 1)
                # Gentle Ken Burns slow zoom/drift
                zoom = 1.0 + 0.08 * prog
                crop_w = int(vw / zoom * (base_w / vw * 0.92))
                crop_h = int(crop_w * vh / vw)
                cx = base_w // 2
                cy = int(base_h * (0.44 - 0.06 * prog))
                x0 = max(0, min(base_w - crop_w, cx - crop_w // 2))
                y0 = max(0, min(base_h - crop_h, cy - crop_h // 2))

                frame = scaled.crop((x0, y0, x0 + crop_w, y0 + crop_h)).resize((vw, vh), Image.Resampling.BILINEAR)
                arr = np.array(frame, dtype=np.float32)
                pulse = 0.55 + 0.45 * math.sin(prog * 2 * math.pi * 2)
                arr += _radial_glow(vh, vw, vw * 0.5, vh * 0.45, 220, glow_col, 0.16 * pulse)
                frame = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

                d = ImageDraw.Draw(frame, "RGBA")
                for px, py, spd in particles:
                    ny = (py - f_idx * 1.3 * spd) % vh
                    nx = px + math.sin(prog * 6.28 + py * 0.03) * 8
                    d.ellipse([nx - 2, ny - 2, nx + 2, ny + 2], fill=(*glow_col, 150))

                frame.save(os.path.join(tmpdir, f"f_{f_idx:04d}.jpg"), quality=90)

            out_vid = VID_DIR / vid_name
            aud_path = AUD_DIR / aud_name
            subprocess.run(
                [
                    FFMPEG,
                    "-y",
                    "-framerate", str(fps),
                    "-i", os.path.join(tmpdir, "f_%04d.jpg"),
                    "-i", str(aud_path),
                    "-t", str(dur),
                    "-c:v", "libx264",
                    "-pix_fmt", "yuv420p",
                    "-preset", "fast",
                    "-crf", "22",
                    "-c:a", "aac",
                    "-b:a", "128k",
                    "-shortest",
                    str(out_vid),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            print("Generated", vid_name)


if __name__ == "__main__":
    generate_neelkanth_art()
    generate_wedding_art()
    generate_jyotirlinga_art()
    generate_family_art()
    generate_gifs()
    generate_bhajans()
    generate_videos()
    print("ALL MEDIA GENERATED SUCCESSFULLY!")
