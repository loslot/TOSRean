<?php

use App\Features\Billing\Controllers\AdminPaymentController;
use App\Features\Billing\Controllers\PaymentController;
use App\Features\Billing\Controllers\PlanController;
use Illuminate\Support\Facades\Route;

Route::get('/plans', [PlanController::class, 'index']);
Route::get('/my/subscription', [PlanController::class, 'mySubscription'])->middleware('auth:sanctum');
Route::post('/payments', [PaymentController::class, 'store'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::get('/my/payments', [PaymentController::class, 'index'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::get('/admin/payments', [AdminPaymentController::class, 'index'])->middleware(['auth:sanctum', 'role:ADMIN']);
Route::post('/admin/payments/{id}/confirm', [AdminPaymentController::class, 'confirm'])->middleware(['auth:sanctum', 'role:ADMIN']);
Route::post('/admin/payments/{id}/reject', [AdminPaymentController::class, 'reject'])->middleware(['auth:sanctum', 'role:ADMIN']);
