"""Hardware figures: the photon-to-point chain, link budget, ranging principles,
scanning, emitters, detectors and SPAD/TDC timing."""
from __future__ import annotations

import math
import random

from svgkit import *


def gauss(x, mu, sig):
    return math.exp(-((x - mu) ** 2) / (2 * sig * sig))


def plus_minus(s: SVG, x, y, w, plus, minus, size=12.3, gap=0.55):
    """Bulleted strengths (teal +) and weaknesses (amber −)."""
    for txt in plus:
        s.text(x, y, "+", size + 1, TEAL, weight=700, mono=True)
        y = s.wrap(x + 13, y, w - 13, txt, size, MUTED, lh=1.32) + size * gap + size * 0.32
    for txt in minus:
        s.text(x, y, "−", size + 1, AMBER, weight=700, mono=True)
        y = s.wrap(x + 13, y, w - 13, txt, size, MUTED, lh=1.32) + size * gap + size * 0.32
    return y


# --------------------------------------------------------------------------
# fig-photon-to-point
# --------------------------------------------------------------------------
def _ic_emitter(s, cx, top, w, h, c):
    s.rect(cx - 30, top + 22, 34, 34, fill=SURFACE, stroke=c, rx=4, sw=1.4)
    s.rect(cx - 30, top + 36, 34, 6, fill=c, stroke="none", opacity=0.8)
    for yy in (top + 28, top + 48):
        s.line(cx - 38, yy, cx - 30, yy, MUTED, 1.6)
    s.path(f"M{fmt(cx + 4)},{fmt(top + 39)} L{fmt(cx + 14)},{fmt(top + 39)} L{fmt(cx + 20)},{fmt(top + 16)} L{fmt(cx + 26)},{fmt(top + 58)} L{fmt(cx + 32)},{fmt(top + 39)} L{fmt(cx + 44)},{fmt(top + 39)}",
           stroke=c, sw=2, filter=s.glow(c, 2))


def _ic_lens(s, cx, top, w, h, c):
    s.ellipse(cx - 10, top + 39, 7, 30, fill=c, fill_op=0.35, stroke=c, sw=1.4)
    for k, yy in enumerate((top + 20, top + 39, top + 58)):
        s.line(cx - 40, top + 39 + (yy - top - 39) * 0.35, cx - 18, yy, c, 1.4, opacity=0.8)
        s.line(cx - 2, yy, cx + 44, yy, c, 1.6, opacity=0.95)


def _ic_channel(s, cx, top, w, h, c):
    s.polygon([(cx - 36, top + 37), (cx - 36, top + 41), (cx + 44, top + 72), (cx + 44, top + 6)], fill=c, fill_op=0.12, stroke="none")
    s.line(cx - 36, top + 39, cx + 44, top + 8, c, 1.2, opacity=0.8)
    s.line(cx - 36, top + 39, cx + 44, top + 70, c, 1.2, opacity=0.8)
    rng = random.Random(4)
    for _ in range(16):
        xx, yy = cx - 30 + rng.random() * 70, top + 12 + rng.random() * 56
        s.circle(xx, yy, 1.5, fill=AMBER, opacity=0.8)


def _ic_target(s, cx, top, w, h, c):
    s.rect(cx - 6, top + 12, 12, 56, fill=c, stroke=c, rx=2, fill_op=0.55)
    for yy in (top + 20, top + 34, top + 48):
        s.line(cx + 6, yy, cx + 46, yy, c, 1.2, opacity=0.5)
    s.arc(cx - 6, top + 40, 36, 60, 300, c, 1.4, dash="3 4", opacity=0.8)
    s.arc(cx - 6, top + 40, 20, 70, 290, c, 1.4, dash="3 4", opacity=0.5)


def _ic_aperture(s, cx, top, w, h, c):
    for yy in (top + 16, top + 62):
        s.line(cx - 44, yy, cx - 8, top + 39, c, 1.3, opacity=0.8)
    s.line(cx - 44, top + 39, cx - 8, top + 39, c, 1.3, opacity=0.8)
    s.rect(cx - 8, top + 6, 6, 66, fill=c, stroke="none", rx=2, opacity=0.8)
    s.rect(cx + 4, top + 14, 4, 50, fill=SKY, stroke="none", rx=2, opacity=0.6)
    s.circle(cx + 26, top + 39, 5, fill=c)


def _ic_detector(s, cx, top, w, h, c):
    s.polygon([(cx - 22, top + 16), (cx - 22, top + 62), (cx + 12, top + 39)], fill=c, fill_op=0.35, stroke=c, sw=1.5)
    s.line(cx + 12, top + 14, cx + 12, top + 64, c, 2)
    s.line(cx - 40, top + 39, cx - 22, top + 39, c, 1.5)
    s.line(cx + 12, top + 39, cx + 40, top + 39, c, 1.5)
    s.arrow(cx - 44, top + 12, cx - 28, top + 30, AMBER, 1.6, head=6)
    s.path(f"M{fmt(cx + 14)},{fmt(top + 39)} h8 l4 -16 l5 30 l5 -22 l4 8 h10", stroke=c, sw=1.6)


def _ic_tdc(s, cx, top, w, h, c):
    base = top + 66
    heights = [4, 6, 8, 14, 40, 54, 30, 12, 8, 6, 5, 4]
    for i, hh in enumerate(heights):
        s.rect(cx - 42 + i * 7, base - hh, 5.5, hh, fill=c, stroke="none", rx=1, opacity=0.5 + 0.5 * hh / 54)
    s.line(cx - 44, base, cx + 46, base, BORDER2, 1.2)
    s.line(cx - 42 + 5 * 7 + 2.7, top + 2, cx - 42 + 5 * 7 + 2.7, base, AMBER, 1.4, dash="3 3")
    s.circle(cx - 42 + 5 * 7 + 2.7, top + 2, 3, fill=AMBER)


def _ic_point(s, cx, top, w, h, c):
    rng = random.Random(9)
    pts = []
    for i in range(70):
        t = rng.random()
        xx = cx - 36 + t * 72
        yy = top + 22 + 16 * math.sin(t * math.pi) * rng.uniform(0.6, 1.0) + rng.uniform(-3, 3)
        pts.append((xx, yy))
    for i in range(24):
        pts.append((cx - 30 + rng.random() * 60, top + 58 + rng.uniform(-4, 4)))
    s.dots(pts, r=1.5, color=c, opacity=0.95)


