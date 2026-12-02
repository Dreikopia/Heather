import api from '@/lib/api';

import type { ApiResponse } from '@/types/api';

import type {
    CurrentWeather,
    HourlyForecast,
    WeatherUnit,
} from '@/types/weather';

import type { Location, Coordinates } from '@/types/location';

interface HourlyParams extends Coordinates {
    units: WeatherUnit;
}
interface WeatherParams extends Coordinates {
    units: WeatherUnit;
}

export const getCurrentWeather = async (params: WeatherParams) => {
    const response = await api.get<ApiResponse<CurrentWeather>>(
        '/weather/current',
        {
            params,
        },
    );

    return response.data.data;
};

export const getHourlyForecast = async (params: HourlyParams) => {
    const response = await api.get<ApiResponse<HourlyForecast[]>>(
        '/weather/hourly',
        {
            params,
        },
    );

    return response.data.data;
};

export const searchLocations = async (query: string) => {
    const response = await api.get<ApiResponse<Location[]>>('/weather/search', {
        params: {
            query,
        },
    });

    return response.data.data;
};

export const reverseGeocode = async (coordinates: Coordinates) => {
    const response = await api.get<ApiResponse<Location>>(
        '/weather/reverse-geocode',
        {
            params: coordinates,
        },
    );

    return response.data.data;
};
