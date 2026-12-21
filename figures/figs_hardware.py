"""Hardware & optics figures (8): photon-to-point, range equation, ranging
waveforms, scanning, emitters, detectors, SPAD histogram, TDC histogram."""
from __future__ import annotations

import math
import random

from svgkit import (SVG, W, H, BG, PANEL, PANEL2, GRID, BORDER, TEXT, MUTED, FAINT,
                    ACCENT, AMBER, RED, VIOLET, BLUE, GREEN, PINK, PALETTE)


def _frame(title, sub):
    return SVG(W, H, title, sub)


def fig_photon_to_point():
    s = _frame("From photon to point", "The LiDAR chain: each block adds or removes energy, time precision, or information")
    boxes = [
        (30, 104, 195, 86, "1 · Emitter", "pulsed laser diode\n905 / 1550 nm", AMBER),
        (272, 104, 195, 86, "2 · TX optics", "collimation + scanning\nbeam divergence θ", ACCENT),
        (514, 104, 195, 86, "3 · Channel", "atmosphere e^(−2βR)\nfootprint D = D₀ + Rθ", BLUE),
        (756, 104, 174, 86, "4 · Target", "reflectivity ρ\nLambertian spread", GREEN),
        (756, 286, 174, 86, "5 · RX optics", "aperture A_r\nnarrowband filter", ACCENT),
        (514, 286, 195, 86, "6 · Photodetector", "PIN · APD · SPAD · SiPM\nPDE × photon flux", VIOLET),
        (272, 286, 195, 86, "7 · Timing", "TDC / ADC / TCSPC\nhistogram peak → Δt", PINK),
        (30, 286, 195, 86, "8 · Point cloud", "range, intensity, ring\n(x, y, z, t) per point", BLUE),
    ]
    arrows = [((225, 147), (268, 147)), ((467, 147), (510, 147)), ((709, 147), (752, 147)),
              ((843, 194), (843, 282)), ((752, 329), (713, 329)), ((510, 329), (471, 329)), ((268, 329), (229, 329))]
    for a, b in arrows:
        s.arrow(a[0], a[1], b[0], b[1], color=MUTED, sw=2.2)
    # return beam dashed annotation
    for (x, y, w, h, t, sub, c) in boxes:
        s.rect(x, y, w, h, fill=PANEL2, stroke=c, rx=12, sw=1.5)
        s.text(x + w / 2, y + 30, t, size=14, color=TEXT, anchor="middle", weight="700")
        s.lines(x + w / 2, y + 52, sub.split("\n"), size=11.5, color=MUTED, lh=16, anchor="middle")
    # feedback/measurement strip
    s.panel(30, 402, 900, 118, "What the chain computes")
    items = [
        (52, "Photon energy", "E_ph = hc / λ", "2.20 × 10⁻¹⁹ J at 905 nm", AMBER),
        (272, "Round-trip time", "Δt = 2R / c", "400 ns ↔ 60 m  (1 ns ≈ 15 cm)", PINK),
        (500, "Received energy", "E_rx ∝ E_p ρ A_r T / (π R²)", "R⁻² resolved target · R⁻⁴ underfilled", BLUE),
        (724, "Detected counts", "N = E_rx / E_ph × PDE + noise", "SNR sets P_d and range precision", VIOLET),
    ]
    for x, t, f, note, c in items:
        s.text(x, 432, t, size=11, color=c, weight="700", letter=0.5)
        s.text(x, 456, f, size=13, color=TEXT, mono=True)
        s.text(x, 478, note, size=11, color=MUTED)
    # little divider lines
    for x in (258, 484, 710):
        s.line(x, 418, x, 505, color=GRID, sw=1)
    s.text(30, 540, "A block that looks minor (filter bandwidth, aperture, PDE, timing jitter) can move system range by tens of metres.", size=11, color=FAINT)
    return s.render()


