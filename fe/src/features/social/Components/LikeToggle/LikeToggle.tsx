import { ActionButton } from '../ActionButton';

interface LikeToggleProps {
  count: number;
  liked: boolean;
  pending?: boolean;
  onToggle: () => void;
}

export function LikeToggle({ count, liked, pending, onToggle }: LikeToggleProps) {
  return (
    <ActionButton
      aria-pressed={liked}
      disabled={pending}
      onClick={onToggle}
      sx={liked ? { color: 'primary.main', fontWeight: 600 } : undefined}
    >
      {liked ? 'Liked' : 'Like'} · {count}
    </ActionButton>
  );
}
