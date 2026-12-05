<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class WeatherService
{
    /**
     * @return array{
     *     location: string,
     *     country: string,
     *     lat: float,
     *     lon: float,
     *     temperature: float,
     *     feelsLike: float,
     *     condition: string,
     *     description: string,
     *     icon: string,
     *     humidity: int,
     *     windSpeed: float,
     *     windDirection: int,
     *     pressure: int,
     *     visibility: int,
     *     cloudCover: int
     * }
     */
    public function getCurrentWeather(float $lat, float $lon, string $units): array
    {
        return Cache::remember(
            "weather:current:{$lat}:{$lon}:{$units}",
            config('weather.cache.current', 300),
            fn () => $this->fetchCurrentWeather($lat, $lon, $units)
        );
    }

    /**
     * @return array{
     *     location: string,
     *     country: string,
     *     lat: float,
     *     lon: float,
     *     temperature: float,
     *     feelsLike: float,
     *     condition: string,
     *     description: string,
     *     icon: string,
     *     humidity: int,
     *     windSpeed: float,
     *     windDirection: int,
     *     pressure: int,
     *     visibility: int,
     *     cloudCover: int
     * }
     */
    private function fetchCurrentWeather(float $lat, float $lon, string $units): array
    {
        $apiKey = config('services.openweather.key');

        if (! $apiKey) {
            throw new RuntimeException('OpenWeather API key is missing.');
        }

        $response = Http::acceptJson()
            ->timeout(10)
            ->get('https://api.openweathermap.org/data/2.5/weather', [
                'lat' => $lat,
                'lon' => $lon,
                'units' => $units,
                'appid' => $apiKey,
            ])
            ->throw();

        $payload = (array) $response->json();

        $condition = (array) data_get($payload, 'weather.0', []);

        return [
            'location' => (string) data_get($payload, 'name', ''),
            'country' => (string) data_get($payload, 'sys.country', ''),
            'lat' => (float) data_get($payload, 'coord.lat', $lat),
            'lon' => (float) data_get($payload, 'coord.lon', $lon),

            'temperature' => (float) data_get($payload, 'main.temp', 0),
            'feelsLike' => (float) data_get($payload, 'main.feels_like', 0),

            'condition' => (string) ($condition['main'] ?? ''),
            'description' => (string) ($condition['description'] ?? ''),
            'icon' => (string) ($condition['icon'] ?? ''),

            'humidity' => (int) data_get($payload, 'main.humidity', 0),
            'windSpeed' => (float) data_get($payload, 'wind.speed', 0),
            'windDirection' => (int) data_get($payload, 'wind.deg', 0),

            'pressure' => (int) data_get($payload, 'main.pressure', 0),
            'visibility' => (int) data_get($payload, 'visibility', 0),
            'cloudCover' => (int) data_get($payload, 'clouds.all', 0),
        ];
    }

    /**
     * Returns the next 24 hours in 3-hour steps (8 cells) from the free
     * OpenWeather 5-day / 3-hour forecast endpoint.
     *
     * @return array<int, array{
     *     time: string,
     *     temperature: float,
     *     feelsLike: float,
     *     humidity: int,
     *     windSpeed: float,
     *     windDirection: int,
     *     precipitationProbability: float,
     *     pressure: int,
     *     cloudCover: int,
     *     uvIndex: float,
     *     visibility: int,
     *     condition: string,
     *     description: string,
     *     icon: string
     * }>
     */
    public function getHourlyForecast(float $lat, float $lon, string $units): array
    {
        return Cache::remember(
            "weather:hourly:{$lat}:{$lon}:{$units}",
            config('weather.cache.hourly', 600),
            fn () => $this->fetchHourlyForecast($lat, $lon, $units)
        );
    }

    /**
     * @return array<int, array{
     *     time: string,
     *     temperature: float,
     *     feelsLike: float,
     *     humidity: int,
     *     windSpeed: float,
     *     windDirection: int,
     *     precipitationProbability: float,
     *     pressure: int,
     *     cloudCover: int,
     *     uvIndex: float,
     *     visibility: int,
     *     condition: string,
     *     description: string,
     *     icon: string
     * }>
     */
    private function fetchHourlyForecast(float $lat, float $lon, string $units): array
    {
        $apiKey = config('services.openweather.key');

        if (! $apiKey) {
            throw new RuntimeException('OpenWeather API key is missing.');
        }

        $response = Http::acceptJson()
            ->timeout(10)
            ->get('https://api.openweathermap.org/data/2.5/forecast', [
                'lat' => $lat,
                'lon' => $lon,
                'units' => $units,
                'appid' => $apiKey,
            ])
            ->throw();

        return $this->normalizeHourlyForecast((array) $response->json());
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<int, array{
     *     time: string,
     *     temperature: float,
     *     feelsLike: float,
     *     humidity: int,
     *     windSpeed: float,
     *     windDirection: int,
     *     precipitationProbability: float,
     *     pressure: int,
     *     cloudCover: int,
     *     uvIndex: float,
     *     visibility: int,
     *     condition: string,
     *     description: string,
     *     icon: string
     * }>
     */
    private function normalizeHourlyForecast(array $payload): array
    {
        $offsetSeconds = (int) data_get($payload, 'city.timezone', 0);
        $timezone = new \DateTimeZone(
            sprintf(
                '%s%02d:%02d',
                $offsetSeconds >= 0 ? '+' : '-',
                abs((int) ($offsetSeconds / 3600)),
                abs((int) (($offsetSeconds % 3600) / 60))
            )
        );

        return collect(data_get($payload, 'list', []))
            ->take(8)
            ->map(function (array $hour) use ($timezone): array {
                $condition = (array) data_get($hour, 'weather.0', []);

                return [
                    'time' => Carbon::createFromTimestamp((int) data_get($hour, 'dt', 0), $timezone)->toIso8601String(),
                    'temperature' => (float) data_get($hour, 'main.temp', 0),
                    'feelsLike' => (float) data_get($hour, 'main.feels_like', 0),
                    'humidity' => (int) data_get($hour, 'main.humidity', 0),
                    'windSpeed' => (float) data_get($hour, 'wind.speed', 0),
                    'windDirection' => (int) data_get($hour, 'wind.deg', 0),
                    'precipitationProbability' => (float) data_get($hour, 'pop', 0),
                    'pressure' => (int) data_get($hour, 'main.pressure', 0),
                    'cloudCover' => (int) data_get($hour, 'clouds.all', 0),
                    'uvIndex' => 0.0,
                    'visibility' => (int) data_get($hour, 'visibility', 0),
                    'condition' => (string) ($condition['main'] ?? ''),
                    'description' => (string) ($condition['description'] ?? ''),
                    'icon' => (string) ($condition['icon'] ?? ''),
                ];
            })
            ->values()
            ->all();
    }
}
