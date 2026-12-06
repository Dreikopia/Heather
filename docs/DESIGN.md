---
version: alpha
name: Heather Station
description: A calm meteorological instrument panel. Neutral chrome, heather-mauve interaction, and color reserved for weather data.
colors:
    canvas: '#F2F4F1'
    surface: '#FFFFFF'
    surface-sunken: '#E9ECE7'
    ink: '#14181A'
    ink-muted: '#5B6467'
    border: '#D9DDD7'
    primary: '#6A5683'
    on-primary: '#FFFFFF'
    destructive: '#B3261E'
    on-destructive: '#FFFFFF'
    chart-thermal: '#B5541F'
    chart-water: '#2E6E8E'
    chart-air: '#4A6B54'
    chart-sky: '#7A8794'
    chart-uv: '#A8842B'
typography:
    display-xl:
        fontFamily: Instrument Sans
        fontSize: 56px
        fontWeight: 500
        lineHeight: 1.0
        letterSpacing: '-0.03em'
    headline-lg:
        fontFamily: Instrument Sans
        fontSize: 28px
        fontWeight: 600
        lineHeight: 1.15
        letterSpacing: '-0.02em'
    headline-md:
        fontFamily: Instrument Sans
        fontSize: 20px
        fontWeight: 600
        lineHeight: 1.25
        letterSpacing: '-0.01em'
    body-md:
        fontFamily: Instrument Sans
        fontSize: 15px
        fontWeight: 400
        lineHeight: 1.6
    body-sm:
        fontFamily: Instrument Sans
        fontSize: 13px
        fontWeight: 400
        lineHeight: 1.5
    label-md:
        fontFamily: Instrument Sans
        fontSize: 12px
        fontWeight: 500
        lineHeight: 1.2
        letterSpacing: '0.01em'
    data-xl:
        fontFamily: ui-monospace, Cascadia Mono, SF Mono, Roboto Mono, monospace
        fontSize: 64px
        fontWeight: 500
        lineHeight: 1.0
        letterSpacing: '-0.02em'
        fontFeature: tnum
    data-md:
        fontFamily: ui-monospace, Cascadia Mono, SF Mono, Roboto Mono, monospace
        fontSize: 14px
        fontWeight: 500
        lineHeight: 1.4
        fontFeature: tnum
    data-sm:
        fontFamily: ui-monospace, Cascadia Mono, SF Mono, Roboto Mono, monospace
        fontSize: 11px
        fontWeight: 500
        lineHeight: 1.2
        fontFeature: tnum
rounded:
    sm: 4px
    md: 8px
    lg: 12px
    full: 999px
spacing:
    2xs: 4px
    xs: 8px
    sm: 12px
    md: 16px
    lg: 24px
    xl: 32px
    2xl: 48px
    3xl: 64px
components:
    header:
        backgroundColor: '{colors.canvas}'
        textColor: '{colors.ink}'
        height: 64px
    button-primary:
        backgroundColor: '{colors.primary}'
        textColor: '{colors.on-primary}'
        rounded: '{rounded.sm}'
        padding: 10px
        height: 36px
    button-secondary:
        backgroundColor: '{colors.surface}'
        textColor: '{colors.ink}'
        rounded: '{rounded.sm}'
        padding: 10px
        height: 36px
    button-ghost:
        backgroundColor: '{colors.canvas}'
        textColor: '{colors.primary}'
        rounded: '{rounded.sm}'
        padding: 10px
        height: 36px
    button-destructive:
        backgroundColor: '{colors.destructive}'
        textColor: '{colors.on-destructive}'
        rounded: '{rounded.sm}'
        padding: 10px
        height: 36px
    input:
        backgroundColor: '{colors.surface}'
        textColor: '{colors.ink}'
        rounded: '{rounded.sm}'
        padding: 10px
        height: 36px
    panel:
        backgroundColor: '{colors.surface}'
        textColor: '{colors.ink}'
        rounded: '{rounded.lg}'
        padding: 16px
    metric-tile:
        backgroundColor: '{colors.surface-sunken}'
        textColor: '{colors.ink}'
        rounded: '{rounded.md}'
        padding: 12px
    chart-panel:
        backgroundColor: '{colors.surface}'
        textColor: '{colors.ink}'
        rounded: '{rounded.lg}'
        padding: 16px
    hour-ribbon:
        backgroundColor: '{colors.canvas}'
        textColor: '{colors.ink}'
        rounded: '{rounded.md}'
        padding: 8px
    tab-active:
        backgroundColor: '{colors.primary}'
        textColor: '{colors.on-primary}'
        rounded: '{rounded.sm}'
        padding: 8px
        height: 32px
    tab-inactive:
        backgroundColor: '{colors.canvas}'
        textColor: '{colors.ink-muted}'
        rounded: '{rounded.sm}'
        padding: 8px
        height: 32px
    map-inset:
        backgroundColor: '{colors.surface-sunken}'
        textColor: '{colors.ink}'
        rounded: '{rounded.lg}'
    command-palette:
        backgroundColor: '{colors.surface}'
        textColor: '{colors.ink}'
        rounded: '{rounded.lg}'
        padding: 12px
    badge-condition:
        backgroundColor: '{colors.surface-sunken}'
        textColor: '{colors.ink}'
        rounded: '{rounded.full}'
        padding: 6px
    auth-panel:
        backgroundColor: '{colors.surface}'
        textColor: '{colors.ink}'
        rounded: '{rounded.lg}'
        padding: 32px
