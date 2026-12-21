"""Perception & detection figures (9): detection tree, segmentation/tracking,
anchors+NMS, range-stratified recall, sparse convolution, BEV fusion,
lane intensity, tracking occlusion, benchmark landscape."""
from __future__ import annotations

import math
import random

from svgkit import (SVG, W, H, BG, PANEL, PANEL2, GRID, BORDER, TEXT, MUTED, FAINT,
                    ACCENT, AMBER, RED, VIOLET, BLUE, GREEN, PINK, PALETTE)


def _frame(title, sub):
    return SVG(W, H, title, sub)


def _wrap(s, width):
    words, line, lines = s.split(), "", []
    for w in words:
        if len(line + " " + w) > width:
            lines.append(line)
            line = w
        else:
            line = (line + " " + w).strip()
    lines.append(line)
    return lines


def fig_detection_tree():
    s = _frame("A map of 3D LiDAR detection approaches", "From raw points to features to heads: voxel/grid, point-set, range-view, and transformer/query methods")
    # root
    s.box(390, 92, 180, 46, "LiDAR point cloud", "organised or unorganised", ACCENT, tsize=12.5)
    branches = [
        (24, "Grid / voxel encoders", BLUE, [
            "• VoxelNet: voxel + VFE → 3D conv",
            "• SECOND: sparse conv, fast",
            "• PointPillars: columns → 2D BEV CNN",
            "• VoxelNeXt / CenterPoint: sparse or",
            "  centre-based heads, pillar fusion",
        ]),
        (256, "Point-set methods", VIOLET, [
            "• PointNet / PointNet++: shared MLP",
            "  + set pooling (permutation invariant)",
            "• PointRCNN: point proposal then refine",
            "• VoxelSet / PV-RCNN: point-voxel fusion",
            "• cylinder view for rotating LiDAR",
        ]),
        (488, "Range-view methods", AMBER, [
            "• RangeNet++ / SalsaNext / Cylinder3D",
            "• sensor-native 2D grid, fast",
            "• range-image artefacts, seams,",
            "  mixed pixels and scale changes",
            "• often segmentation → boxes",
        ]),
        (720, "Query / transformer heads", GREEN, [
            "• transformer set prediction (DETR-like)",
            "• sparse attention on voxel features",
            "• centre/query-based, NMS-free",
            "• BEV multi-modal fusion with cameras",
            "• data hunger and latency trade-offs",
        ]),
    ]
    for x, title, col, bullets in branches:
        s.panel(x, 172, 216, 280, None, fill=PANEL, stroke=col)
        s.text(x + 108, 200, title, size=12.5, color=col, anchor="middle", weight="700")
        s.line(x + 16, 212, x + 200, 212, color=GRID, sw=1)
        y = 238
        for b in bullets:
            lines = _wrap(b, 28)
            s.lines(x + 16, y, lines, size=10.8, color=MUTED, lh=15)
            y += 15 * len(lines) + 8
        # connector from root
        s.polyline([(480, 138), (480, 154), (x + 108, 154), (x + 108, 168)], color=col, sw=1.6)
    # heads bar
    s.panel(24, 470, 912, 56, None, fill="#0d1722", stroke=BORDER)
    s.text(40, 494, "Detection heads", size=12, color=ACCENT, weight="700")
    heads = [("anchor-based", "prior boxes + IoU/NMS", AMBER), ("anchor-free / centre", "heatmap + offset + size", BLUE),
             ("set / query", "bipartite matching", GREEN), ("segmentation-first", "points → instances", VIOLET)]
    for i, (h, d, c) in enumerate(heads):
        x = 170 + i * 190
        s.text(x, 490, h, size=11.5, color=c, weight="700")
        s.text(x, 508, d, size=10.3, color=MUTED)
    return s.render()


