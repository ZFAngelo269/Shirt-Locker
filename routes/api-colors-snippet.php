<?php
// Paste into routes/api.php (and add: use App\Http\Controllers\ColorController;)

Route::get('/colors', [ColorController::class, 'index']);
Route::post('/colors', [ColorController::class, 'store']);
Route::put('/colors/{color}', [ColorController::class, 'update']);
Route::delete('/colors/{color}', [ColorController::class, 'destroy']);
