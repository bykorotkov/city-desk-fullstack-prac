export type City = {
    name: string;
    country?: string | null;
    region?: string | null;
    latitude: number;
    longitude: number;
};

export type CitySearchResult = City & {
    id: number | null;
    label: string;
};
