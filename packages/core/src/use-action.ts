import { useEffect, useCallback, useId, useRef, useState, useMemo } from 'react';
import { z } from 'zod';
import { useArkRuntime } from './context';
import { ActionConfig, ActionContext, ActionMetadata, ActionState, HybridAction } from './types';

export type UseActionResult<TOutput> = ActionState<TOutput>;

/**
 * Hook to register and manage a UI action that can be exposed to AI agents.
 *
 * New Streamlined API:
 * @param execute - The function to execute.
 * @param options - Configuration options (schema, description, etc).
 *
 * Classic API:
 * @param config - Configuration object including execute function.
 * @param componentName - Optional component name.
 */
export function useAction<TInput, TOutput>(
  execute: (input: TInput, ctx: ActionContext) => Promise<TOutput>,
  options: Omit<ActionConfig<TInput, TOutput>, 'execute'> & { componentName?: string }
): HybridAction<TInput, TOutput>;

export function useAction<TInput, TOutput>(
  config: ActionConfig<TInput, TOutput>,
  componentName?: string
): HybridAction<TInput, TOutput>;

export function useAction<TInput, TOutput>(
  arg1: ActionConfig<TInput, TOutput> | ((input: TInput, ctx: ActionContext) => Promise<TOutput>),
  arg2?: string | (Omit<ActionConfig<TInput, TOutput>, 'execute'> & { componentName?: string })
): HybridAction<TInput, TOutput> {

  let config: ActionConfig<TInput, TOutput>;
  let componentName: string | undefined;

  if (typeof arg1 === 'function') {
      const options = (arg2 as any) || {};
      componentName = options.componentName;
      config = {
          execute: arg1,
          ...options
      };
      // Auto-infer name from function
      if (!config.name && arg1.name && arg1.name !== 'execute' && arg1.name !== 'action') {
          config.name = arg1.name;
      }
  } else {
      config = arg1;
      componentName = arg2 as string;
  }

  const runtime = useArkRuntime();
  const componentId = useId();
  const actionIdRef = useRef<string | null>(null);

  const executeRef = useRef(config.execute);
  executeRef.current = config.execute;

  const [state, setState] = useState<ActionState<TOutput>>({
    data: null,
    error: null,
    isPending: false,
    isError: false,
    isSuccess: false
  });

  useEffect(() => {
    const schema: z.ZodType<any> = ('parse' in config.schema) ? (config.schema as any) : z.object(config.schema as any);

    actionIdRef.current = runtime.register({
      componentId,
      componentName,
      name: config.name,
      schema,
      execute: async (input: any, ctx: ActionContext) => {
          return executeRef.current(input, ctx);
      },
      metadata: {
        description: config.description,
        examplePrompts: config.examplePrompts,
        requiresConfirmation: config.requiresConfirmation,
        authPolicy: config.authPolicy,
        sideEffects: config.sideEffects,
        scopes: config.scopes
      }
    });

    return () => {
      if (actionIdRef.current) {
        runtime.unregister(actionIdRef.current);
      }
    };
  }, [componentId, runtime, config.name, componentName]); // Note: config.schema is not in deps, assumed stable-ish or handled by ref

  const trigger = useCallback(async (input: TInput) => {
    setState(prev => ({ ...prev, isPending: true, error: null, isError: false, isSuccess: false }));

    try {
        const schema: z.ZodType<any> = ('parse' in config.schema) ? (config.schema as any) : z.object(config.schema as any);
        const validated = schema.parse(input);

        const ctx: ActionContext = {
          sessionId: runtime.sessionId,
          componentId,
          userId: runtime.userId,
          getState: () => runtime.getComponentState(componentId),
          setState: (updater) => runtime.setComponentState(componentId, updater, componentName),
          showToast: (msg, type) => runtime.showToast(msg, type),
          requestConfirmation: (msg) => runtime.requestConfirmation(msg),
          logger: runtime.logger
        };

        const result = await executeRef.current(validated, ctx);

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
  }, [componentId, runtime, config.schema, componentName]);

  const hybrid = useMemo(() => {
      const fn = ((input: TInput) => trigger(input)) as any;
      Object.assign(fn, state);

      // Support array destructuring: const [trigger, state] = useAction(...)
      fn[Symbol.iterator] = function* () {
          yield trigger;
          yield state;
      };

      return fn as HybridAction<TInput, TOutput>;
  }, [trigger, state]);

  return hybrid;
}
