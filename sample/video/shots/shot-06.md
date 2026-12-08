# Shot 06: Academic Proof — 50 Stocks (`00:21.5–00:24.5`)

- **Role**: Credibility & scale proof.
- **Voiceover**: *"Rama Cont proved it on 50 stocks."*
- **Visual Elements**:
  - Top centered rounded pill: `[ Rama Cont ]` in bold serif.
  - Center: 5 columns × 10 rows (50 total) of small rounded beige cards, each containing a miniature black+red sparkline chart.
  - Bottom label: `50 stocks` in monospace.
- **HyperFrames Notes**: Generate the 50 mini `<svg>` cards via JS loop; animate with `gsap.from(".stock-card", { scale: 0.7, opacity: 0, stagger: { amount: 1.2, from: "start" } })`.
