<?php

use App\Features\Lessons\Controllers\LessonController;
use App\Features\Lessons\Controllers\LessonPreviewController;
use App\Features\Lessons\Controllers\SectionController;
use App\Features\Lessons\Controllers\YouTubeController;
use Illuminate\Support\Facades\Route;

Route::get('/lessons/{id}/preview', [LessonPreviewController::class, 'show'])->whereNumber('id');
Route::post('/instructor/courses/{id}/sections', [SectionController::class, 'store'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::put('/instructor/sections/{id}', [SectionController::class, 'update'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::delete('/instructor/sections/{id}', [SectionController::class, 'destroy'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::post('/instructor/sections/{id}/lessons', [LessonController::class, 'store'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::put('/instructor/lessons/{id}', [LessonController::class, 'update'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::delete('/instructor/lessons/{id}', [LessonController::class, 'destroy'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::get('/instructor/youtube/video', [YouTubeController::class, 'video'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR', 'throttle:30,1']);
