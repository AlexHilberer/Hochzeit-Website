"""Pre-render the filter-heavy SVGs to WebP so browsers show them instantly.

Usage: python3 scripts/render-images.py src/images  (needs Firefox, Pillow and numpy)
Firefox screenshots have no alpha, so each image is shot on black and on white and the
alpha is recovered from the difference.
"""
import http.server, pathlib, subprocess, sys, tempfile, threading
import numpy as np
from PIL import Image

# name: (width, height, has_transparency) at twice the largest CSS size for sharp HiDPI output
IMAGES = {
    'wood': (2400, 1600, False),
    'flowers-corner': (800, 800, True),
    'vine-horizontal': (960, 200, True),
    'vine-vertical': (200, 960, True),
}
# Snap Firefox may only write below its own home directory.
WORK = pathlib.Path.home() / 'snap/firefox/common/render-images'


def shoot(port, name, width, height, background):
    """Screenshot the SVG on a named CSS colour; the name doubles as the file suffix."""
    page = WORK / f'{name}-{background}.html'
    page.write_text(f'<body style="margin:0;background:{background}"><img src="/{name}.svg" '
                    f'style="display:block;width:{width}px;height:{height}px"></body>')
    shot = WORK / f'{name}-{background}.png'
    subprocess.run(['firefox', '--headless', '-no-remote', '--profile', str(WORK / 'profile'),
                    '--window-size', f'{width},{height}', '--screenshot', str(shot),
                    f'http://localhost:{port}/{page.name}'], check=True, capture_output=True, timeout=120)
    return np.asarray(Image.open(shot).convert('RGB'), dtype=np.float64)[:height, :width]


def main(images_dir):
    images_dir = pathlib.Path(images_dir).resolve()
    WORK.mkdir(parents=True, exist_ok=True)
    (WORK / 'profile').mkdir(exist_ok=True)
    for svg in images_dir.glob('*.svg'):
        (WORK / svg.name).write_bytes(svg.read_bytes())
    handler = lambda *args: http.server.SimpleHTTPRequestHandler(*args, directory=str(WORK))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        for name, (width, height, has_alpha) in IMAGES.items():
            on_black = shoot(server.server_port, name, width, height, 'black')
            if has_alpha:
                on_white = shoot(server.server_port, name, width, height, 'white')
                alpha = np.clip(1 - (on_white - on_black).mean(axis=2) / 255, 0, 1)
                color = np.where(alpha[..., None] > 0, on_black / np.maximum(alpha[..., None], 1e-6), 0)
                pixels = np.dstack([np.clip(color, 0, 255), alpha * 255]).round().astype(np.uint8)
                image = Image.fromarray(pixels, 'RGBA')
            else:
                image = Image.fromarray(on_black.round().astype(np.uint8), 'RGB')
            target = images_dir / f'{name}.webp'
            image.save(target, 'WEBP', quality=82, method=6)
            print(f'{target.name}: {target.stat().st_size // 1024} KiB')
    finally:
        server.shutdown()
        subprocess.run(['rm', '-rf', str(WORK)], check=True)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'src/images')
