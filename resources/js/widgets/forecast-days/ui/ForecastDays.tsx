import { WeatherIcon } from '@/entities/weather/ui/WeatherIcon';
import type { WeatherDay } from '@/entities/weather/model/types';
import { formatDay } from '@/shared/lib/formatDay';
import { Heading } from '@/shared/ui/Heading';
import { Panel } from '@/shared/ui/Panel';
import { Text } from '@/shared/ui/Text';

type ForecastDaysProps = {
    days: WeatherDay[];
};

export function ForecastDays({ days }: ForecastDaysProps) {
    return (
        <Panel style={{ marginBottom: 16 }}>
            <Heading>7 дней</Heading>
            <div className="days">
                {days.map((day) => (
                    <article key={day.date} className="day-card">
                        <Text as="div" muted>
                            {formatDay(day.date)}
                        </Text>
                        <strong>
                            <WeatherIcon name={day.icon} /> {Math.round(day.temp_max)}°
                        </strong>
                        <Text as="div" muted>
                            от {Math.round(day.temp_min)}° · дождь {day.precipitation_probability}%
                        </Text>
                        <div>{day.weather_label}</div>
                    </article>
                ))}
            </div>
        </Panel>
    );
}
