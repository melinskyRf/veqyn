# Plan: Add Premium Site Loader to VEQYN

Implement a high-end, glassmorphic loading screen for VEQYN that appears before the main content hydrates. The loader will feature a glowing logo, technical progress indicators, and smooth transitions that align with the site's midnight blue and primary indigo aesthetic.

## User Review Required

> [!IMPORTANT]
> The loader will show for a minimum of 2.5 seconds to ensure the premium animations are visible and the 3D background components are fully initialized.

## Proposed Changes

### Styles
- Add `@utility loader-pulse` for the central logo glow.
- Define a new `@keyframes scanline` for a technical "scanning" effect during load.
- Add `loading-blur` utility to transition from the loader to the main content.

### Components
- Create a `SiteLoader` component in `src/routes/index.tsx` containing:
    - A central `Sparkles` icon with a circular pulsing aura.
    - Animated percentage counter (0-100%).
    - "System Initializing..." technical text.
    - Background particle effects mirroring the site's `InteractiveNetwork`.

### Layout
- Wrap the main `Index` content in a `Presence` wrapper to handle the entrance transition.
- Use `useEffect` to manage the `isLoading` state, waiting for both a timer and the `spline-viewer` to be ready.

## Technical Details
- **State Management**: Local `isLoading` state in the `Index` component.
- **Animation**: `framer-motion` for the full-screen fade-out and content reveal.
- **Visuals**: Primary color `#8EA4FF` (indigo) accents on a `#02040C` (midnight black) background.
- **Performance**: The loader will prevent the "flash of unstyled content" (FOUC) while heavy assets like the Spline 3D scene are loading in the background.
