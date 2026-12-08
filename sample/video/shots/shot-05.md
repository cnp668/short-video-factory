# Shot 05: Cumulative 10s vs Price (`00:18.5–00:21.5`)

- **Role**: Show cumulative OFI tracking real price movement.
- **Voiceover**: *"Added up over 10 seconds, you will see that it follows the stock price."*
- **Visual Elements**:
  - Top: `[ OFI  +4 ]` pill with a circular `10 s` red-ring timer badge sweeping clockwise beside it.
  - Bottom: Dual-line SVG chart with `price` (solid black) and `OFI` (solid terracotta red) drawing synchronously from left to right, closely overlapping, with a vertical dashed tracking cursor.
- **HyperFrames Notes**: Synchronized `stroke-dashoffset` animation on both `<path>` elements + vertical cursor `x` tween.
