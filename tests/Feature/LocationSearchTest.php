<?php

use Illuminate\Support\Facades\Http;

test('it returns location search results', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response([
            [
                'name' => 'London',
                'country' => 'GB',
                'lat' => 51.5074,
                'lon' => -0.1278,
            ],
        ], 200),
    ]);

    $response = $this->getJson('/api/weather/search?query=London');

    $response->assertOk()
        ->assertJson([
            'data' => [
                [
                    'name' => 'London',
                    'country' => 'GB',
                    'state' => null,
                    'lat' => 51.5074,
                    'lon' => -0.1278,
                ],
            ],
        ]);
});

test('it validates search query length', function () {
    $response = $this->getJson('/api/weather/search?query=a');

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['query']);
});

test('it handles openweather service exceptions', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response(null, 500),
    ]);

    $response = $this->getJson('/api/weather/search?query=London');

    $response->assertStatus(503)
        ->assertJson([
            'message' => 'Unable to search locations right now',
        ]);
});

test('it handles a missing openweather api key for search', function () {
    config(['services.openweather.key' => null]);

    Http::fake();

    $response = $this->getJson('/api/weather/search?query=London');

    $response->assertStatus(503);

    Http::assertNothingSent();
});
