import { api } from '@/shared/api/client';
import type { City } from '@/entities/city/model/types';
import type { WeatherComparison, WeatherForecast } from '../model/types';

export function fetchWeather(city: City): Promise<WeatherForecast> {
    const params = new URLSearchParams({
        lat: String(city.latitude),
        lon: String(city.longitude),
        name: city.name,
        country: city.country || '',
        region: city.region || '',
    });

    return api(`/weather?${params.toString()}`);
}

export function compareWeather(left: City, right: City): Promise<WeatherComparison> {
    const params = new URLSearchParams({
        left_lat: String(left.latitude),
        left_lon: String(left.longitude),
        left_name: left.name,
        right_lat: String(right.latitude),
        right_lon: String(right.longitude),
        right_name: right.name,
    });

    return api(`/weather/compare?${params.toString()}`);
}
