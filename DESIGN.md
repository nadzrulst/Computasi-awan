---
name: Capal Hosting Dashboard
colors:
  surface: "#f8f9fb"
  surface-dim: "#d9dadc"
  surface-bright: "#f8f9fb"
  surface-container-lowest: "#ffffff"
  surface-container-low: "#f2f4f6"
  surface-container: "#edeef0"
  surface-container-high: "#e7e8ea"
  surface-container-highest: "#e1e2e4"
  on-surface: "#191c1e"
  on-surface-variant: "#564336"
  inverse-surface: "#2e3132"
  inverse-on-surface: "#f0f1f3"
  outline: "#8a7264"
  outline-variant: "#ddc1b0"
  surface-tint: "#964900"
  primary: "#964900"
  on-primary: "#ffffff"
  primary-container: "#f58220"
  on-primary-container: "#5b2a00"
  inverse-primary: "#ffb786"
  secondary: "#555f6f"
  on-secondary: "#ffffff"
  secondary-container: "#d6e0f3"
  on-secondary-container: "#596373"
  tertiary: "#005ac2"
  on-tertiary: "#ffffff"
  tertiary-container: "#6e9fff"
  on-tertiary-container: "#003577"
  error: "#ba1a1a"
  on-error: "#ffffff"
  error-container: "#ffdad6"
  on-error-container: "#93000a"
  primary-fixed: "#ffdcc6"
  primary-fixed-dim: "#ffb786"
  on-primary-fixed: "#311300"
  on-primary-fixed-variant: "#723600"
  secondary-fixed: "#d9e3f6"
  secondary-fixed-dim: "#bdc7d9"
  on-secondary-fixed: "#121c2a"
  on-secondary-fixed-variant: "#3d4756"
  tertiary-fixed: "#d8e2ff"
  tertiary-fixed-dim: "#adc6ff"
  on-tertiary-fixed: "#001a42"
  on-tertiary-fixed-variant: "#004395"
  background: "#f8f9fb"
  on-background: "#191c1e"
  surface-variant: "#e1e2e4"
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: "700"
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: "700"
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: "600"
    lineHeight: 26px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: "600"
    lineHeight: 22px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: "400"
    lineHeight: 20px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: "400"
    lineHeight: 18px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: "400"
    lineHeight: 16px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: "500"
    lineHeight: 18px
    letterSpacing: 0.005em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: "600"
    lineHeight: 14px
    letterSpacing: 0.04em
  code-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: "500"
    lineHeight: 16px
    letterSpacing: 0em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 1.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system delivers a high-efficiency, corporate-modern web hosting control panel engineered for technical clarity, continuous operational awareness, and low cognitive overhead. The interface serves systems administrators, DevOps engineers, and digital agencies who manage infrastructure under time constraints.

Visual principles:

- **Operational Density**: Maximum data legibility per square inch without visual chaos. Information hierarchy prioritizes immediate status identification (server health, domain records, resource utilization, SSL states).
- **Corporate Precision**: Built on rigorous structural alignment, muted neutral canvas tiers, and razor-sharp separation lines rather than decorative flourishes.
- **Controlled Intentional Color**: The interface relies on a calm, off-white and cool grey armature, applying high-saturation brand orange and functional accents strictly to denote actions, focused states, and telemetry thresholds.

## Colors

The palette establishes an ergonomic, daylight-optimized environment centered around structured neutral surfaces, precise borders, and unambiguous signal indicators.

### Surfaces & Backgrounds

- **Surface Canvas (`#F6F7F9`)**: The global backdrop layer providing low-glare contrast behind elevated cards and panels.
- **Surface Sidebar (`#F9FAFB`)**: Structural primary navigation plane running full height.
- **Surface Card / Modal (`#FFFFFF`)**: Standard work surface for data grids, telemetry modules, and input configurations.
- **Nav Active Indicator (`#FDEEE2`)**: Soft orange-tinted container highlighting selected navigation items.

### Inks & Typography

