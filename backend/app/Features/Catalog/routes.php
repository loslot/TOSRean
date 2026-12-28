<?php

use App\Features\Catalog\Controllers\CategoryController;
use App\Features\Catalog\Controllers\CourseCatalogController;
use Illuminate\Support\Facades\Route;

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/courses', [CourseCatalogController::class, 'index']);
Route::get('/courses/{slug}', [CourseCatalogController::class, 'show']);
