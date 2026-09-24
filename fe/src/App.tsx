import { ApolloProvider } from '@apollo/client/react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { useState } from 'react';
import { BrowserRouter } from 'react-router';
import { SessionProvider } from '@/features/auth';
import { createApolloClient } from '@/lib/apollo';
import { AppRoutes } from '@/routes';
import { theme } from '@/styles/theme';

export function App() {
  const [client] = useState(createApolloClient);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ApolloProvider client={client}>
        <SessionProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </SessionProvider>
      </ApolloProvider>
    </ThemeProvider>
  );
}
