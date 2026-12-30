#!/usr/bin/env python3
"""Gabungkan demo kafe jadi satu file HTML (CSS, JS, font, gambar di dalamnya).
Pakai: python3 tools/kafe/satu_file.py hasil.html"""
import base64, json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parents[2]
asset = root / 'assets/template/kafe'
site = 'https://alfacipta.my.id/'

def uri(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode()

html = (root / 'template/kafe.html').read_text()
css = (asset / 'kafe.css').read_text()
css = re.sub(r'url\((fonts/[^)]+)\)', lambda m: f'url({uri(asset / m[1], "font/woff2")})', css)
js = (asset / 'kafe.js').read_text()

# tiap gambar disimpan sekali saja, lalu dipasang ke semua <img> yang memakainya
imgs = {p.stem: uri(p, 'image/webp') for p in sorted((asset / 'img').glob('*.webp'))}
html = re.sub(r'src="\.\./assets/template/kafe/img/(\w+)\.webp"', r'data-img="\1"', html)
loader = ('const GAMBAR = ' + json.dumps(imgs) + ';\n'
          'document.querySelectorAll("img[data-img]").forEach((i) => { i.src = GAMBAR[i.dataset.img]; });\n')

html = re.sub(r'<link rel="(icon|preload)"[^>]*>\n', '', html)
html = html.replace('<link rel="stylesheet" href="../assets/template/kafe/kafe.css">', f'<style>\n{css}</style>')
html = html.replace('href="./"', f'href="{site}template/"')
html = html.replace('<script src="../assets/template/kafe/kafe.js" defer></script>',
                    f'<script>\n{js}</script>\n<script>\n{loader}</script>')
pathlib.Path(sys.argv[1]).write_text(html)
