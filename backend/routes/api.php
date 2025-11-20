<?php

use Laravel\Sanctum\Http\Controllers\CsrfCookieController;
use App\Http\Controllers\Api\V1\LoginController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\StudentController;
use Illuminate\Support\Facades\Route;

// Sanctum CSRF cookie route must be at the root
Route::get('/sanctum/csrf-cookie', [CsrfCookieController::class, 'show']);

Route::prefix('v1')->group(function () {
    // Publicly accessible routes

    Route::post('/login', [LoginController::class, 'login'])
        ->middleware([
            \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
            \Illuminate\Session\Middleware\StartSession::class,
        ]);

    // Debugging route to log unexpected GET requests
    Route::get('/login', function () {
        \Log::debug('Unexpected GET request to /api/v1/login');
        return response()->json(['message' => 'Method not allowed. Use POST instead.'], 405);
    });

    // Add endpoint to get current authenticated user
    Route::middleware(['auth:sanctum'])->get('/me', function (\Illuminate\Http\Request $request) {
        return response()->json(['user' => $request->user()]);
    });

    // Add registration and other public routes here

    Route::middleware('auth:sanctum')->group(function () {
        // Admin Routes (Protected by role)
        Route::middleware('role:admin')->prefix('admin')->group(function () {
            Route::get('/pending', [AdminController::class, 'pending']);
            Route::get('/students', [AdminController::class, 'allStudents']);
            Route::get('/students/{id}', [AdminController::class, 'studentProfile']);
            Route::post('/approve/{id}', [AdminController::class, 'approve']);
            Route::delete('/reject/{id}', [AdminController::class, 'reject']);
            Route::post('/documents/{documentId}/review', [AdminController::class, 'reviewDocument']);
            Route::post('/notifications/send', [AdminController::class, 'sendNotification']);
            Route::get('/stats', [AdminController::class, 'dashboardStats']);
        });

        // Student Routes (Protected by role)
        Route::middleware('role:student')->prefix('student')->group(function () {
            Route::get('/dashboard', [StudentController::class, 'dashboard']);
            Route::post('/documents/upload', [StudentController::class, 'uploadDocument']);
        });
    });
});
