import { useCallback, useEffect, useMemo, useState } from 'react';
import { cityKey } from '@/entities/city/lib/cityKey';
import { DEFAULT_CITY } from '@/entities/city/model/defaultCity';
import type { City } from '@/entities/city/model/types';
import {
    createFavorite,
    deleteFavorite,
    fetchFavorites,
    updateFavoriteNote,
} from '@/entities/favorite/api/favoriteApi';
import type { Favorite } from '@/entities/favorite/model/types';
import { clearHistory as clearHistoryRequest, fetchHistory } from '@/entities/history/api/historyApi';
import type { HistoryItem } from '@/entities/history/model/types';
import { compareWeather, fetchWeather } from '@/entities/weather/api/weatherApi';
import type { WeatherComparison, WeatherForecast } from '@/entities/weather/model/types';
import { useCitySearch } from '@/features/city-search/model/useCitySearch';

export function useCityDesk() {
    const [selected, setSelected] = useState<City>(DEFAULT_CITY);
    const [weather, setWeather] = useState<WeatherForecast | null>(null);
    const [favorites, setFavorites] = useState<Favorite[]>([]);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [compareIds, setCompareIds] = useState<number[]>([]);
    const [comparison, setComparison] = useState<WeatherComparison | null>(null);
    const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<unknown>(null);

    const handleSearchError = useCallback((nextError: unknown) => {
        setError(nextError);
    }, []);

    const search = useCitySearch(handleSearchError);

    const selectedFavorite = useMemo(
        () => favorites.find((item) => cityKey(item) === cityKey(selected)),
        [favorites, selected],
    );

    const loadDesk = useCallback(async (city: City) => {
        setLoading(true);
        setError(null);

        try {
            const [forecast, favoritePayload, historyPayload] = await Promise.all([
                fetchWeather(city),
                fetchFavorites(),
                fetchHistory(),
            ]);

            setWeather(forecast);
            setFavorites(favoritePayload.favorites);
            setHistory(historyPayload.history);
            setNoteDrafts(
                Object.fromEntries(
                    favoritePayload.favorites.map((item) => [item.id, item.note || '']),
                ),
            );
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDesk(DEFAULT_CITY);
    }, [loadDesk]);

    async function openCity(city: City): Promise<void> {
        setSelected(city);
        search.resetSearch();
        setComparison(null);
        await loadDesk(city);
    }

    async function toggleFavorite(): Promise<void> {
        try {
            if (selectedFavorite) {
                await deleteFavorite(selectedFavorite.id);
            } else {
                await createFavorite(selected);
            }

            const payload = await fetchFavorites();
            setFavorites(payload.favorites);
        } catch (err) {
            setError(err);
        }
    }

    async function saveNote(favorite: Favorite): Promise<void> {
        try {
            await updateFavoriteNote(favorite.id, noteDrafts[favorite.id] || '');
            const payload = await fetchFavorites();
            setFavorites(payload.favorites);
        } catch (err) {
            setError(err);
        }
    }

    function changeNote(favoriteId: number, value: string): void {
        setNoteDrafts((current) => ({
            ...current,
            [favoriteId]: value,
        }));
    }

    function toggleCompare(id: number): void {
        setCompareIds((current) => {
            if (current.includes(id)) {
                return current.filter((item) => item !== id);
            }

            return [...current, id].slice(-2);
        });
    }

    async function runCompare(): Promise<void> {
        if (compareIds.length !== 2) {
            setError('Выберите два города из избранного.');
            return;
        }

        const left = favorites.find((item) => item.id === compareIds[0]);
        const right = favorites.find((item) => item.id === compareIds[1]);

        if (!left || !right) {
            setError('Выберите два города из избранного.');
            return;
        }

        try {
            setError(null);
            setComparison(await compareWeather(left, right));
        } catch (err) {
            setError(err);
        }
    }

    async function clearHistory(): Promise<void> {
        try {
            await clearHistoryRequest();
            setHistory([]);
        } catch (err) {
            setError(err);
        }
    }

    return {
        search,
        selectedFavorite,
        weather,
        favorites,
        history,
        compareIds,
        comparison,
        noteDrafts,
        loading,
        error,
        openCity,
        toggleFavorite,
        saveNote,
        changeNote,
        toggleCompare,
        runCompare,
        clearHistory,
        closeComparison: () => setComparison(null),
    };
}
