<?php

use App\Features\Certificates\Controllers\CertificateController;
use Illuminate\Support\Facades\Route;

Route::get('/my/certificates', [CertificateController::class, 'index'])->middleware(['auth:sanctum', 'role:STUDENT']);
Route::get('/certificates/{code}', [CertificateController::class, 'show']);
