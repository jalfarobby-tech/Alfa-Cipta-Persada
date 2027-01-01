"""PNG hasil render `room.py ... masuk` -> webp lapisan adegan, sekaligus menutup celah tipis di muka.png.
Pakai: python3 tools/kafe/lapisan.py FOLDER_POTRET FOLDER_LANDSCAPE"""
import sys
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'assets/template/kafe/img'


def tutup_celah(im, maks=10):
    px, (w, h) = im.load(), im.size
    for x in range(w):
        y = h // 2
        while y < h:
            if px[x, y][3] < 250:
                s = y
                while y < h and px[x, y][3] < 250:
                    y += 1
                if y - s <= maks and s >= 2 and y + 1 < h:
                    a, b = px[x, s - 2], px[x, y + 1]
                    if a[3] >= 250 and b[3] >= 250:
                        for i in range(s - 1, y + 1):
                            t = (i - s + 2) / (y - s + 3)
                            px[x, i] = tuple(round(a[c] * (1 - t) + b[c] * t) for c in range(4))
            y += 1


for ori, folder in zip('pl', sys.argv[1:3]):
    for nama in ('muka', 'pintu', 'dalam'):
        im = Image.open(Path(folder) / f'{nama}.png').convert('RGB' if nama == 'dalam' else 'RGBA')
        if nama == 'muka':
            tutup_celah(im)
        im.save(OUT / f'masuk_{ori}_{nama}.webp', quality=84, method=6)