def photon_to_point():
    s = SVG("From photon to point", "Hardware · the measurement chain")
    stages = [
        ("Emitter", "pulsed laser diode", "E_p · 905 / 1550 nm", TEAL, _ic_emitter),
        ("TX optics", "collimate + scan", "divergence θ", SKY, _ic_lens),
        ("Channel", "atmosphere", "T = e^(−2βR)", AMBER, _ic_channel),
        ("Target", "diffuse surface", "reflectivity ρ", AMBER, _ic_target),
        ("RX optics", "aperture + filter", "A_r", SKY, _ic_aperture),
        ("Detector", "PIN · APD · SPAD", "PDE", VIOLET, _ic_detector),
        ("Timing", "TDC / ADC / TCSPC", "Δt → R = cΔt/2", VIOLET, _ic_tdc),
        ("Point", "range + intensity", "(x, y, z, t, I)", TEAL, _ic_point),
    ]
    n = len(stages)
    gap = 10
    w = (CW - gap * (n - 1)) / n
    y0, hh = 76, 226
    for i, (name, sub, quant, color, icon) in enumerate(stages):
        x = ML + i * (w + gap)
        s.rect(x, y0, w, hh, fill=SURFACE2, stroke=BORDER, rx=14, sw=1, opacity=0.92)
        s.text(x + 12, y0 + 20, f"{i + 1}", 11, color, weight=700, mono=True)
        icon(s, x + w / 2, y0 + 26, w, 78, color)
        s.text(x + w / 2, y0 + 142, name, 13, TEXT, "middle", 600)
        s.wrap(x + w / 2, y0 + 160, w - 12, sub, 11.5, MUTED, anchor="middle", lh=1.3)
        s.pill(x + w / 2, y0 + hh - 36, quant, color, size=10.5, h=22, anchor="middle", mono=True)
        if i < n - 1:
            s.arrow(x + w + 1.5, y0 + 66, x + w + gap - 1.5, y0 + 66, BORDER2, 1.8, head=7)
    # What each block changes
    yb = 316
    s.rect(ML, yb, CW, 218, fill=SURFACE2, stroke=BORDER, rx=14, sw=1, opacity=0.75)
    cols = [
        ("Timing", TEAL, ["Δt = 2R / c", "1 ns round trip ≈ 15 cm", "400 ns ↔ 60 m"], "Range precision is timing precision."),
        ("Energy", AMBER, ["E_ph = hc / λ = 2.20 × 10⁻¹⁹ J", "E_rx ∝ E_p · ρ · A_r · T / (πR²)", "R⁻² resolved · R⁻⁴ underfilled"], "Every block multiplies the budget."),
        ("Detection", VIOLET, ["N_s = PDE · E_rx / E_ph", "SNR ≈ N_s / √(N_s + N_b)", "SNR sets P_d and range precision"], "Background and PDE decide the tail."),
    ]
    cw = CW / 3
    for i, (title, color, lines, note) in enumerate(cols):
        x = ML + i * cw
        if i:
            s.line(x, yb + 18, x, yb + 200, BORDER, 1)
        s.text(x + 22, yb + 30, title.upper(), 10.5, color, weight=700, mono=True, ls=1.4)
        yy = yb + 58
        for j, ln in enumerate(lines):
            s.text(x + 22, yy, ln, 13 if j == 0 else 12.5, TEXT if j == 0 else MUTED, mono=True)
            yy += 24
        s.text(x + 22, yb + 160, note, 12, FAINT, italic=True)
        # mini visual
        vx, vy = x + 22, yb + 184
        if i == 0:
            s.line(vx, vy, vx + 150, vy, BORDER2, 1.4)
            for k in range(7):
                s.line(vx + k * 25, vy - 5, vx + k * 25, vy + 5, BORDER2, 1.4)
            s.circle(vx + 100, vy, 3.5, fill=TEAL)
            s.text(vx + 100, vy + 20, "1 ns = 15 cm", 11, TEAL, "middle")
        elif i == 1:
            data = [(t, 1 / t ** 2) for t in [1 + k * 0.5 for k in range(60)]]
            pts = [(vx + (math.log10(t)) * 150, vy + 10 - math.log10(v) * -8 - 18) for t, v in data]
            pts = [(vx + (math.log10(t)) * 75, vy - 4 + math.log10(v) * 9) for t, v in data]
            s.path(poly_path(pts), stroke=AMBER, sw=2)
            s.text(vx + 150, vy + 8, "R⁻²  (R⁻⁴ when underfilled)", 11, AMBER, "end")
        else:
            rng = random.Random(3)
            for k in range(26):
                hh = 4 + 26 * gauss(k, 15, 2.6) + rng.random() * 3
                s.rect(vx + k * 5.8, vy + 6 - hh, 4.4, hh, fill=VIOLET, stroke="none", rx=1, opacity=0.85)
            s.text(vx + 150, vy + 8, "counts per TDC bin", 11, VIOLET, "end")
    return s.render()


