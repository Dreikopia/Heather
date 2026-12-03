import { useEffect, useState } from 'react';

import {
    Cloud,
    CloudDrizzle,
    CloudFog,
    CloudLightning,
    CloudMoon,
    CloudOff,
    CloudRain,
    CloudSnow,
    CloudSun,
    Cloudy,
    Droplet,
    Moon,
    RefreshCw,
    Sun,
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import AlertError from '@/components/alert-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { formatHourAmPm, temperatureUnit } from '@/lib/weather';
import { getHourlyForecast } from '@/services/weather-service';

import type { Location } from '@/types/location';
import type { HourlyForecast, WeatherUnit } from '@/types/weather';

interface ForecastRibbonProps {
    location: Location;
    unit: WeatherUnit;
}

interface ConditionVisual {
    Icon: LucideIcon;
    tone: string;
}

const MONTH_NAMES = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];

function localTimeParts(
    isoTime: string,
): { hour: string; label: string } | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(isoTime);

    if (!match) {
        return null;
    }

    const [, , month, day, hour] = match;

    return {
        hour,
        label: `${day} ${MONTH_NAMES[Number(month) - 1] ?? month} ${hour}:00`,
    };
}

function conditionVisual(hour: HourlyForecast): ConditionVisual {
    const code = hour.icon.slice(0, 2);
    const isNight = hour.icon.endsWith('n');

    switch (code) {
        case '01':
            return {
                Icon: isNight ? Moon : Sun,
                tone: 'text-chart-5',
            };
        case '02':
            return {
                Icon: isNight ? CloudMoon : CloudSun,
                tone: 'text-chart-5',
            };
        case '03':
            return { Icon: Cloud, tone: 'text-chart-4' };
        case '04':
            return { Icon: Cloudy, tone: 'text-chart-4' };
        case '09':
            return { Icon: CloudDrizzle, tone: 'text-chart-2' };
        case '10':
            return { Icon: CloudRain, tone: 'text-chart-2' };
        case '11':
            return { Icon: CloudLightning, tone: 'text-chart-1' };
        case '13':
            return { Icon: CloudSnow, tone: 'text-chart-2' };
        case '50':
            return { Icon: CloudFog, tone: 'text-muted-foreground' };
    }

    const condition = hour.condition.toLowerCase();

    if (condition.includes('thunder')) {
        return { Icon: CloudLightning, tone: 'text-chart-1' };
    }

    if (condition.includes('rain') || condition.includes('drizzle')) {
        return { Icon: CloudRain, tone: 'text-chart-2' };
    }

    if (condition.includes('snow')) {
        return { Icon: CloudSnow, tone: 'text-chart-2' };
    }

    if (condition.includes('clear')) {
        return { Icon: isNight ? Moon : Sun, tone: 'text-chart-5' };
    }

    if (condition.includes('cloud')) {
        return { Icon: Cloud, tone: 'text-chart-4' };
    }

    if (
        condition.includes('mist') ||
        condition.includes('fog') ||
        condition.includes('haze')
    ) {
        return { Icon: CloudFog, tone: 'text-muted-foreground' };
    }

    return { Icon: Cloud, tone: 'text-chart-4' };
}

function roundedTemperature(value: number): string {
    return Number.isFinite(value) ? `${Math.round(value)}°` : '–';
}

function precipitationChance(value: number): number {
    if (!Number.isFinite(value)) {
        return 0;
    }

    return Math.round(Math.min(1, Math.max(0, value)) * 100);
}

function ForecastHeader({ right }: { right?: ReactNode }) {
    return (
        <CardHeader className="flex flex-row items-start justify-between gap-4 border-b px-5 py-4">
            <div className="space-y-1">
                <CardTitle className="text-sm font-medium">
                    Next 24 hours
                </CardTitle>

                <p className="text-xs text-muted-foreground">
                    Local time · 3-hour steps
                </p>
            </div>

            {right}
        </CardHeader>
    );
}

function ForecastSummary({
    high,
    low,
    unit,
}: {
    high: number;
    low: number;
    unit: WeatherUnit;
}) {
    return (
        <dl className="flex shrink-0 items-center gap-4 text-right">
            <div>
                <dt className="text-[11px] text-muted-foreground">High</dt>

                <dd className="font-mono text-sm font-medium tabular-nums">
                    {Math.round(high)}
                    {temperatureUnit(unit)}
                </dd>
            </div>

            <div>
                <dt className="text-[11px] text-muted-foreground">Low</dt>

                <dd className="font-mono text-sm font-medium tabular-nums">
                    {Math.round(low)}
                    {temperatureUnit(unit)}
                </dd>
            </div>
        </dl>
    );
}

function ForecastSkeleton() {
    return (
        <CardContent className="p-0">
            <div className="flex overflow-hidden">
                {Array.from({ length: 8 }).map((_, index) => (
                    <div
                        key={index}
                        className="flex min-w-[72px] flex-1 flex-col items-center gap-2 border-r border-border px-2 py-3 last:border-r-0"
                    >
                        <Skeleton className="h-3 w-8" />

                        <Skeleton className="size-5 rounded-full" />

                        <Skeleton className="h-5 w-10" />

                        <Skeleton className="h-3 w-8" />
                    </div>
                ))}
            </div>
        </CardContent>
    );
}

