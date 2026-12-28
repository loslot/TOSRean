<?php

use App\Features\Courses\Controllers\CourseApprovalController;
use App\Features\Courses\Controllers\InstructorCourseController;
use Illuminate\Support\Facades\Route;

Route::get('/instructor/courses', [InstructorCourseController::class, 'index'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR']);
Route::post('/instructor/courses', [InstructorCourseController::class, 'store'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR']);
Route::get('/instructor/courses/{id}', [InstructorCourseController::class, 'show'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::put('/instructor/courses/{id}', [InstructorCourseController::class, 'update'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::post('/instructor/courses/{id}/thumbnail', [InstructorCourseController::class, 'uploadThumbnail'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::delete('/instructor/courses/{id}', [InstructorCourseController::class, 'destroy'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::post('/instructor/courses/{id}/submit', [InstructorCourseController::class, 'submit'])->middleware(['auth:sanctum', 'active', 'role:INSTRUCTOR'])->whereNumber('id');
Route::get('/admin/courses', [CourseApprovalController::class, 'index'])->middleware(['auth:sanctum', 'active', 'role:ADMIN']);
Route::get('/admin/courses/{id}', [CourseApprovalController::class, 'show'])->middleware(['auth:sanctum', 'active', 'role:ADMIN'])->whereNumber('id');
Route::post('/admin/courses/{id}/approve', [CourseApprovalController::class, 'approve'])->middleware(['auth:sanctum', 'active', 'role:ADMIN'])->whereNumber('id');
Route::post('/admin/courses/{id}/reject', [CourseApprovalController::class, 'reject'])->middleware(['auth:sanctum', 'active', 'role:ADMIN'])->whereNumber('id');
Route::post('/admin/courses/{id}/unpublish', [CourseApprovalController::class, 'unpublish'])->middleware(['auth:sanctum', 'active', 'role:ADMIN'])->whereNumber('id');
