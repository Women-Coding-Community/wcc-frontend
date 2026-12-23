import { useRouter } from 'next/router';
import React, { useEffect } from 'react';

import { ErrorPageComponent } from '@components';
import { sanitizePagePath, trackEvent } from '@utils/analytics';

const Error404 = () => {
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady) {
      return;
    }
    trackEvent('page_not_found', {
      missing_path: sanitizePagePath(router.asPath),
    });
  }, [router.isReady, router.asPath]);

  return <ErrorPageComponent title="404 - Not found" />;
};

export default Error404;
