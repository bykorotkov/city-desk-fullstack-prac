import { weatherIcon } from '../lib/icons';

type WeatherIconProps = {
    name: string;
};

export function WeatherIcon({ name }: WeatherIconProps) {
    return weatherIcon(name);
}
