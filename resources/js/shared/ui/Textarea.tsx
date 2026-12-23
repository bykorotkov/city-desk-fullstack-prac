import classNames from 'classnames';
import type { TextareaHTMLAttributes } from 'react';

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> & {
    value: string;
    onChange: (value: string) => void;
};

export function Textarea({ className, onChange, ...textareaProps }: TextareaProps) {
    return (
        <textarea
            {...textareaProps}
            className={classNames('note-box', className)}
            onChange={(event) => onChange(event.target.value)}
        />
    );
}
