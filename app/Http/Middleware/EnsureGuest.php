<?php

namespace App\Http\Middleware;

use App\Models\Guest;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class EnsureGuest
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->header('X-Guest-Token');
        $guest = is_string($token) && $token !== ''
            ? Guest::query()->where('token', $token)->first()
            : null;

        if (! $guest) {
            $guest = Guest::query()->create([
                'token' => (string) Str::uuid(),
            ]);
        }

        $request->attributes->set('guest', $guest);

        $response = $next($request);
        $response->headers->set('X-Guest-Token', $guest->token);

        return $response;
    }
}
