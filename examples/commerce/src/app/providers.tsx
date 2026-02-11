'use client';

import { CommerceProvider } from '@/lib/store';
import { ArkJSRuntime } from '@arkjs/runtime';
import { ArkRuntimeProvider } from '@arkjs/runtime';
import { useState } from 'react';

// Default Logger for the runtime
class ConsoleLogger {
  info(message: string, ...args: any[]) { console.log(`[Info] ${message}`, ...args); }
  warn(message: string, ...args: any[]) { console.warn(`[Warn] ${message}`, ...args); }
  error(message: string, ...args: any[]) { console.error(`[Error] ${message}`, ...args); }
  debug(message: string, ...args: any[]) { console.debug(`[Debug] ${message}`, ...args); }
}

export function ClientProviders({
  children
}: {
  children: React.ReactNode
}) {
  // Initialize runtime on the client side to avoid serialization issues
  const [runtime] = useState(() => new ArkJSRuntime({ logger: new ConsoleLogger() }));

  return (
    <ArkRuntimeProvider runtime={runtime}>
      <CommerceProvider>
        {children}
      </CommerceProvider>
    </ArkRuntimeProvider>
  );
}
