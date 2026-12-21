"""Point cloud, artifacts, weather and preprocessing figures (12)."""
from __future__ import annotations

import math
import random

from svgkit import (SVG, W, H, BG, PANEL, PANEL2, GRID, BORDER, TEXT, MUTED, FAINT,
                    ACCENT, AMBER, RED, VIOLET, BLUE, GREEN, PINK, PALETTE)


def _frame(title, sub):
    return SVG(W, H, title, sub)


def _heat(v):
    v = max(0.0, min(1.0, v))
    # blue -> teal -> amber
    stops = [(0.0, (32, 62, 88)), (0.45, (40, 160, 150)), (0.75, (240, 179, 90)), (1.0, (251, 113, 133))]
    for i in range(len(stops) - 1):
        a, ca = stops[i]
        b, cb = stops[i + 1]
        if a <= v <= b:
            t = (v - a) / (b - a)
            return "#%02x%02x%02x" % tuple(int(ca[k] + (cb[k] - ca[k]) * t) for k in range(3))
    return "#fb7185"


def fig_pointcloud_anatomy():
    s = _frame("Anatomy of a LiDAR scan", "One frame is an organised set of ranges with per-point attributes — not just (x, y, z)")
    s.panel(24, 82, 560, 440, "Bird's-eye view: rings, azimuth, range, intensity")
    cx, cy = 300, 420
    # range rings
    for r, lab in ((70, "20 m"), (140, "40 m"), (210, "60 m"), (280, "80 m")):
        s.arc(cx, cy, r, 8, 172, color=GRID, sw=1.2)
        if r < 280:
            s.text(cx + r * math.cos(math.radians(12)) + 4, cy - r * math.sin(math.radians(12)) - 4, lab, size=10, color=FAINT)
    # radial azimuth lines
    for a in range(20, 180, 20):
        s.line(cx, cy, cx + 285 * math.cos(math.radians(a)), cy - 285 * math.sin(math.radians(a)), color=GRID, sw=1, opacity=0.5)
        s.text(cx + 292 * math.cos(math.radians(a)), cy - 292 * math.sin(math.radians(a)) + 4, f"{a-90:+d}°", size=9.5, color=FAINT, anchor="middle") if a in (20, 60, 100, 140, 160) else None
    rng = random.Random(21)
    # rings of points ahead in a 120 deg sector; ground plane rings; objects
    for ring in range(0, 16):
        r = 36 + ring * 16
        for k in range(42):
            a = 20 + k * 3.4 + rng.uniform(-0.7, 0.7)
            if 25 < a < 155:
                x, y = cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a))
                if (x - 405) ** 2 / 20 ** 2 + (y - 270) ** 2 / 34 ** 2 < 1:
                    continue
                if (x - 210) ** 2 / 16 ** 2 + (y - 332) ** 2 / 14 ** 2 < 1:
                    continue
                inten = 0.25 + 0.25 * rng.random()
                if abs(x - 350) < 22 and 300 < y < 316:
                    inten = 0.95  # lane paint
                s.circle(x, y, 1.8, fill=_heat(inten), opacity=0.9)
    # car box and pedestrian
    s.rect(384, 236, 44, 70, fill="none", stroke=AMBER, sw=2.2, rx=6)
    s.text(406, 228, "vehicle (dense)", size=10.5, color=AMBER, anchor="middle")
    s.circle(210, 332, 12, fill="none", stroke=VIOLET, sw=2, dash="3 3")
    s.text(178, 362, "pedestrian: thin", size=10.5, color=VIOLET, anchor="middle")
    # ego
    s.polygon([(cx, cy - 16), (cx - 12, cy + 8), (cx + 12, cy + 8)], fill=ACCENT, stroke="none")
    s.text(cx, cy + 26, "ego LiDAR", size=11, color=ACCENT, anchor="middle", weight="700")
    # azimuth annotation
    s.arc(cx, cy, 52, 62, 86, color=BLUE, sw=2)
    s.text(cx + 68, cy - 52, "azimuth", size=10.5, color=BLUE)
    s.arrow(cx + 8, cy - 36, cx + 54, cy - 106, color=PALETTE[0], sw=1.5, head=6)
    s.text(cx + 58, cy - 108, "range R", size=10.5, color=ACCENT)
    # Right: attributes
    s.panel(600, 82, 336, 440, "Each point carries:")
    rows = [
        ("x, y, z", "Cartesian position in sensor frame → deskewed to vehicle/world", BLUE),
        ("R, azimuth, elevation", "spherical coordinates; organised as rows (rings/channels)", ACCENT),
        ("intensity / reflectivity", "received amplitude; raw intensity depends on range & incidence", AMBER),
        ("ring / channel", "emitter-detector pair index; reveals calibration & health issues", VIOLET),
        ("timestamp", "per-point firing time; required for motion compensation", GREEN),
        ("return index", "first/last/strongest in multi-echo or dual-return receivers", PINK),
        ("Organisation", "128 rings × ~1,800 az columns = dense grid of ranges, or unorganised list", MUTED),
    ]
    y = 116
    for k, v, col in rows:
        s.text(618, y, k, size=12, color=col, weight="700", mono=False)
        words, line, lines = v.split(), "", []
        for w in words:
            if len(line + " " + w) > 39:
                lines.append(line); line = w
            else:
                line = (line + " " + w).strip()
        lines.append(line)
        s.lines(618, y + 18, lines, size=10.8, color=MUTED, lh=15)
        y += 26 + len(lines) * 15
    # axes mini
    s.line(642, 498, 690, 498, color=RED, sw=2)
    s.arrow(690, 498, 704, 498, color=RED, sw=2, head=6)
    s.text(706, 502, "x fwd", size=9.5, color=RED)
    s.line(642, 498, 642, 464, color=GREEN, sw=2)
    s.arrow(642, 464, 642, 456, color=GREEN, sw=2, head=6)
    s.text(608, 458, "z up", size=9.5, color=GREEN)
    s.arrow(642, 498, 620, 510, color=BLUE, sw=2, head=6)
    s.text(578, 524, "y left", size=9.5, color=BLUE)
    return s.render()


