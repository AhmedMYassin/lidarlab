#!/usr/bin/env python3
"""Build all LiDARLab figures into public/figures/.

Usage: python3 figures/build_figures.py
Every figure is generated deterministically by local Python + plain SVG
primitives (no AI image generation, no network, no third-party assets).
Original work released under CC BY 4.0.
"""
from __future__ import annotations

import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import figs_hardware
import figs_cloud
import figs_perception
import figs_systems

OUT = HERE.parent / "public" / "figures"


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    figures: dict[str, str] = {}
    for module in (figs_hardware, figs_cloud, figs_perception, figs_systems):
        figures.update(module.build())
    for fig_id, svg in sorted(figures.items()):
        path = OUT / f"{fig_id}.svg"
        path.write_text(svg, encoding="utf-8")
        print(f"wrote {path.relative_to(HERE.parent)} ({len(svg):,} bytes)")
    print(f"total {len(figures)} figures")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
