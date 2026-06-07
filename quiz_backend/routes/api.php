<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\QuizController;

Route::post('/login', [QuizController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/user/avatar', [QuizController::class, 'updateAvatar']); 
    Route::get('/dashboard', [QuizController::class, 'getDashboardData']);
    Route::get('/admin/dashboard', [QuizController::class, 'getAdminDashboard']);
    
    // BARIS KRUSIAL: Pastikan rute getAdminArchiveData ini terpasang persis di sini
    Route::get('/admin/archive', [QuizController::class, 'getAdminArchiveData']); 
    
    Route::post('/admin/quiz', [QuizController::class, 'storeQuiz']); 
    Route::delete('/admin/quiz/{id}', [QuizController::class, 'destroyQuiz']);
    Route::post('/quiz/start', [QuizController::class, 'startQuiz']);
    Route::post('/quiz/submit-answer', [QuizController::class, 'submitAnswer']);
    Route::post('/quiz/finish/{id}', [QuizController::class, 'finishQuiz']);
});