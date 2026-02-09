import { useEffect, useCallback, useId, useRef } from 'react';
import { z } from 'zod';
import { useArkRuntime } from './context';
import { ActionConfig, ActionContext, ActionMetadata } from './types';

export function useAction<TInput, TOutput>(
  config: ActionConfig<TInput, TOutput>,
  componentName?: string // Optional override for component name
) {
  const runtime = useArkRuntime();
  const componentId = useId(); // Unique ID for this component instance
  const actionIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Register action on mount
    actionIdRef.current = runtime.register({
      componentId,
      componentName,
      name: config.name,
      schema: config.schema,
      execute: async (input: any, ctx: ActionContext) => {
          return config.execute(input, ctx);
      },
      metadata: {
        description: config.description,
        examplePrompts: config.examplePrompts,
        requiresConfirmation: config.requiresConfirmation,
        authPolicy: config.authPolicy,
        sideEffects: config.sideEffects
      }
    });

    return () => {
      if (actionIdRef.current) {
        runtime.unregister(actionIdRef.current);
      }
    };
  }, [componentId, runtime, config.name, componentName]); // Re-register if runtime or name changes

  // Return callable function for UI
  return useCallback(async (input: TInput) => {
    // Validate input immediately for UI calls
    const validated = config.schema.parse(input);

    // Create context for immediate execution
    // Fix: Bind runtime methods to preserve 'this' context
    const ctx: ActionContext = {
      sessionId: runtime.sessionId,
      componentId,
      userId: runtime.userId,
      getState: () => runtime.getComponentState(componentId),
      setState: (updater) => runtime.setComponentState(componentId, updater),
      showToast: (msg, type) => runtime.showToast(msg, type),
      requestConfirmation: (msg) => runtime.requestConfirmation(msg)
    };

    return config.execute(validated, ctx);
  }, [config, componentId, runtime]);
}
