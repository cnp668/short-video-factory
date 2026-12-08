# Shot 04: Mechanics — Bid/Ask Stack & Flip (`00:12.5–00:18.5`)

- **Role**: Visual explanation of additions (`+`) and cancellations (`-`).
- **Voiceover**: *"New buy orders join the bid, plus. Bids get cancelled or hit, minus. Flip it for the ask."*
- **Visual Elements**:
  - Top pill badge: `[ OFI  0 ]` → updates dynamically to `+2` (green) and back.
  - Two vertical stacks of rounded horizontal bars: `best bid` (green, left) and `best ask` (red, right).
  - Addition: Green bar drops from above onto `best bid` stack; floating `+2` pops up.
  - Cancellation: Top green bar turns dashed outline and fades out.
  - Flip: `best ask` and `best bid` columns smoothly swap horizontal X positions.
- **HyperFrames Notes**: Flexbox `flex-direction: column-reverse` stacks + GSAP `y` drop with `bounce.out` / `power3.out` and `x` swap.
