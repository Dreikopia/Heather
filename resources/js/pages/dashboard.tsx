import { lazy, Suspense, useEffect, useState } from 'react';

import AlertError from '@/components/alert-error';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ForecastRibbon } from '@/components/weather/forecast-ribbon';
import { WeatherMap } from '@/components/weather/weather-map';
import { useSelectedLocation } from '@/hooks/use-selected-location';
import { useWeatherUnit } from '@/hooks/use-weather-unit';
import { compassPoint, windUnit } from '@/lib/weather';
import { getCurrentWeather } from '@/services/weather-service';

import type { CurrentWeather, WeatherUnit } from '@/types/weather';

const HourlyWeather = lazy(() =>
    import('@/components/weather/hourly-weather').then((module) => ({
        default: module.HourlyWeather,
    })),
);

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

function dewPoint(
    temperature: number,
    humidity: number,
    unit: WeatherUnit,
): number {
    const celsius =
        unit === 'metric' ? temperature : ((temperature - 32) * 5) / 9;

    const dewPointCelsius = celsius - (100 - humidity) / 5;

    return unit === 'metric' ? dewPointCelsius : (dewPointCelsius * 9) / 5 + 32;
}

interface CurrentConditionsProps {
    weather: CurrentWeather;
    unit: WeatherUnit;
    updatedAt: Date | null;
}

function CurrentConditions({
    weather,
    unit,
    updatedAt,
}: CurrentConditionsProps) {
    const temperatureUnit = unit === 'metric' ? 'C' : 'F';

    const windSpeed = weather.windSpeed.toFixed(1);

    const windSpeedUnit = windUnit(unit);

    const visibility =
        unit === 'metric'
            ? `${(weather.visibility / 1000).toFixed(1)} km`
            : `${(weather.visibility / 1609.344).toFixed(1)} mi`;

    const updatedTime = updatedAt?.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });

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
    ];

    return (
        <>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <CardTitle className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">
                    {weather.location} · {countryName(weather.country)}
                </CardTitle>

                {updatedTime && (
                    <p className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums sm:mt-1">
                        Updated {updatedTime} local
                    </p>
                )}
            </CardHeader>

            <CardContent className="space-y-6">
                <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
                    <p className="font-mono text-6xl leading-none font-medium tracking-[-0.02em] tabular-nums">
                        {Math.round(weather.temperature)}°{temperatureUnit}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pb-1">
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

                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {metrics.map((metric) => (
                        <div
                            key={metric.label}
                            className="rounded-md bg-secondary p-3"
                        >
                            <dt className="text-xs font-medium text-muted-foreground">
                                {metric.label}
                            </dt>

                            <dd className="mt-1 flex items-baseline justify-between gap-2">
                                <span className="font-mono text-sm font-medium tabular-nums">
                                    {metric.value}
                                </span>

                                {metric.detail && (
                                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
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
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <Skeleton className="h-7 w-52" />

                <Skeleton className="h-3 w-24 sm:mt-1" />
            </CardHeader>

            <CardContent className="space-y-6">
                <Skeleton className="h-14 w-40" />

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <Skeleton key={index} className="h-16 w-full" />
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

    const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        const fetchWeather = async () => {
            setLoading(true);
            setError(null);
            setUpdatedAt(null);

            try {
                const data = await getCurrentWeather({
                    lat: location.lat,
                    lon: location.lon,
                    units: unit,
                });

                if (!cancelled) {
                    setWeather(data);
                    setUpdatedAt(new Date());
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
    }, [location.lat, location.lon, unit]);

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-8 p-6">
            <div className="grid gap-4 lg:grid-cols-12">
                <Card className="gap-5 py-5 shadow-none lg:col-span-8">
                    {loading && <CurrentConditionsSkeleton />}

                    {!loading && error && (
                        <CardContent>
                            <AlertError
                                errors={[error]}
                                title="Weather unavailable"
                            />
                        </CardContent>
                    )}

                    {!loading && !error && weather && (
                        <CurrentConditions
                            weather={weather}
                            unit={unit}
                            updatedAt={updatedAt}
                        />
                    )}

                    {!loading && !error && !weather && (
                        <CardContent className="text-sm text-muted-foreground">
                            No weather data available.
                        </CardContent>
                    )}
                </Card>

                <div className="lg:col-span-4">
                    <WeatherMap location={location} />
                </div>
            </div>

            <ForecastRibbon location={location} unit={unit} />

            <Suspense fallback={<HourlyWeatherFallback />}>
                <HourlyWeather location={location} unit={unit} />
            </Suspense>
        </div>
    );
}
