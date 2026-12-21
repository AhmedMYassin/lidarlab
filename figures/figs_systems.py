"""Systems, calibration, health and safety figures (13):
calibration frames, blockage signals, ADAS levels, system architecture,
end-to-end stack, reprojection error, online misalignment, fault taxonomy,
window contamination, SOTIF/ODD, fail-operational, latency budget, data loop."""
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


def fig_calibration_frames():
    s = _frame("Calibration coordinate frames", "Intrinsics map pixels; extrinsics map sensors to each other and to the vehicle")
    # World
    s.panel(24, 82, 912, 296, "The chain of transforms")
    frames = [
        (40, "World / map", "ENU or UTM", GREEN),
        (228, "Vehicle", "rear-axle / IMU / base_link", AMBER),
        (416, "LiDAR", "x fwd, y left, z up", ACCENT),
        (604, "Camera", "x right, y down, z fwd", BLUE),
        (792, "Image", "pixels u, v; K, D", VIOLET),
    ]
    for i, (x, t, sub, c) in enumerate(frames):
        s.rect(x, 170, 148, 82, fill=PANEL2, stroke=c, rx=12, sw=1.6)
        s.text(x + 74, 202, t, size=12.5, color=c, anchor="middle", weight="700")
        s.text(x + 74, 226, sub, size=10, color=MUTED, anchor="middle")
        if i < 4:
            s.arrow(x + 150, 200, x + 182, 200, color=MUTED, sw=1.8, head=7)
            s.text(x + 166, 186, "T", size=10, color=FAINT, anchor="middle", mono=True)
    # small physical diagram: car with sensors + camera frustum
    s.rect(56, 286, 150, 48, fill=PANEL2, stroke=AMBER, rx=14, sw=1.5)
    s.text(131, 316, "vehicle frame", size=10.5, color=AMBER, anchor="middle", weight="600")
    s.circle(220, 306, 11, fill=ACCENT)
    s.text(220, 334, "LiDAR", size=10, color=ACCENT, anchor="middle")
    s.polygon([(280, 310), (360, 270), (360, 350)], fill=BLUE, stroke="none", opacity=0.15)
    s.rect(270, 296, 18, 28, fill=BLUE, stroke=BLUE, rx=4)
    s.text(280, 342, "camera", size=10, color=BLUE, anchor="middle")
    # axes arrows
    for (cx, cy, col, lab) in ((222, 296, ACCENT, "x"), (234, 306, GREEN, "y"), (221, 284, BLUE, "z")):
        s.line(cx, cy, cx + (0 if lab == "z" else 18), cy - (18 if lab == "z" else 0), color=col, sw=1.6)
    s.text(440, 300, "LiDAR → camera: R, t from calibration", size=11, color=TEXT)
    s.text(440, 324, "LiDAR → vehicle: mounting extrinsics (x, y, z, roll, pitch, yaw)", size=11, color=MUTED)
    s.text(440, 348, "Camera → image: K (f, cx, cy) + distortion D", size=11, color=MUTED)
    # bottom: projection equation & table
    s.panel(24, 398, 448, 134, "Projection")
    s.text(44, 432, "p_cam = R · p_lidar + t", size=12.5, color=ACCENT, mono=True)
    s.text(44, 458, "u = f_x · x/z + c_x,   v = f_y · y/z + c_y", size=12.5, color=BLUE, mono=True)
    s.text(44, 484, "pixel error ≈ f · Δθ (rotation) and f · Δt / z (translation)", size=11.2, color=MUTED)
    s.text(44, 508, "Lever arm + time offset add motion-dependent terms.", size=11.2, color=MUTED)
    s.panel(492, 398, 444, 134, "What to calibrate")
    rows = [
        ("Camera intrinsics", "focal length, principal point, distortion — per camera", BLUE),
        ("Extrinsics", "LiDAR↔camera, LiDAR↔IMU, sensor↔vehicle; lever arm", ACCENT),
        ("Temporal", "time offset, clock drift, timestamp convention", VIOLET),
        ("Validation", "held-out targets + natural edges across FoV and range", GREEN),
    ]
    y = 426
    for t, d, c in rows:
        s.text(512, y, t, size=11.2, color=c, weight="700")
        s.text(512, y + 15, d, size=10.2, color=MUTED)
        y += 27
    return s.render()


