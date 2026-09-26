import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { Avatar } from '@/components/Avatar';

interface ProfileHeaderProps {
  name: string;
  followers: number;
  following: number;
  joinedAt: string;
  action?: ReactNode;
}

export function ProfileHeader({ name, followers, following, joinedAt, action }: ProfileHeaderProps) {
  const joined = new Date(joinedAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  return (
    <Box component="header" sx={{ px: 2, py: 2.5, borderBottom: 1, borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5, mb: 1.5 }}>
        <Avatar name={name} size="large" />
        {action}
      </Box>
      <Typography component="h1" sx={{ fontSize: 22, fontWeight: 600, overflowWrap: 'anywhere' }}>
        {name}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 0.5, fontSize: 13, color: 'text.secondary' }}>
        <span>
          <Box component="b" sx={{ color: 'text.primary' }}>
            {followers}
          </Box>{' '}
          {followers === 1 ? 'follower' : 'followers'}
        </span>
        <span>
          <Box component="b" sx={{ color: 'text.primary' }}>
            {following}
          </Box>{' '}
          following
        </span>
        <span>Joined {joined}</span>
      </Box>
    </Box>
  );
}
