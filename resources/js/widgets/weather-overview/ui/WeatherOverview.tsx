import classNames from 'classnames';
import { useLayoutEffect, useRef } from 'react';
import { WeatherIcon } from '@/entities/weather/ui/WeatherIcon';
import type { WeatherForecast } from '@/entities/weather/model/types';
import { ToggleFavoriteButton } from '@/features/toggle-favorite/ui/ToggleFavoriteButton';
import { Text } from '@/shared/ui/Text';

type WeatherOverviewProps = {
    weather: WeatherForecast;
    isFavorite: boolean;
    onToggleFavorite: () => void;
};

export function WeatherOverview({ weather, isFavorite, onToggleFavorite }: WeatherOverviewProps) {
    const scoreRingRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        scoreRingRef.current?.style.setProperty('--score', String(weather.insights.comfort.score));
    }, [weather.insights.comfort.score]);

    return (
        <section className="hero">
            <div className="hero-top">
                <div>
                    <Text muted style={{ margin: 0 }}>
                        {[weather.city.region, weather.city.country].filter(Boolean).join(', ')}
                    </Text>
                    <h2 className="hero-city">{weather.city.name}</h2>
                    <p className="hero-temp">
                        <WeatherIcon name={weather.current.icon} /> {Math.round(weather.current.temperature)}°
                    </p>
                    <p className="hero-summary">{weather.insights.summary}</p>
                </div>
                <div className="stack" style={{ justifyItems: 'end' }}>
                    <div ref={scoreRingRef} className="score-ring">
                        {weather.insights.comfort.score}
                    </div>
                    <div className={classNames('risk', weather.insights.outdoor_risk.level)}>
                        {weather.insights.outdoor_risk.label}
                    </div>
                    <ToggleFavoriteButton isFavorite={isFavorite} onClick={onToggleFavorite} />
                </div>
            </div>

            <div className="metrics">
                <div className="metric">
                    <Text as="span" muted>
                        Ощущается
                    </Text>
                    <strong>{Math.round(weather.current.apparent_temperature)}°</strong>
                </div>
                <div className="metric">
                    <Text as="span" muted>
                        Влажность
                    </Text>
                    <strong>{weather.current.humidity}%</strong>
                </div>
                <div className="metric">
                    <Text as="span" muted>
                        Ветер
                    </Text>
                    <strong>{Math.round(weather.current.wind_speed)} км/ч</strong>
                </div>
                <div className="metric">
                    <Text as="span" muted>
                        Осадки
                    </Text>
                    <strong>{weather.current.precipitation} мм</strong>
                </div>
            </div>
        </section>
    );
}