def fig_range_equation():
    s = _frame("The LiDAR link budget", "Geometry behind the received-power equation for a resolved diffuse target")
    # schematic panel
    s.panel(24, 82, 560, 440, "Geometry")
    # lidar body
    s.rect(48, 262, 96, 54, fill=PANEL2, stroke=ACCENT, rx=8)
    s.text(96, 286, "LiDAR", size=13, color=TEXT, anchor="middle", weight="700")
    s.text(96, 303, "E_p, θ", size=11, color=MUTED, anchor="middle", mono=True)
    # beam cone (dashed edges + fill)
    origin = (144, 289)
    tx, ty = 520, 229  # target center
    half = 58
    beam_poly = [origin, (tx - 26, ty - half), (tx - 26, ty + half)]
    s.polygon(beam_poly, fill=AMBER, stroke="none", opacity=0.14)
    s.line(origin[0], origin[1], tx - 22, ty - half, color=AMBER, sw=1.6, dash="6 5")
    s.line(origin[0], origin[1], tx - 22, ty + half, color=AMBER, sw=1.6, dash="6 5")
    # footprint
    s.line(tx - 22, ty - half, tx - 22, ty + half, color=AMBER, sw=3)
    s.text(tx - 10, ty - half - 10, "footprint D ≈ Rθ", size=11, color=AMBER)
    # target plate
    s.rect(tx, ty - 92, 16, 184, fill=GREEN, stroke=GREEN, rx=3, opacity=0.85)
    s.text(tx + 28, ty - 58, "diffuse target", size=12, color=GREEN, weight="700")
    s.text(tx + 28, ty - 40, "reflectivity ρ", size=11.5, color=MUTED)
    s.text(tx + 28, ty - 22, "Lambertian: spreads", size=11, color=MUTED)
    s.text(tx + 28, ty - 6, "into a hemisphere", size=11, color=MUTED)
    # range dimension arrow
    s.line(96, 360, tx, 360, color=BLUE, sw=1.5)
    s.arrow(80, 360, 96, 360, color=BLUE, sw=1.5, head=7)
    s.arrow(tx - 4, 360, tx - 20, 360, color=BLUE, sw=1.5, head=7)
    s.text((96 + tx) / 2, 352, "range R", size=12, color=BLUE, anchor="middle", weight="600")
    # expanding sphere / return wave
    for r in (38, 74, 110):
        s.arc(tx, ty, r, 118, 242, color=GREEN, sw=1.5, dash="4 5")
    # return ray to aperture
    ax, ay = 118, 310
    s.arrow(tx - 6, ty + 40, ax + 10, ay - 2, color=GREEN, sw=2.0)
    s.text(250, 246, "return wave: power ∝ 1/R²", size=11.5, color=GREEN)
    # receiver aperture callout
    s.rect(132, 304, 34, 18, fill=ACCENT, stroke=ACCENT, rx=3)
    s.text(150, 338, "aperture A_r", size=11, color=ACCENT, anchor="middle", weight="600")
    s.text(150, 354, "area ∝ D²", size=10.5, color=MUTED, anchor="middle")
    # notes
    s.text(48, 112, "• Beam spreads as Rθ → irradiance ∝ 1/R²", size=11.5, color=MUTED)
    s.text(48, 132, "• Target scatters into 2π sr → fraction collected ∝ A_r / R²", size=11.5, color=MUTED)
    s.text(48, 152, "• Two-way atmosphere T = exp(−2βR)", size=11.5, color=MUTED)
    # equation panel
    s.panel(602, 82, 334, 440, "Budget equations")
    s.text(620, 130, "Resolved target (fills beam):", size=12, color=TEXT, weight="600")
    s.text(620, 160, "E_rx ≈ E_p · ρ · A_r / (π R²) · T_rt", size=14.5, color=ACCENT, mono=True)
    s.text(620, 186, "received photons N_s = E_rx / E_ph", size=12, color=MUTED, mono=True)
    s.line(620, 208, 918, 208, color=GRID, sw=1)
    s.text(620, 236, "Underfilled target (A_t < spot):", size=12, color=TEXT, weight="600")
    s.text(620, 262, "E_rx ∝ E_p · ρ · A_t · A_r / R⁴ · T_rt", size=13.5, color=AMBER, mono=True)
    s.text(620, 288, "small debris far away is much harder", size=12, color=MUTED)
    s.line(620, 310, 918, 310, color=GRID, sw=1)
    s.text(620, 338, "Photon-counting SNR (ideal):", size=12, color=TEXT, weight="600")
    s.text(620, 364, "SNR ≈ N_s / √(N_s + N_b)", size=14.5, color=VIOLET, mono=True)
    s.text(620, 392, "with detector PDE: N_s' = PDE · N_s", size=12, color=MUTED, mono=True)
    s.line(620, 414, 918, 414, color=GRID, sw=1)
    s.text(620, 442, "Same energy, different systems:", size=12, color=TEXT, weight="600")
    s.lines(620, 464, ["aperture ×2 area → received ×2", "10 ns vs 100 ns window → different N_b", "R ×2 → resolved signal ÷4 (÷16 underfilled)"], size=11.5, color=MUTED, lh=17)
    return s.render()


