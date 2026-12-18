# Plan: Integrated Pricing Section (Neone Style)

Refactor the landing page to include a premium, glassmorphic pricing section inspired by the "Forma AI" reference image (image-7.png), following the existing midnight blue/indigo "Neone" theme.

## Visual Changes
- **Pricing Section Layout**: Center-aligned heading "Pricing" with large background typography.
- **Pricing Cards**: Three distinct tiers (Free, Standard, Pro) using the established `glass-thick` and `glass` styles.
- **Interaction**: Add a "Yearly" toggle switch with a smooth animated transition.
- **Card Accents**: Implement a glowing border effect for the "Pro" card, matching the luminescent blue arc of the hero.
- **Typography**: Match the clean, high-contrast look of the reference, using Inter and the project's secondary-foreground color for descriptions.
- **Buttons**: Use high-contrast white-on-black or primary-colored buttons for plan selection.

## Technical Details
- **Component**: Create a `PricingSection` functional component in `src/routes/index.tsx`.
- **Logic**: Use local state (`isYearly`) to toggle between monthly and yearly pricing values.
- **Animations**: Use `framer-motion` for the cards' entrance and the yearly toggle switch.
- **Styling**: Leverage existing Tailwind utilities (`glass`, `glass-thick`, `text-primary`) and add specific utility for the glowing card border if needed.
- **Data Structure**: Define a `PRICING_PLANS` constant to keep the component modular and clean.
