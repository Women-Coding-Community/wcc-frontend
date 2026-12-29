import { useEffect, useState } from 'react';

import { FooterResponse } from '@utils/types';

export const EMPTY_FOOTER: FooterResponse = {
  title: '',
  subtitle: '',
  description: '',
  link: { title: '', uri: '', label: '' },
  network: [],
};

export const useFooter = (): FooterResponse => {
  const [footer, setFooter] = useState<FooterResponse>(EMPTY_FOOTER);

  useEffect(() => {
    let active = true;
    fetch('/api/footer')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setFooter(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return footer;
};
