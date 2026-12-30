"""LiDARLab SVG drawing kit.

A small hand-rolled kit for the LiDARLab figures. Everything is plain SVG
primitives in the LiDARLab palette with deterministic (seeded) synthetic data:
no raster assets, external fonts, network access or AI image generation.

Rules the kit enforces so figures stay consistent and theme-aware:
- Only palette hex values are emitted; tints are made with opacity, never with
  blended colours. That lets the interactive figure view map colours onto the
  site's CSS variables.
- Labels are real <text> elements (selectable, searchable, clickable).
- Body text is >= 11.5 px at the native 960 x 560 canvas.
"""
from __future__ import annotations

import math
import random
from html import escape
from typing import Iterable, Sequence

W, H = 960, 560

# Palette (mirrors src/styles.css :root tokens)
BG = "#070c12"
SURFACE = "#0e1721"
SURFACE2 = "#13202c"
BORDER = "#223443"
BORDER2 = "#31495d"
TEXT = "#e2edf5"
MUTED = "#9fb3c4"
FAINT = "#7a90a3"
TEAL = "#2dd4bf"
TEAL2 = "#5eead4"
AMBER = "#f0b35a"
SKY = "#60a5fa"
VIOLET = "#a78bfa"
RED = "#fb7185"
ACCENT = TEAL
PALETTE = (TEAL, AMBER, SKY, VIOLET, RED)

# Legacy aliases kept for the older figure modules (cloud / perception / systems).
PANEL = SURFACE
PANEL2 = SURFACE2
GRID = BORDER
BLUE = SKY
GREEN = TEAL2
PINK = "#e58aa8"

FONT = "'IBM Plex Sans','Inter','Segoe UI',Roboto,Helvetica,Arial,sans-serif"
MONO = "'IBM Plex Mono','SFMono-Regular',Consolas,'DejaVu Sans Mono',monospace"

# Layout grid shared by every figure
ML = 28            # left / right margin
CW = W - 2 * ML    # content width (904)
TOP = 68           # first content row
BOTTOM = 534       # last content row

_NARROW = set("iljtfrI.,:;'`|!()[]{}/\\")
_WIDE = set("mwMW@")


def text_width(s: str, size: float, weight: int | str = 400, mono: bool = False) -> float:
    """Approximate rendered width in px (slightly conservative for IBM Plex Sans)."""
    if mono:
        return len(s) * size * 0.6
    w = 0.0
    for ch in s:
        if ch in _NARROW:
            f = 0.31
        elif ch in _WIDE:
            f = 0.86
        elif ch == " ":
            f = 0.27
        elif ch.isupper() or ch.isdigit():
            f = 0.65
        else:
            f = 0.55
        w += f
    if str(weight) in ("600", "650", "700", "bold") or weight in (600, 650, 700):
        w *= 1.04
    return w * size


def esc(s) -> str:
    return escape(str(s), quote=True)


def fmt(v: float) -> str:
    s = f"{v:.1f}"
    if s.endswith(".0"):
        s = s[:-2]
    return "0" if s == "-0" else s


def clamp(v, a, b):
    return max(a, min(b, v))


def lerp(a, b, t):
    return a + (b - a) * t


