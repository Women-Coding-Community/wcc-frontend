import { GetServerSideProps } from 'next';

import { buildSitemap } from '@utils/seo';

const Sitemap = () => null;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.end(buildSitemap());
  return { props: {} };
};

export default Sitemap;