def fig_density_vs_range():
    s = _frame("Point density falls with range", "Angular sampling maps to R·Δθ on a surface, so density drops as 1/R²")
    mx, my = s.axes(76, 124, 520, 300, xlim=(10, 150), ylim=(0.1, 10000), xlabel="range R (m)", ylabel="surface density (points / m²)",
                    xticks=[10, 40, 70, 100, 130, 150], yticks=[0.1, 1, 10, 100, 1000, 10000], yfmt="{:g}")
    # log y axis needs manual mapping: override my
    def mylog(v):
        lo, hi = math.log10(0.1), math.log10(10000)
        return 124 + 300 - (math.log10(v) - lo) / (hi - lo) * 300
    # redraw ticks labels at log positions (axes drew linear ticks, ugly) -> clear by drawing panel again
    s.rect(76, 124, 520, 300, fill="#0d1722", stroke=GRID, rx=4, sw=1)
    for v in [0.1, 1, 10, 100, 1000, 10000]:
        s.line(76, mylog(v), 596, mylog(v), color=GRID, sw=1, opacity=0.7)
        s.text(69, mylog(v) + 3.5, ("%g" % v), size=10.5, color=FAINT, anchor="end")
    for t in [10, 40, 70, 100, 130, 150]:
        x = 76 + (t - 10) / 140 * 520
        s.line(x, 124, x, 424, color=GRID, sw=1, opacity=0.7)
        s.text(x, 441, str(t), size=10.5, color=FAINT, anchor="middle")
    s.text(336, 479, "range R (m)", size=11.5, color=MUTED, anchor="middle")
    s.text(36, 274, "points / m²", size=11.5, color=MUTED, anchor="middle")
    def dens(R, az=0.1, el=0.2):
        # points per solid angle fraction on a fronto-parallel surface: 1 / (R^2 * daz * del)
        return 1.0 / (R * R * math.radians(az) * math.radians(el))
    for (az, el, col, lab) in ((0.1, 0.2, ACCENT, "0.1° × 0.2° grid"), (0.2, 0.4, AMBER, "0.2° × 0.4° grid"), (0.4, 0.4, RED, "0.4° × 0.4° coarse")):
        pts = [(R, min(10000, dens(R, az, el))) for R in range(10, 151)]
        s.plot(pts, lambda R: 76 + (R - 10) / 140 * 520, mylog, color=col, sw=2.6)
    # pedestrian reference
    R = 100
    ped_area = 0.5 * 1.7
    ped_pts_hi = dens(R) * ped_area
    s.circle(76 + (R - 10) / 140 * 520, mylog(dens(R)), 5, fill=ACCENT, stroke=BG, sw=2)
    s.arrow(76 + (R - 10) / 140 * 520 + 10, mylog(dens(R)) - 18, 76 + (R - 10) / 140 * 520 + 70, 168, color=ACCENT, sw=1.5, head=6)
    s.text(370, 164, f"at 100 m: ~{ped_pts_hi:.0f} points/m²", size=11, color=ACCENT)
    # legend
    y = 512
    for col, lab in ((ACCENT, "0.1° × 0.2° grid"), (AMBER, "0.2° × 0.4° grid"), (RED, "0.4° × 0.4° coarse")):
        s.line(80, y - 4, 104, y - 4, color=col, sw=3)
        s.text(112, y, lab, size=11, color=MUTED)
        y += 18 if False else 0
        break
    s.text(80, 512, "curves: 0.1°×0.2° (teal), 0.2°×0.4° (amber), 0.4°×0.4° (red)", size=11, color=MUTED)
    # right panel: points on pedestrian
    s.panel(632, 100, 304, 416, "Points on a 0.5 × 1.7 m pedestrian")
    rows = [(25, "~180 pts"), (50, "~45 pts"), (100, "~11 pts"), (150, "~5 pts")]
    s.text(656, 138, "0.1° × 0.2° sampling; fronto-parallel", size=11, color=MUTED)
    for i, (R, lab) in enumerate(rows):
        y = 170 + i * 62
        n = dens(R) * ped_area
        w = min(220, max(10, n * 1.2))
        s.rect(656, y, 220, 22, fill="#0d1722", stroke=GRID, rx=4)
        s.rect(656, y, w, 22, fill=ACCENT, stroke="none", rx=4, opacity=0.75)
        s.text(656, y + 42, f"{R} m: {lab}  ({n:.1f} ideal, before occlusion/reflectivity)", size=10.8, color=MUTED)
    s.line(656, 414, 912, 414, color=GRID, sw=1)
    s.text(656, 440, "At 0.4° × 0.4° coarse, 100 m gives ~3 pts.", size=11.5, color=AMBER, weight="600")
    s.text(656, 462, "Voxelising at 0.2 m can merge them", size=11.5, color=AMBER)
    s.text(656, 484, "into 1–2 cells → far recall risk.", size=11.5, color=AMBER)
    return s.render()


def fig_intensity_normalization():
    s = _frame("Intensity is not reflectivity", "Raw return intensity depends on range, incidence and gain; normalisation exposes material contrast")
    rng = random.Random(5)
    def panel(x, title, normalized):
        s.panel(x, 82, 448, 430, title)
        ax, ay, aw, ah = x + 52, 122, 356, 300
        mx, my = s.axes(ax, ay, aw, ah, xlim=(5, 110), ylim=(0, 110), xlabel="range (m)", ylabel="intensity (a.u.)",
                        xticks=[5, 30, 55, 80, 110], yticks=[0, 25, 50, 75, 100])
        mats = [("asphalt", 0.22, BLUE), ("lane paint", 0.62, ACCENT), ("retroreflector", 1.0, AMBER)]
        for name, rho, col in mats:
            pts = []
            for _ in range(95):
                R = rng.uniform(5, 105)
                if normalized:
                    v = 100 * rho * rng.gauss(1.0, 0.06) + 3
                else:
                    v = 100 * rho * (12.0 / (R + 2.0)) ** 1.25 * rng.gauss(1.0, 0.12)
                    v = min(v, 100)
                pts.append((R, min(108, max(0, v))))
            for R, v in pts:
                s.circle(mx(R), my(v), 2.3, fill=col, opacity=0.82)
        # annotation
        if not normalized:
            s.line(mx(10), my(100), mx(40), my(76), color=RED, sw=1.5, dash="5 4")
            s.text(mx(42), my(86), "saturation plateau", size=10.5, color=RED)
            s.text(mx(46), my(20), "same material falls with R⁻² and incidence", size=10.5, color=MUTED)
        else:
            s.text(mx(16), my(14), "bands recover material contrast across range", size=10.5, color=GREEN)
            s.line(mx(5), my(100), mx(110), my(100), color=RED, sw=1.2, dash="4 4")
            s.text(mx(70), my(104), "clipped values must keep a flag", size=9.8, color=RED)
        # legend in panel
        for i, (name, rho, col) in enumerate(mats):
            yy = ay + ah + 54 + i * 0  # noop
        return mx, my
    panel(24, "Raw intensity", False)
    panel(488, "After range / incidence normalisation", True)
    # legend bottom strip
    for i, (name, rho, col) in enumerate((("asphalt ρ~0.2", 0.2, BLUE), ("lane paint ρ~0.6", 0.6, ACCENT), ("retroreflector (clips)", 1.0, AMBER))):
        x = 120 + i * 260
        s.circle(x, 534, 4.5, fill=col)
        s.text(x + 10, 538, name, size=11.5, color=MUTED)
    return s.render()


