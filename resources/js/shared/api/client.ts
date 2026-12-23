import { ApiError } from '@/shared/api/ApiError';

const TOKEN_KEY = 'citydesk_guest_token';

function guestToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

function rememberToken(response: Response): void {
    const token = response.headers.get('X-Guest-Token');

    if (token) {
        localStorage.setItem(TOKEN_KEY, token);
    }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = guestToken();
    const headers = new Headers(options.headers);

    headers.set('Accept', 'application/json');

    if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('X-Guest-Token', token);
    }

    let response: Response;

    try {
        response = await fetch(`/api${path}`, {
            ...options,
            headers,
        });
    } catch (error) {
        throw ApiError.fromUnknown(error);
    }

    rememberToken(response);

    const payload = (await response.json().catch(() => ({}))) as T;

    if (!response.ok) {
        throw ApiError.fromResponse(response.status, payload);
    }

    return payload;
}
