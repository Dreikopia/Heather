import type { Coordinates } from './location';

export type WeatherUnit = 'metric' | 'imperial';

export interface CurrentWeather extends Coordinates {
    location: string;
    country: string;
    observedAt: string | null;

    temperature: number;
    feelsLike: number;

    condition: string;
    description: string;
    icon: string;

    humidity: number;
    windSpeed: number;
    windDirection: number;

    pressure: number;
    visibility: number | null;
    cloudCover: number;
}

export interface HourlyForecast {
    time: string;
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    windDirection: number;
    precipitationProbability: number;
    pressure: number;
    cloudCover: number;
    uvIndex: number | null;
    visibility: number | null;
    condition: string;
    description: string;
    icon: string;
}
