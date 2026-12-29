<?php

use App\Features\Auth\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

// The browser opens these as pages. Coming back from Keycloak the request has no Origin of the website,
// so Sanctum would not start the session: "web" starts it instead.
Route::middleware('web')->withoutMiddleware(EnsureFrontendRequestsAreStateful::class)->group(function () {
    Route::get('/auth/redirect', [AuthController::class, 'redirect']);
    Route::get('/auth/callback', [AuthController::class, 'callback']);
    Route::get('/auth/change-password', [AuthController::class, 'changePassword']);
});

Route::get('/auth/session', [AuthController::class, 'session']);
Route::post('/auth/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
