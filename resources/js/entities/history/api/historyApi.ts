import { api } from '@/shared/api/client';
import type { HistoryItem } from '../model/types';

export type HistoryPayload = {
    history: HistoryItem[];
};

export type HistoryDeletePayload = {
    ok: boolean;
};

export function fetchHistory(): Promise<HistoryPayload> {
    return api('/history');
}

export function clearHistory(): Promise<HistoryDeletePayload> {
    return api('/history', { method: 'DELETE' });
}
