<?php

use Illuminate\Support\Facades\Route;

// The dashboard is a separate React app. This service only answers the API.
Route::get('/', fn () => response()->json([
    'name' => config('app.name'),
    'api' => url('/api'),
    'health' => url('/up'),
]))->withoutMiddleware('web');
