import { Badge } from '@/shared/ui/Badge';
import { Heading } from '@/shared/ui/Heading';
import { Text } from '@/shared/ui/Text';

export function AppHeader() {
    return (
        <header className="topbar">
            <div className="brand">
                <p className="brand-kicker">Laravel + React</p>
                <Heading level={1}>City Desk</Heading>
                <Text>Поиск города, прогноз, избранное и правила сборов — логика считается на PHP.</Text>
            </div>
            <Badge>Open-Meteo · кэш 15 минут</Badge>
        </header>
    );
}
