import type { CSSProperties } from 'react';
import { ApiError } from '@/shared/api/ApiError';
import { getErrorMessages } from '@/shared/lib/getErrorMessage';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';

type ErrorAlertProps = {
    error: unknown;
    field?: string;
    className?: string;
    style?: CSSProperties;
};

export function ErrorAlert({ error, field, className, style }: ErrorAlertProps) {
    const messages = resolveMessages(error, field);

    if (messages.length === 0) {
        return null;
    }

    return (
        <ErrorMessage className={className} style={style}>
            {messages.length === 1
                ? messages[0]
                : messages.map((message) => <div key={message}>{message}</div>)}
        </ErrorMessage>
    );
}

function resolveMessages(error: unknown, field?: string): string[] {
    if (error == null || error === '') {
        return [];
    }

    if (field) {
        const apiError = error instanceof ApiError ? error : ApiError.fromUnknown(error);
        const fieldMessage = apiError.fieldError(field);

        return fieldMessage ? [fieldMessage] : [];
    }

    return getErrorMessages(error);
}