def fig_blooming_vs_ghost():
    s = _frame("Blooming vs ghosting: two different artifacts", "Left: saturation/crosstalk halo around a bright target. Right: displaced multipath copy behind a reflector.")
    # left panel
    s.panel(24, 82, 444, 430, "Blooming / saturation halo")
    # scene: lidar left, sign right
    s.rect(44, 236, 58, 36, fill=PANEL2, stroke=ACCENT, rx=6)
    s.text(73, 258, "LiDAR", size=10.5, color=ACCENT, anchor="middle", weight="700")
    tx, ty = 388, 250
    s.rect(tx - 6, ty - 34, 12, 68, fill=AMBER, stroke=AMBER, rx=2)
    s.text(tx + 10, 206, "retroreflective sign", size=11, color=AMBER)
    rng = random.Random(3)
    for _ in range(70):
        a = rng.uniform(-0.42, 0.42)
        r = rng.gauss(0, 1) * 26
        x, y = tx + r * math.cos(a + 1.57) * 0.35 + rng.gauss(0, 14), ty + r * math.sin(a + 1.57) * 0.9 + rng.gauss(0, 16)
        s.circle(x, y, 1.8 + rng.random() * 1.3, fill=AMBER if rng.random() < 0.45 else "#8a6a3c", opacity=0.7)
    s.arrow(tx - 82, 286, tx - 18, 286, color=AMBER, sw=1.6)
    s.text(tx - 78, 306, "halo of extra returns", size=10.8, color=AMBER)
    # inset histogram
    s.rect(48, 344, 210, 122, fill="#0d1722", stroke=GRID, rx=6)
    s.text(60, 364, "received pulse", size=10.5, color=MUTED)
    pts = [(60 + t, 448 - 88 * math.exp(-0.5 * ((t - 62) / 7) ** 2) - (14 * math.exp(-0.5 * ((t - 104) / 6) ** 2) if t > 80 else 0)) for t in range(0, 170)]
    pts = [(60 + t, 448) if t > 170 else (60 + t, 448 - 78 * math.exp(-0.5 * ((t - 58) / 8) ** 2)) for t in range(0, 170)]
    # flat-topped saturation
    pts = []
    for t in range(0, 170):
        v = 88 * math.exp(-0.5 * ((t - 58) / 11) ** 2)
        v = min(v, 58)
        pts.append((60 + t, 448 - v))
    s.polyline(pts, color=AMBER, sw=2.2)
    s.line(60, 392, 230, 392, color=RED, sw=1.2, dash="4 4")
    s.text(64, 388, "clipped", size=9.8, color=RED)
    s.text(272, 366, "mechanism", size=11.5, color=ACCENT, weight="700")
    s.lines(272, 386, ["strong return saturates", "detector/TIA; charge", "spills to neighbours", "(crosstalk) or rings", "in recovery."], size=11, color=MUTED, lh=16)
    s.text(272, 474, "clues: halo hugs bright target;", size=10.5, color=TEXT)
    s.text(272, 490, "intensity saturates; multi-echo.", size=10.5, color=TEXT)
    # right panel
    s.panel(492, 82, 444, 430, "Multipath ghost")
    # top-down: lidar, mirror wall, real target behind wall? show specular wall at x=650 angled, ghost behind
    s.rect(516, 240, 52, 32, fill=PANEL2, stroke=ACCENT, rx=6)
    s.text(542, 260, "LiDAR", size=10.2, color=ACCENT, anchor="middle", weight="700")
    # reflective facade
    s.line(640, 170, 640, 360, color=BLUE, sw=5, opacity=0.7)
    s.text(650, 160, "reflective façade / glass", size=10.8, color=BLUE)
    # ghost cluster behind at x 760
    for _ in range(22):
        s.circle(750 + rng.gauss(0, 10), 250 + rng.gauss(0, 22), 2.2, fill=VIOLET, opacity=0.7)
    s.text(740, 300, "apparent ghost", size=10.8, color=VIOLET)
    s.text(740, 316, "behind surface", size=10.8, color=VIOLET)
    # rays
    s.arrow(568, 250, 636, 220, color=AMBER, sw=1.6, head=6)
    s.arrow(644, 222, 730, 244, color=AMBER, sw=1.6, dash="5 4")
    s.line(568, 262, 636, 320, color=AMBER, sw=1.6, dash="4 4")
    s.arrow(644, 318, 736, 266, color=AMBER, sw=1.6, dash="4 4")
    s.text(586, 330, "extra path via bounces → larger range", size=10.5, color=MUTED)
    # inset cloud profile
    s.rect(516, 398, 396, 96, fill="#0d1722", stroke=GRID, rx=6)
    s.text(528, 416, "range profile along one ray", size=10.5, color=MUTED)
    s.line(528, 478, 892, 478, color=GRID, sw=1.2)
    s.line(650, 424, 650, 478, color=BLUE, sw=3)
    s.text(650, 492, "surface", size=10, color=BLUE, anchor="middle")
    s.rect(770, 452, 24, 26, fill=VIOLET, opacity=0.8, rx=3)
    s.text(782, 492, "ghost", size=10, color=VIOLET, anchor="middle")
    s.rect(592, 468, 14, 10, fill=ACCENT, opacity=0.9, rx=2)
    s.text(599, 492, "true", size=10, color=ACCENT, anchor="middle")
    return s.render()


