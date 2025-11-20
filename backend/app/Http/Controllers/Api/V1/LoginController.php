<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use App\Models\User;

class LoginController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            Log::debug('Login failed: user not found', ['email' => $request->email]);
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        if (!Hash::check($request->password, $user->password)) {
            Log::debug('Login failed: password mismatch', ['email' => $request->email]);
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        if ($user->role === 'student' && !$user->is_approved) {
            Log::debug('Login failed: account not approved', ['email' => $request->email]);
            return response()->json(['message' => 'Account not yet approved'], 403);
        }

        Auth::login($user);
        Log::debug('Login successful', ['email' => $request->email]);

        return response()->json([
            'message' => 'Login successful',
            'user' => $user,
        ]);
    }
}