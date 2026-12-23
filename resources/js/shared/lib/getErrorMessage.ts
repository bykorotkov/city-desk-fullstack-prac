import { ApiError } from '@/shared/api/ApiError';

export function getErrorMessages(error: unknown): string[] {
    if (error == null || error === '') {
        return [];
    }

    return ApiError.fromUnknown(error).messages();
}
