import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import type { AppProps } from 'next/app';
import * as React from 'react';

import { Footer, GoogleAnalytics, NavBar } from '@components';

import { useFooter } from '../hooks/useFooter';
import theme from '../theme';

export default function App({ Component, pageProps }: AppProps) {
  const footer = useFooter();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}
      >
        <NavBar />
        <Box sx={{ flex: 1 }}>
          <Component {...pageProps} />
        </Box>
        <Footer {...footer} />
      </Box>
      <GoogleAnalytics />
    </ThemeProvider>
  );
}