def fig_segmentation_tracking():
    s = _frame("From points to semantic scene to tracks", "Segmentation and instance grouping feed detection; tracking links boxes across time")
    stages = [
        (24, "1 · Point cloud", "raw returns", ACCENT, "cloud"),
        (200, "2 · Semantic seg.", "ground / road / car / pedestrian / vegetation", BLUE, "seg"),
        (400, "3 · Instance / panoptic", "separate objects, even touching ones", VIOLET, "inst"),
        (600, "4 · 3D boxes", "class, pose, size, score", AMBER, "box"),
        (778, "5 · Multi-object tracking", "prediction → association → confirmed tracks", GREEN, "track"),
    ]
    for x, t, sub, c, kind in stages:
        w = 170 if kind != "track" else 158
        s.rect(x, 94, w, 176, fill=PANEL, stroke=c, rx=12, sw=1.5)
        s.text(x + 12, 118, t, size=12, color=c, weight="700")
        s.lines(x + 12, 137, _wrap(sub, 22), size=10.5, color=MUTED, lh=15)
        # icon
        gx, gy, gw, gh = x + 12, 170, w - 24, 86
        s.rect(gx, gy, gw, gh, fill="#0c1620", stroke=GRID, rx=5)
        rng = random.Random(hash(kind) % 999 + 5)
        if kind == "cloud":
            for _ in range(75):
                s.circle(gx + rng.uniform(4, gw - 4), gy + rng.uniform(4, gh - 4), 1.5, fill=ACCENT, opacity=0.6)
        elif kind == "seg":
            for r in range(5):
                for cc in range(8):
                    v = r / 5.0 if r > 1 else 0.15
                    col = GREEN if r >= 3 else (AMBER if (r + cc) % 7 == 0 else BLUE)
                    s.rect(gx + 6 + cc * (gw - 12) / 8, gy + 8 + r * (gh - 16) / 5, (gw - 14) / 8, (gh - 18) / 5, fill=col, stroke="none", rx=1, opacity=0.45 + v * 0.3)
        elif kind == "inst":
            for cx, cy, col in ((gx + gw * 0.35, gy + gh * 0.55, AMBER), (gx + gw * 0.7, gy + gh * 0.4, VIOLET)):
                for _ in range(28):
                    s.circle(cx + rng.gauss(0, 12), cy + rng.gauss(0, 16), 1.8, fill=col, opacity=0.8)
        elif kind == "box":
            s.rect(gx + 18, gy + 28, 44, 34, fill="none", stroke=AMBER, rx=3, sw=1.8)
            s.rect(gx + 74, gy + 20, 30, 46, fill="none", stroke=VIOLET, rx=3, sw=1.8)
            s.line(gx + 40, gy + 28, gx + 40, gy + 12, color=AMBER, sw=1.2)
            s.text(gx + 40, gy + 10, "yaw", size=8.5, color=AMBER, anchor="middle")
        else:
            for i in range(4):
                yy = gy + 18 + i * 16
                s.circle(gx + 18 + i * 24, yy, 3, fill=GREEN)
                if i < 3:
                    s.arrow(gx + 18 + i * 24, yy, gx + 42 + i * 24, yy, color=GREEN, sw=1.3, head=5)
        if x < 760:
            s.arrow(x + w + 3, 182, x + w + 24, 182, color=MUTED, sw=2.2, head=8)
    # bottom: tracker detail panel
    s.panel(24, 292, 912, 232, "Inside a tracker: predict → associate → update → manage lifecycle")
    steps = [
        ("Predict", "state + covariance to t+1; constant velocity or CTRV/CTRA motion model", ACCENT),
        ("Associate", "Hungarian / greedy on IoU or Mahalanobis distance; gating + appearance/velocity", BLUE),
        ("Update", "Kalman / UKF / EKF correction; estimate velocity, yaw, size; track score", VIOLET),
        ("Lifecycle", "tentative → confirmed after m hits; coast on misses; delete after n misses; ID switch risk", AMBER),
    ]
    for i, (t, d, c) in enumerate(steps):
        x = 44 + i * 222
        s.rect(x, 330, 204, 118, fill=PANEL2, stroke=c, rx=10, sw=1.4)
        s.text(x + 12, 356, t, size=12.5, color=c, weight="700")
        s.lines(x + 12, 378, _wrap(d, 28), size=10.8, color=MUTED, lh=15)
        if i < 3:
            s.arrow(x + 204, 388, x + 220, 388, color=MUTED, sw=1.8, head=7)
    s.text(44, 486, "Metrics: MOTA / AMOTA / AMOTP, ID switches, fragmentation, false-track rate per km, latency and track age.", size=11.3, color=AMBER)
    s.text(44, 508, "Occlusion: keep predicted track alive with growing covariance so the same ID re-associates when the object reappears.", size=11.3, color=MUTED)
    return s.render()


