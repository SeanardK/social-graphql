import { createTheme } from '@mui/material/styles';

export const tokens = {
  background: '#141413',
  raised: '#1e1e1c',
  line: '#31312d',
  field: '#75756c',
  ink: '#ecebe6',
  muted: '#a19f95',
  accent: '#e6a23c',
  onAccent: '#171002',
  danger: '#f08c7d',
};

export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: tokens.background, paper: tokens.raised },
    text: { primary: tokens.ink, secondary: tokens.muted },
    primary: { main: tokens.accent, contrastText: tokens.onAccent },
    error: { main: tokens.danger },
    divider: tokens.line,
  },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
    fontSize: 14,
    h1: { fontSize: '1.0625rem', fontWeight: 600 },
    h2: { fontSize: '0.8125rem', fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minWidth: 0 } },
      variants: [{ props: { variant: 'outlined', color: 'inherit' }, style: { borderColor: tokens.field } }],
    },
    MuiCssBaseline: {
      styleOverrides: {
        'a:focus-visible, button:focus-visible, input:focus-visible, textarea:focus-visible': {
          outline: `2px solid ${tokens.accent}`,
          outlineOffset: 2,
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
        },
      },
    },
    MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: tokens.field } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});
