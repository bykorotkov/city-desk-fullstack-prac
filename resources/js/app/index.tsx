import { createRoot } from 'react-dom/client';
import { CityDeskPage } from '@/pages/city-desk/ui/CityDeskPage';
import '../../css/app.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error('Root element #root not found');
}

createRoot(rootElement).render(<CityDeskPage />);