- **Primary Ink (`#1F2937`)**: High-contrast slate charcoal for headings, table cell values, and active interface elements.
- **Secondary Ink (`#374151`)**: Balanced neutral for body copy, labels, and secondary actions.
- **Muted Ink (`#6B7280`)**: De-emphasized metadata, table headers, breadcrumbs, and timestamp records.
- **Icon Muted (`#4B5563`)**: Default inactive state for iconography across toolbars and navigation items.

### Borders & Dividers

- **Structural Divide (`#E5E7EB`)**: Layout separators, sidebar splitters, and top-tier mastheads.
- **Card Contour (`#EBECEF`)**: Subtle, crisp perimeter for cards, tables, and metric tiles.
- **Input Border (`#D1D5DB`)**: Resting state for text fields, selects, and controls.

### Accents & Category Telemetry

- **Brand Signature (`#F58220`)**: Primary CTAs, active tab underlines, and key configuration signals.
- **Amber (`#FFA000`)**: Resource warnings, pending DNS propagations, expiration notices.
- **Royal Blue (`#3B82F6`)**: Network bandwidth, traffic spikes, and informational notices.
- **Dark Blue (`#2563EB`)**: Database operations, cluster management, primary networking.
- **Teal (`#14B8A6`)**: Operational health (200 OK), active SSL, provisioned instances.
- **Violet (`#8B5CF6`)**: Cron jobs, serverless functions, background workers.

## Typography

The type hierarchy is powered by **Inter**, selected for its exceptional x-height clarity, neutral tracking, and distinct tabular numerals (`tnum`).

### Implementation Rules

- **Tabular Figures**: Always enable OpenType feature `'tnum'` on IP addresses, bandwidth stats, pricing, latency counters, and data tables to prevent horizontal jitter.
- **Section & Page Titles**: Restrict `headline-xl` to primary dashboard section headers. Keep line heights tight to maximize visible workspace above the fold.
- **Metadata and Table Headers**: Use `label-sm` with uppercase transformation and `0.04em` letter spacing for column headers, badge counters, and system parameter labels.
- **Monospace Elements**: While Inter serves all UI text, code snippets, SSH commands, and configuration keys should render with `code-sm` utilizing a neutral, compact monospaced fallback stack when raw code blocks are rendered.

## Layout & Spacing

The dashboard employs a fluid-responsive shell anchored by a permanent or collapsable sidebar navigation and a dedicated utility masthead.

### Layout Breakpoints

- **Desktop (1280px+)**:
  - Fixed sidebar: `240px` or `260px` width.
  - Main operational area: Fluid 12-column grid with `1rem` (16px) gutters and `1.5rem` (24px) canvas margins.
- **Tablet (768px - 1279px)**:
  - Collapsed icon-rail sidebar: `64px` width.
  - 8-column layout with `1rem` gutters and `1rem` outer canvas padding.
- **Mobile (< 768px)**:
  - Hidden off-canvas drawer navigation.
  - 4-column layout with `0.75rem` (12px) gutters and `1rem` (16px) margins. Metric cards stack vertically.

### Rhythm Principles

- Form control groupings, filter bars, and toolbar items use `space-sm` (8px) gaps.
- Internal card padding defaults to `space-lg` (16px) for compact data tables, extending to `space-xl` (24px) only on onboarding empty states or invoice detail views.
- Vertical space between discrete dashboard sections conforms to `space-xl` (24px).

## Elevation & Depth

Visual separation relies on structural boundaries and micro-elevations to preserve a clean, technical aesthetic.

### Depth Hierarchy

- **Canvas Base (Level 0)**: `#F6F7F9` background; no shadows, no borders.
- **Card & Container Layer (Level 1)**: White surface (`#FFFFFF`) framed by a crisp `1px solid #EBECEF` perimeter, reinforced by a micro ambient drop shadow: `0px 1px 3px rgba(0, 0, 0, 0.04)`.
- **Dropdowns & Popovers (Level 2)**: White surface bordered by `#E5E7EB` with a soft directional shadow: `0px 4px 12px rgba(0, 0, 0, 0.08)`.
- **Modals & Drawers (Level 3)**: Overlay surface with high-depth isolation: `0px 12px 32px rgba(0, 0, 0, 0.12)`, supported by an overlay scrim of `rgba(31, 41, 55, 0.40)`.

