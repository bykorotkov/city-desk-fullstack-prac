import type { City } from '@/entities/city/model/types';
import type { HistoryItem } from '@/entities/history/model/types';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Panel } from '@/shared/ui/Panel';
import { PanelHeader } from '@/shared/ui/PanelHeader';

type HistoryPanelProps = {
    history: HistoryItem[];
    onOpenCity: (city: City) => void;
    onClear: () => void;
};

export function HistoryPanel({ history, onOpenCity, onClear }: HistoryPanelProps) {
    return (
        <Panel>
            <PanelHeader
                title="История"
                action={
                    history.length > 0 ? (
                        <Button variant="icon" onClick={onClear}>
                            очистить
                        </Button>
                    ) : undefined
                }
            />
            {history.length === 0 && <EmptyState>Откройте город — он появится здесь.</EmptyState>}
            <div className="history-list">
                {history.map((item) => (
                    <Button
                        key={item.id}
                        variant="chip"
                        onClick={() =>
                            onOpenCity({
                                name: item.city_name,
                                country: item.country,
                                latitude: item.latitude,
                                longitude: item.longitude,
                            })
                        }
                    >
                        {item.city_name}
                    </Button>
                ))}
            </div>
        </Panel>
    );
}
