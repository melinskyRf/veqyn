# Plan: Liquid Glass Video Interaction

Implement a high-end "Liquid Glass" pulse and zoom interaction when clicking on the carousel videos, featuring dynamic technical UI elements that "reveal" upon selection.

## Proposed Changes

### Styling
- Add a `@utility liquid-pulse` in `src/styles.css` using `radial-gradient` and blur to simulate a glass distortion wave.
- Create `@utility reveal-text` for a sophisticated staggered character animation.
- Add `z-50` and `z-60` layers for the "popped" video state.

### React Components (`src/routes/index.tsx`)
- **State Enhancement**: Add `isSelected` to track when the active video is clicked for detailed view.
- **Interaction Logic**:
  - When the active video is clicked, trigger a "pulse forward" (scale up, increase brightness).
  - Reveal technical "Liquid Glass" widgets:
    - Floating performance stats (FPS, Latency, CPU Load).
    - A technical "Scan" animation moving across the video.
    - Expanded description with a glass-morphic background.
- **Visual Effects**:
  - Use `framer-motion`'s `LayoutGroup` to smoothly transition between the carousel and the "selected" focused state.
  - Implement a backdrop blur overlay that darkens the background when a video is "pulsed forward".

## Technical Details
- **Framer Motion**: Use `layout` prop for shared element transitions between the carousel card and the focused view.
- **CSS Filters**: Combine `backdrop-filter: blur()` with `mask-image` for the liquid glass effect.
- **Performance**: Ensure video textures remain smooth during scaling using `will-change: transform`.

## User Review Required
- Should the video continue playing while zoomed, or should it show a "detail" view? (I will assume continue playing for immersion).
- The "Liquid Glass" theme uses semi-transparent blobs and high-refraction borders; confirming this matches your vision.
