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
js = (asset / 'kafe.js').read_text().replace('</script', '<\\/script')

# gambar ditanam ke HTML, dan daftarnya dipasang sebelum React jalan
imgs = {p.stem: uri(p, 'image/webp') for p in sorted((asset / 'img').glob('*.webp'))}
html = re.sub(r'src="\.\./assets/template/kafe/img/(\w+)\.webp"', lambda m: f'src="{imgs[m[1]]}"', html)
imgs.update({f'walk-{p.parent.name}-{p.stem}': uri(p, 'image/webp') for p in (asset / 'img/masuk').glob('*/*.webp')})
html = re.sub(r'(src|srcSet|srcset)="\.\./assets/template/kafe/img/masuk/(\w)/(\d+)\.webp"', lambda m: f'{m[1]}="{imgs[f"walk-{m[2]}-{m[3]}"]}"', html)
loader = 'window.GAMBAR = ' + json.dumps(imgs) + ';\n'
html = re.sub(r'<link rel="(icon|preload)"[^>]*>\n?', '', html)
html = re.sub(r'<link rel="stylesheet" href="[^"]*kafe\.css[^"]*">', lambda m: f'<style>\n{css}</style>', html)
html = re.sub(r'<script src="[^"]*kafe\.js[^"]*" defer></script>\n?', '', html)
html = html.replace('href="./"', f'href="{site}template/"')
html = html.replace('</body>', f'<script>\n{loader}</script>\n<script>\n{js}</script>\n</body>')
pathlib.Path(sys.argv[1]).write_text(html)
