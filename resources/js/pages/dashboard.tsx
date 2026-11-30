import { useEffect, useState } from 'react';

import AlertError from '@/components/alert-error';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSelectedLocation } from '@/hooks/use-selected-location';
import { useWeatherUnit } from '@/hooks/use-weather-unit';
import { getCurrentWeather } from '@/services/weather.service';

import type { CurrentWeather } from '@/types/weather';

export default function Dashboard() {
    const { unit } = useWeatherUnit();
    const location = useSelectedLocation();

    const [weather, setWeather] = useState<CurrentWeather | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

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
    }, [location.lat, location.lon, unit]);

    if (loading) {
        return (
            <div className="p-6">
                <Card className="max-w-3xl shadow-none">
                    <CardHeader>
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-6 w-48" />
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <Skeleton className="h-16 w-40" />

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <Skeleton key={index} className="h-16 w-full" />
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <AlertError errors={[error]} title="Weather unavailable" />
            </div>
        );
    }

    if (!weather) {
        return (
            <div className="p-6 text-sm text-muted-foreground">
                No weather data available.
            </div>
        );
    }

    const temperatureUnit = unit === 'metric' ? 'C' : 'F';

    const windSpeedUnit = unit === 'metric' ? 'm/s' : 'mph';

    const visibility =
        unit === 'metric'
            ? `${(weather.visibility / 1000).toFixed(1)} km`
            : `${(weather.visibility / 1609.344).toFixed(1)} mi`;

    const metrics = [
        {
            label: 'Feels like',
            value: `${Math.round(weather.feelsLike)}°${temperatureUnit}`,
        },
        { label: 'Humidity', value: `${weather.humidity}%` },
        {
            label: 'Wind',
            value: `${Math.round(weather.windSpeed)} ${windSpeedUnit}`,
        },
        { label: 'Pressure', value: `${weather.pressure} hPa` },
        { label: 'Visibility', value: visibility },
        { label: 'Cloud cover', value: `${weather.cloudCover}%` },
    ];

    return (
        <div className="p-6">
            <Card className="max-w-3xl shadow-none">
                <CardHeader>
                    <CardDescription>Current weather</CardDescription>

                    <CardTitle className="text-xl">
                        {weather.location}, {weather.country}
                    </CardTitle>
                </CardHeader>

                <CardContent className="space-y-6">
                    <div className="flex flex-wrap items-baseline gap-4">
                        <p className="font-mono text-6xl font-medium tracking-tight tabular-nums">
                            {Math.round(weather.temperature)}°{temperatureUnit}
                        </p>

                        <Badge variant="secondary" className="capitalize">
                            {weather.description}
                        </Badge>
                    </div>

                    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {metrics.map((metric) => (
                            <div
                                key={metric.label}
                                className="rounded-md bg-secondary p-3"
                            >
                                <dt className="text-xs font-medium text-muted-foreground">
                                    {metric.label}
                                </dt>

                                <dd className="mt-1 font-mono text-sm font-medium tabular-nums">
                                    {metric.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </CardContent>
            </Card>
        </div>
    );
}
