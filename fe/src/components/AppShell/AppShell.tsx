import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import type { Theme } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { Brand } from '@/components/Brand';

export interface NavItem {
  to: string;
  label: string;
}

interface AppShellProps {
  items: NavItem[];
  onSignOut: () => void;
  aside?: ReactNode;
  children: ReactNode;
}

const linkStyle = {
  '--active-line': (theme: Theme) => theme.palette.primary.main,
  '& a': { color: 'text.secondary', textDecoration: 'none', py: 0.75 },
  '& a[aria-current="page"]': { color: 'text.primary', fontWeight: 600, boxShadow: 'inset 0 -2px var(--active-line)' },
};

export function AppShell({ items, onSignOut, aside, children }: AppShellProps) {
  const links = items.map((item) => (
    <NavLink key={item.to} to={item.to} end>
      {item.label}
    </NavLink>
  ));
  const signOut = (
    <Button color="inherit" onClick={onSignOut} sx={{ p: 0, py: 0.75, color: 'text.secondary', fontWeight: 400 }}>
      Sign out
    </Button>
  );

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 600px)', md: '180px minmax(0, 600px) 260px' },
        justifyContent: 'center',
        alignContent: 'start',
      }}
    >
      <Box
        component="a"
        href="#content"
        sx={{
          position: 'absolute',
          left: -9999,
          '&:focus': { left: 8, top: 8, zIndex: 2, bgcolor: 'background.paper', color: 'text.primary', p: 1 },
        }}
      >
        Skip to content
      </Box>
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 0.25,
          position: 'sticky',
          top: 0,
          height: '100vh',
          p: 2,
          pl: 1.5,
          ...linkStyle,
        }}
      >
        <Box sx={{ mb: 2.5 }}>
          <Brand />
        </Box>
        {links}
        <Box sx={{ mt: 'auto' }}>{signOut}</Box>
      </Box>
      <Box
        component="main"
        id="content"
        sx={{
          minWidth: 0,
          minHeight: { md: '100vh' },
          borderLeft: { md: 1 },
          borderRight: { md: 1 },
          borderColor: { md: 'divider' },
          pb: { md: 8 },
        }}
      >
        {children}
      </Box>
      <Box component="aside" sx={{ p: 2.5, pb: { xs: 10, md: 2.5 }, gridColumn: { xs: 1, md: 'auto' } }}>
        {aside}
      </Box>
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: { xs: 'flex', md: 'none' },
          justifyContent: 'space-around',
          alignItems: 'center',
          position: 'fixed',
          insetInline: 0,
          bottom: 0,
          zIndex: 1,
          py: 0.75,
          bgcolor: 'background.default',
          borderTop: 1,
          borderColor: 'divider',
          ...linkStyle,
        }}
      >
        {links}
        {signOut}
      </Box>
    </Box>
  );
}
