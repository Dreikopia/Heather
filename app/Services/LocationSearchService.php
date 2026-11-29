<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class LocationSearchService
{
    public function search(string $query): array
    {
        $response = Http::acceptJson()
            ->timeout(5)
            ->get('https://api.openweathermap.org/geo/1.0/direct', [
                'q' => $query,
                'limit' => 5,
                'appid' => config('services.openweather.key'),
            ]);

        $response->throw();

        return collect($response->json())
            ->map(fn ($location) => [
                'name' => $location['name'],
                'country' => $location['country'],
                'state' => $location['state'] ?? null,
                'lat' => $location['lat'],
                'lon' => $location['lon'],
            ])
            ->all();
    }
}
