import { useEffect, useCallback, useId, useRef, useState } from 'react';
import { z } from 'zod';
import { useArkRuntime } from './context';
import { ActionConfig, ActionContext, ActionMetadata } from './types';

export interface UseActionResult<TOutput> {
  data: TOutput | null;
  error: Error | null;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

export function useAction<TInput, TOutput>(
  config: ActionConfig<TInput, TOutput>,
  componentName?: string
): [(input: TInput) => Promise<TOutput>, UseActionResult<TOutput>] {
  const runtime = useArkRuntime();
  const componentId = useId();
  const actionIdRef = useRef<string | null>(null);

  const [state, setState] = useState<UseActionResult<TOutput>>({
    data: null,
    error: null,
    isPending: false,
    isError: false,
    isSuccess: false
  });

  useEffect(() => {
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
  }, [componentId, runtime, config.name, componentName]);

  const trigger = useCallback(async (input: TInput) => {
    setState(prev => ({ ...prev, isPending: true, error: null, isError: false, isSuccess: false }));

    try {
        const validated = config.schema.parse(input);

        const ctx: ActionContext = {
          sessionId: runtime.sessionId,
          componentId,
          userId: runtime.userId,
          getState: () => runtime.getComponentState(componentId),
          setState: (updater) => runtime.setComponentState(componentId, updater),
          showToast: (msg, type) => runtime.showToast(msg, type),
          requestConfirmation: (msg) => runtime.requestConfirmation(msg),
          logger: (runtime as any).logger || console
        };

        const result = await config.execute(validated, ctx);

        setState({
            data: result,
            error: null,
            isPending: false,
            isError: false,
            isSuccess: true
        });

        return result;
    } catch (error: any) {
        setState({
            data: null,
            error,
            isPending: false,
            isError: true,
            isSuccess: false
        });
        // Still throw so the caller can catch if they want await behavior
        throw error;
    }
  }, [config, componentId, runtime]);

  return [trigger, state];
}
