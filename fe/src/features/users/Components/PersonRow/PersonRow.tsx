import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import type { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router';
import { Avatar } from '@/components/Avatar';

interface PersonRowProps {
  id: string;
  name: string;
  followers: number;
  action: ReactNode;
}

export function PersonRow({ id, name, followers, action }: PersonRowProps) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '36px minmax(0, 1fr) auto', gap: 1.25, alignItems: 'center', py: 1 }}>
      <Avatar name={name} />
      <Box>
        <Link
          component={RouterLink}
          to={`/people/${id}`}
          color="inherit"
          underline="hover"
          sx={{ display: 'block', fontWeight: 600, overflowWrap: 'anywhere' }}
        >
          {name}
        </Link>
        <Box sx={{ fontSize: 13, color: 'text.secondary' }}>
          {followers} {followers === 1 ? 'follower' : 'followers'}
        </Box>
      </Box>
      {action}
    </Box>
  );
}
