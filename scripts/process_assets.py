"""
Asset pipeline for the portfolio.

Input  (raw/):  portrait-src.png, p1..p5.png, macro.png
Output (src/assets/): portrait.webp (RGBA cut-out, B&W, rim tinted),
                      portrait-depth.png (depth map for the 3D relief),
                      macro-a.webp, macro-b.webp, project-1..5.webp

Run:  python3 scripts/process_assets.py   (needs Pillow, NumPy, SciPy)
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

RAW = "raw"
OUT = "src/assets"
os.makedirs(OUT, exist_ok=True)

ACCENT = np.array([1.0, 0.231, 0.188], dtype=np.float32)  # #ff3b30


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def cover(img, w, h):
    sw, sh = img.size
    s = max(w / sw, h / sh)
    nw, nh = int(round(sw * s)), int(round(sh * s))
    img = img.resize((nw, nh), Image.LANCZOS)
    l, t = (nw - w) // 2, (nh - h) // 2
    return img.crop((l, t, l + w, t + h))


def bw_curve(g, lift=0.0, contrast=0.55):
    g = np.clip((g - 0.03) / 0.93, 0, 1)
    s = g * g * (3 - 2 * g)
    g = (1 - contrast) * g + contrast * s
    return lift + (1 - lift) * g


# ---------------------------------------------------------------- portrait
src = Image.open(f"{RAW}/portrait-src.png").convert("RGB")
print("portrait source", src.size)
W, H = 1000, 1200
src_full = src
src = src.resize((W, H), Image.LANCZOS)
a = np.asarray(src).astype(np.float32) / 255.0

yy, xx = np.mgrid[0:H, 0:W]
u, v = xx / W, yy / H

# 1) model the (slightly graded) studio backdrop from the border pixels
sample = (v < 0.03) | ((u < 0.05) & (v < 0.62)) | ((u > 0.95) & (v < 0.62))
sx, sy = u[sample][::5], v[sample][::5]
A = np.stack([np.ones_like(sx), sx, sy, sx * sx, sx * sy, sy * sy], 1)
design = np.stack([np.ones_like(u), u, v, u * u, u * v, v * v], -1)
bg = np.zeros_like(a)
for c in range(3):
    coef, *_ = np.linalg.lstsq(A, a[..., c][sample][::5], rcond=None)
    bg[..., c] = design @ coef

d = np.sqrt(((a - bg) ** 2).sum(-1))
d = ndi.gaussian_filter(d, 0.6)

# 2) hard mask = everything not connected to the border background
fg_raw = d > 0.11
bg_lab, n = ndi.label(~fg_raw)
border = np.zeros_like(fg_raw)
border[0, :] = border[:, 0] = border[:, -1] = True
border[0:int(H * 0.6), :] |= False
touch = np.unique(bg_lab[border])
touch = touch[touch > 0]
bg_conn = np.isin(bg_lab, touch)
fg = ~bg_conn
# drop tiny specks, keep the main body
lab, n = ndi.label(fg)
sizes = ndi.sum(fg, lab, range(1, n + 1))
fg = lab == (1 + int(np.argmax(sizes)))
fg = ndi.binary_fill_holes(fg)

# 3) soft alpha: opaque inside, graded by colour distance on the rim
soft = smoothstep(0.04, 0.2, d)
inner = ndi.binary_erosion(fg, iterations=2)
near = ndi.binary_dilation(fg, iterations=4)
alpha = np.where(inner, 1.0, soft * near).astype(np.float32)
alpha = np.where(fg & ~inner, np.maximum(alpha, 0.55 * soft + 0.2), alpha)
alpha = ndi.gaussian_filter(alpha, 0.5)

# 4) colour decontamination: take colour from the nearest solid pixel
solid = alpha >= 0.93
_, idx = ndi.distance_transform_edt(~solid, return_indices=True)
col = a.copy()
need = alpha < 0.93
for c in range(3):
    col[..., c] = np.where(need, a[..., c][idx[0], idx[1]], a[..., c])

# 5) high-contrast black and white
gray = col @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
g = bw_curve(gray, lift=0.075, contrast=0.6)

# 6) crimson rim light on the outer left / top edges
ab = ndi.gaussian_filter(alpha, 4.0)
gy, gx = np.gradient(ab)
nx, ny = -gx, -gy  # outward normal
nl = np.sqrt(nx * nx + ny * ny) + 1e-6
nx, ny = nx / nl, ny / nl
light = np.array([-0.62, -0.78])  # towards upper left
facing = np.clip(nx * light[0] + ny * light[1], 0, 1) ** 1.2
din = ndi.distance_transform_edt(alpha > 0.5)
band = np.exp(-din / 9.0) * (alpha > 0.35)
rim = np.clip(band * facing * 1.1, 0, 1) * np.clip(ab * 1.4, 0, 1)
rgb = g[..., None] * (1 - 0.35 * rim[..., None]) + ACCENT * (0.4 + 0.5 * g[..., None]) * (0.62 * rim[..., None])

# keep a copy of alpha before fades for the depth map
alpha_body = alpha.copy()

# 7) soft fades: bottom into the ground, sides where the shoulders are cropped
fade_b = 1 - smoothstep(0.80, 0.995, v)
fade_x = smoothstep(0.0, 0.17, u) * (1 - smoothstep(0.83, 1.0, u))
fade_x = np.where(v > 0.55, fade_x, 1.0)
alpha_out = alpha * fade_b * fade_x
rgba = np.dstack([np.clip(rgb, 0, 1), alpha_out])
Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").save(
    f"{OUT}/portrait.webp", quality=90, alpha_quality=95, method=6
)

# 8) depth map: soft distance transform + face prior + luminance cue, blurred
m = alpha_body > 0.5
pad = 80
big = np.zeros((H + pad, W + 2 * pad), bool)
big[:H, pad:W + pad] = m
big[H:, :] = True
big[int(H * 0.62):, :pad] = True
big[int(H * 0.62):, W + pad:] = True
edt = ndi.distance_transform_edt(big)[:H, pad:W + pad]
dome = np.sqrt(np.clip(edt / 230.0, 0, 1))
face = np.exp(-(((u - 0.5) / 0.2) ** 2 + ((v - 0.42) / 0.24) ** 2))
lum = ndi.gaussian_filter(gray, 7)
lumc = np.clip((lum - 0.2) / 0.6, 0, 1)
shoulders = 1 - 0.5 * smoothstep(0.58, 0.9, v)
depth = (0.5 * dome + 0.34 * face + 0.16 * lumc) * shoulders
depth = ndi.gaussian_filter(depth, 7.0) * smoothstep(0.0, 0.1, ndi.gaussian_filter(alpha_body, 3))
depth = np.clip(depth / np.percentile(depth[m], 99.5), 0, 1)
Image.fromarray((depth * 255).astype(np.uint8), "L").resize((320, 384), Image.BICUBIC).save(
    f"{OUT}/portrait-depth.png", optimize=True
)

# preview on dark / crimson / light to check edges
prev = Image.new("RGB", (W * 3 // 2, H // 2))
for i, bgc in enumerate([(10, 10, 10), (255, 59, 48), (244, 244, 242)]):
    base = Image.new("RGB", (W, H), bgc)
    base.paste(Image.fromarray((rgba * 255).astype(np.uint8), "RGBA"), (0, 0), Image.fromarray((alpha_out * 255).astype(np.uint8)))
    prev.paste(base.resize((W // 2, H // 2), Image.LANCZOS), (i * W // 2, 0))
prev.save(f"{RAW}/preview.png")

# ----------------------------------------------------------- macro tiles
sw, sh = src_full.size
# macro A: eyes and brow from the original portrait, high contrast B&W
box = (int(sw * 0.22), int(sh * 0.2), int(sw * 0.8), int(sh * 0.2) + int(sw * 0.58 * 0.8))
ma = src_full.crop(box).convert("L")
ma = cover(ma, 1000, 800)
ga = np.asarray(ma).astype(np.float32) / 255
ga = bw_curve(ga, lift=0.0, contrast=0.85)
Image.fromarray((ga * 255).astype(np.uint8), "L").save(f"{OUT}/macro-a.webp", quality=84, method=6)

# macro B: keyboard / code macro
mb = cover(Image.open(f"{RAW}/macro.png").convert("L"), 1000, 800)
gb = bw_curve(np.asarray(mb).astype(np.float32) / 255, lift=0.0, contrast=0.8)
Image.fromarray((gb * 255).astype(np.uint8), "L").save(f"{OUT}/macro-b.webp", quality=84, method=6)

# ------------------------------------------------------ project visuals
for i in range(1, 6):
    im = cover(Image.open(f"{RAW}/p{i}.png").convert("RGB"), 1280, 800)
    im.save(f"{OUT}/project-{i}.webp", quality=80, method=6)

print("done")
for f in sorted(os.listdir(OUT)):
    print(f, os.path.getsize(f"{OUT}/{f}") // 1024, "KB")
