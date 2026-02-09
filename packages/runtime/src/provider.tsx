import React, { useState, useEffect } from 'react';
import { ArkJSRuntime } from './runtime';
import { ArkRuntimeContext } from '@arkjs/core';

interface ArkRuntimeProviderProps {
  children: React.ReactNode;
  runtime?: ArkJSRuntime; // Optional custom runtime instance
  sessionId?: string;
  userId?: string;
}

export function ArkRuntimeProvider({
  children,
  runtime: initialRuntime,
  sessionId,
  userId
}: ArkRuntimeProviderProps) {
  const [runtime] = useState(() => initialRuntime || new ArkJSRuntime({ sessionId, userId }));

  // Basic toast implementation for demo purposes
  useEffect(() => {
    // Listen for toasts
    const unsubscribe = runtime.subscribe((event) => {
      if (event.type === 'toast') {
        console.log('UI Toast received:', event.payload.message);
        // In a real app, integrate with toast library here
      }
    });
    return () => { unsubscribe(); };
  }, [runtime]);

  return (
    <ArkRuntimeContext.Provider value={runtime}>
      {children}
    </ArkRuntimeContext.Provider>
  );
}
