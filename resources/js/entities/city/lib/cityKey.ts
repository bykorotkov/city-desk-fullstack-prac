import type { City } from '../model/types';

export function cityKey(city: Pick<City, 'latitude' | 'longitude'>): string {
    return `${city.latitude}:${city.longitude}`;
}