def fig_blockage_signals():
    s = _frame("Blockage signatures: three mock health signals", "A dead sector, a near-window ring and a step change separate sensor obstruction from scene occlusion")
    # Panel 1: sector return-rate map (polar wedge)
    s.panel(24, 82, 292, 318, "Sector return-rate map")
    cx, cy = 170, 270
    r = 112
    # wedges 12 sectors x 4 elevation bands
    for i in range(12):
        a0, a1 = -180 + i * 30 + 4, -180 + (i + 1) * 30 - 4
        for j in range(4):
            r0, r1 = 26 + j * 24, 26 + (j + 1) * 24 - 2
            a0r, a1r = math.radians(a0), math.radians(a1)
            pts = [(cx + r0 * math.cos(a0r), cy + r0 * math.sin(a0r)), (cx + r1 * math.cos(a0r), cy + r1 * math.sin(a0r)),
                   (cx + r1 * math.cos(a1r), cy + r1 * math.sin(a1r)), (cx + r0 * math.cos(a1r), cy + r0 * math.sin(a1r))]
            blocked = (i == 3) or (i == 4 and j < 2)
            scen = (i == 8 and j >= 1)
            val = 0.06 if blocked else (0.5 if scen else 0.72 + 0.14 * math.sin(i * 1.3 + j))
            col = "#8f3d4a" if blocked else ("#35505f" if scen else ACCENT)
            s.polygon(pts, fill=col, stroke=BG, sw=1, opacity=0.55 if blocked else (0.4 if scen else 0.28 + 0.4 * val))
    s.text(cx, 92, "front", size=9.5, color=FAINT, anchor="middle")
    s.text(cx + 8, 280, "ego", size=9, color=TEXT)
    s.arrow(104, 186, 96, 164, color=RED, sw=1.4, head=6)
    s.text(80, 154, "dead sector", size=10, color=RED)
    s.arrow(234, 242, 250, 252, color=MUTED, sw=1.2, head=5)
    s.text(232, 268, "scene", size=9.5, color=MUTED)
    # Panel 2: near-window ring
    s.panel(336, 82, 292, 318, "Near-window energy (fixed range ring)")
    rng = random.Random(6)
    for ring_i in range(18):
        rr = 0.5 + ring_i * 0.22
        for az in range(24):
            a = az * 15
            px = 482 + rr * 30 * math.cos(math.radians(a)) * 0.6
            py = 222 + rr * 16 * math.sin(math.radians(a)) * 0.4
            inten = 0.15 + 0.1 * rng.random()
            if rr < 1.6:
                inten += 0.65
            s.circle(px, py, 1.7, fill=AMBER if rr < 1.6 else "#3d5c70", opacity=inten)
    s.ellipse(482, 222, 34, 20, fill="none", stroke=AMBER, sw=2, dash="4 4")
    s.text(482, 238, "input window", size=9.5, color=AMBER, anchor="middle")
    s.text(516, 182, "fixed ring → contamination", size=10.2, color=AMBER)
    # Panel 3: time-series step
    s.panel(648, 82, 288, 318, "Return-rate / far-range ratio over time")
    mx, my = s.axes(684, 140, 228, 188, xlim=(0, 60), ylim=(0.3, 1.0), xlabel="minutes", ylabel="far return-rate ratio",
                   xticks=[0, 15, 30, 45, 60], yticks=[0.3, 0.5, 0.7, 0.9], yfmt="{:.1f}")
    vals = []
    for t in range(61):
        base = 0.88 - 0.04 * (t > 28) - 0.001 * t
        if t >= 34:
            base -= 0.28
        vals.append((t, base + rng.gauss(0, 0.012)))
    s.plot(vals, mx, my, color=ACCENT, sw=2)
    s.line(mx(34), my(0.3), mx(34), my(1.0), color=RED, sw=1.4, dash="4 4")
    s.text(mx(35), my(0.95), "step: blockage / rain", size=9.8, color=RED)
    # bottom band
    s.panel(24, 414, 912, 118, "Interpretation logic")
    rows = [
        ("Blockage / contamination", "sharp sector drop, near-window ring rises, persists with driving, no scene occluder, recovers after cleaning", RED),
        ("Scene occlusion", "void moves with an occluder in world coordinates; other views or later frames see behind it", BLUE),
        ("Weather", "correlated across fleet/location/weather, diffuse and reversible; far return ratio falls globally", AMBER),
        ("Fault", "ring/channel/sector pattern or step unrelated to scene/weather, persists after cleaning; DTC", VIOLET),
    ]
    y = 444
    for t, d, c in rows:
        s.text(44, y, t, size=11.2, color=c, weight="700")
        s.lines(222, y, _wrap(d, 74), size=10.8, color=MUTED, lh=14)
        y += 24
    return s.render()


def fig_adas_levels():
    s = _frame("SAE J3016 levels 0–5", "As the human leaves the monitoring and fallback loop, sensor and validation demands rise")
    rows = [
        ("0", "No driving\nautomation", "human", "human", "warning only", "GRAY", None),
        ("1", "Driver\nassistance", "human + system", "human", "one function (ACC or LKA)", "GRAY", "camera/radar/LiDAR optional"),
        ("2", "Partial\nautomation", "system", "human (must supervise)", "combined ACC + lane centering", "AMBER", "driver monitoring, hands-on detection"),
        ("3", "Conditional\nautomation", "system (within ODD)", "system in ODD; human takeover", "traffic jam / highway pilot", "BLUE", "DMS + fallback + ODD monitor"),
        ("4", "High\nautomation", "system", "system (within ODD)", "robotaxi / valet / highway", "ACCENT", "redundancy, fail-operational"),
        ("5", "Full\nautomation", "system", "system", "all conditions drivable by human", "VIOLET", "no human fallback"),
    ]
    cols = [("Level", 28, 60), ("Type", 88, 160), ("Monitors", 252, 140), ("Fallback", 396, 170), ("Example", 570, 190), ("LiDAR / safety note", 764, 172)]
    for t, x, w in cols:
        s.text(x, 106, t, size=10.5, color=FAINT, weight="700", letter=0.4)
    for i, (lv, typ, mon, fb, ex, cname, note) in enumerate(rows):
        y = 118 + i * 66
        col = {"GRAY": MUTED, "AMBER": AMBER, "BLUE": BLUE, "ACCENT": ACCENT, "VIOLET": VIOLET}[cname]
        s.rect(24, y, 912, 58, fill=PANEL if i % 2 == 0 else "#0d1722", stroke=GRID if i % 2 == 0 else "none", rx=8, sw=1)
        s.text(48, y + 34, lv, size=22, color=col, weight="800")
        s.lines(88, y + 24, typ.split("\n"), size=11, color=TEXT, lh=15, weight="600")
        s.lines(252, y + 24, _wrap(mon, 18), size=10.4, color=MUTED, lh=14)
        s.lines(396, y + 24, _wrap(fb, 22), size=10.4, color=MUTED, lh=14)
        s.lines(570, y + 24, _wrap(ex, 25), size=10.4, color=MUTED, lh=14)
        if note:
            s.lines(764, y + 24, _wrap(note, 24), size=10.2, color=col, lh=14)
    s.text(28, 534, "L2+ is an industry marketing term, not a SAE level: it usually means L2 with extra sensors/features — the human still supervises and is responsible.", size=11.2, color=AMBER)
    return s.render()


