<?php

use Illuminate\Support\Facades\Http;

test('it returns a reversed geocoded location', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response([
            [
                'name' => 'Makati',
                'country' => 'PH',
                'state' => 'Metro Manila',
                'lat' => 14.5547,
                'lon' => 121.0244,
            ],
        ], 200),
    ]);

    $response = $this->getJson('/api/weather/reverse-geocode?lat=14.5547&lon=121.0244');

    $response->assertOk()
        ->assertJson([
            'data' => [
                'name' => 'Makati',
                'country' => 'PH',
                'state' => 'Metro Manila',
                'lat' => 14.5547,
                'lon' => 121.0244,
            ],
        ]);
});

test('it falls back to generic coordinates when nowhere is found', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response([], 200),
    ]);

    $response = $this->getJson('/api/weather/reverse-geocode?lat=0&lon=0');

    $response->assertOk()
        ->assertJson([
            'data' => [
                'name' => 'My location',
                'country' => '',
                'state' => null,
                'lat' => 0,
                'lon' => 0,
            ],
        ]);
});

test('it validates reverse geocode parameters', function (array $params, string $field) {
    $response = $this->getJson('/api/weather/reverse-geocode?'.http_build_query($params));

    $response->assertUnprocessable()
        ->assertJsonValidationErrors([$field]);
})->with([
    'latitude out of range' => [
        ['lat' => 100, 'lon' => 121.0244],
        'lat',
    ],
    'longitude out of range' => [
        ['lat' => 14.5547, 'lon' => 200],
        'lon',
    ],
    'missing coordinates' => [
        [],
        'lat',
    ],
]);

test('it handles openweather service exceptions', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response(null, 500),
    ]);

    $response = $this->getJson('/api/weather/reverse-geocode?lat=14.5547&lon=121.0244');

    $response->assertStatus(503)
        ->assertJson([
            'message' => 'Unable to determine your location right now.',
        ]);
});

test('it handles a missing openweather api key for reverse geocoding', function () {
    config(['services.openweather.key' => null]);

    Http::fake();

    $response = $this->getJson('/api/weather/reverse-geocode?lat=14.5547&lon=121.0244');

    $response->assertStatus(503);

    Http::assertNothingSent();
});
