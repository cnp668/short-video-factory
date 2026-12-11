# Template Explanation (Terminal Explainer Style)

A data-driven **1080×1920 (9:16)** HyperFrames template derived from the Terminal Explainer style, upgraded with dedicated **explanation archetypes** (`ui-spotlight`, `flow-diagram`, `chart-sim`) and **English Edge-TTS** voiceover + auto-synced karaoke captions.

> Looking for the original Warm Paper + Candlestick style? See [`../template-trading/`](../template-trading/README.md).

---

## 10 Built-in Scene Archetypes

| Type | Best For | Key Props |
| :--- | :--- | :--- |
| `hero-stats` | Hook with 3 key metrics | `title`, `stats[{ label, value }]` |
| `ui-embed` | Full screenshot / demo window | `url`, `image`, `caption` |
| `ui-spotlight` | **Explainer**: Zoom + dim around exact UI region | `image`, `focusBox{ x, y, w, h }`, `caption` |
| `big-metric` | Single punchy stat + ASCII bar | `metric`, `bars`, `subtitle`, `note` |
| `split-compare` | Old way vs New way / Myth vs Reality | `title`, `left{ tag, title, body }`, `right{ tag, title, body }` |
| `terminal-cmd` | CLI command / code snippet typing | `title`, `command`, `note` |
| `checklist-roadmap` | 3-step workflow or feature ticks | `title`, `items[{ step, text }]` |
| `flow-diagram` | **Explainer**: Cause → Mechanism → Outcome | `title`, `nodes[{ badge, label, sub }]` |
| `bar-chart` | Comparative horizontal segmented bars | `title`, `caption`, `rows[{ label, segments }]` |
| `quote-cta` | Closing takeaway + action buttons | `quote`, `author`, `ctaTitle`, `ctaSub`, `buttons[]` |

---

## Quick Start (English Edge-TTS + HyperFrames)

1. **Generate English Voiceover & Subtitles** (inside your video folder):
   ```powershell
   edge-tts --voice en-US-AndrewNeural --rate=+5% --file script.txt --write-media assets/vo.mp3 --write-subtitles assets/vo.srt
   ```
2. **Create `spec.json`** (copy `spec.example.json` and edit `scenes[]` + timings aligned to `assets/vo.srt`).
3. **Build HyperFrames Project**:
   ```powershell
   node ../../templates/template-explanation/build.mjs --spec spec.json --out temp
   ```
   *(If `assets/vo.srt` exists, `build.mjs` automatically generates `temp/compositions/captions.html` with keyword highlighting.)*
4. **Verify & Render**:
   ```powershell
   cd temp
   npx hyperframes check --json
   npx hyperframes snapshot --review
   npx hyperframes render -o ../output/<video-slug>-v1.mp4
   ```
