<?php

test('it reports the database as connected on the health endpoint', function () {
    $response = $this->getJson('/api/health');

    $response->assertOk()
        ->assertJsonPath('status', 'success')
        ->assertJsonPath('checks.database', 'connected');
});
