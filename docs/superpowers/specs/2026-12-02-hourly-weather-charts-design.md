# Hourly weather charts — design

**Date:** 2 December 2026
**Status:** Awaiting approval

## Intent

Add the hourly weather chart section from PRD §5.9 to the dashboard, using
Recharts. The section shows the nine required tabs for the selected location
and unit. It does not include the 24-hour ribbon.

The backend already exposes `GET /api/weather/hourly` with 24 normalised
hours, so this is a frontend-only feature.

## Goals

- Nine keyboard-accessible tabs: Overview, Precipitation, Wind, Humidity,
  Cloud cover, Pressure, UV index, Visibility, Feels like.
- One chart per tab, using area or bar where each fits the data.
- Values update when location or unit changes.
- Light and dark themes, the five existing chart tokens, and the visual rules
  in `docs/DESIGN.md`.
- Responsive from mobile to desktop.
- Loading, empty, and error states owned by the section, so a chart failure
  does not break the current-conditions card.
- Wind units follow PRD §5.3: m/s in metric and mph in imperial.

## Non-goals

- The 24-hour ribbon above the tabs.
- A page header, footer, or changes to the current-conditions or map layout.
- Backend changes, additional forecast ranges, or historical weather.
- New chart colours, new UI primitives beyond the shadcn chart and tabs
  wrappers, or a frontend test framework.

## Anti-goals

- Nine bespoke chart components with duplicated axis and tooltip logic.
- Client-side temperature or wind conversion where the backend already returns
  the requested units.
- Letting Recharts defaults leak through (default palette, vertical grid,
  borders, shadows).
- A page that scrolls horizontally on mobile.

## Constraints and existing context

- React 19, TypeScript, Inertia v3, Tailwind v4, Recharts 3, and the shadcn
  `new-york` style. Package manager is pnpm.
- `HourlyForecast` already models every required field.
- `app.css` already defines `--chart-1` through `--chart-5` for both themes.
- The hourly API returns `time` as an ISO 8601 string carrying the location's
  UTC offset, which is the only timezone information available to the frontend.
- `docs/DESIGN.md` fixes the palette, typography, radii, grid treatment, and
  tab styling.
- The current-conditions card displays metric wind in km/h, which conflicts
  with PRD §5.3. It will be corrected to m/s in this change.

## Approaches considered

**A. One chart engine, nine configs (chosen).** A single `HourlyChart`
component reads a config entry per tab: series key, label, unit, colour token,
Y-domain, and chart kind. Shared axes, grid, tooltip, and states. The nine tabs
are structurally identical, so the differences belong in configuration, not
nine components.

**B. Nine bespoke components.** More freedom per metric, but nine copies of
the same axis, tooltip, responsive, and state logic. Rejected: repetition
without a real interaction difference.

**C. One canvas that swaps series on tab change.** Less DOM churn, but
precipitation and UV need bars, and a conditional chart type makes the
composition awkward. Rejected: clever over clear.

## The how

### Data flow

- A `useHourlyForecast(location, unit)` custom hook calls
  `getHourlyForecast`, cancels stale requests on dependency change, and returns
  `data`, `loading`, `error`, and `retry`.
- `HourlyWeather` renders the section, owns the active tab, and uses the hook.
  The dashboard renders it below the current-conditions/map row.
- Current and hourly requests stay independent; either can fail alone.

### Metric configuration

| Tab           | Field                            | Chart | Colour token  | Unit      |
| ------------- | -------------------------------- | ----- | ------------- | --------- |
| Overview      | `temperature`                    | area  | chart-thermal | °C / °F   |
| Precipitation | `precipitationProbability × 100` | bar   | chart-water   | %         |
| Wind          | `windSpeed`                      | area  | chart-air     | m/s / mph |
| Humidity      | `humidity`                       | area  | chart-water   | %         |
| Cloud cover   | `cloudCover`                     | area  | chart-sky     | %         |
| Pressure      | `pressure`                       | area  | chart-air     | hPa       |
| UV index      | `uvIndex`                        | bar   | chart-uv      | index     |
| Visibility    | `visibility` converted           | area  | chart-sky     | km / mi   |
| Feels like    | `feelsLike`                      | area  | chart-thermal | °C / °F   |

- Fixed domains: humidity, cloud cover, and precipitation `0–100`; UV `0–11`.
  Temperature, feels-like, wind, pressure, and visibility use an automatic
  domain with padding.
- The Wind tooltip also shows the compass direction.
- Hour labels use the wall-clock portion of the ISO string (`HH:00`), so the
  axis reads in the forecast location's local time. The tooltip adds the
  condition description.
- All values use the mono/tabular treatment. Axis ticks use `data-sm`.

### Chart component

- `HourlyChart` composes the shadcn `ChartContainer`, `ResponsiveContainer`,
  `CartesianGrid` with `vertical={false}`, `XAxis`, `YAxis`, and a custom
  tooltip. It renders `AreaChart` or `BarChart` from the config.
- Plot height is at least 240px; the container fills its panel width.
- Animation is limited to a short 150–200ms tab transition and disabled under
  `prefers-reduced-motion`.
- The chart exposes a text summary for screen readers (metric, range, and
  number of hours) and uses Recharts' accessibility layer.
- Tabs use the shadcn `Tabs` wrapper (Radix): keyboard navigation, one active
  tab, horizontally scrollable list on narrow screens, active tab in the
  heather primary per `DESIGN.md`.

### States

- Loading: a skeleton tab row and plot block inside the section panel.
- Error: the existing `AlertError` plus a retry button.
- Empty: a short centred message inside the plot area.
- Partial data: the backend always returns numeric fields; null-safe fallbacks
  keep the chart rendering without crashing.

### Unit handling

- Temperature and wind come from the API already converted; no client-side
  conversion.
- Visibility is always metres from OpenWeather: divide by 1000 for km and by
  1609.344 for miles.
- Precipitation probability is `0–1`: multiply by 100 for display.
- The current-conditions card changes metric wind from km/h to m/s to match.

### Files

- `resources/js/components/ui/chart.tsx` — shadcn chart wrapper.
- `resources/js/components/ui/tabs.tsx` — shadcn tabs wrapper.
- `resources/js/components/charts/hourly-chart.tsx` — generic chart renderer.
- `resources/js/components/charts/hourly-chart-config.ts` — metric table and
  formatters.
- `resources/js/components/weather/hourly-weather.tsx` — section, tabs, states.
- `resources/js/hooks/use-hourly-forecast.ts` — fetch hook.
- `resources/js/lib/weather.ts` — compass direction, hour label, and unit
  helpers (also used by the dashboard).
- `resources/js/pages/dashboard.tsx` — render the section and correct the wind
  unit.
- `package.json` / `pnpm-lock.yaml` — add Recharts.

### Verification

- `pnpm types:check`
- `pnpm build`
- `pnpm check`
- `php artisan test` to confirm the existing hourly endpoint contract is
  untouched.
- Manual pass: switch all nine tabs, change location, switch units, switch
  theme, narrow to mobile width, and navigate tabs with the keyboard.

## Left to the builder

- Exact tick density and axis margins at each breakpoint.
- Tooltip arrangement and whether to add a subtle peak/low summary.
- Config-table field names and internal helper placement.
- Whether the chart animates on tab change or only on first load.
