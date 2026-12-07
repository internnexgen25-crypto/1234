import os
import subprocess
from pathlib import Path
from PIL import Image

BASE_DIR = Path(__file__).resolve().parent.parent
IMG_DIR = BASE_DIR / "public" / "images" / "shiva"
TMP_DIR = BASE_DIR / "scripts" / "_art_tmp"
IMG_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR.mkdir(parents=True, exist_ok=True)

ARTIFACT_DIR = Path(
    r"C:\Users\admin\.gemini\antigravity\brain\c76e85bc-aa2f-470c-a13c-23545898464e"
)

def find_browser() -> str:
    candidates = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    raise FileNotFoundError("Neither Chrome nor Edge found for headless artwork rendering.")

def convert_ai_paintings() -> None:
    kailash_src = ARTIFACT_DIR / "shiva_kailash_twilight_devotional_1796630486797.jpg"
    nataraja_src = ARTIFACT_DIR / "nataraja_cosmic_1796630522843.jpg"

    if kailash_src.exists():
        img = Image.open(kailash_src).convert("RGB")
        w, h = img.size
        # Slight bottom crop (5%) to cleanly remove bottom-right corner signature
        cropped = img.crop((0, 0, w, int(h * 0.945)))
        cropped.save(IMG_DIR / "kailash-meditation.png", format="PNG", optimize=True)
        print("Saved kailash-meditation.png", cropped.size)

    if nataraja_src.exists():
        img = Image.open(nataraja_src).convert("RGB")
        img.save(IMG_DIR / "nataraja-cosmic.png", format="PNG", optimize=True)
        print("Saved nataraja-cosmic.png", img.size)

HTML_COMMON_HEAD = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 800px; overflow: hidden; background: #090c18; }
  svg { width: 1200px; height: 800px; display: block; }
</style>
</head>
<body>
"""

ARTWORKS = {
    "neelkanth-manthan.png": HTML_COMMON_HEAD + """
