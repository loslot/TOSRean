<?php

use App\Features\Users\Controllers\AdminUserController;
use App\Features\Users\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/users/me', [ProfileController::class, 'show'])->middleware(['auth:sanctum', 'active']);
Route::patch('/users/me', [ProfileController::class, 'update'])->middleware(['auth:sanctum', 'active']);
Route::get('/admin/users', [AdminUserController::class, 'index'])->middleware(['auth:sanctum', 'active', 'role:ADMIN']);
Route::patch('/admin/users/{id}', [AdminUserController::class, 'update'])->middleware(['auth:sanctum', 'active', 'role:ADMIN'])->whereNumber('id');
