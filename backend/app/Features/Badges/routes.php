<?php

use App\Features\Badges\Controllers\BadgeController;
use Illuminate\Support\Facades\Route;

Route::get('/badges', [BadgeController::class, 'index'])->middleware('auth:sanctum');