def fig_ghost_multipath():
    s = _frame("How a multipath ghost forms", "Extra path length is interpreted as extra range; the ghost appears behind the reflecting surface")
    s.panel(24, 82, 582, 430, "Ray geometry")
    # lidar at origin
    lx, ly = 100, 330
    s.rect(lx - 28, ly - 20, 56, 40, fill=PANEL2, stroke=ACCENT, rx=7)
    s.text(lx, ly + 4, "LiDAR", size=11, color=ACCENT, anchor="middle", weight="700")
    # wall: vertical reflecting surface at x=430 from y=110 to 440
    s.line(470, 120, 470, 456, color=BLUE, sw=6, opacity=0.8)
    s.text(480, 112, "specular wall / wet road / tunnel lining", size=11, color=BLUE)
    # true target in front of wall? Let's put target (car) at x=300,y=210; direct path from lidar to target and back
    tx, ty = 300, 190
    s.circle(tx, ty, 16, fill=GREEN, opacity=0.8)
    s.text(tx, ty - 24, "target", size=10.8, color=GREEN, anchor="middle")
    s.arrow(132, 318, tx - 18, ty + 12, color=GREEN, sw=2.2, head=7)
    s.text(178, 258, "direct path R", size=11, color=GREEN)
    # single bounce: lidar → wall at (470, 210) → target at (300,190) and back along same path. Draw lidar→wall, wall→target.
    wx, wy = 470, 236
    s.arrow(132, 326, wx - 4, wy - 2, color=AMBER, sw=2.0, head=7)
    s.arrow(wx - 4, wy - 4, tx + 18, ty + 4, color=AMBER, sw=2.0, dash="6 4")
    s.arrow(tx + 12, ty - 8, wx - 6, wy - 26, color=AMBER, sw=1.6, dash="3 5")
    s.circle(wx, wy, 5, fill=AMBER)
    s.text(388, 276, "bounce", size=10.5, color=AMBER)
    # apparent ghost behind wall
    gx = 650
    s.circle(gx, 250, 12, fill="none", stroke=VIOLET, sw=2, dash="3 3")
    s.circle(gx, 250, 3, fill=VIOLET)
    s.text(gx, 228, "apparent ghost", size=11, color=VIOLET, anchor="middle")
    s.text(gx, 284, "R_app = R + extra/2", size=10.5, color=VIOLET, anchor="middle", mono=True)
    # formula card inside panel bottom
    s.rect(48, 382, 534, 106, fill="#0d1722", stroke=GRID, rx=8)
    s.text(64, 408, "Measured round-trip delay = true path + extra bounce path", size=12, color=TEXT)
    s.text(64, 436, "R_apparent = (c · Δt) / 2 = R_true + extra_path / 2", size=13.5, color=AMBER, mono=True)
    s.text(64, 464, "More bounces → larger offset; grazing incidence makes reflection strong.", size=11.5, color=MUTED)
    # right panel: signatures
    s.panel(628, 82, 308, 430, "Recognising it")
    items = [
        ("Geometry", "Duplicate of a real surface/object sits behind a smooth reflecting plane; spacing equals extra path/2.", VIOLET),
        ("Intensity", "Usually weaker than the true return; multi-echo waveform shows extra pulses.", AMBER),
        ("Motion/view", "Disappears or shifts when viewing angle changes; not supported by other sensors/views.", ACCENT),
        ("Confusers", "Real object behind glass: both transmission and reflection paths can coexist → use camera/free-space consistency.", RED),
    ]
    y = 120
    for t, d, c in items:
        s.text(646, y, t, size=12, color=c, weight="700")
        words, line, lines = d.split(), "", []
        for w in words:
            if len(line + " " + w) > 34:
                lines.append(line); line = w
            else:
                line = (line + " " + w).strip()
        lines.append(line)
        s.lines(646, y + 19, lines, size=11, color=MUTED, lh=16)
        y += 28 + len(lines) * 16 + 8
    return s.render()


def fig_mixed_pixel_edge():
    s = _frame("Mixed pixels at an edge", "When one footprint covers two ranges, a single-return receiver reports an in-between range")
    s.panel(24, 82, 560, 430, "Footprint straddling a depth edge")
    lx, ly = 80, 300
    s.rect(lx - 24, ly - 18, 48, 36, fill=PANEL2, stroke=ACCENT, rx=7)
    s.text(lx, ly + 4, "LiDAR", size=10.5, color=ACCENT, anchor="middle", weight="700")
    # near object (pole/edge) at x=300, spanning y 150..290
    s.rect(300, 142, 26, 152, fill=AMBER, stroke=AMBER, rx=4, opacity=0.8)
    s.text(313, 132, "near object ~15 m", size=11, color=AMBER, anchor="middle")
    # far wall at x=500
    s.rect(490, 140, 20, 260, fill=BLUE, stroke=BLUE, rx=4, opacity=0.6)
    s.text(500, 128, "background ~30 m", size=11, color=BLUE, anchor="middle")
    # beam wedge grazing edge
    s.polygon([(lx + 26, ly), (296, 258), (296, 306)], fill=AMBER, opacity=0.14, stroke="none")
    s.line(lx + 26, ly - 2, 300, 260, color=AMBER, sw=1.5, dash="5 4")
    s.line(lx + 26, ly + 2, 300, 308, color=AMBER, sw=1.5, dash="5 4")
    s.arrow(292, 282, 488, 250, color=BLUE, sw=1.4, dash="4 4")
    s.text(170, 346, "part of footprint hits near edge, part hits far wall", size=11, color=MUTED)
    # inset echo diagram
    s.rect(48, 372, 512, 118, fill="#0d1722", stroke=GRID, rx=8)
    s.text(64, 394, "single-return receiver", size=11, color=AMBER, weight="600")
    s.text(64, 412, "waveform = a·echo(15 m) + b·echo(30 m)", size=10.8, color=MUTED, mono=True)
    ax0, ax1 = 64, 544
    def tx(R):
        return ax0 + (R - 5) / 35 * (ax1 - ax0)
    s.line(ax0, 470, ax1, 470, color=GRID, sw=1.5)
    for R, c in ((15, AMBER), (30, BLUE)):
        s.line(tx(R), 426, tx(R), 476, color=c, sw=2)
        s.text(tx(R), 466 - 26, f"{R} m", size=10, color=c, anchor="middle")
    s.line(tx(18.5), 452, tx(18.5), 480, color=RED, sw=2.6)
    s.text(tx(19.2), 444, "reported (biased)", size=10, color=RED)
    # right panel
    s.panel(608, 82, 328, 430, "Why it matters")
    s.lines(626, 122, ["• Edge points float between foreground", "  and background → phantom obstacle", "  or swallowed thin object.", "", "• Range error depends on amplitude ratio:", "  a near-weak vs far-strong edge can", "  report anywhere between the two.", "", "• Multi-echo / waveform receivers report", "  both peaks; dual-return flags help.", "", "• At object edges, propagate 'mixed'", "  uncertainty instead of trusting one", "  range value."], size=12, color=MUTED, lh=20)
    s.rect(626, 414, 292, 74, fill="#0d1722", stroke=GRID, rx=8)
    s.text(642, 440, "Design response", size=11.5, color=ACCENT, weight="700")
    s.lines(642, 460, ["shorter pulse / tighter beam; multi-echo;", "edge-aware filtering; retain thin poles."], size=11, color=TEXT, lh=16)
    return s.render()


