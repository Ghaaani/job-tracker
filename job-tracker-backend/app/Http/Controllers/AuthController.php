<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        // The User model hashes the password.
        return response()->json(User::create($request->validated()), 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        // once() checks the password without opening a cookie session. The token is the only sign-in.
        $valid = Auth::guard('web')->once([
            fn ($query) => $query->whereEmailIgnoringCase($credentials['email']),
            'password' => $credentials['password'],
        ]);

        if (! $valid) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        /** @var User $user */
        $user = Auth::guard('web')->user();
        $user->tokens()->where('expires_at', '<', now())->delete();

        $lifetime = config('sanctum.expiration');
        $token = $user->createToken('token', ['*'], $lifetime ? now()->addMinutes((int) $lifetime) : null);

        return response()->json([
            'token' => $token->plainTextToken,
            'token_type' => 'Bearer',
            'user' => $user,
        ]);
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->tokens()->delete();

        return response()->json(['message' => 'Logged out']);
    }
}
