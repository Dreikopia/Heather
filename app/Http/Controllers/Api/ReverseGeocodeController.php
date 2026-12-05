<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReverseGeocodeRequest;
use App\Services\LocationSearchService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use RuntimeException;

class ReverseGeocodeController extends Controller
{
    public function show(ReverseGeocodeRequest $request, LocationSearchService $locationSearch): JsonResponse
    {
        try {
            $location = $locationSearch->reverse(
                $request->float('lat'),
                $request->float('lon'),
            );

            return response()->json([
                'data' => $location,
            ]);
        } catch (ConnectionException|RequestException|RuntimeException $e) {
            report($e);

            return response()->json([
                'message' => 'Unable to determine your location right now.',
            ], 503);
        }
    }
}
