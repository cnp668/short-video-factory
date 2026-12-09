---
name: video-qa-harness
description: Mandatory Visual QA & Zoom/Highlight Harness for short-form code-rendered videos (HyperFrames / Remotion / HTML+CSS+SVG). Use before rendering any final MP4 to catch broken UI captures (overflowing sparklines), misaligned zoom/highlight boxes, occluded labels, and safe-area clipping.
---

# Video QA Harness Skill

Run this harness on **every** video before exporting the final `.mp4` to `output/`. Never skip visual inspection.

---

## 1. Source Capture Integrity Gate (Before Animating)

Before writing animation code in `temp/`, inspect every captured PNG in `assets/` with `read_file`:
1. **Resolution Check**: Full-screen desktop captures MUST be `Width >= 1920px` (or `>= 1000px` for single-panel crops). Reject any `1024px`-downscaled full-page screenshot if it will be zoomed `> 1.3x`.
2. **UI Integrity Check**:
   - Verify no broken/overflowing charts (e.g., sparklines bleeding across column borders into adjacent cards).
   - Verify no cramped mobile/responsive edge-case layouts or cut-off numbers.
   - If the source capture has a UI bug, re-capture at fullscreen `1920x1080+` (`deviceScaleFactor: 2`) or fix/clean the UI before capturing.

---

## 2. Coordinate-Accurate Zoom & Spotlight Highlighting

When zooming into a dark UI capture (`nền đen`) to explain a specific metric:

1. **Measure Exact Target Bounds — Never Guess**:
   - Measure the exact pixel bounding box `(x, y, w, h)` of the target widget/cell on the source image (via DOM `getBoundingClientRect()` during capture or image coordinate inspection).
   - Compute `transform-origin` directly from the target center `(x + w/2, y + h/2)`.
2. **Tight Focus Rule**:
   - The highlight box MUST frame **only** the specific metric/card being narrated (e.g., *only* the `OI CHANGE` card), **never** a huge box spanning 4 unrelated columns and multiple table rows.
3. **Spotlight Dimming**:
   - Dim everything outside the target box using `box-shadow: 0 0 0 9999px rgba(11, 14, 17, 0.72)` (with `overflow: hidden` on the `.confit-frame` container) or an SVG `<mask>` so the viewer's eye locks immediately onto the highlighted metric.
4. **Non-Occluding Callout Badge**:
   - Place callout pills/labels (e.g. `OI DROPPING (-8.42% 1H)`) in clear space **outside** the target box without covering adjacent headers, toggles, or numbers.

---

## 3. Mandatory Keyframe Review Loop (Every Shot)

1. Run `npx hyperframes check --json` and fix all errors/warnings.
2. Generate review keyframes into `temp/review/` using `npx hyperframes snapshot --review` (or `ffmpeg` extracting `start + 0.15s`, `mid`, `end - 0.15s` for **every** shot).
3. Inspect **every** keyframe PNG with `read_file` against this **5-Point Pass/Fail Gate**:

| Check | Pass Criteria | Common Failure to Catch |
| :--- | :--- | :--- |
| **1. Safe Area (`1080x1920`)** | All key text inside `80%` title-safe (`x: 108..972`, `y: 192..1728`); visuals inside `90%` action-safe. | Top/bottom title half-clipped off screen. |
| **2. Zero Occlusion** | Zero overlap between candles/bars/arcs/badges and any text label or number. | Candlestick covering `"SHORT LIQUIDATION BAND"`; gauge arc touching `"RSI > 85"`; callout badge covering table header. |
| **3. No UI / Chart Overflow** | Every SVG line, sparkline, and bar stays strictly inside its container (`overflow: hidden` / valid `viewBox`). | Sparkline bleeding out of `OI ALL-EX` into `OI CHANGE`. |
| **4. Zoom & Highlight Precision** | Highlight box tightly wraps ONLY the spoken metric; surrounding UI dimmed; zoomed image crisp. | Huge generic box covering half the screen; blurry downscaled screenshot. |
| **5. Audio & Sync** | `npx hyperframes audio <file> --json` + `earshot` verify no clipping (`<= -1 dBTP`), `-16..-14 LUFS`, SFX peak 1 frame after beat. | Silent gaps, clipped VO, or off-beat SFX. |

4. **Loop Until Clean**: If ANY check fails, fix in `temp/`, re-snapshot, and re-inspect with `read_file` until **5/5 pass** — only then run `npx hyperframes render` into `output/<idea-slug>-v<N>.mp4`.
