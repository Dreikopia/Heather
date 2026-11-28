<?php

namespace App\Services;

use Exception;
use Illuminate\Support\Facades\DB;

class HealthCheckService
{
    /**
     * Perform application health checks.
     *
     * @return array{status: string, message: string, checks: array<string, string>, timestamp: string}
     */
    public function check(): array
    {
        $databaseStatus = 'connected';

        try {
            DB::connection()->getPdo();
        } catch (Exception $e) {
            $databaseStatus = 'disconnected';
        }

        $isHealthy = $databaseStatus === 'connected';

        return [
            'status' => $isHealthy ? 'success' : 'error',
            'message' => $isHealthy ? 'App is working and database is connected' : 'Database connection failed',
            'checks' => [
                'database' => $databaseStatus,
            ],
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
