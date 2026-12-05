import { lazy, Suspense, useEffect, useState } from 'react';

import AlertError from '@/components/alert-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ForecastRibbon } from '@/components/weather/forecast-ribbon';
import { useHourlyForecast } from '@/hooks/use-hourly-forecast';
import { useSelectedLocation } from '@/hooks/use-selected-location';
import { useWeatherUnit } from '@/hooks/use-weather-unit';
import { cn } from '@/lib/utils';
import {
    compassPoint,
    convertVisibility,
    dewPoint,
    formatForecastDate,
    formatHour,
    visibilityUnit,
    windUnit,
} from '@/lib/weather';
import { conditionVisual } from '@/lib/weather-visual';
import { getCurrentWeather } from '@/services/weather-service';

import type { CurrentWeather, WeatherUnit } from '@/types/weather';

const HourlyWeather = lazy(() =>
    import('@/components/weather/hourly-weather').then((module) => ({
        default: module.HourlyWeather,
    })),
);

const WeatherMap = lazy(() =>
    import('@/components/weather/weather-map').then((module) => ({
        default: module.WeatherMap,
    })),
);

function MapFallback() {
    return (
        <div className="h-[200px] w-full animate-pulse rounded-lg border bg-muted lg:h-full lg:min-h-[220px]" />
    );
}

function HourlyWeatherFallback() {
    return (
        <Card className="gap-5 py-5 shadow-none">
            <CardHeader>
                <Skeleton className="h-6 w-40" />

                <Skeleton className="h-3 w-32" />
            </CardHeader>

            <CardContent className="space-y-4">
                <Skeleton className="h-8 w-full max-w-3xl" />

                <Skeleton className="h-[240px] w-full" />
            </CardContent>
        </Card>
    );
}

function countryName(code: string): string {
    if (!/^[a-z]{2}$/i.test(code)) {
        return code;
    }

    try {
        return (
            new Intl.DisplayNames(['en'], { type: 'region' }).of(
                code.toUpperCase(),
            ) ?? code
        );
    } catch {
        return code;
    }
}

interface CurrentConditionsProps {
    weather: CurrentWeather;
    unit: WeatherUnit;
}

