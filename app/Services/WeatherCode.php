<?php

namespace App\Services;

class WeatherCode
{
    public static function label(int $code): string
    {
        return match (true) {
            $code === 0 => 'Ясно',
            $code === 1 => 'Преимущественно ясно',
            $code === 2 => 'Переменная облачность',
            $code === 3 => 'Пасмурно',
            in_array($code, [45, 48], true) => 'Туман',
            in_array($code, [51, 53, 55], true) => 'Морось',
            in_array($code, [56, 57], true) => 'Ледяная морось',
            in_array($code, [61, 63], true) => 'Дождь',
            $code === 65 => 'Сильный дождь',
            in_array($code, [66, 67], true) => 'Ледяной дождь',
            in_array($code, [71, 73], true) => 'Снег',
            $code === 75 => 'Сильный снег',
            $code === 77 => 'Снежная крупа',
            in_array($code, [80, 81], true) => 'Ливень',
            $code === 82 => 'Сильный ливень',
            in_array($code, [85, 86], true) => 'Снегопад',
            $code === 95 => 'Гроза',
            in_array($code, [96, 99], true) => 'Гроза с градом',
            default => 'Без описания',
        };
    }

    public static function icon(int $code, bool $isDay = true): string
    {
        return match (true) {
            $code === 0 => $isDay ? 'sun' : 'moon',
            in_array($code, [1, 2], true) => $isDay ? 'cloud-sun' : 'cloud-moon',
            $code === 3 => 'cloud',
            in_array($code, [45, 48], true) => 'fog',
            in_array($code, [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], true) => 'rain',
            in_array($code, [71, 73, 75, 77, 85, 86], true) => 'snow',
            in_array($code, [95, 96, 99], true) => 'storm',
            default => 'cloud',
        };
    }

    public static function isWet(int $code): bool
    {
        return in_array($code, [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99], true);
    }

    public static function isSevere(int $code): bool
    {
        return in_array($code, [65, 67, 75, 82, 86, 95, 96, 99], true);
    }
}
