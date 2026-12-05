<?php

use Illuminate\Support\Facades\Http;

test('it caches current weather per unit and refreshes after the ttl', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response([]),
    ]);

    $url = '/api/weather/current?lat=14.5995&lon=120.9842&units=metric';

    $this->getJson($url)->assertOk();
    $this->getJson($url)->assertOk();

    Http::assertSentCount(1);

    $this->getJson('/api/weather/current?lat=14.5995&lon=120.9842&units=imperial')
        ->assertOk();

    Http::assertSentCount(2);

    $this->travel(301)->seconds();

    $this->getJson($url)->assertOk();

    Http::assertSentCount(3);
});

test('it caches location searches', function () {
    Http::fake([
        'api.openweathermap.org/*' => Http::response([
            ['name' => 'London', 'country' => 'GB', 'lat' => 51.5074, 'lon' => -0.1278],
        ]),
    ]);

    $url = '/api/weather/search?query=London';

    $this->getJson($url)->assertOk();
    $this->getJson($url)->assertOk();

    Http::assertSentCount(1);
});
