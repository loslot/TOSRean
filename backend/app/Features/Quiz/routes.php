<?php

use App\Features\Quiz\Controllers\QuizAttemptController;
use App\Features\Quiz\Controllers\QuizBuilderController;
use Illuminate\Support\Facades\Route;

Route::get('/learn/{courseId}/quiz', [QuizAttemptController::class, 'show'])->middleware(['auth:sanctum', 'active', 'role:STUDENT'])->whereNumber('courseId');
Route::post('/learn/{courseId}/quiz/attempts', [QuizAttemptController::class, 'start'])->middleware(['auth:sanctum', 'active', 'role:STUDENT'])->whereNumber('courseId');
Route::post('/quiz-attempts/{id}/submit', [QuizAttemptController::class, 'submit'])->middleware(['auth:sanctum', 'active', 'role:STUDENT'])->whereNumber('id');
Route::get('/quiz-attempts/{id}', [QuizAttemptController::class, 'result'])->middleware(['auth:sanctum', 'active', 'role:STUDENT'])->whereNumber('id');
Route::put('/instructor/courses/{id}/quiz', [QuizBuilderController::class, 'save'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::delete('/instructor/courses/{id}/quiz', [QuizBuilderController::class, 'destroy'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::post('/instructor/quizzes/{id}/questions', [QuizBuilderController::class, 'addQuestion'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::put('/instructor/questions/{id}', [QuizBuilderController::class, 'updateQuestion'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::delete('/instructor/questions/{id}', [QuizBuilderController::class, 'deleteQuestion'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