# --------------------------------------------------------------------------
# fig-range-equation
# --------------------------------------------------------------------------
def range_equation():
    s = SVG("The LiDAR link budget", "Hardware · optics and radiometry")
    px, py, pw, ph = ML, 68, 536, 296
    s.panel(px, py, pw, ph, "Geometry of a resolved, diffuse target", TEAL)
    ground = py + 236
    s.line(px + 20, ground, px + pw - 20, ground, BORDER2, 1.2)
    for k in range(12):
        s.line(px + 30 + k * 42, ground, px + 22 + k * 42, ground + 5, BORDER, 1)
    # sensor
    sx, sy = px + 70, ground - 18
    s.rect(sx - 26, sy - 30, 52, 46, fill=SURFACE2, stroke=TEAL, rx=6, sw=1.6)
    s.circle(sx + 26, sy - 8, 5, fill=TEAL)
    s.text(sx, ground + 20, "LiDAR", 12, TEAL, "middle", 600)
    s.text(sx, ground + 36, "E_p, θ", 11.5, MUTED, "middle", mono=True)
    # beam cone
    tx = px + 430
    s.polygon([(sx + 26, sy - 8), (tx, sy - 92), (tx, sy + 76)], fill=TEAL, fill_op=0.1, stroke="none")
    s.line(sx + 26, sy - 8, tx, sy - 92, TEAL, 1.2, opacity=0.85)
    s.line(sx + 26, sy - 8, tx, sy + 76, TEAL, 1.2, opacity=0.85)
    s.line(sx + 26, sy - 8, tx, sy - 8, TEAL, 1.4, dash="5 4", opacity=0.7)
    # target
    s.rect(tx, sy - 110, 22, 210, fill=AMBER, stroke=AMBER, rx=4, fill_op=0.35, sw=1.5)
    s.text(tx + 11, sy - 122, "target", 12, AMBER, "middle", 600)
    s.text(tx + 11, sy + 126, "reflectivity ρ", 11.5, MUTED, "middle")
    # footprint bracket
    s.line(tx - 10, sy - 92, tx - 10, sy + 76, AMBER, 1.4)
    for yy in (sy - 92, sy + 76):
        s.line(tx - 16, yy, tx - 4, yy, AMBER, 1.4)
    s.text(tx - 18, sy - 4, "footprint", 11.5, AMBER, "end", 600)
    s.text(tx - 18, sy + 11, "D ≈ R·θ", 11.5, AMBER, "end", mono=True)
    # Lambertian lobe (return spreading into a hemisphere)
    s.ellipse(tx + 4, sy - 8, 150, 110, fill=AMBER, fill_op=0.06, stroke=AMBER, sw=1.2, dash="4 5", opacity=0.9)
    for ang in (150, 170, 190, 210):
        ex, ey = tx + 4 + 150 * math.cos(math.radians(ang)), sy - 8 + 110 * math.sin(math.radians(ang))
        s.line(tx + 4, sy - 8, ex, ey, AMBER, 1, opacity=0.45)
    s.text(tx - 60, sy - 100, "Lambertian return spreads into a hemisphere", 11.5, AMBER, "end")
    # collected return into aperture
    for yy in (sy - 26, sy - 8, sy + 10):
        s.line(tx - 8, sy - 8, sx + 26, yy, AMBER, 1.4, opacity=0.9)
    s.head(sx + 30, sy - 8, math.pi, AMBER, 7)
    s.rect(sx + 22, sy - 32, 8, 48, fill=SKY, stroke="none", rx=2, opacity=0.9)
    s.text(sx + 40, sy - 48, "aperture A_r", 11.5, SKY, 600)
    # range dimension
    dy = ground + 56
    s.arrow(sx, dy, tx + 11, dy, TEAL2, 1.6, head=7, both=True)
    s.text((sx + tx) / 2, dy + 17, "range R", 12, TEAL2, "middle", 600)
    s.line(sx, sy + 20, sx, dy + 4, BORDER2, 1, dash="2 3")
    s.line(tx + 11, sy + 78, tx + 11, dy + 4, BORDER2, 1, dash="2 3")
    s.arc(sx + 26, sy - 8, 70, -32, 32, TEAL, 1.4, opacity=0.9)
    s.text(sx + 104, sy - 6, "θ", 13, TEAL, "middle", 600, italic=True)

    # Equations column
    ex, ew = px + pw + 16, CW - pw - 16
    cards = [
        ("Resolved target (fills the beam)", "E_rx ≈ E_p · ρ · A_r / (π R²) · T_rt", TEAL),
        ("Underfilled target (A_t < spot)", "E_rx ∝ E_p · ρ · A_t · A_r / R⁴ · T_rt", AMBER),
        ("Photons detected and SNR", "N_s = PDE · E_rx / E_ph    SNR ≈ N_s / √(N_s + N_b)", VIOLET),
    ]
    yy = py
    for title, formula, color in cards:
        s.rect(ex, yy, ew, 92, fill=SURFACE2, stroke=BORDER, rx=12, sw=1, opacity=0.85)
        s.rect(ex, yy + 14, 3, 64, fill=color, stroke="none", rx=1.5)
        s.text(ex + 14, yy + 24, title, 12.5, TEXT, weight=600)
        s.wrap(ex + 14, yy + 46, ew - 26, formula, 12.5, color, mono=True, lh=1.5)
        yy += 104
    s.text(ex, yy + 8, "T_rt = e^(−2βR) is the two-way atmospheric transmission.", 11.5, FAINT, italic=True)

    # Bottom: signal vs range (log-log) and scaling notes
    by = py + ph + 12
    s.panel(ML, by, CW, BOTTOM - by + 4, "Received signal falls fast — and faster for small targets", AMBER)
    mx, my = s.axes(ML + 60, by + 56, 250, 104, (1, 200), (1e-4, 1), xticks=[(1, "1"), (10, "10"), (100, "100")], yticks=[(1, "1"), (1e-2, "10⁻²"), (1e-4, "10⁻⁴")],
                   logx=True, logy=True, xlabel="range R (m)", ylabel="relative signal")
    r2 = [(t, 1 / t ** 2) for t in [10 ** (k / 20) for k in range(0, 47)]]
    r4 = [(t, 1 / t ** 4 * 1e2) for t in [10 ** (k / 20) for k in range(0, 47)]]
    s.curve(r2, mx, my, TEAL, smooth=False)
    s.curve(r4, mx, my, AMBER, smooth=False)
    s.text(mx(60), my(1 / 60 ** 2) - 8, "1/R²  resolved", 11.5, TEAL, "end", 600)
    s.text(mx(80), my(1 / 80 ** 4 * 1e2) + 16, "1/R⁴  underfilled", 11.5, AMBER, "end", 600)
    s.line(mx(100), by + 56, mx(100), by + 160, BORDER2, 1, dash="3 3")
    s.text(mx(100), by + 50, "100 m", 11, MUTED, "middle")
    nx = ML + 372
    s.text(nx, by + 62, "Same pulse energy, different system:", 12.5, TEXT, weight=600)
    notes = [("aperture area ×2", "received energy ×2"), ("gate 10 ns → 100 ns", "background ×10"), ("range ×2", "signal ÷4 resolved · ÷16 underfilled")]
    yy = by + 90
    for a, b in notes:
        s.circle(nx + 4, yy - 4, 3, fill=AMBER)
        s.text(nx + 16, yy, a, 12.5, TEXT)
        s.text(nx + 180, yy, "→  " + b, 12.5, MUTED)
        yy += 26
    s.wrap(nx, by + 180, 500, "Small debris far away is therefore much harder than a large diffuse target at the same range: the underfilled case loses two extra powers of R.", 12, FAINT, italic=True)
    return s.render()


