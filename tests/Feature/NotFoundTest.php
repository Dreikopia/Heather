<?php

test('it returns 404 inertia page for missing routes', function () {
    $response = $this->get('/non-existent-route-for-testing');
    $response->assertStatus(404);
});