def fig_ranging_waveforms():
    s = _frame("Four ways to measure time of flight", "Each panel shows the transmitted signal and the returned signal or histogram")
    # Panel 1 dToF
    s.panel(24, 82, 444, 214, "Pulsed direct ToF (dToF)")
    mx, my = s.axes(52, 122, 386, 130, xlim=(0, 100), ylim=(0, 100), xlabel="time (ns)", ylabel="power", xticks=[0, 25, 50, 75, 100], yticks=[0, 50, 100])
    tx = [(0, 0), (6, 0), (7, 94), (11, 94), (12, 0), (100, 0)]
    rx = [(0, 0)] + [(t, 34 * math.exp(-0.5 * ((t - 62) / 2.4) ** 2)) for t in range(0, 101)]
    s.plot(tx, mx, my, color=AMBER, sw=2.2)
    s.plot(rx, mx, my, color=ACCENT, sw=2.4)
    s.line(mx(0), my(16), mx(100), my(16), color=RED, sw=1.3, dash="5 4")
    s.text(mx(8), my(104), "TX pulse", size=10.5, color=AMBER)
    s.text(mx(66), my(48), "return", size=10.5, color=ACCENT)
    s.text(mx(62), my(8), "threshold", size=10, color=RED, anchor="middle")
    s.text(52, 286, "R = c·Δt/2 · stop when return crosses threshold", size=11, color=MUTED)
    # Panel 2 AMCW
    s.panel(492, 82, 444, 214, "AMCW / iToF phase")
    mx, my = s.axes(520, 122, 386, 130, xlim=(0, 100), ylim=(-100, 100), xlabel="phase (deg)", ylabel="signal", xticks=[0, 25, 50, 75, 100], yticks=[-100, 0, 100])
    s.plot([(t, 72 * math.sin(2 * math.pi * t / 100)) for t in range(101)], mx, my, color=AMBER, sw=2.2)
    s.plot([(t, 38 * math.sin(2 * math.pi * (t - 18) / 100)) for t in range(101)], mx, my, color=BLUE, sw=2.4)
    s.arrow(mx(25), my(0), mx(43), my(0), color=RED, sw=1.8)
    s.text(mx(34), my(-14), "Δφ", size=11, color=RED, anchor="middle", weight="700")
    s.text(520, 286, "R = c·Δφ / (4π f_m): periodic → range ambiguity at c/(2f_m)", size=11, color=MUTED)
    # Panel 3 FMCW
    s.panel(24, 314, 444, 212, "FMCW chirp + beat tone")
    mx, my = s.axes(52, 354, 386, 122, xlim=(0, 100), ylim=(0, 100), xlabel="time (µs)", ylabel="freq", xticks=[0, 25, 50, 75, 100], yticks=[0, 50, 100])
    s.plot([(0, 15), (56, 88), (60, 15), (100, 15)], mx, my, color=AMBER, sw=2.2)
    s.plot([(4, 15), (60, 88), (64, 15), (100, 15)], mx, my, color=BLUE, sw=2.0, dash="5 4")
    s.text(mx(3), my(95), "TX", size=10.5, color=AMBER)
    s.text(mx(64), my(96), "RX (delayed + Doppler)", size=10.5, color=BLUE)
    s.line(mx(30), my(44), mx(30), my(57), color=RED, sw=2.5)
    s.text(mx(33), my(50), "beat f_b", size=10.5, color=RED)
    s.text(52, 506, "range from beat frequency; radial velocity from Doppler shift", size=11, color=MUTED)
    # Panel 4 histogram
    s.panel(492, 314, 444, 212, "Photon-counting histogram (TCSPC)")
    mx, my = s.axes(520, 354, 386, 122, xlim=(0, 128), ylim=(0, 60), xlabel="TDC bin (1 ns)", ylabel="counts", xticks=[0, 32, 64, 96, 128], yticks=[0, 30, 60])
    rng = random.Random(4)
    vals = []
    for b in range(128):
        v = 3 + rng.random() * 3
        v += 46 * math.exp(-0.5 * ((b - 42) / 2.2) ** 2)
        if b > 44:
            v += 9 * math.exp(-(b - 44) / 9.0)
        vals.append(v)
    for b, v in enumerate(vals):
        s.rect(mx(b), my(v), max(1.4, 386 / 128 - 1.2), my(0) - my(v), fill=ACCENT if 36 <= b <= 48 else "#2f6f78", stroke="none", rx=1)
    s.text(mx(46), my(54), "return peak", size=10.5, color=ACCENT)
    s.text(mx(70), my(14), "afterpulse tail", size=10, color=AMBER)
    s.text(520, 506, "many pulses accumulate in bins; pile-up distorts early/late bins", size=11, color=MUTED)
    return s.render()


