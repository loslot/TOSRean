<?php

use App\Features\AiTutor\Controllers\AiTutorController;
use Illuminate\Support\Facades\Route;

Route::get('/ai/usage', [AiTutorController::class, 'usage'])->middleware(['auth:sanctum', 'active']);
Route::post('/ai/ask', [AiTutorController::class, 'ask'])->middleware(['auth:sanctum', 'active', 'throttle:ai']);
Route::post('/ai/hint', [AiTutorController::class, 'hint'])->middleware(['auth:sanctum', 'active', 'role:STUDENT', 'throttle:ai']);
Route::post('/ai/fix', [AiTutorController::class, 'fix'])->middleware(['auth:sanctum', 'active', 'role:STUDENT', 'throttle:ai']);
Route::post('/ai/feedback', [AiTutorController::class, 'feedback'])->middleware(['auth:sanctum', 'active', 'role:STUDENT', 'throttle:ai']);
Route::get('/ai/messages', [AiTutorController::class, 'messages'])->middleware(['auth:sanctum', 'active']);
