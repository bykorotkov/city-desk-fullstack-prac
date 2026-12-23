import type { ReactNode } from 'react';

type CheckboxProps = {
    checked: boolean;
    onChange: () => void;
    children?: ReactNode;
    className?: string;
};

export function Checkbox({ checked, onChange, children, className }: CheckboxProps) {
    return (
        <label className={className}>
            <input type="checkbox" checked={checked} onChange={onChange} />
            {children != null && <> {children}</>}
        </label>
    );
}