def smooth_path(pts: Sequence[tuple[float, float]]) -> str:
    """Catmull-Rom spline through pts as cubic Bezier path data."""
    if len(pts) < 2:
        return ""
    if len(pts) == 2:
        return f"M{fmt(pts[0][0])},{fmt(pts[0][1])} L{fmt(pts[1][0])},{fmt(pts[1][1])}"
    d = f"M{fmt(pts[0][0])},{fmt(pts[0][1])}"
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i > 0 else pts[0]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else pts[-1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{fmt(c1[0])},{fmt(c1[1])} {fmt(c2[0])},{fmt(c2[1])} {fmt(p2[0])},{fmt(p2[1])}"
    return d


def poly_path(pts: Sequence[tuple[float, float]], close=False) -> str:
    d = "M" + " L".join(f"{fmt(x)},{fmt(y)}" for x, y in pts)
    return d + (" Z" if close else "")


# --------------------------------------------------------------------------
# Synthetic LiDAR geometry helpers (bird's-eye view)
# --------------------------------------------------------------------------
def ray_box(ox, oy, dx, dy, cx, cy, yaw, a, b):
    """Entry distance of a ray into an oriented rectangle (half sizes a, b)."""
    c, s = math.cos(yaw), math.sin(yaw)
    lx, ly = (ox - cx) * c + (oy - cy) * s, -(ox - cx) * s + (oy - cy) * c
    ldx, ldy = dx * c + dy * s, -dx * s + dy * c
    tmin, tmax = -1e9, 1e9
    for p, d, e in ((lx, ldx, a), (ly, ldy, b)):
        if abs(d) < 1e-9:
            if abs(p) > e:
                return None
        else:
            t1, t2 = (-e - p) / d, (e - p) / d
            if t1 > t2:
                t1, t2 = t2, t1
            tmin, tmax = max(tmin, t1), min(tmax, t2)
            if tmin > tmax:
                return None
    return tmin if tmin > 0 else None


def ray_circle(ox, oy, dx, dy, cx, cy, r):
    fx, fy = ox - cx, oy - cy
    bq = 2 * (fx * dx + fy * dy)
    cq = fx * fx + fy * fy - r * r
    disc = bq * bq - 4 * cq
    if disc < 0:
        return None
    t = (-bq - math.sqrt(disc)) / 2
    return t if t > 0 else None


def elevations(n: int = 26, lo: float = -14.0, hi: float = 1.5, power: float = 1.9) -> list[float]:
    """Beam elevations concentrated towards the horizon, like a real multi-beam unit."""
    return [lo + (hi - lo) * ((i / (n - 1)) ** power) for i in range(n)]


def bev_cloud(
    objects: Sequence[dict],
    h: float = 1.9,
    els: Sequence[float] | None = None,
    fov: tuple[float, float] = (-62, 62),
    az_step: float = 0.45,
    rmax: float = 90.0,
    ground_level: float = 0.0,
    rng: random.Random | None = None,
) -> list[tuple[float, float, float, str]]:
    """Simulate a spinning LiDAR scan in bird's-eye view.

    Returns (x, y, intensity, kind) tuples. kind is "ground" or the object name.
    Objects are dicts: {name, kind: box|circle, cx, cy, yaw?, a?, b?, r?, height,
    intensity}.
    """
    rng = rng or random.Random(1)
    els = els if els is not None else elevations()
    out: list[tuple[float, float, float, str]] = []
    a0, a1 = fov
    naz = int((a1 - a0) / az_step)
    for el in els:
        if el >= 0:
            continue
        r_ground = (h - ground_level) / math.tan(math.radians(-el))
        for k in range(naz + 1):
            az = math.radians(a0 + k * az_step + rng.uniform(-0.05, 0.05))
            dx, dy = math.cos(az), math.sin(az)
            best_t, best_obj = None, None
            for obj in objects:
                if obj["kind"] == "box":
                    t = ray_box(0, 0, dx, dy, obj["cx"], obj["cy"], obj.get("yaw", 0.0), obj["a"], obj["b"])
                else:
                    t = ray_circle(0, 0, dx, dy, obj["cx"], obj["cy"], obj["r"])
                if t is None:
                    continue
                z = h - t * math.tan(math.radians(-el))
                if 0 <= z <= obj.get("height", 2.0) and (best_t is None or t < best_t):
                    best_t, best_obj = t, obj
            if best_obj is not None:
                if rng.random() < 0.96:
                    out.append((best_t * dx, best_t * dy, best_obj.get("intensity", 0.8) * rng.uniform(0.8, 1.0), best_obj["name"]))
                continue
            if r_ground <= rmax:
                if r_ground > 30 and rng.random() < 0.35 * (r_ground / rmax):
                    continue  # thin far rings a little to keep files compact
                inten = clamp(1.25 / (r_ground ** 0.55), 0.1, 0.75) * rng.uniform(0.75, 1.15)
                out.append((r_ground * dx, r_ground * dy, inten, "ground"))
    return out


class View:
    """Maps bird's-eye world metres (x forward, y left) to SVG pixels."""

    def __init__(self, ox: float, oy: float, scale: float, rot: float = 0.0):
        th = math.radians(rot)
        self.ox, self.oy, self.s = ox, oy, scale
        self.fx, self.fy = math.sin(th), -math.cos(th)
        self.lx, self.ly = -math.cos(th), -math.sin(th)

    def __call__(self, x: float, y: float) -> tuple[float, float]:
        return (self.ox + self.s * (x * self.fx + y * self.lx), self.oy + self.s * (x * self.fy + y * self.ly))


# --------------------------------------------------------------------------
class SVG:
    def __init__(self, title: str = "", eyebrow: str = "", w: int = W, h: int = H, footer: bool = True):
        # Backward compatibility: legacy modules call SVG(W, H, title, subtitle).
        if isinstance(title, (int, float)) and isinstance(eyebrow, (int, float)):
            old_w, old_h, old_title, old_sub = title, eyebrow, w, h
            title, eyebrow, w, h = old_title, old_sub, old_w, old_h
        self.w, self.h = w, h
        self.title = title
        self.eyebrow = eyebrow
        self.footer = footer
        self.parts: list[str] = []
        self.defs: list[str] = []
        self._keys: set[str] = set()

    # ----- low level -------------------------------------------------------
    def add(self, s: str):
        self.parts.append(s)

    def _def(self, key: str, markup: str):
        if key not in self._keys:
            self._keys.add(key)
            self.defs.append(markup)

    def lin_grad(self, key: str, stops: Sequence[tuple[float, str, float]], x1=0, y1=0, x2=0, y2=1, user=False):
        units = ' gradientUnits="userSpaceOnUse"' if user else ""
        body = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
        self._def(key, f'<linearGradient id="{key}" x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}"{units}>{body}</linearGradient>')
        return f"url(#{key})"

    def rad_grad(self, key: str, stops: Sequence[tuple[float, str, float]], cx=0.5, cy=0.5, r=0.5):
        body = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
        self._def(key, f'<radialGradient id="{key}" cx="{cx}" cy="{cy}" r="{r}">{body}</radialGradient>')
        return f"url(#{key})"

    def glow(self, color: str = TEAL, blur: float = 3.5):
        key = f"f-glow{int(blur * 10)}-{color[1:]}"
        self._def(key, f'<filter id="{key}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{blur}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
        return f"url(#{key})"

    def panel_fill(self):
        return self.lin_grad("g-panel", ((0, SURFACE2, 0.85), (1, SURFACE, 1)))

    def rect(self, x, y, w, h, fill=SURFACE, stroke="none", rx=10, sw=1.2, dash=None, opacity=1, stroke_op=1, fill_op=None):
        if fill_op is not None:
            opacity = fill_op
        d = f' stroke-dasharray="{dash}"' if dash else ""
        so = f' stroke-opacity="{stroke_op}"' if stroke_op != 1 else ""
        fo = f' fill-opacity="{opacity}"' if opacity != 1 else ""
        st = f' stroke="{stroke}" stroke-width="{sw}"{so}' if stroke != "none" else ""
        self.add(f'<rect x="{fmt(x)}" y="{fmt(y)}" width="{fmt(w)}" height="{fmt(h)}" rx="{rx}" fill="{fill}"{fo}{st}{d}/>')

    def circle(self, cx, cy, r, fill=TEAL, stroke="none", sw=1.4, opacity=1, dash=None, stroke_op=1, fill_op=None):
        if fill_op is not None:
            opacity = fill_op
        d = f' stroke-dasharray="{dash}"' if dash else ""
        fo = f' fill-opacity="{opacity}"' if opacity != 1 else ""
        st = f' stroke="{stroke}" stroke-width="{sw}" stroke-opacity="{stroke_op}"' if stroke != "none" else ""
        self.add(f'<circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}" fill="{fill}"{fo}{st}{d}/>')

    def ellipse(self, cx, cy, rx, ry, fill="none", stroke=TEAL, sw=1.6, opacity=1, dash=None, rot=0, fill_op=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        tr = f' transform="rotate({fmt(rot)} {fmt(cx)} {fmt(cy)})"' if rot else ""
        fo = f' fill-opacity="{fill_op}"' if fill_op is not None else (f' fill-opacity="{opacity}"' if opacity != 1 and fill != "none" else "")
        so = f' stroke-opacity="{opacity}"' if opacity != 1 and stroke != "none" else ""
        self.add(f'<ellipse cx="{fmt(cx)}" cy="{fmt(cy)}" rx="{fmt(rx)}" ry="{fmt(ry)}" fill="{fill}"{fo} stroke="{stroke}" stroke-width="{sw}"{so}{d}{tr}/>')

    def line(self, x1, y1, x2, y2, color=BORDER2, sw=1.5, dash=None, opacity=1, cap="round"):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        o = f' stroke-opacity="{opacity}"' if opacity != 1 else ""
        self.add(f'<line x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}" stroke="{color}" stroke-width="{sw}" stroke-linecap="{cap}"{o}{d}/>')

    def path(self, d, fill="none", stroke="none", sw=1.5, opacity=1, dash=None, cap="round", join="round", fill_op=None, stroke_op=None, filter=None):
        fo = f' fill-opacity="{fill_op}"' if fill_op is not None else (f' fill-opacity="{opacity}"' if opacity != 1 and fill != "none" else "")
        so = f' stroke-opacity="{stroke_op}"' if stroke_op is not None else (f' stroke-opacity="{opacity}"' if opacity != 1 and stroke != "none" else "")
        st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linecap="{cap}" stroke-linejoin="{join}"' if stroke != "none" else ""
        da = f' stroke-dasharray="{dash}"' if dash else ""
        fl = f' filter="{filter}"' if filter else ""
        self.add(f'<path d="{d}" fill="{fill}"{fo}{st}{so}{da}{fl}/>')

    def polyline(self, pts, color=TEAL, sw=2, fill="none", opacity=1, dash=None, close=False, join="round"):
        self.path(poly_path(pts, close), fill=fill, stroke=color, sw=sw, opacity=opacity, dash=dash, join=join)

    def polygon(self, pts, fill=TEAL, stroke="none", sw=1.5, opacity=1, dash=None, fill_op=None, stroke_op=None):
        self.path(poly_path(pts, True), fill=fill, stroke=stroke, sw=sw, opacity=opacity, dash=dash, fill_op=fill_op, stroke_op=stroke_op)

    def arc(self, cx, cy, r, a0, a1, color=TEAL, sw=1.8, dash=None, opacity=1, fill="none", fill_op=None, stroke=None):
        """Arc from angle a0 to a1 (degrees, 0 = +x, counter-clockwise on screen)."""
        if stroke == "none":
            color = "none"
        x0, y0 = cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0))
        x1, y1 = cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1))
        large = 1 if abs(a1 - a0) > 180 else 0
        sweep = 0 if a1 > a0 else 1
        d = f"M{fmt(x0)},{fmt(y0)} A{fmt(r)},{fmt(r)} 0 {large} {sweep} {fmt(x1)},{fmt(y1)}"
        if fill != "none":
            d = f"M{fmt(cx)},{fmt(cy)} L{fmt(x0)},{fmt(y0)} A{fmt(r)},{fmt(r)} 0 {large} {sweep} {fmt(x1)},{fmt(y1)} Z"
        self.path(d, fill=fill, stroke=color if color != "none" else "none", sw=sw, dash=dash, opacity=opacity, fill_op=fill_op)

    # ----- text ------------------------------------------------------------
    def text(self, x, y, s, size=13, color=TEXT, anchor="start", weight=400, mono=False, opacity=1, italic=False, ls=0, upper=False, letter=None):
        if letter is not None and not ls:
            ls = letter
        if upper:
            s = s.upper()
        attrs = f'font-size="{size}" fill="{color}"'
        if mono:
            attrs = f'font-family="{MONO}" ' + attrs
        if opacity != 1:
            attrs += f' fill-opacity="{opacity}"'
        if anchor != "start":
            attrs += f' text-anchor="{anchor}"'
        if weight != 400:
            attrs += f' font-weight="{weight}"'
        if italic:
            attrs += ' font-style="italic"'
        if ls:
            attrs += f' letter-spacing="{ls}"'
        self.add(f'<text x="{fmt(x)}" y="{fmt(y)}" {attrs}>{esc(s)}</text>')
        return text_width(s, size, weight, mono) + ls * max(len(s) - 1, 0)

    def wrap_lines(self, w, s, size=12.5, weight=400, mono=False, max_lines=None):
        lines, cur = [], ""
        for wd in str(s).split(" "):
            trial = (cur + " " + wd).strip()
            if not cur or text_width(trial, size, weight, mono) <= w:
                cur = trial
            else:
                lines.append(cur)
                cur = wd
        if cur:
            lines.append(cur)
        if max_lines and len(lines) > max_lines:
            lines = lines[:max_lines]
            lines[-1] = lines[-1].rstrip(",;:") + "…"
        return lines

    def wrap(self, x, y, w, s, size=12.5, color=MUTED, lh=1.4, weight=400, anchor="start", max_lines=None, mono=False, italic=False):
        lines = self.wrap_lines(w, s, size, weight, mono, max_lines)
        for i, ln in enumerate(lines):
            self.text(x, y + i * size * lh, ln, size, color, anchor, weight, mono, italic=italic)
        return y + (len(lines) - 1) * size * lh

    def bullets(self, x, y, w, items: Sequence[str], size=12.5, color=MUTED, dot=TEAL, gap=0.75, lh=1.35, dot_r=2.6):
        for item in items:
            c, txt = (item if isinstance(item, tuple) else (dot, item))
            self.circle(x + 3, y - size * 0.33, dot_r, fill=c)
            n = len(self.wrap_lines(w - 14, txt, size))
            self.wrap(x + 14, y, w - 14, txt, size, color, lh)
            y += n * size * lh + size * gap
        return y - size * gap

    def pros_cons(self, x, y, w, plus, minus, size=12.3, lead=1.32, gap=0.28):
        """Strengths (teal +) and weaknesses (amber −) with tight, even spacing."""
        for items, sym, col in ((plus, "+", TEAL), (minus, "−", AMBER)):
            for txt in items:
                self.text(x, y, sym, size + 1, col, weight=700, mono=True)
                n = len(self.wrap_lines(w - 14, txt, size))
                self.wrap(x + 14, y, w - 14, txt, size, MUTED, lead)
                y += n * size * lead + size * gap
        return y

    def strip(self, y, title, lines, color=TEAL, h=None, x=ML, w=CW):
        """Full-width footer strip with a coloured title and one or more text lines."""
        lines = lines if isinstance(lines, (list, tuple)) else [lines]
        h = h or 26 + 20 * len(lines) + 16
        self.rect(x, y, w, h, fill=SURFACE2, stroke=BORDER, rx=12, sw=1, opacity=0.8)
        self.rect(x, y + 12, 3, h - 24, fill=color, stroke="none", rx=1.5)
        self.text(x + 18, y + 26, title, 12.5, color, weight=700)
        for i, ln in enumerate(lines):
            self.text(x + 18 + text_width(title, 12.5, 700) + 18, y + 26 + i * 20, ln, 12.5, TEXT if i == 0 else MUTED)
        return y + h

    # ----- components ------------------------------------------------------
    def panel(self, x, y, w, h, title=None, accent=TEAL, stroke=BORDER, rx=14, dash=None, tsize=13.5, tag=None, tag_color=None, fill=None, tcolor=None):
        self.rect(x, y, w, h, fill=fill if fill is not None else self.panel_fill(), stroke=stroke, rx=rx, sw=1, dash=dash)
        if title:
            self.circle(x + 17, y + 19, 3.4, fill=accent)
            self.text(x + 27, y + 23.5, title, size=tsize, color=tcolor or TEXT, weight=600)
            if tag:
                self.pill(x + w - 12, y + 8, tag, tag_color or accent, size=11, h=22, anchor="end")
            return y + 38
        return y + 12

    def pill(self, x, y, label, color=TEAL, size=11.5, h=22, anchor="start", weight=600, fill_op=0.14, mono=False):
        w = text_width(label, size, weight, mono) + 18
        x0 = {"middle": x - w / 2, "end": x - w}.get(anchor, x)
        self.rect(x0, y, w, h, fill=color, stroke=color, rx=h / 2, sw=1, opacity=fill_op, stroke_op=0.55)
        self.text(x0 + w / 2, y + h / 2 + size * 0.36, label, size, color, "middle", weight, mono)
        return w

    def node(self, x, y, w, h, title, sub=None, color=TEAL, tsize=13, ssize=11.5, rx=12, fill=SURFACE2, fill_op=0.9, tcolor=None, accent_bar=True):
        self.rect(x, y, w, h, fill=fill, stroke=color, rx=rx, sw=1.2, opacity=fill_op, stroke_op=0.6)
        if accent_bar:
            self.rect(x, y + h * 0.2, 3, h * 0.6, fill=color, stroke="none", rx=1.5)
        cx = x + w / 2 + 1
        if sub:
            self.text(cx, y + h / 2 - 3, title, size=tsize, color=tcolor or TEXT, anchor="middle", weight=600)
            self.text(cx, y + h / 2 + 14, sub, size=ssize, color=MUTED, anchor="middle")
        else:
            self.text(cx, y + h / 2 + tsize * 0.36, title, size=tsize, color=tcolor or TEXT, anchor="middle", weight=600)

    def head(self, x, y, ang, color=TEAL, size=8):
        a = math.radians(26)
        p1 = (x - size * math.cos(ang - a), y - size * math.sin(ang - a))
        p2 = (x - size * math.cos(ang + a), y - size * math.sin(ang + a))
        self.polygon([(x, y), p1, p2], fill=color)

    def arrow(self, x1, y1, x2, y2, color=TEAL, sw=2, dash=None, head=8, opacity=1, both=False):
        ang = math.atan2(y2 - y1, x2 - x1)
        bx, by = x2 - math.cos(ang) * head * 0.75, y2 - math.sin(ang) * head * 0.75
        ax, ay = (x1 + math.cos(ang) * head * 0.75, y1 + math.sin(ang) * head * 0.75) if both else (x1, y1)
        self.line(ax, ay, bx, by, color, sw, dash, opacity)
        self.head(x2, y2, ang, color, head)
        if both:
            self.head(x1, y1, ang + math.pi, color, head)

    def arrow_path(self, pts, color=TEAL, sw=2, dash=None, head=8, opacity=1, fill="none"):
        pts = [tuple(p) for p in pts]
        ang = math.atan2(pts[-1][1] - pts[-2][1], pts[-1][0] - pts[-2][0])
        tip = pts[-1]
        base = (tip[0] - math.cos(ang) * head * 0.75, tip[1] - math.sin(ang) * head * 0.75)
        self.path(poly_path(pts[:-1] + [base]), stroke=color, sw=sw, dash=dash, opacity=opacity, fill=fill)
        self.head(tip[0], tip[1], ang, color, head)

    def arrow_curve(self, p0, c1, c2, p1, color=TEAL, sw=2, dash=None, head=8, opacity=1):
        ang = math.atan2(p1[1] - c2[1], p1[0] - c2[0])
        base = (p1[0] - math.cos(ang) * head * 0.75, p1[1] - math.sin(ang) * head * 0.75)
        self.path(f"M{fmt(p0[0])},{fmt(p0[1])} C{fmt(c1[0])},{fmt(c1[1])} {fmt(c2[0])},{fmt(c2[1])} {fmt(base[0])},{fmt(base[1])}", stroke=color, sw=sw, dash=dash, opacity=opacity)
        self.head(p1[0], p1[1], ang, color, head)

    def dots(self, pts, r=1.6, color=TEAL, opacity=0.9):
        """Many dots as a single stroked path (compact)."""
        if not pts:
            return
        d = "".join(f"M{fmt(x)},{fmt(y)}h.01" for x, y in pts)
        self.add(f'<path d="{d}" stroke="{color}" stroke-width="{fmt(2 * r)}" stroke-linecap="round" fill="none" stroke-opacity="{opacity}"/>')

    def cloud(self, points, view: View, colors=None, r=1.5, opacity=0.95, kind_order=None):
        """Draw a bev_cloud() result grouped by kind -> colour."""
        groups: dict[str, list] = {}
        for x, y, _i, kind in points:
            groups.setdefault(kind, []).append(view(x, y))
        colors = colors or {"ground": MUTED}
        for kind in (kind_order or groups.keys()):
            if kind in groups:
                c = colors.get(kind, TEAL)
                self.dots(groups[kind], r=r if not isinstance(r, dict) else r.get(kind, 1.5), color=c[0] if isinstance(c, tuple) else c, opacity=c[1] if isinstance(c, tuple) else opacity)

    def legend(self, x, y, items, size=12, gap=16, sw=2.5, dot=True):
        """items: (label, color) or (label, color, dash)."""
        for it in items:
            label, color = it[0], it[1]
            dash = it[2] if len(it) > 2 else None
            if dot:
                self.line(x, y - 4, x + 16, y - 4, color, sw, dash)
            self.text(x + 22, y, label, size, MUTED)
            x += 22 + text_width(label, size) + gap
        return x

    # ----- plots -----------------------------------------------------------
    def axes(self, x, y, w, h, xlim, ylim, xticks=None, yticks=None, xlabel="", ylabel="", logx=False, logy=False,
             xfmt="{:g}", yfmt="{:g}", grid=True, tick_size=11, label_size=12, grid_op=0.75, frame=True):
        lx = (lambda v: math.log10(v)) if logx else (lambda v: v)
        ly = (lambda v: math.log10(v)) if logy else (lambda v: v)

        def mx(v):
            return x + (lx(v) - lx(xlim[0])) / (lx(xlim[1]) - lx(xlim[0])) * w

        def my(v):
            return y + h - (ly(v) - ly(ylim[0])) / (ly(ylim[1]) - ly(ylim[0])) * h

        xt = xticks if xticks is not None else [lerp(xlim[0], xlim[1], i / 5) for i in range(6)]
        yt = yticks if yticks is not None else [lerp(ylim[0], ylim[1], i / 4) for i in range(5)]

        def tl(t, f):
            return (t[1], t[0]) if isinstance(t, (tuple, list)) else (f.format(t), t)

        if grid:
            for t in xt:
                _, v = tl(t, xfmt)
                self.line(mx(v), y, mx(v), y + h, BORDER, 1, opacity=grid_op)
            for t in yt:
                _, v = tl(t, yfmt)
                self.line(x, my(v), x + w, my(v), BORDER, 1, opacity=grid_op)
        if frame:
            self.line(x, y + h, x + w, y + h, BORDER2, 1)
            self.line(x, y, x, y + h, BORDER2, 1)
        for t in xt:
            lab, v = tl(t, xfmt)
            self.text(mx(v), y + h + 16, lab, tick_size, FAINT, "middle")
        for t in yt:
            lab, v = tl(t, yfmt)
            self.text(x - 7, my(v) + 3.5, lab, tick_size, FAINT, "end")
        if xlabel:
            self.text(x + w / 2, y + h + 34, xlabel, label_size, MUTED, "middle")
        if ylabel:
            cx, cy = x - 46, y + h / 2
            self.add(f'<text x="{fmt(cx)}" y="{fmt(cy)}" font-size="{label_size}" fill="{MUTED}" text-anchor="middle" transform="rotate(-90 {fmt(cx)} {fmt(cy)})">{esc(ylabel)}</text>')
        return mx, my

    def curve(self, data, mx, my, color=TEAL, sw=2.4, area=True, fill_op=0.16, smooth=True, dash=None, opacity=1, base=None):
        """Line plot; with area=True the area down to y=base is tinted."""
        pts = [(mx(a), my(b)) for a, b in data]
        d = smooth_path(pts) if smooth else poly_path(pts)
        if area and base is not None:
            by = my(base)
            fd = d + f" L{fmt(pts[-1][0])},{fmt(by)} L{fmt(pts[0][0])},{fmt(by)} Z"
            self.path(fd, fill=color, fill_op=fill_op, stroke="none")
        self.path(d, stroke=color, sw=sw, dash=dash, opacity=opacity)

    def bars(self, xs, vals, mx, my, width=0.6, color=TEAL, colors=None, ybase=0, rx=3, opacity=0.9, tops=None):
        for i, (xv, v) in enumerate(zip(xs, vals)):
            c = colors[i] if colors else color
            x0, x1 = mx(xv - width / 2), mx(xv + width / 2)
            y0, y1 = my(v), my(ybase)
            self.rect(x0, min(y0, y1), x1 - x0, max(abs(y1 - y0), 1), fill=c, stroke="none", rx=rx, opacity=opacity)
            if tops:
                self.rect(x0, min(y0, y1), x1 - x0, 2.5, fill=tops, stroke="none", rx=1)

    def hist(self, xs, vals, mx, my, color=TEAL, opacity=0.85, ybase=0, rx=1.5, min_w=1.2):
        """Histogram bars that touch (bins)."""
        for xv, v in zip(xs, vals):
            x0 = mx(xv - 0.5)
            x1 = mx(xv + 0.5)
            y0, y1 = my(v), my(ybase)
            self.rect(x0, min(y0, y1), max(x1 - x0 - 0.3, min_w), max(abs(y1 - y0), 0.8), fill=color, stroke="none", rx=rx, opacity=opacity)

    # ----- icons -----------------------------------------------------------
    def car_bev(self, cx, cy, length, color=TEAL, yaw=0, opacity=1, fill_op=0.28, stroke_op=1, sw=1.6, cabin=True):
        """Top-down car; yaw 0 points up (forward = screen up), degrees clockwise."""
        L = length
        body = [(-0.5, -0.17), (0.2, -0.19), (0.46, -0.13), (0.5, 0), (0.46, 0.13), (0.2, 0.19), (-0.5, 0.17), (-0.54, 0.08), (-0.54, -0.08)]
        pts = [(cx + x * L, cy + y * L) for x, y in body]
        tr = f' transform="rotate({fmt(yaw)} {fmt(cx)} {fmt(cy)})"' if yaw else ""
        self.add(f'<g{tr}>')
        self.polygon(pts, fill=color, stroke=color, sw=sw, fill_op=fill_op, stroke_op=stroke_op)
        if cabin:
            self.rect(cx - 0.3 * L, cy - 0.13 * L, 0.42 * L, 0.26 * L, fill=color, stroke="none", rx=0.06 * L, opacity=0.45)
            self.line(cx + 0.12 * L, cy - 0.14 * L, cx + 0.12 * L, cy + 0.14 * L, color, 1.4, opacity=0.9)
            self.circle(cx + 0.36 * L, cy, 0.035 * L, fill=TEAL2 if color == TEAL else TEXT, opacity=0.9)
        self.add("</g>")

    def car_side(self, x, y, length, color=TEAL, opacity=1, fill_op=0.3, facing="right"):
        """Side-view car; (x, y) is the ground contact point under the rear bumper."""
        s = -1 if facing == "left" else 1
        L = length
        body = [(0, 0.31), (0.03, 0.27), (0.17, 0.26), (0.24, 0.08), (0.37, 0.04), (0.64, 0.04), (0.77, 0.08), (0.84, 0.26), (0.97, 0.27), (1, 0.32), (1, 0.37), (0, 0.37)]
        pts = [(x + s * a * L, y - b * L) for a, b in body]
        self.polygon(pts, fill=color, stroke=color, sw=1.4, fill_op=fill_op, stroke_op=0.9)
        win = [(0.26, 0.1), (0.38, 0.07), (0.62, 0.07), (0.74, 0.1), (0.79, 0.24), (0.22, 0.24)]
        self.polygon([(x + s * a * L, y - b * L) for a, b in win], fill=BG, stroke="none", opacity=0.55)
        for wx in (0.2, 0.8):
            self.circle(x + s * wx * L, y - 0.07 * L, 0.075 * L, fill=BG, stroke=color, sw=1.4)

    def truck_side(self, x, y, length, color=SKY, facing="right"):
        s = -1 if facing == "left" else 1
        L = length
        cab = [(0, 0.0), (0, 0.42), (0.06, 0.44), (0.14, 0.44), (0.2, 0.3), (0.3, 0.3), (0.3, 0.0)]
        box = [(0.31, 0.0), (0.31, 0.78), (0.98, 0.78), (1.0, 0.74), (1.0, 0.0)]
        # y is ground; convert (a, b) with b measured up from ground
        self.polygon([(x + s * a * L, y - b * L) for a, b in box], fill=color, stroke=color, sw=1.4, fill_op=0.3, stroke_op=0.9)
        self.polygon([(x + s * a * L, y - b * L) for a, b in cab], fill=color, stroke=color, sw=1.4, fill_op=0.45, stroke_op=0.9)
        self.polygon([(x + s * 0.07 * L, y - 0.4 * L), (x + s * 0.13 * L, y - 0.4 * L), (x + s * 0.19 * L, y - 0.3 * L), (x + s * 0.07 * L, y - 0.3 * L)], fill=BG, opacity=0.6)
        for wx in (0.14, 0.42, 0.52, 0.86):
            self.circle(x + s * wx * L, y - 0.07 * L, 0.07 * L, fill=BG, stroke=color, sw=1.3)

    def person_side(self, x, y, height, color=AMBER, opacity=1):
        """Standing pedestrian; (x, y) is between the feet."""
        h = height
        self.circle(x, y - 0.9 * h, 0.085 * h, fill=color, opacity=opacity)
        self.path(f"M{fmt(x - 0.13 * h)},{fmt(y - 0.78 * h)} Q{fmt(x)},{fmt(y - 0.84 * h)} {fmt(x + 0.13 * h)},{fmt(y - 0.78 * h)} L{fmt(x + 0.1 * h)},{fmt(y - 0.46 * h)} L{fmt(x - 0.1 * h)},{fmt(y - 0.46 * h)} Z", fill=color, opacity=opacity)
        self.line(x - 0.04 * h, y - 0.46 * h, x - 0.07 * h, y, color, 0.07 * h, opacity=opacity)
        self.line(x + 0.04 * h, y - 0.46 * h, x + 0.08 * h, y, color, 0.07 * h, opacity=opacity)
        self.line(x - 0.13 * h, y - 0.74 * h, x - 0.2 * h, y - 0.48 * h, color, 0.05 * h, opacity=opacity)
        self.line(x + 0.13 * h, y - 0.74 * h, x + 0.2 * h, y - 0.48 * h, color, 0.05 * h, opacity=opacity)

    def person_bev(self, cx, cy, s, color=AMBER, opacity=1):
        self.ellipse(cx, cy, 0.17 * s, 0.12 * s, fill=color, opacity=opacity, stroke="none")
        self.circle(cx, cy, 0.07 * s, fill=BG, opacity=0.9)

    def sign_side(self, x, y, height, color=AMBER, panel_w=0.5, opacity=1, glow=True):
        """Retro-reflective sign; (x, y) ground contact at post base."""
        h = height
        self.line(x, y, x, y - h, MUTED, 2.2, opacity=opacity)
        w = h * panel_w
        self.rect(x - w / 2, y - h, w, h * 0.55, fill=color, stroke=color, rx=3, sw=1, opacity=opacity * 0.9)
        for i in range(3):
            for j in range(2):
                self.circle(x - w / 2 + w * (0.25 + 0.5 * j), y - h + h * 0.55 * (0.25 + 0.25 * i), 1.6, fill=BG, opacity=0.6)

    def tree_side(self, x, y, height, color="#5eead4", opacity=0.9):
        h = height
        self.line(x, y, x, y - 0.45 * h, MUTED, 2.4, opacity=opacity)
        for dx, dy, r in ((0, 0.62, 0.24), (-0.16, 0.5, 0.17), (0.17, 0.5, 0.16)):
            self.circle(x + dx * h, y - dy * h, r * h, fill=color, opacity=0.22 * opacity)
            self.circle(x + dx * h, y - dy * h, r * h, fill="none", stroke=color, sw=1.2, opacity=0.7 * opacity)

    def lidar_bev(self, cx, cy, r, color=TEAL, fov=(-60, 60), rot=0, fan=True, fan_r=None):
        """Top-down LiDAR: body circle plus a translucent scan fan pointing up (rot degrees cw)."""
        if fan:
            fan_r = fan_r or r * 6
            self.arc(cx, cy, fan_r, 90 + rot - fov[1], 90 + rot - fov[0], fill=color, fill_op=0.07, stroke="none")
            self.arc(cx, cy, fan_r * 0.62, 90 + rot - fov[1], 90 + rot - fov[0], fill=color, fill_op=0.07, stroke="none")
        self.circle(cx, cy, r, fill=SURFACE2, stroke=color, sw=1.6)
        self.circle(cx, cy, r * 0.42, fill=color)

    def lidar_side(self, x, y, s, color=TEAL):
        """Side-view sensor on a mount; (x, y) is the ground point under it."""
        self.line(x, y, x, y - s * 0.9, BORDER2, 3)
        self.rect(x - s * 0.5, y - s * 1.45, s, s * 0.6, fill=SURFACE2, stroke=color, rx=s * 0.12, sw=1.5)
        self.circle(x + s * 0.22, y - s * 1.15, s * 0.1, fill=color)

    def camera(self, x, y, w, color=SKY, facing="right"):
        """Camera icon; (x, y) top-left of body."""
        h = w * 0.62
        self.rect(x, y, w, h, fill=SURFACE2, stroke=color, rx=4, sw=1.5)
        self.circle(x + w * 0.35, y + h / 2, w * 0.17, fill="none", stroke=color, sw=1.5)
        self.circle(x + w * 0.35, y + h / 2, w * 0.06, fill=color)
        s = 1 if facing == "right" else -1
        self.polygon([(x + w + (s < 0) * 0, y + h * 0.22), (x + w + s * w * 0.35, y + h * 0.08), (x + w + s * w * 0.35, y + h * 0.92), (x + w, y + h * 0.78)], fill=color, opacity=0.8)

    def chip(self, x, y, w, color=VIOLET, label=None, pins=True):
        h = w * 0.8
        if pins:
            for i in range(4):
                px = x + w * (0.16 + 0.226 * i)
                self.line(px, y, px, y - 5, color, 2)
                self.line(px, y + h, px, y + h + 5, color, 2)
            for i in range(3):
                py = y + h * (0.25 + 0.25 * i)
                self.line(x, py, x - 5, py, color, 2)
                self.line(x + w, py, x + w + 5, py, color, 2)
        self.rect(x, y, w, h, fill=SURFACE2, stroke=color, rx=4, sw=1.5)
        self.rect(x + w * 0.3, y + h * 0.3, w * 0.4, h * 0.4, fill=color, stroke="none", rx=2, opacity=0.5)
        if label:
            self.text(x + w / 2, y + h + 20, label, 12, MUTED, "middle")

    def cube(self, cx, cy, s, color=TEAL, top=0.55, left=0.3, right=0.18, stroke=None, sw=1):
        """Isometric cube; (cx, cy) is the centre of the top face, s is the edge length."""
        a = s * 0.87
        top_pts = [(cx, cy - s / 2), (cx + a, cy), (cx, cy + s / 2), (cx - a, cy)]
        left_pts = [(cx - a, cy), (cx, cy + s / 2), (cx, cy + s / 2 + s), (cx - a, cy + s)]
        right_pts = [(cx + a, cy), (cx, cy + s / 2), (cx, cy + s / 2 + s), (cx + a, cy + s)]
        for pts, op in ((left_pts, left), (right_pts, right), (top_pts, top)):
            self.polygon(pts, fill=color, stroke=stroke or color, sw=sw, opacity=op, stroke_op=0.9 if stroke is None else 1)

    def triad(self, x, y, s, color_x=TEAL, color_y=AMBER, color_z=SKY, labels=("x", "y", "z"), size=11.5):
        """Coordinate frame; origin at (x, y), z up, x to the lower right, y to the lower left."""
        self.arrow(x, y, x + s * 0.8, y + s * 0.45, color_x, 1.8, head=7)
        self.arrow(x, y, x - s * 0.8, y + s * 0.45, color_y, 1.8, head=7)
        self.arrow(x, y, x, y - s, color_z, 1.8, head=7)
        self.text(x + s * 0.9, y + s * 0.55, labels[0], size, color_x, "middle", 600, mono=True)
        self.text(x - s * 0.9, y + s * 0.55, labels[1], size, color_y, "middle", 600, mono=True)
        self.text(x, y - s - 6, labels[2], size, color_z, "middle", 600, mono=True)

    def callout(self, tx, ty, lx, ly, label, color=TEAL, size=12, anchor="start", weight=600, dot=3, sub=None, sub_color=MUTED):
        """Leader line from a target point (tx, ty) to a label at (lx, ly)."""
        self.circle(tx, ty, dot, fill=color)
        self.line(tx, ty, lx, ly - 4, color, 1.1, opacity=0.7)
        w = self.text(lx, ly, label, size, color, anchor, weight)
        if sub:
            self.text(lx, ly + 15, sub, size - 1.5, sub_color, anchor)
        return w

    def card(self, x, y, w, h, title, body, color=TEAL, tsize=12.5, bsize=12, icon=None, body_color=MUTED, pad=12):
        """Small information card: coloured left rule, title, wrapped body."""
        self.rect(x, y, w, h, fill=SURFACE2, stroke=BORDER, rx=10, sw=1, opacity=0.85)
        self.rect(x, y + 8, 3, h - 16, fill=color, stroke="none", rx=1.5)
        self.text(x + pad + 4, y + 20, title, size=tsize, color=TEXT, weight=600)
        self.wrap(x + pad + 4, y + 37, w - pad * 2 - 8, body, bsize, body_color, lh=1.38)

    # ----- legacy helpers (old figure modules) -----------------------------
    def lines(self, x, y, rows, size=13, color=TEXT, lh=None, weight="normal", anchor="start", mono=False):
        lh = lh or size * 1.45
        for i, row in enumerate(rows):
            self.text(x, y + i * lh, row, size=size, color=color, anchor=anchor, weight=weight, mono=mono)

    def box(self, x, y, w, h, title, sub=None, color=TEAL, fill=SURFACE2, tsize=13, ssize=11, rx=9):
        self.rect(x, y, w, h, fill=fill, stroke=color, rx=rx, sw=1.4)
        if sub:
            self.text(x + w / 2, y + h / 2 - 3, title, size=tsize, color=TEXT, anchor="middle", weight=600)
            self.text(x + w / 2, y + h / 2 + 14, sub, size=ssize, color=MUTED, anchor="middle")
        else:
            self.text(x + w / 2, y + h / 2 + 4, title, size=tsize, color=TEXT, anchor="middle", weight=600)

    def plot(self, pts, mx, my, color=TEAL, sw=2.4, dash=None, opacity=1.0):
        self.polyline([(mx(px), my(py)) for px, py in pts], color=color, sw=sw, dash=dash, opacity=opacity)

    # ----- frame -----------------------------------------------------------
    def render(self) -> str:
        body = self.parts
        self.parts = []
        if self.eyebrow:
            self.text(ML, 24, self.eyebrow, 10.5, TEAL, weight=600, mono=True, ls=1.6, upper=True)
        if self.title:
            self.text(ML, 46, self.title, 18, TEXT, weight=650)
        # brand mark (top right): LiDAR pulse glyph
        bx, by = W - ML - 10, 32
        self.circle(bx, by, 3.2, fill=TEAL)
        for i, r in enumerate((8, 13, 18)):
            self.arc(bx, by, r, -50, 50, TEAL, 1.6, opacity=0.75 - i * 0.22)
        header = "".join(self.parts)
        self.parts = body
        footer = ""
        if self.footer:
            footer = f'<text x="{W - ML}" y="{H - 11}" font-size="10.5" fill="{FAINT}" text-anchor="end">LiDARLab · original figure · CC BY 4.0</text>'
        # background: base + soft glows + dot grid
        glow1 = self.rad_grad("g-bg1", ((0, TEAL, 0.13), (1, TEAL, 0)), cx=0.78, cy=-0.05, r=0.7)
        glow2 = self.rad_grad("g-bg2", ((0, SKY, 0.09), (1, SKY, 0)), cx=0.05, cy=1.1, r=0.6)
        self._def("p-dots", f'<pattern id="p-dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r="1.1" fill="{BORDER}"/></pattern>')
        bg = (
            f'<rect width="{self.w}" height="{self.h}" fill="{BG}"/>'
            f'<rect width="{self.w}" height="{self.h}" fill="{glow1}"/>'
            f'<rect width="{self.w}" height="{self.h}" fill="{glow2}"/>'
            f'<rect width="{self.w}" height="{self.h}" fill="url(#p-dots)" opacity="0.55"/>'
        )
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}" '
            f'role="img" aria-label="{esc(self.title)}" font-family="{FONT}">'
            f'<defs>{"".join(self.defs)}</defs>{bg}{header}{body}{footer}</svg>'
        )


