---
name: Zen Glass
colors:
  surface: '#faf8ff'
  surface-dim: '#d9d9e5'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3fe'
  surface-container: '#ededf9'
  surface-container-high: '#e7e7f3'
  surface-container-highest: '#e1e2ed'
  on-surface: '#191b23'
  on-surface-variant: '#434655'
  inverse-surface: '#2e3039'
  inverse-on-surface: '#f0f0fb'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#006686'
  on-secondary: '#ffffff'
  secondary-container: '#7ed4fd'
  on-secondary-container: '#005b78'
  tertiary: '#943700'
  on-tertiary: '#ffffff'
  tertiary-container: '#bc4800'
  on-tertiary-container: '#ffede6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#c0e8ff'
  secondary-fixed-dim: '#7bd1fa'
  on-secondary-fixed: '#001e2b'
  on-secondary-fixed-variant: '#004d66'
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#ffb596'
  on-tertiary-fixed: '#360f00'
  on-tertiary-fixed-variant: '#7d2d00'
  background: '#faf8ff'
  on-background: '#191b23'
  surface-variant: '#e1e2ed'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '300'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '400'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '300'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.1em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 40px
  gutter: 24px
  margin-sm: 16px
  margin-md: 32px
  margin-lg: 64px
---

## Brand & Style

This design system is anchored in the "Zen Glass" philosophy—a visual language that prioritizes cognitive clarity, transparency, and high-end minimalism. It evokes a sense of tranquility and precision, targeting professional users who value a distraction-free, premium environment. 

The aesthetic is a hybrid of **Glassmorphism** and **Minimalism**. It relies on the interplay of light and refraction rather than heavy shadows or solid fills. Every element should feel as though it is floating in a pressurized, ethereal space. The emotional response is one of calm confidence and technological sophistication. Use whitespace aggressively to allow the glass effects to breathe against the soft gradient background.

## Colors

The palette is centered around a sophisticated **Cobalt Blue**, used sparingly for primary actions and brand presence. The canvas is not a flat color but a soft, light-blue-to-white gradient that provides the necessary depth for glass elements to refract.

Transparency is a functional color here. Surfaces use varying degrees of white opacity (40-60%) to create the frosted effect. Borders are almost exclusively semi-transparent white, acting as "light-catching edges" rather than structural dividers. Secondary colors are kept within the cool spectrum to maintain the monochromatic "Zen" atmosphere.

## Typography

This design system utilizes **Inter** for its systematic clarity and modern neutral profile. To achieve the "airy" feel, lean heavily on lighter weights (300 and 400) even for large headings. 

Type scale is generous with ample line heights to prevent visual crowding. Headlines should use a slight negative letter-spacing to feel more "custom," while labels use increased letter-spacing and uppercase styling to provide a technical, high-end feel. Text color should remain dark slate (#1E293B) to ensure accessibility against semi-transparent backgrounds.

## Layout & Spacing

The layout follows a **fluid grid** model with significant breathing room. Use a 12-column system for desktop, but prioritize the "Safe Center"—avoiding edge-to-edge content to maintain the floating glass aesthetic.

Spacing rhythm is based on an 8px scale. Layouts should favor larger increments (32px, 64px) for vertical rhythm to emphasize the minimalist intent. Content containers should have wide internal padding (40px+) to ensure that text never feels crowded against the glass edges.

## Elevation & Depth

Hierarchy is established through **Backdrop Blur** and **Tonal Stacking** rather than traditional shadows.

1.  **Level 0 (Background):** Soft light-blue/white gradient.
2.  **Level 1 (Main Surfaces):** `backdrop-blur: 20px` with a 40% white fill and a 1px solid white border at 60% opacity.
3.  **Level 2 (Floating Elements/Modals):** `backdrop-blur: 40px` with a 2% black shadow, diffused 30px to create a soft "lift" without appearing heavy.

Shadows must be "ambient"—extremely low opacity, highly diffused, and ideally tinted with a hint of the primary cobalt blue to feel integrated into the environment. Avoid harsh offsets; shadows should grow evenly from the center.

## Shapes

The shape language is consistently **Rounded**. The standard radius is 0.5rem (8px), but for primary containers and "Zen" cards, use the `rounded-xl` (24px) setting. This generous curvature complements the soft nature of the frosted glass and prevents the interface from feeling "sharp" or "aggressive." Buttons and interactive chips should feel tactile and smooth, like polished pebbles.

## Components

### Buttons
Primary buttons use the solid **Cobalt Blue** (#2563EB) with white text. Secondary buttons are "Glass Buttons": a 1px white border, semi-transparent background, and `backdrop-blur: 10px`. On hover, the glass opacity should increase slightly to signify interactivity.

### Cards & Containers
Cards are the hero of this design system. They must always feature `backdrop-filter: blur(20px)` and a thin, high-contrast white border on the top and left edges to simulate light hitting glass. Internal padding must be generous.

### Input Fields
Inputs are minimalist: a simple bottom border or a very subtle glass inset. When focused, the border transitions to Cobalt Blue with a soft blue outer glow. Avoid solid white backgrounds for fields; keep them translucent.

### Chips & Tags
Small, highly-rounded (pill-shaped) elements with a subtle glass fill. Use these for categorization or status indicators, keeping the typography in the `label-caps` style for precision.

### Navigation
The navigation bar should be a "Floating Glass Dock"—a centered, frosted container with a high blur radius, detached from the top of the viewport to emphasize the floating nature of the design system.