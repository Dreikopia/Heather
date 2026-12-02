import {
    compassPoint,
    dewPoint,
    formatForecastLabel,
    formatHour,
    temperatureUnit,
    windUnit,
} from '@/lib/weather';

import type { HourlyForecast, WeatherUnit } from '@/types/weather';

export type HourlyMetricKey =
    | 'overview'
    | 'precipitation'
    | 'wind'
    | 'humidity'
    | 'cloudCover'
    | 'pressure'
    | 'uvIndex'
    | 'dewPoint'
    | 'solarRadiation';

export type HourlyChartKind = 'area' | 'bar';

type NumericHourlyField =
    | 'temperature'
    | 'feelsLike'
    | 'humidity'
    | 'windSpeed'
    | 'precipitationProbability'
    | 'pressure'
    | 'cloudCover'
    | 'uvIndex'
    | 'visibility';

export interface HourlyChartPoint {
    hour: string;
    label: string;
    condition: string;
    detail?: string;
    value: number;
}

export interface HourlyMetricConfig {
    key: HourlyMetricKey;
    tabLabel: string;
    label: string;
    field: NumericHourlyField | null;
    kind: HourlyChartKind;
    color: string;
    domain?: [number, number];
    unit: (unit: WeatherUnit) => string;
    convert?: (value: number, unit: WeatherUnit) => number;
    compute?: (hour: HourlyForecast, unit: WeatherUnit) => number;
    format: (value: number, unit: WeatherUnit) => string;
    axisFormat: (value: number) => string;
    normal?: (hour: HourlyForecast, unit: WeatherUnit) => number;
}

const whole = (value: number): string => `${Math.round(value)}`;
const temperatureAxis = (value: number): string => `${Math.round(value)}°`;

export const HOURLY_METRICS: readonly HourlyMetricConfig[] = [
    {
        key: 'overview',
        tabLabel: 'Overview',
        label: 'Temperature',
        field: 'temperature',
        kind: 'area',
        color: 'var(--chart-1)',
        unit: temperatureUnit,
        convert: (value) => value,
        format: (value, unit) => `${Math.round(value)}${temperatureUnit(unit)}`,
        axisFormat: temperatureAxis,
        normal: (hour) => hour.temperature,
    },
    {
        key: 'precipitation',
        tabLabel: 'Precipitation',
        label: 'Chance of rain',
        field: 'precipitationProbability',
        kind: 'bar',
        color: 'var(--chart-2)',
        domain: [0, 100],
        unit: () => '%',
        convert: (value) => value * 100,
        format: (value) => `${Math.round(value)}%`,
        axisFormat: whole,
    },
    {
        key: 'wind',
        tabLabel: 'Wind',
        label: 'Wind speed',
        field: 'windSpeed',
        kind: 'area',
        color: 'var(--chart-3)',
        unit: windUnit,
        convert: (value) => value,
        format: (value, unit) => `${value.toFixed(1)} ${windUnit(unit)}`,
        axisFormat: whole,
    },
    {
        key: 'humidity',
        tabLabel: 'Humidity',
        label: 'Humidity',
        field: 'humidity',
        kind: 'area',
        color: 'var(--chart-2)',
        domain: [0, 100],
        unit: () => '%',
        convert: (value) => value,
        format: (value) => `${Math.round(value)}%`,
        axisFormat: whole,
    },
    {
        key: 'cloudCover',
        tabLabel: 'Cloud cover',
        label: 'Cloud cover',
        field: 'cloudCover',
        kind: 'area',
        color: 'var(--chart-4)',
        domain: [0, 100],
        unit: () => '%',
        convert: (value) => value,
        format: (value) => `${Math.round(value)}%`,
        axisFormat: whole,
    },
    {
        key: 'pressure',
        tabLabel: 'Atmospheric Pressure',
        label: 'Atmospheric Pressure',
        field: 'pressure',
        kind: 'area',
        color: 'var(--chart-3)',
        unit: () => 'hPa',
        convert: (value) => value,
        format: (value) => `${Math.round(value)} hPa`,
        axisFormat: whole,
    },
    {
        key: 'uvIndex',
        tabLabel: 'UV Index',
        label: 'UV Index',
        field: 'uvIndex',
        kind: 'bar',
        color: 'var(--chart-5)',
        domain: [0, 11],
        unit: () => '',
        convert: (value) => value,
        format: (value) => value.toFixed(1),
        axisFormat: whole,
    },
    {
        key: 'dewPoint',
        tabLabel: 'Dew Point',
        label: 'Dew Point',
        field: null,
        kind: 'area',
        color: 'var(--chart-4)',
        unit: temperatureUnit,
        compute: (hour, unit) =>
            dewPoint(hour.temperature, hour.humidity, unit),
        format: (value, unit) => `${Math.round(value)}${temperatureUnit(unit)}`,
        axisFormat: temperatureAxis,
    },
    {
        key: 'solarRadiation',
        tabLabel: 'Solar Radiation',
        label: 'Solar Radiation',
        field: null,
        kind: 'area',
        color: 'var(--chart-5)',
        unit: () => 'W/m²',
        format: (value) => `${Math.round(value)} W/m²`,
        axisFormat: whole,
    },
];

export const HOURLY_METRIC_KEYS: readonly HourlyMetricKey[] =
    HOURLY_METRICS.map((metric) => metric.key);

export function getHourlyMetric(key: HourlyMetricKey): HourlyMetricConfig {
    return (
        HOURLY_METRICS.find((metric) => metric.key === key) ?? HOURLY_METRICS[0]
    );
}

export function buildChartData(
    hours: HourlyForecast[],
    metric: HourlyMetricConfig,
    unit: WeatherUnit,
): HourlyChartPoint[] {
    if (!hours || hours.length === 0) {
        return [];
    }

    return hours.map((hour) => {
        let raw: number | null = null;

        if (metric.field !== null) {
            const value = hour[metric.field];
            raw =
                typeof value === 'number' && Number.isFinite(value)
                    ? value
                    : null;
        } else if (metric.compute) {
            raw = metric.compute(hour, unit);
        }

        const numeric = raw ?? 0;
        const converted = metric.convert
            ? metric.convert(numeric, unit)
            : numeric;

        const description = (hour.description || hour.condition || '').trim();

        return {
            hour: formatHour(hour.time),
            label: formatForecastLabel(hour.time),
            condition: description
                ? description.charAt(0).toUpperCase() + description.slice(1)
                : 'Forecast',
            detail:
                metric.key === 'wind'
                    ? compassPoint(hour.windDirection)
                    : undefined,
            value: Number.isFinite(converted)
                ? Math.round(converted * 10) / 10
                : 0,
        };
    });
}
