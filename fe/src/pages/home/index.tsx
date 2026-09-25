import Typography from '@mui/material/Typography';
import { useViewer } from '@/features/auth';
import { Timeline } from '@/features/feed';
import { Composer } from '@/features/posts';
import { usePageTitle } from '@/hooks/usePageTitle';

export function HomePage() {
  usePageTitle('Home');
  const { user } = useViewer();
  return (
    <>
      <Typography component="h1" variant="h1" sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        Home
      </Typography>
      <Composer viewerId={user.id} />
      <Timeline viewerId={user.id} />
    </>
  );
}