<svg viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="sky" cx="50%" cy="38%" r="72%">
      <stop offset="0%" stop-color="#1e4d7a" />
      <stop offset="45%" stop-color="#0f2344" />
      <stop offset="100%" stop-color="#060b18" />
    </radialGradient>
    <radialGradient id="throatGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7ef9ff" stop-opacity="1" />
      <stop offset="35%" stop-color="#00b4ff" stop-opacity="0.85" />
      <stop offset="70%" stop-color="#0052cc" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#002266" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffd97d" stop-opacity="0.85" />
      <stop offset="45%" stop-color="#f6ad55" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#f6ad55" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="ocean1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1a6b8a" />
      <stop offset="50%" stop-color="#0c3a57" />
      <stop offset="100%" stop-color="#051728" />
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff0b8" />
      <stop offset="50%" stop-color="#e8b44c" />
      <stop offset="100%" stop-color="#9e6b1b" />
    </linearGradient>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#9bc4e8" />
      <stop offset="60%" stop-color="#5a88b8" />
      <stop offset="100%" stop-color="#2c4e75" />
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#sky)" />
  <!-- Stars -->
  <g fill="#e6f4ff" opacity="0.75">
    <circle cx="110" cy="90" r="2" /><circle cx="240" cy="140" r="1.5" /><circle cx="380" cy="70" r="2.2" />
    <circle cx="840" cy="85" r="2" /><circle cx="960" cy="150" r="1.6" /><circle cx="1090" cy="100" r="2.3" />
    <circle cx="180" cy="240" r="1.4" /><circle cx="1030" cy="260" r="1.5" /><circle cx="710" cy="55" r="1.8" />
    <circle cx="480" cy="110" r="1.3" /><circle cx="310" cy="210" r="1.8" /><circle cx="900" cy="215" r="1.7" />
  </g>
  <!-- Background Mount Mandara silhouette -->
  <path d="M120 560 L290 360 L370 430 L450 280 L550 420 L600 390 L670 430 L770 290 L860 410 L960 350 L1100 560 Z" fill="#0d2948" opacity="0.65" />
  <!-- Sacred Golden Mandala Rings behind Shiva -->
  <circle cx="600" cy="340" r="250" fill="url(#halo)" />
  <circle cx="600" cy="340" r="190" fill="none" stroke="url(#gold)" stroke-width="1.5" opacity="0.45" stroke-dasharray="6 6" />
  <circle cx="600" cy="340" r="155" fill="none" stroke="url(#gold)" stroke-width="2" opacity="0.55" />
  <!-- Churning Ocean Waves -->
  <path d="M0 545 Q150 510 300 545 T600 545 T900 545 T1200 545 L1200 800 L0 800 Z" fill="url(#ocean1)" />
  <path d="M0 585 Q180 550 360 585 T720 585 T1080 585 T1200 585 L1200 800 L0 800 Z" fill="#092d47" opacity="0.85" />
  <path d="M0 640 Q150 610 300 640 T600 640 T900 640 T1200 640" fill="none" stroke="#6ee7f7" stroke-width="2.5" opacity="0.45" />
  <path d="M0 690 Q200 660 400 690 T800 690 T1200 690" fill="none" stroke="#90cdf4" stroke-width="2" opacity="0.3" />
  <!-- Lotus Throne on Ocean -->
  <g transform="translate(600,565)">
    <path d="M-190 0 Q-120 -55 -40 0 Q-100 35 -190 0 Z" fill="#e879a8" opacity="0.85" />
    <path d="M190 0 Q120 -55 40 0 Q100 35 190 0 Z" fill="#e879a8" opacity="0.85" />
    <path d="M-140 8 Q-70 -65 0 8 Q-60 42 -140 8 Z" fill="#f472b6" />
    <path d="M140 8 Q70 -65 0 8 Q60 42 140 8 Z" fill="#f472b6" />
    <path d="M-75 12 Q0 -72 75 12 Q0 48 -75 12 Z" fill="#fbcfe8" />
  </g>
  <!-- Lord Shiva Neelkanth Seated Figure -->
  <g transform="translate(600,350)">
    <!-- Matted hair crown & crescent moon -->
    <ellipse cx="0" cy="-145" rx="34" ry="40" fill="#1a120e" />
    <ellipse cx="0" cy="-175" rx="18" ry="20" fill="#1a120e" />
    <path d="M-24 -162 A20 20 0 1 0 -2 -184 A16 16 0 1 1 -24 -162 Z" fill="#fffbeb" />
    <!-- Flowing hair locks -->
    <path d="M-36 -130 Q-85 -70 -95 40 Q-65 30 -45 -40 Z" fill="#1a120e" />
    <path d="M36 -130 Q85 -70 95 40 Q65 30 45 -40 Z" fill="#1a120e" />
    <!-- Face & Head -->
    <ellipse cx="0" cy="-102" rx="40" ry="48" fill="url(#skin)" />
    <!-- Calm closed eyes, Tripundra & Third Eye -->
    <path d="M-24 -126 Q0 -131 24 -126" stroke="#f7fafc" stroke-width="2.5" fill="none" opacity="0.9" />
    <path d="M-22 -120 Q0 -125 22 -120" stroke="#f7fafc" stroke-width="2.5" fill="none" opacity="0.9" />
    <ellipse cx="0" cy="-114" rx="4" ry="8" fill="#ffd166" />
    <path d="M-22 -96 Q-13 -91 -5 -96" stroke="#102033" stroke-width="2.5" fill="none" stroke-linecap="round" />
    <path d="M5 -96 Q13 -91 22 -96" stroke="#102033" stroke-width="2.5" fill="none" stroke-linecap="round" />
    <path d="M-10 -76 Q0 -71 10 -76" stroke="#2c4e75" stroke-width="2" fill="none" />
    <!-- Neck with Sapphire Neelkanth Glow -->
    <rect x="-18" y="-62" width="36" height="36" rx="12" fill="url(#skin)" />
    <circle cx="0" cy="-42" r="46" fill="url(#throatGlow)" />
    <ellipse cx="0" cy="-42" rx="13" ry="11" fill="#00d8ff" opacity="0.92" />
    <!-- Torso & Rudraksha Mala -->
    <path d="M-78 15 Q-88 -35 -18 -38 L18 -38 Q88 -35 78 15 L62 125 L-62 125 Z" fill="url(#skin)" />
    <path d="M-42 -35 Q0 45 42 -35" fill="none" stroke="#6b3e26" stroke-width="6" stroke-dasharray="6 3" />
    <path d="M-32 -32 Q0 24 32 -32" fill="none" stroke="#d4af37" stroke-width="3" />
    <!-- Tiger skin wrap & Padmasana legs -->
    <path d="M-64 110 Q0 95 64 110 L145 182 Q0 205 -145 182 Z" fill="#d97706" />
    <path d="M-135 182 Q-65 150 0 182 Q65 150 135 182 Q0 212 -135 182 Z" fill="url(#skin)" />
    <!-- Arms in meditative mudra -->
    <path d="M-74 5 Q-118 85 -75 150 L-12 162" fill="none" stroke="url(#skin)" stroke-width="28" stroke-linecap="round" />
    <path d="M74 5 Q118 85 75 150 L12 162" fill="none" stroke="url(#skin)" stroke-width="28" stroke-linecap="round" />
    <!-- Vasuki Serpent around neck -->
    <path d="M-24 -36 Q-45 -50 -42 -78 Q-38 -95 -28 -90" fill="none" stroke="#2f855a" stroke-width="7" stroke-linecap="round" />
    <circle cx="-26" cy="-91" r="6" fill="#2f855a" />
  </g>
  <!-- Ornate Golden Frame -->
  <rect x="24" y="24" width="1152" height="752" rx="18" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.65" />
  <rect x="34" y="34" width="1132" height="732" rx="14" fill="none" stroke="url(#gold)" stroke-width="1" opacity="0.35" />