def fig_system_architecture():
    s = _frame("Vehicle-level LiDAR system architecture", "Sensors, time distribution, compute SoC, perception, planner, actuators and HMI run in a health-monitored loop")
    # Left: sensors
    s.panel(24, 90, 200, 420, "Sensors")
    sens = [("Front LiDAR 1", "primary, 905/1550", ACCENT), ("Front LiDAR 2 / corner", "overlap, redundancy", BLUE),
            ("Cameras", "8–12, HDR", VIOLET), ("Radar", "long + corner", AMBER), ("IMU + GNSS", "ego motion", GREEN), ("Wheel / chassis", "speed, brake, steer", PINK)]
    for i, (t, d, c) in enumerate(sens):
        y = 124 + i * 60
        s.rect(40, y, 168, 46, fill=PANEL2, stroke=c, rx=8, sw=1.3)
        s.text(52, y + 22, t, size=10.8, color=c, weight="700")
        s.text(52, y + 38, d, size=9.5, color=MUTED)
    # Time distribution
    s.rect(248, 90, 130, 122, fill=PANEL, stroke=ACCENT, rx=10, sw=1.5)
    s.text(313, 118, "Time sync", size=12, color=ACCENT, anchor="middle", weight="700")
    s.lines(262, 140, ["gPPS + PTP /", "hardware trigger", "per-point time", "clock health"], size=10.2, color=MUTED, lh=16)
    for i in range(6):
        s.arrow(208, 148 + i * 60, 246, 152 if i < 4 else 252, color=BORDER, sw=1.2, head=5)
    # Compute SoC box
    s.panel(248, 232, 316, 278, "Compute SoC")
    blocks = [(264, 268, 132, 66, "Preprocess / DSP", "deskew, filter, voxelise", ACCENT),
              (408, 268, 140, 66, "DNN accelerator", "detection, fusion, BEV", VIOLET),
              (264, 352, 132, 66, "CPU / safety island", "tracker, planner, health", BLUE),
              (408, 352, 140, 66, "Occupancy / map", "free space, lane, map", GREEN)]
    for x, y, w, h, t, d, c in blocks:
        s.rect(x, y, w, h, fill=PANEL2, stroke=c, rx=8, sw=1.3)
        s.text(x + w / 2, y + 26, t, size=10.8, color=c, anchor="middle", weight="700")
        s.text(x + w / 2, y + 46, d, size=9.3, color=MUTED, anchor="middle")
    s.arrow(330, 336, 330, 348, color=BORDER, sw=1.5, head=6)
    s.arrow(398, 300, 406, 300, color=BORDER, sw=1.5, head=6)
    s.arrow(398, 384, 406, 384, color=BORDER, sw=1.5, head=6)
    s.text(406, 446, "p99 latency budget 50 ms · 25 W", size=10, color=AMBER, anchor="middle")
    s.text(406, 466, "ASIL-B/D partitioning · lockstep", size=10, color=AMBER, anchor="middle")
    s.text(406, 486, "watchdogs · E2E protection", size=10, color=AMBER, anchor="middle")
    # Actuators / HMI
    s.panel(588, 90, 170, 298, "Vehicle control")
    acts = [("Planner", "trajectory, speed", ACCENT), ("AEB / L2+", "brake/steer request", RED), ("HMI / DMS", "alert, takeover", VIOLET), ("Actuators", "brake, steering, drive", AMBER), ("DSSAD / EDR", "field-event record", GREEN)]
    for i, (t, d, c) in enumerate(acts):
        y = 124 + i * 50
        s.rect(602, y, 142, 40, fill=PANEL2, stroke=c, rx=7, sw=1.2)
        s.text(612, y + 17, t, size=10.5, color=c, weight="700")
        s.text(612, y + 32, d, size=9, color=MUTED)
    s.arrow(564, 280, 600, 240, color=MUTED, sw=1.6, head=6)
    s.arrow(564, 384, 600, 390, color=MUTED, sw=1.6, head=6)
    s.arrow(673, 298, 673, 340, color=MUTED, sw=1.6, head=6)
    # Right: health + power
    s.panel(588, 406, 348, 104, "Monitoring & power")
    s.text(604, 436, "Sensor-health monitor → degraded / DTC", size=10.6, color=RED, weight="600")
    s.text(604, 458, "Power: 12 V→48 V, 25–60 W peak, thermal", size=10.4, color=MUTED)
    s.text(604, 478, "OTA: A/B slots, signed, rollback", size=10.4, color=MUTED)
    s.text(604, 496, "Redundancy: overlap FoV, diverse sensing", size=10.4, color=MUTED)
    # bottom flow arrows sensors→time→soc
    s.arrow(206, 303, 246, 303, color=BORDER, sw=1.4, head=6)
    return s.render()


def fig_end_to_end_stack():
    s = _frame("The whole LiDAR stack on one page", "Physics → hardware → point cloud → perception → system safety → fleet data loop")
    layers = [
        ("1 · Physics & optics", "photons, wavelength, link budget, atmosphere, eye safety", AMBER),
        ("2 · Sensor hardware", "emitters, detectors/SPAD, scanning, timing, receiver electronics", ACCENT),
        ("3 · Point-cloud data", "range, intensity, ring, timestamp, calibration, deskew, motion", BLUE),
        ("4 · Artifacts & limits", "blooming, ghost multipath, mixed pixels, interference, weather, blockage", VIOLET),
        ("5 · Preprocessing & representation", "masks, filtering, ground segmentation, voxel/pillar/point/BEV", GREEN),
        ("6 · Perception", "detection, segmentation, tracking, occupancy, multi-modal BEV fusion", PINK),
        ("7 · Sensor health & calibration", "blockage, degradation, diagnostics, online calibration, time sync", RED),
        ("8 · System safety & ADAS", "ODD, fail-operational, redundancy, ISO 26262/21448, DSSAD", AMBER),
        ("9 · Data loop & MLOps", "mining, labelling, training, stratified gates, shadow, OTA, monitoring", ACCENT),
    ]
    for i, (t, d, c) in enumerate(layers):
        row, col = divmod(i, 3)
        x = 24 + col * 306
        y = 92 + row * 140
        s.rect(x, y, 292, 124, fill=PANEL, stroke=c, rx=12, sw=1.7)
        s.text(x + 16, y + 32, t, size=13, color=c, weight="700")
        s.lines(x + 16, y + 58, _wrap(d, 34), size=11, color=MUTED, lh=16)
        # small number watermark
        s.text(x + 274, y + 108, str(i + 1), size=24, color=c, anchor="end", opacity=0.14, weight="800")
        if col < 2:
            s.arrow(x + 294, y + 62, x + 302, y + 62, color=BORDER, sw=1.6, head=5)
    # bottom feedback arrow
    s.polyline([(882, 512), (882, 532), (160, 532), (160, 518)], color=ACCENT, sw=1.8)
    s.arrow(160, 526, 150, 524, color=ACCENT, sw=1.8, head=6)
    s.text(520, 548, "field data feeds back into every layer", size=10.5, color=ACCENT, anchor="middle")
    return s.render()


