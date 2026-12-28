<?php

use App\Features\AiTutor\Controllers\AiTutorController;
use Illuminate\Support\Facades\Route;

Route::get('/ai/usage', [AiTutorController::class, 'usage'])->middleware('auth:sanctum');
Route::post('/ai/ask', [AiTutorController::class, 'ask'])->middleware('auth:sanctum');
Route::post('/ai/hint', [AiTutorController::class, 'hint'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::post('/ai/fix', [AiTutorController::class, 'fix'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::post('/ai/feedback', [AiTutorController::class, 'feedback'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::get('/ai/messages', [AiTutorController::class, 'messages'])->middleware('auth:sanctum');
