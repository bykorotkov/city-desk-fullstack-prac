import classNames from 'classnames';
import type { CSSProperties, ReactNode } from 'react';

type TextElement = 'p' | 'span' | 'div';

type TextProps = {
    as?: TextElement;
    muted?: boolean;
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
};

export function Text({ as: Element = 'p', muted = false, children, className, style }: TextProps) {
    return (
        <Element className={classNames(muted && 'muted', className)} style={style}>
            {children}
        </Element>
    );
}
