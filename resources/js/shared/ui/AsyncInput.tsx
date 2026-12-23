import { useEffect, useRef, type InputHTMLAttributes } from 'react';

export const ASYNC_INPUT_DEBOUNCE_MS = 2000;
export const ASYNC_INPUT_THROTTLE_MS = 10000;
export const ASYNC_INPUT_MIN_LENGTH = 1;
export const ASYNC_INPUT_MAX_LENGTH = 255;

type AsyncInputProps = Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'onChange' | 'minLength' | 'maxLength'
> & {
    value: string;
    onChange: (value: string) => void;
    onSearch: (query: string) => void;
    debounceMs?: number;
    throttleMs?: number;
    minLength?: number;
    maxLength?: number;
};

export function AsyncInput({
    value,
    onChange,
    onSearch,
    debounceMs = ASYNC_INPUT_DEBOUNCE_MS,
    throttleMs = ASYNC_INPUT_THROTTLE_MS,
    minLength = ASYNC_INPUT_MIN_LENGTH,
    maxLength = ASYNC_INPUT_MAX_LENGTH,
    ...inputProps
}: AsyncInputProps) {
    const debounceTimerRef = useRef<number | null>(null);
    const burstStartedAtRef = useRef<number | null>(null);
    const lastSearchedQueryRef = useRef<string | null>(null);
    const onSearchRef = useRef(onSearch);

    onSearchRef.current = onSearch;

    function clearDebounce(): void {
        if (debounceTimerRef.current !== null) {
            window.clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
        }
    }

    function emitSearch(nextValue: string): void {
        const query = nextValue.trim();

        if (query.length < minLength) {
            if (lastSearchedQueryRef.current !== '') {
                lastSearchedQueryRef.current = '';
                onSearchRef.current('');
            }

            return;
        }

        if (query.length > maxLength || query === lastSearchedQueryRef.current) {
            return;
        }

        lastSearchedQueryRef.current = query;
        onSearchRef.current(query);
    }

    function scheduleSearch(nextValue: string): void {
        clearDebounce();

        if (nextValue.trim().length < minLength) {
            burstStartedAtRef.current = null;
            emitSearch(nextValue);
            return;
        }

        const now = Date.now();

        if (burstStartedAtRef.current === null) {
            burstStartedAtRef.current = now;
        }

        if (now - burstStartedAtRef.current >= throttleMs) {
            emitSearch(nextValue);
            burstStartedAtRef.current = now;
        }

        debounceTimerRef.current = window.setTimeout(() => {
            emitSearch(nextValue);
            burstStartedAtRef.current = null;
        }, debounceMs);
    }

    useEffect(() => {
        if (value.trim().length < minLength) {
            clearDebounce();
            burstStartedAtRef.current = null;
            lastSearchedQueryRef.current = '';
        }
    }, [value, minLength]);

    useEffect(() => {
        return () => clearDebounce();
    }, []);

    return (
        <input
            {...inputProps}
            value={value}
            maxLength={maxLength}
            onChange={(event) => {
                const nextValue = event.target.value.slice(0, maxLength);
                onChange(nextValue);
                scheduleSearch(nextValue);
            }}
        />
    );
}
