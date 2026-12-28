import { GetServerSideProps } from 'next';

import { buildRobots } from '@utils/seo';

const Robots = () => null;

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(buildRobots(req.headers.host));
  return { props: {} };
};

export default Robots;
