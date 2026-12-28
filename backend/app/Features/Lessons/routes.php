<?php

use App\Features\Lessons\Controllers\LessonController;
use App\Features\Lessons\Controllers\LessonPreviewController;
use App\Features\Lessons\Controllers\SectionController;
use App\Features\Lessons\Controllers\YouTubeController;
use Illuminate\Support\Facades\Route;

Route::get('/lessons/{id}/preview', [LessonPreviewController::class, 'show']);
Route::post('/instructor/courses/{id}/sections', [SectionController::class, 'store'])->middleware(['auth:sanctum', 'role:INSTRUCTOR']);
Route::put('/instructor/sections/{id}', [SectionController::class, 'update'])->middleware(['auth:sanctum', 'role:INSTRUCTOR']);
Route::delete('/instructor/sections/{id}', [SectionController::class, 'destroy'])->middleware(['auth:sanctum', 'role:INSTRUCTOR']);
Route::post('/instructor/sections/{id}/lessons', [LessonController::class, 'store'])->middleware(['auth:sanctum', 'role:INSTRUCTOR']);
Route::put('/instructor/lessons/{id}', [LessonController::class, 'update'])->middleware(['auth:sanctum', 'role:INSTRUCTOR']);
Route::delete('/instructor/lessons/{id}', [LessonController::class, 'destroy'])->middleware(['auth:sanctum', 'role:INSTRUCTOR']);
Route::get('/instructor/youtube/video', [YouTubeController::class, 'video'])->middleware(['auth:sanctum', 'role:INSTRUCTOR']);
