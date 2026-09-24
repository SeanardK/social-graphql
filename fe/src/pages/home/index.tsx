import Typography from '@mui/material/Typography';
import { usePageTitle } from '@/hooks/usePageTitle';

export function HomePage() {
  usePageTitle('Home');
  return (
    <Typography component="h1" variant="h1" sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
      Home
    </Typography>
  );
}
