import { CompareCheckbox } from '@/features/select-compare/ui/CompareCheckbox';
import { FavoriteNoteEditor } from '@/features/edit-favorite-note/ui/FavoriteNoteEditor';
import type { Favorite } from '@/entities/favorite/model/types';
import type { City } from '@/entities/city/model/types';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Heading } from '@/shared/ui/Heading';
import { Panel } from '@/shared/ui/Panel';
import { Text } from '@/shared/ui/Text';

type FavoritesPanelProps = {
    favorites: Favorite[];
    compareIds: number[];
    noteDrafts: Record<number, string>;
    canCompare: boolean;
    onOpenCity: (city: City) => void;
    onToggleCompare: (id: number) => void;
    onNoteChange: (favoriteId: number, value: string) => void;
    onSaveNote: (favorite: Favorite) => void;
    onCompare: () => void;
};

export function FavoritesPanel({
    favorites,
    compareIds,
    noteDrafts,
    canCompare,
    onOpenCity,
    onToggleCompare,
    onNoteChange,
    onSaveNote,
    onCompare,
}: FavoritesPanelProps) {
    return (
        <Panel>
            <Heading>Избранное</Heading>
            {favorites.length === 0 && <EmptyState>Пока пусто. Сохраните город справа.</EmptyState>}
            <div className="stack">
                {favorites.map((favorite) => (
                    <div key={favorite.id} className="favorite-item">
                        <div className="favorite-head">
                            <Button variant="result" onClick={() => onOpenCity(favorite)}>
                                <strong>{favorite.name}</strong>
                                <Text as="div" muted>
                                    {favorite.country}
                                </Text>
                            </Button>
                            <CompareCheckbox
                                checked={compareIds.includes(favorite.id)}
                                onChange={() => onToggleCompare(favorite.id)}
                            />
                        </div>
                        <FavoriteNoteEditor
                            value={noteDrafts[favorite.id] ?? ''}
                            onChange={(value) => onNoteChange(favorite.id, value)}
                            onSave={() => onSaveNote(favorite)}
                        />
                    </div>
                ))}
            </div>
            <div className="toolbar" style={{ marginTop: 12, marginBottom: 0 }}>
                <Button onClick={onCompare} disabled={!canCompare}>
                    Сравнить
                </Button>
            </div>
        </Panel>
    );
}
