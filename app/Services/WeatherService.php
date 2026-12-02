<?php

namespace App\Services;

use Carbon\Carbon;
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
        $apiKey = config('services.openweather.key');

        if (! $apiKey) {
            throw new RuntimeException('OpenWeather API key is missing.');
        }

        $response = Http::acceptJson()
            ->timeout(10)
            ->get('https://api.openweathermap.org/data/3.0/onecall', [
                'lat' => $lat,
                'lon' => $lon,
                'units' => $units,
                'appid' => $apiKey,
                'exclude' => 'current,minutely,daily,alerts',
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
        $timezone = (string) (data_get($payload, 'timezone') ?: 'UTC');

        return collect(data_get($payload, 'hourly', []))
            ->take(24)
            ->map(function (array $hour) use ($timezone): array {
                $condition = (array) data_get($hour, 'weather.0', []);

                return [
                    'time' => Carbon::createFromTimestamp((int) data_get($hour, 'dt', 0), $timezone)->toIso8601String(),
                    'temperature' => (float) data_get($hour, 'temp', 0),
                    'feelsLike' => (float) data_get($hour, 'feels_like', 0),
                    'humidity' => (int) data_get($hour, 'humidity', 0),
                    'windSpeed' => (float) data_get($hour, 'wind_speed', 0),
                    'windDirection' => (int) data_get($hour, 'wind_deg', 0),
                    'precipitationProbability' => (float) data_get($hour, 'pop', 0),
                    'pressure' => (int) data_get($hour, 'pressure', 0),
                    'cloudCover' => (int) data_get($hour, 'clouds', 0),
                    'uvIndex' => (float) data_get($hour, 'uvi', 0),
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
