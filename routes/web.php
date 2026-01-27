<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Aditya;
use App\Http\Controllers\ProjetController;
use App\Http\Controllers\AuthController;

Route::get('/', [ProjetController::class, 'index'])->name('client/page');
Route::get('/exemple', [Aditya::class, 'ee'])->name('ee');

Route::get('/projets/archive', [ProjetController::class, 'archive'])->name('projetsarch.admin')->middleware('auth'); // Projets archivés
Route::get('/projets/admin', [ProjetController::class, 'indexAdmin'])->name('projets.admin')->middleware('auth');          // Tous projets actifs
Route::get('/projets/{id}', [ProjetController::class, 'show'])->middleware('auth');      // Voir projet spécifique
Route::post('/projets', [ProjetController::class, 'store'])->middleware('auth');         // Ajouter projet
Route::put('/projets/{id}', [ProjetController::class, 'update'])->name('projets.update')->middleware('auth');   // Modifier projet
Route::delete('/projets/{id}', [ProjetController::class, 'destroy'])->middleware('auth'); // "Supprimer" projet
Route::put('/projets/archive/{id}', [ProjetController::class, 'modifierStatus'])->middleware('auth');// Restaurer projet archivé
Route::post('/projets/bulk-delete', [ProjetController::class, 'bulkDestroy'])->middleware('auth');
Route::post('/projets/bulk-archive', [ProjetController::class, 'bulkArchive'])->middleware('auth');
 

Route::get('/contacts/archive', [Aditya::class, 'archive'])->name('contacts.archive')->middleware('auth'); // Contacts archivés
Route::get('/contacts', [Aditya::class, 'indexContact'])->name('contacts')->middleware('auth');          // Tous contacts actifs
Route::post('/contacts', [Aditya::class, 'storeContact'])->name('contact.store');
Route::get('/contacts/{id}', [Aditya::class, 'showContact'])->middleware('auth');
Route::delete('/contacts/{id}', [Aditya::class, 'destroyContact'])->middleware('auth');
Route::post('/contacts/{id}/reply', [Aditya::class, 'reply'])->middleware('auth');
Route::put('/contacts/archive/{id}', [Aditya::class, 'modifierStatus']); // Restaurer contact archivé
Route::post('/contacts/bulk-delete', [Aditya::class, 'bulkDestroy'])->middleware('auth');
Route::post('/contacts/bulk-archive', [Aditya::class, 'bulkArchive'])->middleware('auth');


Route::get('/login', [AuthController::class, 'index'])->name('index');
Route::post('/register', [AuthController::class, 'register']);
Route::post('/logine', [AuthController::class, 'login'])->name('logine');
Route::delete('/logout', [AuthController::class, 'logout'])->middleware('auth');


