export const API_ERROR_DEFAULT_MESSAGE = 'Не получилось выполнить запрос.';
export const API_ERROR_NETWORK_MESSAGE = 'Нет соединения с сервером.';
export const API_ERROR_RATE_LIMIT_MESSAGE = 'Слишком много запросов. Подождите немного.';
export const API_ERROR_SERVER_MESSAGE = 'Сервер временно недоступен.';

export type ApiErrorFields = Record<string, string[]>;

type ApiErrorPayload = {
    error?: unknown;
    message?: unknown;
    errors?: unknown;
};

const GENERIC_SERVER_MESSAGES = new Set(['Server Error', 'Internal Server Error']);
const GENERIC_RATE_LIMIT_MESSAGES = new Set(['Too Many Attempts.', 'Too Many Attempts']);

export class ApiError extends Error {
    readonly status: number;
    readonly errors: ApiErrorFields;

    constructor(message: string, status: number, errors: ApiErrorFields = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }

    get isValidation(): boolean {
        return this.status === 422 && Object.keys(this.errors).length > 0;
    }

    get isRateLimited(): boolean {
        return this.status === 429;
    }

    get isServer(): boolean {
        return this.status >= 500;
    }

    fieldError(field: string): string | undefined {
        return this.errors[field]?.[0];
    }

    messages(): string[] {
        const fieldMessages = uniqueMessages(Object.values(this.errors).flat());

        return fieldMessages.length > 0 ? fieldMessages : [this.message];
    }

    static fromResponse(status: number, payload: unknown): ApiError {
        const data = asPayload(payload);
        const errors = normalizeErrors(data.errors);
        const payloadMessage = firstString(data.error, data.message);
        const fieldMessages = uniqueMessages(Object.values(errors).flat());

        return new ApiError(resolveMessage(status, payloadMessage, fieldMessages), status, errors);
    }

    static fromUnknown(error: unknown): ApiError {
        if (error instanceof ApiError) {
            return error;
        }

        if (isNetworkError(error)) {
            return new ApiError(API_ERROR_NETWORK_MESSAGE, 0);
        }

        if (typeof error === 'string' && error.trim() !== '') {
            return new ApiError(error, 0);
        }

        if (error instanceof Error && error.message.trim() !== '') {
            return new ApiError(error.message, 0);
        }

        return new ApiError(API_ERROR_DEFAULT_MESSAGE, 0);
    }
}

function resolveMessage(status: number, payloadMessage: string | undefined, fieldMessages: string[]): string {
    if (fieldMessages.length > 0) {
        return fieldMessages[0];
    }

    if (status === 429 && (!payloadMessage || GENERIC_RATE_LIMIT_MESSAGES.has(payloadMessage))) {
        return API_ERROR_RATE_LIMIT_MESSAGE;
    }

    if (status >= 500 && (!payloadMessage || GENERIC_SERVER_MESSAGES.has(payloadMessage))) {
        return API_ERROR_SERVER_MESSAGE;
    }

    return payloadMessage || API_ERROR_DEFAULT_MESSAGE;
}

function asPayload(payload: unknown): ApiErrorPayload {
    if (!payload || typeof payload !== 'object') {
        return {};
    }

    return payload as ApiErrorPayload;
}

function normalizeErrors(value: unknown): ApiErrorFields {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return {};
    }

    const errors: ApiErrorFields = {};

    for (const [field, messages] of Object.entries(value)) {
        if (typeof messages === 'string' && messages.trim() !== '') {
            errors[field] = [messages];
            continue;
        }

        if (!Array.isArray(messages)) {
            continue;
        }

        const fieldMessages = uniqueMessages(messages.filter((message): message is string => typeof message === 'string'));

        if (fieldMessages.length > 0) {
            errors[field] = fieldMessages;
        }
    }

    return errors;
}

function firstString(...values: unknown[]): string | undefined {
    for (const value of values) {
        if (typeof value === 'string' && value.trim() !== '') {
            return value;
        }
    }

    return undefined;
}

function uniqueMessages(messages: string[]): string[] {
    return [...new Set(messages.map((message) => message.trim()).filter(Boolean))];
}

function isNetworkError(error: unknown): boolean {
    return error instanceof TypeError;
}
