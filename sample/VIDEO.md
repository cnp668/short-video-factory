---
format: rea-video/VIDEO.md@1
source:
  path: sample/Instagram.mp4
  sha256: 2169fa3db90d78e14ea3f4639c0519fde96c281a2243a9079c047d2bb0b904b64
  duration_sec: 35.177
  size_bytes: 2863307
  resolution: 1080x1920
  aspect_ratio: "9:16"
made_mix:
  coded_motion_graphics: 1.00
  screen_recording: 0.00
  live_action: 0.00
  ai_generated: 0.00
confidence: 0.95
readers:
  - agent:antigravity-video-inspector
---

# Sample Breakdown: Order Flow Imbalance (OFI)

## Layer 2: Overview & Verdict

### Summary
A **35.2-second vertical (9:16) educational finance explainer** explaining **Order Flow Imbalance (OFI)** — what it is, how HFT firms use it, how best bid/ask changes map to price moves (Rama Cont's 50-stock study), why OFI *explains* rather than *predicts* price, and how HFTs react in microseconds (`4 μs`) to pull orders before getting run over.

### Production Verdict
- **100% Coded 2D Motion Graphics**: Every shot is built from crisp 2D vector shapes, HTML/CSS-style tables, SVG charts, and flat icons animated on a warm graph-paper grid canvas.
- **No live-action, no 3D, no AI video**: Ideal for **HyperFrames** (`HTML + CSS + SVG + GSAP` rendered to MP4 via headless Chrome + FFmpeg).
- **Audio**: Clean, fast-paced English male voiceover (~155 WPM) layered with tactile micro-SFX (pops, clicks, ticks, whooshes, domino clatter) synced tightly to every visual beat.

### Design System Extracted (Adapted for Confit)
| Token | Value / Style | Usage |
| :--- | :--- | :--- |
| **Canvas** | Warm yellowish/cream paper (`#F4F2E8`, **no grid lines** in Confit videos; `sample` uses subtle grid) | Continuous editorial paper background |
| **Ink / Stroke** | Charcoal black (`#1A1A1A`), `2px–3px` solid borders | Outlines, axes, primary text, dark UI frame borders |
| **Positive / Bid** | Sage green (`#A3C1AD` fill) | Bid blocks, volume up bars, checkmarks |
| **Negative / Ask / Accent** | Terracotta red (`#C84B31` fill/stroke) | Ask blocks, key terms ("Imbalance"), OFI line, warnings, callout arrows |
| **Neutral Surface** | Warm light gray (`#E8E6DF`) | Pill containers, mini-chart cards |
| **Typography** | Editorial Serif (titles) + Monospace (numbers, labels, code/data) | High contrast between hook titles and quant data |

### Pacing & Structure
- **8 distinct beats / shots** across 35.177s (~4.4s average per shot, with visual micro-events every 0.5–1.5s).
- **Zero dead frames**: Every sentence triggers a state transition (chart draw, morph, flip, cascade, or wipe).

---

## File Map
| Path | Est. Tokens | Contents | When to Read |
| :--- | :--- | :--- | :--- |
| `video/timeline.md` | ~450 | One-line-per-shot timeline (00:00–00:35.2) | Always read first for pacing & structure |
| `video/shots/shot-01.md` | ~250 | Hook: Candlestick + OFI 65% gauge (00:00–00:04.5) | When building hook/stat-reveal scenes |
| `video/shots/shot-02.md` | ~250 | Expansion: Order Flow Imbalance + HFT servers (00:04.5–00:09.5) | When building concept-intro & icon scenes |
| `video/shots/shot-03.md` | ~200 | Order Book: Best Bid / Best Ask focus (00:09.5–00:12.5) | When building orderbook/table highlights |
| `video/shots/shot-04.md` | ~250 | Mechanics: Bid/Ask +/- stack & flip (00:12.5–00:18.5) | When building interactive stack/counter animations |
| `video/shots/shot-05.md` | ~200 | Cumulative 10s + Price vs OFI line chart (00:18.5–00:21.5) | When building dual-line chart comparisons |
| `video/shots/shot-06.md` | ~200 | Proof: Rama Cont 50-stock sparkline grid (00:21.5–00:24.5) | When building multi-card grid cascades |
| `video/shots/shot-07.md` | ~200 | Nuance: Explains ✓ vs Predicts ✕ (00:24.5–00:28.5) | When building split comparison / dashed-now charts |
| `video/shots/shot-08.md` | ~250 | Climax: 4 μs HFT order-pull & domino collapse (00:28.5–00:35.2) | When building urgency/climax endings |
| `GUIDE.md` | ~1,200 | Step-by-step remake & Confit Terminal adaptation guide (VI) | Before creating any new Confit video |
