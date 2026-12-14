# Short Video Factory

A code-first, agent-native short-form video factory built around **HTML + CSS + SVG + GSAP** (**HyperFrames** / **Remotion** / **Reanimate**), `edge-tts`, `wyzowl/sfx-kit`, and **FFmpeg** — designed to reverse-engineer reference styles and produce crisp 9:16 explainer & product videos deterministically.

---

## Why CSS + HTML + SVG First?

- **CSS-first motion & layout**: Crisp `2px–3px` borders, neo-brutalist offset shadows (`6px 6px 0 #1A1A1A`), `clip-path` iris/wipe transitions, CSS Grid/Flexbox tables, `@keyframes`, and SVG `stroke-dashoffset` animations render at razor-sharp vector quality at `1080x1920` without heavy 3D/After Effects overhead.
- **Deterministic frame-by-frame rendering**: Headless Chrome steps frame-by-frame through the timeline and pipes to `ffmpeg`, guaranteeing zero dropped frames and repeatable builds.
- **Project-local AI skills** (`.agents/skills/`):
  - **Reference & Cloning**: `rea-video` (4-layer breakdown), `reanimate` (frame-by-frame UI/3D/WebGL cloning)
  - **Code-Directed Films & 3D Camera**: `hyperframes`, `hyperframes-cli`, `hyperframes-registry` (~450 blocks including **3D & camera moves**), `lemo-opuscar` (code-directed film styles)
  - **Characters, Avatar & Visual Media**: `media-use` (avatars/characters, generated video, images, icons, cutouts, colour grades)
  - **Music & SFX Generation / Audio QA**: `earshot` (synthesize/build SFX from recipes & listen-verify mix), `real-sound` (soundtracks, cue lists, mixing, mastering), `media-use` (music & SFX), `shared/sfx-kit/` (320 CC0 WAVs)
  - **Shorts, Motion & Anti-Slop Polish**: `short-form-video`, `caption-animation`, `svg-animation`, `60fps-animation`, `design-taste-frontend`, `hallmark`, `remotion-*`
  - **Visual QA**: `video-qa-harness` (6-point frame inspection gate)

---

## Directory Structure

```text
short-video-factory/
├── README.md                  # This guide
├── AGENTS.example.md          # Shareable AI rulebook template (copy to AGENTS.md)
├── .gitignore                 # Ignores project-specific video folders & heavy renders
├── .agents/skills/            # Curated project-local video skills
├── shared/sfx-kit/            # 320 CC0 WAV sound effects + sounds.json sync metadata
├── sample/                    # Reference video + 4-layer rea-video breakdown & GUIDE.md
│   ├── Instagram.mp4
│   ├── VIDEO.md               # Layer 1 & 2 breakdown
│   ├── GUIDE.md               # Detailed style & compositing playbook
│   └── video/                 # Layer 3 timeline.md + Layer 4 shots/*.md
└── idea/                      # Canonical template for every new video
    ├── assets/                # Captured UI, SVG icons, VO (.mp3/.srt), SFX
    ├── temp/                  # HTML/CSS/JS source (HyperFrames/Remotion) + review PNGs
    └── output/                # ONLY final .mp4 deliverables (<idea-slug>-v1.mp4)
```

---

## Full Production Flow (End-to-End)

### 1. Reverse-Engineer Reference Style (`rea-video`)
- Place a reference video in `sample/` (or a new reference folder).
- Break it down using the **4-layer `rea-video` method** (without needing external heavy pipelines):
  - `VIDEO.md` (front matter `made_mix`, palette, typography, file map)
  - `video/timeline.md` (one-shot-per-line pacing table)
  - `video/shots/shot-XX.md` (per-shot visual, motion, and SFX cues)

### 2. Build Reusable Template (`templates/` — gitignored)
- Distill the `sample/` breakdown (or a proven video) into a reusable, data-driven template inside `templates/<template-name>/` (e.g., `spec.json` + `build.mjs` or parameterized HTML/CSS/GSAP scenes).
- Separate layout, pacing, camera moves, and transition grammar from per-video content so you can swap scripts, characters, 3D angles, UI captures, and audio across 10–30+ videos while keeping consistent quality and variety rules.
- `templates/` is gitignored so only `sample/` and `idea/` remain in the public repository.

### 3. Write Script & Storyboard (`<idea-slug>/<idea-slug>.md`)
- Mirror `idea/` into a new folder `<idea-slug>/` with `assets/`, `temp/`, `output/`.
- Structure into **6–8 beats (30–45s)** with a visual micro-event every `0.5–1.5s`.
- Generate Voiceover first (**Audio-First**) with `edge-tts`:
  ```powershell
  edge-tts --voice en-US-AndrewNeural --rate=+5% --file script.txt --write-media assets/vo.mp3 --write-subtitles assets/vo.srt
  ```
