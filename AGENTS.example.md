# Short Video Factory — AI Agent Rules & Project Conventions (Template)

Copy this file to `AGENTS.md` (which is gitignored) and fill in your project-specific targets, URLs, and credentials.

---

## 1. Project Goal & Video Targets

Define your video targets here (e.g. product screens, features, or series):

| Category / Screen | Target Count | Focus |
| :--- | :--- | :--- |
| **`<screen-1>`** | **10 videos** | Overview, key metrics, macro context |
| **`<screen-2>`** | **10–20 videos** | Deep-dive walkthroughs, charts, signals |

---

## 2. Directory Structure Convention

The root `idea/` folder is the canonical template for **every video**:

```text
short-video-factory/
├── AGENTS.md                  # Project-specific rules (copy from AGENTS.example.md, gitignored)
├── AGENTS.example.md          # This shareable template rulebook
├── shared/
│   └── sfx-kit/               # wyzowl/sfx-kit (320 CC0 WAVs + sounds.json)
├── sample/                    # Reference style & breakdown (rea-video format)
│   ├── Instagram.mp4          # Target reference video
│   ├── VIDEO.md               # Layer 1 & 2 breakdown (front matter + overview + file map)
│   ├── GUIDE.md               # Step-by-step HyperFrames execution guide
│   └── video/
│       ├── timeline.md        # Layer 3: shot-by-shot timeline
│       └── shots/shot-01..08.md # Layer 4: detailed shot specs
└── idea/                      # Template structure (mirror this for every video!)
    ├── assets/                # Captured UI + external researched assets + audio/SFX
    ├── temp/                  # HyperFrames HTML/CSS/JS source + intermediate frames/scratch
    └── output/                # ONLY final rendered .mp4 files (<idea-slug>-v1.mp4)
```

**Rule**: Every individual video MUST have its own folder structured like `idea/`:
- `<video-slug>.md` — Idea, hook, voiceover script, and shot-by-shot storyboard.
- `assets/` — All visual/audio inputs (app captures, SVGs, fonts, SFX, VO).
- `temp/` — All HyperFrames/Remotion HTML, CSS, JS source files, intermediate snapshots, and `ffmpeg` scratch files.
- `output/` — **ONLY** final rendered `.mp4` deliverables named `<video-slug>-v<N>.mp4` (e.g., `feature-explainer-v1.mp4`).

---

## 3. Video Production Method & Visual QA Harness Loop

- **Framework**: Use **HyperFrames** (`.agents/skills/hyperframes`) as primary — **HTML + CSS + SVG + JS/GSAP** rendered deterministically to **MP4 via headless Chrome + FFmpeg**. (CSS animations/transitions/clip-paths/SVG strokes are our core strength; `remotion-*`, `reanimate`, `short-form-video`, `caption-animation`, `svg-animation`, `60fps-animation`, `design-taste-frontend`, `hallmark`, and `lemo-opuscar` in `.agents/skills/` are also available.)
- **Core HyperFrames Attributes**:
  - Container: `data-composition-id`, `data-width="1080"`, `data-height="1920"` (9:16 vertical default, unless landscape is requested).
  - Clips/Layers: `data-start` (seconds or relative ID e.g. `shot1 - 0.3`), `data-duration` (seconds), `data-track-index` (layering).
- **Mandatory Visual QA Harness Loop (`.agents/skills/video-qa-harness`)**:
  1. **Source Capture Integrity**: Inspect raw captures in `assets/` with `read_file` before animating (no overflowing sparklines, no cramped responsive layouts, `Width >= 1920px` full-screen or `>= 1000px` panel crop).
  2. `npx hyperframes check --json` — verify zero runtime/layout/contrast errors.
  3. `npx hyperframes snapshot --review` (or extract `start+0.15s`, `mid`, `end-0.15s` per shot into `temp/review/`) and **visually inspect every keyframe** with `read_file` against `.agents/skills/video-qa-harness/SKILL.md`:
     - **Safe areas**: All text inside `80%` title-safe (`108..972 × 192..1728`), zero clipped top/bottom titles.
     - **Zero occlusion**: Candles, bars, gauge arcs, and callout badges MUST NEVER cover labels/numbers/table headers.
     - **No chart overflow**: Every sparkline/SVG stays strictly inside its container (`overflow: hidden`).
     - **Exact Zoom & Spotlight Highlight**: Measure exact pixel bounds `(x, y, w, h)` of the target metric (never guess), wrap ONLY that metric tightly, dim surrounding UI, and set `transform-origin` to its exact center.
     - Fix any defect → re-snapshot → re-inspect until 5/5 pass.
  4. `npx hyperframes render` — export final `<video-slug>-v<N>.mp4` into `output/` (keep all HTML/CSS/JS in `temp/`).
