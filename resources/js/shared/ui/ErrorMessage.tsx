import classNames from 'classnames';
import type { CSSProperties, ReactNode } from 'react';

type ErrorMessageProps = {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
};

export function ErrorMessage({ children, className, style }: ErrorMessageProps) {
    return (
        <div className={classNames('error', className)} style={style}>
            {children}
        </div>
    );
}