def fig_scanning_architectures():
    s = _frame("Scanning architectures", "How the beam covers the field of view determines FoV, resolution, dwell and moving parts")
    # Panel 1 spinning
    s.panel(24, 82, 444, 212, "Mechanical spinning (360°)")
    cx, cy = 150, 206
    for i in range(12):
        a = i * 30
        col = "#1b3f45" if i % 2 == 0 else "#152b33"
        s.polygon([(cx, cy), (cx + 118 * math.cos(math.radians(a)), cy - 118 * math.sin(math.radians(a))),
                   (cx + 118 * math.cos(math.radians(a + 30)), cy - 118 * math.sin(math.radians(a + 30)))], fill=col, stroke="none")
        s.line(cx, cy, cx + 118 * math.cos(math.radians(a)), cy - 118 * math.sin(math.radians(a)), color=ACCENT, sw=1.2, opacity=0.5)
    s.circle(cx, cy, 26, fill=PANEL2, stroke=ACCENT, sw=2)
    s.text(cx, cy + 4, "rotor", size=11, color=TEXT, anchor="middle", weight="600")
    s.arrow(cx + 14, cy - 26, cx + 44, cy - 14, color=AMBER, sw=2)
    s.text(288, 118, "• 360° azimuth, fixed vertical FoV", size=11.5, color=MUTED)
    s.lines(288, 138, ["• mature multi-beam (8–128 rings)", "• uniform angular density", "• moving parts: bearing, motor, encoder", "• not naturally ROI-adaptive"], size=11.5, color=MUTED, lh=18)
    s.text(288, 240, "dwell per direction is short", size=11, color=AMBER)
    # Panel 2 MEMS
    s.panel(492, 82, 444, 212, "MEMS mirror (ROI raster / Lissajous)")
    mx, my = s.axes(532, 116, 250, 146, xlim=(0, 100), ylim=(0, 60), xlabel="azimuth (°)", ylabel="elevation (°)", xticks=[0, 25, 50, 75, 100], yticks=[0, 20, 40, 60])
    path = []
    for i in range(0, 61):
        x = 8 + (i % 2) * 82 + (84 - (i % 2) * 84) * 0  # build raster below
    pts = []
    for row in range(7):
        y = 6 + row * 8
        xs = (8, 90) if row % 2 == 0 else (90, 8)
        pts += [(xs[0], y), (xs[1], y)]
    s.plot(pts, mx, my, color=ACCENT, sw=1.5)
    s.rect(mx(24), my(44), mx(66) - mx(24), my(22) - my(44), fill=AMBER, stroke=AMBER, rx=2, opacity=0.25)
    s.text(mx(45), my(31), "ROI dwell", size=10.5, color=AMBER, anchor="middle", weight="600")
    s.text(800, 124, "• compact, no full rotation", size=11.5, color=MUTED)
    s.lines(800, 144, ["• limited FoV (typ. 20–120°)", "• fragile mirror, resonance", "• temperature/age drift", "• fast 2D scan, small aperture"], size=11.5, color=MUTED, lh=18)
    s.text(532, 284, "concentrate pulses where they matter", size=11, color=GREEN)
    # Panel 3 OPA
    s.panel(24, 314, 444, 212, "Optical phased array (solid-state)")
    base_y = 418
    for i in range(12):
        x = 60 + i * 26
        s.rect(x, base_y, 15, 46, fill="#1c3648", stroke=BLUE, rx=3, sw=1.1)
        ph = (i % 4) * 1.1
        s.line(x + 7, base_y, x + 7 + 26 * math.sin(ph), base_y - 54 - 8 * math.cos(ph), color=BLUE, sw=1.3, opacity=0.75)
    for k in (-38, -8, 22, 52):
        s.line(350 + k, 448, 350 + k * 2.4 + 105, 384, color=ACCENT, sw=4, opacity=0.55)
    s.line(60, 470, 380, 470, color=BORDER, sw=1.2)
    s.text(400, 338, "• no moving parts", size=11.5, color=MUTED)
    s.lines(400, 358, ["• random-access beam steering", "• phase errors → sidelobes", "• efficiency, thermal tuning", "• 2D FoV & count still hard"], size=11.5, color=MUTED, lh=18)
    s.text(60, 350, "grating emitters + phase shifters", size=11, color=BLUE)
    s.text(400, 456, "sidelobes = ghost beams", size=11, color=RED)
    # Panel 4 flash
    s.panel(492, 314, 444, 212, "Flash (whole-FoV illumination)")
    s.rect(530, 356, 168, 118, fill="#0d1722", stroke=GRID, rx=4)
    # 2D array dots representing pixel returns
    for r in range(6):
        for c in range(10):
            x = 544 + c * 14.2
            y = 370 + r * 16
            col = ACCENT if (r + c) % 5 == 0 else "#3c6f8a"
            s.circle(x, y, 3.2, fill=col, opacity=0.85)
    for (x2, y2) in [(736, 356), (770, 374), (736, 460)]:
        s.arrow(700, 415, x2, y2, color=AMBER, sw=1.5, dash="4 4")
    s.text(784, 352, "• one pulse lights whole FoV", size=11.5, color=MUTED)
    s.lines(784, 372, ["• 2D SPAD array + lens", "• short range: energy spread", "• full-FoV background", "• robust, no scanner", "• good close-range fill"], size=11.5, color=MUTED, lh=17)
    s.text(532, 502, "trade: coverage × resolution × range × dwell", size=11, color=AMBER)
    return s.render()


