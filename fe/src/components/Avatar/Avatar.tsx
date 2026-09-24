import Box from '@mui/material/Box';
import { initials } from '@/utils/initials';

interface AvatarProps {
  name: string;
  size?: 'medium' | 'large';
}

export function Avatar({ name, size = 'medium' }: AvatarProps) {
  const pixels = size === 'large' ? 64 : 36;
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: pixels,
        height: pixels,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        bgcolor: 'background.paper',
        color: 'text.secondary',
        fontWeight: 600,
        fontSize: size === 'large' ? 20 : 13,
      }}
    >
      {initials(name)}
    </Box>
  );
}
