import { ThemeProvider } from '@mui/material';
import { render, screen } from '@testing-library/react';
import React from 'react';

import { FooterResponse } from '@utils/types';
import theme from 'theme';

import { Footer } from '../Footer';

jest.mock('../../../public/icons/slack-icon.svg', () => {
  const MockSlackIcon = () => <svg data-testid="SlackIcon" />;
  MockSlackIcon.displayName = 'SlackIcon';
  return MockSlackIcon;
});

describe('Footer Component', () => {
  const mockData: FooterResponse = {
    title: 'Connect with Us',
    subtitle: 'Follow us on our social media channels',
    description:
      'Women Coding Community is a not-for-profit organisation. © 2024 Women Coding Community',
    network: [
      { type: 'github', link: 'https://github.com' },
      { type: 'linkedin', link: 'https://linkedin.com' },
    ],
    link: {
      title: 'Visit Our Website',
      label: 'womencommunity.com',
      uri: 'https://womencommunity.com',
    },
    partners: {
      title: 'Community Partners',
      items: [
        {
          name: 'SurrealDB',
          image: {
            path: 'https://example.com/surrealdb.png',
            alt: 'SurrealDB logo',
            type: 'desktop',
          },
          link: {
            label: 'Visit SurrealDB',
            uri: 'https://surrealdb.com/',
          },
        },
      ],
    },
  };

  const renderComponent = () => {
    return render(
      <ThemeProvider theme={theme}>
        <Footer {...mockData} />
      </ThemeProvider>,
    );
  };

  it('renders title and subtitle', () => {
    renderComponent();

    expect(screen.getByText(mockData.title)).toBeInTheDocument();
    expect(screen.getByText(mockData.subtitle)).toBeInTheDocument();
  });

  it('renders community partners', () => {
    renderComponent();

    expect(screen.getByText('Community Partners:')).toBeInTheDocument();
    expect(screen.getByAltText('SurrealDB logo')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /visit surrealdb/i }),
    ).toHaveAttribute('href', 'https://surrealdb.com/');
  });

  it('renders the description with a line break', () => {
    renderComponent();

    expect(
      screen.getByText(
        /Women Coding Community is a not-for-profit organisation./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        new RegExp(`© ${new Date().getFullYear()} Women Coding Community`),
      ),
    ).toBeInTheDocument();
  });

  it('renders labelled social icons with their supplied links and skips unknown types', () => {
    const networks = [
      { type: 'linkedin', label: 'LinkedIn', icon: 'LinkedInIcon' },
      { type: 'github', label: 'GitHub', icon: 'GitHubIcon' },
      { type: 'luma', label: 'Luma', icon: '/icons/luma-icon.svg' },
      { type: 'youtube', label: 'YouTube', icon: 'YouTubeIcon' },
      { type: 'instagram', label: 'Instagram', icon: 'InstagramIcon' },
      { type: 'slack', label: 'Slack', icon: 'SlackIcon' },
      { type: 'email', label: 'Email', icon: 'EmailIcon' },
    ];
    const network = [
      ...networks.map(({ type }) => ({
        type,
        link: `https://example.com/${type}`,
      })),
      { type: 'unknown', link: 'https://example.com/unknown' },
      { type: 'toString', link: 'https://example.com/toString' },
      { type: 'meetup', link: 'https://example.com/meetup' },
    ];
    render(
      <ThemeProvider theme={theme}>
        <Footer {...mockData} network={network} />
      </ThemeProvider>,
    );

    networks.forEach(({ type, label, icon }) => {
      const link = screen.getByRole('link', { name: label });
      expect(link).toHaveAttribute('href', `https://example.com/${type}`);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      if (icon.endsWith('.svg')) {
        expect(link.querySelector('img')).toHaveAttribute('src', icon);
      } else {
        expect(link).toContainElement(screen.getByTestId(icon));
      }
    });
    expect(
      document.querySelector('a[href="https://example.com/unknown"]'),
    ).not.toBeInTheDocument();
    expect(
      document.querySelector('a[href="https://example.com/toString"]'),
    ).not.toBeInTheDocument();
    expect(
      document.querySelector('a[href="https://example.com/meetup"]'),
    ).not.toBeInTheDocument();
  });

  it.skip('renders the website link correctly', () => {
    renderComponent();

    const linkElement = screen.getByText(mockData.link.label);

    expect(linkElement).toBeInTheDocument();
    expect(linkElement.closest('a')).toHaveAttribute('href', mockData.link.uri);
  });
});
