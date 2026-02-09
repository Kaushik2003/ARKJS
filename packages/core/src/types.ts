import { z } from 'zod';

export interface ActionMetadata {
  description?: string;
  examplePrompts?: string[];
  requiresConfirmation?: boolean;
  authPolicy?: 'public' | 'authenticated' | 'admin';
  sideEffects?: string[];
}

export interface Logger {
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}

export interface ActionContext {
  userId?: string;
  sessionId: string;
  componentId: string;

  // Access to component state
  getState: <T>() => T;
  setState: <T>(updater: T | ((prev: T) => T)) => void;

  // UI feedback
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  requestConfirmation: (message: string) => Promise<boolean>;

  // Production utilities
  logger: Logger;
  metadata?: Record<string, any>; // Arbitrary context metadata
}

export interface ActionConfig<TInput, TOutput> {
  schema: z.ZodType<TInput>;
  execute: (input: TInput, ctx: ActionContext) => Promise<TOutput>;
  name?: string;

  description?: string;
  examplePrompts?: string[];
  requiresConfirmation?: boolean;
  authPolicy?: 'public' | 'authenticated' | 'admin';
  sideEffects?: string[];
}

export interface RegisteredAction {
  id: string; // generated at runtime
  name?: string;
  componentId: string;
  componentName?: string;
  schema: z.ZodType<any>;
  metadata: ActionMetadata;
  execute: (input: any, ctx: ActionContext) => Promise<any>;
}
