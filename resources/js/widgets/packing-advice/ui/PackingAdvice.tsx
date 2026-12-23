import type { WeatherInsights } from '@/entities/weather/model/types';
import { Heading } from '@/shared/ui/Heading';
import { Panel } from '@/shared/ui/Panel';
import { Text } from '@/shared/ui/Text';

type PackingAdviceProps = {
    insights: WeatherInsights;
};

export function PackingAdvice({ insights }: PackingAdviceProps) {
    return (
        <Panel style={{ marginBottom: 16 }}>
            <Heading>Что взять с собой</Heading>
            <div className="packing">
                {insights.packing.map((item) => (
                    <span key={item}>{item}</span>
                ))}
            </div>
            <Text muted>{insights.outdoor_risk.reason}</Text>
        </Panel>
    );
}