export function ForecastRibbon({ location, unit }: ForecastRibbonProps) {
    const [forecast, setForecast] = useState<HourlyForecast[] | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const [reloadToken, setReloadToken] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const fetchForecast = async () => {
            setLoading(true);
            setError(null);

            try {
                const data = await getHourlyForecast({
                    lat: location.lat,
                    lon: location.lon,
                    units: unit,
                });

                if (!cancelled) {
                    setForecast(data);
                }
            } catch {
                if (!cancelled) {
                    setForecast(null);
                    setError(
                        'The hourly forecast could not be loaded. Check your connection and try again.',
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchForecast();

        return () => {
            cancelled = true;
        };
    }, [location.lat, location.lon, unit, reloadToken]);

    const temperatures =
        forecast
            ?.map((hour) => hour.temperature)
            .filter((temperature) => Number.isFinite(temperature)) ?? [];

    const high =
        temperatures.length > 0 ? Math.max(...temperatures) : undefined;

    const low = temperatures.length > 0 ? Math.min(...temperatures) : undefined;

    const summary =
        high !== undefined && low !== undefined ? (
            <ForecastSummary high={high} low={low} unit={unit} />
        ) : undefined;

    const now = Date.now();

    return (
        <Card className="gap-0 overflow-hidden py-0 shadow-none">
            <ForecastHeader
                right={loading ? <Skeleton className="h-9 w-28" /> : summary}
            />

            {loading && <ForecastSkeleton />}

            {!loading && error && (
                <CardContent className="px-5 py-5">
                    <AlertError
                        errors={[error]}
                        title="Hourly forecast unavailable"
                    />

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={() => setReloadToken((token) => token + 1)}
                    >
                        <RefreshCw className="size-4" />
                        Try again
                    </Button>
                </CardContent>
            )}

            {!loading && !error && forecast && forecast.length === 0 && (
                <CardContent className="flex items-center gap-3 px-5 py-8 text-sm text-muted-foreground">
                    <CloudOff className="size-5" aria-hidden="true" />
                    No hourly forecast is available for this location.
                </CardContent>
            )}

            {!loading && !error && forecast && forecast.length > 0 && (
                <CardContent className="p-0">
                    <div
                        role="region"
                        aria-label="24-hour forecast in 3-hour steps"
                        tabIndex={0}
                        className="overflow-x-auto overscroll-x-contain focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                        <ol className="flex min-w-full snap-x snap-mandatory">
                            {forecast.map((hour, index) => {
                                const { Icon, tone } = conditionVisual(hour);

                                const chance = precipitationChance(
                                    hour.precipitationProbability,
                                );

                                const time = localTimeParts(hour.time);
                                const hourLabel = formatHourAmPm(hour.time);

                                const isFirstDayHour = index === 0;
                                const previousDate =
                                    index > 0
                                        ? forecast[index - 1].time.slice(0, 10)
                                        : null;
                                const currentDate = hour.time.slice(0, 10);
                                const dayChanged =
                                    previousDate && previousDate !== currentDate;

                                const isCurrentHour =
                                    index === 0 &&
                                    Math.abs(
                                        new Date(hour.time).getTime() - now,
                                    ) <= 60 * 60 * 1000;

                                const timeLabel = isCurrentHour
                                    ? 'Now'
                                    : `${hourLabel.hour} ${hourLabel.period}`;

                                const description =
                                    hour.description || hour.condition;

                                const accessibleLabel = [
                                    index === 0
                                        ? 'Now'
                                        : (time?.label ?? 'Time unavailable'),
                                    description,
                                    roundedTemperature(hour.temperature),
                                    chance > 0
                                        ? `${chance}% chance of precipitation`
                                        : null,
                                ]
                                    .filter(Boolean)
                                    .join(', ');

                                return (
                                    <li
                                        key={`${hour.time}-${index}`}
                                        aria-label={accessibleLabel}
                                        title={accessibleLabel}
                                        className={cn(
                                            'flex min-w-[72px] flex-1 snap-start flex-col items-center gap-2 border-r border-border px-2 py-3 last:border-r-0',
                                            isCurrentHour && 'border-b-2 border-primary pb-1',
                                        )}
                                    >
                                        {dayChanged && (
                                            <p
                                                className="text-[10px] uppercase tracking-wider text-muted-foreground"
                                            >
                                                {new Date(
                                                    hour.time,
                                                ).toLocaleDateString(undefined, {
                                                    weekday: 'short',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </p>
                                        )}

                                        <time
                                            dateTime={hour.time}
                                            className={cn(
                                                'font-mono tabular-nums',
                                                isCurrentHour
                                                    ? 'font-medium text-foreground text-xs'
                                                    : 'text-muted-foreground text-xs',
                                            )}
                                        >
                                            {timeLabel}
                                        </time>

                                        <Icon
                                            className={cn('size-4', tone)}
                                            aria-hidden="true"
                                        />

                                        <span className="font-mono text-sm font-medium tabular-nums">
                                            {roundedTemperature(
                                                hour.temperature,
                                            )}
                                        </span>

                                        <span
                                            className={cn(
                                                'flex min-h-4 items-center gap-0.5 font-mono text-[11px] tabular-nums',
                                                chance > 0
                                                    ? 'text-chart-2'
                                                    : 'invisible',
                                            )}
                                        >
                                            <Droplet
                                                className="size-3"
                                                aria-hidden="true"
                                            />
                                            {chance}%
                                        </span>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </CardContent>
            )}
        </Card>
    );
}
