<?php

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    foreach (glob(app_path('Features/*/routes.php')) as $file) {
        require $file;
    }
});
