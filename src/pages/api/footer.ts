import { NextApiRequest, NextApiResponse } from 'next';

import { fetchFooter } from 'lib/api';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
  // TODO: use try-catch here as currently its unguarded
  const footer = await fetchFooter();
  return res.status(200).json(footer);
}
