import { useRef, useState } from 'react';
import { searchCities } from '@/entities/city/api/cityApi';
import type { CitySearchResult } from '@/entities/city/model/types';

export function useCitySearch(onError: (error: unknown) => void) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<CitySearchResult[]>([]);
    const requestIdRef = useRef(0);

    async function search(nextQuery: string): Promise<void> {
        const normalizedQuery = nextQuery.trim();
        const requestId = ++requestIdRef.current;

        if (normalizedQuery.length < 1) {
            setResults([]);
            return;
        }

        try {
            const payload = await searchCities(normalizedQuery);

            if (requestId === requestIdRef.current) {
                setResults(payload.results);
            }
        } catch (error) {
            if (requestId === requestIdRef.current) {
                onError(error);
            }
        }
    }

    function resetSearch(): void {
        requestIdRef.current += 1;
        setQuery('');
        setResults([]);
    }

    return {
        query,
        results,
        setQuery,
        search,
        resetSearch,
    };
}