def fig_reprojection_error():
    s = _frame("Reprojection error: where the pixels go", "Rotation shifts the whole image; translation causes near-field parallax; intrinsics warp radially")
    # Left: image plane with shifted projection
    s.panel(24, 82, 520, 430, "Projected LiDAR edges vs camera edges")
    gx, gy, gw, gh = 52, 122, 464, 246
    s.rect(gx, gy, gw, gh, fill="#0c1620", stroke=GRID, rx=6)
    # camera image sketch: road lines + car
    s.line(gx, gy + gh - 30, gx + gw, gy + gh - 30, color="#2b4b5f", sw=1.4)
    s.line(gx + 60, gy + gh - 30, gx + gw * 0.44, gy + 40, color="#3e6f85", sw=2, dash="6 5")
    s.line(gx + gw - 60, gy + gh - 30, gx + gw * 0.56, gy + 40, color="#3e6f85", sw=2, dash="6 5")
    # projected box (true - green, shifted - amber dashed)
    bx, by = gx + gw * 0.5, gy + 108
    s.rect(bx - 70, by - 36, 140, 86, fill="none", stroke=GREEN, rx=4, sw=2.2)
    s.text(bx, by - 46, "true projection", size=10.5, color=GREEN, anchor="middle")
    s.rect(bx - 70 + 18, by - 36 - 8, 140, 86, fill="none", stroke=AMBER, rx=4, sw=2.2, dash="6 4")
    s.text(bx + 96, by + 58, "misaligned", size=10.5, color=AMBER)
    # shift arrow
    s.arrow(bx - 70, by - 36, bx - 70 + 18, by - 36 - 8, color=RED, sw=2, head=7)
    s.text(bx - 120, by + 20, "Δu = f·Δyaw ≈ f·Δθ", size=11, color=RED, mono=True)
    # corner radial distortion markers
    for cx, cy in ((gx + 30, gy + 30), (gx + gw - 30, gy + 30), (gx + 30, gy + gh - 30), (gx + gw - 30, gy + gh - 30)):
        s.circle(cx, cy, 8, fill="none", stroke=VIOLET, sw=1.5, dash="3 3")
        s.line(cx, cy, cx + (12 if cx > gx + gw / 2 else -12), cy + (8 if cy > gy + gh / 2 else -8), color=VIOLET, sw=1.5)
    s.text(gx + 14, gy + 14, "distortion grows toward image corners", size=9.8, color=VIOLET)
    # bottom equation bar
    s.panel(24, 430, 912, 148, "Error budget")
    s.text(44, 462, "Δpixels ≈ f · Δθ + f · Δt / z + radial(distortion)", size=14, color=ACCENT, mono=True)
    s.lines(44, 490, _wrap("Rotation error Δθ shifts every projected point by the same f·Δθ regardless of range; at f = 1000 px, 0.4° ≈ 7 px. Translation error Δt creates parallax f·Δt/z: 10 cm is ~100 px at 1 m but ~1 px at 100 m.", 108), size=11.3, color=MUTED, lh=17)
    s.text(44, 548, "In metric space: a yaw error Δθ displaces a point at range R by ≈ R·Δθ (0.4° → 0.7 m at 100 m).", size=11.5, color=AMBER, weight="600")
    return s.render()


