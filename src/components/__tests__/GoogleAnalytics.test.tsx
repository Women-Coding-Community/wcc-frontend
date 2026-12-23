import { act, fireEvent, render, screen } from '@testing-library/react';
import type { NextRouter } from 'next/router';
import React from 'react';

import {
  CONSENT_STORAGE_KEY,
  getGaMeasurementId,
  isAnalyticsEnabled,
} from '../../utils/analytics';
import { GoogleAnalytics } from '../GoogleAnalytics';

type RouteChangeHandler = Parameters<NextRouter['events']['on']>[1];

const routeChangeHandlers = new Set<RouteChangeHandler>();

jest.mock('../../utils/analytics', () => {
  const actual = jest.requireActual('../../utils/analytics');
  return {
    ...actual,
    isAnalyticsEnabled: jest.fn(),
    getGaMeasurementId: jest.fn(),
  };
});

jest.mock('next/router', () => ({
  useRouter: () => ({
    events: {
      on: jest.fn((event: string, handler: RouteChangeHandler) => {
        if (event === 'routeChangeComplete') {
          routeChangeHandlers.add(handler);
        }
      }),
      off: jest.fn((event: string, handler: RouteChangeHandler) => {
        if (event === 'routeChangeComplete') {
          routeChangeHandlers.delete(handler);
        }
      }),
    },
  }),
}));

jest.mock('next/script', () => ({
  __esModule: true,
  default: ({
    id,
    src,
    children,
  }: {
    id?: string;
    src?: string;
    children?: React.ReactNode;
  }) => (
    <div data-testid={id} data-src={src}>
      {children}
    </div>
  ),
}));

const mockedIsAnalyticsEnabled = isAnalyticsEnabled as jest.MockedFunction<
  typeof isAnalyticsEnabled
>;
const mockedGetGaMeasurementId = getGaMeasurementId as jest.MockedFunction<
  typeof getGaMeasurementId
>;

describe('GoogleAnalytics', () => {
  const MEASUREMENT_ID = 'G-3V6VPT445S';

  beforeEach(() => {
    window.localStorage.clear();
    routeChangeHandlers.clear();
    delete window.gtag;
    mockedIsAnalyticsEnabled.mockReset();
    mockedGetGaMeasurementId.mockReset();
  });

  it('renders nothing when analytics is disabled', () => {
    mockedIsAnalyticsEnabled.mockReturnValue(false);

    const { container } = render(<GoogleAnalytics />);

    expect(container.firstChild).toBeNull();
    expect(
      screen.queryByTestId('google-analytics-src'),
    ).not.toBeInTheDocument();
  });

  it('shows consent banner and loads no analytics scripts before a new visitor chooses', () => {
    mockedIsAnalyticsEnabled.mockReturnValue(true);
    mockedGetGaMeasurementId.mockReturnValue(MEASUREMENT_ID);

    render(<GoogleAnalytics />);

    expect(
      screen.getByRole('complementary', { name: /cookie consent/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('google-analytics-src'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('google-analytics-init'),
    ).not.toBeInTheDocument();
  });

  it('loads GA scripts and tracks client-side route changes after visitor accepts', () => {
    mockedIsAnalyticsEnabled.mockReturnValue(true);
    mockedGetGaMeasurementId.mockReturnValue(MEASUREMENT_ID);
    const gtagMock = jest.fn();
    window.gtag = gtagMock;

    render(<GoogleAnalytics />);

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('granted');
    expect(
      screen.queryByRole('complementary', { name: /cookie consent/i }),
    ).not.toBeInTheDocument();

    const scriptSrc = screen.getByTestId('google-analytics-src');
    expect(scriptSrc).toHaveAttribute(
      'data-src',
      `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`,
    );
    const initScript = screen.getByTestId('google-analytics-init');
    expect(initScript).toBeInTheDocument();
    expect(
      initScript.compareDocumentPosition(scriptSrc) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);
    expect(initScript.textContent).toContain(
      "gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })",
    );
    expect(initScript.textContent).toContain(
      "gtag('consent', 'update', { analytics_storage: 'granted' })",
    );
    expect(initScript.textContent).toContain(
      `gtag('config', "${MEASUREMENT_ID}", { send_page_view: false, page_path: window.location.pathname, page_location: window.location.origin + window.location.pathname })`,
    );
    expect(initScript.textContent).toContain("gtag('event', 'page_view'");

    act(() => {
      routeChangeHandlers.forEach((handler) =>
        handler('/mentorship/mentors?track=frontend'),
      );
    });

    expect(gtagMock).toHaveBeenNthCalledWith(1, 'set', {
      page_path: '/mentorship/mentors',
      page_location: `${window.location.origin}/mentorship/mentors`,
      page_title: document.title,
    });
    expect(gtagMock).toHaveBeenNthCalledWith(2, 'event', 'page_view', {
      send_to: MEASUREMENT_ID,
      page_path: '/mentorship/mentors',
      page_location: `${window.location.origin}/mentorship/mentors`,
      page_title: document.title,
    });

    act(() => {
      routeChangeHandlers.forEach((handler) =>
        handler('/mentorship/mentors?keyword=Ada'),
      );
    });

    expect(gtagMock).toHaveBeenCalledTimes(2);
  });

  it('remembers rejection and never loads GA scripts on current or next visit', () => {
    mockedIsAnalyticsEnabled.mockReturnValue(true);
    mockedGetGaMeasurementId.mockReturnValue(MEASUREMENT_ID);
    const gtagMock = jest.fn();
    window.gtag = gtagMock;

    const { unmount } = render(<GoogleAnalytics />);

    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));

    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('denied');
    expect(
      screen.queryByRole('complementary', { name: /cookie consent/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('google-analytics-src'),
    ).not.toBeInTheDocument();

    act(() => {
      routeChangeHandlers.forEach((handler) => handler('/events'));
    });
    expect(gtagMock).not.toHaveBeenCalled();

    unmount();
    render(<GoogleAnalytics />);

    expect(
      screen.queryByRole('complementary', { name: /cookie consent/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('google-analytics-src'),
    ).not.toBeInTheDocument();
  });

  it('loads GA immediately without showing banner for a returning visitor who accepted', () => {
    mockedIsAnalyticsEnabled.mockReturnValue(true);
    mockedGetGaMeasurementId.mockReturnValue(MEASUREMENT_ID);
    window.localStorage.setItem(CONSENT_STORAGE_KEY, 'granted');

    render(<GoogleAnalytics />);

    expect(
      screen.queryByRole('complementary', { name: /cookie consent/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('google-analytics-src')).toBeInTheDocument();
    const initScript = screen.getByTestId('google-analytics-init');
    expect(initScript).toBeInTheDocument();
    expect(initScript.textContent).toContain(
      'page_location: window.location.origin + window.location.pathname',
    );
  });
});