def fig_anchors_nms():
    s = _frame("Anchors, rotated IoU and NMS", "A detector proposes many overlapping boxes; non-maximum suppression keeps the best local peaks")
    # left: before NMS
    def grid_panel(x, title, after):
        s.panel(x, 82, 448, 380, None)
        s.text(x + 224, 110, title, size=13, color=TEXT, anchor="middle", weight="700")
        # BEV grid
        gx, gy, gw, gh = x + 44, 138, 360, 250
        s.rect(gx, gy, gw, gh, fill="#0c1620", stroke=GRID, rx=4)
        for i in range(1, 6):
            s.line(gx + i * gw / 6, gy, gx + i * gw / 6, gy + gh, color=GRID, sw=1, opacity=0.6)
            s.line(gx, gy + i * gh / 5, gx + gw, gy + i * gh / 5, color=GRID, sw=1, opacity=0.6)
        # car cluster centre
        cx, cy = gx + gw * 0.52, gy + gh * 0.5
        # ground-truth outline
        def rbox(cx, cy, w, h, ang, fill=None, stroke=AMBER, sw=1.8, dash=None, opacity=0.25):
            pts = []
            for dx, dy in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)):
                pts.append((cx + dx * math.cos(ang) - dy * math.sin(ang), cy + dx * math.sin(ang) + dy * math.cos(ang)))
            s.polygon(pts, fill=fill or "none", stroke=stroke, sw=sw, opacity=1.0, dash=dash)
            return pts
        rbox(cx, cy, 104, 46, math.radians(-18), stroke=GREEN, sw=3)
        s.text(cx, cy + 68, "ground truth / best box", size=10.5, color=GREEN, anchor="middle")
        detections = [
            (cx - 10, cy - 8, 100, 48, -14, 0.92), (cx + 6, cy + 4, 96, 44, -20, 0.86),
            (cx - 26, cy - 18, 108, 52, -10, 0.71), (cx + 24, cy + 12, 88, 42, -26, 0.64),
            (cx + 2, cy - 22, 92, 40, -6, 0.58), (cx - 14, cy + 24, 98, 46, -30, 0.47),
        ]
        for i, (bx, by, bw, bh, ang, score) in enumerate(detections):
            if after and i != 0:
                continue
            col = GREEN if (after or i == 0) else [AMBER, AMBER, VIOLET, VIOLET, BLUE, BLUE][i]
            fill = col if (after or i == 0) else "none"
            rbox(bx, by, bw, bh, math.radians(ang), fill=fill, stroke=col, sw=2.0 if (after or i == 0) else 1.5, opacity=0.2 if (after or i == 0) else 1.0)
            s.text(bx + bw * 0.55, by - bh * 0.4, f"{score:.2f}", size=9.5, color=col)
        return s
    grid_panel(24, "Before NMS: 6 overlapping candidates", False)
    grid_panel(492, "After NMS: 1 final detection", True)
    # middle arrow-ish between panels? overflow ok
    # bottom formulas
    s.panel(24, 476, 912, 54, None, fill="#0d1722", stroke=BORDER)
    s.text(40, 498, "Rotated IoU = area(A ∩ B) / area(A ∪ B)  ·  NMS: keep max score, suppress boxes with IoU > τ (e.g. 0.5); class-wise", size=11.8, color=ACCENT)
    s.text(40, 518, "Trade-off: τ too low removes close real objects; τ too high leaves duplicates. Rotated boxes matter for long vehicles and angled junctions.", size=11.2, color=MUTED)
    return s.render()


