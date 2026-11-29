<?php

use App\Http\Controllers\Api\LocationSearchController;
use App\Services\HealthCheckService;
use Illuminate\Support\Facades\Route;

Route::get('/health', function (HealthCheckService $healthCheck) {
    $result = $healthCheck->check();

    return response()->json(
        $result,
        $result['status'] === 'success' ? 200 : 503
    );
});

Route::get('/weather/search', [LocationSearchController::class, 'search']);
