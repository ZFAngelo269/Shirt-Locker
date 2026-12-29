<?php

use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\RandomizerController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\ShirtController;
use App\Http\Controllers\WearController;
use App\Http\Controllers\ColorController;
use Illuminate\Support\Facades\Route;

Route::get('shirts/options', [ShirtController::class, 'options']);
Route::put('shirts/{shirt}/favorite', [ShirtController::class, 'favorite']);
Route::apiResource('shirts', ShirtController::class);

Route::get('wears/check', [WearController::class, 'check']);
Route::apiResource('wears', WearController::class)->only(['index', 'store', 'destroy']);

Route::get('settings', [SettingController::class, 'show']);
Route::put('settings', [SettingController::class, 'update']);

Route::get('randomizer/pick', [RandomizerController::class, 'pick']);
Route::put('randomizer/excluded', [RandomizerController::class, 'setExcluded']);

Route::get('analytics', [AnalyticsController::class, 'index']);
Route::get('export', [ExportController::class, 'index']);

Route::get('/colors', [ColorController::class, 'index']);
Route::post('/colors', [ColorController::class, 'store']);
Route::put('/colors/{color}', [ColorController::class, 'update']);
Route::delete('/colors/{color}', [ColorController::class, 'destroy']);