# --------------------------------------------------------------------------
# fig-ranging-waveforms
# --------------------------------------------------------------------------
def ranging_waveforms():
    s = SVG("Four ways to measure time of flight", "Hardware · ranging principles")
    pw, ph = (CW - 12) / 2, 224
    panels = [(ML, 68), (ML + pw + 12, 68), (ML, 68 + ph + 12), (ML + pw + 12, 68 + ph + 12)]

    # 1. Pulsed dToF
    px, py = panels[0]
    s.panel(px, py, pw, ph, "Pulsed direct time of flight (dToF)", TEAL, tag="R = c·Δt / 2")
    ax, ay, aw, ah = px + 50, py + 54, pw - 76, 112
    mx, my = s.axes(ax, ay, aw, ah, (0, 100), (0, 1.1), xticks=[0, 25, 50, 75, 100], yticks=[], xlabel="time (ns)")
    s.curve([(t, gauss(t, 12, 3)) for t in range(0, 40)], mx, my, TEAL, area=False, sw=2.4)
    s.curve([(t, 0.72 * gauss(t, 60, 3.4)) for t in range(30, 95)], mx, my, AMBER, area=False, sw=2.4)
    s.line(ax, my(0.32), ax + aw, my(0.32), RED, 1.2, dash="5 4")
    s.text(ax + aw - 4, my(0.32) - 6, "threshold", 11, RED, "end")
    s.text(mx(12), my(1) - 8, "TX pulse", 11.5, TEAL, "middle", 600)
    s.text(mx(60), my(0.74) - 10, "return", 11.5, AMBER, "middle", 600)
    s.arrow(mx(12), ay + 6, mx(60), ay + 6, TEXT, 1.3, head=6, both=True)
    s.text((mx(12) + mx(60)) / 2, ay + 2, "Δt", 12, TEXT, "middle", 600, italic=True)
    s.text(px + 16, py + ph - 14, "Stop the clock when the return crosses the threshold.", 11.5, MUTED)

    # 2. AMCW phase
    px, py = panels[1]
    s.panel(px, py, pw, ph, "AMCW / indirect ToF (phase)", SKY, tag="R = c·Δφ / (4π f_m)")
    ax, ay, aw, ah = px + 50, py + 54, pw - 76, 112
    mx, my = s.axes(ax, ay, aw, ah, (0, 100), (-1.2, 1.2), xticks=[0, 25, 50, 75, 100], yticks=[], xlabel="time (ns)")
    s.line(ax, my(0), ax + aw, my(0), BORDER2, 1)
    s.curve([(t, math.sin(2 * math.pi * t / 40)) for t in range(0, 101)], mx, my, SKY, area=False)
    s.curve([(t, math.sin(2 * math.pi * t / 40 - 1.1)) for t in range(0, 101)], mx, my, AMBER, area=False)
    z1, z2 = 0.0, 1.1 / (2 * math.pi) * 40
    s.line(mx(z1), my(1.15), mx(z1), my(-1.15), BORDER2, 1, dash="3 3")
    s.line(mx(z2), my(1.15), mx(z2), my(-1.15), BORDER2, 1, dash="3 3")
    s.arrow(mx(z1), ay - 4, mx(z2), ay - 4, TEXT, 1.3, head=6, both=True)
    s.text((mx(z1) + mx(z2)) / 2, ay - 8, "Δφ", 12, TEXT, "middle", 600, italic=True)
    s.text(ax + aw - 6, my(0.95), "TX", 11.5, SKY, "end", 600)
    s.text(ax + aw - 6, my(-0.95), "RX (phase-shifted)", 11.5, AMBER, "end", 600)
    s.text(px + 16, py + ph - 14, "Periodic → range ambiguity every c / (2 f_m).", 11.5, MUTED)

    # 3. FMCW
    px, py = panels[2]
    s.panel(px, py, pw, ph, "FMCW chirp and beat tone", VIOLET, tag="f_b ∝ R")
    ax, ay, aw, ah = px + 50, py + 54, pw - 76, 112
    mx, my = s.axes(ax, ay, aw, ah, (0, 100), (0, 100), xticks=[0, 25, 50, 75, 100], yticks=[0, 50, 100], xlabel="time (µs)", ylabel="frequency")

    def ramp(t):
        return 12 + 76 * ((t % 50) / 50)

    s.curve([(t, ramp(t)) for t in range(0, 101)], mx, my, VIOLET, area=False, smooth=False)
    s.curve([(t, ramp(t - 7)) for t in range(7, 101)], mx, my, AMBER, area=False, smooth=False, dash="5 4")
    s.arrow(mx(30), my(ramp(30)), mx(30), my(ramp(23)), TEXT, 1.3, head=6, both=True)
    s.text(mx(30) + 6, my(ramp(30)) + 12, "f_b", 12, TEXT, 600, italic=True)
    s.text(ax + aw - 6, my(88), "TX chirp", 11.5, VIOLET, "end", 600)
    s.text(ax + aw - 6, my(22), "RX (delayed)", 11.5, AMBER, "end", 600)
    s.text(px + 16, py + ph - 14, "Range from the beat frequency; radial velocity from the Doppler shift.", 11.5, MUTED)

    # 4. TCSPC histogram
    px, py = panels[3]
    s.panel(px, py, pw, ph, "Photon-counting histogram (TCSPC)", AMBER, tag="peak bin → R")
    ax, ay, aw, ah = px + 50, py + 54, pw - 76, 112
    mx, my = s.axes(ax, ay, aw, ah, (0, 64), (0, 60), xticks=[0, 16, 32, 48, 64], yticks=[], xlabel="TDC bin (1 ns)")
    rng = random.Random(11)
    bins = list(range(1, 64))
    vals = [4 + rng.random() * 3 + 48 * gauss(b, 38, 2.6) + 9 * math.exp(-(b - 41) / 6) * (b > 40) for b in bins]
    s.hist(bins, vals, mx, my, color=AMBER)
    s.line(ax, my(6), ax + aw, my(6), RED, 1.2, dash="5 4")
    s.text(ax + 4, my(6) - 6, "background floor", 11, RED)
    s.text(mx(38), my(52) - 6, "return peak", 11.5, AMBER, "middle", 600)
    s.text(mx(54), my(18), "afterpulse tail", 11, MUTED, "middle")
    s.text(px + 16, py + ph - 14, "Many pulses accumulate; pile-up distorts early and late bins.", 11.5, MUTED)
    return s.render()


# --------------------------------------------------------------------------
# fig-scanning-architectures
# --------------------------------------------------------------------------
def scanning_architectures():
    s = SVG("How the beam covers the field of view", "Hardware · scanning architectures")
    pw = (CW - 36) / 4
    ph = BOTTOM - 68
    cols = [
        ("Mechanical spinning", "360° multi-beam", TEAL, "spinning",
         ["360° azimuth, fixed vertical FoV", "mature multi-beam (8–128 rings)", "uniform angular density"],
         ["moving parts: bearing, motor, encoder", "short dwell per direction; not ROI-adaptive"]),
        ("MEMS mirror", "raster / Lissajous", SKY, "mems",
         ["compact, no full rotation", "fast 2D scan: concentrate pulses in an ROI"],
         ["limited FoV (typically 20–120°)", "fragile mirror, resonance", "temperature and age drift"]),
        ("Optical phased array", "solid-state steering", VIOLET, "opa",
         ["no moving parts", "random-access beam steering"],
         ["phase errors → sidelobes (ghost beams)", "efficiency and thermal tuning", "2D FoV and range still limited"]),
        ("Flash", "single-shot illumination", AMBER, "flash",
         ["one pulse lights the whole FoV", "robust: no scanner", "good close-range fill"],
         ["energy spread → short range", "full-FoV sunlight and background"]),
    ]
    for i, (title, sub, color, kind, plus, minus) in enumerate(cols):
        px, py = ML + i * (pw + 12), 68
        s.rect(px, py, pw, ph, fill=SURFACE2, stroke=BORDER, rx=14, sw=1, opacity=0.9)
        s.text(px + 16, py + 24, title, 13.5, TEXT, weight=600)
        s.text(px + 16, py + 41, sub, 11.5, color, weight=600)
        cx, cy = px + pw / 2, py + 140
        if kind == "spinning":
            for r in (22, 44, 66):
                s.circle(cx, cy, r, fill="none", stroke=BORDER2, sw=1, stroke_op=0.8)
            for k in range(24):
                a = math.radians(k * 15)
                s.line(cx + 10 * math.cos(a), cy + 10 * math.sin(a), cx + 70 * math.cos(a), cy + 70 * math.sin(a), BORDER2, 1, opacity=0.6)
            s.arc(cx, cy, 74, -28, 28, fill=TEAL, fill_op=0.16, stroke="none")
            s.line(cx, cy, cx + 86, cy, TEAL, 2.2)
            s.head(cx + 86, cy, 0, TEAL, 7)
            s.circle(cx, cy, 7, fill=TEAL)
            s.arc(cx, cy, 92, -160, -120, TEXT, 1.4)
            s.head(cx + 92 * math.cos(math.radians(-120)), cy + 92 * math.sin(math.radians(-120)), math.radians(-30), TEXT, 6)
            s.text(cx - 2, cy - 100, "360°", 12, TEXT, "middle", 600)
        elif kind == "mems":
            s.rect(px + 34, cy - 66, pw - 68, 132, fill=SURFACE, stroke=BORDER2, rx=6, sw=1)
            yy = cy - 60
            while yy <= cy + 60:
                s.line(px + 40, yy, px + pw - 40, yy, BORDER2, 1, opacity=0.55)
                yy += 15
            t = 0
            pts = []
            while t <= 2 * math.pi:
                pts.append((cx + 46 * math.sin(2 * t) * 0.9, cy + 44 * math.sin(3 * t)))
                t += 0.08
            s.path(poly_path(pts), stroke=SKY, sw=1.6, opacity=0.95)
            s.rect(px + 92, cy - 36, 60, 60, fill=SKY, stroke=SKY, rx=6, fill_op=0.12, sw=1.2, dash="4 3")
            s.text(cx, cy + 100, "ROI dwell", 11.5, SKY, "middle", 600)
        elif kind == "opa":
            for k in range(7):
                bx = cx - 60 + k * 20
                s.rect(bx - 6, cy + 60, 12, 16, fill=VIOLET, stroke=VIOLET, rx=2, fill_op=0.5)
                ang = math.radians(35 - k * 12)
                s.line(bx, cy + 56, bx + 14 * math.cos(ang), cy + 56 - 14 * math.sin(ang), VIOLET, 1.4)
            s.arrow(cx, cy + 52, cx + 40, cy - 70, VIOLET, 2.4, head=9)
            s.arrow(cx - 30, cy + 52, cx - 74, cy - 40, VIOLET, 1.2, head=6, opacity=0.45)
            s.arrow(cx + 30, cy + 52, cx + 86, cy - 34, VIOLET, 1.2, head=6, opacity=0.45)
            s.text(cx + 44, cy - 80, "main beam", 11.5, VIOLET, 600)
            s.text(cx + 60, cy - 18, "sidelobe", 11, VIOLET, opacity=0.8)
            s.text(cx - 60, cy - 22, "sidelobe", 11, VIOLET, anchor="end", opacity=0.8)
            s.text(cx, cy + 100, "phase shifters set the beam direction", 11.5, MUTED, "middle")
        else:
            s.rect(cx - 26, cy - 86, 52, 16, fill=SURFACE, stroke=AMBER, rx=4, sw=1.4)
            s.polygon([(cx - 20, cy - 70), (cx + 20, cy - 70), (cx + 96, cy + 56), (cx - 96, cy + 56)], fill=AMBER, fill_op=0.12, stroke="none")
            for k in range(-3, 4):
                s.line(cx + k * 6, cy - 70, cx + k * 28, cy + 56, AMBER, 0.8, opacity=0.35)
            s.rect(cx - 96, cy + 56, 192, 36, fill=SURFACE, stroke=BORDER2, rx=4, sw=1)
            for k in range(1, 8):
                s.line(cx - 96 + k * 24, cy + 56, cx - 96 + k * 24, cy + 92, BORDER, 1)
            s.line(cx - 96, cy + 74, cx + 96, cy + 74, BORDER, 1)
            s.car_side(cx - 50, cy + 74, 46, AMBER)
            s.person_side(cx + 60, cy + 74, 30, AMBER)
            s.text(cx, cy - 100, "one pulse → whole FoV", 11.5, AMBER, "middle", 600)
            s.text(cx, cy + 110, "2D detector array", 11.5, MUTED, "middle")
        plus_minus(s, px + 16, py + 262, pw - 28, plus, minus)
    return s.render()


