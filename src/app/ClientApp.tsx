'use client';

import React, { useCallback, useLayoutEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const DynamicApp = dynamic(() => import('../App'), {
  ssr: false,
  loading: () => null,
});

const DynamicAppForShell = dynamic(
  async () => {
    const mod = await import('../App');
    const LoadedApp = mod.default;
    return function HydratedShellApp({ onReady }: { onReady: () => void }) {
      useLayoutEffect(() => {
        onReady();
      }, [onReady]);
      return <LoadedApp />;
    };
  },
  {
    ssr: false,
    loading: () => null,
  }
);

interface ClientAppProps {
  serverShell?: React.ReactNode;
}

export default function ClientApp({ serverShell }: ClientAppProps = {}) {
  const [shellVisible, setShellVisible] = useState(Boolean(serverShell));

  const handleShellReady = useCallback(() => {
    setShellVisible(false);
  }, []);

  if (serverShell) {
    return (
      <>
        {shellVisible && serverShell}
        <DynamicAppForShell onReady={handleShellReady} />
      </>
    );
  }

  return <DynamicApp />;
}