</svg>
</body></html>
""",
    "shiva-parvati-wedding.png": HTML_COMMON_HEAD + """
<svg viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="75%">
      <stop offset="0%" stop-color="#742a2a" />
      <stop offset="45%" stop-color="#32162b" />
      <stop offset="100%" stop-color="#110814" />
    </radialGradient>
    <radialGradient id="fireGlow" cx="50%" cy="75%" r="45%">
      <stop offset="0%" stop-color="#fff7b2" stop-opacity="0.95" />
      <stop offset="35%" stop-color="#f6ad55" stop-opacity="0.55" />
      <stop offset="100%" stop-color="#9c4221" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef3c7" />
      <stop offset="50%" stop-color="#eab308" />
      <stop offset="100%" stop-color="#a16207" />
    </linearGradient>
    <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4a1d32" />
      <stop offset="100%" stop-color="#1c0a17" />
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)" />
  <!-- Himalayan distant peaks -->
  <path d="M0 540 L200 320 L360 440 L600 220 L840 440 L1020 310 L1200 540 L1200 800 L0 800 Z" fill="#1e0f24" opacity="0.7" />
  <!-- Ornate Temple Mandap Arch -->
  <path d="M80 760 L80 180 Q600 40 1120 180 L1120 760" fill="none" stroke="url(#gold)" stroke-width="4" opacity="0.7" />
  <path d="M120 760 L120 210 Q600 80 1080 210 L1080 760" fill="none" stroke="url(#gold)" stroke-width="1.5" opacity="0.45" />
  <!-- Hanging Jasmine & Marigold Garlands -->
  <g stroke="#fbbf24" stroke-width="3" fill="none" opacity="0.85">
    <path d="M140 185 Q240 280 340 165" />
    <path d="M340 165 Q470 255 600 140" />
    <path d="M600 140 Q730 255 860 165" />
    <path d="M860 165 Q960 280 1060 185" />
  </g>
  <!-- Glow behind Sacred Union -->
  <circle cx="600" cy="430" r="300" fill="url(#fireGlow)" />
  <circle cx="600" cy="360" r="210" fill="none" stroke="url(#gold)" stroke-width="1.5" opacity="0.45" />
  <!-- Shiva (Left) & Parvati (Right) Silhouettes holding Varmala garlands -->
  <g transform="translate(465,390)">
    <ellipse cx="0" cy="-120" rx="22" ry="26" fill="#1e1b4b" />
    <path d="M-16 -134 A14 14 0 1 0 -2 -148 A11 11 0 1 1 -16 -134 Z" fill="#fef08a" />
    <ellipse cx="0" cy="-78" rx="30" ry="36" fill="#639cd9" />
    <path d="M-48 -28 Q0 -45 48 -28 L55 180 L-55 180 Z" fill="#4f7fb8" />
    <path d="M-48 160 L58 160 L75 310 L-60 310 Z" fill="#ea580c" />
    <!-- Extended arm offering garland -->
    <path d="M40 -10 Q95 25 135 20" stroke="#639cd9" stroke-width="20" stroke-linecap="round" fill="none" />
  </g>
  <g transform="translate(735,405)">
    <ellipse cx="0" cy="-86" rx="26" ry="32" fill="#f59e0b" />
    <path d="M-26 -96 Q0 -122 26 -96 Q32 -55 18 -38 L-18 -38 Q-32 -55 -26 -96 Z" fill="#1c1917" opacity="0.4" />
    <circle cx="0" cy="-98" r="5" fill="#dc2626" />
    <path d="M-40 -32 Q0 -48 40 -32 L58 295 L-58 295 Z" fill="#be123c" />
    <path d="M-40 -26 Q0 -5 40 -26 L50 180 L-50 180 Z" fill="#e11d48" />
    <!-- Gold saree border & veil -->
    <path d="M0 -116 Q75 -60 72 180" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.85" />
    <path d="M-38 -10 Q-95 25 -135 20" stroke="#f59e0b" stroke-width="18" stroke-linecap="round" fill="none" />
  </g>
  <!-- Shared Sacred Garland -->
  <path d="M510 385 Q600 455 690 385" fill="none" stroke="#fef08a" stroke-width="9" stroke-dasharray="10 4" />
  <!-- Sacred Havan Fire at bottom center -->
  <g transform="translate(600,685)">
    <polygon points="-75,35 75,35 55,0 -55,0" fill="#78350f" stroke="url(#gold)" stroke-width="2" />
    <path d="M0 -85 Q32 -35 16 0 L-16 0 Q-32 -35 0 -85 Z" fill="#fb923c" />
    <path d="M0 -60 Q18 -25 9 0 L-9 0 Q-18 -25 0 -60 Z" fill="#fef08a" />
  </g>
  <!-- Rows of Brass Diyas -->
  <g fill="#fbbf24">
    <ellipse cx="220" cy="705" rx="22" ry="8" /><path d="M220 670 Q230 688 220 700 Q210 688 220 670 Z" fill="#fef08a" />
    <ellipse cx="320" cy="715" rx="22" ry="8" /><path d="M320 680 Q330 698 320 710 Q310 698 320 680 Z" fill="#fef08a" />
    <ellipse cx="880" cy="715" rx="22" ry="8" /><path d="M880 680 Q890 698 880 710 Q870 698 880 680 Z" fill="#fef08a" />
    <ellipse cx="980" cy="705" rx="22" ry="8" /><path d="M980 670 Q990 688 980 700 Q970 688 980 670 Z" fill="#fef08a" />
  </g>
  <!-- Falling Petals -->
  <g fill="#fda4af" opacity="0.85">
    <ellipse cx="420" cy="240" rx="7" ry="4" transform="rotate(25 420 240)" />
    <ellipse cx="540" cy="210" rx="8" ry="4" transform="rotate(-15 540 210)" />
    <ellipse cx="660" cy="225" rx="7" ry="4" transform="rotate(40 660 225)" />
    <ellipse cx="770" cy="260" rx="8" ry="4" transform="rotate(-30 770 260)" />
    <ellipse cx="595" cy="310" rx="7" ry="4" transform="rotate(15 595 310)" />
  </g>
  <rect x="24" y="24" width="1152" height="752" rx="18" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.6" />