# --------------------------------------------------------------------------
# fig-emitter-families
# --------------------------------------------------------------------------
def emitter_families():
    s = SVG("Emitter families", "Hardware · laser sources")
    pw = (CW - 24) / 3
    ph = BOTTOM - 68
    cols = [
        ("Edge-emitting laser (EEL)", "905 nm workhorse", TEAL, "eel",
         ["high peak power per emitter", "30–50% wall-plug efficiency", "mature and low cost at 905 nm"],
         ["strongly astigmatic beam → fast-axis collimation", "thermal wavelength drift"], "30–50%"),
        ("VCSEL array", "2D, addressable", SKY, "vcsel",
         ["circular, low-divergence beam", "wafer-testable, good reliability", "addressable zones = electronic ROI"],
         ["lower power per emitter → large arrays", "thermal density and many driver channels"], "~25%"),
        ("1550 nm seed + fiber MOPA", "eye-safer µJ pulses", AMBER, "mopa",
         ["eye-safer wavelength allows more pulse energy", "fiber delivery and beam shaping"],
         ["10–15% wall-plug efficiency → heat", "InGaAs/Ge receivers; higher BOM"], "10–15%"),
    ]
    for i, (title, sub, color, kind, plus, minus, eff) in enumerate(cols):
        px, py = ML + i * (pw + 12), 68
        s.rect(px, py, pw, ph, fill=SURFACE2, stroke=BORDER, rx=14, sw=1, opacity=0.9)
        s.text(px + 16, py + 24, title, 13.5, TEXT, weight=600)
        s.text(px + 16, py + 41, sub, 11.5, color, weight=600)
        cx, cy = px + pw / 2, py + 132
        if kind == "eel":
            bx, by = cx - 92, cy - 30
            s.rect(bx, by, 86, 14, fill=SURFACE, stroke=color, rx=2, sw=1.2)
            s.rect(bx, by + 14, 86, 10, fill=color, stroke="none", opacity=0.7)
            s.rect(bx, by + 24, 86, 14, fill=SURFACE, stroke=color, rx=2, sw=1.2)
            s.text(bx - 4, by + 10, "p", 11, MUTED, "end")
            s.text(bx - 4, by + 21, "active stripe", 10.5, color, "end")
            s.text(bx - 4, by + 36, "n", 11, MUTED, "end")
            for yy in (by + 6, by + 32):
                s.line(bx - 30, yy, bx, yy, MUTED, 2)
                s.line(bx + 86, yy, bx + 112, yy, MUTED, 2)
            s.polygon([(bx + 86, by + 19), (bx + 132, cy - 44), (bx + 132, cy + 44)], fill=color, fill_op=0.12, stroke="none")
            s.ellipse(bx + 132, cy, 7, 46, fill=color, fill_op=0.45, stroke=color, sw=1.2)
            s.ellipse(bx + 158, cy, 7, 14, fill=color, fill_op=0.45, stroke=color, sw=1.2)
            s.text(bx + 150, cy - 56, "fast axis", 11, color, "middle")
            s.text(bx + 172, cy + 24, "slow axis", 11, MUTED, "middle")
            s.text(cx, cy + 66, "astigmatic beam: wide vertically, narrow horizontally", 11.5, MUTED, "middle")
        elif kind == "vcsel":
            for r in range(4):
                for c in range(5):
                    on = r in (1, 2)
                    s.circle(cx - 64 + c * 32, cy - 48 + r * 30, 9, fill=color if on else SURFACE, stroke=color, sw=1.3, opacity=0.9 if on else 0.6)
                    if on:
                        s.circle(cx - 64 + c * 32, cy - 48 + r * 30, 3.5, fill=BG)
            s.text(cx - 84, cy - 18, "rows 2–3 fired", 11, color, "end", 600)
            s.polygon([(cx + 100, cy - 18), (cx + 136, cy - 30), (cx + 136, cy + 30), (cx + 100, cy + 18)], fill=color, fill_op=0.15, stroke="none")
            s.line(cx + 100, cy - 18, cx + 136, cy - 30, color, 1.2)
            s.line(cx + 100, cy + 18, cx + 136, cy + 30, color, 1.2)
            s.text(cx + 118, cy - 40, "circular beam", 11, color, "middle")
            s.text(cx, cy + 66, "each cell is a surface-emitting cavity on a chip", 11.5, MUTED, "middle")
        else:
            s.rect(cx - 120, cy - 18, 46, 36, fill=SURFACE, stroke=color, rx=4, sw=1.4)
            s.text(cx - 97, cy + 4, "seed", 11.5, TEXT, "middle", 600)
            s.arrow(cx - 72, cy, cx - 48, cy, color, 1.8)
            s.rect(cx - 46, cy - 14, 26, 28, fill=SURFACE, stroke=color, rx=4, sw=1.4)
            s.text(cx - 33, cy + 4, "ISO", 10.5, color, "middle", 600)
            s.arrow(cx - 18, cy, cx + 2, cy, color, 1.8)
            s.circle(cx + 34, cy, 34, fill="none", stroke=color, sw=5, stroke_op=0.55)
            s.circle(cx + 34, cy, 22, fill="none", stroke=color, sw=3, stroke_op=0.35)
            s.text(cx + 34, cy + 4, "Yb/Er", 11, TEXT, "middle", 600)
            s.rect(cx + 18, cy + 46, 52, 18, fill=SURFACE, stroke=AMBER, rx=3, sw=1.2)
            s.text(cx + 44, cy + 59, "pump", 10.5, AMBER, "middle", 600)
            s.arrow(cx + 44, cy + 44, cx + 40, cy + 32, AMBER, 1.5, head=5)
            s.arrow(cx + 70, cy, cx + 96, cy, color, 1.8)
            s.line(cx + 104, cy - 18, cx + 104, cy + 18, color, 3)
            s.line(cx + 114, cy - 12, cx + 114, cy + 12, color, 3, opacity=0.6)
            s.text(cx + 110, cy + 34, "collimator", 10.5, MUTED, "middle")
            s.text(cx - 10, cy - 40, "1550 nm", 11.5, color, "middle", 600, mono=True)
            s.text(cx, cy + 80, "fiber amplifier raises a low-power seed to µJ pulses", 11.5, MUTED, "middle")
        # efficiency meter
        ey = py + 232
        s.text(px + 16, ey, "wall-plug efficiency", 11, FAINT, weight=600, upper=True, ls=0.6)
        s.rect(px + 16, ey + 9, pw - 32, 8, fill=SURFACE, stroke=BORDER, rx=4, sw=1)
        frac = {"30–50%": (0.30, 0.50), "~25%": (0.2, 0.3), "10–15%": (0.10, 0.15)}[eff]
        s.rect(px + 16 + (pw - 32) * frac[0], ey + 9, (pw - 32) * (frac[1] - frac[0]), 8, fill=color, stroke="none", rx=4)
        s.text(px + pw - 16, ey, eff, 11.5, color, "end", 600, mono=True)
        plus_minus(s, px + 16, ey + 46, pw - 28, plus, minus)
    return s.render()


