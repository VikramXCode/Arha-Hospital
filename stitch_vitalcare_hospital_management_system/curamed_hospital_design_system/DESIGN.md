---
name: CuraMed Hospital Design System
colors:
  surface: '#faf8ff'
  surface-dim: '#d9d9e4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3fd'
  surface-container: '#ededf8'
  surface-container-high: '#e7e7f2'
  surface-container-highest: '#e1e2ec'
  on-surface: '#191b23'
  on-surface-variant: '#434654'
  inverse-surface: '#2e3038'
  inverse-on-surface: '#f0f0fb'
  outline: '#737685'
  outline-variant: '#c3c6d6'
  surface-tint: '#0c56d0'
  primary: '#003d9b'
  on-primary: '#ffffff'
  primary-container: '#0052cc'
  on-primary-container: '#c4d2ff'
  inverse-primary: '#b2c5ff'
  secondary: '#5c5f60'
  on-secondary: '#ffffff'
  secondary-container: '#dee0e2'
  on-secondary-container: '#606365'
  tertiary: '#7b2600'
  on-tertiary: '#ffffff'
  tertiary-container: '#a33500'
  on-tertiary-container: '#ffc6b2'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2ff'
  primary-fixed-dim: '#b2c5ff'
  on-primary-fixed: '#001848'
  on-primary-fixed-variant: '#0040a2'
  secondary-fixed: '#e1e2e4'
  secondary-fixed-dim: '#c5c6c8'
  on-secondary-fixed: '#191c1e'
  on-secondary-fixed-variant: '#444749'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#ffb59b'
  on-tertiary-fixed: '#380d00'
  on-tertiary-fixed-variant: '#812800'
  background: '#faf8ff'
  on-background: '#191b23'
  surface-variant: '#e1e2ec'
  primary-deep: '#0747A6'
  primary-tint: '#DEEBFF'
  bg-main: '#F4F5F7'
  border-gray: '#DFE1E6'
  status-pending: '#FFAB00'
  status-success: '#36B37E'
  status-error: '#FF5630'
  text-heading: '#172B4D'
  text-body: '#42526E'
  text-caption: '#6B778C'
typography:
  h1:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  h2:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  h3:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.4'
    letterSpacing: 0.01em
  button:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 32px
  xl: 48px
  sidebar-width: 260px
  gutter: 24px
---

# Hospital Management System Design System

## Brand Identity
- **Name:** CuraMed
- **Core Values:** Professionalism, Trust, Efficiency, Clarity
- **Visual Style:** Clean, Modern, Medical, Minimalist

## Color Palette
- **Primary (Blue):** #0052CC (Primary Blue), #0747A6 (Deep Blue), #DEEBFF (Light Blue Tint)
- **Secondary (White/Gray):** #FFFFFF (White), #F4F5F7 (Light Background), #DFE1E6 (Border Gray)
- **Accent (Status):**
  - Pending: #FFAB00 (Amber/Yellow)
  - Confirmed/In Progress: #0052CC (Primary Blue)
  - Completed: #36B37E (Green)
  - Error/Urgent: #FF5630 (Red)

## Typography
- **Primary Font:** 'Inter', sans-serif (Clean, highly legible)
- **Headings:** Bold, dark blue (#172B4D)
- **Body:** Regular, dark gray (#42526E)
- **Small Text/Captions:** #6B778C

## Components & Elements
- **Cards:** White background, soft shadows (0 4px 12px rgba(0,0,0,0.05)), rounded corners (12px).
- **Buttons:**
  - Primary: Solid blue, white text, 8px border-radius.
  - Secondary: Light blue background, blue text.
  - Large, clear touch/click targets.
- **Forms:** Clean input fields with 8px border-radius, clear labels, focused states using primary blue.
- **Tables:** Minimalist, plenty of whitespace, subtle row dividers.
- **Badges:** Rounded, background color based on status with high contrast text.
- **Icons:** Thin line icons (e.g., Lucide or Feather style) for a modern look.

## Layout
- **Structure:** Left sidebar navigation (collapsed on mobile), Top bar with user profile and notifications, Main content area with grid-based card layout.
- **Spacing:** Generous whitespace (16px, 24px, 32px increments) to avoid clutter.
