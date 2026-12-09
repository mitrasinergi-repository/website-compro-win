<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => config('app.name', 'Wavetek Company Profile API'),
        'status' => 'running',
    ]);
})->name('home');
