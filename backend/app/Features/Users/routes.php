<?php

use App\Features\Users\Controllers\AdminUserController;
use App\Features\Users\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/users/me', [ProfileController::class, 'show'])->middleware('auth:sanctum');
Route::patch('/users/me', [ProfileController::class, 'update'])->middleware('auth:sanctum');
Route::get('/admin/users', [AdminUserController::class, 'index'])->middleware(['auth:sanctum', 'role:ADMIN']);
Route::post('/admin/users', [AdminUserController::class, 'store'])->middleware(['auth:sanctum', 'role:ADMIN']);
Route::patch('/admin/users/{id}', [AdminUserController::class, 'update'])->middleware(['auth:sanctum', 'role:ADMIN']);
Route::post('/admin/users/{id}/reset-password', [AdminUserController::class, 'resetPassword'])->middleware(['auth:sanctum', 'role:ADMIN']);
