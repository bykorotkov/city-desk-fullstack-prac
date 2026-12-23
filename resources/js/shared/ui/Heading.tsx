import classNames from 'classnames';
import type { ReactNode } from 'react';

type HeadingProps = {
    level?: 1 | 2;
    children: ReactNode;
    className?: string;
};

export function Heading({ level = 2, children, className }: HeadingProps) {
    if (level === 1) {
        return <h1 className={className}>{children}</h1>;
    }

    return <h2 className={classNames('section-title', className)}>{children}</h2>;
}
