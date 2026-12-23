import classNames from 'classnames';
import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'ghost' | 'icon' | 'result' | 'chip';

const variantClassName: Record<ButtonVariant, string> = {
    primary: 'primary-btn',
    ghost: 'ghost-btn',
    icon: 'icon-btn',
    result: 'result-btn',
    chip: 'history-chip',
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
};

export function Button({
    variant = 'primary',
    className,
    type = 'button',
    ...buttonProps
}: ButtonProps) {
    return (
        <button
            type={type}
            className={classNames(variantClassName[variant], className)}
            {...buttonProps}
        />
    );
}