def fig_emitter_families():
    s = _frame("Emitter families", "Edge-emitting laser vs addressable VCSEL array vs 1550 nm fiber MOPA")
    # Panel 1 EEL
    s.panel(24, 82, 288, 430, "Edge-emitting laser (EEL)")
    s.rect(58, 160, 170, 62, fill="#2a3f53", stroke=BLUE, rx=6)
    s.rect(58, 186, 170, 14, fill=AMBER, stroke="none", rx=2, opacity=0.75)
    s.rect(52, 158, 10, 66, fill=BLUE, stroke=BLUE, rx=2)
    s.text(90, 152, "n-contact", size=10, color=MUTED)
    s.text(90, 240, "p-contact", size=10, color=MUTED)
    s.rect(224, 187, 16, 12, fill="#0d1722", stroke=AMBER, rx=2)
    # elliptical beam
    s.polygon([(242, 193), (306, 140), (318, 154), (242, 193)], fill=AMBER, stroke="none", opacity=0.22)
    s.polygon([(242, 193), (312, 178), (314, 206), (242, 193)], fill=AMBER, stroke="none", opacity=0.18)
    s.arrow(244, 193, 310, 146, color=AMBER, sw=1.8)
    s.text(250, 130, "fast axis", size=10.5, color=AMBER)
    s.text(250, 224, "slow axis", size=10.5, color=AMBER)
    s.lines(44, 284, ["• high peak power per emitter", "• ~30–50% wall-plug efficiency", "• strongly astigmatic beam", "  → needs fast-axis collimation", "• thermal wavelength drift", "• mature, low cost at 905 nm"], size=12, color=MUTED, lh=21)
    s.pill(48, 446, "905 nm workhorse", AMBER)
    # Panel 2 VCSEL
    s.panel(336, 82, 288, 430, "VCSEL array (2D, addressable)")
    s.rect(376, 150, 208, 124, fill="#0c1620", stroke=VIOLET, rx=8)
    for r in range(4):
        for c in range(6):
            x, y = 400 + c * 31, 172 + r * 25
            col = ACCENT if (r + c) % 3 == 0 else VIOLET
            s.circle(x, y, 7, fill=col, opacity=0.85)
            s.circle(x, y, 11, fill="none", stroke=col, sw=1, opacity=0.35)
    for c in range(6):
        s.line(400 + c * 31, 274, 400 + c * 31, 300, color=BORDER, sw=1)
    s.rect(378, 300, 204, 26, fill="#132434", stroke=BORDER, rx=4)
    s.text(480, 317, "row / zone drivers", size=10.5, color=MUTED, anchor="middle", mono=True)
    s.arrow(480, 300, 480, 358, color=VIOLET, sw=2)
    s.text(480, 376, "circular low-divergence beam", size=11.5, color=VIOLET, anchor="middle")
    s.lines(366, 410, ["• lower power per emitter → large arrays", "• wafer test, good reliability", "• addressable zones = electronic ROI", "• thermal density and driver channels"], size=12, color=MUTED, lh=21)
    # Panel 3 MOPA
    s.panel(648, 82, 288, 430, "1550 nm seed + fiber MOPA")
    s.box(670, 118, 84, 50, "seed", "1550 nm", AMBER, tsize=12)
    s.arrow(754, 143, 786, 143, color=MUTED)
    s.box(786, 118, 58, 50, "ISO", None, BLUE, tsize=12)
    s.arrow(844, 143, 866, 143, color=MUTED)
    # fiber coil
    s.circle(862, 230, 62, fill="none", stroke=ACCENT, sw=3, opacity=0.85)
    s.circle(862, 230, 44, fill="none", stroke=ACCENT, sw=2.4, opacity=0.55)
    s.circle(862, 230, 26, fill="none", stroke=ACCENT, sw=2.0, opacity=0.45)
    s.text(862, 234, "Yb/Er fiber", size=11, color=ACCENT, anchor="middle", weight="600")
    s.arrow(862, 168, 862, 132, color=ACCENT, sw=0)
    s.arrow(830, 114, 830, 170, color=RED, sw=2)
    s.text(816, 190, "pump", size=10, color=RED)
    s.line(856, 170, 786, 143, color=BORDER, sw=1)
    s.arrow(862, 292, 862, 338, color=ACCENT, sw=2)
    s.box(796, 338, 132, 42, "collimator", None, ACCENT, tsize=12)
    s.arrow(862, 380, 862, 414, color=AMBER, sw=2)
    s.text(862, 434, "eye-safer, µJ-class pulses", size=11, color=AMBER, anchor="middle")
    s.lines(666, 462, ["• ~10–15% wall-plug efficiency → heat", "• InGaAs/Ge or upconversion receivers", "• higher BOM, supply chain less mature"], size=11.5, color=MUTED, lh=18)
    return s.render()


