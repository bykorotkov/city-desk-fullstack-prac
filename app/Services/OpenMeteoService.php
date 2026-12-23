<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class OpenMeteoService
{
    public function __construct(
        private readonly WeatherInsightService $insights,
    ) {}

    /**
     * @return array<int, array<string, mixed>>
     */
    public function searchCities(string $query): array
    {
        $normalized = mb_strtolower(trim($query));

        return Cache::remember("geo:{$normalized}", now()->addDay(), function () use ($query) {
            $payload = $this->getJson('https://geocoding-api.open-meteo.com/v1/search', [
                'name' => $query,
                'count' => 8,
                'language' => 'ru',
                'format' => 'json',
            ]);

            return collect($payload['results'] ?? [])
                ->map(fn (array $city) => $this->mapCity($city))
                ->values()
                ->all();
        });
    }

    /**
     * @return array<string, mixed>
     */
    public function forecast(float $latitude, float $longitude, ?string $name = null, ?string $country = null, ?string $region = null): array
    {
        $lat = round($latitude, 3);
        $lon = round($longitude, 3);

        $forecast = Cache::remember("weather:{$lat}:{$lon}", now()->addMinutes(15), function () use ($lat, $lon) {
            return $this->getJson('https://api.open-meteo.com/v1/forecast', [
                'latitude' => $lat,
                'longitude' => $lon,
                'current' => 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,is_day',
                'daily' => 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,sunrise,sunset',
                'timezone' => 'auto',
                'forecast_days' => 7,
            ]);
        });

        $current = $this->mapCurrent($forecast['current'] ?? []);
        $daily = $this->mapDaily($forecast['daily'] ?? []);

        return [
            'city' => [
                'name' => $name ?: 'Выбранная точка',
                'country' => $country,
                'region' => $region,
                'latitude' => $latitude,
                'longitude' => $longitude,
                'timezone' => $forecast['timezone'] ?? null,
            ],
            'current' => $current,
            'daily' => $daily,
            'insights' => $this->insights->build($current, $daily),
            'cached_for_minutes' => 15,
        ];
    }

    /**
     * @param  array<string, mixed>  $query
     * @return array<string, mixed>
     */
    private function getJson(string $url, array $query): array
    {
        try {
            $response = Http::timeout(12)
                ->acceptJson()
                ->get($url, $query);
        } catch (ConnectionException) {
            throw new RuntimeException('Сервис погоды временно недоступен.');
        }

        if ($response->failed()) {
            throw new RuntimeException('Сервис погоды временно недоступен.');
        }

        return $response->json() ?? [];
    }

    /**
     * @param  array<string, mixed>  $city
     * @return array<string, mixed>
     */
    private function mapCity(array $city): array
    {
        $name = (string) ($city['name'] ?? '');
        $region = $city['admin1'] ?? null;
        $country = $city['country'] ?? null;

        return [
            'id' => $city['id'] ?? null,
            'name' => $name,
            'region' => $region,
            'country' => $country,
            'latitude' => (float) ($city['latitude'] ?? 0),
            'longitude' => (float) ($city['longitude'] ?? 0),
            'label' => collect([$name, $region, $country])->filter()->implode(', '),
        ];
    }

    /**
     * @param  array<string, mixed>  $current
     * @return array<string, mixed>
     */
    private function mapCurrent(array $current): array
    {
        $code = (int) ($current['weather_code'] ?? 0);
        $isDay = (bool) ($current['is_day'] ?? true);

        return [
            'time' => $current['time'] ?? null,
            'temperature' => (float) ($current['temperature_2m'] ?? 0),
            'apparent_temperature' => (float) ($current['apparent_temperature'] ?? 0),
            'humidity' => (int) ($current['relative_humidity_2m'] ?? 0),
            'precipitation' => (float) ($current['precipitation'] ?? 0),
            'weather_code' => $code,
            'weather_label' => WeatherCode::label($code),
            'icon' => WeatherCode::icon($code, $isDay),
            'wind_speed' => (float) ($current['wind_speed_10m'] ?? 0),
            'wind_direction' => (int) ($current['wind_direction_10m'] ?? 0),
            'is_day' => $isDay,
        ];
    }

    /**
     * @param  array<string, mixed>  $daily
     * @return array<int, array<string, mixed>>
     */
    private function mapDaily(array $daily): array
    {
        $days = [];

        foreach ($daily['time'] ?? [] as $index => $date) {
            $code = (int) ($daily['weather_code'][$index] ?? 0);

            $days[] = [
                'date' => $date,
                'weather_code' => $code,
                'weather_label' => WeatherCode::label($code),
                'icon' => WeatherCode::icon($code),
                'temp_max' => (float) ($daily['temperature_2m_max'][$index] ?? 0),
                'temp_min' => (float) ($daily['temperature_2m_min'][$index] ?? 0),
                'precipitation_probability' => (int) ($daily['precipitation_probability_max'][$index] ?? 0),
                'precipitation_sum' => (float) ($daily['precipitation_sum'][$index] ?? 0),
                'wind_max' => (float) ($daily['wind_speed_10m_max'][$index] ?? 0),
                'sunrise' => $daily['sunrise'][$index] ?? null,
                'sunset' => $daily['sunset'][$index] ?? null,
            ];
        }

        return $days;
    }
}
