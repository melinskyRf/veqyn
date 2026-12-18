# Plan: VEQYN Professional Landing Page

Implement a cutting-edge landing page for VEQYN, a system optimization and performance management app, following the provided brand identity and strict color palette.

## Design System Update
- Update `src/styles.css` with VEQYN's strict dark theme and cyan accents.
- Add utility for starfield/particle background.
- Configure modern sans-serif fonts.

## Components & Structure
- **Layout**: Dark background, high contrast ice-white text, cyan glowing accents.
- **Background**: Continuous starfield/particle animation overlaying a subtle tech grid.
- **Hero Section**: 
    - Animated starfield.
    - Floating 3D/animated dashboard graphic.
    - CTAs with cyan glow effects.
- **Features Section**:
    - 6 glassmorphic feature cards in a 3x2 grid.
    - Hover effects: lift, border glow, intensified cyan icons.
- **Dashboard Preview**: 
    - Carousel showing system stats and performance graphs.
- **How It Works**: 
    - 4-step timeline with technical icons.
- **Metrics**: 
    - Animated counters for performance stats.
- **Footer**: 
    - Multi-link structure with live "Online" status indicator.

## Technical Details
- **Framework**: TanStack Start (React 19).
- **Styling**: Tailwind CSS v4.
- **Animations**: Framer Motion for scroll reveals, hover states, and background particles.
- **Icons**: Lucide React.
- **Interactions**: Glassmorphism (backdrop-blur), micro-interactions on buttons/cards.

## User Experience
- Mobile-first responsive design.
- Smooth scrolling and staggered entrance animations.
- Clear performance-focused visual hierarchy.
