import { Button } from '@/shared/ui/Button';

type ToggleFavoriteButtonProps = {
    isFavorite: boolean;
    onClick: () => void;
};

export function ToggleFavoriteButton({ isFavorite, onClick }: ToggleFavoriteButtonProps) {
    return (
        <Button onClick={onClick}>
            {isFavorite ? 'Убрать из избранного' : 'В избранное'}
        </Button>
    );
}