---

## Overview

Heather is a weather instrument, not a weather poster. The chrome is neutral and
quiet so the data can carry the page: a mist-grey ground, white panels, hairline
borders, and one muted heather-mauve reserved for interaction. Nothing glows,
nothing bounces, no gradients decorate empty space.

Saturation means information. Every hue that is not chrome maps to a weather
measurement or an active selection, so a person can read the dashboard by color
before reading a label. Density is briefing-level: the current conditions, a
24-hour ribbon, and the nine chart tabs should fit one desktop screen without
scrolling past the fold for the primary data.

Every number is set in a monospace face with tabular figures. Columns align,
values do not jitter when data refreshes, and the interface reads like
instrumentation rather than marketing.

## Colors

**Canvas (#F2F4F1)** is the page ground: a cool mist grey with a trace of green,
never cream and never pure white. **Surface (#FFFFFF)** is the only panel fill.
**Surface sunken (#E9ECE7)** sits behind chart plots, metric tiles, and the map
inset to separate measured content from chrome.

**Ink (#14181A)** is the only body text color; never pure black. **Ink muted
(#5B6467)** is the only secondary text color. **Border (#D9DDD7)** is the only
border and divider color; there is no second grey for rules.

**Primary "Heather" (#6A5683)** is the only interactive color: primary buttons,
links, focus rings, the active chart tab, the selected hour, and the map marker.
Nothing else may be heather. If everything is mauve, nothing is interactive.

**Chart colors are data, not decoration.** They never appear on buttons, links,
headings, or backgrounds.

| Token         | Value   | Measures                |
| ------------- | ------- | ----------------------- |
| chart-thermal | #B5541F | temperature, feels-like |
| chart-water   | #2E6E8E | precipitation, humidity |
| chart-air     | #4A6B54 | wind, pressure          |
| chart-sky     | #7A8794 | cloud cover, visibility |
| chart-uv      | #A8842B | UV index                |

Nine chart tabs map onto these five tokens by family. Do not introduce a sixth
chart color; if a new metric does not fit a family, it belongs to the nearest one.

### Dark theme

Dark is a re-mapped palette, not an inversion. The ground is a deep cool slate,
surfaces lift toward the viewer, and the primary lightens so it still reads as
the interactive color. Data colors lighten to hold contrast against dark plots.

| Token          | Light   | Dark    |
| -------------- | ------- | ------- |
| canvas         | #F2F4F1 | #0E1214 |
| surface        | #FFFFFF | #151B1E |
| surface-sunken | #E9ECE7 | #1B2226 |
| ink            | #14181A | #E6EAE6 |
| ink-muted      | #5B6467 | #97A19C |
| border         | #D9DDD7 | #273034 |
| primary        | #6A5683 | #B49FCB |
| on-primary     | #FFFFFF | #1A1520 |
| destructive    | #B3261E | #C7453C |
| chart-thermal  | #B5541F | #E08A55 |
| chart-water    | #2E6E8E | #6FB2D1 |
| chart-air      | #4A6B54 | #8FB79B |
| chart-sky      | #7A8794 | #A9B6C2 |
| chart-uv       | #A8842B | #D4B45C |

## Typography

One family carries the interface: **Instrument Sans** for headings, body, labels,
and buttons. Numbers switch to a **system monospace stack** (`ui-monospace`,
`Cascadia Mono`, `SF Mono`, `Roboto Mono`) with tabular figures. No third face,
no display serif, no all-caps labels.

`display-xl` (56px) is the current temperature only, one per screen.
`headline-lg` (28px) is the location name. `headline-md` (20px) is a panel title.
`body-md` (15px) is default copy and keeps lines under 72 characters. `body-sm`
(13px) is supporting copy inside panels. `label-md` (12px) is form labels,
chart axes, and metadata, always sentence case.

`data-xl` (64px) is the hero temperature. `data-md` (14px) is metric values and
tooltip numbers. `data-sm` (11px) is chart axis ticks and timestamps. Use
`font-mono tabular-nums` for all three.

Never set a number in Instrument Sans. Never set a sentence in mono.

## Layout

Content is capped at 1440px with 24px gutters and a 12-column grid. The header is
64px, sticky, and never taller. Sections stack with `xl` (32px) separation; panels
inside a section use `md` (16px).

```text
┌──────────────────────────────────────────────────────────────┐
│ Heather       [ Search a city… ⌘K ]    [°C|°F] [☾] [You ▾]   │ 64px
├──────────────────────────────────────────────────────────────┤
│ Manila · Philippines                   Updated 14:02 local    │
│ 32°  Partly cloudy          ┌──────────────────────────────┐ │
│ Feels like 35°              │  map inset, themed, marker   │ │
│ ┌────┬────┬──────┬────┐     └──────────────────────────────┘ │
│ │Hum │Wind│Press │ UV │                                      │
│ └────┴────┴──────┴────┘                                      │
├──────────────────────────────────────────────────────────────┤
│ Now  15   16   17   18   19   20   21   22  …   24h ribbon    │
├──────────────────────────────────────────────────────────────┤
│ Overview  Precipitation  Wind  Humidity  Cloud  …  9 tabs     │
│  ▁▂▃▅▆▇▆▅▃▂▁   area, 1px horizontal grid only, family hue    │
├──────────────────────────────────────────────────────────────┤
│ OpenWeather · Mapbox attribution                              │
└──────────────────────────────────────────────────────────────┘
```

Desktop top row is 8 columns of current conditions and 4 columns of map. The
ribbon and the chart panel are full width. Text is left aligned; nothing is
centered except the auth panel and empty states.

Mobile collapses in this order: header to two rows (brand plus account, then
search plus controls), conditions full width, map below conditions at 240px,
ribbon scrolls horizontally, chart tabs scroll horizontally, chart keeps a
240px minimum height. The 24-hour ribbon never becomes a vertical list.

Auth screens are a single centered panel, 400px wide, on the canvas. No
split-screen imagery, no weather widget before sign-in.

## Elevation & Depth

There are no shadows on panels, cards, tiles, or buttons. Hierarchy comes from
surface contrast and one-pixel borders. A white panel on the mist canvas is
enough separation.

Only overlays — the command palette, dropdown menus, tooltips, dialogs — may
carry one shadow: `0 12px 32px rgb(20 24 26 / 0.12)` in light mode and
`0 12px 32px rgb(0 0 0 / 0.48)` in dark mode. Never add a second shadow.

## Shapes

Radii are deliberately tighter than the shadcn default. Controls use `sm`
(4px), tiles and the hour ribbon use `md` (8px), panels use `lg` (12px), and
pills — the unit toggle and condition badges — use `full`. Nothing else gets a
radius.

Do not round a panel more than `lg`. Do not mix radii inside one component.

## Components

`header` holds the wordmark, the search trigger, the unit toggle, the theme
toggle, and the account menu. The search trigger looks like an input but opens
the command palette; it shows the `⌘K` hint at `data-sm` in `ink-muted`.

`button-primary` is the only filled button and appears at most once per view.
`button-secondary` is bordered on surface. `button-ghost` is text-only heather
for tertiary actions and the header controls. `button-destructive` is reserved
for sign-out confirmation and account deletion.

`input` is a 36px surface field with a 1px border that turns heather on focus,
plus a 2px heather ring at 20% opacity. Labels sit above the field in `label-md`
sentence case; errors replace the hint in `destructive`, never add a new color.

`panel` is the base container for any dashboard section. `metric-tile` is the
sunken tile used for humidity, wind, pressure, UV, visibility, and cloud cover.
`chart-panel` wraps the tabs and the plot and is the only component that uses
all five chart colors.

`hour-ribbon` is a horizontal strip of 24 hour cells: hour label in `data-sm`,
temperature in `data-md`, condition icon at 16px. The selected hour gets a
heather underline, not a filled background.

`tab-active` is the selected chart tab. `tab-inactive` is ghost text in
`ink-muted` with no border. Never use more than one active tab.

`map-inset` is a 240–320px panel with `overflow: hidden` and a heather marker.
The Mapbox style follows the theme; controls sit bottom-right at 32px.

`command-palette` is a centered dialog at 560px with a 12px padding frame, a
borderless search row, and a result list where the highlighted row uses
`surface-sunken`. It is the only place where the search input lives.

`badge-condition` is a pill showing the weather condition next to the hero
temperature. One per screen.

`auth-panel` is the centered 400px card for login, register, password reset,
and email verification. Its submit button is `button-primary`, full width.

## Do's and Don'ts

- Do use saturated color only for weather data or active selection. Don't use it for headings, borders, icons, or backgrounds.
- Do use `ink` (#14181A) for text. Don't use pure black or pure white text anywhere.
- Do keep exactly one `button-primary` per view. Don't stack filled buttons.
- Do set every number in `font-mono tabular-nums`. Don't set temperatures, units, or axis values in Instrument Sans.
- Do use the chart family colors from the table. Don't invent a chart color or let a library default leak through.
- Do separate surfaces with 1px `border` and surface contrast. Don't add shadows to panels, tiles, or cards.
- Do write labels in sentence case at `label-md`. Don't use all-caps labels or eyebrow text above headings.
- Do show a unit once per group (`°C`, `km/h`, `hPa`). Don't repeat the unit in every cell of a ribbon or table.
- Do keep the map as a 4-column inset. Don't make the map the hero of the dashboard.
- Do use the heather primary for links, focus rings, active tabs, selected hours, and the map marker. Don't use it for large filled areas.
- Do animate only loading, selection, and overlay entry at 150–200ms ease-out. Don't animate sections on scroll or on every hover.
- Do keep every chart to horizontal gridlines at 1px and 40% border opacity. Don't draw vertical gridlines or chart borders.

## Stack

- **UI primitives:** shadcn/ui, `new-york` style, CSS variables, no prefix. Components live in `resources/js/components/ui`. Use the installed primitive before writing a new one.
- **Styling:** Tailwind CSS v4 utilities bound to semantic tokens (`bg-background`, `text-muted-foreground`, `border-border`, `text-primary`). No raw hex values in components; tokens live only in `resources/css/app.css`.
- **Composition:** `cn()` from `@/lib/utils` for conditional classes, `class-variance-authority` for variants. Do not add a variant that is not documented here without updating this file.
- **Icons:** `lucide-react` at 16px inline and 20px in controls. No second icon set, no filled icon variants.
- **Framework:** Inertia v3 with React 19 and TypeScript. Pages live in `resources/js/pages`; layouts in `resources/js/layouts`.
- **Charts:** Recharts, wired to the five chart tokens through the shadcn chart wrapper.
- **Map:** Mapbox GL, themed light and dark, public token only in frontend config.
- **Fonts:** Instrument Sans via the app stylesheet; monospace via the system stack. No webfont for mono.
- **Sync rule:** any change to a token ships in the same change as the matching `resources/css/app.css` edit and a passing `npx @google/design.md lint DESIGN.md`.

## Known gaps (PRD alignment)

The UV Index hourly tab always renders `0`. The backend's free OpenWeather `forecast` endpoint does not return UV data, and `WeatherService::normalizeHourlyForecast` hardcodes `uvIndex => 0.0`. This is a data-availability limitation, not a UI bug: the tab and chart remain in place per PRD 5.9, but the value is not populated until a provider/plan that supplies UV is wired in. Caching is intentionally out of this change and is tracked separately.