def fig_detector_families():
    s = _frame("Detector families", "Linear PIN → APD → SPAD/SiPM: gain, noise, bias and readout change together")
    cols = [
        (24, "PIN photodiode", BLUE, "gain = 1", "linear, fast, wide dynamic range", "needs TIA; weak signals buried", "visible–905 nm Si; 1550 nm InGaAs/Ge"),
        (258, "APD", ACCENT, "gain ≈ 10–100", "internal avalanche gain, linear", "excess noise F ≈ 2–4; temp/bias drift", "905 nm Si; 1550 nm InGaAs/Ge"),
        (492, "SPAD (Geiger mode)", VIOLET, "one photon → pulse", "binary timing, 1-bit amplitude", "dead time, afterpulsing, pile-up; DCR", "SPAD arrays 905 nm; 1550 nm less mature"),
        (726, "SiPM / SPAD array", PINK, "sum of microcells", "photon-number-ish output + timing", "saturation, crosstalk, correlated noise", "SiPM 905 nm; large arrays costly"),
    ]
    for x, name, col, gain, d1, d2, d3 in cols:
        s.panel(x, 84, 210, 430, None, fill=PANEL, stroke=BORDER)
        s.text(x + 105, 116, name, size=14, color=col, anchor="middle", weight="700")
        s.pill(x + 60, 130, gain, col, size=10.5, pad=8, h=22)
        # schematic
        if name.startswith("PIN"):
            s.rect(x + 48, 188, 114, 22, fill=BLUE, stroke=BLUE, opacity=0.35, rx=2)
            s.rect(x + 48, 188, 38, 22, fill="#2a4a66", stroke=BLUE, rx=2)
            s.rect(x + 124, 188, 38, 22, fill="#2a4a66", stroke=BLUE, rx=2)
            s.rect(x + 88, 188, 34, 22, fill="#0d1722", stroke="none")
            s.text(x + 105, 228, "i · n · p", size=10.5, color=MUTED, anchor="middle", mono=True, )
            s.line(x + 48, 182, x + 162, 182, color=AMBER, sw=2)
            s.arrow(x + 105, 170, x + 105, 186, color=AMBER, sw=2)
            s.text(x + 105, 256, "photon → e-h pair", size=10.5, color=MUTED, anchor="middle")
        elif name == "APD":
            s.rect(x + 48, 188, 114, 26, fill=ACCENT, stroke=ACCENT, opacity=0.25, rx=2)
            s.rect(x + 86, 188, 38, 26, fill="#1f5f5a", stroke=ACCENT)
            s.text(x + 105, 205, "×M", size=12, color=TEXT, anchor="middle", weight="700")
            s.line(x + 48, 182, x + 162, 182, color=AMBER, sw=2)
            s.arrow(x + 105, 170, x + 105, 186, color=AMBER, sw=2)
            s.text(x + 105, 240, "impact ionisation cascade", size=10.5, color=MUTED, anchor="middle")
            s.text(x + 105, 260, "bias near breakdown", size=10.5, color=MUTED, anchor="middle")
        elif name.startswith("SPAD"):
            s.rect(x + 52, 186, 106, 28, fill=VIOLET, stroke=VIOLET, opacity=0.2, rx=2)
            s.rect(x + 88, 186, 34, 28, fill="#3b3472", stroke=VIOLET)
            s.line(x + 52, 180, x + 158, 180, color=AMBER, sw=2)
            s.arrow(x + 105, 168, x + 105, 184, color=AMBER, sw=2)
            # pulse
            pts = [(x + 40, 258), (x + 70, 258), (x + 74, 230), (x + 82, 230), (x + 86, 258), (x + 110, 258), (x + 114, 230), (x + 122, 230), (x + 126, 258), (x + 170, 258)]
            s.polyline(pts, color=VIOLET, sw=2)
            s.text(x + 105, 278, "binary pulse: time, not amplitude", size=10, color=MUTED, anchor="middle")
        else:
            for r in range(3):
                for c in range(4):
                    cx, cy = x + 60 + c * 30, 186 + r * 28
                    col2 = PINK if (r in (1,) and c in (1, 2)) else "#5d3149"
                    s.circle(cx, cy, 10, fill=col2, stroke=PINK, sw=1.2)
            s.text(x + 105, 292, "summed microcells", size=10.5, color=MUTED, anchor="middle")
            s.text(x + 105, 268, "+", size=18, color=PINK, anchor="middle", weight="700")
        s.line(x + 18, 306, x + 192, 306, color=GRID, sw=1)
        s.text(x + 18, 330, "strength", size=10, color=col, weight="700", letter=0.5)
        s.text(x + 18, 350, d1, size=11.2, color=TEXT)
        s.text(x + 18, 378, "cost / weakness", size=10, color=RED, weight="700", letter=0.5)
        s.lines(x + 18, 398, [d2[:38], d2[38:70]] if len(d2) > 38 else [d2], size=11, color=MUTED, lh=16)
        s.text(x + 18, 454, "materials", size=10, color=FAINT, weight="700", letter=0.5)
        s.lines(x + 18, 474, [d3[:34], d3[34:68]] if len(d3) > 34 else [d3], size=10.5, color=MUTED, lh=15)
    s.text(24, 538, "PDE = QE × fill factor × avalanche trigger probability × optics transmission. System datasheets may quote SPDE directly.", size=11.5, color=AMBER)
    return s.render()


