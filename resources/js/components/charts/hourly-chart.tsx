import { useMemo } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
} from 'recharts';

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from '@/components/ui/chart';
import {
    buildChartData,
    getHourlyMetric,
    type HourlyChartPoint,
    type HourlyMetricKey,
} from '@/components/charts/hourly-chart-config';

import type { HourlyForecast, WeatherUnit } from '@/types/weather';

interface HourlyChartProps {
    hours: HourlyForecast[];
    metric: HourlyMetricKey;
    unit: WeatherUnit;
}

export function HourlyChart({ hours, metric, unit }: HourlyChartProps) {
    const config = getHourlyMetric(metric);

    const data = useMemo(
        () => buildChartData(hours, config, unit),
        [hours, config, unit],
    );

    const summary = useMemo(() => {
        const values = data.map((point) => point.value);

        if (values.length === 0) {
            return `${config.label} forecast. No data available.`;
        }

        const low = config.format(Math.min(...values), unit);
        const high = config.format(Math.max(...values), unit);

        return `${config.label} for the next ${data.length * 3} hours, from ${low} to ${high}.`;
    }, [config, data, unit]);

    const normalValue = useMemo(() => {
        if (!config.normal || !hours || hours.length === 0) {
            return null;
        }

        const values = hours
            .map((hour) => config.normal!(hour, unit))
            .filter((value) => Number.isFinite(value));

        if (values.length === 0) {
            return null;
        }

        const avg =
            values.reduce((sum, value) => sum + value, 0) / values.length;

        return config.format(avg, unit);
    }, [config, hours, unit]);

    if (!hours || hours.length === 0) {
        return null;
    }

    if (data.length === 0) {
        return (
            <div className="flex h-[240px] items-center justify-center rounded-md bg-secondary px-6">
                <p className="text-center text-sm text-muted-foreground">
                    No {config.label.toLowerCase()} data available for this
                    location.
                </p>
            </div>
        );
    }

    const chartConfig = {
        value: {
            label: config.label,
            color: config.color,
        },
    } satisfies ChartConfig;

    const domain: [number | string, number | string] = config.domain ?? [
        'dataMin - 2',
        'dataMax + 2',
    ];

    const isBar = config.kind === 'bar';

    const grid = (
        <CartesianGrid
            vertical={false}
            stroke="var(--border)"
            strokeOpacity={0.4}
        />
    );

    const xAxis = (
        <XAxis
            dataKey="hour"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            minTickGap={64}
        />
    );

    const yAxis = (
        <YAxis
            domain={domain}
            tickLine={false}
            axisLine={false}
            width={42}
            tickMargin={4}
            tickFormatter={(value: number) => config.axisFormat(value)}
        />
    );

    const tooltip = (
        <ChartTooltip
            cursor={
                isBar
                    ? { fill: 'var(--muted)', opacity: 0.6 }
                    : { stroke: 'var(--border)', strokeWidth: 1 }
            }
            content={
                <ChartTooltipContent
                    className="border-border bg-popover text-popover-foreground shadow-[0_12px_32px_rgb(20_24_26_/_0.12)] dark:shadow-[0_12px_32px_rgb(0_0_0_/_0.48)]"
                    labelFormatter={(_, payload) => {
                        const point = payload?.[0]?.payload as
                            | HourlyChartPoint
                            | undefined;

                        if (!point) {
                            return null;
                        }

                        return (
                            <div className="flex flex-col gap-0.5">
                                <span className="font-medium text-foreground">
                                    {point.label}
                                </span>
                                <span className="text-[11px] font-normal text-muted-foreground">
                                    {point.condition}
                                    {point.detail ? ` · ${point.detail}` : ''}
                                </span>
                                {normalValue && (
                                    <span className="text-[11px] font-normal text-muted-foreground">
                                        Normal: {normalValue}
                                    </span>
                                )}
                            </div>
                        );
                    }}
                    formatter={(value) => (
                        <div className="flex w-full items-center justify-between gap-6">
                            <span className="text-muted-foreground">
                                {config.label}
                            </span>
                            <span className="font-mono font-medium text-foreground tabular-nums">
                                {config.format(Number(value), unit)}
                            </span>
                        </div>
                    )}
                />
            }
        />
    );

    return (
        <div>
            <p className="sr-only">{summary}</p>

            <ChartContainer
                key={metric}
                config={chartConfig}
                className="aspect-auto h-[240px] w-full animate-in fade-in-0 motion-reduce:animate-none"
            >
                {isBar ? (
                    <BarChart
                        data={data}
                        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                        accessibilityLayer
                        aria-label={`${config.label}, ${data.length} hours`}
                    >
                        {grid}
                        {xAxis}
                        {yAxis}
                        {tooltip}
                        <Bar
                            dataKey="value"
                            name={config.label}
                            fill="var(--color-value)"
                            radius={[2, 2, 0, 0]}
                            isAnimationActive={false}
                        />
                    </BarChart>
                ) : (
                    <AreaChart
                        data={data}
                        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                        accessibilityLayer
                        aria-label={`${config.label}, ${data.length} hours`}
                    >
                        {grid}
                        {xAxis}
                        {yAxis}
                        {tooltip}
                        <Area
                            type="monotone"
                            dataKey="value"
                            name={config.label}
                            stroke="var(--color-value)"
                            fill="var(--color-value)"
                            fillOpacity={0.14}
                            strokeWidth={1.5}
                            dot={false}
                            activeDot={{ r: 3, strokeWidth: 0 }}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                )}
            </ChartContainer>
        </div>
    );
}
