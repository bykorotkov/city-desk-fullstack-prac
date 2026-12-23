export const WEATHER_ICONS: Record<string, string> = {
    sun: '☀️',
    moon: '🌙',
    'cloud-sun': '🌤️',
    'cloud-moon': '☁️',
    cloud: '☁️',
    fog: '🌫️',
    rain: '🌧️',
    snow: '❄️',
    storm: '⛈️',
};

export function weatherIcon(name: string): string {
    return WEATHER_ICONS[name] || '☁️';
}
