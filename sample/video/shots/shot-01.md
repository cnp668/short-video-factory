# Shot 01: Hook — Candlestick & 65% OFI Gauge (`00:00.0–00:04.5`)

- **Role**: Visual hook + core statistic reveal.
- **Voiceover**: *"Did you know that this explains about 65% of the market's short-term moves?"*
- **Visual Elements**:
  - Top half: Minimalist L-axis candlestick chart (hollow white up-candles, solid black down-candles) + bottom volume histogram (sage green up, terracotta red down).
  - Bottom half: Editorial serif `OFI` title → morphs into a circular SVG ring (`stroke-dasharray` / `stroke-dashoffset`) with `OFI` above and animated counter `39%` → `65%` in red.
- **Motion & Timing**:
  - `0.0s–1.8s`: Candles & volume bars stagger-reveal left-to-right (`stagger: 0.06`).
  - `1.8s–4.5s`: Ring strokes in (`0 → 65%` arc, `power2.out`) while number counts up.
- **HyperFrames Notes**: `<svg>` for candles + circular ring, GSAP `DrawSVG` / `strokeDashoffset` + `textContent` counter tween.
