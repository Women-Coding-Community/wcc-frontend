import { NextApiRequest, NextApiResponse } from 'next';

import { fetchFooter } from '../../lib/api';
import handler from '../../pages/api/footer';

jest.mock('../../lib/api', () => ({
  __esModule: true,
  ...jest.requireActual('../../lib/api'),
  fetchFooter: jest.fn(),
}));

const makeReq = (overrides: Partial<NextApiRequest> = {}): NextApiRequest =>
  ({ method: 'GET', ...overrides }) as NextApiRequest;

const makeRes = (): NextApiResponse => {
  const res = {
    status: jest.fn(),
    json: jest.fn(),
    setHeader: jest.fn(),
  } as unknown as NextApiResponse;
  (res.status as jest.Mock).mockReturnValue(res);
  return res;
};

describe('Footer API Handler', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('rejects fetchFooter with 500 status code', async () => {
    jest.mocked(fetchFooter).mockRejectedValue(new Error('API Error'));

    const response = makeRes();
    await handler(makeReq(), response);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      error: 'Internal server error',
    });
  });

  it('resolves fetchFooter payload with 200 status code', async () => {
    const mockData = {
      title: 'Follow Us',
      partners: null,
    };
    jest.mocked(fetchFooter).mockResolvedValue(mockData);
    const response = makeRes();
    await handler(makeReq(), response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({
      title: 'Follow Us',
      partners: null,
    });
  });
});
