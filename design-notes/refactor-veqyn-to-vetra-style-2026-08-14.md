# Refactor VEQYN to Vetra Style

Apply the visual style from the reference image (image-4.png), shifting from the current purple/technical aesthetic to a more vibrant, premium "Vetra" inspired design.

## Proposed Changes

### Styling & Theme (`src/styles.css`)
- Update palette:
  - `--primary`: Orange (`#FF6B35`)
  - `--background`: Deep black (`#090A0F`)
  - Update gradients to use orange-to-transparent fades.
- Add "Horizon Glow" utility for the large arc effect behind the hero/dashboard.
- Refine `glass` utilities for higher transparency and subtle borders as seen in the mockup.

### Layout & Components (`src/routes/index.tsx`)
- **Navigation**:
  - Update branding to "Vetra" (or keep VEQYN with Vetra styling).
  - Add dropdown indicators to nav links ("Use cases", "Features").
  - Update "Access" button to a high-contrast orange "Get started" button.
- **Hero Section**:
  - Centralize text: "Accelerate Your Sales With AI" (adapted to VEQYN context).
  - Add "New version is out!" pill badge above the title.
  - Implement dual CTAs: "Watch Demo" (ghost) and "Get started for free" (primary orange).
- **Dashboard Preview**:
  - Replace the current "Video Window" with a more accurate dashboard representation showing sidebar navigation, search, and metric cards as seen in the image.
  - Place this dashboard partially overlapping the glowing horizon arc.
- **Background**:
  - Maintain the interactive network but fade it more into the background.
  - Add the subtle vertical line/grid texture from the reference.

## Technical Details
- Use `framer-motion` for the horizon glow animation and dashboard entrance.
- Keep the `InteractiveNetwork` but tune its parameters for a more subtle "stars" look.
- Update `SectionHeading` and other components to use the new orange accent color.
