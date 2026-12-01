"""Optimiza as imagens do site sem mudar nomes nem formatos.

- JPEG: corrige a orientação (EXIF), limita a 1920 px no lado maior e grava
  com qualidade 80 progressiva, sem metadados.
- PNG: limita a 1920 px no lado maior e grava optimizado (mantém transparência).
- Só substitui o ficheiro se o resultado for mais pequeno.

Uso (a partir da raiz do repositório):
    python tools/optimize_images.py frontend/assets/Imagens
    python tools/optimize_images.py frontend/assets/Imagens --dry-run
"""
import argparse
import io
import os
import sys

from PIL import Image, ImageOps

MAX_SIDE = 1920
MIN_BYTES = 300 * 1024  # ficheiros mais pequenos já estão bem
JPEG_QUALITY = 80


def optimise(path):
    ext = os.path.splitext(path)[1].lower()
    before = os.path.getsize(path)
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im)
        im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        buf = io.BytesIO()
        if ext in ('.jpg', '.jpeg'):
            if im.mode != 'RGB':
                im = im.convert('RGB')
            im.save(buf, 'JPEG', quality=JPEG_QUALITY, optimize=True, progressive=True)
        else:
            im.save(buf, 'PNG', optimize=True)
    data = buf.getvalue()
    return before, data


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    ap = argparse.ArgumentParser()
    ap.add_argument('folder')
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()

    total_before = total_after = changed = 0
    for root, _, files in os.walk(args.folder):
        for name in files:
            if os.path.splitext(name)[1].lower() not in ('.jpg', '.jpeg', '.png'):
                continue
            path = os.path.join(root, name)
            if os.path.getsize(path) < MIN_BYTES:
                continue
            try:
                before, data = optimise(path)
            except Exception as exc:  # ficheiro corrompido ou formato estranho
                print(f'IGNORADO {path}: {exc}', file=sys.stderr)
                continue
            after = len(data)
            # Exigir pelo menos 20 % de ganho evita recomprimir repetidamente
            # imagens já optimizadas (cada nova gravação JPEG perde qualidade).
            if after > before * 0.8:
                continue
            total_before += before
            total_after += after
            changed += 1
            if not args.dry_run:
                with open(path, 'wb') as fh:
                    fh.write(data)
            print(f'{before / 1048576:7.1f} MB -> {after / 1048576:6.2f} MB  {path}')

    print(f'\n{changed} ficheiros: {total_before / 1048576:.1f} MB -> {total_after / 1048576:.1f} MB')


if __name__ == '__main__':
    main()