### Border Integrity

Every interactive container, data card, and table must maintain a continuous border. Shadows act as ambient grounding rather than spatial separators.

## Shapes

The interface balances compact structural geometry with subtle softness to avoid an aggressive utilitarian tone.

### Corner Radii

- **Form Controls & Buttons**: Strict `4px` corner radius (`rounded-sm`), delivering exact alignment across input-button groups.
- **Cards, Tables, and Metric Tiles**: Standard `6px` corner radius for an understated, modern enclosure.
- **Chips, Pills, and Badges**: Fully rounded (`9999px` or standard capsule) for clear semantic separation from square-edged cards and buttons.
- **Avatars & Status Dots**: Pure circle `50%` radius.

## Components

### Buttons

- **Primary Button**: Solid `#F58220` background, `#FFFFFF` text, `4px` corner radius, `36px` height for standard controls, `32px` for compact table actions. Hover: `#DD7318`. Active: `#C66512`.
- **Secondary Button**: `#FFFFFF` surface, `1px solid #D1D5DB`, `#374151` text. Hover: `#F9FAFB` with `#9CA3AF` border.
- **Destructive Button**: `#EF4444` background or borderless `#DC2626` text depending on severity level.
- **Icon Actions**: `32px × 32px` square with `4px` border radius, `#4B5563` resting icon color, hover fill `#F3F4F6`.

### Inputs & Form Fields

- **Standard Input**: Height `36px`, `4px` radius, `#FFFFFF` background, `1px solid #D1D5DB`. Typography set to `body-md` in `#1F2937`.
- **Focus State**: `1px solid #F58220` with a subtle focus glow ring: `0 0 0 2px rgba(245, 130, 32, 0.15)`.
- **Validation**: Error borders `#EF4444` with helper text in `body-sm`.

### Checkboxes & Radio Controls

- **Size**: `16px × 16px`. Checkbox has a `3px` corner radius; radio is circular.
- **Border**: `1px solid #D1D5DB`. Active state fills with `#F58220` featuring an embedded white icon check or center dot.

### Navigation Items

- **Resting**: `#374151` text, `#4B5563` icon, transparent background, `6px` radius.
- **Active State**: Background `#FDEEE2`, text `#1F2937` with bold weight (`label-md`), icon `#F58220`. Left indicator border: `3px solid #F58220` (optional pill format).

### Status Badges & Chips

- **Format**: Height `22px`, horizontal padding `8px`, font `label-sm`, capsule radius (`9999px`).
- **Telemetry Variants**:
  - _Active / Healthy_: Light teal background (`#CCFBF1`), text `#0F766E`.
  - _Warning / Degraded_: Light amber background (`#FEF3C7`), text `#B45309`.
  - _Critical / Stopped_: Light red background (`#FEE2E2`), text `#B91C1C`.
  - _Info / Staging_: Light blue background (`#DBEAFE`), text `#1D4ED8`.

### Cards & Data Tables

- **Cards**: Background `#FFFFFF`, border `1px solid #EBECEF`, radius `6px`, micro shadow `0px 1px 3px rgba(0, 0, 0, 0.04)`.
- **Table Headers**: Background `#F9FAFB`, text `#6B7280`, uppercase `label-sm`, bottom border `1px solid #E5E7EB`.
- **Table Rows**: Height `44px`, background `#FFFFFF`, bottom border `1px solid #F3F4F6`. Hover row state: `#F9FAFB`. Text aligned to `body-md`.

### Resource Usage Gauges (Hosting-Specific)

- **Bar Gauge Track**: Height `6px`, radius `9999px`, background `#E5E7EB`.
- **Bar Gauge Fill**: Linear transitions matching current capacity:
  - 0% - 75%: `#3B82F6` (Normal)
  - 76% - 89%: `#FFA000` (Warning)
  - 90% - 100%: `#EF4444` (Critical Threshold)
