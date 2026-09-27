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
      aria-label={`${following ? 'Following' : 'Follow'} ${name}`}
      disabled={pending}
      onClick={onToggle}
    >
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
