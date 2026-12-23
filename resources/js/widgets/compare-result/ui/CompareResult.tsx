import type { WeatherComparison } from '@/entities/weather/model/types';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Panel } from '@/shared/ui/Panel';
import { PanelHeader } from '@/shared/ui/PanelHeader';
import { Text } from '@/shared/ui/Text';

type CompareResultProps = {
    comparison: WeatherComparison;
    onClose: () => void;
};

export function CompareResult({ comparison, onClose }: CompareResultProps) {
    return (
        <Panel>
            <PanelHeader
                title="Сравнение городов"
                action={
                    <Button variant="ghost" onClick={onClose}>
                        закрыть
                    </Button>
                }
            />
            <div className="compare-grid">
                {[comparison.left, comparison.right].map((item) => (
                    <article key={item.city.name} className="compare-card">
                        <strong>{item.city.name}</strong>
                        <div className="hero-temp" style={{ fontSize: 42 }}>
                            {Math.round(item.current.temperature)}°
                        </div>
                        <Text muted>{item.insights.summary}</Text>
                        <Badge>комфорт {item.insights.comfort.score}</Badge>
                    </article>
                ))}
            </div>
            <Text style={{ marginTop: 16 }}>
                Теплее: <strong>{comparison.comparison.warmer.label}</strong>
                {' · '}
                Суше: <strong>{comparison.comparison.drier.label}</strong>
                {' · '}
                Комфортнее: <strong>{comparison.comparison.more_comfortable.label}</strong>
            </Text>
        </Panel>
    );
}