# --------------------------------------------------------------------------
# fig-detector-families
# --------------------------------------------------------------------------
def detector_families():
    s = SVG("Detector families", "Hardware · photodetectors")
    pw = (CW - 36) / 4
    ph = BOTTOM - 68
    cols = [
        ("PIN photodiode", "gain = 1", TEAL, "pin", "linear, fast, wide dynamic range", "needs a TIA; weak signals buried in noise", "Si (visible–905 nm), InGaAs/Ge (1550 nm)"),
        ("Avalanche diode (APD)", "gain ≈ 10–100", SKY, "apd", "internal gain, still linear", "excess noise F ≈ 2–4; bias and temperature drift", "Si (905 nm), InGaAs/Ge (1550 nm)"),
        ("SPAD (Geiger mode)", "1 photon → 1 pulse", VIOLET, "spad", "binary timing; single-photon sensitivity", "dead time, afterpulsing, pile-up, dark counts", "Si arrays (905 nm); 1550 nm less mature"),
        ("SiPM (SPAD array)", "sum of microcells", AMBER, "sipm", "photon-number-ish output with timing", "saturation, optical and electrical crosstalk", "Si (905 nm); large arrays are costly"),
    ]
    for i, (title, gain, color, kind, strength, weak, mats) in enumerate(cols):
        px, py = ML + i * (pw + 12), 68
        s.rect(px, py, pw, ph, fill=SURFACE2, stroke=BORDER, rx=14, sw=1, opacity=0.9)
        s.text(px + 16, py + 24, title, 13.5, TEXT, weight=600)
        s.pill(px + 16, py + 34, gain, color, size=11, h=22)
        cx, cy = px + pw / 2, py + 150
        # photon arrow
        s.arrow(cx - 92, cy - 44, cx - 50, cy - 14, AMBER, 1.6, head=7)
        s.text(cx - 94, cy - 50, "photons", 11, AMBER)
        if kind == "pin":
            layers = [("p", 0.55), ("i", 0.25), ("n", 0.55)]
            for k, (lab, op) in enumerate(layers):
                s.rect(cx - 46, cy - 30 + k * 24, 92, 24, fill=color, stroke=color, rx=2, fill_op=op, sw=1.2)
                s.text(cx, cy - 13 + k * 24, lab, 11.5, TEXT if op < 0.4 else BG, "middle", 600, italic=True)
            s.line(cx - 56, cy - 18, cx - 46, cy - 18, MUTED, 2)
            s.line(cx - 56, cy + 18, cx - 46, cy + 18, MUTED, 2)
            s.text(cx + 58, cy - 14, "e⁻", 11, TEAL, "middle", 600)
            s.text(cx + 58, cy + 20, "h⁺", 11, AMBER, "middle", 600)
            s.arrow(cx + 2, cy - 2, cx + 2, cy - 24, TEAL, 1.3, head=5)
            s.arrow(cx - 12, cy + 4, cx - 12, cy + 26, AMBER, 1.3, head=5)
        elif kind == "apd":
            layers = [("p", 0.5), ("×", 0.9), ("i", 0.22), ("n", 0.5)]
            for k, (lab, op) in enumerate(layers):
                s.rect(cx - 46, cy - 36 + k * 20, 92, 20, fill=color, stroke=color, rx=2, fill_op=op, sw=1.2)
                s.text(cx, cy - 21 + k * 20, lab, 11.5, BG if op > 0.5 else TEXT, "middle", 600, italic=True)
            rng = random.Random(5)
            for _ in range(10):
                x0, y0 = cx - 36 + rng.random() * 72, cy - 28 + rng.random() * 14
                s.line(x0, y0, x0 + rng.uniform(-6, 6), y0 + rng.uniform(4, 10), TEXT, 1, opacity=0.9)
            s.text(cx + 60, cy - 18, "avalanche", 11, SKY, "middle")
            s.text(cx + 60, cy - 4, "multiplication", 11, SKY, "middle")
        elif kind == "spad":
            s.rect(cx - 46, cy - 30, 92, 30, fill=color, stroke=color, rx=2, fill_op=0.6, sw=1.2)
            s.rect(cx - 46, cy, 92, 24, fill=color, stroke=color, rx=2, fill_op=0.25, sw=1.2)
            s.text(cx, cy - 10, "absorber", 11.5, BG, "middle", 600)
            s.text(cx, cy + 16, "high-field region", 11.5, TEXT, "middle")
            s.path(f"M{fmt(cx - 46)},{fmt(cy - 42)} l-8 0 l-4 -6 l-8 12 l-8 -12 l-8 12 l-4 -6 l-8 0", stroke=AMBER, sw=1.5)
            s.text(cx - 86, cy - 54, "quench R", 10.5, AMBER, "end")
            s.arrow(cx + 46, cy - 15, cx + 92, cy - 15, MUTED, 1.4)
            s.path(f"M{fmt(cx + 50)},{fmt(cy - 34)} h14 v-16 h5 v16 h20", stroke=TEAL2, sw=2)
            s.text(cx + 92, cy - 32, "1 bit", 11, TEAL2, "end", 600)
        else:
            for r in range(3):
                for c in range(4):
                    s.rect(cx - 64 + c * 32, cy - 36 + r * 26, 28, 22, fill=color, stroke=color, rx=3, fill_op=0.22 if (r + c) % 3 else 0.6, sw=1.2)
                    if (r + c) % 3 == 0:
                        s.circle(cx - 50 + c * 32, cy - 25 + r * 26, 3.5, fill=BG)
            s.text(cx, cy + 10, "microcells fire independently, output is summed", 11, MUTED, "middle")
            s.path(f"M{fmt(cx + 70)},{fmt(cy - 30)} h8 v-10 h5 v10 h8 v-20 h5 v20 h8 v-14 h5 v14 h10", stroke=AMBER, sw=2)
            s.text(cx + 98, cy + 4, "analog", 10.5, AMBER, "end")
        # mini response chart: light in (x) -> output (y)
        gx, gy, gw, gh = px + 26, py + 250, pw - 52, 78
        s.line(gx, gy + gh, gx + gw, gy + gh, BORDER2, 1)
        s.line(gx, gy + gh, gx, gy, BORDER2, 1)
        s.text(gx, gy - 8, "output vs. incident light", 10.5, FAINT)
        if kind == "pin":
            s.line(gx, gy + gh, gx + gw, gy + 6, color, 2)
        elif kind == "apd":
            s.line(gx, gy + gh, gx + gw * 0.42, gy + 4, color, 2)
            rng = random.Random(2)
            for k in range(10):
                xx = gx + gw * 0.42 * k / 10
                s.circle(xx, gy + gh - (gh - 4) * k / 10 + rng.uniform(-5, 5), 2, fill=TEXT, opacity=0.8)
        elif kind == "spad":
            rng = random.Random(7)
            for k in range(9):
                xx = gx + 6 + k * (gw - 12) / 9 + rng.uniform(-2, 2)
                s.path(f"M{fmt(xx)},{fmt(gy + gh)} V{fmt(gy + 6)} h6 V{fmt(gy + gh)}", stroke=color, sw=1.6)
        else:
            steps = [(0, 1), (1, 2), (2, 2), (3, 4), (4, 5), (5, 5), (6, 7), (7, 8), (8, 8)]
            pts = []
            for k, v in steps:
                pts.append((gx + gw * k / 8, gy + gh - (gh - 6) * v / 8))
                pts.append((gx + gw * (k + 1) / 8, gy + gh - (gh - 6) * v / 8))
            s.path(poly_path(pts), stroke=color, sw=1.8)
        yy = py + 360
        s.circle(px + 18, yy - 4, 3, fill=TEAL)
        s.wrap(px + 28, yy, pw - 42, strength, 12, MUTED, lh=1.3)
        yy2 = yy + 44
        s.circle(px + 18, yy2 - 4, 3, fill=AMBER)
        s.wrap(px + 28, yy2, pw - 42, weak, 12, MUTED, lh=1.3)
        s.text(px + 16, py + ph - 30, "materials", 10.5, FAINT, weight=600, upper=True, ls=0.6)
        s.wrap(px + 16, py + ph - 14, pw - 30, mats, 11.5, TEXT, lh=1.3)
    s.text(ML, 62, "", 1)
    return s.render()


