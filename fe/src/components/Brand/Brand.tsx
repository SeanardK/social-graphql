import Box from '@mui/material/Box';

export function Brand() {
  return (
    <Box component="p" sx={{ m: 0, display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600, fontSize: 17 }}>
      <Box component="span" aria-hidden="true" sx={{ width: 10, height: 10, bgcolor: 'primary.main' }} />
      Feed
    </Box>
  );
}