def fig_online_misalignment():
    s = _frame("Online misalignment: detect drift before it hurts fusion", "Residuals on natural edges and surfaces feed an estimator that monitors calibration health")
    # Left: error vs range for three error types
    s.panel(24, 82, 470, 392, "Apparent misalignment error vs range")
    mx, my = s.axes(72, 130, 386, 252, xlim=(0, 120), ylim=(0, 1.2), xlabel="range R (m)", ylabel="lateral error (m)",
                   xticks=[0, 30, 60, 90, 120], yticks=[0, 0.4, 0.8, 1.2], yfmt="{:.1f}")
    # yaw 0.4 deg = R*0.00698
    s.plot([(R, R * math.radians(0.4)) for R in range(0, 121, 4)], mx, my, color=AMBER, sw=2.5)
    s.text(mx(96), my(0.75), "yaw 0.4° → grows linearly", size=10.5, color=AMBER)
    # roll/pitch 0.4 deg at vertical offset 1 m → ~0.007 m (small) ; show translation fixed 4 cm
    s.plot([(R, 0.04) for R in range(1, 121, 4)], mx, my, color=BLUE, sw=2.5)
    s.text(mx(70), my(0.11), "translation 4 cm → constant", size=10.5, color=BLUE)
    # 0.1 deg
    s.plot([(R, R * math.radians(0.1)) for R in range(0, 121, 4)], mx, my, color=GREEN, sw=2.0, dash="6 4")
    s.text(mx(98), my(0.28), "yaw 0.1°", size=10.2, color=GREEN)
    # threshold
    s.line(mx(0), my(0.3), mx(120), my(0.3), color=RED, sw=1.3, dash="5 4")
    s.text(mx(2), my(0.34), "alert / degraded threshold (0.3 m @ 100 m)", size=9.8, color=RED)
    # Right: loop diagram
    s.panel(512, 82, 424, 392, "Online monitoring loop")
    loop = [
        ("Observe", "LiDAR edges, planes, poles; camera edges; motion; timing", ACCENT),
        ("Estimate", "R, t, intrinsics or time offset; residual + uncertainty", BLUE),
        ("Validate", "observability: enough edges? low dynamic bias? score", VIOLET),
        ("Act", "correct transform; flag degraded; trigger DTC/recalibration", AMBER),
        ("Verify", "residual after update; held-out consistency; stability over time", GREEN),
    ]
    for i, (t, d, c) in enumerate(loop):
        y = 114 + i * 68
        s.rect(536, y, 376, 54, fill=PANEL2, stroke=c, rx=9, sw=1.3)
        s.text(552, y + 21, t, size=11.5, color=c, weight="700")
        s.lines(552, y + 37, _wrap(d, 56), size=10.2, color=MUTED, lh=13)
        if i < 4:
            s.arrow(724, y + 54, 724, y + 66, color=BORDER, sw=1.4, head=5)
    # bottom note
    s.text(28, 500, "Targetless/learned methods trade accuracy for coverage; always validate with targets/benchmark before release, and gate fusion with calibration covariance.", size=11, color=MUTED)
    s.text(28, 522, "Observability fails in corridors, empty flat fields, or pure rotation; do not claim an update when geometry cannot constrain it.", size=11, color=AMBER)
    return s.render()


def fig_fault_taxonomy():
    s = _frame("LiDAR fault taxonomy", "Separate what the scene does, what the window does, what other LiDARs do, and what the sensor itself does")
    root = (410, 96, 140, 40)
    s.box(root[0], root[1], root[2], root[3], "Degraded / missing returns", None, ACCENT, tsize=11.5)
    branches = [
        (20, "Scene / geometry", BLUE, ["occlusion shadow", "data void behind object", "thin/edge mixed pixels", "out-of-ODD geometry"]),
        (204, "Window / environment", AMBER, ["dust, mud, snow", "water film, droplets", "washer smear, ice", "backscatter / rain / fog"]),
        (388, "Interference / other", VIOLET, ["mutual LiDAR PRF ghost", "optical crosstalk / stray light", "sun veiling / saturation", "retroreflector blooming"]),
        (572, "Calibration / timing", GREEN, ["extrinsic drift (yaw/pitch)", "intrinsic / distortion", "clock offset, scan lag", "lever-arm error / mounting"]),
        (756, "Sensor / electronics", RED, ["emitter power degradation", "detector DCR / afterpulse", "SPAD dead pixels / ringing", "TIA/ADC fault, thermal"]),
    ]
    for x, title, col, items in branches:
        w = 176
        cx = x + w / 2
        s.rect(x, 174, w, 228, fill=PANEL, stroke=col, rx=10, sw=1.5)
        s.text(cx, 202, title, size=11.5, color=col, anchor="middle", weight="700")
        s.line(x + 12, 214, x + w - 12, 214, color=GRID, sw=1)
        y = 240
        for it in items:
            s.circle(x + 18, y - 4, 2.4, fill=col)
            s.lines(x + 28, y, _wrap(it, 21), size=10.4, color=MUTED, lh=14)
            y += 15 * len(_wrap(it, 21)) + 12
        s.polyline([(cx, 172), (cx, 148), (480, 148), (480, 136)], color=col, sw=1.4)
    # bottom diagnostic strip
    s.panel(20, 420, 924, 110, None, fill="#0d1722", stroke=BORDER)
    s.text(38, 446, "Separate with observability + persistence:", size=12, color=ACCENT, weight="700")
    s.lines(38, 468, [
        "• Is the anomaly fixed in the sensor frame (sensor/window) or does it move in the world (scene)? Does cleaning or a second sensor remove it?",
        "• Does it correlate with weather/location/other vehicles, or with temperature/age/bias/channel? Is it a single channel, a sector, or the whole FoV?",
        "• Cross-check health counters: return rate by sector, near-window energy, noise floor, DCR, temperature, emitter current, calibration residual, time sync.",
    ], size=10.8, color=MUTED, lh=17)
    return s.render()


