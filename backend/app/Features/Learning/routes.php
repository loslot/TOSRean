<?php

use App\Features\Learning\Controllers\EnrollmentController;
use App\Features\Learning\Controllers\LearningController;
use App\Features\Learning\Controllers\SubmissionController;
use Illuminate\Support\Facades\Route;

Route::post('/courses/{id}/enroll', [EnrollmentController::class, 'store'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::get('/my/enrollments', [EnrollmentController::class, 'index'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::get('/learn/{courseId}', [LearningController::class, 'show'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::get('/learn/{courseId}/lessons/{lessonId}', [LearningController::class, 'lesson'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::post('/learn/{courseId}/lessons/{lessonId}/complete', [LearningController::class, 'complete'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::post('/learn/{courseId}/lessons/{lessonId}/submissions', [SubmissionController::class, 'store'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::get('/learn/{courseId}/lessons/{lessonId}/submissions', [SubmissionController::class, 'index'])->middleware(['auth:sanctum', 'role:STUDENT']);
