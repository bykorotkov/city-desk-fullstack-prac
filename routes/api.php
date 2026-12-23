<?php

use App\Http\Controllers\Api\CityController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\HistoryController;
use App\Http\Controllers\Api\WeatherController;
use App\Http\Middleware\EnsureGuest;
use Illuminate\Support\Facades\Route;

Route::middleware([EnsureGuest::class, 'throttle:60,1'])->group(function () {
    Route::get('/cities', [CityController::class, 'search']);
    Route::get('/weather', [WeatherController::class, 'show']);
    Route::get('/weather/compare', [WeatherController::class, 'compare']);

    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites', [FavoriteController::class, 'store']);
    Route::patch('/favorites/{favorite}', [FavoriteController::class, 'update']);
    Route::delete('/favorites/{favorite}', [FavoriteController::class, 'destroy']);

    Route::get('/history', [HistoryController::class, 'index']);
    Route::delete('/history', [HistoryController::class, 'destroy']);
});
