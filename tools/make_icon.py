"""Regenerate KARDS Mini icon (Pillow). Saves build/icon.ico and build/icon.png."""
from PIL import Image, ImageDraw, ImageFont
import os

OUT_DIR = r"D:\my_know\游戏\kards-desktop\build"
os.makedirs(OUT_DIR, exist_ok=True)

SIZE = 256
img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)

radius = 40
bg_color = (28, 35, 56, 255)
border_color = (212, 175, 55, 255)
draw.rounded_rectangle((2, 2, SIZE - 3, SIZE - 3), radius=radius, fill=bg_color, outline=border_color, width=4)
draw.rounded_rectangle((24, 24, SIZE - 25, SIZE - 25), radius=24, outline=(90, 110, 160, 200), width=2)

try:
    font = ImageFont.truetype("seguisb.ttf", 150)
except Exception:
    try:
        font = ImageFont.truetype("arialbd.ttf", 150)
    except Exception:
        font = ImageFont.load_default()
text = "K"
bbox = draw.textbbox((0, 0), text, font=font)
tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
draw.text(((SIZE - tw) / 2 - bbox[0], (SIZE - th) / 2 - bbox[1] - 6), text, fill=(212, 175, 55, 255), font=font)

draw.polygon([(SIZE - 56, SIZE - 60), (SIZE - 46, SIZE - 70), (SIZE - 36, SIZE - 60),
              (SIZE - 41, SIZE - 56), (SIZE - 51, SIZE - 56)], fill=(220, 220, 220, 255))
draw.polygon([(SIZE - 46, SIZE - 50), (SIZE - 40, SIZE - 50), (SIZE - 43, SIZE - 44)], fill=(220, 220, 220, 255))

img.save(os.path.join(OUT_DIR, "icon.png"), "PNG")
img.save(os.path.join(OUT_DIR, "icon.ico"), sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print("icon written to", OUT_DIR)