- **Prerequisite check**: Ensure `ffmpeg`, `node`, and `python` (`edge-tts`) are installed and available on `PATH`.

---

## 4. Visual, Audio & Pacing Style (Reference: `sample/`)

Always follow the breakdown in `sample/VIDEO.md` and `sample/GUIDE.md`:
- **Aesthetic**: Warm yellowish/cream paper canvas (`#F4F2E8` / `#F3F0E4`, **no grid lines**), crisp dark ink (`#1A1A1A`), sage green (`#A3C1AD`) for positive/bullish, terracotta red (`#C84B31`) for negative/accent, editorial serif titles + monospace data.
- **Compositing Dark UI onto Paper Canvas**:
  - Bridge dark UI captures (`#0B0E11`) with the warm paper canvas using a crisp `2.5px solid #1A1A1A` frame + hard offset shadow (`6px 6px 0 #1A1A1A`), split-screen (35% paper header / 65% framed dark UI), circular lens/iris reveal, or cropped widget callout cards with terracotta (`#C84B31`) annotation arrows.
  - **Smooth Transition → Micro Zoom-In → Chart/Outcome Simulation**: Transition gently (`0.4s–0.6s`, `power2.inOut`) from paper to dark UI, zoom into the exact metric/feature to explain how to apply it, then transition back to paper and **simulate the outcome** in the `sample` Shot 01 style.
- **Audio & SFX**:
  - **Voiceover (Free Edge-TTS)**: Use `edge-tts` (`en-US-AndrewNeural` or `en-US-BrianNeural`, `--rate=+5%`) to generate `assets/vo.mp3` + `assets/vo.srt` in one command, then align HyperFrames `data-start` / `data-duration` to the `.srt` timestamps.
  - **Micro-SFX (`shared/sfx-kit/`) & Audio QA (`earshot` / `real-sound`)**: Source tactile SFX from `shared/sfx-kit/` (CC0 1.0, 320 WAVs + `sounds.json` with sync points) or Openverse (`api.openverse.org/v1/audio/`). Use `.agents/skills/real-sound` for cue lists/mixing and `.agents/skills/earshot` during `rea-video` breakdowns & final Audio QA (sync, clicks, masking, loudness). Give every `<audio>` an `id`, and align peak 1 frame after the visual beat. Keep BGM very subtle (`0.14`) or omitted like `sample/Instagram.mp4`.
- **Pacing**: 30–45s total, 6–8 shots, visual micro-event every 0.5–1.5s, tactile SFX synced to animations.
- **Analyzing New References**: Analyze new reference videos using the **`JuneYaooo/rea-video`** 4-layer `VIDEO.md` methodology (`VIDEO.md` + `video/timeline.md` + `video/shots/*.md`).

---

## 5. Asset Sourcing & Screen Capture Rules

1. **External Assets (Internet Research)**:
   - Research and download/create clean vector assets (SVG icons, fonts, SFX, reference metrics) into the video's `assets/` folder.
2. **Product / Web App Captures**:
   - Target URL: `<YOUR_APP_URL>`
   - Dev Credentials (if required): `<EMAIL>` / `<PASSWORD>`
   - **Capture Method**: Use **CLI/Script (Playwright / `hyperframes capture`)**, **Browser Agent**, or **Desktop Agent** to capture screenshots/recordings directly into `assets/`.
   - **Desktop Full-Resolution Capture Rule (Zero Downscale Blur)**:
     - **NEVER use downscaled full-page screenshots for zoom-in**: Browser Agent's default screenshot tool auto-resizes tall/wide pages to max `1024px` (e.g., `1920×2200` → `894×1024px`), which blurs when zoomed `2x–2.6x` in HyperFrames.
     - **2 Sharp Capture Methods (pick one)**:
       1. **Preferred — CLI/Script (`1920×1080+` native)**: Run `npx hyperframes capture <url> --json` or a Playwright/Headless Chrome script with `viewport: { width: 1920, height: 1080 }` + `deviceScaleFactor: 2` to export native high-DPI PNGs into `assets/`.
       2. **Browser Agent**: Set desktop viewport `>= 1920×1080` (`100%` zoom) to preserve the full desktop layout, then zoom the browser (`150%–200%`) or capture **individual panels** separately so each `~1024px` file holds 1 crisp panel.
     - **Verification Gate**: Before moving assets into `temp/`, MUST verify actual image dimensions on disk (`Width >= 1920px` for full-screen captures, or `>= 1000px` for single-panel crops).
   - **Android 9:16 Mobile Capture**: For native vertical `9:16` Android app captures on Windows, use **`https://github.com/RoutineMiku/apkstart`** (standalone window Android runner) to record/capture crisp vertical UI directly.
   - **Fake/Mock Data Allowed**: When demonstrating specific edge cases, alerts, or clean scenarios, you may inject/fake data in the dev UI before capturing.
