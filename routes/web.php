<?php

use Illuminate\Support\Facades\Route;

// Serve the built React app (npm run build -> public/app/index.html).
// /api routes are registered separately and are never caught here.
Route::get('/{any?}', function () {
    return response()->file(public_path('app/index.html'));
})->where('any', '^(?!api).*$');
