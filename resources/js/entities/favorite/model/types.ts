export type Favorite = {
    id: number;
    guest_id: number;
    name: string;
    country: string | null;
    region: string | null;
    latitude: number;
    longitude: number;
    note: string | null;
    created_at: string;
    updated_at: string;
};