</svg>
</body></html>
""",
    "jyotirlinga-shrine.png": HTML_COMMON_HEAD + """
<svg viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="sanctum" cx="50%" cy="48%" r="65%">
      <stop offset="0%" stop-color="#7c3e12" />
      <stop offset="45%" stop-color="#2c160b" />
      <stop offset="100%" stop-color="#0d0705" />
    </radialGradient>
    <radialGradient id="pillarLight" cx="50%" cy="40%" r="48%">
      <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.95" />
      <stop offset="35%" stop-color="#fbbf24" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#92400e" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3f3f46" />
      <stop offset="50%" stop-color="#18181b" />
      <stop offset="100%" stop-color="#09090b" />
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef3c7" />
      <stop offset="50%" stop-color="#d97706" />
      <stop offset="100%" stop-color="#78350f" />
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#sanctum)" />
  <!-- Temple Stone Pillars -->
  <rect x="90" y="60" width="95" height="700" fill="#1c110a" stroke="#573114" stroke-width="2" />
  <rect x="1015" y="60" width="95" height="700" fill="#1c110a" stroke="#573114" stroke-width="2" />
  <rect x="240" y="90" width="70" height="660" fill="#150d08" opacity="0.8" />
  <rect x="890" y="90" width="70" height="660" fill="#150d08" opacity="0.8" />
  <!-- Temple Bell Hanging Top -->
  <line x1="600" y1="0" x2="600" y2="115" stroke="url(#gold)" stroke-width="4" />
  <path d="M565 115 Q600 95 635 115 L650 165 L550 165 Z" fill="url(#gold)" />
  <circle cx="600" cy="172" r="8" fill="#fef08a" />
  <!-- Radiant Jyotirlinga Aura -->
  <circle cx="600" cy="400" r="270" fill="url(#pillarLight)" />
  <circle cx="600" cy="400" r="200" fill="none" stroke="url(#gold)" stroke-width="1.5" opacity="0.5" stroke-dasharray="5 5" />
  <!-- Shiva Linga & Peetham -->
  <g transform="translate(600,490)">
    <!-- Peetham Base -->
    <ellipse cx="0" cy="120" rx="220" ry="42" fill="#27272a" stroke="url(#gold)" stroke-width="2" />
    <rect x="-150" y="45" width="300" height="75" rx="24" fill="url(#stone)" stroke="#52525b" stroke-width="2" />
    <ellipse cx="0" cy="45" rx="170" ry="30" fill="#27272a" stroke="url(#gold)" stroke-width="2" />
    <!-- Vertical Lingam -->
    <path d="M-72 45 L-72 -145 A72 72 0 0 1 72 -145 L72 45 Z" fill="url(#stone)" stroke="#52525b" stroke-width="2" />
    <!-- Tripundra (3 sacred ash lines) + Kumkum tilak -->
    <path d="M-46 -115 Q0 -106 46 -115" stroke="#f8fafc" stroke-width="5" fill="none" stroke-linecap="round" />
    <path d="M-48 -100 Q0 -91 48 -100" stroke="#f8fafc" stroke-width="5" fill="none" stroke-linecap="round" />
    <path d="M-46 -85 Q0 -76 46 -85" stroke="#f8fafc" stroke-width="5" fill="none" stroke-linecap="round" />
    <circle cx="0" cy="-100" r="8" fill="#ef4444" />
    <!-- Fresh Green Bilva Leaves resting on top -->
    <g transform="translate(0,-212)">
      <ellipse cx="0" cy="-12" rx="14" ry="22" fill="#22c55e" />
      <ellipse cx="-18" cy="4" rx="18" ry="11" fill="#16a34a" transform="rotate(-25 -18 4)" />
      <ellipse cx="18" cy="4" rx="18" ry="11" fill="#16a34a" transform="rotate(25 18 4)" />
      <circle cx="0" cy="8" r="7" fill="#fef08a" />
    </g>
    <!-- Marigold & Jasmine Garland draped around Lingam -->
    <path d="M-74 10 Q0 42 74 10" fill="none" stroke="#f59e0b" stroke-width="11" stroke-dasharray="10 4" />
  </g>
  <!-- Brass Oil Lamps (Diyas) flanking the Lingam -->
  <g>
    <rect x="295" y="545" width="12" height="125" fill="url(#gold)" />
    <ellipse cx="301" cy="542" rx="34" ry="10" fill="url(#gold)" />
    <path d="M301 495 Q316 520 301 540 Q286 520 301 495 Z" fill="#fef08a" />
    <rect x="893" y="545" width="12" height="125" fill="url(#gold)" />
    <ellipse cx="899" cy="542" rx="34" ry="10" fill="url(#gold)" />
    <path d="M899 495 Q914 520 899 540 Q884 520 899 495 Z" fill="#fef08a" />
  </g>
  <rect x="24" y="24" width="1152" height="752" rx="18" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.6" />