- Align shot `data-start` and `data-duration` to `assets/vo.srt` timestamps.

### 4. Collect & Generate Assets (UI Capture + Characters + 3D + Music/SFX)
- **Desktop Full-Resolution Capture Rule (Zero Downscale Blur)**:
  - **Never zoom `2x–2.6x` on downscaled full-page screenshots**: Browser Agent's default screenshot auto-resizes to max `1024px` (e.g., `1920×2200` → `894×1024px`).
  - **Preferred (Native `1920×1080+`)**: Use `npx hyperframes capture <url> --json` or Playwright/Headless Chrome with `viewport: { width: 1920, height: 1080 }` and `deviceScaleFactor: 2`.
  - **Browser Agent Alternative**: Set desktop viewport `>= 1920×1080` (preserve 2-column layout), then zoom browser (`150%–200%`) or capture **individual panels** separately so each `~1024px` PNG holds one crisp widget.
  - **Verification Gate**: Verify image dimensions on disk (`Width >= 1920px` full-screen, or `>= 1000px` per panel) before using in `temp/`.
- **Android 9:16 Mobile Capture**: Use [`RoutineMiku/apkstart`](https://github.com/RoutineMiku/apkstart) on Windows to run and capture native `9:16` vertical Android UI cleanly.
- **Characters, 3D & Camera Moves**: Generate avatars/characters and media with `media-use`, add 3D scenes/camera moves from `hyperframes-registry` or `reanimate`, or direct stylized code films with `lemo-opuscar`.
- **Music & SFX**: Generate or build custom SFX with `earshot`, source CC0 SFX from `shared/sfx-kit/` (`sounds.json` provides exact peak sync points) or Openverse (`https://api.openverse.org/v1/audio/`), and build/mix soundtracks with `real-sound` / `media-use`.

### 5. Build Video in `temp/` (CSS + HyperFrames / Remotion / Reanimate)
- Put all HTML, CSS, GSAP/JS, or Remotion source files inside `<idea-slug>/temp/` (instantiated from your `templates/` or built custom).
- Use CSS transitions, `clip-path` reveals, SVG path/candlestick simulations, and neo-brutalist frames (`border: 2.5px solid #1A1A1A; box-shadow: 6px 6px 0 #1A1A1A`) to composite dark UI captures seamlessly onto warm paper canvases (`#F4F2E8`).
- Give every `<audio>` tag a unique `id` and place SFX peaks **1 frame after** the visual beat.

### 6. Mandatory Visual QA Harness Loop (`.agents/skills/video-qa-harness`)
Before rendering the final MP4, follow `.agents/skills/video-qa-harness/SKILL.md`:
1. **Source Capture Check**: Inspect raw PNGs in `assets/` (no overflowing sparklines, no cramped responsive layouts).
2. Run `npx hyperframes check --json` (fix all runtime/layout/contrast errors).
3. Run `npx hyperframes snapshot --review` (plus contact sheets / `0.2s` strips on key transitions and zooms in `temp/review/`) and **visually inspect every frame**:
   - **Safe Area & Dwell Time**: Zero clipped titles (`80%` title-safe `108..972 × 192..1728`); hold text for `>= (letters ÷ 15 + 1.5) s` after animate-in.
   - **Zero Occlusion**: No candles, bars, gauge arcs, or callout badges covering labels or table headers.
   - **No Chart Overflow / Blank Frames**: Every SVG/sparkline stays inside its container (`overflow: hidden`); no blank frames in transitions.
   - **Tight Spotlight Zoom & Highlight**: Use a single `world → screen` coordinate source `(x, y, w, h)` for both the tight highlight box and `transform-origin`, and dim surrounding UI.
   - **Template Variety & Anti-Slop**: Apply `hallmark` & `design-taste-frontend`, and vary at least 4/6 dimensions (opening, structure, signature shot, camera move, transition, ending) across videos.
4. Fix all defects in one round → re-snapshot → re-inspect until 6/6 pass.

### 7. Render Final Deliverable to `output/`
- Export **only** the final MP4 into `<idea-slug>/output/` named with idea slug + version:
  ```powershell
  npx hyperframes render -o ../output/<idea-slug>-v1.mp4
  ```
- **Audio QA Harness**: Verify audio loudness (`-16` to `-14 LUFS`, `<= -1 dBTP`) with `npx hyperframes audio ../output/<idea-slug>-v1.mp4 --json`, and use `earshot` to inspect/verify SFX sync, clicks, masking, and mix balance.

---

## Prerequisites

- **Node.js** (18+) & `npx`
- **FFmpeg** on `PATH`
- **Python 3.10+** & `edge-tts` (`pip install edge-tts`)