def fig_spad_histogram():
    s = _frame("Anatomy of a SPAD / TCSPC histogram", "Synthetic 128-bin histogram: flat background + return peak + afterpulsing tail (illustrative)")
    rng = random.Random(11)
    bins = 128
    bg = [2.2 + rng.random() * 1.8 for _ in range(bins)]
    signal = [42 * math.exp(-0.5 * ((b - 38) / 2.0) ** 2) for b in range(bins)]
    after = [0.0 if b < 40 else 11 * math.exp(-(b - 40) / 11.0) for b in range(bins)]
    vals = [bg[b] + signal[b] + after[b] + (rng.random() - 0.5) * 2.4 for b in range(bins)]
    mx, my = s.axes(70, 124, 600, 310, xlim=(0, 128), ylim=(0, 55), xlabel="TDC bin (1 ns per bin)", ylabel="photon counts", xticks=[0, 16, 32, 48, 64, 80, 96, 112, 128], yticks=[0, 10, 20, 30, 40, 50])
    for b, v in enumerate(vals):
        col = ACCENT if 34 <= b <= 43 else ("#8a6a3c" if b > 43 and after[b] > 1.2 else "#2b5866")
        s.rect(mx(b), my(max(0, v)), 3.6, my(0) - my(max(0, v)), fill=col, stroke="none", rx=0.8, opacity=0.95)
    # threshold line (median + k MAD style)
    s.line(mx(0), my(8), mx(128), my(8), color=RED, sw=1.6, dash="6 4")
    s.text(mx(64), my(10.2), "adaptive threshold (CFAR-style)", size=11, color=RED, anchor="middle")
    # annotations
    s.arrow(mx(44), my(50), mx(40), my(46), color=ACCENT, sw=1.6, head=6)
    s.text(mx(46), my(51), "signal peak → centroid gives range", size=11.5, color=ACCENT)
    s.arrow(mx(80), my(24), mx(74), my(15), color=AMBER, sw=1.6, head=6)
    s.text(mx(81), my(25), "afterpulse tail", size=11.5, color=AMBER)
    s.text(mx(4), my(6), "background floor (sun + dark counts)", size=11, color=MUTED)
    # side panel
    s.panel(700, 100, 236, 386, "What can go wrong")
    items = [
        ("pile-up", "early photons saturate detector; late bins suppressed → peak shifts nearer", RED),
        ("afterpulsing", "trapped carrier fires again after a fixed/exp delay → tail & bias", AMBER),
        ("jitter", "timing spread widens peak → centroid random error", VIOLET),
        ("walk error", "fixed threshold crossing moves with pulse amplitude", BLUE),
        ("background ×5", "threshold must adapt; weak peaks lose SNR", GREEN),
    ]
    y = 134
    for name, desc, col in items:
        s.text(714, y, name, size=12, color=col, weight="700")
        # wrap rough 2 lines
        words, line, lines = desc.split(), "", []
        for w in words:
            if len(line + " " + w) > 25:
                lines.append(line)
                line = w
            else:
                line = (line + " " + w).strip()
        lines.append(line)
        s.lines(714, y + 18, lines, size=10.8, color=MUTED, lh=15)
        y += 26 + len(lines) * 15
    s.text(70, 482, "Ideal range precision with timing jitter σ_t: σ_R = c·σ_t / 2  →  100 ps RMS ≈ 15 mm, before walk/pile-up bias.", size=12, color=TEXT, mono=False)
    s.text(70, 508, "Photons detected: N = PDE × E_rx/E_ph + background; dark counts add over the full gate, not just under the peak.", size=11.5, color=MUTED)
    return s.render()


