import { z } from 'zod';

/**
 * Metadata describing the capabilities and requirements of an action.
 * These fields are often extracted by the compiler to generate the tool manifest.
 */
export interface ActionMetadata {
  /** Human-readable description of what the action does. Used by the LLM. */
  description?: string;
  /** Examples of natural language prompts that should trigger this action. */
  examplePrompts?: string[];
  /** Whether the user must explicitly confirm execution (e.g. for destructive actions). */
  requiresConfirmation?: boolean;
  /** Authorization level required to execute this action. */
  authPolicy?: 'public' | 'authenticated' | 'admin';
  /** List of side effects (e.g. 'modifies-timeline') for UI coordination. */
  sideEffects?: string[];
  /** Context scopes this tool belongs to (e.g. 'timeline', 'audio'). */
  scopes?: string[];
}

/**
 * Interface for logging within the ArkJS ecosystem.
 */
export interface Logger {
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}

/**
 * Context provided to the action execution function.
 * This gives access to the ArkJS runtime capabilities.
 */
export interface ActionContext {
  userId?: string;
  sessionId: string;
  componentId: string;

  /** Get the current local state of the registered component. */
  getState: <T>() => T;
  /** Update the local state of the registered component. */
  setState: <T>(updater: T | ((prev: T) => T)) => void;

  /** Display a toast message in the UI. */
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  /** Request user confirmation via a dialog. Returns true if confirmed. */
  requestConfirmation: (message: string) => Promise<boolean>;

  /** Logger instance for tracing execution. */
  logger: Logger;
  /** Additional arbitrary metadata. */
  metadata?: Record<string, any>;
}

/**
 * Configuration object passed to `useAction`.
 */
export interface ActionConfig<TInput, TOutput> {
  /** Zod schema for validating the input arguments. Can be a Zod schema or a plain object of Zod schemas. */
  schema: z.ZodType<TInput> | Record<string, z.ZodType<any>>;
  /** The function that executes the logic. */
  execute: (input: TInput, ctx: ActionContext) => Promise<TOutput>;

  /** Explicit name for the tool. Helps with stable ID generation. */
  name?: string;

  // Metadata overrides
  description?: string;
  examplePrompts?: string[];
  requiresConfirmation?: boolean;
  authPolicy?: 'public' | 'authenticated' | 'admin';
  sideEffects?: string[];
  scopes?: string[];
}

/**
 * Internal representation of an action registered in the runtime.
 */
export interface RegisteredAction {
  /** Unique ID for the action instance (e.g. "ComponentID.ActionName"). */
  id: string;
  /** The name of the action (e.g. "updateTitle"). */
  name?: string;
  /** The ID of the component instance that registered this action. */
  componentId: string;
  /** The name of the component class/function (e.g. "CardDesigner"). */
  componentName?: string;
  /** The validation schema. */
  schema: z.ZodType<any>;
  /** Extracted metadata. */
  metadata: ActionMetadata;
  /** The executable function bound to the component's closure. */
  execute: (input: any, ctx: ActionContext) => Promise<any>;
}

export interface ActionState<TOutput> {
  data: TOutput | null;
  error: Error | null;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
}

export type HybridAction<TInput, TOutput> =
  ((input: TInput) => Promise<TOutput>) &
  ActionState<TOutput>;

/**
 * A provider function that returns the semantic context for a component.
 */
export type ContextProvider<T = any> = () => T;

/**
 * Metadata for a registered context provider.
 */
export interface RegisteredContext {
  id: string; // componentId.key
  key: string; // The semantic name (e.g. "Timeline")
  componentId: string;
  provider: ContextProvider;
}
