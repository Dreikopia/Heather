import { useCallback, useEffect, useState } from 'react';

import { getHourlyForecast } from '@/services/weather-service';

import type { Coordinates } from '@/types/location';
import type { HourlyForecast, WeatherUnit } from '@/types/weather';

export interface UseHourlyForecastResult {
    data: HourlyForecast[] | null;
    loading: boolean;
    error: string | null;
    retry: () => void;
}

export function useHourlyForecast(
    location: Coordinates,
    unit: WeatherUnit,
): UseHourlyForecastResult {
    const [data, setData] = useState<HourlyForecast[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryToken, setRetryToken] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const fetchForecast = async () => {
            setData(null);
            setLoading(true);
            setError(null);

            try {
                const hours = await getHourlyForecast({
                    lat: location.lat,
                    lon: location.lon,
                    units: unit,
                });

                if (!cancelled) {
                    setData(hours);
                }
            } catch {
                if (!cancelled) {
                    setError('Unable to retrieve the hourly forecast.');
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
    }, [location.lat, location.lon, unit, retryToken]);

    const retry = useCallback(() => {
        setRetryToken((token) => token + 1);
    }, []);

    return { data, loading, error, retry };
}
