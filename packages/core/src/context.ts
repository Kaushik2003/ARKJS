import { createContext, useContext } from 'react';
import { RegisteredAction, ActionContext, Logger, ContextProvider } from './types';

/**
 * Interface defining the capabilities of the ArkJS Runtime.
 * This is what powers the `useAction` hook and the Chat/Agent integration.
 */
export interface RuntimeInterface {
  /**
   * Registers a new action with the runtime.
   * @returns The unique ID of the registered action.
   */
  register(action: Omit<RegisteredAction, 'id'>): string;

  /**
   * Unregisters an action (e.g. when a component unmounts).
   */
  unregister(actionId: string): void;

  /**
   * Executes a registered action by ID.
   * This is typically called by the Agent/Chat component after receiving a tool call.
   */
  executeAction(actionId: string, input: any, ctx?: Partial<ActionContext>): Promise<any>;

  /**
   * Finds all active action instances matching a given tool name.
   * This handles the "Discovery" phase where the Agent asks for "CardDesigner.updateContent".
   */
  getActionsByToolName(toolName: string): RegisteredAction[];

  /**
   * Returns all currently registered actions. Useful for debugging or context building.
   */
  getRegisteredActions(): RegisteredAction[];

  /**
   * Returns a snapshot of the current UI state from registered components.
   * This allows sending the "screen context" to the LLM.
   *
   * @param activeScopes Optional list of scopes to filter the context.
   */
  getGlobalContext(activeScopes?: string[]): Promise<Record<string, any>>;

  // Component State Management
  getComponentState(componentId: string): any;
  setComponentState(componentId: string, state: any, componentName?: string): void;

  // Context Provider Management (useArkContext)
  registerContextProvider(componentId: string, key: string, provider: ContextProvider): void;
  unregisterContextProvider(componentId: string, key: string): void;

  // Global context properties
  sessionId: string;
  userId?: string;

  // Logging
  logger: Logger;

  // UI Integration
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  requestConfirmation: (msg: string) => Promise<boolean>;

  // Event System
  subscribe: (listener: (event: any) => void) => () => void;
}

export const ArkRuntimeContext = createContext<RuntimeInterface | null>(null);

/**
 * Hook to access the ArkJS runtime instance.
 * Must be used within an `<ArkRuntimeProvider>`.
 */
export function useArkRuntime() {
  const ctx = useContext(ArkRuntimeContext);
  if (!ctx) {
    throw new Error('useArkRuntime must be used within a ArkRuntimeProvider');
  }
  return ctx;
}