function CurrentConditions({ weather, unit }: CurrentConditionsProps) {
    const temperatureUnit = unit === 'metric' ? 'C' : 'F';

    const windSpeed = weather.windSpeed.toFixed(1);

    const windSpeedUnit = windUnit(unit);

    const visibility =
        weather.visibility === null
            ? '—'
            : `${convertVisibility(weather.visibility, unit).toFixed(1)} ${visibilityUnit(unit)}`;

    const observedDate = weather.observedAt
        ? formatForecastDate(weather.observedAt)
        : '';

    const observedTime = weather.observedAt
        ? formatHour(weather.observedAt)
        : '';

    const { Icon: ConditionIcon, tone: conditionTone } = conditionVisual(
        weather.icon,
        weather.condition,
    );

    const metrics: Array<{
        label: string;
        value: string;
        detail?: string;
    }> = [
        {
            label: 'Humidity',
            value: `${weather.humidity}%`,
            detail: `Dew ${Math.round(dewPoint(weather.temperature, weather.humidity, unit))}°${temperatureUnit}`,
        },
        {
            label: 'Wind',
            value: `${windSpeed} ${windSpeedUnit}`,
            detail: compassPoint(weather.windDirection),
        },
        {
            label: 'Pressure',
            value: `${weather.pressure} hPa`,
        },
        {
            label: 'Visibility',
            value: visibility,
        },
        {
            label: 'Cloud cover',
            value: `${weather.cloudCover}%`,
        },
        {
            label: 'UV index',
            value: '—',
            detail: 'No data',
        },
    ];

    return (
        <>
            <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="space-y-0.5">
                    <CardTitle className="text-xl leading-tight font-semibold tracking-[-0.02em] sm:text-2xl">
                        {weather.location}
                        {weather.country
                            ? ` · ${countryName(weather.country)}`
                            : ''}
                    </CardTitle>

                    {observedDate && (
                        <p className="text-[11px] text-muted-foreground">
                            {observedDate}
                        </p>
                    )}
                </div>

                {observedTime && (
                    <p className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums sm:mt-1">
                        Updated {observedTime} local
                    </p>
                )}
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
                    <p className="font-mono text-[48px] leading-none font-medium tracking-[-0.02em] tabular-nums sm:text-[56px]">
                        {Math.round(weather.temperature)}°{temperatureUnit}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pb-1">
                        <ConditionIcon
                            className={cn('size-5', conditionTone)}
                            aria-hidden="true"
                        />

                        <Badge
                            variant="secondary"
                            className="rounded-full capitalize"
                        >
                            {weather.description}
                        </Badge>

                        <p className="text-sm text-muted-foreground">
                            Feels like{' '}
                            <span className="font-mono font-medium tabular-nums">
                                {Math.round(weather.feelsLike)}°
                                {temperatureUnit}
                            </span>
                        </p>
                    </div>
                </div>

                <dl className="grid grid-cols-2 gap-2 min-[380px]:grid-cols-3 lg:grid-cols-6">
                    {metrics.map((metric) => (
                        <div
                            key={metric.label}
                            className="rounded-md bg-secondary p-2.5"
                        >
                            <dt className="text-[11px] font-medium text-muted-foreground">
                                {metric.label}
                            </dt>

                            <dd className="mt-0.5 flex items-baseline justify-between gap-1">
                                <span className="font-mono text-[13px] font-medium tabular-nums">
                                    {metric.value}
                                </span>

                                {metric.detail && (
                                    <span className="font-mono text-[10px] text-muted-foreground tabular-nums sm:text-[11px]">
                                        {metric.detail}
                                    </span>
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>
            </CardContent>
        </>
    );
}

function CurrentConditionsSkeleton() {
    return (
        <>
            <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <Skeleton className="h-7 w-52" />

                <Skeleton className="h-3 w-24 sm:mt-1" />
            </CardHeader>

            <CardContent className="space-y-4">
                <Skeleton className="h-12 w-36" />

                <div className="grid grid-cols-2 gap-2 min-[380px]:grid-cols-3 lg:grid-cols-6">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <Skeleton key={index} className="h-14 w-full" />
                    ))}
                </div>
            </CardContent>
        </>
    );
}

export default function Dashboard() {
    const { unit } = useWeatherUnit();
    const location = useSelectedLocation();

    const [weather, setWeather] = useState<CurrentWeather | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const [retryToken, setRetryToken] = useState(0);

    // Lazy components use Suspense, which the server renderer does not support.
    // Keep the server and first client render identical, then swap in the
    // lazy components once hydration has finished.
    const [isHydrated, setIsHydrated] = useState(false);

    const hourly = useHourlyForecast(location, unit);

    useEffect(() => {
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        let cancelled = false;

        const fetchWeather = async () => {
            setLoading(true);
            setError(null);

            try {
                const data = await getCurrentWeather({
                    lat: location.lat,
                    lon: location.lon,
                    units: unit,
                });

                if (!cancelled) {
                    setWeather(data);
                }
            } catch {
                if (!cancelled) {
                    setError('Unable to retrieve weather data.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchWeather();

        return () => {
            cancelled = true;
        };
    }, [location.lat, location.lon, unit, retryToken]);

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-8 p-6">
            <div className="grid gap-4 lg:grid-cols-12">
                <Card className="gap-4 py-4 shadow-none lg:col-span-8">
                    {loading && <CurrentConditionsSkeleton />}

                    {!loading && error && (
                        <CardContent className="space-y-3">
                            <AlertError
                                errors={[error]}
                                title="Weather unavailable"
                            />

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    setRetryToken((token) => token + 1)
                                }
                            >
                                Try again
                            </Button>
                        </CardContent>
                    )}

                    {!loading && !error && weather && (
                        <CurrentConditions weather={weather} unit={unit} />
                    )}

                    {!loading && !error && !weather && (
                        <CardContent className="text-sm text-muted-foreground">
                            No weather data available.
                        </CardContent>
                    )}
                </Card>

                <div className="lg:col-span-4">
                    {isHydrated ? (
                        <Suspense fallback={<MapFallback />}>
                            <WeatherMap location={location} />
                        </Suspense>
                    ) : (
                        <MapFallback />
                    )}
                </div>
            </div>

            <ForecastRibbon
                forecast={hourly.data}
                loading={hourly.loading}
                error={hourly.error}
                unit={unit}
                onRetry={hourly.retry}
            />

            {isHydrated ? (
                <Suspense fallback={<HourlyWeatherFallback />}>
                    <HourlyWeather
                        location={location}
                        unit={unit}
                        forecast={hourly.data}
                        loading={hourly.loading}
                        error={hourly.error}
                        onRetry={hourly.retry}
                    />
                </Suspense>
            ) : (
                <HourlyWeatherFallback />
            )}
        </div>
    );
}