def fig_glass_multipath():
    s = _frame("Glass is not a wall", "Partial reflection, transmission and internal multipath all produce returns around a glass pane")
    s.panel(24, 82, 560, 430, "Scenario: LiDAR looking at a glass shopfront")
    # top view
    lx, ly = 80, 300
    s.rect(lx - 26, ly - 18, 52, 36, fill=PANEL2, stroke=ACCENT, rx=6)
    s.text(lx, ly + 4, "LiDAR", size=10.5, color=ACCENT, anchor="middle", weight="700")
    # glass pane vertical at x=300 from y 120 to 470
    s.line(300, 130, 300, 470, color=BLUE, sw=5, opacity=0.75)
    s.text(300, 118, "glass pane (air–glass–air)", size=11, color=BLUE, anchor="middle")
    # interior object (mannequin/display) at x=420 y=210
    s.circle(420, 205, 20, fill=VIOLET, opacity=0.65)
    s.text(420, 172, "interior object", size=10.8, color=VIOLET, anchor="middle")
    # internal multipath back wall at x=510
    s.line(520, 130, 520, 420, color="#4a6078", sw=4)
    s.text(526, 124, "interior wall", size=10.5, color=MUTED)
    # rays: surface reflection (lidar→glass→back along same path; shown as short arrow bounce)
    s.arrow(108, 290, 296, 258, color=BLUE, sw=1.8, head=6)
    s.arrow(296, 262, 110, 302, color=BLUE, sw=1.8, dash="4 4")
    s.text(150, 250, "surface reflection", size=10.5, color=BLUE)
    # transmission to interior object
    s.arrow(110, 308, 396, 214, color=ACCENT, sw=1.8, head=6)
    s.arrow(398, 220, 112, 316, color=ACCENT, sw=1.6, dash="4 4")
    s.text(178, 334, "transmitted → interior return", size=10.5, color=ACCENT)
    # multipath: lidar→glass→interior wall→glass→lidar
    s.arrow(110, 322, 518, 252, color=AMBER, sw=1.5, dash="5 4")
    s.arrow(518, 260, 302, 380, color=AMBER, sw=1.5, dash="5 4")
    s.arrow(300, 384, 112, 336, color=AMBER, sw=1.5, dash="5 4")
    s.text(330, 312, "internal bounce → ghost", size=10.5, color=AMBER)
    # inset range profile
    s.rect(48, 392, 512, 96, fill="#0d1722", stroke=GRID, rx=8)
    s.text(64, 414, "Returns seen along the ray (schematic)", size=10.8, color=MUTED)
    s.line(64, 466, 544, 466, color=GRID, sw=1.5)
    markers = [(140, "pane 8 m", BLUE, 0.85), (258, "interior 14 m", ACCENT, 0.65), (386, "ghost 21 m", AMBER, 0.42), (470, "wall 27 m", VIOLET, 0.35)]
    for x, lab, c, h in markers:
        s.rect(x - 4, 466 - 44 * h, 20, 44 * h, fill=c, opacity=0.8, rx=2)
        s.text(x + 6, 486, lab, size=10, color=c, anchor="middle")
    # right panel
    s.panel(608, 82, 328, 430, "Consequences")
    rows = [
        ("False obstacles behind glass", "Interior displays and mannequins look like pedestrians/objects behind the façade; tracker persistence can confirm them.", VIOLET),
        ("Missing real objects", "Glass reflections/transmission can hide or duplicate what is actually behind; camera may see interior, radar may see nothing.", BLUE),
        ("Ego reflections at dusk", "Headlights/sun on glass create moving specular returns that correlate with ego motion.", AMBER),
        ("Mitigation layers", "multi-echo + polarisation; transparent-surface model; camera/fusion consistency; hard-negative mining; planner corroboration.", GREEN),
    ]
    y = 120
    for t, d, c in rows:
        s.text(626, y, t, size=12, color=c, weight="700")
        words, line, lines = d.split(), "", []
        for w in words:
            if len(line + " " + w) > 36:
                lines.append(line); line = w
            else:
                line = (line + " " + w).strip()
        lines.append(line)
        s.lines(626, y + 18, lines, size=11, color=MUTED, lh=16)
        y += 26 + len(lines) * 16 + 10
    return s.render()


