<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class LocationSearchService
{
    /**
     * @return array<int, array{
     *     name: string,
     *     country: string,
     *     state: string|null,
     *     lat: float,
     *     lon: float
     * }>
     */
    public function search(string $query): array
    {
        $query = trim(mb_strtolower($query));

        return Cache::remember(
            "location:search:{$query}",
            config('weather.cache.search', 86400),
            fn () => $this->searchApi($query)
        );
    }

    /**
     * @return array<int, array{
     *     name: string,
     *     country: string,
     *     state: string|null,
     *     lat: float,
     *     lon: float
     * }>
     */
    private function searchApi(string $query): array
    {
        $response = Http::acceptJson()
            ->timeout(30)
            ->get('https://api.openweathermap.org/geo/1.0/direct', [
                'q' => $query,
                'limit' => 5,
                'appid' => $this->apiKey(),
            ]);

        $response->throw();

        $locations = (array) $response->json();

        return array_values(array_map(function (mixed $location): array {
            $location = (array) $location;

            return [
                'name' => (string) ($location['name'] ?? ''),
                'country' => (string) ($location['country'] ?? ''),
                'state' => isset($location['state']) ? (string) $location['state'] : null,
                'lat' => (float) ($location['lat'] ?? 0),
                'lon' => (float) ($location['lon'] ?? 0),
            ];
        }, $locations));
    }

    /**
     * @return array{
     *     name: string,
     *     country: string,
     *     state: string|null,
     *     lat: float,
     *     lon: float
     * }
     */
    public function reverse(float $lat, float $lon): array
    {
        return Cache::remember(
            "reverse_geocode:{$lat}:{$lon}",
            config('weather.cache.reverse_geocode', 86400),
            fn () => $this->reverseApi($lat, $lon)
        );
    }

    /**
     * @return array{
     *     name: string,
     *     country: string,
     *     state: string|null,
     *     lat: float,
     *     lon: float
     * }
     */
    private function reverseApi(float $lat, float $lon): array
    {
        $response = Http::acceptJson()
            ->timeout(30)
            ->get('https://api.openweathermap.org/geo/1.0/reverse', [
                'lat' => $lat,
                'lon' => $lon,
                'limit' => 1,
                'appid' => $this->apiKey(),
            ]);

        $response->throw();

        $location = (array) data_get($response->json(), 0, []);

        return [
            'name' => (string) data_get($location, 'name', '') ?: 'My location',
            'country' => (string) data_get($location, 'country', ''),
            'state' => data_get($location, 'state'),
            'lat' => (float) data_get($location, 'lat', $lat),
            'lon' => (float) data_get($location, 'lon', $lon),
        ];
    }

    private function apiKey(): string
    {
        $key = config('services.openweather.key');

        if (! $key) {
            throw new RuntimeException('OpenWeather API key is missing.');
        }

        return $key;
    }
}
