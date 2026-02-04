<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Aditya;
use App\Http\Controllers\ProjetController;
use App\Http\Controllers\AuthController;

Route::get('/', [ProjetController::class, 'index'])->name('client.page');

/**
 * --------------------------------------------------------------------------
 * Projet Administration Routes
 * --------------------------------------------------------------------------
 *
 * All routes in this group:
 * - Require authenticated users
 * - Are prefixed with /projets
 * - Use the "projets." name prefix
 *
 * These routes handle project management including listing, CRUD operations,
 * archiving, restoring, and bulk actions.
 */
Route::middleware('auth')->prefix('projets')->name('projets.')->group(function () {

    Route::get('/admin', [ProjetController::class, 'indexAdmin'])->name('admin');
    Route::get('/archive', [ProjetController::class, 'archive'])->name('archive.admin');
    Route::get('/{id}', [ProjetController::class, 'show']);

    Route::post('/', [ProjetController::class, 'store']);
    Route::post('/bulk-delete', [ProjetController::class, 'bulkDestroy']);
    Route::post('/bulk-archive', [ProjetController::class, 'bulkArchive']);

    Route::put('/{id}', [ProjetController::class, 'update'])->name('update');
    Route::put('/archive/{id}', [ProjetController::class, 'modifierStatus']);

    Route::delete('/{id}', [ProjetController::class, 'destroy']);
});


/**
 * --------------------------------------------------------------------------
 * Contact Management Routes
 * --------------------------------------------------------------------------
 *
 * Routes responsible for handling contact messages submitted by users.
 * Includes:
 * - Public contact form submission
 * - Admin contact listing and viewing
 * - Archiving and restoring contacts
 * - Deleting and bulk operations
 * - Sending replies to contacts
 *
 * Most routes require authentication except storing a new contact message.
 */
Route::prefix('contacts')->group(function () {

    Route::post('/', [Aditya::class, 'storeContact'])->name('contact.store');

    Route::middleware('auth')->group(function () {

        Route::get('/', [Aditya::class, 'indexContact'])->name('contacts');
        Route::get('/archive', [Aditya::class, 'archive'])->name('contacts.archive');
        Route::get('/{id}', [Aditya::class, 'showContact']);

        Route::post('/{id}/reply', [Aditya::class, 'reply']);
        Route::post('/bulk-delete', [Aditya::class, 'bulkDestroy']);
        Route::post('/bulk-archive', [Aditya::class, 'bulkArchive']);

        Route::put('/archive/{id}', [Aditya::class, 'modifierStatus']);

        Route::delete('/{id}', [Aditya::class, 'destroyContact']);
    });
});


/**
 * --------------------------------------------------------------------------
 * Authentication Routes
 * --------------------------------------------------------------------------
 *
 * Handles user authentication lifecycle:
 * - User registration
 * - User login (form display + submission)
 * - User logout
 *
 * Public routes:
 *   - Register
 *   - Login (form + submit)
 *
 * Protected routes:
 *   - Logout (requires authenticated user)
 */
Route::prefix('/')->group(function () {

    //Route::post('/register', [AuthController::class, 'register']);

    Route::get('/login', [AuthController::class, 'index'])->name('login.index');
    Route::post('/login', [AuthController::class, 'login'])->name('login');

    Route::middleware('auth')->group(function () {
        Route::delete('/logout', [AuthController::class, 'logout']);
    });
});


