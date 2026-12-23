<?php

namespace App\Services;

class WeatherInsightService
{
    /**
     * @param  array<string, mixed>  $current
     * @param  array<int, array<string, mixed>>  $daily
     * @return array<string, mixed>
     */
    public function build(array $current, array $daily): array
    {
        $score = $this->comfortScore($current);
        $today = $daily[0] ?? [];

        return [
            'comfort' => [
                'score' => $score,
                'label' => $this->comfortLabel($score),
            ],
            'packing' => $this->packingList($current, $today),
            'outdoor_risk' => $this->outdoorRisk($current, $today),
            'summary' => $this->summary($current, $score),
        ];
    }

    /**
     * @param  array<string, mixed>  $left
     * @param  array<string, mixed>  $right
     * @return array<string, mixed>
     */
    public function compare(array $left, array $right): array
    {
        $leftScore = $left['insights']['comfort']['score'];
        $rightScore = $right['insights']['comfort']['score'];
        $leftTemp = $left['current']['temperature'];
        $rightTemp = $right['current']['temperature'];
        $leftRain = $left['daily'][0]['precipitation_probability'] ?? 0;
        $rightRain = $right['daily'][0]['precipitation_probability'] ?? 0;

        return [
            'warmer' => $this->winner($left, $right, $leftTemp, $rightTemp),
            'drier' => $this->winner($left, $right, $rightRain, $leftRain),
            'more_comfortable' => $this->winner($left, $right, $leftScore, $rightScore),
            'temperature_delta' => round($leftTemp - $rightTemp, 1),
            'comfort_delta' => $leftScore - $rightScore,
        ];
    }

    /**
     * @param  array<string, mixed>  $current
     */
    public function comfortScore(array $current): int
    {
        $score = 100;
        $feel = (float) $current['apparent_temperature'];
        $humidity = (float) $current['humidity'];
        $wind = (float) $current['wind_speed'];
        $precipitation = (float) $current['precipitation'];
        $code = (int) $current['weather_code'];

        if ($feel < 16) {
            $score -= min(40, (16 - $feel) * 2);
        } elseif ($feel > 24) {
            $score -= min(40, ($feel - 24) * 2.5);
        }

        if ($humidity < 30 || $humidity > 75) {
            $score -= 8;
        }

        if ($wind > 25) {
            $score -= min(20, $wind - 25);
        }

        $score -= min(25, $precipitation * 8);

        if (WeatherCode::isSevere($code)) {
            $score -= 15;
        } elseif (WeatherCode::isWet($code)) {
            $score -= 8;
        }

        return (int) max(0, min(100, round($score)));
    }

    public function comfortLabel(int $score): string
    {
        return match (true) {
            $score >= 80 => 'Отлично для прогулки',
            $score >= 60 => 'Нормально, можно выходить',
            $score >= 40 => 'Так себе, лучше ненадолго',
            default => 'Комфортнее остаться дома',
        };
    }

    /**
     * @param  array<string, mixed>  $current
     * @param  array<string, mixed>  $today
     * @return array<int, string>
     */
    public function packingList(array $current, array $today): array
    {
        $items = [];
        $feel = (float) $current['apparent_temperature'];
        $wind = (float) $current['wind_speed'];
        $rainChance = (int) ($today['precipitation_probability'] ?? 0);
        $code = (int) $current['weather_code'];

        if ($feel <= 0) {
            $items[] = 'Зимняя куртка, шапка и перчатки';
        } elseif ($feel <= 8) {
            $items[] = 'Тёплая куртка';
        } elseif ($feel <= 15) {
            $items[] = 'Свитер или лёгкая куртка';
        } elseif ($feel >= 26) {
            $items[] = 'Лёгкая одежда и вода';
        }

        if ($rainChance >= 45 || WeatherCode::isWet($code) || (float) $current['precipitation'] > 0) {
            $items[] = 'Зонт';
        }

        if ($wind >= 28) {
            $items[] = 'Ветровка';
        }

        if ($items === []) {
            $items[] = 'Можно без особой экипировки';
        }

        return $items;
    }

    /**
     * @param  array<string, mixed>  $current
     * @param  array<string, mixed>  $today
     * @return array<string, string>
     */
    public function outdoorRisk(array $current, array $today): array
    {
        $rainChance = (int) ($today['precipitation_probability'] ?? 0);
        $wind = (float) $current['wind_speed'];
        $code = (int) $current['weather_code'];

        if ($rainChance >= 55 || WeatherCode::isSevere($code) || $wind >= 40) {
            return [
                'level' => 'high',
                'label' => 'Высокий риск для улицы',
                'reason' => 'Сильные осадки, гроза или шквалистый ветер.',
            ];
        }

        if ($rainChance >= 30 || WeatherCode::isWet($code) || $wind >= 28) {
            return [
                'level' => 'medium',
                'label' => 'Средний риск для улицы',
                'reason' => 'Возможен дождь или ощутимый ветер.',
            ];
        }

        return [
            'level' => 'low',
            'label' => 'Низкий риск для улицы',
            'reason' => 'Погода спокойная для прогулки и дел на улице.',
        ];
    }

    /**
     * @param  array<string, mixed>  $current
     */
    private function summary(array $current, int $score): string
    {
        $label = WeatherCode::label((int) $current['weather_code']);
        $temp = round((float) $current['temperature']);
        $feel = round((float) $current['apparent_temperature']);

        return "{$label}, {$temp}°C, ощущается как {$feel}°C. {$this->comfortLabel($score)}.";
    }

    /**
     * @param  array<string, mixed>  $left
     * @param  array<string, mixed>  $right
     * @return array<string, mixed>
     */
    private function winner(array $left, array $right, float|int $leftValue, float|int $rightValue): array
    {
        if ($leftValue === $rightValue) {
            return [
                'city' => null,
                'label' => 'Одинаково',
            ];
        }

        $city = $leftValue > $rightValue ? $left['city'] : $right['city'];

        return [
            'city' => $city['name'],
            'label' => $city['name'],
        ];
    }
}
