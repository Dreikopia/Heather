<?php

use Illuminate\Support\Facades\Http;

test('it rate limits weather api requests', function () {
    Http::preventStrayRequests();
    Http::fake([
        'api.openweathermap.org/*' => Http::response([]),
    ]);

    $url = '/api/weather/current?lat=14.5995&lon=120.9842&units=metric';

    foreach (range(1, 60) as $attempt) {
        $this->getJson($url)->assertOk();
    }

    $this->getJson($url)
        ->assertStatus(429)
        ->assertJson(['message' => 'Too many requests. Please try again shortly.'])
        ->assertHeader('Retry-After');

    // The bucket is shared across all weather endpoints.
    $this->getJson('/api/weather/search?query=London')
        ->assertStatus(429);
});
