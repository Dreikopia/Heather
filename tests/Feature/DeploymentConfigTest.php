<?php

test('cache failover uses redis before the database', function () {
    expect(config('cache.stores.failover.stores'))->toBe(['redis', 'database']);
});

test('redis defaults to the installed predis client', function () {
    expect(config('database.redis.client'))->toBe('predis');
});
