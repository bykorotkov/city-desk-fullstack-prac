import { api } from '@/shared/api/client';
import type { CitySearchResult } from '../model/types';

export type CitySearchPayload = {
    results: CitySearchResult[];
};

export function searchCities(query: string): Promise<CitySearchPayload> {
    return api(`/cities?q=${encodeURIComponent(query)}`);
}
