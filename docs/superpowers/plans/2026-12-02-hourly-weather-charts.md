# Hourly weather charts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the nine-tab hourly weather chart section to the dashboard with Recharts.

**Architecture:** One generic `HourlyChart` renders an area or bar chart from a per-metric config table. A `useHourlyForecast` hook owns fetching and cancellation. `HourlyWeather` owns the tabs and the loading/error/empty states. The dashboard renders the section below the current conditions and map.

**Tech Stack:** React 19, TypeScript, Recharts 3, Radix Tabs, Tailwind v4, shadcn chart/tabs wrappers.

**Spec:** `docs/superpowers/specs/2026-12-02-hourly-weather-charts-design.md`

## Global Constraints

- No 24-hour ribbon.
- No backend changes.
- No new chart colours: use `--chart-1` through `--chart-5`.
- Metric wind is m/s; imperial wind is mph.
- No vertical gridlines or chart borders.
- Charts must work at 320px width and 240px minimum height.
- All numbers use `font-mono tabular-nums`.
- Do not add a frontend test framework.

## Review Focus

- A missing or non-numeric hourly field must not crash the chart.
- Switching units must not leave stale chart values on screen.
- Switching location mid-request must not render the previous location's data.
- The tab list must stay usable when its labels overflow on mobile.
- The chart must keep readable contrast in dark mode.

---

### Task 1: Dependencies and UI wrappers

**Files:**

- Modify: `package.json`
- Create: `resources/js/components/ui/chart.tsx`
- Create: `resources/js/components/ui/tabs.tsx`

**Interfaces:**

- Produces: `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartConfig` from `@/components/ui/chart`.
- Produces: `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` from `@/components/ui/tabs`.

- [x] Install Recharts with pnpm.
- [x] Add the shadcn chart and tabs wrappers, importing `cn` from `@/lib/utils`.
- [x] Run `pnpm types:check`; expect no errors caused by the new wrappers.

### Task 2: Shared weather formatters and wind unit correction

**Files:**

- Create: `resources/js/lib/weather.ts`
- Modify: `resources/js/pages/dashboard.tsx`

**Interfaces:**

- Produces: `compassPoint(degrees: number): string`
- Produces: `formatHour(iso: string): string` returning `HH:00`
- Produces: `formatVisibility(metres: number, unit: WeatherUnit): string`
- Produces: `temperatureUnit(unit: WeatherUnit): '°C' | '°F'`
- Produces: `windUnit(unit: WeatherUnit): 'm/s' | 'mph'`

- [x] Move the compass helper out of the dashboard.
- [x] Show metric wind in m/s instead of km/h.
- [x] Run `pnpm types:check`.

### Task 3: Hourly forecast hook

**Files:**

- Create: `resources/js/hooks/use-hourly-forecast.ts`

**Interfaces:**

- Consumes: `getHourlyForecast(params)` and `Coordinates`, `WeatherUnit`, `HourlyForecast`.
- Produces: `useHourlyForecast(location: Coordinates, unit: WeatherUnit): { data: HourlyForecast[] | null; loading: boolean; error: string | null; retry: () => void }`.

- [x] Fetch on `lat`, `lon`, and `unit` change.
- [x] Ignore stale responses with a cancelled flag.
- [x] Expose a retry counter that re-runs the effect.
- [x] Run `pnpm types:check`.

### Task 4: Metric configuration

**Files:**

- Create: `resources/js/components/charts/hourly-chart-config.ts`

**Interfaces:**

- Produces: `HourlyMetricKey`, `HourlyMetricConfig`, `HOURLY_METRICS`, `buildChartData(hours, config, unit)`.

- [x] Define one config per tab with label, field, chart kind, colour, unit, domain, and value formatter.
- [x] Convert precipitation probability to percent and visibility to km/mi.
- [x] Add a location-local hour label and a tooltip label carrying the condition.
- [x] Run `pnpm types:check`.

### Task 5: Generic chart component

**Files:**

- Create: `resources/js/components/charts/hourly-chart.tsx`

**Interfaces:**

- Consumes: `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `HOURLY_METRICS`, `buildChartData`, `HourlyForecast`, `WeatherUnit`.
- Produces: `HourlyChart({ hours, metric, unit }: { hours: HourlyForecast[]; metric: HourlyMetricKey; unit: WeatherUnit })`.

- [x] Render area charts for area metrics and bar charts for bar metrics.
- [x] Disable vertical gridlines; use 40% border-opacity horizontal lines.
- [x] Use a responsive container at 240px minimum height.
- [x] Format axis ticks and tooltip values with the metric formatter.
- [x] Add an `aria-label` summary.
- [x] Run `pnpm types:check`.

### Task 6: Section and dashboard integration

**Files:**

- Create: `resources/js/components/weather/hourly-weather.tsx`
- Modify: `resources/js/pages/dashboard.tsx`

**Interfaces:**

- Consumes: `useHourlyForecast`, `HourlyChart`, `Tabs` primitives, `AlertError`.
- Produces: `HourlyWeather({ location, unit })`.

- [x] Render the section title, nine tabs, and the active chart.
- [x] Show a skeleton while loading.
- [x] Show `AlertError` with a retry button on failure.
- [x] Show an empty message when there are no hours.
- [x] Render the section below the current-conditions/map row.
- [x] Run `pnpm types:check`.

### Task 7: Verification

- [x] Run `pnpm types:check`; expect no errors.
- [x] Run `pnpm build`; expect success.
- [x] Run `pnpm check`; expect no lint or format failures.
- [x] Run `php artisan test`; expect the existing hourly endpoint tests to pass.
- [x] Manually check all tabs, unit switch, theme switch, location switch, keyboard tabs, and 320px width.
