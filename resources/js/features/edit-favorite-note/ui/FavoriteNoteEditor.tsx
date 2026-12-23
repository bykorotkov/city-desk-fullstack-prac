import { Button } from '@/shared/ui/Button';
import { Textarea } from '@/shared/ui/Textarea';

type FavoriteNoteEditorProps = {
    value: string;
    onChange: (value: string) => void;
    onSave: () => void;
};

export function FavoriteNoteEditor({ value, onChange, onSave }: FavoriteNoteEditorProps) {
    return (
        <>
            <Textarea
                value={value}
                onChange={onChange}
                placeholder="Заметка: взять зонт, встреча в центре..."
            />
            <Button variant="ghost" onClick={onSave}>
                Сохранить заметку
            </Button>
        </>
    );
}