def fig_spad_histogram_tdc():
    s = _frame("From SPAD trigger to TDC bin", "Timing walk, jitter and bin quantisation; why a 50 ps bin is not the same as 7.5 mm accuracy")
    # Top timing diagram panel
    s.panel(24, 82, 600, 250, "Timing chain")
    x0, x1 = 60, 596
    def xa(t):  # t from 0..100 ns into plot
        return x0 + t / 100 * (x1 - x0)
    rows = [("TX pulse", 128, AMBER), ("return A (strong)", 176, ACCENT), ("return B (weak)", 224, VIOLET), ("SPAD triggers", 272, TEXT), ("TDC bins", 312, BLUE)]
    for label, y, col in rows:
        s.text(56, y - 16, label, size=11, color=col, weight="600")
        s.line(x0, y + 18, x1, y + 18, color=GRID, sw=1)
    # TX
    s.polyline([(xa(2), 148), (xa(2), 122), (xa(7), 122), (xa(7), 148)], color=AMBER, sw=2.2)
    # return A (early, strong)
    ra = [(t, 148 - 28 * math.exp(-0.5 * ((t - 46) / 2.2) ** 2)) for t in range(30, 64)]
    s.polyline([(xa(t), y) for t, y in ra], color=ACCENT, sw=2.2)
    # return B (weak, late, broader)
    rb = [(t, 148 - 14 * math.exp(-0.5 * ((t - 58) / 2.6) ** 2)) for t in range(40, 80)]
    s.polyline([(xa(t), y) for t, y in rb], color=VIOLET, sw=2.2)
    # threshold line on return rows
    s.line(xa(25), 134, xa(80), 134, color=RED, sw=1.2, dash="4 4")
    # threshold-induced walk arrows
    s.line(xa(44.4), 160, xa(44.4), 116, color=ACCENT, sw=1.2, dash="3 3")
    s.line(xa(56.2), 160, xa(56.2), 116, color=VIOLET, sw=1.2, dash="3 3")
    s.arrow(xa(44.4), 108, xa(56.2), 108, color=RED, sw=1.6, head=6)
    s.text((xa(44.4) + xa(56.2)) / 2, 102, "walk error →", size=10.5, color=RED, anchor="middle")
    # triggers
    for t in (44.4, 47.1, 49.9, 56.2, 69.0, 83.5):
        s.line(xa(t), 270, xa(t), 292, color=TEXT, sw=1.6)
    # TDC bin grid
    for t in range(0, 101, 5):
        s.line(xa(t), 294, xa(t), 332, color=BLUE, sw=1, opacity=0.35)
    for t in range(0, 101, 10):
        s.text(xa(t), 346, f"{t}", size=9.5, color=FAINT, anchor="middle")
    s.text(x1, 362, "time (ns)", size=10.5, color=MUTED, anchor="end")
    # Bottom-left: histogram zoom
    s.panel(24, 350, 600, 170, "Histogram around the two returns")
    mx, my = s.axes(66, 382, 530, 92, xlim=(34, 74), ylim=(0, 40), xlabel="time (ns)", ylabel="counts", xticks=[34, 42, 50, 58, 66, 74], yticks=[0, 20, 40])
    cx = [t / 2 for t in range(68, 149)]
    h = []
    for b in cx:
        v = 26 * math.exp(-0.5 * ((b - 45) / 0.9) ** 2) + 13 * math.exp(-0.5 * ((b - 58) / 1.0) ** 2) + 1.5
        h.append(v)
    for b, v in zip(cx, h):
        s.rect(mx(b) - 2.2, my(v), 4.4, my(0) - my(v), fill=ACCENT if abs(b - 45) < 3 else ("#5b4d8f" if b > 52 else "#2b5866"), stroke="none", rx=0.8)
    s.line(mx(34), my(5), mx(74), my(5), color=RED, sw=1.3, dash="5 4")
    s.text(mx(36), my(37), "weak target peak", size=10.5, color=VIOLET)
    s.arrow(mx(58), my(34), mx(58), my(16), color=VIOLET, sw=1.4, head=6)
    s.text(mx(60), my(33), "sensitive to threshold & pile-up", size=10, color=VIOLET)
    # Right side summary
    s.panel(644, 82, 292, 438, "Numbers to quote")
    rows = [
        ("1 ns round trip", "≈ 15 cm of range", AMBER),
        ("50 ps TDC bin", "7.5 mm quantisation step", ACCENT),
        ("50 ps uniform quant.", "σ_q = 50/√12 ≈ 14.4 ps → 2.2 mm", MUTED),
        ("100 ps RMS jitter", "σ_R = c·σ_t/2 ≈ 15 mm", VIOLET),
        ("2 ns rise, 10:1 amp.", "walk can reach cm–tens of cm", RED),
    ]
    y = 122
    for k, v, col in rows:
        s.text(664, y, k, size=12, color=col, weight="700")
        words, line, lines = v.split(), "", []
        for w in words:
            if len(line + " " + w) > 32:
                lines.append(line); line = w
            else:
                line = (line + " " + w).strip()
        lines.append(line)
        s.lines(664, y + 18, lines, size=11, color=TEXT if col != MUTED else MUTED, lh=15)
        y += 28 + len(lines) * 15
    s.line(664, y, 916, y, color=GRID, sw=1)
    s.text(664, y + 28, "Design rule", size=12, color=ACCENT, weight="700")
    s.lines(664, y + 48, ["quote range precision with jitter,", "walk and pile-up bias bounds —", "never the bin width alone."], size=11.5, color=MUTED, lh=17)
    return s.render()


def build():
    return {
        "fig-photon-to-point": fig_photon_to_point(),
        "fig-range-equation": fig_range_equation(),
        "fig-ranging-waveforms": fig_ranging_waveforms(),
        "fig-scanning-architectures": fig_scanning_architectures(),
        "fig-emitter-families": fig_emitter_families(),
        "fig-detector-families": fig_detector_families(),
        "fig-spad-histogram": fig_spad_histogram(),
        "fig-spad-histogram-tdc": fig_spad_histogram_tdc(),
    }
