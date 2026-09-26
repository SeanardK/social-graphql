import Button from '@mui/material/Button';

interface FollowToggleProps {
  name: string;
  following: boolean;
  pending?: boolean;
  onToggle: () => void;
}

export function FollowToggle({ name, following, pending, onToggle }: FollowToggleProps) {
  return (
    <Button
      variant="outlined"
      color="inherit"
      size="small"
      aria-pressed={following}
      aria-label={`Follow ${name}`}
      disabled={pending}
      onClick={onToggle}
    >
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
