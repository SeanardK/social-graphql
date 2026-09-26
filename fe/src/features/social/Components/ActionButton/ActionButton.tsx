import Button, { type ButtonProps } from '@mui/material/Button';

export function ActionButton({ active, sx, ...props }: ButtonProps & { active?: boolean }) {
  return (
    <Button
      size="small"
      color="inherit"
      sx={{
        p: 0,
        minHeight: 32,
        fontSize: 13,
        fontWeight: active ? 600 : 400,
        color: active ? 'text.primary' : 'text.secondary',
        ...sx,
      }}
      {...props}
    />
  );
}
