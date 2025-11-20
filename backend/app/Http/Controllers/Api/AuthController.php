<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{

    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|confirmed|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }


        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'student',
            'is_approved' => false,
        ]);


        return response()->json(['message' => 'Registered, pending admin approval']);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $credentials = $request->only('email', 'password');
        $user = User::where('email', $request->email)->first();

        if (! $user) {
            \Log::debug('Login failed: user not found', ['email' => $request->email]);
            return response()->json(['message' => 'Invalid credentials'], 401);
        }
        if (! \Illuminate\Support\Facades\Hash::check($request->password, $user->password)) {
            \Log::debug('Login failed: password mismatch', ['email' => $request->email]);
            return response()->json(['message' => 'Invalid credentials'], 401);
        }
        if (!$user->is_approved) {
            \Log::debug('Login failed: not approved', ['email' => $request->email]);
            return response()->json(['message' => 'Account not yet approved'], 403);
        }
        if ($user->role !== 'admin') {
            \Log::debug('Login failed: not admin role', ['email' => $request->email, 'role' => $user->role]);
            return response()->json(['message' => 'Not an admin account'], 403);
        }
        if (\Illuminate\Support\Facades\Auth::attempt($credentials)) {
            $request->session()->regenerate();
            \Log::debug('Login success', ['email' => $request->email]);
            return response()->json(['user' => $user], 200);
        }
        \Log::debug('Login failed: Auth::attempt failed', ['email' => $request->email]);
        return response()->json(['message' => 'Login failed'], 401);
    }

    
    public function logout(Request $request)
    {
        \Illuminate\Support\Facades\Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Logged out successfully']);
    }
}
