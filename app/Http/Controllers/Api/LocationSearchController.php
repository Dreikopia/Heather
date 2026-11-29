<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\LocationSearchService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Request;

class LocationSearchController extends Controller
{
    public function search(Request $request, LocationSearchService $locationSearch)
    {
        $validated = $request->validate([
            'query' => ['required', 'string', 'min:2', 'max:100'],
        ]);

        try {
            $locations = $locationSearch->search(
                $validated['query']
            );

            return response()->json([
                'data' => $locations,
            ]);

        } catch (ConnectionException|RequestException $e) {
            return response()->json([
                'message' => 'Unable to search locations right now',
            ], 500);
        }
    }
}
