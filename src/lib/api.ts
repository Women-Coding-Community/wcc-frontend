import axios, { AxiosRequestConfig } from 'axios';
import { logger } from 'bs-logger';
import { NextApiResponse } from 'next';

import { PartnersSection } from '@utils/types';

const apiBaseUrl = process.env.API_BASE_URL;
const API_KEY = process.env.API_KEY;

const client = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'X-API-KEY': API_KEY },
  timeout: 5000,
});

/**
 * Shared request handler for API routes to avoid duplication.
 */
export const proxyRequest = async (
  path: string,
  options: AxiosRequestConfig = {},
  usePlatformApi = false,
) => {
  if (!apiBaseUrl || !API_KEY) {
    logger.error(
      'Server configuration error: API_BASE_URL or API_KEY is missing',
    );
    throw new Error('Server configuration error');
  }

  let url = `${apiBaseUrl}/${path}`;

  if (usePlatformApi) {
    // Derive platform API host from CMS API URL (e.g., http://host/api/cms/v1 -> http://host/api/platform/v1)
    const host = apiBaseUrl.split('/api/')[0];
    url = `${host}/api/platform/v1/${path}`;
  }

  try {
    const response = await client({
      url,
      ...options,
    });
    return response.data;
  } catch (error: any) {
    logger.error(`API request failed for ${url}: ${error.message}`);
    throw error;
  }
};

export const fetchData = async (path: string) => {
  const data = await proxyRequest(path);
  return { data };
};

// Refactor this using fetchFromPath()
export const handleApiError = (error: unknown, res: NextApiResponse) => {
  const err = error as {
    response?: { status: number; data: unknown };
    message?: string;
  };
  if (err.response) {
    return res.status(err.response.status).json(err.response.data);
  }
  if (err.message === 'Server configuration error') {
    return res.status(500).json({ error: err.message });
  }
  return res.status(500).json({ error: 'Internal server error' });
};

export const fetchFooter = async () => {
  const [footerResult, partnersResult] = await Promise.allSettled([
    proxyRequest('footer'),
    fetchPartners(),
  ]);

  // NOTE: adding this here as we'd want to keep footer as a required content
  if (footerResult.status === 'rejected') throw footerResult.reason;

  const partners =
    partnersResult.status === 'fulfilled' ? partnersResult.value : null;

  return { ...footerResult.value, partners };
};

export const fetchPartners = async (): Promise<PartnersSection | null> => {
  try {
    const data = await proxyRequest('partners');
    return data?.partners ?? null;
  } catch (error) {
    logger.error('Failed to fetch partners data:', error);
    return null;
  }
};