def fig_weather_attenuation():
    s = _frame("Weather: attenuation plus near-range backscatter", "Two-way extinction exp(−2βR) and distributed veiling shrink usable range fast")
    # left plot
    s.panel(24, 82, 560, 430, "Two-way transmission vs range")
    mx, my = s.axes(88, 130, 456, 280, xlim=(0, 150), ylim=(0, 1), xlabel="range R (m)", ylabel="two-way transmission T",
                    xticks=[0, 30, 60, 90, 120, 150], yticks=[0, 0.25, 0.5, 0.75, 1.0], yfmt="{:.2f}")
    for beta, col, lab in ((0.002, ACCENT, "clear  β=0.002 m⁻¹"), (0.015, BLUE, "rain  β=0.015"), (0.04, AMBER, "fog  β=0.04 (V≈80 m)"), (0.08, RED, "dense fog β=0.08")):
        pts = [(R, math.exp(-2 * beta * R)) for R in range(0, 151)]
        s.plot(pts, mx, my, color=col, sw=2.6)
        # label near end
        yy = math.exp(-2 * beta * 150)
        s.text(mx(132), my(yy) - 6 if yy > 0.04 else my(yy) - 8, lab, size=10.5, color=col, anchor="end")
    # 50% markers
    s.line(mx(0), my(0.5), mx(150), my(0.5), color=MUTED, sw=1, dash="4 4")
    s.text(mx(2), my(0.53), "T = 0.5", size=10, color=MUTED)
    s.text(64, 482, "At β = 0.04 m⁻¹: T(40 m) ≈ 4%, T(80 m) ≈ 0.2% — and signal already falls as 1/R² or 1/R⁴.", size=11, color=AMBER)
    # right: scene sketch
    s.panel(608, 82, 328, 206, "Where the clutter comes from")
    s.rect(626, 206, 34, 22, fill=PANEL2, stroke=ACCENT, rx=5)
    s.text(643, 221, "ego", size=9.5, color=ACCENT, anchor="middle")
    # backscatter cloud
    rng = random.Random(7)
    for _ in range(90):
        x = rng.uniform(670, 770)
        y = rng.uniform(150, 270)
        s.circle(x, y, 1.4 + rng.random(), fill=BLUE, opacity=0.35 + rng.random() * 0.3)
    s.text(674, 140, "near backscatter/veiling 2–20 m", size=10.5, color=BLUE)
    # lead vehicle
    s.rect(790, 190, 52, 34, fill="none", stroke=AMBER, rx=6, sw=2)
    s.text(816, 184, "lead", size=10, color=AMBER, anchor="middle")
    for yy in (146, 238):
        s.arrow(674, 218, 780, yy, color=AMBER, sw=1.4, dash="4 4", head=6)
    s.rect(860, 200, 16, 22, fill="none", stroke=VIOLET, rx=2, sw=1.6)
    s.text(874, 190, "far", size=9.5, color=VIOLET, anchor="middle")
    s.text(860, 242, "weak", size=9.5, color=VIOLET, anchor="middle")
    # bottom right: range drop
    s.panel(608, 304, 328, 208, "Usable range (illustrative, 10% target)")
    mx2, my2 = s.axes(660, 344, 246, 116, xlim=(0, 4), ylim=(0, 200), xlabel="", ylabel="range (m)", xticks=[0.5, 1.5, 2.5, 3.5], yticks=[0, 100, 200])
    cats = [("dry", 180, GREEN), ("rain", 95, BLUE), ("fog", 40, RED)]
    for i, (lab, val, col) in enumerate(cats):
        x = 0.5 + i
        s.rect(mx2(x - 0.3), my2(val), mx2(x + 0.3) - mx2(x - 0.3), my2(0) - my2(val), fill=col, stroke="none", rx=3, opacity=0.8)
        s.text(mx2(x), my2(val) - 6, f"{val} m", size=10.5, color=col, anchor="middle", weight="600")
        s.text(mx2(x), 482, lab, size=11, color=MUTED, anchor="middle")
    s.text(624, 502, "Indicative only — measure β/wavelength and clutter for your design.", size=9.8, color=FAINT)
    return s.render()


def fig_interference_crosstalk():
    s = _frame("Interference vs crosstalk", "Another LiDAR's pulses arrive uninvited; internal coupling creates local ghosts")
    # top: two cars
    s.panel(24, 82, 580, 214, "Mutual interference (external)")
    # road
    s.line(44, 256, 584, 256, color=GRID, sw=2)
    # ego car left, other car right
    s.rect(80, 182, 104, 56, fill=PANEL2, stroke=ACCENT, rx=10)
    s.text(132, 214, "ego LiDAR", size=11, color=ACCENT, anchor="middle", weight="700")
    s.rect(420, 172, 104, 56, fill=PANEL2, stroke=AMBER, rx=10)
    s.text(472, 204, "other LiDAR", size=11, color=AMBER, anchor="middle", weight="700")
    for k in range(4):
        x = 184 + k * 34
        s.arrow(x, 190, x + 162, 190, color=ACCENT, sw=1.3, dash="4 4", head=6)
    for k in range(4):
        x = 420 + k * 36
        s.arrow(x, 214, x - 160, 214, color=AMBER, sw=1.3, dash="2 5", head=6)
    # pulse trains
    def train(x, y, col, offset):
        pts = []
        for t in range(0, 190, 30):
            pts += [(x + t, y), (x + t + 2, y), (x + t + 2, y - 26), (x + t + 6, y - 26), (x + t + 6, y), (x + t + 22, y)]
        s.polyline(pts, color=col, sw=1.8, opacity=0.9)
    s.text(64, 312, "our pulse train", size=10.5, color=ACCENT)
    train(160, 306, ACCENT, 0)
    s.text(64, 344, "other pulse train", size=10.5, color=AMBER)
    train(160, 338, AMBER, 0)
    s.text(372, 334, "time offset between trains", size=10.5, color=MUTED)
    s.arrow(372, 300, 520, 300, color=VIOLET, sw=1.5, head=6)
    s.text(372, 292, "→ apparent range", size=10.5, color=VIOLET)
    # bottom-left: ring in BEV
    s.panel(24, 314, 300, 212, "What it looks like")
    cx, cy = 174, 448
    s.circle(cx, cy, 7, fill=ACCENT)
    for R, dash in ((48, None), (82, None)):
        s.circle(cx, cy, R, fill="none", stroke=VIOLET, sw=2, dash="3 5", opacity=0.85)
    rng = random.Random(9)
    for _ in range(40):
        a = rng.uniform(0, 6.283)
        r = 82 + rng.gauss(0, 1.8)
        s.circle(cx + r * math.cos(a), cy - r * math.sin(a), 1.6, fill=VIOLET, opacity=0.8)
    s.text(cx, 534, "fixed/aliased range ring; moves with other PRF", size=10, color=MUTED, anchor="middle")
    s.text(44, 350, "ghost ring", size=10.5, color=VIOLET)
    # bottom-right: crosstalk
    s.panel(340, 314, 596, 212, "Internal crosstalk and afterpulsing (local)")
    # pixel grid 5x5
    bx, by = 366, 360
    for r in range(5):
        for c in range(5):
            col = PANEL2 if not (r == 2 and c == 2) else AMBER
            s.rect(bx + c * 30, by + r * 30, 26, 26, fill=col, stroke=BORDER, rx=4, sw=1)
    s.text(bx + 75, by + 86, "hit", size=10, color=BG, anchor="middle", weight="700")
    for dr, dc in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        s.rect(bx + (2 + dc) * 30, by + (2 + dr) * 30, 26, 26, fill="#6a5430", stroke=AMBER, rx=4, sw=1, opacity=0.8)
    # histogram
    mx, my = s.axes(560, 360, 348, 112, xlim=(0, 100), ylim=(0, 40), xlabel="time (ns)", ylabel="counts", xticks=[0, 25, 50, 75, 100], yticks=[0, 20, 40])
    for b in range(0, 100):
        v = 30 * math.exp(-0.5 * ((b - 28) / 2.4) ** 2) + 7 * math.exp(-0.5 * ((b - 63) / 4.5) ** 2) + 0.8
        col = AMBER if 24 <= b <= 32 else (VIOLET if 52 <= b <= 72 else "#2b5866")
        s.rect(mx(b), my(v), 2.8, my(0) - my(v), fill=col, stroke="none")
    s.text(mx(64), my(16), "afterpulse tail", size=10.5, color=VIOLET)
    s.text(mx(30), my(36), "main", size=10.5, color=AMBER)
    s.text(560, 512, "afterpulse delay fixed by device/temperature; crosstalk scales with bright returns", size=10.3, color=MUTED)
    s.text(44, 510, "PRF coding / randomisation fixes mutual interference;", size=10.3, color=TEXT)
    return s.render()


