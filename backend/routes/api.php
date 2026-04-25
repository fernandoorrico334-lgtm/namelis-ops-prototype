<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductionController;
use App\Http\Controllers\Api\TransportScanController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', fn (Illuminate\Http\Request $request) => $request->user());

    Route::get('/categories', [CategoryController::class, 'index']);

    Route::apiResource('/orders', OrderController::class)->only(['index', 'store', 'show']);
    Route::get('/orders/{order}/timeline', [OrderController::class, 'timeline']);
    Route::post('/orders/{order}/messages', [MessageController::class, 'store']);
    Route::post('/orders/{order}/transport-document', [DocumentController::class, 'transportDocument']);

    Route::get('/courier/jobs', [TransportScanController::class, 'jobs']);
    Route::post('/courier/scans', [TransportScanController::class, 'store']);

    Route::get('/production/jobs', [ProductionController::class, 'index']);
    Route::post('/production/jobs/{productionJob}/advance', [ProductionController::class, 'advance']);
});
