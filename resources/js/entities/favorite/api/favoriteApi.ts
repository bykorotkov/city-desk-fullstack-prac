import { api } from '@/shared/api/client';
import type { City } from '@/entities/city/model/types';
import type { Favorite } from '../model/types';

export type FavoritesPayload = {
    favorites: Favorite[];
};

export type FavoritePayload = {
    favorite: Favorite;
};

export type FavoriteDeletePayload = {
    ok: boolean;
};

export function fetchFavorites(): Promise<FavoritesPayload> {
    return api('/favorites');
}

export function createFavorite(city: City): Promise<FavoritePayload> {
    return api('/favorites', {
        method: 'POST',
        body: JSON.stringify({
            name: city.name,
            country: city.country,
            region: city.region,
            latitude: city.latitude,
            longitude: city.longitude,
        }),
    });
}

export function updateFavoriteNote(favoriteId: number, note: string): Promise<FavoritePayload> {
    return api(`/favorites/${favoriteId}`, {
        method: 'PATCH',
        body: JSON.stringify({ note }),
    });
}

export function deleteFavorite(favoriteId: number): Promise<FavoriteDeletePayload> {
    return api(`/favorites/${favoriteId}`, { method: 'DELETE' });
}
