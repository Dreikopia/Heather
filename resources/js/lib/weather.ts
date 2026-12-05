import type { WeatherUnit } from '@/types/weather';

const COMPASS_POINTS = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
] as const;

export function compassPoint(degrees: number): string {
    if (!Number.isFinite(degrees)) {
        return '—';
    }

    const normalized = ((degrees % 360) + 360) % 360;

    return COMPASS_POINTS[
        Math.round(normalized / 22.5) % COMPASS_POINTS.length
    ];
}

export function temperatureUnit(unit: WeatherUnit): '°C' | '°F' {
    return unit === 'metric' ? '°C' : '°F';
}

export function windUnit(unit: WeatherUnit): 'm/s' | 'mph' {
    return unit === 'metric' ? 'm/s' : 'mph';
}

export function visibilityUnit(unit: WeatherUnit): 'km' | 'mi' {
    return unit === 'metric' ? 'km' : 'mi';
}

/** Convert OpenWeather's always-metres visibility to the active display unit. */
export function convertVisibility(metres: number, unit: WeatherUnit): number {
    if (!Number.isFinite(metres)) {
        return 0;
    }

    return unit === 'metric' ? metres / 1000 : metres / 1609.344;
}

/** Calculate dew point from temperature and relative humidity (Magnus approximation). */
export function dewPoint(
    temperature: number,
    humidity: number,
    unit: WeatherUnit,
): number {
    if (!Number.isFinite(temperature) || !Number.isFinite(humidity)) {
        return 0;
    }

    const celsius =
        unit === 'metric' ? temperature : ((temperature - 32) * 5) / 9;

    const dewPointCelsius = celsius - (100 - humidity) / 5;

    return unit === 'metric' ? dewPointCelsius : (dewPointCelsius * 9) / 5 + 32;
}

/** Wall-clock hour from an ISO string that already carries the location offset. */
export function formatHour(iso: string): string {
    if (typeof iso !== 'string') {
        return '';
    }

    const match = iso.match(/T(\d{2}:\d{2})/);

    return match?.[1] ?? iso;
}

/** Wall-clock hour with AM/PM suffix from an ISO string with location offset. */
export function formatHourAmPm(iso: string): {
    hour: string;
    period: 'AM' | 'PM';
} {
    const match = iso.match(/T(\d{2}):\d{2}/);

    if (!match) {
        return { hour: '--', period: 'AM' };
    }

    const h = Number(match[1]);
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h;

    return { hour: String(displayHour), period };
}

/** Wall-clock date, without shifting into the browser timezone. */
export function formatForecastDate(iso: string): string {
    if (typeof iso !== 'string') {
        return '';
    }

    const date = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (!date) {
        return '';
    }

    const timestamp = Date.UTC(
        Number(date[1]),
        Number(date[2]) - 1,
        Number(date[3]),
    );

    return new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    }).format(timestamp);
}

/** Wall-clock weekday and hour, without shifting into the browser timezone. */
export function formatForecastLabel(iso: string): string {
    if (typeof iso !== 'string') {
        return '';
    }

    const date = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
    const hour = formatHour(iso);

    if (!date) {
        return hour;
    }

    const timestamp = Date.UTC(
        Number(date[1]),
        Number(date[2]) - 1,
        Number(date[3]),
    );

    const weekday = new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        timeZone: 'UTC',
    }).format(timestamp);

    return `${weekday} ${hour}`;
}
