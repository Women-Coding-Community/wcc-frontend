import {
  clearPendingAnalytics,
  CONSENT_STORAGE_KEY,
  flushPendingAnalytics,
  getGaMeasurementId,
  getStoredConsent,
  isAnalyticsEnabled,
  isLocalHostname,
  isValidMeasurementId,
  sanitizePagePath,
  setStoredConsent,
  trackEvent,
  trackPageView,
} from '../analytics';

describe('analytics utilities', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NEXT_PUBLIC_GA_FORCE_ENABLE;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    window.localStorage.clear();
    clearPendingAnalytics();
    delete window.gtag;
    document.title = '';
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('getGaMeasurementId & isValidMeasurementId', () => {
    it('returns trimmed measurement ID when configured', () => {
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = '  G-3V6VPT445S  ';
      expect(getGaMeasurementId()).toBe('G-3V6VPT445S');
    });

    it('returns empty string when unset', () => {
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
      expect(getGaMeasurementId()).toBe('');
    });

    it('validates GA4 measurement IDs strictly', () => {
      expect(isValidMeasurementId('G-3V6VPT445S')).toBe(true);
      expect(isValidMeasurementId('')).toBe(false);
      expect(isValidMeasurementId('UA-12345-1')).toBe(false);
      expect(isValidMeasurementId("G-123';alert(1)//")).toBe(false);
    });
  });

  describe('isLocalHostname', () => {
    it('identifies local hostnames', () => {
      expect(isLocalHostname('localhost')).toBe(true);
      expect(isLocalHostname('127.0.0.1')).toBe(true);
      expect(isLocalHostname('::1')).toBe(true);
      expect(isLocalHostname('[::1]')).toBe(true);
      expect(isLocalHostname('0.0.0.0')).toBe(true);
      expect(isLocalHostname('dev.local')).toBe(true);
      expect(isLocalHostname('')).toBe(true);
    });

    it('returns false for production hostnames', () => {
      expect(isLocalHostname('www.womencodingcommunity.com')).toBe(false);
      expect(isLocalHostname('womencodingcommunity.com')).toBe(false);
    });
  });

  describe('isAnalyticsEnabled', () => {
    const setNodeEnv = (value: string) => {
      Object.defineProperty(process.env, 'NODE_ENV', {
        value,
        configurable: true,
        writable: true,
      });
    };

    it('returns false when measurement ID is missing', () => {
      setNodeEnv('production');
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
      expect(isAnalyticsEnabled('www.womencodingcommunity.com')).toBe(false);
    });

    it('returns false in development and test environments', () => {
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';

      setNodeEnv('development');
      expect(isAnalyticsEnabled('www.womencodingcommunity.com')).toBe(false);

      setNodeEnv('test');
      expect(isAnalyticsEnabled('www.womencodingcommunity.com')).toBe(false);
    });

    it('returns false in Vercel preview and development environments', () => {
      setNodeEnv('production');
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';

      process.env.NEXT_PUBLIC_VERCEL_ENV = 'preview';
      expect(isAnalyticsEnabled('wcc-preview.vercel.app')).toBe(false);

      process.env.NEXT_PUBLIC_VERCEL_ENV = 'development';
      expect(isAnalyticsEnabled('wcc-dev.vercel.app')).toBe(false);
    });

    it('returns false on localhost, IPv6 loopback, and empty hostname in production mode', () => {
      setNodeEnv('production');
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';
      process.env.NEXT_PUBLIC_VERCEL_ENV = 'production';
      expect(isAnalyticsEnabled('localhost')).toBe(false);
      expect(isAnalyticsEnabled('[::1]')).toBe(false);
      expect(isAnalyticsEnabled('')).toBe(false);
    });

    it('returns true in production with valid ID and production hostname', () => {
      setNodeEnv('production');
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';
      process.env.NEXT_PUBLIC_VERCEL_ENV = 'production';
      expect(isAnalyticsEnabled('www.womencodingcommunity.com')).toBe(true);
    });

    it('returns true in non-Vercel production when NEXT_PUBLIC_VERCEL_ENV is unset', () => {
      setNodeEnv('production');
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';
      delete process.env.NEXT_PUBLIC_VERCEL_ENV;
      expect(isAnalyticsEnabled('www.womencodingcommunity.com')).toBe(true);
    });

    it('allows local testing when NEXT_PUBLIC_GA_FORCE_ENABLE is true with a valid ID', () => {
      setNodeEnv('development');
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';
      process.env.NEXT_PUBLIC_GA_FORCE_ENABLE = 'true';
      expect(isAnalyticsEnabled('localhost')).toBe(true);
    });

    it('stays disabled in test environment even when NEXT_PUBLIC_GA_FORCE_ENABLE is true', () => {
      setNodeEnv('test');
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';
      process.env.NEXT_PUBLIC_GA_FORCE_ENABLE = 'true';
      expect(isAnalyticsEnabled('www.womencodingcommunity.com')).toBe(false);
    });

    it('stays disabled when NEXT_PUBLIC_GA_FORCE_ENABLE is true but ID is missing', () => {
      setNodeEnv('development');
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
      process.env.NEXT_PUBLIC_GA_FORCE_ENABLE = 'true';
      expect(isAnalyticsEnabled('localhost')).toBe(false);
    });
  });

  describe('consent persistence', () => {
    it('returns null when no consent has been stored', () => {
      expect(getStoredConsent()).toBeNull();
    });

    it('persists and reads granted and denied consent values', () => {
      setStoredConsent('granted');
      expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('granted');
      expect(getStoredConsent()).toBe('granted');

      setStoredConsent('denied');
      expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('denied');
      expect(getStoredConsent()).toBe('denied');
    });

    it('ignores unexpected or legacy string values like "false" or "true"', () => {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, 'false');
      expect(getStoredConsent()).toBeNull();

      window.localStorage.setItem(CONSENT_STORAGE_KEY, 'true');
      expect(getStoredConsent()).toBeNull();
    });

    it('handles localStorage errors safely', () => {
      const getItemSpy = jest
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation(() => {
          throw new Error('Storage unavailable');
        });
      const setItemSpy = jest
        .spyOn(Storage.prototype, 'setItem')
        .mockImplementation(() => {
          throw new Error('Storage unavailable');
        });

      expect(getStoredConsent()).toBeNull();
      expect(() => setStoredConsent('granted')).not.toThrow();

      getItemSpy.mockRestore();
      setItemSpy.mockRestore();
    });
  });

  describe('sanitizePagePath & trackPageView', () => {
    it('strips query parameters and hash fragments from URLs', () => {
      expect(sanitizePagePath('/mentorship/mentors?skill=react#top')).toBe(
        '/mentorship/mentors',
      );
      expect(sanitizePagePath('/events')).toBe('/events');
      expect(sanitizePagePath('?foo=bar')).toBe('/');
    });

    it('sends sanitized page context and page_view event via window.gtag when available', () => {
      const gtagMock = jest.fn();
      window.gtag = gtagMock;
      document.title = 'Events | WCC';

      trackPageView('/events?filter=upcoming', 'G-3V6VPT445S');

      expect(gtagMock).toHaveBeenCalledTimes(2);
      expect(gtagMock).toHaveBeenNthCalledWith(1, 'set', {
        page_path: '/events',
        page_location: `${window.location.origin}/events`,
        page_title: 'Events | WCC',
      });
      expect(gtagMock).toHaveBeenNthCalledWith(2, 'event', 'page_view', {
        send_to: 'G-3V6VPT445S',
        page_path: '/events',
        page_location: `${window.location.origin}/events`,
        page_title: 'Events | WCC',
      });
    });

    it('does nothing when window.gtag is unavailable or ID is invalid', () => {
      expect(() => trackPageView('/events', 'G-3V6VPT445S')).not.toThrow();

      const gtagMock = jest.fn();
      window.gtag = gtagMock;
      trackPageView('/events', '');
      expect(gtagMock).not.toHaveBeenCalled();
    });
  });

  describe('trackEvent', () => {
    it('sends custom events with sanitized parameters and preserves falsy values like 0 and false', () => {
      const gtagMock = jest.fn();
      window.gtag = gtagMock;

      trackEvent(
        'search',
        {
          search_term: 'react',
          results_count: 0,
          is_filtered: false,
          empty_str: '',
          missing: undefined,
        },
        'G-3V6VPT445S',
      );

      expect(gtagMock).toHaveBeenCalledTimes(1);
      expect(gtagMock).toHaveBeenCalledWith('event', 'search', {
        send_to: 'G-3V6VPT445S',
        search_term: 'react',
        results_count: 0,
        is_filtered: false,
      });
    });

    it('no-ops safely when gtag is unavailable, event name is blank, or ID is invalid', () => {
      expect(() =>
        trackEvent('cta_click', { cta_name: 'join_slack' }, 'G-3V6VPT445S'),
      ).not.toThrow();

      const gtagMock = jest.fn();
      window.gtag = gtagMock;
      trackEvent('   ', { cta_name: 'join_slack' }, 'G-3V6VPT445S');
      trackEvent('cta_click', { cta_name: 'join_slack' }, '');
      expect(gtagMock).not.toHaveBeenCalled();
    });

    it('queues early events when consent is already granted and flushes them once gtag is ready', () => {
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: 'development',
        configurable: true,
        writable: true,
      });
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';
      process.env.NEXT_PUBLIC_GA_FORCE_ENABLE = 'true';
      setStoredConsent('granted');

      trackEvent(
        'page_not_found',
        { missing_path: '/missing' },
        'G-3V6VPT445S',
      );
      flushPendingAnalytics();

      const gtagMock = jest.fn();
      window.gtag = gtagMock;
      flushPendingAnalytics();

      expect(gtagMock).toHaveBeenCalledTimes(1);
      expect(gtagMock).toHaveBeenCalledWith('event', 'page_not_found', {
        send_to: 'G-3V6VPT445S',
        missing_path: '/missing',
      });
    });

    it('does not queue early events when consent has not been granted', () => {
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: 'development',
        configurable: true,
        writable: true,
      });
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-3V6VPT445S';
      process.env.NEXT_PUBLIC_GA_FORCE_ENABLE = 'true';

      trackEvent(
        'page_not_found',
        { missing_path: '/missing' },
        'G-3V6VPT445S',
      );

      const gtagMock = jest.fn();
      window.gtag = gtagMock;
      flushPendingAnalytics();

      expect(gtagMock).not.toHaveBeenCalled();
    });
  });
});
