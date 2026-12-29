<?php

use App\Features\Billing\Controllers\AdminPaymentController;
use App\Features\Billing\Controllers\PaymentController;
use App\Features\Billing\Controllers\PlanController;
use Illuminate\Support\Facades\Route;

Route::get('/plans', [PlanController::class, 'index']);
Route::get('/my/subscription', [PlanController::class, 'mySubscription'])->middleware(['auth:sanctum', 'active']);
Route::post('/payments', [PaymentController::class, 'store'])->middleware(['auth:sanctum', 'active', 'role:STUDENT', 'throttle:10,1']);
Route::get('/my/payments', [PaymentController::class, 'index'])->middleware(['auth:sanctum', 'active', 'role:STUDENT']);
Route::get('/admin/payments', [AdminPaymentController::class, 'index'])->middleware(['auth:sanctum', 'active', 'role:ADMIN']);
Route::post('/admin/payments/{id}/confirm', [AdminPaymentController::class, 'confirm'])->middleware(['auth:sanctum', 'active', 'role:ADMIN'])->whereNumber('id');
Route::post('/admin/payments/{id}/reject', [AdminPaymentController::class, 'reject'])->middleware(['auth:sanctum', 'active', 'role:ADMIN'])->whereNumber('id');
