<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Guest;
use App\Models\SearchHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HistoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        /** @var Guest $guest */
        $guest = $request->attributes->get('guest');

        return response()->json([
            'history' => $guest->searches()->latest()->limit(8)->get(),
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        /** @var Guest $guest */
        $guest = $request->attributes->get('guest');

        SearchHistory::query()->where('guest_id', $guest->id)->delete();

        return response()->json(['ok' => true]);
    }
}
