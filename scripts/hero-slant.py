# Hero background with straight slanted dividers: navy text zone on the left, then N photo strips.
import sys, json, math
from PIL import Image, ImageDraw, ImageEnhance
W, H = 1920, 900
NAVY = (12, 19, 34)
def cover(im, w, h, cx=0.5, cy=0.5):
    r = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x = int((im.width - w) * cx); y = int((im.height - h) * cy)
    return im.crop((x, y, x + w, y + h))
def warm(im, k=0.05):
    r, g, b = im.split()
    return Image.merge('RGB', (r.point(lambda v: min(255, int(v * (1 + k)))), g, b.point(lambda v: int(v * (1 - k)))))
def build(specs, out, gap_color, angle=9, start=760, gap=6):
    dx = math.tan(math.radians(angle)) * H   # horizontal shift from top to bottom
    n = len(specs)
    # boundaries measured at mid-height; strip i spans [b[i], b[i+1]]
    b = [start + i * (W + dx / 2 - start) / n for i in range(n + 1)]
    canvas = Image.new('RGB', (W, H), gap_color)
    for i, (p, cx, cy) in enumerate(specs):
        x0 = b[i] - dx / 2; x1 = b[i + 1] + dx / 2   # bounding box of the slanted strip
        bw = int(x1 - x0) + 2
        im = warm(ImageEnhance.Color(cover(Image.open(p).convert('RGB'), bw, H, cx, cy)).enhance(1.04))
        m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
        g = gap / 2 if i > 0 else 0
        g2 = gap / 2 if i < n - 1 else 0
        # top edge is shifted right by dx/2, bottom edge left by dx/2 (lines lean like "/")
        poly = [(b[i] + dx / 2 + g, 0), (b[i + 1] + dx / 2 - g2, 0), (b[i + 1] - dx / 2 - g2, H), (b[i] - dx / 2 + g, H)]
        d.polygon(poly, fill=255)
        layer = Image.new('RGB', (W, H)); layer.paste(im, (int(x0), 0))
        canvas.paste(layer, (0, 0), m)
    # navy text zone with the same slant
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    d.polygon([(0, 0), (b[0] + dx / 2 - gap / 2, 0), (b[0] - dx / 2 - gap / 2, H), (0, H)], fill=255)
    canvas.paste(Image.new('RGB', (W, H), NAVY), (0, 0), m)
    canvas.save(out, quality=86, optimize=True, progressive=True)
if __name__ == '__main__':
    specs = json.loads(sys.argv[1]); gc = tuple(json.loads(sys.argv[3]))
    build(specs, sys.argv[2], gc, start=int(sys.argv[4]) if len(sys.argv) > 4 else 760)
