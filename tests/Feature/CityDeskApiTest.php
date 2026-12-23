<?php

namespace Tests\Feature;

use App\Models\Favorite;
use App\Models\Guest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CityDeskApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_city_search_returns_mapped_results(): void
    {
        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'results' => [[
                    'id' => 524901,
                    'name' => 'Москва',
                    'admin1' => 'Москва',
                    'country' => 'Россия',
                    'latitude' => 55.75222,
                    'longitude' => 37.61556,
                ]],
            ]),
        ]);

        $this->getJson('/api/cities?q=Москва')
            ->assertOk()
            ->assertJsonPath('results.0.name', 'Москва')
            ->assertJsonPath('results.0.label', 'Москва, Москва, Россия');
    }

    public function test_city_search_accepts_one_character_query(): void
    {
        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response([
                'results' => [[
                    'id' => 524901,
                    'name' => 'Москва',
                    'admin1' => 'Москва',
                    'country' => 'Россия',
                    'latitude' => 55.75222,
                    'longitude' => 37.61556,
                ]],
            ]),
        ]);

        $this->getJson('/api/cities?q=М')
            ->assertOk()
            ->assertJsonPath('results.0.name', 'Москва');
    }

    public function test_city_search_rejects_empty_query(): void
    {
        $this->getJson('/api/cities?q=')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['q']);
    }

    public function test_city_search_rejects_query_longer_than_255_characters(): void
    {
        $this->getJson('/api/cities?q='.str_repeat('а', 256))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['q']);
    }

    public function test_weather_endpoint_adds_insights_and_history(): void
    {
        Http::fake([
            'api.open-meteo.com/*' => Http::response($this->forecastPayload()),
        ]);

        $response = $this->getJson('/api/weather?lat=55.75&lon=37.61&name=Москва&country=Россия');

        $response->assertOk()
            ->assertJsonPath('city.name', 'Москва')
            ->assertJsonPath('current.weather_label', 'Ясно')
            ->assertJsonStructure([
                'insights' => ['comfort', 'packing', 'outdoor_risk', 'summary'],
            ]);

        $token = $response->headers->get('X-Guest-Token');
        $this->assertNotEmpty($token);

        $this->withHeader('X-Guest-Token', $token)
            ->getJson('/api/history')
            ->assertOk()
            ->assertJsonPath('history.0.city_name', 'Москва');
    }

    public function test_guest_can_save_favorite_and_note(): void
    {
        $guest = Guest::query()->create(['token' => 'guest-token-1']);

        $this->withHeader('X-Guest-Token', $guest->token)
            ->postJson('/api/favorites', [
                'name' => 'Казань',
                'country' => 'Россия',
                'latitude' => 55.7887,
                'longitude' => 49.1221,
            ])
            ->assertCreated()
            ->assertJsonPath('favorite.name', 'Казань');

        $favoriteId = $guest->favorites()->first()->id;

        $this->withHeader('X-Guest-Token', $guest->token)
            ->patchJson("/api/favorites/{$favoriteId}", ['note' => 'В пятницу взять зонт'])
            ->assertOk()
            ->assertJsonPath('favorite.note', 'В пятницу взять зонт');
    }

    public function test_city_search_returns_502_when_geocoding_service_fails(): void
    {
        Http::fake([
            'geocoding-api.open-meteo.com/*' => Http::response(['error' => true], 500),
        ]);

        $this->getJson('/api/cities?q=Москва')
            ->assertStatus(502)
            ->assertJsonPath('message', 'Сервис погоды временно недоступен.');
    }

    public function test_weather_returns_502_when_forecast_service_fails(): void
    {
        Http::fake([
            'api.open-meteo.com/*' => Http::response(['error' => true], 500),
        ]);

        $this->getJson('/api/weather?lat=55.75&lon=37.61&name=Москва')
            ->assertStatus(502)
            ->assertJsonPath('message', 'Сервис погоды временно недоступен.');
    }

    public function test_favorite_store_returns_422_when_guest_already_has_twelve_cities(): void
    {
        $guest = Guest::query()->create(['token' => 'guest-token-limit']);

        foreach (range(1, 12) as $index) {
            Favorite::query()->create([
                'guest_id' => $guest->id,
                'name' => 'Город '.$index,
                'country' => 'Россия',
                'latitude' => 50 + $index,
                'longitude' => 30 + $index,
            ]);
        }

        $this->withHeader('X-Guest-Token', $guest->token)
            ->postJson('/api/favorites', [
                'name' => 'Казань',
                'country' => 'Россия',
                'latitude' => 55.7887,
                'longitude' => 49.1221,
            ])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Можно сохранить не больше 12 городов.');
    }

    public function test_favorite_note_returns_422_when_note_is_too_long(): void
    {
        $guest = Guest::query()->create(['token' => 'guest-token-note']);
        $favorite = Favorite::query()->create([
            'guest_id' => $guest->id,
            'name' => 'Казань',
            'country' => 'Россия',
            'latitude' => 55.7887,
            'longitude' => 49.1221,
        ]);

        $this->withHeader('X-Guest-Token', $guest->token)
            ->patchJson("/api/favorites/{$favorite->id}", ['note' => str_repeat('а', 281)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['note'])
            ->assertJsonPath('errors.note.0', 'The note field must not be greater than 280 characters.');
    }

    public function test_api_returns_429_when_rate_limit_is_exceeded(): void
    {
        $guest = Guest::query()->create(['token' => 'guest-token-throttle']);

        for ($attempt = 1; $attempt <= 60; $attempt++) {
            $this->withHeader('X-Guest-Token', $guest->token)
                ->getJson('/api/history')
                ->assertOk();
        }

        $this->withHeader('X-Guest-Token', $guest->token)
            ->getJson('/api/history')
            ->assertTooManyRequests()
            ->assertJsonPath('message', 'Слишком много запросов. Подождите немного.');
    }

    /**
     * @return array<string, mixed>
     */
    private function forecastPayload(): array
    {
        return [
            'timezone' => 'Europe/Moscow',
            'current' => [
                'time' => '2026-12-21T15:00',
                'temperature_2m' => 18,
                'relative_humidity_2m' => 55,
                'apparent_temperature' => 17,
                'precipitation' => 0,
                'weather_code' => 0,
                'wind_speed_10m' => 8,
                'wind_direction_10m' => 180,
                'is_day' => 1,
            ],
            'daily' => [
                'time' => ['2026-12-21'],
                'weather_code' => [0],
                'temperature_2m_max' => [20],
                'temperature_2m_min' => [11],
                'precipitation_probability_max' => [10],
                'precipitation_sum' => [0],
                'wind_speed_10m_max' => [12],
                'sunrise' => ['2026-12-21T08:50'],
                'sunset' => ['2026-12-21T16:00'],
            ],
        ];
    }
}
