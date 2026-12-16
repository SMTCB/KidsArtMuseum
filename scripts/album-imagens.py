#!/usr/bin/env python3
"""FMB · ART: the printed album as one JPEG per page, for printers that take no PDF (Hofmann).

    python scripts/album-imagens.py <album> [formato]      formato in cm, default 21x28

Builds the album at that page size (scripts/album.js), then writes album/out/<album>/hofmann/:
00-capa.jpg, 01-pagina.jpg ... NN-contracapa.jpg, 300 dpi with 3 mm of bleed round each page.
Names and photo dates both run in page order, whichever the printer's editor sorts by.
Needs PyMuPDF and Pillow (pip install pymupdf pillow).
"""
import datetime, os, pathlib, shutil, subprocess, sys
import pymupdf
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) < 2:
    sys.exit("Uso: python scripts/album-imagens.py <album> [formato, ex. 21x28]")
album, formato = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "21x28"
subprocess.run(["node", str(root / "scripts" / "album.js"), album, "--formato", formato, "--so", "pdf"], cwd=root, check=True)
src = root / "album" / "out" / album / formato
out = root / "album" / "out" / album / "hofmann"
shutil.rmtree(out, ignore_errors=True)
out.mkdir(parents=True)

# (page, clip, name): the back cover is the left panel of the open cover
width = (float(formato.split("x")[0].replace(",", ".")) * 10 + 6) * 72 / 25.4
inside = pymupdf.open(src / "miolo.pdf")
front, spread = pymupdf.open(src / "capa.pdf"), pymupdf.open(src / "capa-aberta.pdf")
sheets = [(front[0], None, "capa")] + [(p, None, "pagina") for p in inside] + \
         [(spread[0], pymupdf.Rect(0, 0, width, spread[0].rect.height), "contracapa")]
start = datetime.datetime.now().replace(microsecond=0) - datetime.timedelta(minutes=len(sheets))
for i, (page, clip, name) in enumerate(sheets):
    pix = page.get_pixmap(dpi=300, clip=clip)
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    when = start + datetime.timedelta(minutes=i)
    exif = Image.Exif()
    exif[306] = when.strftime("%Y:%m:%d %H:%M:%S")
    exif.get_ifd(0x8769)[36867] = exif[306]
    file = out / f"{i:02d}-{name}.jpg"
    img.save(file, quality=93, subsampling=0, dpi=(300, 300), exif=exif)
    os.utime(file, (when.timestamp(), when.timestamp()))
print(f"\n{len(sheets)} imagens em {out.relative_to(root)} ({img.width} x {img.height} px)")