def fig_range_stratified_recall():
    s = _frame("Why overall mAP can rise while far recall falls", "Illustrative stratified recall: the new detector wins near/mid, loses at long range")
    s.panel(24, 82, 912, 430, None)
    mx, my = s.axes(84, 130, 540, 290, xlim=(0, 7), ylim=(0, 1), xlabel="range band", ylabel="pedestrian recall",
                   xticks=[1, 2, 3, 4, 5, 6], yticks=[0, 0.25, 0.5, 0.75, 1.0], yfmt="{:.2f}")
    labels = ["0–30", "30–50", "50–70", "70–90", "90–110", "110+"]
    base = [0.94, 0.89, 0.81, 0.70, 0.55, 0.36]
    new = [0.96, 0.92, 0.84, 0.67, 0.45, 0.23]
    counts = [1200, 820, 480, 260, 130, 60]
    for i in range(6):
        x = i + 1
        s.rect(mx(x - 0.27), my(base[i]), mx(x - 0.03) - mx(x - 0.27), my(0) - my(base[i]), fill=BLUE, stroke="none", rx=2, opacity=0.85)
        s.rect(mx(x + 0.03), my(new[i]), mx(x + 0.27) - mx(x + 0.03), my(0) - my(new[i]), fill=AMBER, stroke="none", rx=2, opacity=0.9)
        s.text(mx(x), 448, labels[i], size=10.5, color=MUTED, anchor="middle")
        s.text(mx(x), my(0) + 16, f"n={counts[i]}", size=9.5, color=FAINT, anchor="middle")
        if new[i] < base[i] - 0.03:
            s.text(mx(x), my(new[i]) - 8, f"{new[i]:.2f}", size=9.5, color=RED, anchor="middle")
    # legend
    s.rect(672, 130, 244, 96, fill="#0d1722", stroke=GRID, rx=8)
    s.rect(690, 150, 16, 12, fill=BLUE, rx=2)
    s.text(714, 161, "baseline", size=11.5, color=TEXT)
    s.rect(690, 176, 16, 12, fill=AMBER, rx=2)
    s.text(714, 187, "candidate (overall mAP +1.8)", size=11.2, color=TEXT)
    s.text(690, 212, "red numbers = regression slice", size=10.3, color=RED)
    # summary box
    s.rect(672, 250, 244, 220, fill="#0d1722", stroke=BORDER, rx=10)
    s.text(690, 280, "Aggregate vs slice", size=12, color=ACCENT, weight="700")
    s.text(690, 306, "Overall recall: base 0.80 → new 0.81", size=11, color=GREEN)
    s.text(690, 328, "Far > 70 m: base 0.55 → new 0.41", size=11, color=RED, weight="700")
    s.lines(690, 354, _wrap("Near bands hold most objects and improve slightly, so the aggregate looks better while the long-range slice that drives braking time regresses.", 36), size=10.8, color=MUTED, lh=15)
    s.text(690, 446, "Gate on worst slice, not only mean.", size=11, color=AMBER, weight="700")
    return s.render()


