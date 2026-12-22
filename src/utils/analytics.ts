export const CONSENT_STORAGE_KEY = 'wcc_analytics_consent';
export const GA_READY_EVENT = 'wcc:ga-ready';

export type AnalyticsConsent = 'granted' | 'denied';
export type AnalyticsEventParams = Record<
  string,
  string | number | boolean | undefined
>;

const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const MAX_PENDING_ANALYTICS_CALLS = 50;
const pendingAnalyticsCalls: Array<() => void> = [];
const LOCAL_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '::1',
  '[::1]',
  '0.0.0.0',
]);

/* eslint-disable no-unused-vars, unused-imports/no-unused-vars */
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
/* eslint-enable no-unused-vars, unused-imports/no-unused-vars */

export function getGaMeasurementId(): string {
  return (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '').trim();
}

export function isValidMeasurementId(measurementId: string): boolean {
  return GA_MEASUREMENT_ID_PATTERN.test(measurementId);
}

export function isLocalHostname(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  return (
    normalized === '' ||
    LOCAL_HOSTNAMES.has(normalized) ||
    normalized.endsWith('.local')
  );
}

export function isAnalyticsEnabled(hostname?: string): boolean {
  const measurementId = getGaMeasurementId();
  if (!isValidMeasurementId(measurementId)) {
    return false;
  }

  if (process.env.NODE_ENV === 'test') {
    return false;
  }

  if ((process.env.NEXT_PUBLIC_GA_FORCE_ENABLE ?? '').trim() === 'true') {
    return true;
  }

  if (process.env.NODE_ENV !== 'production') {
    return false;
  }

  const vercelEnv = (process.env.NEXT_PUBLIC_VERCEL_ENV ?? '').trim();
  if (vercelEnv !== '' && vercelEnv !== 'production') {
    return false;
  }

  if (hostname !== undefined || typeof window !== 'undefined') {
    const resolvedHostname = hostname ?? window.location.hostname;
    if (isLocalHostname(resolvedHostname)) {
      return false;
    }
  }

  return true;
}

export function getStoredConsent(): AnalyticsConsent | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (value === 'granted' || value === 'denied') {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredConsent(consent: AnalyticsConsent): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, consent);
  } catch {
    return;
  }
}

export function sanitizePagePath(url: string): string {
  const pathWithoutQuery = url.split('?')[0].split('#')[0];
  return pathWithoutQuery || '/';
}

export function trackPageView(
  url: string,
  measurementId: string = getGaMeasurementId(),
): void {
  if (
    typeof window === 'undefined' ||
    typeof window.gtag !== 'function' ||
    !isValidMeasurementId(measurementId)
  ) {
    return;
  }

  const sanitizedPath = sanitizePagePath(url);
  const sanitizedLocation = `${window.location.origin}${sanitizedPath}`;
  window.gtag('set', {
    page_path: sanitizedPath,
    page_location: sanitizedLocation,
    page_title: document.title,
  });
  window.gtag('event', 'page_view', {
    send_to: measurementId,
    page_path: sanitizedPath,
    page_location: sanitizedLocation,
    page_title: document.title,
  });
}

export function flushPendingAnalytics(): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }

  while (pendingAnalyticsCalls.length > 0) {
    const call = pendingAnalyticsCalls.shift();
    call?.();
  }
}

export function clearPendingAnalytics(): void {
  pendingAnalyticsCalls.length = 0;
}

export function trackEvent(
  eventName: string,
  params: AnalyticsEventParams = {},
  measurementId: string = getGaMeasurementId(),
): void {
  const normalizedEventName = eventName.trim();
  if (
    typeof window === 'undefined' ||
    !normalizedEventName ||
    !isValidMeasurementId(measurementId)
  ) {
    return;
  }

  const sanitizedParams: Record<string, string | number | boolean> = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      sanitizedParams[key] = value;
    }
  });

  const dispatch = () => {
    window.gtag?.('event', normalizedEventName, {
      send_to: measurementId,
      ...sanitizedParams,
    });
  };

  if (typeof window.gtag === 'function') {
    dispatch();
    return;
  }

  if (
    isAnalyticsEnabled() &&
    getStoredConsent() === 'granted' &&
    pendingAnalyticsCalls.length < MAX_PENDING_ANALYTICS_CALLS
  ) {
    pendingAnalyticsCalls.push(dispatch);
  }
}
