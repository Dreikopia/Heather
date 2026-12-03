<?php

use App\Http\Controllers\Api\LocationSearchController;
use App\Http\Controllers\Api\ReverseGeocodeController;
use App\Http\Controllers\Api\WeatherController;
use App\Services\HealthCheckService;
use Illuminate\Support\Facades\Route;

Route::get('/health', function (HealthCheckService $healthCheck) {
    $result = $healthCheck->check();

    return response()->json(
        $result,
        $result['status'] === 'success' ? 200 : 503
    );
});

Route::middleware('throttle:weather')->group(function () {
    Route::get('/weather/search', [LocationSearchController::class, 'search']);

    Route::get('/weather/reverse-geocode', [ReverseGeocodeController::class, 'show']);

    Route::get('/weather/current', [WeatherController::class, 'current']);

    Route::get('/weather/hourly', [WeatherController::class, 'hourly']);
});
