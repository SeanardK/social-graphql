import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

interface StatusMessageProps {
  title?: string;
  text?: string;
  loading?: boolean;
  onRetry?: () => void;
}

export function StatusMessage({ title, text, loading, onRetry }: StatusMessageProps) {
  if (loading) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress size={24} aria-label="Loading" />
      </Box>
    );
  }
  return (
    <Box role={onRetry ? 'alert' : undefined} sx={{ px: 2, py: 4 }}>
      {title && <Typography sx={{ fontWeight: 600, mb: 0.5 }}>{title}</Typography>}
      {text && <Typography sx={{ color: 'text.secondary' }}>{text}</Typography>}
      {onRetry && (
        <Button variant="outlined" color="inherit" size="small" onClick={onRetry} sx={{ mt: 2 }}>
          Try again
        </Button>
      )}
    </Box>
  );
}