def fig_sparse_convolution():
    s = _frame("Dense 3D convolution vs sparse convolution", "LiDAR voxels are >99% empty; sparse kernels compute only at occupied sites")
    # 2D analogue grids
    def draw(x, dense):
        s.panel(x, 82, 448, 360, None)
        s.text(x + 224, 108, "Dense conv: every cell" if dense else "Sparse conv: occupied sites only", size=12.5, color=TEXT, anchor="middle", weight="700")
        gx, gy, cell = x + 58, 134, 36
        n = 9
        occupied = {(2, 2), (2, 3), (3, 2), (3, 3), (5, 6), (6, 5), (6, 6), (4, 6)}
        for r in range(n):
            for c in range(n):
                occ = (r, c) in occupied
                if dense:
                    fill = "#1c3b40" if occ else "#17262f"
                    stroke = ACCENT if occ else GRID
                else:
                    fill = ACCENT if occ else "none"
                    stroke = "none" if not occ else ACCENT
                s.rect(gx + c * cell, gy + r * cell, cell - 2, cell - 2, fill=fill, stroke=stroke, rx=3, sw=1, opacity=0.85 if occ else 0.75)
        if dense:
            # 3x3 kernel around (4,4) empty cell - computes zeros everywhere
            kx, ky = gx + 3 * cell, gy + 3 * cell
            s.rect(kx, ky, cell * 3 - 2, cell * 3 - 2, fill="none", stroke=AMBER, rx=4, sw=2.4)
            s.text(kx + cell * 1.5, ky - 8, "kernel evaluates empty cells too", size=10.2, color=AMBER, anchor="middle")
            s.text(gx + 9 * cell - 6, gy + 9 * cell + 24, "9 × 9 × 9 = 729 cells per site × channels", size=10.8, color=MUTED, anchor="end")
        else:
            # gather kernel: only occupied neighbours linked to (3,3)
            cx, cy = gx + 3.5 * cell, gy + 3.5 * cell
            for (r, c) in ((2, 2), (2, 3), (3, 2)):
                px, py = gx + (c + 0.5) * cell, gy + (r + 0.5) * cell
                s.line(cx, cy, px, py, color=AMBER, sw=2)
            s.circle(cx, cy, 5, fill=AMBER)
            s.text(gx + 9 * cell - 6, gy + 9 * cell + 24, "gather only from occupied rule sites", size=10.8, color=MUTED, anchor="end")
    draw(24, True)
    draw(492, False)
    s.panel(24, 456, 912, 76, None, fill="#0d1722", stroke=BORDER)
    s.text(40, 480, "Cost scales with number of occupied sites × kernel volume, not with the whole 3D bounding volume.", size=12, color=ACCENT)
    s.text(40, 502, "Trade-off: sparse kernels are custom (often less hardware-friendly), need good hash/rule-book construction; quantisation still sets minimum feature size.", size=11.2, color=MUTED)
    s.text(40, 522, "PointPillars avoids 3D conv entirely by collapsing z into pillars; VoxelNet/SECOND keep z with sparse or submanifold convolutions.", size=11.2, color=MUTED)
    return s.render()


def fig_bevfusion():
    s = _frame("BEV fusion: one shared bird's-eye-view space", "Camera features lifted to BEV are fused with LiDAR BEV features before multi-task heads")
    # Inputs
    s.rect(28, 108, 190, 96, fill=PANEL2, stroke=BLUE, rx=12, sw=1.6)
    s.text(123, 138, "Cameras", size=13, color=BLUE, anchor="middle", weight="700")
    s.text(123, 162, "6–11 views, 2D CNN", size=10.8, color=MUTED, anchor="middle")
    s.text(123, 182, "RGB texture, signs", size=10.5, color=MUTED, anchor="middle")
    s.rect(28, 318, 190, 96, fill=PANEL2, stroke=ACCENT, rx=12, sw=1.6)
    s.text(123, 348, "LiDAR", size=13, color=ACCENT, anchor="middle", weight="700")
    s.text(123, 372, "voxel / pillar / point", size=10.8, color=MUTED, anchor="middle")
    s.text(123, 392, "accurate geometry, sparse", size=10.5, color=MUTED, anchor="middle")
    # Lift / encode
    s.arrow(218, 156, 294, 212, color=BLUE, sw=2, head=8)
    s.text(262, 156, "lift to BEV", size=10.5, color=BLUE)
    s.text(240, 196, "depth → frustum", size=9.5, color=FAINT)
    s.arrow(218, 366, 294, 316, color=ACCENT, sw=2, head=8)
    s.text(252, 368, "encode to BEV", size=10.5, color=ACCENT)
    s.text(238, 322, "scatter voxels", size=9.5, color=FAINT)
    # BEV fusion block
    s.rect(298, 206, 180, 116, fill="#14343a", stroke=ACCENT, rx=12, sw=2)
    s.text(388, 242, "BEV feature", size=13, color=TEXT, anchor="middle", weight="700")
    s.text(388, 266, "concatenate / attention", size=10.5, color=ACCENT, anchor="middle")
    s.text(388, 288, "gate when a modality is", size=10, color=MUTED, anchor="middle")
    s.text(388, 304, "missing or degraded", size=10, color=MUTED, anchor="middle")
    # Shared backbone
    s.arrow(478, 264, 536, 264, color=MUTED, sw=2.2, head=8)
    s.rect(540, 206, 150, 116, fill=PANEL2, stroke=VIOLET, rx=12, sw=1.8)
    s.text(615, 242, "Shared BEV", size=12.5, color=VIOLET, anchor="middle", weight="700")
    s.text(615, 264, "backbone", size=12.5, color=VIOLET, anchor="middle", weight="700")
    s.text(615, 292, "multi-scale FPN /", size=10.2, color=MUTED, anchor="middle")
    s.text(615, 308, "deformable attention", size=10.2, color=MUTED, anchor="middle")
    # heads
    heads = [(24, 428, "3D detection", "boxes, class, score", AMBER),
             (236, 428, "Tracking", "motion + association", GREEN),
             (448, 428, "Map / lane", "BEV polylines", BLUE),
             (660, 428, "Occupancy", "free / occupied / unknown", VIOLET)]
    for i, (x, y, t, d, c) in enumerate(heads):
        s.rect(x, y, 190, 78, fill=PANEL, stroke=c, rx=10, sw=1.5)
        s.text(x + 95, y + 30, t, size=12, color=c, anchor="middle", weight="700")
        s.text(x + 95, y + 52, d, size=10.2, color=MUTED, anchor="middle")
        s.polyline([(690, 322), (690, 360), (x + 95, 360), (x + 95, 424)], color=BORDER, sw=1.4)
    s.line(24, 274, 24, 274, color=BORDER, sw=1)
    s.text(540, 112, "Why fuse in BEV?", size=12.5, color=ACCENT, weight="700")
    s.lines(540, 134, _wrap("Camera gives dense semantic cues; LiDAR gives accurate range and shape. BEV gives a common metric geometry for detection, tracking, mapping and motion planning.", 42), size=11, color=MUTED, lh=16)
    s.text(540, 194, "Risks: camera distortion/misalignment, depth lift error,", size=10.3, color=RED)
    s.text(540, 210, "and degraded weather polluting the shared features.", size=10.3, color=RED)
    return s.render()


