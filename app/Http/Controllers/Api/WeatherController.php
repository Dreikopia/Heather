<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CurrentWeatherRequest;
use App\Services\WeatherService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use RuntimeException;

class WeatherController extends Controller
{
    public function current(CurrentWeatherRequest $request, WeatherService $weatherService): JsonResponse
    {
        try {
            $weather = $weatherService->getCurrentWeather(
                $request->float('lat'),
                $request->float('lon'),
                $request->string('units')->toString(),
            );

            return response()->json([
                'data' => $weather,
            ]);
        } catch (ConnectionException|RequestException|RuntimeException $e) {
            report($e);

            return response()->json([
                'message' => 'Unable to retrieve weather data right now.',
            ], 503);
        }
    }
}
