"""Buat thumbnail galeri template dari tampilan HP halaman demo (jalankan ulang setelah isi demo/foto berubah).
Pakai: python3 tools/shot_template.py   (server lokal dijalankan otomatis)"""
import http.server, socketserver, threading, functools
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT)); h.log_message = lambda *a, **k: None
srv = socketserver.TCPServer(('127.0.0.1', 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 760}, device_scale_factor=2)
    pg.goto(f'http://127.0.0.1:{port}/template/jastip.html'); pg.wait_for_timeout(1200)
    pg.screenshot(path=str(ROOT / 'assets/img/template/jastip-thumb.png'))
    b.close()
from PIL import Image
im = Image.open(ROOT / 'assets/img/template/jastip-thumb.png').convert('RGB')
im.save(ROOT / 'assets/img/template/jastip-thumb.webp', 'WEBP', quality=82, method=6)
(ROOT / 'assets/img/template/jastip-thumb.png').rename(Path('/tmp/jastip-thumb.png'))
print('ok', im.size)
