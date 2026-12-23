import { Checkbox } from '@/shared/ui/Checkbox';

type CompareCheckboxProps = {
    checked: boolean;
    onChange: () => void;
};

export function CompareCheckbox({ checked, onChange }: CompareCheckboxProps) {
    return (
        <Checkbox className="muted" checked={checked} onChange={onChange}>
            сравнить
        </Checkbox>
    );
}
