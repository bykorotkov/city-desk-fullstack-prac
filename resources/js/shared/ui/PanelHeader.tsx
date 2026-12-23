import type { ReactNode } from 'react';
import { Heading } from '@/shared/ui/Heading';

type PanelHeaderProps = {
    title: ReactNode;
    action?: ReactNode;
};

export function PanelHeader({ title, action }: PanelHeaderProps) {
    return (
        <div className="panel-head">
            <Heading>{title}</Heading>
            {action}
        </div>
    );
}
