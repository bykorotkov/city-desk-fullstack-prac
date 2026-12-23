import classNames from 'classnames';
import type { CSSProperties, ReactNode } from 'react';

type EmptyStateProps = {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
};

export function EmptyState({ children, className, style }: EmptyStateProps) {
    return (
        <div className={classNames('empty', className)} style={style}>
            {children}
        </div>
    );
}
