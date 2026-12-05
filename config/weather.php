<?php

return [
    'cache' => [
        'current' => env('WEATHER_CACHE_CURRENT', 300),
        'hourly' => env('WEATHER_CACHE_HOURLY', 600),
        'search' => env('WEATHER_CACHE_SEARCH', 86400),
        'reverse_geocode' => env('WEATHER_CACHE_REVERSE_GEOCODE', 86400),
    ],
];