# --------------------------------------------------------------------------
# fig-spad-histogram
# --------------------------------------------------------------------------
def spad_histogram():
    s = SVG("Anatomy of a SPAD / TCSPC histogram", "Hardware · photon counting")
    px, py, pw, ph = ML, 68, 596, 318
    s.panel(px, py, pw, ph, "128-bin histogram: background + return + afterpulsing", AMBER, tag="synthetic")
    ax, ay, aw, ah = px + 58, py + 52, pw - 84, 206
    mx, my = s.axes(ax, ay, aw, ah, (0, 128), (0, 500), xticks=[0, 32, 64, 96, 128], yticks=[0, 100, 200, 300, 400, 500], xlabel="TDC bin (1 ns per bin)", ylabel="photon counts")
    rng = random.Random(21)
    bins = list(range(128))
    vals = []
    for b in bins:
        v = 42 + rng.gauss(0, 6)
        v += 420 * gauss(b, 56, 3.2) * (1 if b < 56 else 1)
        if b > 58:
            v += 120 * math.exp(-(b - 58) / 7)
        if b > 80:
            v += 28 * math.exp(-(b - 80) / 5)
        vals.append(max(v, 0))
    s.hist(bins, vals, mx, my, color=AMBER, opacity=0.85)
    s.line(ax, my(95), ax + aw, my(95), RED, 1.3, dash="6 4")
    s.text(ax + 6, my(95) - 7, "adaptive threshold (CFAR-style)", 11.5, RED)
    s.text(mx(56), my(470), "signal peak → centroid gives range", 12, AMBER, "middle", 600)
    s.text(mx(20), my(42) + 18, "background floor: sunlight + dark counts", 11.5, MUTED, "middle")
    s.arrow(mx(70), my(150), mx(66), my(112), MUTED, 1.2, head=6)
    s.text(mx(72), my(158), "afterpulse tail", 11.5, MUTED)
    s.text(mx(112), my(80), "background ×5 →\nthreshold must adapt", 11, FAINT, "middle")
    # right column: what can go wrong
    rx, rw = px + pw + 14, CW - pw - 14
    s.text(rx, py + 14, "What can go wrong", 13.5, TEXT, weight=600)
    cases = [
        ("Pile-up", "Early photons saturate the detector; late bins are suppressed → peak shifts nearer.", "pileup", RED),
        ("Afterpulsing", "A trapped carrier re-fires after a fixed delay → tail and bias.", "afterpulse", AMBER),
        ("Timing jitter", "Timing spread widens the peak → random centroid error.", "jitter", SKY),
        ("Walk error", "A fixed threshold crossing moves with pulse amplitude.", "walk", VIOLET),
    ]
    yy = py + 30
    for title, body, kind, color in cases:
        s.rect(rx, yy, rw, 70, fill=SURFACE2, stroke=BORDER, rx=10, sw=1, opacity=0.85)
        gx, gy, gw, gh = rx + 12, yy + 10, 92, 50
        s.line(gx, gy + gh, gx + gw, gy + gh, BORDER2, 1)
        bins2 = list(range(40))
        if kind == "pileup":
            vals2 = [3 + 50 * gauss(b, 18, 3) * (1 - 0.6 * (b > 18)) + 30 * math.exp(-(b - 20) / 4) * (b > 19) for b in bins2]
        elif kind == "afterpulse":
            vals2 = [3 + 46 * gauss(b, 17, 2.5) + 18 * math.exp(-(b - 26) / 3) * (b > 25) for b in bins2]
        elif kind == "jitter":
            vals2 = [3 + 30 * gauss(b, 18, 5.5) for b in bins2]
        else:
            vals2 = [3 + 40 * gauss(b, 16, 2.2) + 24 * gauss(b, 21, 2.2) for b in bins2]
        mx2 = lambda b: gx + gw * b / 40
        my2 = lambda v: gy + gh - gh * v / 58
        s.hist(bins2, vals2, mx2, my2, color=color, opacity=0.9)
        s.text(rx + 116, yy + 24, title, 12.5, TEXT, weight=600)
        s.wrap(rx + 116, yy + 42, rw - 128, body, 11.5, MUTED, lh=1.3)
        yy += 78
    # bottom formula strip
    by = py + ph + 12
    s.rect(ML, by, CW, BOTTOM - by + 2, fill=SURFACE2, stroke=BORDER, rx=12, sw=1, opacity=0.8)
    s.text(ML + 18, by + 26, "Ideal range precision with timing jitter σ_t:", 12.5, TEXT)
    s.text(ML + 300, by + 26, "σ_R = c · σ_t / 2", 13, TEAL, mono=True, weight=600)
    s.text(ML + 470, by + 26, "→  100 ps RMS ≈ 15 mm, before walk and pile-up bias", 12.5, MUTED)
    s.text(ML + 18, by + 48, "Photons detected N = PDE · E_rx / E_ph + background; dark counts add over the whole gate, not just under the peak.", 12, FAINT, italic=True)
    return s.render()


