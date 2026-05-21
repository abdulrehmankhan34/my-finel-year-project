<?php

use App\Http\Controllers\Api\AdminStatsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\PointController;
use App\Http\Controllers\Api\RewardController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/signup', [AuthController::class, 'signup']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

Route::get('/rewards', [RewardController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/customers/{customer}', [CustomerController::class, 'show']);
    Route::get('/customers/{customer}/transactions', [CustomerController::class, 'transactions']);

    Route::post('/rewards/{reward}/redeem', [RewardController::class, 'redeem']);

    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites/toggle', [FavoriteController::class, 'toggle']);
    Route::delete('/favorites/{reward}', [FavoriteController::class, 'destroy']);

    Route::post('/points/earn', [PointController::class, 'earn']);

    Route::middleware('admin')->group(function () {
        Route::get('/admin/dashboard', [AdminStatsController::class, 'dashboard']);

        Route::get('/customers', [CustomerController::class, 'index']);
        Route::post('/customers', [CustomerController::class, 'store']);
        Route::patch('/customers/{customer}', [CustomerController::class, 'update']);

        Route::post('/rewards', [RewardController::class, 'store']);
        Route::patch('/rewards/{reward}', [RewardController::class, 'update']);

        Route::post('/points/redeem', [PointController::class, 'redeem']);
        Route::post('/points/adjust', [PointController::class, 'adjust']);
    });
});
