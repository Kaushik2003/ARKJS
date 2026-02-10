import { useEffect, useCallback, useId, useRef, useState } from 'react';
import { z } from 'zod';
import { useArkRuntime } from './context';
import { ActionConfig, ActionContext, ActionMetadata } from './types';

/**
 * State object representing the current status of an action execution.
 */
export interface UseActionResult<TOutput> {
  data: TOutput | null;
  error: Error | null;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

/**
 * Hook to register and manage a UI action that can be exposed to AI agents.
 *
 * @param config - Configuration for the action, including schema and execution logic.
 * @param componentName - Optional override for the component name (used for tool ID generation).
 *                        If not provided, the runtime generates a unique ID, but providing it
 *                        helps align with the compiler-extracted manifest.
 *
 * @returns A tuple containing:
 *          1. The trigger function to execute the action manually.
 *          2. The current state of the action (loading, error, data).
 *
 * @example
 * ```tsx
 * const [updateTitle, state] = useAction({
 *   name: 'updateTitle',
 *   schema: z.object({ title: z.string() }),
 *   execute: async ({ title }) => { ... }
 * }, 'MyComponent');
 * ```
 */
export function useAction<TInput, TOutput>(
  config: ActionConfig<TInput, TOutput>,
  componentName?: string
): [(input: TInput) => Promise<TOutput>, UseActionResult<TOutput>] {
  const runtime = useArkRuntime();
  const componentId = useId();
  const actionIdRef = useRef<string | null>(null);
  const executeRef = useRef(config.execute);
  executeRef.current = config.execute;

  const [state, setState] = useState<UseActionResult<TOutput>>({
    data: null,
    error: null,
    isPending: false,
    isError: false,
    isSuccess: false
  });

  // Register the action with the runtime when the component mounts.
  // This allows the runtime (and the AI) to know this tool is currently available on screen.
  useEffect(() => {
    actionIdRef.current = runtime.register({
      componentId,
      componentName,
      name: config.name,
      schema: config.schema,
      execute: async (input: any, ctx: ActionContext) => {
          return executeRef.current(input, ctx);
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

  // The callable function wrapper.
  // This handles validation, state updates, and context injection.
  const trigger = useCallback(async (input: TInput) => {
    setState(prev => ({ ...prev, isPending: true, error: null, isError: false, isSuccess: false }));

    try {
        // Validate input against Zod schema at runtime
        const validated = config.schema.parse(input);

        // Inject runtime capabilities (state access, toasts, confirmation) into the action context
        const ctx: ActionContext = {
          sessionId: runtime.sessionId,
          componentId,
          userId: runtime.userId,
          getState: () => runtime.getComponentState(componentId),
          setState: (updater) => runtime.setComponentState(componentId, updater),
          showToast: (msg, type) => runtime.showToast(msg, type),
          requestConfirmation: (msg) => runtime.requestConfirmation(msg),
          logger: runtime.logger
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
        throw error;
    }
  }, [config, componentId, runtime]);

  return [trigger, state];
}
