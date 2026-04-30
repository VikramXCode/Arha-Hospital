---
name: Clinical Clarity
colors:
  surface: '#f9f9ff'
  surface-dim: '#cedbf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee9ff'
  surface-container-highest: '#d7e3fb'
  on-surface: '#101c2d'
  on-surface-variant: '#434654'
  inverse-surface: '#253143'
  inverse-on-surface: '#ebf1ff'
  outline: '#737685'
  outline-variant: '#c3c6d6'
  surface-tint: '#0c56d0'
  primary: '#003d9b'
  on-primary: '#ffffff'
  primary-container: '#0052cc'
  on-primary-container: '#c4d2ff'
  inverse-primary: '#b2c5ff'
  secondary: '#5d5f5f'
  on-secondary: '#ffffff'
  secondary-container: '#dfe0e0'
  on-secondary-container: '#616363'
  tertiary: '#414446'
  on-tertiary: '#ffffff'
  tertiary-container: '#595b5d'
  on-tertiary-container: '#d2d3d5'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2ff'
  primary-fixed-dim: '#b2c5ff'
  on-primary-fixed: '#001848'
  on-primary-fixed-variant: '#0040a2'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c7'
  on-secondary-fixed: '#1a1c1c'
  on-secondary-fixed-variant: '#454747'
  tertiary-fixed: '#e1e2e4'
  tertiary-fixed-dim: '#c5c6c8'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#f9f9ff'
  on-background: '#101c2d'
  surface-variant: '#d7e3fb'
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
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  h3:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.2'
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  container-margin: 16px
  gutter: 16px
---

## Brand & Style

The brand personality of the design system is anchored in reliability, clinical precision, and patient-centric empathy. It targets a diverse audience ranging from medical professionals requiring rapid data density to patients seeking reassurance and ease of use during high-stress interactions.

The visual style follows a **Corporate / Modern** movement with a heavy emphasis on **Minimalism**. By prioritizing generous whitespace and a restricted color palette, the interface reduces cognitive load and directs focus toward critical health information. The aesthetic evokes a sense of "digital hygiene"—clean, organized, and transparent—fostering trust through structured clarity and accessible interactions.

## Colors

The color palette is built on a foundation of "Trustworthy Blue" to signify authority and calm. 

- **Primary (#0052CC):** Used for primary actions, active states, and brand-critical identifiers.
- **Secondary (#FFFFFF):** The dominant surface color to maintain a "Crisp White" clinical feel.
- **Surface/Accent (#F4F5F7):** A soft gray utilized for background scaffolding, subtle borders, and secondary button backgrounds to prevent visual fatigue.
- **Neutral (#6B778C):** Used for secondary text and icons to ensure high legibility while maintaining a soft hierarchy against the primary blue.

Accessibility is paramount; all text-on-background combinations must meet WCAG AA standards.

## Typography

This design system utilizes **Inter** for all typographic needs. Its tall x-height and geometric clarity make it exceptionally legible for medical charts and mobile readability. 

Headlines utilize tighter tracking and heavier weights to provide a sense of structure. Body text is optimized for long-form reading with a generous line height (1.5x - 1.6x) to ensure patients can easily digest medical instructions. Labels are set with increased weight to distinguish them from data values in dense forms.

## Layout & Spacing

The design system employs a **Fluid Grid** model optimized for mobile-first responsiveness. On mobile devices, a 4-column grid is used with 16px side margins. As the screen scales to desktop, it transitions to a 12-column grid.

The spacing rhythm is based on a **4px baseline shift**, ensuring all components align to a mathematical scale. Generous whitespace (using 'xl' and 'lg' tokens) is mandatory between logical sections to prevent the UI from feeling cluttered, which is vital for maintaining a "clean" medical atmosphere.

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and **Tonal Layers**. Rather than using harsh black shadows, this design system uses extra-diffused shadows with a slight blue tint (e.g., `rgba(0, 82, 204, 0.08)`) to maintain the brand color harmony.

- **Level 0 (Flat):** Backgrounds and decorative containers.
- **Level 1 (Soft):** Cards and interactive elements, using a subtle 4px blur to indicate "pressable" surfaces.
- **Level 2 (Lifted):** Floating action buttons, modals, and dropdowns, using an 12px-16px blur to separate the element from the page context.

The use of "soft gray" borders (#F4F5F7) provides structural definition without adding the visual weight of shadows in dense data environments.

## Shapes

The shape language is "Softly Geometric." 

- **Cards:** Utilize a 12px radius (`rounded-lg`) to create a friendly, approachable container for patient information.
- **Buttons and Inputs:** Utilize an 8px radius (`rounded-md`) to maintain a professional, slightly more structured feel for functional elements.
- **Badges/Chips:** Utilize fully rounded (pill-shaped) corners to distinguish them from buttons and indicate status or categories.

## Components

### Buttons
Primary buttons use the Trustworthy Blue background with White text. Secondary buttons use a Soft Gray background with Blue text. All buttons have an 8px radius and a minimum height of 48px for mobile touch targets.

### Cards
Cards are the primary container for information. They feature a White background, a 12px radius, and a Level 1 ambient shadow. Internal padding should never be less than 16px (md spacing).

### Input Fields
Inputs use a White background with a 1px border (#F4F5F7). On focus, the border transitions to Primary Blue (#0052CC) with a subtle glow. Labels should always be visible above the input, never hidden as placeholders.

### Chips & Tags
Used for medical categories or status (e.g., "Confirmed," "Urgent"). These are pill-shaped with a light tint of the status color to ensure they don't compete with primary actions.

### Lists
Patient records and schedules are displayed in "clean lists" with dividers using the Soft Gray accent. Each list item features high-contrast typography for the title and Neutral Blue-Gray for metadata.

### Additional Medical Components
- **Health Indicators:** Circular progress rings for vitals.
- **Appointment Blocks:** Vertical-timeline style components with high-contrast time markers.