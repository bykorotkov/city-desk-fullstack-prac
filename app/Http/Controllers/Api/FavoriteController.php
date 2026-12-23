<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use App\Models\Guest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $guest = $this->guest($request);

        return response()->json([
            'favorites' => $guest->favorites()->latest()->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $guest = $this->guest($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'country' => ['nullable', 'string', 'max:120'],
            'region' => ['nullable', 'string', 'max:120'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'note' => ['nullable', 'string', 'max:280'],
        ]);

        if ($guest->favorites()->count() >= 12) {
            return response()->json(['message' => 'Можно сохранить не больше 12 городов.'], 422);
        }

        $favorite = Favorite::query()->updateOrCreate(
            [
                'guest_id' => $guest->id,
                'latitude' => round((float) $data['latitude'], 6),
                'longitude' => round((float) $data['longitude'], 6),
            ],
            [
                'name' => $data['name'],
                'country' => $data['country'] ?? null,
                'region' => $data['region'] ?? null,
                'note' => $data['note'] ?? null,
            ],
        );

        return response()->json(['favorite' => $favorite], 201);
    }

    public function update(Request $request, Favorite $favorite): JsonResponse
    {
        $this->authorizeFavorite($request, $favorite);

        $data = $request->validate([
            'note' => ['nullable', 'string', 'max:280'],
        ]);

        $favorite->update($data);

        return response()->json(['favorite' => $favorite->fresh()]);
    }

    public function destroy(Request $request, Favorite $favorite): JsonResponse
    {
        $this->authorizeFavorite($request, $favorite);
        $favorite->delete();

        return response()->json(['ok' => true]);
    }

    private function guest(Request $request): Guest
    {
        return $request->attributes->get('guest');
    }

    private function authorizeFavorite(Request $request, Favorite $favorite): void
    {
        abort_unless($favorite->guest_id === $this->guest($request)->id, 404);
    }
}
