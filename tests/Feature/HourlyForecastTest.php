<?php

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Uri;

test('it returns the next 24 hours in 3-hour steps of normalized hourly forecast', function () {
    Http::preventStrayRequests();

    $list = collect(range(0, 24))
        ->map(fn (int $index): array => [
            'dt' => 1700000000 + ($index * 10800),
            'main' => [
                'temp' => 30.5,
                'feels_like' => 34.2,
                'humidity' => 74,
                'pressure' => 1012,
            ],
            'weather' => [
                [
                    'main' => 'Clouds',
                    'description' => 'scattered clouds',
                    'icon' => '03d',
                ],
            ],
            'clouds' => ['all' => 40],
            'wind' => ['speed' => 3.6, 'deg' => 180],
            'pop' => 0.4,
            'visibility' => 10000,
        ])
        ->all();

    Http::fake([
        'api.openweathermap.org/*' => Http::response([
            'city' => ['timezone' => 28800],
            'list' => $list,
        ]),
    ]);

    $response = $this->getJson('/api/weather/hourly?lat=14.5995&lon=120.9842&units=metric');

    $response->assertOk()
        ->assertJsonCount(8, 'data')
        ->assertJsonPath('data.0.time', '2023-11-15T06:13:20+08:00')
        ->assertJsonPath('data.0.temperature', 30.5)
        ->assertJsonPath('data.0.feelsLike', 34.2)
        ->assertJsonPath('data.0.humidity', 74)
        ->assertJsonPath('data.0.windSpeed', 3.6)
        ->assertJsonPath('data.0.windDirection', 180)
        ->assertJsonPath('data.0.precipitationProbability', 0.4)
        ->assertJsonPath('data.0.pressure', 1012)
        ->assertJsonPath('data.0.cloudCover', 40)
        ->assertJsonPath('data.0.uvIndex', null)
        ->assertJsonPath('data.0.visibility', 10000)
        ->assertJsonPath('data.0.condition', 'Clouds')
        ->assertJsonPath('data.0.description', 'scattered clouds')
        ->assertJsonPath('data.0.icon', '03d')
        ->assertJsonPath('data.7.time', '2023-11-16T03:13:20+08:00');

    Http::assertSent(function (Request $request): bool {
        $query = Uri::of($request->url())->query()->all();

        return str_starts_with($request->url(), 'https://api.openweathermap.org/data/2.5/forecast?')
            && $query['lat'] === '14.5995'
            && $query['lon'] === '120.9842'
            && $query['units'] === 'metric';
    });
});

test('it validates hourly forecast parameters', function (array $params, string $field) {
    $response = $this->getJson('/api/weather/hourly?'.http_build_query($params));

    $response->assertUnprocessable()
        ->assertJsonValidationErrors([$field]);
})->with([
    'latitude out of range' => [
        ['lat' => 100, 'lon' => 120.9842, 'units' => 'metric'],
        'lat',
    ],
    'longitude out of range' => [
        ['lat' => 14.5995, 'lon' => 200, 'units' => 'metric'],
        'lon',
    ],
    'unsupported units' => [
        ['lat' => 14.5995, 'lon' => 120.9842, 'units' => 'kelvin'],
        'units',
    ],
    'missing coordinates' => [
        ['units' => 'metric'],
        'lat',
    ],
]);

test('it handles openweather hourly service exceptions', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response(null, 500),
    ]);

    $response = $this->getJson('/api/weather/hourly?lat=14.5995&lon=120.9842&units=metric');

    $response->assertStatus(503)
        ->assertJson([
            'message' => 'Unable to retrieve weather data right now.',
        ]);
});

test('it handles a missing openweather api key for hourly forecast', function () {
    config(['services.openweather.key' => null]);

    Http::preventStrayRequests();

    Http::fake([
        'api.openweathermap.org/*' => Http::response([], 200),
    ]);

    $response = $this->getJson('/api/weather/hourly?lat=14.5995&lon=120.9842&units=metric');

    $response->assertStatus(503);

    Http::assertNothingSent();
});
