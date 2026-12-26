import type * as ApiModule from '../../lib/api';

const API_ERROR_MSG = 'API Error';
const BASE_URL = 'http://localhost:8080/api/cms/v1';

jest.mock('axios', () => {
  const mockAxios = jest.fn();
  (mockAxios as any).create = jest.fn(() => mockAxios);
  (mockAxios as any).get = jest.fn();
  (mockAxios as any).post = jest.fn();
  return {
    __esModule: true,
    default: mockAxios,
  };
});

describe('API Fetch Functions', () => {
  let fetchFooter: (typeof ApiModule)['fetchFooter'];
  let fetchPartners: (typeof ApiModule)['fetchPartners'];
  let fetchData: (typeof ApiModule)['fetchData'];
  let mockedAxios: jest.Mock;
  const originalEnv = process.env;

  beforeEach(async () => {
    jest.resetModules();
    process.env = {
      ...originalEnv,
      API_BASE_URL: BASE_URL,
      API_KEY: 'test-key',
    };
    // Re-import after setting env so module-level constants pick them up
    const api = await import('../../lib/api');
    fetchFooter = api.fetchFooter;
    fetchPartners = api.fetchPartners;
    fetchData = api.fetchData;
    mockedAxios = (await import('axios')).default as unknown as jest.Mock;
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.clearAllMocks();
  });

  describe('proxyRequest', () => {
    let proxyRequest: (typeof ApiModule)['proxyRequest'];

    beforeEach(async () => {
      proxyRequest = (await import('../../lib/api')).proxyRequest;
    });

    it('resolves response data on success', async () => {
      const mockData = { title: 'Women Coding Community' };
      mockedAxios.mockResolvedValue({ status: 200, data: mockData });

      const result = await proxyRequest('landingPage');

      expect(result).toEqual(mockData);
      // NOTE: we assert the full URL (base + path) because building that URL is
      // proxyRequest's own behavior as the mocked axios never applies baseURL
      expect(mockedAxios).toHaveBeenCalledWith(
        expect.objectContaining({
          url: `${BASE_URL}/landingPage`,
        }),
      );
    });

    it('rejects with the original error when request fails', async () => {
      mockedAxios.mockRejectedValue(new Error(API_ERROR_MSG));

      await expect(proxyRequest('landingPage')).rejects.toThrow('API Error');
    });

    it('rejects with server configuration error if API BASE URL or API key is missing', async () => {
      process.env = { ...originalEnv };
      delete process.env.API_BASE_URL;
      delete process.env.API_KEY;
      jest.resetModules();
      const apiWithoutEnv = await import('../../lib/api');

      await expect(apiWithoutEnv.proxyRequest('landingPage')).rejects.toThrow(
        'Server configuration error',
      );
    });
  });

  describe('fetchFooter', () => {
    it('resolves with footer data and partners when API calls are successful', async () => {
      const mockFooterData = { footer: 'Footer content' };
      const mockPartners = {
        title: 'Community Partners',
        items: [{ name: 'SurrealDB' }],
      };

      mockedAxios.mockImplementation(({ url }: { url: string }) => {
        if (url.endsWith('/footer')) {
          return Promise.resolve({ status: 200, data: mockFooterData });
        }
        if (url.endsWith('/partners')) {
          return Promise.resolve({
            status: 200,
            data: { partners: mockPartners },
          });
        }
        return Promise.reject(new Error(`Unexpected URL: ${url}`));
      });

      const result = await fetchFooter();

      expect(result).toEqual({ ...mockFooterData, partners: mockPartners });
      expect(mockedAxios).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('/footer'),
        }),
      );
      expect(mockedAxios).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('/partners'),
        }),
      );
    });

    it('rejects with original error when API call fails', async () => {
      mockedAxios.mockRejectedValue(new Error(API_ERROR_MSG));

      await expect(fetchFooter()).rejects.toThrow('API Error');
    });
  });

  describe('fetchPartners', () => {
    it('should return the partners section when the API call is successful', async () => {
      const mockPartners = {
        title: 'Community Partners',
        items: [{ name: 'SurrealDB' }],
      };
      mockedAxios.mockResolvedValue({
        status: 200,
        data: { partners: mockPartners },
      });

      await expect(fetchPartners()).resolves.toEqual(mockPartners);
    });

    it('should return null when the API call fails', async () => {
      mockedAxios.mockRejectedValue(new Error(API_ERROR_MSG));

      await expect(fetchPartners()).resolves.toBeNull();
    });
  });

  describe('fetchData', () => {
    it.each(['test-path', 'mentorship/ad-hoc-timeline'])(
      'should return data without footer when API call is successful for %s',
      async (path) => {
        const mockData = { key: 'value' };
        mockedAxios.mockResolvedValue({
          status: 200,
          data: mockData,
        });

        const result = await fetchData(path);

        expect(result).toEqual({ data: mockData });
        expect(mockedAxios).toHaveBeenCalledWith(
          expect.objectContaining({
            url: expect.stringContaining(`/${path}`),
          }),
        );
      },
    );

    it('should keep page data when only the footer and partners API calls fail', async () => {
      const mockData = { key: 'value' };

      mockedAxios.mockImplementation(({ url }: { url: string }) => {
        if (url.includes('/test-path')) {
          return Promise.resolve({ status: 200, data: mockData });
        }
        return Promise.reject(new Error('Footer API Error'));
      });

      const result = await fetchData('test-path');

      expect(result.data).toEqual(mockData);
      expect(result).not.toHaveProperty('footer');
    });

    it.each([
      [
        'landingPage',
        'mentorship/ad-hoc-timeline',
        'mentorship/long-term-timeline',
      ],
    ])('rejects when %s API call fails', async (path) => {
      mockedAxios.mockRejectedValue(new Error(API_ERROR_MSG));

      await expect(fetchData(path)).rejects.toThrow('API Error');
    });
  });
  // TODO: add test for handleApiError and missing uncovered code lines
});
