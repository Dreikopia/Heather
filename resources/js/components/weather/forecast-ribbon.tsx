import { CloudOff, Droplet, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

import AlertError from '@/components/alert-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
    formatForecastDate,
    formatHourAmPm,
    temperatureUnit,
} from '@/lib/weather';
import { conditionVisual } from '@/lib/weather-visual';

import type { HourlyForecast, WeatherUnit } from '@/types/weather';

interface ForecastRibbonProps {
    forecast: HourlyForecast[] | null;
    loading: boolean;
    error: string | null;
    unit: WeatherUnit;
    onRetry: () => void;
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

export function ForecastRibbon({
    forecast,
    loading,
    error,
    unit,
    onRetry,
}: ForecastRibbonProps) {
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
                        onClick={onRetry}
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
                                const { Icon, tone } = conditionVisual(
                                    hour.icon,
                                    hour.condition,
                                );

                                const chance = precipitationChance(
                                    hour.precipitationProbability,
                                );

                                const time = localTimeParts(hour.time);
                                const hourLabel = formatHourAmPm(hour.time);

                                const previousDate =
                                    index > 0
                                        ? forecast[index - 1].time.slice(0, 10)
                                        : null;
                                const currentDate = hour.time.slice(0, 10);
                                const dayChanged =
                                    previousDate &&
                                    previousDate !== currentDate;

                                const isCurrentHour =
                                    index === 0 &&
                                    Math.abs(
                                        new Date(hour.time).getTime() - now,
                                    ) <=
                                        60 * 60 * 1000;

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
                                            isCurrentHour &&
                                                'border-b-2 border-primary pb-1',
                                        )}
                                    >
                                        <p className="min-h-3 text-[10px] text-muted-foreground">
                                            {dayChanged
                                                ? formatForecastDate(hour.time)
                                                : ''}
                                        </p>

                                        <time
                                            dateTime={hour.time}
                                            className={cn(
                                                'font-mono tabular-nums',
                                                isCurrentHour
                                                    ? 'text-xs font-medium text-foreground'
                                                    : 'text-xs text-muted-foreground',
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
