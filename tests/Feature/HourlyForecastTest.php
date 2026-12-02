<?php

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Uri;

test('it returns the next 24 hours of normalized hourly forecast', function () {
    Http::preventStrayRequests();

    $hourly = collect(range(0, 24))
        ->map(fn (int $index): array => [
            'dt' => 1700000000 + ($index * 3600),
            'temp' => 30.5,
            'feels_like' => 34.2,
            'humidity' => 74,
            'wind_speed' => 3.6,
            'wind_deg' => 180,
            'pop' => 0.4,
            'pressure' => 1012,
            'clouds' => 40,
            'uvi' => 7.5,
            'visibility' => 10000,
            'weather' => [
                [
                    'main' => 'Clouds',
                    'description' => 'scattered clouds',
                    'icon' => '03d',
                ],
            ],
        ])
        ->all();

    Http::fake([
        'api.openweathermap.org/*' => Http::response([
            'timezone' => 'Asia/Manila',
            'hourly' => $hourly,
        ]),
    ]);

    $response = $this->getJson('/api/weather/hourly?lat=14.5995&lon=120.9842&units=metric');

    $response->assertOk()
        ->assertJsonCount(24, 'data')
        ->assertJsonPath('data.0.time', '2023-11-15T06:13:20+08:00')
        ->assertJsonPath('data.0.temperature', 30.5)
        ->assertJsonPath('data.0.feelsLike', 34.2)
        ->assertJsonPath('data.0.humidity', 74)
        ->assertJsonPath('data.0.windSpeed', 3.6)
        ->assertJsonPath('data.0.windDirection', 180)
        ->assertJsonPath('data.0.precipitationProbability', 0.4)
        ->assertJsonPath('data.0.pressure', 1012)
        ->assertJsonPath('data.0.cloudCover', 40)
        ->assertJsonPath('data.0.uvIndex', 7.5)
        ->assertJsonPath('data.0.visibility', 10000)
        ->assertJsonPath('data.0.condition', 'Clouds')
        ->assertJsonPath('data.0.description', 'scattered clouds')
        ->assertJsonPath('data.0.icon', '03d');

    Http::assertSent(function (Request $request): bool {
        $query = Uri::of($request->url())->query()->all();

        return str_starts_with($request->url(), 'https://api.openweathermap.org/data/3.0/onecall?')
            && $query['lat'] === '14.5995'
            && $query['lon'] === '120.9842'
            && $query['units'] === 'metric'
            && $query['exclude'] === 'current,minutely,daily,alerts';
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
