<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LocationSearchRequest;
use App\Services\LocationSearchService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use RuntimeException;

class LocationSearchController extends Controller
{
    public function search(LocationSearchRequest $request, LocationSearchService $locationSearch): JsonResponse
    {
        try {
            $locations = $locationSearch->search(
                $request->string('query')->toString()
            );

            return response()->json([
                'data' => $locations,
            ]);

        } catch (ConnectionException|RequestException|RuntimeException $e) {
            report($e);

            return response()->json([
                'message' => 'Unable to search locations right now',
            ], 503);
        }
    }
}
