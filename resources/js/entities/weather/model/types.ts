export type WeatherIconName =
    | 'sun'
    | 'moon'
    | 'cloud-sun'
    | 'cloud-moon'
    | 'cloud'
    | 'fog'
    | 'rain'
    | 'snow'
    | 'storm';

export type WeatherCity = {
    name: string;
    country: string | null;
    region: string | null;
    latitude: number;
    longitude: number;
    timezone: string | null;
};

export type WeatherCurrent = {
    time: string | null;
    temperature: number;
    apparent_temperature: number;
    humidity: number;
    precipitation: number;
    weather_code: number;
    weather_label: string;
    icon: string;
    wind_speed: number;
    wind_direction: number;
    is_day: boolean;
};

export type WeatherDay = {
    date: string;
    weather_code: number;
    weather_label: string;
    icon: string;
    temp_max: number;
    temp_min: number;
    precipitation_probability: number;
    precipitation_sum: number;
    wind_max: number;
    sunrise: string | null;
    sunset: string | null;
};

export type ComfortInsight = {
    score: number;
    label: string;
};

export type OutdoorRisk = {
    level: 'low' | 'medium' | 'high' | string;
    label: string;
    reason: string;
};

export type WeatherInsights = {
    comfort: ComfortInsight;
    packing: string[];
    outdoor_risk: OutdoorRisk;
    summary: string;
};

export type WeatherForecast = {
    city: WeatherCity;
    current: WeatherCurrent;
    daily: WeatherDay[];
    insights: WeatherInsights;
    cached_for_minutes: number;
};

export type ComparisonWinner = {
    city: string | null;
    label: string;
};

export type WeatherComparison = {
    left: WeatherForecast;
    right: WeatherForecast;
    comparison: {
        warmer: ComparisonWinner;
        drier: ComparisonWinner;
        more_comfortable: ComparisonWinner;
        temperature_delta: number;
        comfort_delta: number;
    };
};
