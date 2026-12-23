export type HistoryItem = {
    id: number;
    guest_id: number;
    query: string;
    city_name: string;
    country: string | null;
    latitude: number;
    longitude: number;
    created_at: string;
    updated_at: string;
};
