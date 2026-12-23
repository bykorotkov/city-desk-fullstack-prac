<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Guest;
use App\Models\SearchHistory;
use App\Services\OpenMeteoService;
use App\Services\WeatherInsightService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class WeatherController extends Controller
{
    public function show(Request $request, OpenMeteoService $weather): JsonResponse
    {
        $data = $request->validate([
            'lat' => ['required', 'numeric', 'between:-90,90'],
            'lon' => ['required', 'numeric', 'between:-180,180'],
            'name' => ['nullable', 'string', 'max:120'],
            'country' => ['nullable', 'string', 'max:120'],
            'region' => ['nullable', 'string', 'max:120'],
        ]);

        try {
            $forecast = $weather->forecast(
                (float) $data['lat'],
                (float) $data['lon'],
                $data['name'] ?? null,
                $data['country'] ?? null,
                $data['region'] ?? null,
            );
        } catch (RuntimeException $exception) {
            return response()->json(['message' => $exception->getMessage()], 502);
        }

        if (! empty($data['name'])) {
            $this->rememberSearch($request, $data);
        }

        return response()->json($forecast);
    }

    public function compare(Request $request, OpenMeteoService $weather, WeatherInsightService $insights): JsonResponse
    {
        $data = $request->validate([
            'left_lat' => ['required', 'numeric', 'between:-90,90'],
            'left_lon' => ['required', 'numeric', 'between:-180,180'],
            'left_name' => ['required', 'string', 'max:120'],
            'right_lat' => ['required', 'numeric', 'between:-90,90'],
            'right_lon' => ['required', 'numeric', 'between:-180,180'],
            'right_name' => ['required', 'string', 'max:120'],
        ]);

        try {
            $left = $weather->forecast((float) $data['left_lat'], (float) $data['left_lon'], $data['left_name']);
            $right = $weather->forecast((float) $data['right_lat'], (float) $data['right_lon'], $data['right_name']);
        } catch (RuntimeException $exception) {
            return response()->json(['message' => $exception->getMessage()], 502);
        }

        return response()->json([
            'left' => $left,
            'right' => $right,
            'comparison' => $insights->compare($left, $right),
        ]);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function rememberSearch(Request $request, array $data): void
    {
        /** @var Guest $guest */
        $guest = $request->attributes->get('guest');

        SearchHistory::query()
            ->where('guest_id', $guest->id)
            ->where('city_name', $data['name'])
            ->where('latitude', $data['lat'])
            ->where('longitude', $data['lon'])
            ->delete();

        SearchHistory::query()->create([
            'guest_id' => $guest->id,
            'query' => $data['name'],
            'city_name' => $data['name'],
            'country' => $data['country'] ?? null,
            'latitude' => $data['lat'],
            'longitude' => $data['lon'],
        ]);

        $keepIds = SearchHistory::query()
            ->where('guest_id', $guest->id)
            ->latest()
            ->limit(8)
            ->pluck('id');

        SearchHistory::query()
            ->where('guest_id', $guest->id)
            ->whereNotIn('id', $keepIds)
            ->delete();
    }
}
