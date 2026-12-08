# Shot 03: Order Book Focus (`00:09.5–00:12.5`)

- **Role**: Zoom into L2 Order Book mechanics.
- **Voiceover**: *"Watch the best bid and the best ask."*
- **Visual Elements**:
  - Centered 3-column monospace table: `bid` (green cells: `500, 800, 1,100, 1,300`), price ladder (`100.03` down to `99.96`), `ask` (red cells: `1,200, 900, 700, 400`).
  - Rounded dark-green border box snaps onto `500 | 99.99` (best bid); rounded dark-red border box snaps onto `100.00 | 400` (best ask).
  - End of shot: Highlighted rows morph into standalone block units for Shot 04.
- **HyperFrames Notes**: Standard HTML `<table>` or CSS Grid with `border-radius` highlight overlays animated via GSAP `fromTo` scale/opacity.