def fig_window_contamination():
    s = _frame("Window condition tells on the data", "Four sensor-window states and their return-rate signatures (schematic)")
    panels = [
        ("Clean", ACCENT, "clear, full FoV", "normal near-ring", "far returns nominal",
         lambda s, x, y, w, h: [s.rect(x + 26, y + 20, w - 52, h - 40, fill="none", stroke=ACCENT, rx=10, sw=2)]),
        ("Dust / film", AMBER, "thin haze", "slightly raised near ring", "far return ratio −10–30%",
         lambda s, x, y, w, h: [s.rect(x + 26, y + 20, w - 52, h - 40, fill=AMBER, stroke=AMBER, rx=10, opacity=0.22),
                                s.rect(x + 26, y + 20, w - 52, h - 40, fill="none", stroke=AMBER, rx=10, sw=2)]),
        ("Water film", BLUE, "droplets / sheet", "strong near ring, streaks", "far ratio −30–70%, variable",
         lambda s, x, y, w, h: [s.rect(x + 26, y + 20, w - 52, h - 40, fill=BLUE, stroke=BLUE, rx=10, opacity=0.22),
                                *[s.circle(x + 40 + i * 21, y + 34 + (i % 3) * 26, 5, fill="none", stroke=BLUE, sw=1.6) for i in range(7)]]),
        ("Mud / snow", RED, "opaque patch", "near-only or dead sector", "sector blind",
         lambda s, x, y, w, h: [s.rect(x + 26, y + 20, w - 52, h - 40, fill=RED, stroke=RED, rx=10, opacity=0.25),
                                s.polygon([(x + 60, y + 34), (x + 120, y + 46), (x + 136, y + 100), (x + 96, y + 122), (x + 54, y + 88)], fill=RED, stroke=RED, opacity=0.55)]),
    ]
    for i, (title, col, state, near, far, icon) in enumerate(panels):
        x = 24 + i * 231
        s.panel(x, 82, 219, 300, None)
        s.text(x + 109, 112, title, size=13, color=col, anchor="middle", weight="700")
        s.rect(x + 18, 130, 183, 120, fill="#0c1620", stroke=GRID, rx=8)
        icon(s, x + 18, 130, 183, 120)
        s.text(x + 109, 274, state, size=10.8, color=col, anchor="middle", weight="600")
        s.text(x + 18, 304, "near: " + near, size=10.2, color=MUTED)
        s.text(x + 18, 326, "far: " + far, size=10.2, color=MUTED)
        s.text(x + 18, 354, "recovery: washer / heat / clean", size=9.8, color=FAINT)
    # bottom row: mini signatures plot
    s.panel(24, 400, 912, 118, "Return-rate vs range by state")
    mx, my = s.axes(72, 436, 520, 58, xlim=(0, 80), ylim=(0, 1.2), xlabel="range (m)", ylabel="", xticks=[0, 20, 40, 60, 80], yticks=[0, 0.6, 1.2], yfmt="{:.1f}")
    for col, amp, near, lab in ((ACCENT, 1.0, 0.0, "clean"), (AMBER, 0.72, 0.32, "dust"), (BLUE, 0.42, 0.62, "water film"), (RED, 0.12, 0.9, "mud/snow")):
        pts = [(R, amp * math.exp(-R / 60) + near * math.exp(-R / 7) + 0.03) for R in range(0, 81, 2)]
        s.plot(pts, mx, my, color=col, sw=2)
    for i, (lab, c) in enumerate((("clean", ACCENT), ("dust", AMBER), ("water film", BLUE), ("mud / snow", RED))):
        s.circle(620 + (i % 2) * 150, 446 + (i // 2) * 26, 4, fill=c)
        s.text(632 + (i % 2) * 150, 450 + (i // 2) * 26, lab, size=10.5, color=MUTED)
    return s.render()


def fig_sotif_odd():
    s = _frame("SOTIF and the ODD: known vs unknown, safe vs unsafe", "Validation attacks known unsafe scenarios; field monitoring looks for unknown unsafe ones")
    s.panel(24, 82, 540, 430, "Scenario space")
    # 2x2 grid
    gx, gy, gw, gh = 70, 128, 450, 320
    s.rect(gx, gy, gw, gh, fill="#0c1620", stroke=GRID, rx=6)
    # ODD boundary ellipse inside
    s.ellipse(gx + gw * 0.46, gy + gh * 0.48, gw * 0.4, gh * 0.38, fill="#16343a", stroke=ACCENT, sw=2, dash="6 5", opacity=0.7)
    s.text(gx + gw * 0.46, gy + gh * 0.48 - 8, "ODD", size=14, color=ACCENT, anchor="middle", weight="700")
    s.text(gx + gw * 0.46, gy + gh * 0.48 + 12, "operational design domain", size=10, color=MUTED, anchor="middle")
    # quadrants labels
    s.line(gx + gw / 2, gy, gx + gw / 2, gy + gh, color=GRID, sw=1.2)
    s.line(gx, gy + gh / 2, gx + gw, gy + gh / 2, color=GRID, sw=1.2)
    # safe / unsafe markers
    def region(x, y, w, h, label, col, fillop=0.16):
        s.rect(x, y, w, h, fill=col, stroke=col, rx=6, sw=1.2, opacity=fillop)
        s.text(x + 10, y + 20, label, size=11, color=col, weight="700")
    # Within ODD: known safe (most), known unsafe edge cases
    s.text(gx + gw * 0.25, gy + 80, "known safe", size=11.5, color=GREEN, anchor="middle", weight="700")
    s.rect(gx + 26, gy + 26, 150, 74, fill=GREEN, stroke="none", rx=8, opacity=0.12)
    s.text(gx + gw * 0.78, gy + gh * 0.18, "known unsafe", size=11.5, color=AMBER, anchor="middle", weight="700")
    s.rect(gx + gw * 0.6, gy + 26, gw * 0.34, gh * 0.22, fill=AMBER, stroke=AMBER, rx=8, opacity=0.18)
    # unknown unsafe
    s.text(gx + gw * 0.75, gy + gh * 0.78, "unknown unsafe", size=12, color=RED, anchor="middle", weight="700")
    s.text(gx + gw * 0.75, gy + gh * 0.78 + 18, "target of field monitoring", size=9.8, color=RED, anchor="middle")
    # known unsafe inside odd
    s.circle(gx + gw * 0.38, gy + gh * 0.36, 22, fill=AMBER, stroke=AMBER, opacity=0.3)
    s.text(gx + gw * 0.38, gy + gh * 0.36 + 4, "edge", size=9.5, color=AMBER, anchor="middle")
    # right side: risk reduction story
    s.panel(584, 82, 352, 430, "SOTIF argument (ISO 21448)")
    rows = [
        ("Area 1: known safe", "validated scenarios; residual risk accepted", GREEN),
        ("Area 2: known unsafe", "wide test/targeted scenarios reduce by design + validation", AMBER),
        ("Area 3: unknown unsafe", "deploy conservatively; field monitoring + triggers + OTA reduce over time", RED),
        ("Area 4: unknown safe", "discovered by operations/data loop; no action needed beyond monitoring", BLUE),
    ]
    y = 118
    for t, d, c in rows:
        s.rect(604, y, 312, 68, fill=PANEL2, stroke=c, rx=9, sw=1.2)
        s.text(618, y + 23, t, size=11.5, color=c, weight="700")
        s.lines(618, y + 42, _wrap(d, 46), size=10.2, color=MUTED, lh=13)
        y += 82
    s.text(604, 476, "Also ISO 26262 (functional safety):", size=11, color=ACCENT, weight="700")
    s.text(604, 496, "faults/random failures → ASIL, redundancy, diagnostics", size=10.3, color=MUTED)
    s.text(28, 536, "Triggering conditions: rain, low sun, glass, spray, dirty window, rare debris, occlusion, construction, emergency vehicles.", size=10.8, color=MUTED)
    return s.render()


def fig_fail_operational():
    s = _frame("Fail-operational: detect, degrade, and reach a minimal-risk state", "The safety chain must fit inside the available time and distance")
    s.panel(24, 82, 912, 150, "Timeline after a sensor fault at 100 km/h (≈27.8 m/s)")
    # timeline
    y = 166
    s.line(64, y, 900, y, color=BORDER, sw=2.5)
    total = 8.0  # seconds shown
    def tx(t):
        return 64 + t / total * 836
    marks = [(0.0, "fault occurs", RED), (0.1, "detect", AMBER), (0.3, "confirm/isolate", AMBER),
             (0.5, "health flag + HMI", ACCENT), (1.0, "degraded mode", BLUE), (4.0, "MRM complete", GREEN)]
    for t, lab, c in marks:
        s.circle(tx(t), y, 7, fill=c)
        s.line(tx(t), y + 8, tx(t), y + 22, color=c, sw=1)
        s.text(tx(t), y + 38, lab, size=9.8, color=c, anchor="middle")
    # time labels
    s.text(tx(0.1) + 8, y - 14, "~100 ms", size=9.5, color=AMBER)
    s.text(tx(0.5) + 12, y - 26, "≤ 0.5 s", size=9.5, color=ACCENT)
    # distance
    s.text(64, 146, "Distance travelled: 100 ms → 2.8 m · 0.5 s → 14 m · stopping/MRM adds tens of metres", size=10.8, color=MUTED)
    # Bottom left: fault tree
    s.panel(24, 252, 444, 266, "Fault tree / architecture")
    root = (200, 278, 130, 36, "Loss of LiDAR function", RED)
    s.box(*root, color=RED, tsize=10.5)
    subs = [
        (40, 352, 170, 58, "Detectable faults", "DTC, blockage, no return, temp, voltage, sync", AMBER),
        (250, 352, 190, 58, "Silent / common-cause", "misalignment, subtle degradation, spoof/interference", VIOLET),
    ]
    for x, yy, w, h, t, d, c in subs:
        s.box(x, yy, w, h, t, d, c, tsize=11, ssize=9)
    s.polyline([(265, 314), (265, 334), (125, 334), (125, 350)], color=AMBER, sw=1.5)
    s.polyline([(265, 314), (265, 334), (345, 334), (345, 350)], color=VIOLET, sw=1.5)
    s.line(125, 410, 125, 432, color=BORDER, sw=1.3)
    s.line(345, 410, 345, 432, color=BORDER, sw=1.3)
    s.line(125, 432, 345, 432, color=BORDER, sw=1.3)
    s.box(90, 440, 290, 52, "Redundancy + health-based degradation", "diverse sensor / overlap FoV / degraded mode / driver takeover", ACCENT, tsize=10.8, ssize=9)
    # Right: state machine
    s.panel(492, 252, 444, 266, "Operating states")
    states = [(508, 292, 126, 52, "Nominal", "full function", GREEN), (650, 292, 112, 52, "Degraded", "limited sensor / speed", AMBER),
              (778, 292, 140, 52, "Takeover request", "driver may resume", BLUE), (632, 428, 140, 52, "MRM", "safe stop / minimal risk", RED)]
    for x, y2, w, h, t, d, c in states:
        s.box(x, y2, w, h, t, d, c, tsize=11.5, ssize=9.2)
    s.arrow(634, 318, 648, 318, color=BORDER, sw=1.8, head=6)
    s.arrow(762, 318, 776, 318, color=BORDER, sw=1.8, head=6)
    s.arrow(848, 344, 760, 424, color=BORDER, sw=1.6, head=6)
    s.arrow(710, 346, 702, 424, color=BORDER, sw=1.6, head=6)
    s.text(512, 396, "Recovery: health clears / redundancies cover", size=10, color=GREEN)
    s.arrow(572, 344, 538, 346, color=GREEN, sw=1.2, dash="4 4", head=5)
    s.text(512, 470, "Time budget for MRM must be known per speed/road;", size=10.2, color=MUTED)
    s.text(512, 488, "the driver needs lead time; never silently disable AEB.", size=10.2, color=MUTED)
    s.text(24, 540, "ISO 26262 requires diagnostic coverage and safe states; SOTIF requires proving the degraded mode is adequate for the current ODD.", size=10.8, color=FAINT)
    return s.render()


def fig_latency_budget():
    s = _frame("End-to-end latency budget", "Every stage adds to reaction time; at 100 km/h, 100 ms is 2.8 metres of travel")
    s.panel(24, 82, 912, 430, "Stacked latency at 100 km/h (p99 allocations, illustrative)")
    stages = [
        ("Exposure / capture", 10, BLUE), ("LiDAR transport", 5, ACCENT), ("Preprocess / deskew", 6, GREEN),
        ("Detection DNN", 14, VIOLET), ("Tracking / fusion", 7, PINK), ("Planner / actuation", 8, AMBER),
    ]
    total = sum(t for _, t, _ in stages)
    x0, w = 96, 720
    y = 138
    cum = 0
    for name, t, c in stages:
        ww = t / total * w
        s.rect(x0 + cum / total * w, y, ww, 48, fill=c, stroke="none", rx=3, opacity=0.78)
        s.text(x0 + (cum + t / 2) / total * w, y + 29, f"{t} ms", size=10.5, color=BG, anchor="middle", weight="700")
        # label row below alternating
        ly = y + 72 + (0 if (len(name) % 2 == 0) else 0)
        s.line(x0 + (cum + t / 2) / total * w, y + 50, x0 + (cum + t / 2) / total * w, y + 64, color=c, sw=1)
        s.text(x0 + (cum + t / 2) / total * w, y + 78, name, size=9.7, color=c, anchor="middle")
        cum += t
    # total bracket
    s.line(x0, y - 18, x0 + w, y - 18, color=MUTED, sw=1.3)
    s.text(x0 + w / 2, y - 26, f"total p99 = {total} ms  →  {27.8 * total / 1000:.1f} m at 100 km/h", size=12, color=TEXT, anchor="middle", weight="600")
    # budget line 50 ms
    bx = x0 + 50 / total * w
    s.line(bx, y - 8, bx, y + 60, color=RED, sw=2, dash="5 4")
    s.text(bx + 6, y + 76, "50 ms compute budget", size=10.5, color=RED)
    # bottom cards
    cards = [
        ("Speed matters", "50 km/h: 13.9 m/s → 100 ms = 1.4 m\n100 km/h: 27.8 m/s → 100 ms = 2.8 m\n130 km/h: 36.1 m/s → 100 ms = 3.6 m", ACCENT),
        ("Tail not mean", "Use p99/p99.9 on target SoC under thermal load; average latency hides stalls, memory pressure and queueing.", AMBER),
        ("Safety impact", "Detection, confirmation and actuation delays stack; tracking confirmation of 0.6 s adds ~17 m at 100 km/h.", RED),
        ("Budget tactics", "ROI cropping, quantisation, multi-model scheduling, skipping non-critical work, hardware acceleration; measure end-to-end timestamps.", GREEN),
    ]
    for i, (t, d, c) in enumerate(cards):
        x = 24 + (i % 2) * 462
        yy = 302 + (i // 2) * 118
        s.rect(x, yy, 446, 104, fill=PANEL2, stroke=c, rx=10, sw=1.3)
        s.text(x + 16, yy + 27, t, size=11.8, color=c, weight="700")
        s.lines(x + 16, yy + 48, d.split("\n"), size=10.6, color=MUTED, lh=16)
    return s.render()


def fig_data_loop():
    s = _frame("The validated data loop", "Field events and mining feed curation and training, then stratified validation, shadow mode, canary OTA and monitoring")
    # circular arrangement of 8 nodes around centre
    cx, cy, Rx, Ry = 480, 330, 330, 190
    nodes = [
        ("Fleet operation", "120k vehicles, trips, ODD", ACCENT),
        ("On-vehicle triggers", "known gaps, behaviour, uncertainty, random baseline", AMBER),
        ("Upload & privacy", "event clips, redaction, residency, consent", BLUE),
        ("Curation & labelling", "auto-label + human QA, stratification, active learning", VIOLET),
        ("Training & simulation", "augmentation, simulation, hard negatives", PINK),
        ("Stratified validation", "range/weather/region slices, confidence intervals", GREEN),
        ("Shadow → canary OTA", "passive shadow, staged signed rollout, rollback", RED),
        ("Field monitoring", "KPIs, incidents, SOTIF triggers, data loop feedback", ACCENT),
    ]
    positions = []
    for i in range(8):
        a = -math.pi / 2 + i * math.pi / 4
        x = cx + Rx * math.cos(a)
        y = cy + Ry * math.sin(a)
        positions.append((x, y))
    # connecting arrows along the ellipse (approximate chord + arrow)
    for i in range(8):
        x1, y1 = positions[i]
        x2, y2 = positions[(i + 1) % 8]
        # shorten segment to stop at node edge
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy)
        sx, sy = x1 + dx / L * 26, y1 + dy / L * 24
        ex, ey = x2 - dx / L * 26, y2 - dy / L * 24
        s.arrow(sx, sy, ex, ey, color=BORDER, sw=1.8, head=6)
    for i, ((x, y), (t, d, c)) in enumerate(zip(positions, nodes)):
        w, h = 168, 72
        s.rect(x - w / 2, y - h / 2, w, h, fill=PANEL, stroke=c, rx=11, sw=1.6)
        s.text(x, y - 12, t, size=10.8, color=c, anchor="middle", weight="700")
        s.lines(x, y + 8, _wrap(d, 27), size=8.6, color=MUTED, lh=11, anchor="middle")
    # centre
    s.rect(cx - 110, cy - 58, 220, 116, fill="#0d1722", stroke=ACCENT, rx=16, sw=1.5, dash="5 4")
    s.text(cx, cy - 22, "Versioned end-to-end", size=11.5, color=TEXT, anchor="middle", weight="700")
    s.text(cx, cy - 2, "traceability", size=11.5, color=TEXT, anchor="middle", weight="700")
    s.text(cx, cy + 24, "safety events always logged", size=9.6, color=AMBER, anchor="middle")
    s.text(cx, cy + 40, "ISO 21448 / 26262 case updated", size=9.6, color=MUTED, anchor="middle")
    s.text(24, 92, "Money & labels are the bottleneck: sample hard slices + a random baseline; never stream all sensors.", size=10.8, color=FAINT)
    return s.render()


def build():
    return {
        "fig-calibration-frames": fig_calibration_frames(),
        "fig-blockage-signals": fig_blockage_signals(),
        "fig-adas-levels": fig_adas_levels(),
        "fig-system-architecture": fig_system_architecture(),
        "fig-end-to-end-stack": fig_end_to_end_stack(),
        "fig-reprojection-error": fig_reprojection_error(),
        "fig-online-misalignment": fig_online_misalignment(),
        "fig-fault-taxonomy": fig_fault_taxonomy(),
        "fig-window-contamination": fig_window_contamination(),
        "fig-sotif-odd": fig_sotif_odd(),
        "fig-fail-operational": fig_fail_operational(),
        "fig-latency-budget": fig_latency_budget(),
        "fig-data-loop": fig_data_loop(),
    }
