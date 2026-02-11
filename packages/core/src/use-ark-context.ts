import { useEffect, useId, useRef } from 'react';
import { useArkRuntime } from './context';
import { ContextProvider } from './types';

/**
 * Registers a semantic context provider for the component.
 * This allows the component to provide a computed, high-level summary of its state to the AI,
 * separate from its raw React state.
 *
 * @param key The unique key for this context (e.g., 'Timeline', 'ProjectSettings').
 * @param provider A function that returns the context object.
 * @param deps Dependency array for the provider function.
 *
 * @example
 * ```tsx
 * useArkContext('Timeline', () => ({
 *   totalDuration: clips.reduce((acc, clip) => acc + clip.duration, 0),
 *   clipCount: clips.length
 * }), [clips]);
 * ```
 */
export function useArkContext<T>(
  key: string,
  provider: ContextProvider<T>,
  deps: any[] = []
): void {
  const runtime = useArkRuntime();
  const componentId = useId();
  const providerRef = useRef(provider);

  // Keep the provider reference fresh
  useEffect(() => {
    providerRef.current = provider;
  }, [provider, ...deps]);

  // Register with the runtime
  useEffect(() => {
    // We register a wrapper that calls the current ref
    // This allows the runtime to call it lazily
    runtime.registerContextProvider(componentId, key, () => providerRef.current());

    return () => {
      runtime.unregisterContextProvider(componentId, key);
    };
  }, [componentId, key, runtime]);
}
