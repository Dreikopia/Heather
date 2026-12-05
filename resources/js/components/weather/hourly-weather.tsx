import { useState } from 'react';

import AlertError from '@/components/alert-error';
import {
    HOURLY_METRIC_KEYS,
    getHourlyMetric,
    type HourlyMetricKey,
} from '@/components/charts/hourly-chart-config';
import { HourlyChart } from '@/components/charts/hourly-chart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import type { Location } from '@/types/location';
import type { HourlyForecast, WeatherUnit } from '@/types/weather';

interface HourlyWeatherProps {
    location: Location;
    unit: WeatherUnit;
    forecast: HourlyForecast[] | null;
    loading: boolean;
    error: string | null;
    onRetry: () => void;
}

function HourlyWeatherSkeleton() {
    return (
        <div className="space-y-4">
            <Skeleton className="h-8 w-full max-w-3xl" />
            <Skeleton className="h-[240px] w-full" />
        </div>
    );
}

export function HourlyWeather({
    location,
    unit,
    forecast,
    loading,
    error,
    onRetry,
}: HourlyWeatherProps) {
    const [metric, setMetric] = useState<HourlyMetricKey>('overview');

    return (
        <Card className="gap-5 py-5 shadow-none">
            <CardHeader>
                <CardTitle className="text-xl">Hourly forecast</CardTitle>

                <p className="text-xs text-muted-foreground">
                    Next 24 hours · 3-hour steps · {location.name}
                </p>
            </CardHeader>

            <CardContent>
                {loading && <HourlyWeatherSkeleton />}

                {!loading && error && (
                    <div className="space-y-3">
                        <AlertError
                            errors={[error]}
                            title="Forecast unavailable"
                        />

                        <Button variant="outline" size="sm" onClick={onRetry}>
                            Try again
                        </Button>
                    </div>
                )}

                {!loading && !error && forecast && forecast.length === 0 && (
                    <div className="flex h-[240px] items-center justify-center rounded-md bg-secondary px-6">
                        <p className="text-center text-sm text-muted-foreground">
                            No hourly forecast available for this location.
                        </p>
                    </div>
                )}

                {!loading && !error && forecast && forecast.length > 0 && (
                    <Tabs
                        value={metric}
                        onValueChange={(value) =>
                            setMetric(value as HourlyMetricKey)
                        }
                        className="w-full"
                    >
                        <div className="-mx-1 overflow-x-auto px-1 pb-1">
                            <TabsList className="h-auto w-max justify-start gap-1 rounded-none bg-transparent p-0">
                                {HOURLY_METRIC_KEYS.map((key) => (
                                    <TabsTrigger
                                        key={key}
                                        value={key}
                                        className="h-8 rounded-sm px-2.5 text-[13px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground"
                                    >
                                        {getHourlyMetric(key).tabLabel}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </div>

                        {HOURLY_METRIC_KEYS.map((key) => {
                            const metricConfig = getHourlyMetric(key);

                            return (
                                <TabsContent
                                    key={key}
                                    value={key}
                                    className="mt-4"
                                >
                                    <div className="mb-2 flex items-baseline justify-between gap-4">
                                        <p className="text-sm text-muted-foreground">
                                            {metricConfig.label}
                                        </p>

                                        {metricConfig.unit(unit) !== '' && (
                                            <p className="font-mono text-xs text-muted-foreground tabular-nums">
                                                {metricConfig.unit(unit)}
                                            </p>
                                        )}
                                    </div>

                                    <HourlyChart
                                        hours={forecast}
                                        metric={key}
                                        unit={unit}
                                    />
                                </TabsContent>
                            );
                        })}
                    </Tabs>
                )}
            </CardContent>
        </Card>
    );
}
