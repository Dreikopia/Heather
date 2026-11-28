<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'dashboard')->name('dashboard');
Route::redirect('/dashboard', '/');
