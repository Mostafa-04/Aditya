<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\In;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AuthController extends Controller
{
    public function index(){
        return Inertia::render('Admin/login');
    }
    // Register admin
    public function register(Request $request)
    {
        // Validation
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6|confirmed', // password_confirmation
        ]);

        // Création user
        $user = User::create([
            'name' => $request->name,
            'email'=> $request->email,
            'password' => Hash::make($request->password),
        ]);

        // Création token
        $token = $user->createToken('admin-token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
            'message' => 'Admin créé avec succès'
        ], 201);
    }

    // Login
public function login(Request $request)
{
    // التحقق من صحة الحقول
    $request->validate([
        'email' => 'required|email',
        'password' => 'required|min:6',
    ]);

    if (! Auth::attempt($request->only('email','password'), $request->boolean('remember'))) {
        // نرسل الخطأ باستخدام ValidationException
        return Inertia::render('Admin/login', [
            'errors' => ['login' => 'Email ou mot de passe incorrect']
        ]);
    }

    $request->session()->regenerate();

    return redirect()->route('contacts')->with('success', 'Connexion réussie ! Bienvenue 👋');
}

    // Logout
public function logout(Request $request)
{
    Auth::logout();

    $request->session()->invalidate();
    $request->session()->regenerateToken();

    return Inertia::location(route('index'));
}

}