def fig_preprocessing_pipeline():
    s = _frame("The point-cloud preprocessing pipeline", "Order matters: every stage trades information retention against noise rejection and compute")
    stages = [
        ("1 · Raw scan", "organised ranges, intensity, ring, per-point time", ACCENT),
        ("2 · Ego / static mask", "remove own body, wiper, sensor housing returns", BLUE),
        ("3 · Motion compensation", "deskew with ego pose at each point's timestamp", VIOLET),
        ("4 · Range & intensity filter", "cut below min / beyond max range, clip saturation flags", AMBER),
        ("5 · Outliers / weather", "isolated points, rain/spray/snow clutter; avoid deleting thin VRUs", RED),
        ("6 · Ground segmentation", "local plane/normal/elevation; keep low obstacles", GREEN),
        ("7 · ROI crop & downsample", "forward sector; voxel/pillar/range-image; keep sparse far points", PINK),
        ("8 · Features & tensors", "xyz, range, intensity, ring, height, density, multi-echo → model", ACCENT),
    ]
    cols = 4
    bw, bh = 200, 126
    for i, (t, d, c) in enumerate(stages):
        row, col = divmod(i, cols)
        x = 36 + col * 232
        y = 100 + row * 178
        s.rect(x, y, bw, bh, fill=PANEL2, stroke=c, rx=12, sw=1.6)
        s.text(x + 14, y + 28, t, size=13, color=TEXT, weight="700")
        # wrap desc
        words, line, lines = d.split(), "", []
        for w in words:
            if len(line + " " + w) > 25:
                lines.append(line); line = w
            else:
                line = (line + " " + w).strip()
        lines.append(line)
        s.lines(x + 14, y + 54, lines, size=11, color=MUTED, lh=17)
        s.rect(x + 14, y + bh - 26, bw - 28, 4, fill=c, rx=2, opacity=0.55)
        if col < cols - 1:
            s.arrow(x + bw + 4, y + bh / 2, x + bw + 26, y + bh / 2, color=MUTED, sw=2.2, head=8)
        elif row == 0:
            s.polyline([(x + bw / 2, y + bh + 6), (x + bw / 2, y + bh + 26), (36 + bw / 2, y + bh + 26), (36 + bw / 2, y + bh + 44)], color=MUTED, sw=2.2)
            s.arrow(36 + bw / 2, y + bh + 38, 36 + bw / 2, y + bh + 52, color=MUTED, sw=2.2, head=8)
    # bottom callout
    s.rect(36, 470, 888, 54, fill="#0d1722", stroke=GRID, rx=10)
    s.text(52, 494, "Design trade-off: aggressive removal/downsampling cuts compute but can erase far sparse pedestrians/debris; keep raw features, z-offsets and range-stratified recall tests.", size=11.5, color=AMBER)
    s.text(52, 514, "Validate the whole pipeline end-to-end: a filter that deletes the 0.3 m fallen sign makes downstream detection impossible.", size=11, color=MUTED)
    return s.render()


def fig_ground_segmentation():
    s = _frame("Ground segmentation is not one plane", "Slopes, ramps, curbs and low obstacles break global plane fitting")
    s.panel(24, 82, 912, 430, "Side view of a road scene")
    # ground profile polyline (flat, ramp up, flat, curb drop) drawn in panel
    base_y = 388
    pts = [(60, base_y), (250, base_y), (330, base_y - 22), (410, base_y - 44), (520, base_y - 44), (560, base_y - 30), (620, base_y - 30), (640, base_y - 8), (700, base_y - 8), (720, base_y), (900, base_y)]
    s.polygon(pts + [(900, 492), (60, 492)], fill="#16302f", stroke="none", opacity=0.55)
    s.polyline(pts, color=GREEN, sw=3.5)
    # global plane dashed across - fails on ramp
    s.line(60, base_y + 2, 900, base_y + 2, color=RED, sw=1.6, dash="7 5")
    s.text(70, base_y + 24, "single global plane (fails on ramp)", size=11, color=RED)
    # region planes
    s.line(260, base_y, 410, base_y - 44, color=ACCENT, sw=2, dash="4 3")
    s.line(520, base_y - 44, 650, base_y - 8, color=ACCENT, sw=2, dash="4 3")
    s.text(310, base_y - 58, "local region planes", size=11, color=ACCENT)
    # lidar ego at left top
    s.rect(50, 104, 64, 34, fill=PANEL2, stroke=ACCENT, rx=7)
    s.text(82, 126, "LiDAR", size=10.5, color=ACCENT, anchor="middle", weight="700")
    for tx, ty in ((120, 380), (220, 360), (320, 340), (420, 320), (540, 310), (660, 300), (790, 300)):
        s.line(104, 136, tx, ty, color=ACCENT, sw=1, opacity=0.18)
    # objects
    # parked car
    s.rect(470, 286, 84, 46, fill=PANEL2, stroke=AMBER, rx=12, sw=2)
    s.text(512, 276, "parked car", size=11, color=AMBER, anchor="middle")
    # bush
    s.circle(770, 316, 30, fill="#1f4433", stroke=GREEN, sw=1.5, opacity=0.9)
    s.circle(750, 328, 22, fill="#1f4433", stroke=GREEN, sw=1.5, opacity=0.9)
    s.text(772, 276, "bush on slope", size=11, color=GREEN, anchor="middle")
    # curb marker
    s.arrow(648, 420, 648, 384, color=BLUE, sw=1.6, head=6)
    s.text(610, 444, "curb / step", size=11, color=BLUE)
    # low fallen sign (must keep!)
    s.rect(388, 398, 42, 18, fill=AMBER, stroke=AMBER, rx=3, sw=2)
    s.arrow(410, 462, 410, 422, color=RED, sw=1.8, head=7)
    s.text(300, 478, "low 0.3 m fallen sign — must not be deleted as ground", size=11.5, color=RED, weight="600")
    # ramp label
    s.text(286, 330, "ramp", size=11.5, color=GREEN, weight="600")
    # legend
    s.rect(690, 104, 232, 118, fill="#0d1722", stroke=GRID, rx=8)
    leg = [("ground surface", GREEN), ("non-ground object", AMBER), ("low near-ground hazard", RED), ("road geometry cue", BLUE)]
    for i, (lab, col) in enumerate(leg):
        s.line(706, 126 + i * 23, 734, 126 + i * 23, color=col, sw=3.5)
        s.text(744, 130 + i * 23, lab, size=11, color=MUTED)
    return s.render()