</svg>
</body></html>
""",
    "shiva-family.png": HTML_COMMON_HEAD + """
<svg viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e295b" />
      <stop offset="45%" stop-color="#7c3a58" />
      <stop offset="80%" stop-color="#f6ad55" />
      <stop offset="100%" stop-color="#fde68a" />
    </linearGradient>
    <radialGradient id="sunrise" cx="50%" cy="62%" r="48%">
      <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.95" />
      <stop offset="40%" stop-color="#fbbf24" stop-opacity="0.55" />
      <stop offset="100%" stop-color="#fbbf24" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef3c7" />
      <stop offset="100%" stop-color="#b45309" />
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#dawnSky)" />
  <circle cx="600" cy="480" r="340" fill="url(#sunrise)" />
  <!-- Kailash Sunrise Mountains -->
  <path d="M0 540 L180 350 L360 460 L600 210 L840 450 L1020 340 L1200 540 L1200 800 L0 800 Z" fill="#312042" opacity="0.7" />
  <path d="M0 610 L260 520 L520 580 L840 500 L1200 610 L1200 800 L0 800 Z" fill="#1b1429" />
  <!-- Lotus Lake Reflection -->
  <rect x="0" y="655" width="1200" height="145" fill="#172554" opacity="0.82" />
  <ellipse cx="600" cy="685" rx="220" ry="22" fill="#fbbf24" opacity="0.35" />
  <!-- Warm Family Silhouettes on Terrace: Nandi, Shiva, Parvati, Ganesha, Kartikeya -->
  <g fill="#140c1c" transform="translate(0, 20)">
    <!-- Nandi on Left -->
    <ellipse cx="265" cy="595" rx="68" ry="38" />
    <circle cx="215" cy="560" r="24" />
    <path d="M202 542 Q192 520 208 525" stroke="#140c1c" stroke-width="6" fill="none" />
    <path d="M225 542 Q235 520 219 525" stroke="#140c1c" stroke-width="6" fill="none" />
    <!-- Lord Shiva -->
    <ellipse cx="475" cy="415" rx="22" ry="26" />
    <path d="M462 400 A12 12 0 1 0 474 388 A9 9 0 1 1 462 400 Z" fill="#fef08a" />
    <circle cx="475" cy="458" r="28" />
    <path d="M425 495 Q475 475 525 495 L560 635 L390 635 Z" />
    <!-- Goddess Parvati -->
    <circle cx="670" cy="472" r="25" />
    <path d="M625 505 Q670 488 715 505 L742 635 L598 635 Z" />
    <!-- Young Ganesha Seated warmly between them -->
    <circle cx="575" cy="535" r="22" />
    <path d="M575 542 Q595 562 580 578" stroke="#140c1c" stroke-width="11" stroke-linecap="round" fill="none" />
    <ellipse cx="575" cy="595" rx="34" ry="38" />
    <!-- Young Kartikeya with Vel & Peacock on Right -->
    <circle cx="825" cy="515" r="20" />
    <path d="M792 542 Q825 528 858 542 L872 635 L778 635 Z" />
    <line x1="885" y1="450" x2="885" y2="635" stroke="url(#gold)" stroke-width="4" />
    <polygon points="885,432 895,454 875,454" fill="url(#gold)" />
  </g>
  <!-- Sacred Golden Frame -->
  <rect x="24" y="24" width="1152" height="752" rx="18" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.65" />
</svg>
</body></html>
""",
}

def render_svg_artworks() -> None:
    browser = find_browser()
    for filename, html in ARTWORKS.items():
        html_path = TMP_DIR / f"{filename}.html"
        out_path = IMG_DIR / filename
        html_path.write_text(html, encoding="utf-8")
        cmd = [
            browser,
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            f"--screenshot={out_path}",
            "--window-size=1200,800",
            html_path.as_uri(),
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print("Rendered", filename, out_path.exists())

if __name__ == "__main__":
    convert_ai_paintings()
    render_svg_artworks()
