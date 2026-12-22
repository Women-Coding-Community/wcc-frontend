import { render, screen } from '@testing-library/react';
import type { AppProps } from 'next/app';
import React from 'react';

import App from '../../pages/_app';

jest.mock('../../components', () => ({
  NavBar: () => <nav data-testid="navbar" />,
  Footer: ({ title }: { title: string }) => (
    <footer data-testid="footer">{title}</footer>
  ),
  GoogleAnalytics: () => null,
}));

const Page = () => <p>No mentors found</p>;

const renderApp = () =>
  render(
    <App {...({ Component: Page, pageProps: {} } as unknown as AppProps)} />,
  );

describe('App layout footer', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    jest.resetAllMocks();
    global.fetch = originalFetch;
  });

  it('renders the footer from fallback data when the backend is down', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('down'));
    renderApp();

    expect(await screen.findByTestId('footer')).toHaveTextContent('Follow Us');
    expect(screen.getByText('No mentors found')).toBeInTheDocument();
  });

  it('renders the footer from the API when available', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        title: 'Live Footer Title',
        subtitle: 'Live subtitle',
        description: 'Women Coding Community',
        network: [],
        link: { title: 'Issues?', label: 'Report', uri: 'https://example.com' },
      }),
    });
    renderApp();

    expect(await screen.findByText('Live Footer Title')).toBeInTheDocument();
  });
});
