"""Image helpers shared by the v3 ingest scripts (numpy + scipy + PIL)."""
import numpy as np
from PIL import Image
from scipy import ndimage


def load_rgba(path):
    with Image.open(path) as im:
        return np.asarray(im.convert("RGBA")).astype(np.float32).copy()


def detect_bg(rgb):
    corners = np.concatenate([rgb[:20, :20].reshape(-1, 3), rgb[:20, -20:].reshape(-1, 3),
                              rgb[-20:, :20].reshape(-1, 3), rgb[-20:, -20:].reshape(-1, 3)])
    return np.median(corners, axis=0)


def key_alpha(rgba):
    """Return (rgba with usable alpha, 'alpha'|'keyed', bg or None).
    Real alpha is used when more than 1 % of pixels are not opaque; otherwise the
    flat background (median of the corners) is keyed out and edges despilled."""
    rgba = rgba.copy()
    a = rgba[..., 3]
    if (a < 250).mean() > 0.01:
        return rgba, "alpha", None
    rgb = rgba[..., :3]
    bg = detect_bg(rgb)
    dist = np.sqrt(((rgb - bg) ** 2).sum(-1))
    alpha = np.clip((dist - 60.0) / 50.0, 0.0, 1.0)
    # despill only the rim next to the keyed area, so purple or pink clothing survives
    rim = ndimage.binary_dilation(alpha < 0.5, iterations=3) & (alpha > 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    if bg[0] > 170 and bg[2] > 170 and bg[1] < 110:      # magenta
        rgb[..., 0] = np.where(rim, np.minimum(r, g + 40), r)
        rgb[..., 2] = np.where(rim, np.minimum(b, g + 40), b)
    elif bg[1] > 170 and bg[0] < 110 and bg[2] < 110:    # green
        rgb[..., 1] = np.where(rim, np.minimum(g, np.maximum(r, b) + 20), g)
    alpha = ndimage.grey_erosion(alpha, size=(3, 3))
    alpha = ndimage.gaussian_filter(alpha, 0.6)
    rgba[..., 3] = alpha * 255.0
    return rgba, "keyed", bg


def unspark(rgb):
    """Paint out the generator's translucent sparkle mark (two known spots near the bottom-right corner, by canvas size) where it lies over a key colour."""
    h, w = rgb.shape[:2]
    yy, xx = np.mgrid[:h, :w]
    disc = np.any([(xx - x * w) ** 2 + (yy - y * h) ** 2 < (0.04 * w) ** 2 for x, y in ((0.875, 0.832), (0.945, 0.945))], axis=0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    keyish = np.maximum(np.minimum(r, b) - g, np.minimum(g, b) - r) > 40
    rgb[disc & keyish] = (255, 0, 255)
    return rgb


def drop_specks(rgba, min_frac=0.002):
    """Zero out connected components smaller than min_frac of the largest."""
    mask = rgba[..., 3] > 25
    lab, n = ndimage.label(mask)
    if n == 0:
        return rgba
    areas = np.bincount(lab.ravel())
    areas[0] = 0
    keep = areas >= areas.max() * min_frac
    keep[0] = False
    grown = ndimage.binary_dilation(keep[lab], iterations=2)     # keep soft edges of kept parts
    rgba = rgba.copy()
    rgba[..., 3] = np.where(grown, rgba[..., 3], 0)
    return rgba


def bbox(alpha, thr=25):
    ys, xs = np.nonzero(alpha > thr)
    if len(xs) == 0:
        raise ValueError("image is empty after keying (is the background really flat?)")
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def resize_rgba(rgba, size):
    """Lanczos resize with premultiplied alpha (no colour fringes)."""
    a = rgba[..., 3:4] / 255.0
    pre = np.concatenate([rgba[..., :3] * a, rgba[..., 3:4]], axis=-1)
    chans = [np.asarray(Image.fromarray(pre[..., i].astype(np.float32), "F").resize(size, Image.LANCZOS)) for i in range(4)]
    out = np.stack(chans, axis=-1)
    alpha = np.clip(out[..., 3:4], 0, 255)
    rgb = np.where(alpha > 0.5, out[..., :3] / np.maximum(alpha / 255.0, 1e-4), 0)
    return np.concatenate([np.clip(rgb, 0, 255), alpha], axis=-1)


def trim_resize(rgba, long_side, pad=16):
    """Trim to the alpha bbox, pad, scale the long side to long_side.
    Returns (image, scale, x0, y0) so source coords map as (p - (x0, y0)) * scale."""
    x0, y0, x1, y1 = bbox(rgba[..., 3])
    h, w = rgba.shape[:2]
    scale = long_side / max(x1 - x0 + 2 * pad, y1 - y0 + 2 * pad)
    spad = pad / scale if scale < 1 else pad
    scale = long_side / (max(x1 - x0, y1 - y0) + 2 * spad)
    cx0, cy0 = x0 - spad, y0 - spad
    W, H = int(round((x1 - x0) + 2 * spad)), int(round((y1 - y0) + 2 * spad))
    canvas = np.zeros((H, W, 4), np.float32)
    ox, oy = int(round(cx0)), int(round(cy0))
    sx0, sy0 = max(0, ox), max(0, oy)
    sx1, sy1 = min(w, ox + W), min(h, oy + H)
    canvas[sy0 - oy:sy1 - oy, sx0 - ox:sx1 - ox] = rgba[sy0:sy1, sx0:sx1]
    size = (max(1, int(round(W * scale))), max(1, int(round(H * scale))))
    return resize_rgba(canvas, size), size[0] / W, ox, oy


def bleed_edges(rgba, iterations=8):
    """Push edge colours into the transparent area so mipmaps do not fringe."""
    out = rgba.copy()
    solid = out[..., 3] > 128
    if not solid.any() or solid.all():
        return out
    dist, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    near = (~solid) & (dist <= iterations) & (out[..., 3] < 8)
    out[..., :3][near] = out[..., :3][iy[near], ix[near]]
    return out


def save_rgba(rgba, path):
    Image.fromarray(np.clip(bleed_edges(rgba) + 0.5, 0, 255).astype(np.uint8), "RGBA").save(path, optimize=True)


def luma(rgb):
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]


# ---------------------------------------------------------------- head circle
def _circle3(p1, p2, p3):
    ax, ay = p1
    bx, by = p2
    cx, cy = p3
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    if abs(d) < 1e-6:
        return None
    ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d
    uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d
    return ux, uy, float(np.hypot(ax - ux, ay - uy))


def _fit_ls(pts):
    x, y = pts[:, 0], pts[:, 1]
    A = np.c_[2 * x, 2 * y, np.ones(len(x))]
    b = x * x + y * y
    sol, *_ = np.linalg.lstsq(A, b, rcond=None)
    cx, cy = sol[0], sol[1]
    return float(cx), float(cy), float(np.sqrt(max(sol[2] + cx * cx + cy * cy, 0)))


def find_head(rgba, seed=7):
    """Fit the head circle to the white face area. A fitted circle (not the area
    of the white blob) stays correct when a hat or hair covers the top of the
    head. Returns (cx, cy, r) in pixels of rgba, or None."""
    h, w = rgba.shape[:2]
    rgb, a = rgba[..., :3], rgba[..., 3]
    white = (rgb.min(-1) > 205) & ((rgb.max(-1) - rgb.min(-1)) < 34) & (a > 200)
    white = ndimage.binary_opening(white, iterations=2)
    lab, n = ndimage.label(white)
    if n == 0:
        return None
    ys_all, _ = np.nonzero(a > 128)
    top, bottom = ys_all.min(), ys_all.max()
    limit = top + 0.58 * (bottom - top)
    comps = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        m = lab[sl] == i
        area = int(m.sum())
        cy = sl[0].start + np.nonzero(m)[0].mean()
        if cy <= limit and area > 0.004 * w * w:
            comps.append((area, i))
    if not comps:
        return None
    rng = np.random.default_rng(seed)
    rmin, rmax = 0.07 * w, 0.36 * w  # v4.1 heads are smaller
    best = None
    for area, i in sorted(comps, reverse=True)[:4]:
        m = lab == i
        m = ndimage.binary_fill_holes(m)
        edge = m & ~ndimage.binary_erosion(m)
        ey, ex = np.nonzero(edge)
        if len(ex) < 40:
            continue
        pts = np.c_[ex, ey].astype(np.float64)
        sample = pts[rng.choice(len(pts), size=min(len(pts), 900), replace=False)]
        for _ in range(600):
            c = _circle3(*sample[rng.choice(len(sample), 3, replace=False)])
            if c is None or not (rmin <= c[2] <= rmax):
                continue
            d = np.abs(np.hypot(sample[:, 0] - c[0], sample[:, 1] - c[1]) - c[2])
            inl = d < 2.0
            if inl.sum() < 12:
                continue
            ang = np.arctan2(sample[inl, 1] - c[1], sample[inl, 0] - c[0])
            coverage = len(np.unique(((ang + np.pi) / (2 * np.pi) * 36).astype(int))) / 36.0
            # the circle must hold the white region it came from
            inside = (np.hypot(pts[:, 0] - c[0], pts[:, 1] - c[1]) <= c[2] + 3).mean()
            score = coverage * inside ** 2 * c[2] ** 0.5
            if best is None or score > best[0]:
                best = (score, c, pts, coverage)
        if best is not None and best[3] > 0.45:
            break
    if best is None:
        return None
    _, c, pts, _ = best
    for _ in range(3):
        d = np.abs(np.hypot(pts[:, 0] - c[0], pts[:, 1] - c[1]) - c[2])
        inl = pts[d < 2.5]
        if len(inl) < 12:
            break
        c = _fit_ls(inl)
    return c


def sack_head(rgba):
    """Head circle for a sack-mask card: from the top of the figure to its neck
    (the narrowest row between 25 % and 55 % of the height)."""
    a = rgba[..., 3] > 128
    x0, y0, x1, y1 = bbox(rgba[..., 3], 128)
    widths = a.sum(1)
    lo, hi = int(y0 + 0.25 * (y1 - y0)), int(y0 + 0.55 * (y1 - y0))
    neck = lo + int(np.argmin(ndimage.uniform_filter1d(widths[lo:hi].astype(float), 5)))
    r = (neck - y0) / 2.0
    xs = np.nonzero(a[int(y0 + r)])[0]
    cx = float((xs.min() + xs.max()) / 2) if len(xs) else (x0 + x1) / 2
    return cx, y0 + r, r


def outline_ratio(rgba, head):
    """Median dark-ring width around the head divided by the head diameter."""
    cx, cy, r = head
    lum = luma(rgba[..., :3])
    a = rgba[..., 3]
    h, w = lum.shape
    widths = []
    for k in range(16):
        th = 2 * np.pi * k / 16
        ts = np.arange(0.82 * r, 1.3 * r, 0.5)
        xs = np.clip((cx + ts * np.cos(th)).astype(int), 0, w - 1)
        ys = np.clip((cy + ts * np.sin(th)).astype(int), 0, h - 1)
        dark = (lum[ys, xs] < 80) & (a[ys, xs] > 160)
        idx = np.nonzero(dark)[0]
        if len(idx) == 0 or ts[idx[0]] > 1.12 * r:
            continue
        run = idx[0]
        while run + 1 < len(dark) and dark[run + 1]:
            run += 1
        width = (run - idx[0] + 1) * 0.5
        if width < 0.2 * r:                      # wider means a hat or hair, not the outline
            widths.append(width)
    if len(widths) < 4:
        return None
    return float(np.median(widths) / (2 * r))
