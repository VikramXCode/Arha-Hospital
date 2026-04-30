---
name: Bento Logic
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#464555'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#87165b'
  on-tertiary: '#ffffff'
  tertiary-container: '#a63274'
  on-tertiary-container: '#ffcee2'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffd8e7'
  tertiary-fixed-dim: '#ffafd3'
  on-tertiary-fixed: '#3d0026'
  on-tertiary-fixed-variant: '#85145a'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '500'
    lineHeight: '1.6'
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-bold:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '700'
    lineHeight: '1.2'
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.2'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  gutter: 24px
  margin: 40px
  card-padding: 32px
  stack-gap: 16px
---

## Brand & Style

This design system is built on the philosophy of "Information Architecture as Art." It leverages a high-end **Bento Box** aesthetic—a modular, card-based layout that prioritizes organization, clarity, and visual delight. The personality is approachable yet authoritative, combining the structured precision of a productivity tool with the playful warmth of a lifestyle app.

The style is a hybrid of **Modern Corporate** and **Minimalism**, utilizing generous whitespace and a strict grid to maintain order, while employing soft pastel accents and bold typography to inject character. The emotional response should be one of "calm productivity"—users should feel that their data is perfectly contained, curated, and easy to digest.

## Colors

The color palette is anchored by a high-contrast **Indigo** primary, used for critical actions and brand moments. The background is a crisp, cool **Off-White**, providing a sophisticated canvas for the card modules.

The defining characteristic of this design system is the use of **Muted Pastel Accents**. These are not used for buttons, but rather as subtle background washes for specific Bento cards to categorize content or provide visual rhythm. Every card should either be pure white or one of the four defined pastel shades (Mint, Peach, Lavender, Sky) to maintain a soft, non-fatiguing user experience.

## Typography

This design system exclusively uses **Plus Jakarta Sans** to maintain a friendly, modern, and cohesive voice. The type hierarchy relies on significant weight contrast rather than just size. 

Headlines should be set with tight letter-spacing and heavy weights (Bold or ExtraBold) to create a "blocky" feel that complements the card-based layout. Body text is kept spacious with a 1.5x or 1.6x line height to ensure readability within smaller modular containers. Use the "Label-Bold" style for category tags or small headers within cards to provide a clear entry point for the eye.

## Layout & Spacing

The layout follows a **Strict Bento Grid** model. This is a 12-column fluid grid where content is housed in cards that span specific column counts (typically 3, 4, 6, or 12). 

A standard 24px gutter is mandatory between all cards to create the "aisle" effect characteristic of the Bento style. Internal card padding is generous (32px) to ensure content never feels cramped against the card boundaries. Vertical rhythm is managed via an 8px base unit, with most component gaps defaulting to 16px (2 units). Large sections should be separated by 80px to allow the design to breathe.

## Elevation & Depth

This design system uses **Tonal Layers** combined with **Ambient Shadows** to create a sense of organized depth.

1.  **Level 0 (Background):** The #F8FAFC canvas.
2.  **Level 1 (Cards):** Pure white or pastel-colored cards. These use a very soft, diffused shadow (0px 4px 20px rgba(0, 0, 0, 0.04)) and a thin 1px border (#E2E8F0) to define their edges.
3.  **Level 2 (Interactive/Floating):** Elements like tooltips or active dropdowns use a more pronounced shadow (0px 10px 30px rgba(79, 70, 229, 0.08)) to indicate they are floating above the grid.

Avoid heavy blacks or harsh offsets; the depth should feel like light catching the edge of a physical tray.

## Shapes

The shape language is defined by **large, friendly radii**. Cards use the `rounded-xl` (1.5rem / 24px) setting to reinforce the approachable "Bento" feel. 

Smaller UI elements like buttons and input fields should follow suit with `rounded-lg` (1rem / 16px) corners. This consistency in curvature ensures that even complex layouts feel unified and soft. Avoid sharp corners entirely, as they conflict with the "friendly" brand pillar. Icons should also feature rounded terminals and corners to match the container language.

## Components

### Cards (The Core)
The fundamental unit of this design system. Cards should have a 1px border and a subtle shadow. Use the pastel background palette to differentiate card types (e.g., Lavender for "Metrics", Mint for "Success States").

### Buttons
Primary buttons are solid Indigo (#4F46E5) with white text, featuring 16px rounded corners. Secondary buttons should be ghost-style with an Indigo border or a light Indigo tint.

### Icons
Use large (24px to 32px), thick-stroke illustrative icons. Icons should be "playful professional"—meaning they use simple geometric shapes but maintain a clean, single-color Indigo or Charcoal execution.

### Chips & Tags
Chips are pill-shaped with 12px font sizes. They should use a slightly darker shade of the card's background color to ensure they remain legible but integrated.

### Input Fields
Inputs feature a subtle off-white fill and a 1px border that shifts to Indigo on focus. The corner radius must match the buttons (16px) for a cohesive interactive set.

### Progress Bars
Use thick, rounded tracks (8px height) with the Indigo primary color for the fill and a muted version of the accent color for the track background.