def fig_lane_intensity():
    s = _frame("Lanes from intensity and geometry", "Lane paint is retroreflective, but incidence angle, wear and wetness change its signature")
    s.panel(24, 82, 912, 206, "Scene strip: LiDAR returns across a three-lane road (point intensity schematic)")
    rng = random.Random(14)
    # draw BEV strip rotated
    x0, y0, w, h = 54, 116, 852, 148
    s.rect(x0, y0, w, h, fill="#0c1620", stroke=GRID, rx=6)
    # road surface points
    for _ in range(420):
        x = x0 + rng.uniform(6, w - 6)
        y = y0 + rng.uniform(6, h - 6)
        s.circle(x, y, 1.3, fill="#31506b", opacity=0.55)
    # lane lines at y fractions 0.3, 0.62, 0.86
    for j, ly in enumerate((y0 + h * 0.3, y0 + h * 0.62, y0 + h * 0.88)):
        for x in range(int(x0 + 12), int(x0 + w - 12), 13):
            if j == 1 and ((x // 13) % 3 == 0):
                continue
            edge = 1.0 - abs((x - (x0 + w / 2)) / (w / 2)) * 0.45
            inten = 0.55 + 0.4 * rng.random() * edge
            col = "#7ef0d8" if inten > 0.75 else ("#3fa89f" if inten > 0.5 else "#2c6f78")
            s.circle(x, ly + rng.uniform(-2.5, 2.5), 2.1, fill=col, opacity=0.9)
    s.text(x0 + 8, y0 + 18, "solid edge + dashed lane paint (intensity enhanced)", size=10.5, color=ACCENT)
    s.text(x0 + w - 8, y0 + h - 10, "grazing incidence at left/right narrows and dims the line", size=9.8, color=FAINT, anchor="end")
    # left: intensity profile plot
    s.panel(24, 304, 444, 228, "Lateral intensity profile")
    mx, my = s.axes(64, 340, 372, 128, xlim=(0, 10), ylim=(0, 100), xlabel="lateral position across road (m)", ylabel="intensity", xticks=[0, 2, 4, 6, 8, 10], yticks=[0, 50, 100])
    pts = []
    for i in range(0, 201):
        xm = i / 20
        v = 12 + 4 * math.sin(xm * 2.1)
        for c in (2.2, 5.6, 8.4):
            v += 66 * math.exp(-0.5 * ((xm - c) / 0.16) ** 2) * (1.0 if c != 8.4 else 0.55)
        v += rng.gauss(0, 3)
        pts.append((xm, max(0, min(100, v))))
    s.plot(pts, mx, my, color=ACCENT, sw=2)
    s.text(mx(2.2), my(88), "left lane", size=10, color=ACCENT, anchor="middle")
    s.text(mx(5.6), my(88), "dashed", size=10, color=ACCENT, anchor="middle")
    s.text(mx(8.4), my(64), "far edge lower", size=10, color=AMBER, anchor="middle")
    # right: pitfalls
    s.panel(492, 304, 444, 228, "Do not trust intensity alone")
    rows = [
        ("R⁻² range decay", "same paint dims with distance unless normalised", AMBER),
        ("incidence angle", "foreshortening + cos θ loss dims lane edges", BLUE),
        ("retroreflector", "signs/plates saturate and bloom", RED),
        ("wet / worn paint", "water film reduces contrast; wear breaks dashes", VIOLET),
        ("cross-sensor drift", "calibration/gain changes shift thresholds", GREEN),
    ]
    y = 340
    for t, d, c in rows:
        s.text(512, y, t, size=11.5, color=c, weight="700")
        s.text(512, y + 17, d, size=10.6, color=MUTED)
        y += 38
    return s.render()


def fig_tracking_occlusion():
    s = _frame("Tracking through occlusion", "Prediction keeps the track alive with growing covariance; the same ID re-associates on reappearance")
    s.panel(24, 82, 912, 300, "Bird's-eye view over five frames")
    # layout: road horizontal, object moves left to right, occluder in middle, ego lidar bottom
    ox0, oy = 70, 220
    # occluder (truck) in middle
    s.rect(400, 140, 130, 92, fill="#1b2633", stroke=AMBER, rx=8, sw=2)
    s.text(465, 190, "occluder", size=11.5, color=AMBER, anchor="middle", weight="700")
    s.text(465, 208, "data void behind", size=10, color=MUTED, anchor="middle")
    # ego lidar
    s.circle(110, 326, 13, fill=ACCENT)
    s.text(110, 352, "ego LiDAR", size=10.5, color=ACCENT, anchor="middle")
    # measured positions before occlusion
    pos = [(110, 196), (220, 186), (300, 178), (620, 150), (760, 136)]
    # track trajectory
    traj = [(110, 196), (220, 186), (330, 176), (440, 164), (550, 153), (660, 142), (770, 131)]
    s.plot(traj, lambda x: x, lambda y: y, color=GREEN, sw=1.4, dash="5 5", opacity=0.6)
    # predicted (middle two) with growing covariance ellipses
    pred = [(430, 165, 24, 15, 0.55), (520, 157, 38, 24, 0.5)]
    for x, y, rx, ry, op in pred:
        s.ellipse(x, y, rx, ry, fill="none", stroke=VIOLET, sw=1.8, opacity=op, dash="4 4")
        s.circle(x, y, 4, fill=VIOLET, opacity=0.7)
    # measurements
    for i, (x, y) in enumerate(pos):
        col = AMBER if i < 2 else GREEN
        s.rect(x - 20, y - 12, 40, 24, fill=col, stroke=col, rx=4, opacity=0.75)
        s.text(x, y + 4, f"t{i+1}", size=9.5, color=BG, anchor="middle", weight="700")
    # association lines
    s.line(pred[1][0] + 38, pred[1][1], pos[3][0] - 22, pos[3][1], color=GREEN, sw=1.6)
    s.text(560, 118, "coast on prediction (no evidence)", size=10.8, color=VIOLET)
    s.arrow(380, 108, 480, 108, color=VIOLET, sw=1.3, dash="4 4", head=6)
    s.text(640, 104, "re-associate → ID preserved", size=10.8, color=GREEN)
    # bottom annotations
    s.panel(24, 398, 912, 134, "What the filter does")
    cols = [
        ("Prediction", "x⁻ = F x,  P⁻ = F P Fᵀ + Q  (motion model; process noise)", ACCENT),
        ("Gate", "Mahalanobis distance d² = zᵀ S⁻¹ z; reject if d² > χ² threshold", BLUE),
        ("Update", "K = P⁻ Hᵀ S⁻¹; x = x⁻ + K(z − H x⁻); covariance shrinks", GREEN),
        ("Failure modes", "long occlusion → uncertainty too large/ID switch; wrong motion model on turns; flooded by false tracks", RED),
    ]
    for i, (t, d, c) in enumerate(cols):
        x = 44 + i * 222
        s.text(x, 432, t, size=11.8, color=c, weight="700")
        s.lines(x, 454, _wrap(d, 30), size=10.5, color=MUTED, lh=15)
    return s.render()


def fig_benchmark_landscape():
    s = _frame("LiDAR benchmark landscape", "Datasets differ in sensor setup, size and metrics — none automatically matches your ODD")
    s.panel(24, 82, 912, 430, None)
    # timeline
    yline = 162
    s.line(58, yline, 900, yline, color=BORDER, sw=2)
    years = [(120, "2013", "KITTI"), (340, "2019", "nuScenes"), (590, "2020", "Waymo Open"), (820, "2022", "Argoverse 2")]
    for x, yr, name in years:
        s.circle(x, yline, 7, fill=ACCENT)
        s.text(x, yline - 22, yr, size=12, color=ACCENT, anchor="middle", weight="700")
        s.text(x, yline - 40, name, size=12.5, color=TEXT, anchor="middle", weight="700")
    boxes = [
        (36, 196, 216, 286, "KITTI", BLUE, [
            "• Velodyne HDL-64E (64 rings)",
            "• 1× grayscale/stereo camera",
            "• ~15k scenes, mostly dry daytime",
            "• metric: 3D AP (car/ped/cyclist)",
            "• rigid grid, single front view",
            "• strong benchmark overfitting risk",
        ]),
        (264, 196, 216, 286, "nuScenes", AMBER, [
            "• 32-beam LiDAR + 6 cameras + 5 radar",
            "• 1000 scenes × 20 s, Boston/Singapore",
            "• diverse weather/light, 360° view",
            "• NDS + mAP + per-class metrics",
            "• licence: CC BY-NC-SA 4.0",
            "• camera/LiDAR attachment varies",
        ]),
        (492, 196, 216, 286, "Waymo Open", VIOLET, [
            "• 5 LiDARs (perimeter) + 5 cameras",
            "• 2000 segments × 20 s, ~20M boxes",
            "• 360° multi-board coverage",
            "• metrics: AP/APH (heading), 2D/3D",
            "• higher-resolution sensors",
            "• ODD is US urban/suburban",
        ]),
        (720, 196, 216, 286, "Argoverse 2", GREEN, [
            "• 2× 32-beam LiDAR + 7 ring cameras",
            "• 1000 scenes, 6 US cities",
            "• 3D tracking, motion forecasting",
            "• 360° multi-modal coverage",
            "• AP + NDS-style metrics",
            "• still dry/mostly daytime",
        ]),
    ]
    for x, y, w, h, t, c, rows in boxes:
        s.rect(x, y, w, h, fill=PANEL, stroke=c, rx=10, sw=1.5)
        s.text(x + 14, y + 30, t, size=13, color=c, weight="700")
        yy = y + 56
        for r in rows:
            s.lines(x + 14, yy, _wrap(r, 28), size=10.7, color=MUTED, lh=15)
            yy += 15 * len(_wrap(r, 28)) + 9
    # bottom strip
    s.rect(36, 498, 900, 8, fill="none")
    s.text(40, 500, "Split discipline: use official sensor splits, keep a held-out local ODD test set, test range/weather/lighting slices, and never tune on your own release slice.", size=11.2, color=AMBER)
    return s.render()


def build():
    return {
        "fig-detection-tree": fig_detection_tree(),
        "fig-segmentation-tracking": fig_segmentation_tracking(),
        "fig-anchors-nms": fig_anchors_nms(),
        "fig-range-stratified-recall": fig_range_stratified_recall(),
        "fig-sparse-convolution": fig_sparse_convolution(),
        "fig-bevfusion": fig_bevfusion(),
        "fig-lane-intensity": fig_lane_intensity(),
        "fig-tracking-occlusion": fig_tracking_occlusion(),
        "fig-benchmark-landscape": fig_benchmark_landscape(),
    }
