import { CitySearch } from '@/features/city-search/ui/CitySearch';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorAlert } from '@/shared/ui/ErrorAlert';
import { AppHeader } from '@/widgets/app-header/ui/AppHeader';
import { CompareResult } from '@/widgets/compare-result/ui/CompareResult';
import { FavoritesPanel } from '@/widgets/favorites-panel/ui/FavoritesPanel';
import { ForecastDays } from '@/widgets/forecast-days/ui/ForecastDays';
import { HistoryPanel } from '@/widgets/history-panel/ui/HistoryPanel';
import { PackingAdvice } from '@/widgets/packing-advice/ui/PackingAdvice';
import { WeatherOverview } from '@/widgets/weather-overview/ui/WeatherOverview';
import { useCityDesk } from '../model/useCityDesk';

export function CityDeskPage() {
    const desk = useCityDesk();

    return (
        <div className="desk">
            <AppHeader />

            <CitySearch
                query={desk.search.query}
                results={desk.search.results}
                onQueryChange={desk.search.setQuery}
                onSearch={desk.search.search}
                onSelect={desk.openCity}
            />

            <ErrorAlert error={desk.error} style={{ marginBottom: 16 }} />

            <div className="layout">
                <aside className="stack">
                    <FavoritesPanel
                        favorites={desk.favorites}
                        compareIds={desk.compareIds}
                        noteDrafts={desk.noteDrafts}
                        canCompare={desk.compareIds.length === 2}
                        onOpenCity={desk.openCity}
                        onToggleCompare={desk.toggleCompare}
                        onNoteChange={desk.changeNote}
                        onSaveNote={desk.saveNote}
                        onCompare={desk.runCompare}
                    />
                    <HistoryPanel
                        history={desk.history}
                        onOpenCity={desk.openCity}
                        onClear={desk.clearHistory}
                    />
                </aside>

                <main>
                    {desk.loading && <EmptyState>Загружаю прогноз...</EmptyState>}

                    {!desk.loading && desk.weather && (
                        <>
                            <WeatherOverview
                                weather={desk.weather}
                                isFavorite={Boolean(desk.selectedFavorite)}
                                onToggleFavorite={desk.toggleFavorite}
                            />
                            <PackingAdvice insights={desk.weather.insights} />
                            <ForecastDays days={desk.weather.daily} />
                        </>
                    )}

                    {desk.comparison && (
                        <CompareResult
                            comparison={desk.comparison}
                            onClose={desk.closeComparison}
                        />
                    )}
                </main>
            </div>
        </div>
    );
}
