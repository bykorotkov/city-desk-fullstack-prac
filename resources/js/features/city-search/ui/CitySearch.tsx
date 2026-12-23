import type { CitySearchResult } from '@/entities/city/model/types';
import { AsyncInput } from '@/shared/ui/AsyncInput';
import { Button } from '@/shared/ui/Button';

type CitySearchProps = {
    query: string;
    results: CitySearchResult[];
    onQueryChange: (query: string) => void;
    onSearch: (query: string) => void;
    onSelect: (city: CitySearchResult) => void;
};

export function CitySearch({ query, results, onQueryChange, onSearch, onSelect }: CitySearchProps) {
    return (
        <>
            <div className="search-box">
                <span>⌕</span>
                <AsyncInput
                    value={query}
                    onChange={onQueryChange}
                    onSearch={onSearch}
                    placeholder="Найти город: Казань, Тбилиси, Lisbon..."
                />
            </div>

            {results.length > 0 && (
                <div className="results" style={{ marginBottom: 16 }}>
                    {results.map((city) => (
                        <Button key={city.id} variant="result" onClick={() => onSelect(city)}>
                            {city.label}
                        </Button>
                    ))}
                </div>
            )}
        </>
    );
}