def fig_representations():
    s = _frame("Five ways to represent a LiDAR scene", "Geometry, sparsity, multi-modality and compute cost pull in different directions")
    cards = [
        ("Raw point set", "keeps exact xyz + features", "irregular; expensive ops", ACCENT, "points"),
        ("Pillars (BEV columns)", "fast dense 2D CNN; mature", "collapses z / height cues", AMBER, "pillars"),
        ("Sparse 3D voxels", "keeps 3D geometry; sparse conv", "quantisation; custom kernels", VIOLET, "voxels"),
        ("Range image", "sensor-native 2D grid; fast", "distortion, mixed pixels, seams", BLUE, "range"),
        ("Dense BEV feature map", "multi-modal fusion + multi-task", "coarse over area; z lost", GREEN, "bev"),
    ]
    W0, H0 = 176, 300
    for i, (title, pro, con, col, kind) in enumerate(cards):
        x = 26 + i * 183
        s.panel(x, 86, W0, H0, None, stroke=col)
        s.text(x + W0 / 2, 114, title, size=12.5, color=col, anchor="middle", weight="700")
        # drawing area
        gx, gy, gw, gh = x + 14, 128, W0 - 28, 156
        s.rect(gx, gy, gw, gh, fill="#0c1620", stroke=GRID, rx=5)
        rng = random.Random(30 + i)
        if kind == "points":
            # two clusters of points
            for cx, cy, n in ((gx + 44, gy + 108, 36), (gx + 104, gy + 58, 44)):
                for _ in range(n):
                    px, py = cx + rng.gauss(0, 14), cy + rng.gauss(0, 18)
                    if gx + 4 < px < gx + gw - 4 and gy + 4 < py < gy + gh - 4:
                        s.circle(px, py, 1.8, fill=col, opacity=0.75)
            s.rect(gx + 30, gy + 92, 30, 40, fill="none", stroke=MUTED, sw=1, dash="3 3", rx=4)
            s.rect(gx + 86, gy + 32, 38, 52, fill="none", stroke=MUTED, sw=1, dash="3 3", rx=4)
        elif kind == "pillars":
            for r in range(7):
                for c in range(8):
                    occ = rng.random() < 0.35
                    px, py, cw, ch = gx + 8 + c * 19, gy + 8 + r * 20, 17, 18
                    if occ:
                        s.rect(px, py, cw, ch, fill=col, stroke="none", rx=2, opacity=0.35 + rng.random() * 0.5)
                    else:
                        s.rect(px, py, cw, ch, fill="none", stroke=GRID, sw=0.8, rx=2)
            s.text(gx + gw / 2, gy + gh + 14, "z collapsed into each column", size=9.8, color=AMBER, anchor="middle")
        elif kind == "voxels":
            # isometric-ish cubes
            for _ in range(26):
                c = rng.randint(0, 4)
                r = rng.randint(0, 4)
                z = rng.randint(0, 2)
                px, py = gx + 36 + c * 20 + z * 9, gy + 96 - r * 16 - z * 12
                if gx + 8 < px < gx + gw - 30 and gy + 8 < py < gy + gh - 24:
                    s.rect(px, py, 16, 13, fill=col, stroke="#0c1620", rx=2, opacity=0.35 + z * 0.22 + rng.random() * 0.1)
        elif kind == "range":
            for r in range(8):
                for c in range(10):
                    v = 0.25 + 0.5 * math.sin(c * 0.55 + r * 0.3) ** 2
                    s.rect(gx + 8 + c * 13.5, gy + 8 + r * 17.5, 12.4, 16.4, fill=_heat(v), stroke="none", rx=1, opacity=0.85)
        else:
            for r in range(7):
                for c in range(10):
                    d = math.exp(-((c - 5) ** 2 + (r - 4) ** 2) / 9.0)
                    v = max(0.0, min(1.0, d + rng.uniform(-0.15, 0.15)))
                    s.rect(gx + 8 + c * 13.5, gy + 8 + r * 20.2, 12.6, 19.2, fill=_heat(v), stroke="none", rx=1, opacity=0.88)
        # pros/cons
        s.text(x + 12, 316, "＋ " + pro, size=10.5, color=GREEN)
        # wrap con
        words, line, lines = ("－ " + con).split(), "", []
        for w in words:
            if len(line + " " + w) > 25:
                lines.append(line); line = w
            else:
                line = (line + " " + w).strip()
        lines.append(line)
        s.lines(x + 12, 336, lines, size=10.5, color=RED, lh=15)
        s.line(x + 12, 360, x + W0 - 12, 360, color=GRID, sw=1)
        s.text(x + 12, 374, "typical use", size=9.5, color=FAINT, weight="700", letter=0.4)
    # bottom band
    s.rect(26, 402, 908, 104, fill="#0d1722", stroke=GRID, rx=10)
    s.text(44, 430, "Feature choices matter as much as the container", size=12.5, color=ACCENT, weight="700")
    s.text(44, 454, "Per point/voxel: xyz, range, intensity (normalised), ring, timestamp/age, return index, local density, normals/eigenvalues, point-offset inside voxel.", size=11.5, color=MUTED)
    s.text(44, 478, "BEV fusion shares one map across detection, tracking, occupancy, lane and segmentation heads, but each task needs different resolution and height information.", size=11.5, color=MUTED)
    return s.render()


def build():
    return {
        "fig-pointcloud-anatomy": fig_pointcloud_anatomy(),
        "fig-density-vs-range": fig_density_vs_range(),
        "fig-intensity-normalization": fig_intensity_normalization(),
        "fig-blooming-vs-ghost": fig_blooming_vs_ghost(),
        "fig-ghost-multipath": fig_ghost_multipath(),
        "fig-mixed-pixel-edge": fig_mixed_pixel_edge(),
        "fig-glass-multipath": fig_glass_multipath(),
        "fig-weather-attenuation": fig_weather_attenuation(),
        "fig-interference-crosstalk": fig_interference_crosstalk(),
        "fig-preprocessing-pipeline": fig_preprocessing_pipeline(),
        "fig-ground-segmentation": fig_ground_segmentation(),
        "fig-representations": fig_representations(),
    }
