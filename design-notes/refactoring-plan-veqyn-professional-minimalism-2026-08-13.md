# Refactoring Plan - VEQYN Professional Minimalism

The goal is to move away from a generic "AI-generated" look towards a high-end, professional, and minimalist system optimization landing page. We will focus on centralization, refined typography, and subtle, high-quality visual elements.

## Proposed Changes

### 1. Visual Identity & Styling
- **Refine Glassmorphism**: Reduce border intensities and adjust backgrounds to be even more subtle.
- **Typography**: Focus on hierarchical clarity using `Inter` for content and `JetBrains Mono` strictly for technical metadata. Increase letter-spacing for a "premium" feel.
- **Color Palette**: Stick to the deep black and cyan, but use cyan more sparingly as an accent rather than a primary fill.
- **Centralization**: Adjust layouts to be more centered and balanced, avoiding cluttered grids.

### 2. Layout & Components
- **Hero Section**: Simplify the layout to a purely centered, high-impact heading with clear, spaced-out actions.
- **Modularization**: Break down the large `Index` component into smaller, functional components for better maintainability (SOLID).
- **Refined Animations**: Replace bouncy "float" animations with subtle fade-ins and parallax effects.
- **Clean Code**: Extract data constants (features, steps) into a separate configuration object.

### 3. Technical Refinement
- **Optimization**: Ensure the `Starfield` canvas is even more subtle (lower opacity, smaller particles).
- **Component Separation**: Move sub-components like `StatCounter`, `FeatureCard`, and `Starfield` to separate files if they grow, but for now, organize them cleanly within the route or a local components folder.

## Technical Details

### Style Updates (`src/styles.css`)
- Update `.glass` utility for more transparency and a softer edge.
- Adjust `tech-grid` to be less prominent.

### Component Logic (`src/routes/index.tsx`)
- Refactor the `Index` component into:
  - `Hero`
  - `Features`
  - `Process`
  - `Metrics`
  - `CallToAction`
- Use a `LAYOUT_CONFIG` object for text and data to make edits easier.
- Center the main navigation and content blocks.
