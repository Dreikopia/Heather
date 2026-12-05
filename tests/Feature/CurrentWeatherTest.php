<?php

use Illuminate\Support\Facades\Http;

test('it returns normalized current weather', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response([
            'name' => 'Manila',
            'sys' => ['country' => 'PH'],
            'coord' => ['lat' => 14.5995, 'lon' => 120.9842],
            'dt' => 1700000000,
            'timezone' => 28800,
            'weather' => [
                [
                    'main' => 'Clouds',
                    'description' => 'scattered clouds',
                    'icon' => '03d',
                ],
            ],
            'main' => [
                'temp' => 30.5,
                'feels_like' => 34.2,
                'humidity' => 74,
                'pressure' => 1012,
            ],
            'wind' => ['speed' => 3.6, 'deg' => 180],
            'visibility' => 10000,
            'clouds' => ['all' => 40],
        ], 200),
    ]);

    $response = $this->getJson('/api/weather/current?lat=14.5995&lon=120.9842&units=metric');

    $response->assertOk()
        ->assertJson([
            'data' => [
                'location' => 'Manila',
                'country' => 'PH',
                'lat' => 14.5995,
                'lon' => 120.9842,
                'observedAt' => '2023-11-15T06:13:20+08:00',
                'temperature' => 30.5,
                'feelsLike' => 34.2,
                'condition' => 'Clouds',
                'description' => 'scattered clouds',
                'icon' => '03d',
                'humidity' => 74,
                'windSpeed' => 3.6,
                'windDirection' => 180,
                'pressure' => 1012,
                'visibility' => 10000,
                'cloudCover' => 40,
            ],
        ]);
});

test('it validates current weather parameters', function (array $params, string $field) {
    $response = $this->getJson('/api/weather/current?'.http_build_query($params));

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

test('it handles openweather service exceptions', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response(null, 500),
    ]);

    $response = $this->getJson('/api/weather/current?lat=14.5995&lon=120.9842&units=metric');

    $response->assertStatus(503)
        ->assertJson([
            'message' => 'Unable to retrieve weather data right now.',
        ]);
});

test('it handles a missing openweather api key', function () {
    config(['services.openweather.key' => null]);

    Http::fake();

    $response = $this->getJson('/api/weather/current?lat=14.5995&lon=120.9842&units=metric');

    $response->assertStatus(503);

    Http::assertNothingSent();
});