# --------------------------------------------------------------------------
# fig-spad-histogram-tdc
# --------------------------------------------------------------------------
def spad_histogram_tdc():
    s = SVG("From SPAD trigger to TDC bin", "Hardware · timing electronics")
    px, py, pw, ph = ML, 68, 600, 352
    s.panel(px, py, pw, ph, "Timing chain for one laser pulse", VIOLET)
    ax, ay, aw = px + 74, py + 60, pw - 104
    tmax = 110
    mx = lambda t: ax + aw * t / tmax
    # rows
    rows = [("TX pulse", TEAL), ("Return A (strong)", AMBER), ("Return B (weak)", AMBER), ("SPAD trigger", VIOLET), ("TDC bins", SKY), ("Histogram", TEXT)]
    for i, (lab, c) in enumerate(rows):
        y = ay + i * 46
        s.text(ax - 10, y + 4, lab, 11.5, c if c != TEXT else MUTED, "end", 600)
    # TX
    y = ay
    s.path(f"M{fmt(mx(0))},{fmt(y)} " + " ".join(f"L{fmt(mx(t))},{fmt(y - 34 * gauss(t, 4, 1.6))}" for t in [k * 0.5 for k in range(0, 24)]) + f" L{fmt(mx(12))},{fmt(y)}", stroke=TEAL, sw=2, filter=s.glow(TEAL, 2))
    s.line(ax, y, ax + aw, y, BORDER, 1)
    # returns
    y = ay + 46
    s.path(f"M{fmt(mx(0))},{fmt(y)} " + " ".join(f"L{fmt(mx(t))},{fmt(y - 34 * gauss(t, 60, 3))}" for t in [k * 0.5 for k in range(90, 150)]) + f" L{fmt(mx(75))},{fmt(y)}", stroke=AMBER, sw=2, filter=s.glow(AMBER, 2))
    s.line(ax, y, ax + aw, y, BORDER, 1)
    y = ay + 92
    s.path(f"M{fmt(mx(0))},{fmt(y)} " + " ".join(f"L{fmt(mx(t))},{fmt(y - 12 * gauss(t, 92, 3))}" for t in [k * 0.5 for k in range(160, 220)]) + f" L{fmt(mx(108))},{fmt(y)}", stroke=AMBER, sw=2, opacity=0.8)
    s.line(ax, y, ax + aw, y, BORDER, 1)
    s.line(ax, y - 4, ax + aw, y - 4, RED, 1, dash="4 3")
    s.text(ax + aw, y - 8, "comparator threshold", 10.5, RED, "end")
    # SPAD trigger row
    y = ay + 138
    s.line(ax, y, ax + aw, y, BORDER, 1)
    for t, h in ((58.5, 26), (92.6, 26)):
        s.path(f"M{fmt(mx(t))},{fmt(y)} V{fmt(y - h)} h5 V{fmt(y)}", stroke=VIOLET, sw=2, filter=s.glow(VIOLET, 2))
    s.rect(mx(58.5), y - 30, mx(76) - mx(58.5), 32, fill=RED, stroke="none", rx=3, opacity=0.14)
    s.line(mx(58.5), y - 34, mx(76), y - 34, RED, 1.2)
    s.text((mx(58.5) + mx(76)) / 2, y - 40, "dead time", 11, RED, "middle", 600)
    s.text(mx(80), y - 22, "B is detected only if it arrives after the dead time", 11, FAINT)
    # TDC bins
    y = ay + 184
    for k in range(0, 56):
        xx = mx(k * 2)
        s.line(xx, y - 6, xx, y + 6, SKY, 1.2, opacity=0.7)
    s.line(ax, y, ax + aw, y, SKY, 1, opacity=0.6)
    s.text(ax + aw, y + 20, "time (ns) · 50 ps bins shown as 2 ns ticks", 10.5, FAINT, "end")
    for t in (58.5, 92.6):
        s.line(mx(t), y - 12, mx(t), y + 12, VIOLET, 2.4)
    # histogram
    y = ay + 230
    hb = ay + 230 - 40
    rng = random.Random(8)
    for k in range(0, 110):
        v = 38 * gauss(k, 60, 1.6) + 12 * gauss(k, 93.4, 1.8) + rng.random() * 1.2
        hh = v / 40 * 40
        if hh > 0.6:
            s.rect(mx(k), y - hh, aw / tmax - 0.4, hh, fill=TEXT, stroke="none", rx=0.8, opacity=0.8)
    s.line(ax, y, ax + aw, y, BORDER2, 1)
    s.text(mx(60), y - 48, "strong peak", 11, MUTED, "middle")
    s.text(mx(96), y - 22, "weak peak, shifted by walk", 11, VIOLET, "middle")
    s.arrow(mx(92.6), y - 36, mx(93.4), y - 36, VIOLET, 1.2, head=5)
    # right column numbers
    rx, rw = px + pw + 14, CW - pw - 14
    s.text(rx, py + 14, "Numbers to quote", 13.5, TEXT, weight=600)
    nums = [("1 ns round trip", "≈ 15 cm of range", TEAL), ("50 ps TDC bin", "7.5 mm quantisation step", SKY), ("50 ps uniform quantisation", "σ_q = 50/√12 ≈ 14.4 ps → 2.2 mm", SKY),
            ("100 ps RMS jitter", "σ_R = c·σ_t/2 ≈ 15 mm", AMBER), ("2 ns rise, 10:1 amplitude", "walk can reach cm to tens of cm", RED)]
    yy = py + 30
    for a, b, c in nums:
        s.rect(rx, yy, rw, 52, fill=SURFACE2, stroke=BORDER, rx=10, sw=1, opacity=0.85)
        s.rect(rx, yy + 10, 3, 32, fill=c, stroke="none", rx=1.5)
        s.wrap(rx + 14, yy + 21, rw - 24, a, 12, TEXT, weight=600, lh=1.25)
        s.wrap(rx + 14, yy + 40, rw - 24, b, 11.5, MUTED, mono=True, lh=1.25)
        yy += 60
    by = py + ph + 12
    s.rect(ML, by, CW, BOTTOM - by + 2, fill=SURFACE2, stroke=RED, rx=12, sw=1, opacity=0.85, stroke_op=0.5)
    s.text(ML + 18, by + 26, "Design rule", 12.5, RED, weight=700)
    s.text(ML + 110, by + 26, "Quote range precision with jitter, walk and pile-up bias bounds — never the bin width alone.", 12.5, TEXT)
    return s.render()


def build() -> dict[str, str]:
    return {
        "fig-photon-to-point": photon_to_point(),
        "fig-range-equation": range_equation(),
        "fig-ranging-waveforms": ranging_waveforms(),
        "fig-scanning-architectures": scanning_architectures(),
        "fig-emitter-families": emitter_families(),
        "fig-detector-families": detector_families(),
        "fig-spad-histogram": spad_histogram(),
        "fig-spad-histogram-tdc": spad_histogram_tdc(),
    }
