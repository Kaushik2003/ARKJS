'use client';

import { ArkRuntimeProvider } from '@arkjs/runtime';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ArkRuntimeProvider>
      {children}
    </ArkRuntimeProvider>
  );
}
