import classNames from 'classnames';
import type { CSSProperties, ReactNode } from 'react';

type PanelProps = {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
};

export function Panel({ children, className, style }: PanelProps) {
    return (
        <section className={classNames('panel', className)} style={style}>
            {children}
        </section>
    );
}
