# Plan: 3D Video Carousel for VEQYN

Implement a premium 3D carousel for the video presentation section, replacing the single static video with an interactive, layered carousel featuring three videos.

## User Interface

- **3D Carousel Component**:
  - Center video: Active, fully visible, and focused.
  - Side videos: Positioned behind the center, slightly rotated and scaled down to create depth.
  - Interactive: Clicking a side video brings it to the front, rotating the others.
- **Visual Style**:
  - High-end glassmorphism borders and reflections on each video card.
  - Smooth transitions using Framer Motion 3D and React Three Fiber.
  - "Teaser" effects (blur and brightness) preserved for non-active videos.
- **YouTube CTA**: Integrated below the carousel for the currently active video.

## Technical Details

- **Libraries**: `three`, `@react-three/fiber`, `@react-three/drei`, `framer-motion-3d`.
- **Component Structure**:
  - `VideoCarousel`: Main wrapper managing the active index state.
  - `VideoCard`: Individual 3D element rendering the video stream onto a plane.
- **Responsiveness**: The carousel will scale and adjust its depth based on the viewport width.

## Changes

- **src/routes/index.tsx**:
  - Remove `DashboardPreview` single-video logic.
  - Add `VideoCarousel` component.
  - Update `Index` to render the new carousel section.
  - Add additional technical video sources for the carousel items.
- **src/styles.css**:
  - Add specific utilities for the 3D container if needed.
