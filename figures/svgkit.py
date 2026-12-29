"""Tiny hand-rolled SVG primitive kit for LiDARLab figures.

Everything is drawn deterministically with plain SVG elements: no AI image
generation, no third-party assets, no external fonts or network access.
"""
from __future__ import annotations

import math
from html import escape
from typing import Iterable, Sequence

W, H = 960, 560

BG = "#0c0c0b"
PANEL = "#131312"
PANEL2 = "#1a1a18"
GRID = "#262624"
BORDER = "#3a3a35"
TEXT = "#d9d7d2"
MUTED = "#a3a19a"
FAINT = "#8a8881"
ACCENT = "#f4512c"
AMBER = "#e6b45f"
RED = "#ff8c85"
VIOLET = "#b3a3e8"
BLUE = "#8eb8f0"
GREEN = "#8fd08a"
PINK = "#e58aa8"
PALETTE = [ACCENT, AMBER, RED, VIOLET, BLUE, GREEN, PINK]

FONT = "'IBM Plex Sans','Inter','Segoe UI',Roboto,Helvetica,Arial,sans-serif"
MONO = "'IBM Plex Mono','SFMono-Regular',Consolas,monospace"


def esc(s) -> str:
    return escape(str(s), quote=True)


class SVG:
    def __init__(self, w: int = W, h: int = H, title: str = "", subtitle: str = ""):
        self.w, self.h = w, h
        self.parts: list[str] = []
        self.title = title
        self.subtitle = subtitle
        self._defs: list[str] = []
        self._add_defs()

    def _add_defs(self):
        self._defs.append(
            f'<marker id="ah-{id(self)}" viewBox="0 0 10 10" refX="8.5" refY="5" '
            f'markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker>'
        )

    def add(self, s: str):
        self.parts.append(s)

    # ----- primitives -----------------------------------------------------
    def rect(self, x, y, w, h, fill=PANEL, stroke=BORDER, rx=10, sw=1.2, dash=None, opacity=1):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" '
            f'fill="{fill}" fill-opacity="{opacity}" stroke="{stroke}" stroke-width="{sw}"{d}/>'
        )

    def panel(self, x, y, w, h, title=None, fill=PANEL, stroke=BORDER, rx=12, tcolor=None):
        self.rect(x, y, w, h, fill=fill, stroke=stroke, rx=rx)
        if title:
            self.text(x + 14, y + 24, title, size=13, color=tcolor or ACCENT, weight="600", letter=0.4)

    def text(self, x, y, s, size=14, color=TEXT, anchor="start", weight="normal",
             mono=False, italic=False, opacity=1.0, letter=0):
        fam = MONO if mono else FONT
        extra = f' letter-spacing="{letter}"' if letter else ""
        style = ' font-style="italic"' if italic else ""
        self.add(
            f'<text x="{x:.1f}" y="{y:.1f}" font-family="{fam}" font-size="{size}" '
            f'fill="{color}" fill-opacity="{opacity}" text-anchor="{anchor}" '
            f'font-weight="{weight}"{style}{extra}>{esc(s)}</text>'
        )

    def lines(self, x, y, rows: Sequence[str], size=13, color=TEXT, lh=None, weight="normal",
              anchor="start", mono=False):
        lh = lh or size * 1.45
        for i, row in enumerate(rows):
            self.text(x, y + i * lh, row, size=size, color=color, anchor=anchor, weight=weight, mono=mono)

    def line(self, x1, y1, x2, y2, color=BORDER, sw=2, dash=None, opacity=1.0, cap="round"):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(
            f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{color}" '
            f'stroke-width="{sw}" stroke-opacity="{opacity}" stroke-linecap="{cap}"{d}/>'
        )

    def polyline(self, pts: Sequence[tuple[float, float]], color=ACCENT, sw=2.5, dash=None,
                 fill="none", opacity=1.0, close=False):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        p = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        tag = "polygon" if close else "polyline"
        self.add(
            f'<{tag} points="{p}" fill="{fill}" fill-opacity="{opacity}" stroke="{color}" '
            f'stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"{d}/>'
        )

    def polygon(self, pts, fill=ACCENT, stroke="none", sw=1.5, opacity=1.0, dash=None):
        self.polyline(pts, color=stroke, sw=sw, fill=fill, opacity=opacity, close=True, dash=dash)

    def circle(self, cx, cy, r, fill=ACCENT, stroke="none", sw=1.5, opacity=1.0, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{fill}" fill-opacity="{opacity}" '
            f'stroke="{stroke}" stroke-width="{sw}"{d}/>'
        )

    def ellipse(self, cx, cy, rx, ry, fill="none", stroke=ACCENT, sw=1.8, opacity=1.0, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(
            f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" '
            f'fill-opacity="{opacity}" stroke="{stroke}" stroke-width="{sw}"{d}/>'
        )

    def arc(self, cx, cy, r, a0, a1, color=ACCENT, sw=2, dash=None, opacity=1.0):
        # angles in degrees, 0 = +x, CCW positive in math but SVG y is down so use -angle
        x0, y0 = cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0))
        x1, y1 = cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1))
        large = 1 if abs(a1 - a0) > 180 else 0
        sweep = 0 if a1 > a0 else 1
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(
            f'<path d="M{x0:.1f},{y0:.1f} A{r:.1f},{r:.1f} 0 {large} {sweep} {x1:.1f},{y1:.1f}" '
            f'fill="none" stroke="{color}" stroke-width="{sw}" stroke-opacity="{opacity}"{d}/>'
        )

    def arrow(self, x1, y1, x2, y2, color=ACCENT, sw=2.2, dash=None, head=9, both=False):
        if dash:
            self.line(x1, y1, x2, y2, color=color, sw=sw, dash=dash)
        else:
            self.line(x1, y1, x2, y2, color=color, sw=sw)
        self._head(x2, y2, math.atan2(y2 - y1, x2 - x1), color, head)
        if both:
            self._head(x1, y1, math.atan2(y1 - y2, x1 - x2), color, head)

    def _head(self, x, y, ang, color, size=9):
        a1, a2 = ang + math.radians(152), ang - math.radians(152)
        p1 = (x + size * math.cos(a1), y + size * math.sin(a1))
        p2 = (x + size * math.cos(a2), y + size * math.sin(a2))
        self.polygon([(x, y), p1, p2], fill=color, stroke="none")

    def box(self, x, y, w, h, title, sub=None, color=ACCENT, fill=PANEL2, tsize=13, ssize=11, rx=9):
        self.rect(x, y, w, h, fill=fill, stroke=color, rx=rx, sw=1.4)
        if sub:
            self.text(x + w / 2, y + h / 2 - 3, title, size=tsize, color=TEXT, anchor="middle", weight="600")
            self.text(x + w / 2, y + h / 2 + 14, sub, size=ssize, color=MUTED, anchor="middle")
        else:
            self.text(x + w / 2, y + h / 2 + 4, title, size=tsize, color=TEXT, anchor="middle", weight="600")

    # ----- axes and plots ------------------------------------------------
    def axes(self, x, y, w, h, xlim=(0, 1), ylim=(0, 1), xlabel="", ylabel="", xticks=None, yticks=None,
             grid=True, xfmt="{:g}", yfmt="{:g}"):
        self.rect(x, y, w, h, fill="#171715", stroke=GRID, rx=4, sw=1)
        x0, x1 = xlim
        y0, y1 = ylim

        def mx(v):
            return x + (v - x0) / (x1 - x0) * w

        def my(v):
            return y + h - (v - y0) / (y1 - y0) * h

        if grid:
            for t in (xticks if xticks is not None else [x0 + i * (x1 - x0) / 5 for i in range(6)]):
                self.line(mx(t), y, mx(t), y + h, color=GRID, sw=1, opacity=0.7)
            for t in (yticks if yticks is not None else [y0 + i * (y1 - y0) / 4 for i in range(5)]):
                self.line(x, my(t), x + w, my(t), color=GRID, sw=1, opacity=0.7)
        for t in (xticks if xticks is not None else [x0 + i * (x1 - x0) / 5 for i in range(6)]):
            self.text(mx(t), y + h + 17, xfmt.format(t), size=10.5, color=FAINT, anchor="middle")
        for t in (yticks if yticks is not None else [y0 + i * (y1 - y0) / 4 for i in range(5)]):
            self.text(x - 7, my(t) + 3.5, yfmt.format(t), size=10.5, color=FAINT, anchor="end")
        if xlabel:
            self.text(x + w / 2, y + h + 36, xlabel, size=11.5, color=MUTED, anchor="middle")
        if ylabel:
            self.add(
                f'<text x="{x - 42:.1f}" y="{y + h / 2:.1f}" font-family="{FONT}" font-size="11.5" '
                f'fill="{MUTED}" text-anchor="middle" transform="rotate(-90 {x - 42:.1f} {y + h / 2:.1f})">{esc(ylabel)}</text>'
            )
        return mx, my

    def plot(self, pts, mx, my, color=ACCENT, sw=2.4, dash=None, opacity=1.0):
        self.polyline([(mx(px), my(py)) for px, py in pts], color=color, sw=sw, dash=dash, opacity=opacity)

    def bars(self, xs, vals, mx, my, width=0.6, color=ACCENT, colors=None, ybase=0.0):
        for i, (xv, v) in enumerate(zip(xs, vals)):
            c = colors[i] if colors else color
            x = mx(xv - width / 2)
            wpx = mx(xv + width / 2) - x
            ytop, yb = my(v), my(ybase)
            self.rect(x, ytop, wpx, max(0, yb - ytop), fill=c, stroke="none", rx=2, opacity=0.85)

    def pill(self, x, y, label, color=ACCENT, size=11, pad=10, h=24, fill=None):
        w = len(label) * size * 0.58 + pad * 2
        self.rect(x, y, w, h, fill=fill or PANEL2, stroke=color, rx=h / 2, sw=1.2)
        self.text(x + w / 2, y + h / 2 + size * 0.36, label, size=size, color=color, anchor="middle", weight="600")
        return w

    # ----- final render ---------------------------------------------------
    def render(self) -> str:
        header = ""
        if self.title:
            self.rect(0, 0, self.w, 62, fill="#111110", stroke="none", rx=0, opacity=1)
            self.line(0, 62, self.w, 62, color=BORDER, sw=1)
            self.text(28, 30, self.title, size=19, color=TEXT, weight="700")
            if self.subtitle:
                self.text(28, 50, self.subtitle, size=12.5, color=MUTED)
            # brand mark
            self.circle(self.w - 38, 31, 9, fill="none", stroke=ACCENT, sw=2)
            self.circle(self.w - 38, 31, 3, fill=ACCENT)
            self.line(self.w - 60, 31, self.w - 47, 31, color=ACCENT, sw=2)
        footer = (
            f'<text x="{self.w - 22}" y="{self.h - 14}" font-family="{FONT}" font-size="10.5" '
            f'fill="{FAINT}" text-anchor="end">LiDARLab original figure · CC BY 4.0</text>'
        )
        defs = "".join(self._defs)
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" '
            f'width="{self.w}" height="{self.h}" role="img" aria-label="{esc(self.title)}">'
            f'<defs>{defs}</defs>'
            f'<rect width="{self.w}" height="{self.h}" fill="{BG}"/>'
            f'{header}{"".join(self.parts)}{footer}</svg>'
        )


def clamp(v, a, b):
    return max(a, min(b, v))
