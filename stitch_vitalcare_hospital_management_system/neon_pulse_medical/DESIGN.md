---
name: Neon Pulse Medical
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#bcc9cd'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#869397'
  outline-variant: '#3d494c'
  surface-tint: '#4cd7f6'
  primary: '#4cd7f6'
  on-primary: '#003640'
  primary-container: '#06b6d4'
  on-primary-container: '#00424f'
  inverse-primary: '#00687a'
  secondary: '#94de2d'
  on-secondary: '#1f3700'
  secondary-container: '#7ac100'
  on-secondary-container: '#2c4900'
  tertiary: '#ffb2b7'
  on-tertiary: '#67001b'
  tertiary-container: '#ff7f8b'
  on-tertiary-container: '#7d0023'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#acedff'
  primary-fixed-dim: '#4cd7f6'
  on-primary-fixed: '#001f26'
  on-primary-fixed-variant: '#004e5c'
  secondary-fixed: '#acf847'
  secondary-fixed-dim: '#91db2a'
  on-secondary-fixed: '#102000'
  on-secondary-fixed-variant: '#304f00'
  tertiary-fixed: '#ffdadb'
  tertiary-fixed-dim: '#ffb2b7'
  on-tertiary-fixed: '#40000d'
  on-tertiary-fixed-variant: '#92002a'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  h1:
    fontFamily: Space Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  h2:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  h3:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: 0em
  body-lg:
    fontFamily: Space Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: 0em
  body-md:
    fontFamily: Space Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: 0em
  label-caps:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: 0.1em
  mono-metric:
    fontFamily: Space Grotesk
    fontSize: 42px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: -0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  gutter: 20px
  container-max: 1440px
---

## Brand & Style

This design system is built for a high-intensity medical environment where critical data must be processed with speed and absolute clarity. The brand personality is clinical yet futuristic, merging the life-saving precision of medical science with the high-energy aesthetic of a cyberpunk cockpit. The goal is to evoke a sense of focused urgency and technological superiority, moving away from traditional "hospital blue" into a "Neon Pulse" dark mode.

The design style combines **Glassmorphism** with **Retro/Vaporwave** accents. It utilizes deep, layered charcoal surfaces to minimize eye strain during long shifts, while employing vibrant neon light-emissions to direct the user’s focus toward vital signs and actionable alerts. The interface feels like a living organism—pulsating with real-time data through subtle glows and sharp, technical typography.

## Colors

The palette is optimized for high-contrast visibility in low-light clinical settings. The foundation is built on deep charcoal backgrounds to create a sense of infinite depth.

- **Primary (Electric Cyan):** Reserved for active state transitions, primary buttons, and navigational focus.
- **Success (Lime Green):** Used for stable vitals, positive trends, and "System Ready" statuses.
- **Alert (Hot Pink):** Exclusively for critical patient warnings, tachycardia notifications, or system errors.
- **Surface Tiers:** Use #1E293B for cards and #334155 for interactive hover states to maintain a clear hierarchy against the #0F172A base.

## Typography

The design system utilizes **Space Grotesk** across all touchpoints to provide a technical, geometric feel that remains highly legible. 

- **Headlines:** Use tight tracking and bold weights to command attention.
- **Metrics:** For numerical data like heart rate or SpO2, use the "mono-metric" style. The geometric nature of Space Grotesk ensures that numbers do not shift horizontally as they fluctuate.
- **Labels:** Small caps with increased letter spacing should be used for axis labels on charts and metadata tags to provide a distinct visual "code" feel.

## Layout & Spacing

The layout follows a **fluid grid** logic with strict 4px increments. For a dashboard environment, information density is prioritized. 

- **Grid:** A 12-column system with 20px gutters. 
- **Modules:** Use "md" (16px) padding inside cards to maximize the data-to-ink ratio.
- **Grouping:** Use logical groupings with 40px (xl) vertical spacing between major dashboard sections (e.g., Patient Overview vs. Lab Results).

## Elevation & Depth

Depth is achieved through **Tonal Layers** and **Neon Outer Glows** rather than traditional drop shadows.

- **Base Layer:** #0F172A (The background).
- **Component Layer:** #1E293B with a 1px border of #334155.
- **Active State:** When a card or element is selected, the border should transition to the Primary Cyan and emit a subtle 8px blur (glow) of the same color.
- **Glass Effects:** Use `backdrop-filter: blur(12px)` with a 10% white tint for modal overlays to keep the dashboard context visible underneath.

## Shapes

The shape language is **Soft (0.25rem)** to maintain a disciplined, medical-grade structure while avoiding the harshness of absolute sharp corners.

- **Buttons & Inputs:** Use the standard 0.25rem (4px) radius.
- **Large Cards:** May use the `rounded-lg` (8px) for a slightly softer container feel.
- **Status Indicators:** Small circular pips (pill-shaped) should be used for "Live" status indicators to contrast against the mostly rectangular UI.

## Components

- **Buttons:** Primary buttons feature a solid Electric Cyan fill with black text. Secondary buttons are ghost-style with a Cyan border and a 10% Cyan hover fill. All buttons use a 2px outer glow on hover.
- **Glow Borders:** Interactive cards use a 1px border. When a metric is "Critical," the border pulses slowly in Hot Pink.
- **Charts:** Use thin 2px lines for telemetry. Areas under the line should have a subtle gradient fade (e.g., Cyan to Transparent).
- **Inputs:** Darker than the card background (#0F172A), with Electric Cyan focus rings. Placeholders are low-contrast grey-blue.
- **Alert Chips:** High-contrast capsules with Hot Pink backgrounds and white text, featuring a "breathing" animation (opacity oscillation) for critical warnings.
- **Metric Tiles:** Feature a large "mono-metric" value, a small sparkline, and a label-caps descriptor.