import { useEffect, useState } from 'react';

import footerFallback from '../lib/responses/footer.json';
import { FooterResponse } from '../utils/types';

export const useFooter = (): FooterResponse => {
  const [footer, setFooter] = useState<FooterResponse>(
    footerFallback as FooterResponse,
  );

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
